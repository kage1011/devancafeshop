using System.Text.Json;
using Dapper;
using DevanCafeApi.Data;
using DevanCafeApi.Models;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddSingleton<DbConnectionFactory>();
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
        policy.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod());
});

var app = builder.Build();
app.UseCors();

// Serve built frontend if present in wwwroot
app.UseDefaultFiles();
app.UseStaticFiles();

// Ensure Banners.ImageUrl column exists for existing databases
using (var scope = app.Services.CreateScope())
{
    var dbFactory = scope.ServiceProvider.GetRequiredService<DbConnectionFactory>();
    try
    {
        using var conn = dbFactory.CreateConnection();
        await conn.ExecuteAsync(@"
            IF COL_LENGTH('dbo.Banners', 'ImageUrl') IS NULL
                ALTER TABLE dbo.Banners ADD ImageUrl NVARCHAR(500) NULL;");
    }
    catch
    {
        // Ignore if database is not reachable yet at boot
    }
}

// Helper for computing active discount
static (decimal activeDiscount, decimal effectivePrice) ComputePricing(
    decimal basePrice, decimal discountPercent, DateTime? start, DateTime? end, DateTime now)
{
    bool inWindow = discountPercent > 0
        && (!start.HasValue || now >= start.Value)
        && (!end.HasValue || now <= end.Value);

    if (!inWindow)
        return (0m, basePrice);

    var discounted = Math.Round(basePrice * (100m - discountPercent) / 100m, 0, MidpointRounding.AwayFromZero);
    return (discountPercent, discounted);
}

// ============================================================
// AUTH
// ============================================================
app.MapPost("/api/auth/login", async (LoginRequest req, DbConnectionFactory dbFactory) =>
{
    using var conn = dbFactory.CreateConnection();
    var user = await conn.QueryFirstOrDefaultAsync<UserDto>(@"
        SELECT u.Id, u.Username, u.FullName, u.Role, u.StoreId,
               s.Name AS StoreName, s.Address AS StoreAddress, s.Phone AS StorePhone,
               u.IsActive
        FROM dbo.Users u
        LEFT JOIN dbo.Stores s ON u.StoreId = s.Id
        WHERE u.Username = @Username AND u.PasswordHash = @Password AND u.IsActive = 1",
        new { req.Username, req.Password });

    if (user is null)
        return Results.Unauthorized();

    return Results.Ok(user);
});

// ============================================================
// THEME & SETTINGS
// ============================================================
app.MapGet("/api/settings/theme", async (DbConnectionFactory dbFactory) =>
{
    using var conn = dbFactory.CreateConnection();
    var theme = await conn.QueryFirstOrDefaultAsync<string>(
        "SELECT SettingValue FROM dbo.AppSettings WHERE SettingKey = 'ActiveTheme'");
    var shopName = await conn.QueryFirstOrDefaultAsync<string>(
        "SELECT SettingValue FROM dbo.AppSettings WHERE SettingKey = 'ShopName'");
    return Results.Ok(new { theme = theme ?? "default", shopName = shopName ?? "Devan Cafe Shop" });
});

app.MapPut("/api/settings/theme", async (ThemeUpdateRequest req, DbConnectionFactory dbFactory) =>
{
    var allowed = new[] { "default", "tet", "noel", "quockhanh" };
    if (!allowed.Contains(req.Theme))
        return Results.BadRequest(new { message = "Theme không hợp lệ." });

    using var conn = dbFactory.CreateConnection();
    await conn.ExecuteAsync(@"
        MERGE dbo.AppSettings AS target
        USING (SELECT 'ActiveTheme' AS SettingKey, @Theme AS SettingValue) AS src
        ON target.SettingKey = src.SettingKey
        WHEN MATCHED THEN UPDATE SET SettingValue = src.SettingValue, UpdatedAt = GETDATE()
        WHEN NOT MATCHED THEN INSERT (SettingKey, SettingValue) VALUES (src.SettingKey, src.SettingValue);",
        new { req.Theme });

    return Results.Ok(new { theme = req.Theme });
});

// ============================================================
// POS MENU & BANNERS
// ============================================================
app.MapGet("/api/pos/menu", async (DbConnectionFactory dbFactory) =>
{
    using var conn = dbFactory.CreateConnection();
    var now = DateTime.Now;

    var categories = (await conn.QueryAsync<CategoryDto>(
        "SELECT Id, Name, Description, SortOrder, IsActive FROM dbo.Categories WHERE IsActive = 1 ORDER BY SortOrder, Id")).ToList();

    var rawProducts = await conn.QueryAsync(@"
        SELECT p.Id, p.CategoryId, c.Name AS CategoryName, p.Name, p.Description,
               p.BasePrice, p.ImageUrl, p.DiscountPercent, p.DiscountStart, p.DiscountEnd, p.IsAvailable
        FROM dbo.Products p
        INNER JOIN dbo.Categories c ON p.CategoryId = c.Id
        WHERE p.IsAvailable = 1 AND c.IsActive = 1
        ORDER BY c.SortOrder, p.Id");

    var products = rawProducts.Select(p =>
    {
        var (activeDisc, effPrice) = ComputePricing(
            (decimal)p.BasePrice, (decimal)p.DiscountPercent,
            (DateTime?)p.DiscountStart, (DateTime?)p.DiscountEnd, now);
        return new ProductDto(
            (int)p.Id, (int)p.CategoryId, (string)p.CategoryName, (string)p.Name, (string?)p.Description,
            (decimal)p.BasePrice, (string?)p.ImageUrl, (decimal)p.DiscountPercent,
            (DateTime?)p.DiscountStart, (DateTime?)p.DiscountEnd, (bool)p.IsAvailable,
            activeDisc, effPrice);
    }).ToList();

    var toppings = (await conn.QueryAsync<ToppingDto>(
        "SELECT Id, Name, Price, IsAvailable FROM dbo.Toppings WHERE IsAvailable = 1 ORDER BY Id")).ToList();

    var banners = (await conn.QueryAsync<BannerDto>(@"
        SELECT Id, Title, Subtitle, BadgeText, BgColor, ImageUrl, StartDate, EndDate, IsActive, SortOrder
        FROM dbo.Banners
        WHERE IsActive = 1 AND @Now >= StartDate AND @Now <= EndDate
        ORDER BY SortOrder, Id", new { Now = now })).ToList();

    var theme = await conn.QueryFirstOrDefaultAsync<string>(
        "SELECT SettingValue FROM dbo.AppSettings WHERE SettingKey = 'ActiveTheme'") ?? "default";

    return Results.Ok(new { categories, products, toppings, banners, theme });
});

// ============================================================
// MEMBERS
// ============================================================
app.MapGet("/api/members/lookup", async (string phone, DbConnectionFactory dbFactory) =>
{
    using var conn = dbFactory.CreateConnection();
    var member = await conn.QueryFirstOrDefaultAsync<MemberDto>(
        "SELECT Id, Phone, FullName, TierName, DiscountPercent, Points FROM dbo.Members WHERE Phone = @Phone",
        new { Phone = phone.Trim() });

    if (member is null)
        return Results.NotFound(new { message = "Không tìm thấy thành viên với SĐT này." });

    return Results.Ok(member);
});

app.MapGet("/api/admin/members", async (DbConnectionFactory dbFactory) =>
{
    using var conn = dbFactory.CreateConnection();
    var members = await conn.QueryAsync<MemberDto>(
        "SELECT Id, Phone, FullName, TierName, DiscountPercent, Points FROM dbo.Members ORDER BY Id DESC");
    return Results.Ok(members);
});

app.MapPost("/api/members", async (UpsertMemberRequest req, DbConnectionFactory dbFactory) =>
{
    using var conn = dbFactory.CreateConnection();
    var existing = await conn.QueryFirstOrDefaultAsync<MemberDto>(
        "SELECT Id, Phone, FullName, TierName, DiscountPercent, Points FROM dbo.Members WHERE Phone = @Phone",
        new { Phone = req.Phone.Trim() });

    if (existing is not null)
        return Results.Conflict(new { message = "Số điện thoại đã tồn tại." });

    var id = await conn.ExecuteScalarAsync<int>(@"
        INSERT INTO dbo.Members (Phone, FullName, TierName, DiscountPercent, Points)
        OUTPUT INSERTED.Id
        VALUES (@Phone, @FullName, @TierName, @DiscountPercent, 0)",
        new { Phone = req.Phone.Trim(), req.FullName, req.TierName, req.DiscountPercent });

    var created = await conn.QueryFirstAsync<MemberDto>(
        "SELECT Id, Phone, FullName, TierName, DiscountPercent, Points FROM dbo.Members WHERE Id = @Id",
        new { Id = id });

    return Results.Ok(created);
});

app.MapPut("/api/admin/members/{id:int}", async (int id, UpsertMemberRequest req, DbConnectionFactory dbFactory) =>
{
    using var conn = dbFactory.CreateConnection();
    await conn.ExecuteAsync(@"
        UPDATE dbo.Members
        SET Phone = @Phone, FullName = @FullName, TierName = @TierName, DiscountPercent = @DiscountPercent
        WHERE Id = @Id",
        new { Id = id, Phone = req.Phone.Trim(), req.FullName, req.TierName, req.DiscountPercent });
    return Results.Ok();
});

// ============================================================
// ORDERS (POS CHECKOUT & HISTORY)
// ============================================================
app.MapPost("/api/orders", async (CreateOrderRequest req, DbConnectionFactory dbFactory) =>
{
    if (req.Items == null || req.Items.Count == 0)
        return Results.BadRequest(new { message = "Giỏ hàng trống." });

    using var conn = dbFactory.CreateConnection();
    conn.Open();
    using var tx = conn.BeginTransaction();

    try
    {
        var now = DateTime.Now;
        var productIds = req.Items.Select(i => i.ProductId).Distinct().ToArray();
        var products = (await conn.QueryAsync(@"
            SELECT Id, Name, BasePrice, DiscountPercent, DiscountStart, DiscountEnd
            FROM dbo.Products WHERE Id IN @Ids",
            new { Ids = productIds }, tx)).ToDictionary(p => (int)p.Id);

        decimal subTotal = 0m;
        var preparedItems = new List<(
            int ProductId, string ProductName, decimal OriginalPrice, decimal DiscountPercent,
            decimal EffectiveUnitPrice, bool IsGift, int Quantity, string ToppingsJson,
            decimal ToppingsTotalPerCup, decimal LineTotal)>();

        foreach (var item in req.Items)
        {
            if (!products.TryGetValue(item.ProductId, out var prod))
                return Results.BadRequest(new { message = $"Không tìm thấy sản phẩm ID {item.ProductId}." });

            decimal basePrice = (decimal)prod.BasePrice;
            var (activeDisc, effPrice) = ComputePricing(
                basePrice, (decimal)prod.DiscountPercent,
                (DateTime?)prod.DiscountStart, (DateTime?)prod.DiscountEnd, now);

            decimal unitDrinkPrice = item.IsGift ? 0m : effPrice;
            var toppings = item.Toppings ?? new List<SelectedToppingInput>();
            decimal toppingsPerCup = toppings.Sum(t => t.Price);
            decimal lineTotal = (unitDrinkPrice + toppingsPerCup) * item.Quantity;
            subTotal += lineTotal;

            preparedItems.Add((
                item.ProductId,
                (string)prod.Name,
                basePrice,
                item.IsGift ? 100m : activeDisc,
                unitDrinkPrice,
                item.IsGift,
                item.Quantity,
                JsonSerializer.Serialize(toppings),
                toppingsPerCup,
                lineTotal
            ));
        }

        MemberDto? member = null;
        if (!string.IsNullOrWhiteSpace(req.MemberPhone))
        {
            member = await conn.QueryFirstOrDefaultAsync<MemberDto>(
                "SELECT Id, Phone, FullName, TierName, DiscountPercent, Points FROM dbo.Members WHERE Phone = @Phone",
                new { Phone = req.MemberPhone.Trim() }, tx);
        }

        decimal memberDiscPct = member?.DiscountPercent ?? 0m;
        decimal memberDiscAmt = Math.Round(subTotal * memberDiscPct / 100m, 0, MidpointRounding.AwayFromZero);
        decimal finalTotal = Math.Max(0m, subTotal - memberDiscAmt);

        decimal cashReceived = req.PaymentMethod == "Cash" ? req.CashReceived : finalTotal;
        decimal changeAmount = req.PaymentMethod == "Cash" ? Math.Max(0m, cashReceived - finalTotal) : 0m;
        string orderCode = $"ORD-{now:yyyyMMddHHmmss}-{Random.Shared.Next(100, 999)}";

        var orderId = await conn.ExecuteScalarAsync<int>(@"
            INSERT INTO dbo.Orders
                (OrderCode, StoreId, UserId, MemberId, MemberPhone, MemberDiscountPercent,
                 SubTotal, MemberDiscountAmount, FinalTotal, PaymentMethod, CashReceived, ChangeAmount, Note, CreatedAt)
            OUTPUT INSERTED.Id
            VALUES
                (@OrderCode, @StoreId, @UserId, @MemberId, @MemberPhone, @MemberDiscountPercent,
                 @SubTotal, @MemberDiscountAmount, @FinalTotal, @PaymentMethod, @CashReceived, @ChangeAmount, @Note, @CreatedAt)",
            new
            {
                OrderCode = orderCode,
                req.StoreId,
                req.UserId,
                MemberId = member?.Id,
                MemberPhone = member?.Phone ?? (string.IsNullOrWhiteSpace(req.MemberPhone) ? null : req.MemberPhone.Trim()),
                MemberDiscountPercent = memberDiscPct,
                SubTotal = subTotal,
                MemberDiscountAmount = memberDiscAmt,
                FinalTotal = finalTotal,
                req.PaymentMethod,
                CashReceived = cashReceived,
                ChangeAmount = changeAmount,
                req.Note,
                CreatedAt = now
            }, tx);

        foreach (var pi in preparedItems)
        {
            await conn.ExecuteAsync(@"
                INSERT INTO dbo.OrderItems
                    (OrderId, ProductId, ProductName, OriginalPrice, DiscountPercent, EffectiveUnitPrice,
                     IsGift, Quantity, ToppingsJson, ToppingsTotalPerCup, LineTotal)
                VALUES
                    (@OrderId, @ProductId, @ProductName, @OriginalPrice, @DiscountPercent, @EffectiveUnitPrice,
                     @IsGift, @Quantity, @ToppingsJson, @ToppingsTotalPerCup, @LineTotal)",
                new
                {
                    OrderId = orderId,
                    pi.ProductId,
                    pi.ProductName,
                    pi.OriginalPrice,
                    pi.DiscountPercent,
                    pi.EffectiveUnitPrice,
                    pi.IsGift,
                    pi.Quantity,
                    pi.ToppingsJson,
                    pi.ToppingsTotalPerCup,
                    pi.LineTotal
                }, tx);
        }

        if (member is not null && finalTotal > 0)
        {
            int earnedPoints = (int)(finalTotal / 10000m);
            if (earnedPoints > 0)
            {
                await conn.ExecuteAsync(
                    "UPDATE dbo.Members SET Points = Points + @Pts WHERE Id = @Id",
                    new { Pts = earnedPoints, member.Id }, tx);
            }
        }

        tx.Commit();

        var receipt = await GetOrderReceiptAsync(conn, orderId);
        return Results.Ok(receipt);
    }
    catch (Exception ex)
    {
        tx.Rollback();
        return Results.Problem(ex.Message);
    }
});

app.MapGet("/api/orders", async (int? storeId, int? userId, DbConnectionFactory dbFactory) =>
{
    using var conn = dbFactory.CreateConnection();
    var orders = await conn.QueryAsync(@"
        SELECT TOP 50 o.Id, o.OrderCode, o.StoreId, s.Name AS StoreName, o.UserId, u.FullName AS StaffName,
               o.MemberPhone, o.FinalTotal, o.PaymentMethod, o.CreatedAt
        FROM dbo.Orders o
        INNER JOIN dbo.Stores s ON o.StoreId = s.Id
        INNER JOIN dbo.Users u ON o.UserId = u.Id
        WHERE (@StoreId IS NULL OR o.StoreId = @StoreId)
          AND (@UserId IS NULL OR o.UserId = @UserId)
        ORDER BY o.CreatedAt DESC", new { StoreId = storeId, UserId = userId });
    return Results.Ok(orders);
});

app.MapGet("/api/orders/{id:int}", async (int id, DbConnectionFactory dbFactory) =>
{
    using var conn = dbFactory.CreateConnection();
    var receipt = await GetOrderReceiptAsync(conn, id);
    return receipt is null ? Results.NotFound() : Results.Ok(receipt);
});

// ============================================================
// ADMIN: CATEGORIES
// ============================================================
app.MapGet("/api/admin/categories", async (DbConnectionFactory dbFactory) =>
{
    using var conn = dbFactory.CreateConnection();
    var list = await conn.QueryAsync<CategoryDto>(
        "SELECT Id, Name, Description, SortOrder, IsActive FROM dbo.Categories ORDER BY SortOrder, Id");
    return Results.Ok(list);
});

app.MapPost("/api/admin/categories", async (UpsertCategoryRequest req, DbConnectionFactory dbFactory) =>
{
    using var conn = dbFactory.CreateConnection();
    var id = await conn.ExecuteScalarAsync<int>(@"
        INSERT INTO dbo.Categories (Name, Description, SortOrder, IsActive)
        OUTPUT INSERTED.Id VALUES (@Name, @Description, @SortOrder, @IsActive)", req);
    return Results.Ok(new { id });
});

app.MapPut("/api/admin/categories/{id:int}", async (int id, UpsertCategoryRequest req, DbConnectionFactory dbFactory) =>
{
    using var conn = dbFactory.CreateConnection();
    await conn.ExecuteAsync(@"
        UPDATE dbo.Categories SET Name = @Name, Description = @Description, SortOrder = @SortOrder, IsActive = @IsActive
        WHERE Id = @Id", new { Id = id, req.Name, req.Description, req.SortOrder, req.IsActive });
    return Results.Ok();
});

app.MapDelete("/api/admin/categories/{id:int}", async (int id, DbConnectionFactory dbFactory) =>
{
    using var conn = dbFactory.CreateConnection();
    var hasProducts = await conn.ExecuteScalarAsync<int>("SELECT COUNT(1) FROM dbo.Products WHERE CategoryId = @Id", new { Id = id });
    if (hasProducts > 0)
        return Results.BadRequest(new { message = "Không thể xóa danh mục đang có đồ uống. Hãy ẩn danh mục thay thế." });

    await conn.ExecuteAsync("DELETE FROM dbo.Categories WHERE Id = @Id", new { Id = id });
    return Results.Ok();
});

// ============================================================
// ADMIN: PRODUCTS (WITH SCHEDULED DISCOUNTS)
// ============================================================
app.MapGet("/api/admin/products", async (DbConnectionFactory dbFactory) =>
{
    using var conn = dbFactory.CreateConnection();
    var now = DateTime.Now;
    var raw = await conn.QueryAsync(@"
        SELECT p.Id, p.CategoryId, c.Name AS CategoryName, p.Name, p.Description,
               p.BasePrice, p.ImageUrl, p.DiscountPercent, p.DiscountStart, p.DiscountEnd, p.IsAvailable
        FROM dbo.Products p
        INNER JOIN dbo.Categories c ON p.CategoryId = c.Id
        ORDER BY c.SortOrder, p.Id");

    var list = raw.Select(p =>
    {
        var (activeDisc, effPrice) = ComputePricing(
            (decimal)p.BasePrice, (decimal)p.DiscountPercent,
            (DateTime?)p.DiscountStart, (DateTime?)p.DiscountEnd, now);
        return new ProductDto(
            (int)p.Id, (int)p.CategoryId, (string)p.CategoryName, (string)p.Name, (string?)p.Description,
            (decimal)p.BasePrice, (string?)p.ImageUrl, (decimal)p.DiscountPercent,
            (DateTime?)p.DiscountStart, (DateTime?)p.DiscountEnd, (bool)p.IsAvailable,
            activeDisc, effPrice);
    });
    return Results.Ok(list);
});

app.MapPost("/api/admin/products", async (UpsertProductRequest req, DbConnectionFactory dbFactory) =>
{
    using var conn = dbFactory.CreateConnection();
    var id = await conn.ExecuteScalarAsync<int>(@"
        INSERT INTO dbo.Products (CategoryId, Name, Description, BasePrice, ImageUrl, DiscountPercent, DiscountStart, DiscountEnd, IsAvailable)
        OUTPUT INSERTED.Id
        VALUES (@CategoryId, @Name, @Description, @BasePrice, @ImageUrl, @DiscountPercent, @DiscountStart, @DiscountEnd, @IsAvailable)", req);
    return Results.Ok(new { id });
});

app.MapPut("/api/admin/products/{id:int}", async (int id, UpsertProductRequest req, DbConnectionFactory dbFactory) =>
{
    using var conn = dbFactory.CreateConnection();
    await conn.ExecuteAsync(@"
        UPDATE dbo.Products
        SET CategoryId = @CategoryId, Name = @Name, Description = @Description,
            BasePrice = @BasePrice, ImageUrl = @ImageUrl,
            DiscountPercent = @DiscountPercent, DiscountStart = @DiscountStart, DiscountEnd = @DiscountEnd,
            IsAvailable = @IsAvailable
        WHERE Id = @Id",
        new
        {
            Id = id, req.CategoryId, req.Name, req.Description, req.BasePrice, req.ImageUrl,
            req.DiscountPercent, req.DiscountStart, req.DiscountEnd, req.IsAvailable
        });
    return Results.Ok();
});

app.MapDelete("/api/admin/products/{id:int}", async (int id, DbConnectionFactory dbFactory) =>
{
    using var conn = dbFactory.CreateConnection();
    var used = await conn.ExecuteScalarAsync<int>("SELECT COUNT(1) FROM dbo.OrderItems WHERE ProductId = @Id", new { Id = id });
    if (used > 0)
    {
        await conn.ExecuteAsync("UPDATE dbo.Products SET IsAvailable = 0 WHERE Id = @Id", new { Id = id });
        return Results.Ok(new { softDeleted = true });
    }
    await conn.ExecuteAsync("DELETE FROM dbo.Products WHERE Id = @Id", new { Id = id });
    return Results.Ok();
});

// ============================================================
// ADMIN: TOPPINGS
// ============================================================
app.MapGet("/api/admin/toppings", async (DbConnectionFactory dbFactory) =>
{
    using var conn = dbFactory.CreateConnection();
    var list = await conn.QueryAsync<ToppingDto>("SELECT Id, Name, Price, IsAvailable FROM dbo.Toppings ORDER BY Id");
    return Results.Ok(list);
});

app.MapPost("/api/admin/toppings", async (UpsertToppingRequest req, DbConnectionFactory dbFactory) =>
{
    using var conn = dbFactory.CreateConnection();
    var id = await conn.ExecuteScalarAsync<int>(
        "INSERT INTO dbo.Toppings (Name, Price, IsAvailable) OUTPUT INSERTED.Id VALUES (@Name, @Price, @IsAvailable)", req);
    return Results.Ok(new { id });
});

app.MapPut("/api/admin/toppings/{id:int}", async (int id, UpsertToppingRequest req, DbConnectionFactory dbFactory) =>
{
    using var conn = dbFactory.CreateConnection();
    await conn.ExecuteAsync(
        "UPDATE dbo.Toppings SET Name = @Name, Price = @Price, IsAvailable = @IsAvailable WHERE Id = @Id",
        new { Id = id, req.Name, req.Price, req.IsAvailable });
    return Results.Ok();
});

app.MapDelete("/api/admin/toppings/{id:int}", async (int id, DbConnectionFactory dbFactory) =>
{
    using var conn = dbFactory.CreateConnection();
    await conn.ExecuteAsync("DELETE FROM dbo.Toppings WHERE Id = @Id", new { Id = id });
    return Results.Ok();
});

// ============================================================
// ADMIN: IMAGE UPLOAD
// ============================================================
app.MapPost("/api/admin/upload", async (IFormFile file, IWebHostEnvironment env) =>
{
    if (file is null || file.Length == 0)
        return Results.BadRequest(new { message = "Vui lòng chọn tệp ảnh." });
    if (file.Length > 5 * 1024 * 1024)
        return Results.BadRequest(new { message = "Ảnh tối đa 5MB." });

    var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
    var allowed = new[] { ".jpg", ".jpeg", ".png", ".webp", ".gif" };
    if (!allowed.Contains(ext))
        return Results.BadRequest(new { message = "Chỉ hỗ trợ ảnh JPG, PNG, WEBP hoặc GIF." });

    var webRoot = env.WebRootPath ?? Path.Combine(env.ContentRootPath, "wwwroot");
    var uploadsDir = Path.Combine(webRoot, "uploads");
    Directory.CreateDirectory(uploadsDir);

    var fileName = $"{Guid.NewGuid():N}{ext}";
    var filePath = Path.Combine(uploadsDir, fileName);
    await using var stream = File.Create(filePath);
    await file.CopyToAsync(stream);

    return Results.Ok(new { url = $"/uploads/{fileName}" });
}).DisableAntiforgery();

// ============================================================
// ADMIN: BANNERS
// ============================================================
app.MapGet("/api/admin/banners", async (DbConnectionFactory dbFactory) =>
{
    using var conn = dbFactory.CreateConnection();
    var list = await conn.QueryAsync<BannerDto>(
        "SELECT Id, Title, Subtitle, BadgeText, BgColor, ImageUrl, StartDate, EndDate, IsActive, SortOrder FROM dbo.Banners ORDER BY SortOrder, Id DESC");
    return Results.Ok(list);
});

app.MapPost("/api/admin/banners", async (UpsertBannerRequest req, DbConnectionFactory dbFactory) =>
{
    using var conn = dbFactory.CreateConnection();
    var id = await conn.ExecuteScalarAsync<int>(@"
        INSERT INTO dbo.Banners (Title, Subtitle, BadgeText, BgColor, ImageUrl, StartDate, EndDate, IsActive, SortOrder)
        OUTPUT INSERTED.Id
        VALUES (@Title, @Subtitle, @BadgeText, @BgColor, @ImageUrl, @StartDate, @EndDate, @IsActive, @SortOrder)", req);
    return Results.Ok(new { id });
});

app.MapPut("/api/admin/banners/{id:int}", async (int id, UpsertBannerRequest req, DbConnectionFactory dbFactory) =>
{
    using var conn = dbFactory.CreateConnection();
    await conn.ExecuteAsync(@"
        UPDATE dbo.Banners
        SET Title = @Title, Subtitle = @Subtitle, BadgeText = @BadgeText, BgColor = @BgColor,
            ImageUrl = @ImageUrl, StartDate = @StartDate, EndDate = @EndDate, IsActive = @IsActive, SortOrder = @SortOrder
        WHERE Id = @Id",
        new { Id = id, req.Title, req.Subtitle, req.BadgeText, req.BgColor, req.ImageUrl, req.StartDate, req.EndDate, req.IsActive, req.SortOrder });
    return Results.Ok();
});

app.MapDelete("/api/admin/banners/{id:int}", async (int id, DbConnectionFactory dbFactory) =>
{
    using var conn = dbFactory.CreateConnection();
    await conn.ExecuteAsync("DELETE FROM dbo.Banners WHERE Id = @Id", new { Id = id });
    return Results.Ok();
});

// ============================================================
// ADMIN: STORES & STAFF ACCOUNTS
// ============================================================
app.MapGet("/api/admin/stores", async (DbConnectionFactory dbFactory) =>
{
    using var conn = dbFactory.CreateConnection();
    var list = await conn.QueryAsync<StoreDto>("SELECT Id, Name, Address, Phone, IsActive FROM dbo.Stores ORDER BY Id");
    return Results.Ok(list);
});

app.MapPost("/api/admin/stores", async (UpsertStoreRequest req, DbConnectionFactory dbFactory) =>
{
    using var conn = dbFactory.CreateConnection();
    var id = await conn.ExecuteScalarAsync<int>(
        "INSERT INTO dbo.Stores (Name, Address, Phone, IsActive) OUTPUT INSERTED.Id VALUES (@Name, @Address, @Phone, @IsActive)", req);
    return Results.Ok(new { id });
});

app.MapPut("/api/admin/stores/{id:int}", async (int id, UpsertStoreRequest req, DbConnectionFactory dbFactory) =>
{
    using var conn = dbFactory.CreateConnection();
    await conn.ExecuteAsync(
        "UPDATE dbo.Stores SET Name = @Name, Address = @Address, Phone = @Phone, IsActive = @IsActive WHERE Id = @Id",
        new { Id = id, req.Name, req.Address, req.Phone, req.IsActive });
    return Results.Ok();
});

app.MapGet("/api/admin/users", async (DbConnectionFactory dbFactory) =>
{
    using var conn = dbFactory.CreateConnection();
    var list = await conn.QueryAsync<UserDto>(@"
        SELECT u.Id, u.Username, u.FullName, u.Role, u.StoreId,
               s.Name AS StoreName, s.Address AS StoreAddress, s.Phone AS StorePhone, u.IsActive
        FROM dbo.Users u
        LEFT JOIN dbo.Stores s ON u.StoreId = s.Id
        ORDER BY u.Role, u.StoreId, u.Id");
    return Results.Ok(list);
});

app.MapPost("/api/admin/users", async (UpsertUserRequest req, DbConnectionFactory dbFactory) =>
{
    using var conn = dbFactory.CreateConnection();
    var exists = await conn.ExecuteScalarAsync<int>("SELECT COUNT(1) FROM dbo.Users WHERE Username = @Username", new { req.Username });
    if (exists > 0)
        return Results.Conflict(new { message = "Tên đăng nhập đã tồn tại." });

    var id = await conn.ExecuteScalarAsync<int>(@"
        INSERT INTO dbo.Users (Username, PasswordHash, FullName, Role, StoreId, IsActive)
        OUTPUT INSERTED.Id
        VALUES (@Username, @Password, @FullName, @Role, @StoreId, @IsActive)",
        new { req.Username, Password = string.IsNullOrEmpty(req.Password) ? "123456" : req.Password, req.FullName, req.Role, req.StoreId, req.IsActive });
    return Results.Ok(new { id });
});

app.MapPut("/api/admin/users/{id:int}", async (int id, UpsertUserRequest req, DbConnectionFactory dbFactory) =>
{
    using var conn = dbFactory.CreateConnection();
    if (!string.IsNullOrWhiteSpace(req.Password))
    {
        await conn.ExecuteAsync(@"
            UPDATE dbo.Users SET Username = @Username, PasswordHash = @Password, FullName = @FullName,
                Role = @Role, StoreId = @StoreId, IsActive = @IsActive WHERE Id = @Id",
            new { Id = id, req.Username, req.Password, req.FullName, req.Role, req.StoreId, req.IsActive });
    }
    else
    {
        await conn.ExecuteAsync(@"
            UPDATE dbo.Users SET Username = @Username, FullName = @FullName,
                Role = @Role, StoreId = @StoreId, IsActive = @IsActive WHERE Id = @Id",
            new { Id = id, req.Username, req.FullName, req.Role, req.StoreId, req.IsActive });
    }
    return Results.Ok();
});

app.MapDelete("/api/admin/users/{id:int}", async (int id, DbConnectionFactory dbFactory) =>
{
    using var conn = dbFactory.CreateConnection();
    var hasOrders = await conn.ExecuteScalarAsync<int>("SELECT COUNT(1) FROM dbo.Orders WHERE UserId = @Id", new { Id = id });
    if (hasOrders > 0)
    {
        await conn.ExecuteAsync("UPDATE dbo.Users SET IsActive = 0 WHERE Id = @Id", new { Id = id });
        return Results.Ok(new { softDeleted = true });
    }
    await conn.ExecuteAsync("DELETE FROM dbo.Users WHERE Id = @Id", new { Id = id });
    return Results.Ok();
});

// ============================================================
// ADMIN: SALES REPORT BY STORE & STAFF ACCOUNT
// ============================================================
app.MapGet("/api/admin/reports/sales", async (
    DateTime? from, DateTime? to, int? storeId, int? userId, DbConnectionFactory dbFactory) =>
{
    using var conn = dbFactory.CreateConnection();
    var fromDate = from ?? DateTime.Today.AddDays(-30);
    var toDate = (to ?? DateTime.Today).Date.AddDays(1).AddSeconds(-1);

    var byStaff = await conn.QueryAsync(@"
        SELECT s.Id AS StoreId, s.Name AS StoreName,
               u.Id AS UserId, u.Username, u.FullName AS StaffName, u.Role,
               COUNT(DISTINCT o.Id) AS OrderCount,
               ISNULL(SUM(oi.Quantity), 0) AS TotalCups,
               ISNULL(SUM(CASE WHEN oi.IsGift = 1 THEN oi.Quantity ELSE 0 END), 0) AS GiftCups,
               ISNULL((SELECT SUM(o2.FinalTotal) FROM dbo.Orders o2
                       WHERE o2.UserId = u.Id AND o2.StoreId = s.Id
                         AND o2.CreatedAt BETWEEN @FromDate AND @ToDate), 0) AS TotalRevenue
        FROM dbo.Users u
        INNER JOIN dbo.Stores s ON u.StoreId = s.Id
        LEFT JOIN dbo.Orders o ON o.UserId = u.Id AND o.StoreId = s.Id AND o.CreatedAt BETWEEN @FromDate AND @ToDate
        LEFT JOIN dbo.OrderItems oi ON oi.OrderId = o.Id
        WHERE (@StoreId IS NULL OR s.Id = @StoreId)
          AND (@UserId IS NULL OR u.Id = @UserId)
        GROUP BY s.Id, s.Name, u.Id, u.Username, u.FullName, u.Role
        ORDER BY TotalRevenue DESC, s.Id, u.Id",
        new { FromDate = fromDate, ToDate = toDate, StoreId = storeId, UserId = userId });

    var byStore = await conn.QueryAsync(@"
        SELECT s.Id AS StoreId, s.Name AS StoreName,
               COUNT(DISTINCT o.Id) AS OrderCount,
               ISNULL(SUM(oi.Quantity), 0) AS TotalCups,
               ISNULL((SELECT SUM(o2.FinalTotal) FROM dbo.Orders o2
                       WHERE o2.StoreId = s.Id AND o2.CreatedAt BETWEEN @FromDate AND @ToDate), 0) AS TotalRevenue
        FROM dbo.Stores s
        LEFT JOIN dbo.Orders o ON o.StoreId = s.Id AND o.CreatedAt BETWEEN @FromDate AND @ToDate
        LEFT JOIN dbo.OrderItems oi ON oi.OrderId = o.Id
        WHERE (@StoreId IS NULL OR s.Id = @StoreId)
        GROUP BY s.Id, s.Name
        ORDER BY TotalRevenue DESC",
        new { FromDate = fromDate, ToDate = toDate, StoreId = storeId });

    var topProducts = await conn.QueryAsync(@"
        SELECT TOP 10 oi.ProductName,
               SUM(oi.Quantity) AS TotalCups,
               SUM(oi.LineTotal) AS TotalRevenue
        FROM dbo.OrderItems oi
        INNER JOIN dbo.Orders o ON oi.OrderId = o.Id
        WHERE o.CreatedAt BETWEEN @FromDate AND @ToDate
          AND (@StoreId IS NULL OR o.StoreId = @StoreId)
          AND (@UserId IS NULL OR o.UserId = @UserId)
        GROUP BY oi.ProductName
        ORDER BY TotalCups DESC",
        new { FromDate = fromDate, ToDate = toDate, StoreId = storeId, UserId = userId });

    return Results.Ok(new { byStaff, byStore, topProducts });
});

app.MapFallbackToFile("index.html");

app.Run();

static async Task<OrderReceiptDto?> GetOrderReceiptAsync(System.Data.IDbConnection conn, int orderId)
{
    var header = await conn.QueryFirstOrDefaultAsync(@"
        SELECT o.Id, o.OrderCode, o.StoreId, s.Name AS StoreName, s.Address AS StoreAddress, s.Phone AS StorePhone,
               o.UserId, u.FullName AS StaffName, o.MemberPhone, m.FullName AS MemberName,
               o.MemberDiscountPercent, o.SubTotal, o.MemberDiscountAmount, o.FinalTotal,
               o.PaymentMethod, o.CashReceived, o.ChangeAmount, o.Note, o.CreatedAt
        FROM dbo.Orders o
        INNER JOIN dbo.Stores s ON o.StoreId = s.Id
        INNER JOIN dbo.Users u ON o.UserId = u.Id
        LEFT JOIN dbo.Members m ON o.MemberId = m.Id
        WHERE o.Id = @OrderId", new { OrderId = orderId });

    if (header is null) return null;

    var items = (await conn.QueryAsync<OrderItemReceiptDto>(@"
        SELECT Id, ProductId, ProductName, OriginalPrice, DiscountPercent, EffectiveUnitPrice,
               IsGift, Quantity, ToppingsJson, ToppingsTotalPerCup, LineTotal
        FROM dbo.OrderItems WHERE OrderId = @OrderId ORDER BY Id", new { OrderId = orderId })).ToList();

    return new OrderReceiptDto(
        (int)header.Id, (string)header.OrderCode, (int)header.StoreId, (string)header.StoreName,
        (string?)header.StoreAddress, (string?)header.StorePhone, (int)header.UserId, (string)header.StaffName,
        (string?)header.MemberPhone, (string?)header.MemberName, (decimal)header.MemberDiscountPercent,
        (decimal)header.SubTotal, (decimal)header.MemberDiscountAmount, (decimal)header.FinalTotal,
        (string)header.PaymentMethod, (decimal)header.CashReceived, (decimal)header.ChangeAmount,
        (string?)header.Note, (DateTime)header.CreatedAt, items);
}
