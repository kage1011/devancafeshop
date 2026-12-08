namespace DevanCafeApi.Models;

public record LoginRequest(string Username, string Password);

public record UserDto(
    int Id,
    string Username,
    string FullName,
    string Role,
    int? StoreId,
    string? StoreName,
    string? StoreAddress,
    string? StorePhone,
    bool IsActive
);

public record CategoryDto(int Id, string Name, string? Description, int SortOrder, bool IsActive);
public record UpsertCategoryRequest(string Name, string? Description, int SortOrder, bool IsActive);

public record ProductDto(
    int Id,
    int CategoryId,
    string CategoryName,
    string Name,
    string? Description,
    decimal BasePrice,
    string? ImageUrl,
    decimal DiscountPercent,
    DateTime? DiscountStart,
    DateTime? DiscountEnd,
    bool IsAvailable,
    decimal ActiveDiscountPercent,
    decimal EffectivePrice
);

public record UpsertProductRequest(
    int CategoryId,
    string Name,
    string? Description,
    decimal BasePrice,
    string? ImageUrl,
    decimal DiscountPercent,
    DateTime? DiscountStart,
    DateTime? DiscountEnd,
    bool IsAvailable
);

public record ToppingDto(int Id, string Name, decimal Price, bool IsAvailable);
public record UpsertToppingRequest(string Name, decimal Price, bool IsAvailable);

public record BannerDto(
    int Id,
    string Title,
    string? Subtitle,
    string? BadgeText,
    string? BgColor,
    string? ImageUrl,
    DateTime StartDate,
    DateTime EndDate,
    bool IsActive,
    int SortOrder
);

public record UpsertBannerRequest(
    string Title,
    string? Subtitle,
    string? BadgeText,
    string? BgColor,
    string? ImageUrl,
    DateTime StartDate,
    DateTime EndDate,
    bool IsActive,
    int SortOrder
);

public record StoreDto(int Id, string Name, string? Address, string? Phone, bool IsActive);
public record UpsertStoreRequest(string Name, string? Address, string? Phone, bool IsActive);

public record UpsertUserRequest(
    string Username,
    string? Password,
    string FullName,
    string Role,
    int? StoreId,
    bool IsActive
);

public record MemberDto(
    int Id,
    string Phone,
    string FullName,
    string TierName,
    decimal DiscountPercent,
    int Points
);

public record UpsertMemberRequest(
    string Phone,
    string FullName,
    string TierName,
    decimal DiscountPercent
);

public record SelectedToppingInput(int Id, string Name, decimal Price);

public record CreateOrderItemInput(
    int ProductId,
    int Quantity,
    bool IsGift,
    List<SelectedToppingInput>? Toppings
);

public record CreateOrderRequest(
    int StoreId,
    int UserId,
    string? MemberPhone,
    string PaymentMethod,
    decimal CashReceived,
    string? Note,
    List<CreateOrderItemInput> Items
);

public record OrderItemReceiptDto(
    int Id,
    int ProductId,
    string ProductName,
    decimal OriginalPrice,
    decimal DiscountPercent,
    decimal EffectiveUnitPrice,
    bool IsGift,
    int Quantity,
    string? ToppingsJson,
    decimal ToppingsTotalPerCup,
    decimal LineTotal
);

public record OrderReceiptDto(
    int Id,
    string OrderCode,
    int StoreId,
    string StoreName,
    string? StoreAddress,
    string? StorePhone,
    int UserId,
    string StaffName,
    string? MemberPhone,
    string? MemberName,
    decimal MemberDiscountPercent,
    decimal SubTotal,
    decimal MemberDiscountAmount,
    decimal FinalTotal,
    string PaymentMethod,
    decimal CashReceived,
    decimal ChangeAmount,
    string? Note,
    DateTime CreatedAt,
    List<OrderItemReceiptDto> Items
);

public record ThemeUpdateRequest(string Theme);
