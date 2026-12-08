-- Devan Cafe Shop - SQL Server Database Schema & Seed Data
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = N'DevanCafeShop')
BEGIN
    CREATE DATABASE [DevanCafeShop];
END
GO

USE [DevanCafeShop];
GO

-- 1. Stores (Tiệm / Chi nhánh)
IF OBJECT_ID('dbo.Stores', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Stores (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        Name NVARCHAR(150) NOT NULL,
        Address NVARCHAR(255) NULL,
        Phone NVARCHAR(30) NULL,
        IsActive BIT NOT NULL DEFAULT 1,
        CreatedAt DATETIME2 NOT NULL DEFAULT GETDATE()
    );
END
GO

-- 2. Users (Nhân viên & Chủ cửa hàng)
IF OBJECT_ID('dbo.Users', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Users (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        Username NVARCHAR(80) NOT NULL UNIQUE,
        PasswordHash NVARCHAR(255) NOT NULL,
        FullName NVARCHAR(150) NOT NULL,
        Role NVARCHAR(20) NOT NULL CHECK (Role IN ('Admin', 'Staff')),
        StoreId INT NULL FOREIGN KEY REFERENCES dbo.Stores(Id),
        IsActive BIT NOT NULL DEFAULT 1,
        CreatedAt DATETIME2 NOT NULL DEFAULT GETDATE()
    );
END
GO

-- 3. Categories (Danh mục đồ uống)
IF OBJECT_ID('dbo.Categories', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Categories (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        Name NVARCHAR(120) NOT NULL,
        Description NVARCHAR(255) NULL,
        SortOrder INT NOT NULL DEFAULT 0,
        IsActive BIT NOT NULL DEFAULT 1
    );
END
GO

-- 4. Products (Đồ uống)
IF OBJECT_ID('dbo.Products', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Products (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        CategoryId INT NOT NULL FOREIGN KEY REFERENCES dbo.Categories(Id),
        Name NVARCHAR(150) NOT NULL,
        Description NVARCHAR(300) NULL,
        BasePrice DECIMAL(18,0) NOT NULL,
        ImageUrl NVARCHAR(500) NULL,
        DiscountPercent DECIMAL(5,2) NOT NULL DEFAULT 0,
        DiscountStart DATETIME2 NULL,
        DiscountEnd DATETIME2 NULL,
        IsAvailable BIT NOT NULL DEFAULT 1,
        CreatedAt DATETIME2 NOT NULL DEFAULT GETDATE()
    );
END
GO

-- 5. Toppings
IF OBJECT_ID('dbo.Toppings', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Toppings (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        Name NVARCHAR(120) NOT NULL,
        Price DECIMAL(18,0) NOT NULL,
        IsAvailable BIT NOT NULL DEFAULT 1
    );
END
GO

-- 6. Banners (Quảng cáo ưu đãi)
IF OBJECT_ID('dbo.Banners', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Banners (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        Title NVARCHAR(200) NOT NULL,
        Subtitle NVARCHAR(400) NULL,
        BadgeText NVARCHAR(80) NULL,
        BgColor NVARCHAR(50) NULL,
        ImageUrl NVARCHAR(500) NULL,
        StartDate DATETIME2 NOT NULL,
        EndDate DATETIME2 NOT NULL,
        IsActive BIT NOT NULL DEFAULT 1,
        SortOrder INT NOT NULL DEFAULT 0
    );
END
GO

-- 7. Members (Khách hàng thành viên)
IF OBJECT_ID('dbo.Members', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Members (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        Phone NVARCHAR(20) NOT NULL UNIQUE,
        FullName NVARCHAR(150) NOT NULL,
        TierName NVARCHAR(50) NOT NULL DEFAULT N'Thành viên',
        DiscountPercent DECIMAL(5,2) NOT NULL DEFAULT 5,
        Points INT NOT NULL DEFAULT 0,
        CreatedAt DATETIME2 NOT NULL DEFAULT GETDATE()
    );
END
GO

-- 8. Orders (Hóa đơn bán hàng)
IF OBJECT_ID('dbo.Orders', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Orders (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        OrderCode NVARCHAR(40) NOT NULL UNIQUE,
        StoreId INT NOT NULL FOREIGN KEY REFERENCES dbo.Stores(Id),
        UserId INT NOT NULL FOREIGN KEY REFERENCES dbo.Users(Id),
        MemberId INT NULL FOREIGN KEY REFERENCES dbo.Members(Id),
        MemberPhone NVARCHAR(20) NULL,
        MemberDiscountPercent DECIMAL(5,2) NOT NULL DEFAULT 0,
        SubTotal DECIMAL(18,0) NOT NULL,
        MemberDiscountAmount DECIMAL(18,0) NOT NULL DEFAULT 0,
        FinalTotal DECIMAL(18,0) NOT NULL,
        PaymentMethod NVARCHAR(20) NOT NULL CHECK (PaymentMethod IN ('Cash', 'Transfer')),
        CashReceived DECIMAL(18,0) NOT NULL DEFAULT 0,
        ChangeAmount DECIMAL(18,0) NOT NULL DEFAULT 0,
        Note NVARCHAR(300) NULL,
        CreatedAt DATETIME2 NOT NULL DEFAULT GETDATE()
    );
END
GO

-- 9. OrderItems (Chi tiết hóa đơn)
IF OBJECT_ID('dbo.OrderItems', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.OrderItems (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        OrderId INT NOT NULL FOREIGN KEY REFERENCES dbo.Orders(Id) ON DELETE CASCADE,
        ProductId INT NOT NULL FOREIGN KEY REFERENCES dbo.Products(Id),
        ProductName NVARCHAR(150) NOT NULL,
        OriginalPrice DECIMAL(18,0) NOT NULL,
        DiscountPercent DECIMAL(5,2) NOT NULL DEFAULT 0,
        EffectiveUnitPrice DECIMAL(18,0) NOT NULL,
        IsGift BIT NOT NULL DEFAULT 0,
        Quantity INT NOT NULL,
        ToppingsJson NVARCHAR(MAX) NULL,
        ToppingsTotalPerCup DECIMAL(18,0) NOT NULL DEFAULT 0,
        LineTotal DECIMAL(18,0) NOT NULL
    );
END
GO

-- 10. AppSettings (Cấu hình hệ thống & Theme)
IF OBJECT_ID('dbo.AppSettings', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.AppSettings (
        SettingKey NVARCHAR(80) PRIMARY KEY,
        SettingValue NVARCHAR(MAX) NOT NULL,
        UpdatedAt DATETIME2 NOT NULL DEFAULT GETDATE()
    );
END
GO

-- Seed initial data if empty
IF NOT EXISTS (SELECT 1 FROM dbo.Stores)
BEGIN
    INSERT INTO dbo.Stores (Name, Address, Phone) VALUES
    (N'Devan Cafe - Quận 1', N'123 Nguyễn Huệ, Quận 1, TP.HCM', '02838123456'),
    (N'Devan Cafe - Quận 3', N'45 Võ Văn Tần, Quận 3, TP.HCM', '02839654321');
END
GO

IF NOT EXISTS (SELECT 1 FROM dbo.Users)
BEGIN
    -- Passwords stored as plain/demo hash for quick testing: admin123 and 123456
    INSERT INTO dbo.Users (Username, PasswordHash, FullName, Role, StoreId) VALUES
    ('admin', 'admin123', N'Chủ Cửa Hàng', 'Admin', 1),
    ('nv_q1', '123456', N'Nguyễn Minh Anh (Q1)', 'Staff', 1),
    ('nv_q1_ca2', '123456', N'Lê Hoàng Nam (Q1)', 'Staff', 1),
    ('nv_q3', '123456', N'Trần Thảo Vy (Q3)', 'Staff', 2);
END
GO

IF NOT EXISTS (SELECT 1 FROM dbo.Categories)
BEGIN
    INSERT INTO dbo.Categories (Name, Description, SortOrder) VALUES
    (N'Cafe', N'Cà phê pha máy & pha phin truyền thống', 1),
    (N'Trà thuần', N'Trà nguyên bản thanh mát, đậm vị', 2),
    (N'Trà trái cây', N'Trà kết hợp trái cây tươi nhiệt đới', 3),
    (N'Đá xay & Sữa', N'Thức uống đá xay mát lạnh và sữa tươi', 4);
END
GO

IF NOT EXISTS (SELECT 1 FROM dbo.Products)
BEGIN
    DECLARE @catCafe INT = (SELECT TOP 1 Id FROM dbo.Categories WHERE Name = N'Cafe');
    DECLARE @catTraThuan INT = (SELECT TOP 1 Id FROM dbo.Categories WHERE Name = N'Trà thuần');
    DECLARE @catTraTraiCay INT = (SELECT TOP 1 Id FROM dbo.Categories WHERE Name = N'Trà trái cây');
    DECLARE @catDaXay INT = (SELECT TOP 1 Id FROM dbo.Categories WHERE Name = N'Đá xay & Sữa');

    INSERT INTO dbo.Products (CategoryId, Name, Description, BasePrice, DiscountPercent, DiscountStart, DiscountEnd) VALUES
    (@catCafe, N'Cà phê sữa đá', N'Cà phê phin đậm đà hòa quyện sữa đặc béo ngậy', 35000, 0, NULL, NULL),
    (@catCafe, N'Bạc xỉu đá', N'Sữa tươi béo mịn cùng chút cà phê thơm dịu', 39000, 15, DATEADD(DAY, -1, GETDATE()), DATEADD(DAY, 14, GETDATE())),
    (@catCafe, N'Americano đá', N'Espresso pha loãng thanh nhẹ, tỉnh táo', 42000, 0, NULL, NULL),
    (@catCafe, N'Latte Caramel', N'Espresso, sữa tươi đánh bọt và sốt caramel', 52000, 10, DATEADD(DAY, -1, GETDATE()), DATEADD(DAY, 7, GETDATE())),
    (@catTraThuan, N'Trà Ô Long nguyên lá', N'Trà Ô Long rang thơm dịu, hậu vị ngọt', 38000, 0, NULL, NULL),
    (@catTraThuan, N'Hồng trà kem cheese', N'Hồng trà đậm vị phủ lớp kem cheese mặn béo', 48000, 20, DATEADD(DAY, -1, GETDATE()), DATEADD(DAY, 10, GETDATE())),
    (@catTraThuan, N'Trà Lài thanh mát', N'Trà xanh ướp hoa lài tự nhiên thơm ngát', 35000, 0, NULL, NULL),
    (@catTraTraiCay, N'Trà đào cam sả', N'Trà đen thơm lừng cùng đào miếng, cam tươi và sả', 49000, 15, DATEADD(DAY, -1, GETDATE()), DATEADD(DAY, 14, GETDATE())),
    (@catTraTraiCay, N'Trà vải hoa hồng', N'Trà lài kết hợp vải thiều ngọt thanh và hương hoa hồng', 49000, 0, NULL, NULL),
    (@catTraTraiCay, N'Trà ổi hồng chanh dây', N'Vị chua ngọt nhiệt đới giải nhiệt cực đã', 52000, 0, NULL, NULL),
    (@catDaXay, N'Matcha đá xay', N'Bột matcha Nhật Bản xay mịn cùng kem tươi', 58000, 10, DATEADD(DAY, -1, GETDATE()), DATEADD(DAY, 10, GETDATE())),
    (@catDaXay, N'Sữa tươi trân châu đường đen', N'Sữa tươi thanh trùng cùng trân châu đường đen dẻo thơm', 48000, 0, NULL, NULL);
END
GO

IF NOT EXISTS (SELECT 1 FROM dbo.Toppings)
BEGIN
    INSERT INTO dbo.Toppings (Name, Price) VALUES
    (N'Trân châu trắng', 8000),
    (N'Trân châu đường đen', 10000),
    (N'Kem cheese', 12000),
    (N'Thạch đào / vải', 8000),
    (N'Pudding trứng', 10000),
    (N'Thêm Shot Espresso', 12000);
END
GO

IF NOT EXISTS (SELECT 1 FROM dbo.Banners)
BEGIN
    INSERT INTO dbo.Banners (Title, Subtitle, BadgeText, BgColor, StartDate, EndDate, SortOrder) VALUES
    (N'ƯU ĐÃI HÔM NAY: GIẢM ĐẾN 20% HỒNG TRÀ & TRÀ ĐÀO', N'Áp dụng trực tiếp trên từng ly khi đặt tại quầy. Nhập SĐT thành viên để giảm thêm!', N'HOT DEAL', N'linear-gradient(135deg, #FF6B35 0%, #F7931E 100%)', DATEADD(DAY, -1, GETDATE()), DATEADD(DAY, 30, GETDATE()), 1),
    (N'COMBO MUA 2 TẶNG 1 - KHUNG GIỜ VÀNG', N'Nhân viên chọn nút "Tặng 0đ" trên ly tặng để áp dụng chương trình Mua 2 Tặng 1 cho khách!', N'MUA 2 TẶNG 1', N'linear-gradient(135deg, #10B981 0%, #059669 100%)', DATEADD(DAY, -1, GETDATE()), DATEADD(DAY, 30, GETDATE()), 2);
END
GO

IF NOT EXISTS (SELECT 1 FROM dbo.Members)
BEGIN
    INSERT INTO dbo.Members (Phone, FullName, TierName, DiscountPercent, Points) VALUES
    ('0901234567', N'Nguyễn Văn An', N'VIP Vàng', 10, 250),
    ('0912345678', N'Trần Thị Bình', N'Thân thiết', 5, 120),
    ('0987654321', N'Lê Minh Châu', N'Kim Cương', 15, 580);
END
GO

IF NOT EXISTS (SELECT 1 FROM dbo.AppSettings WHERE SettingKey = 'ActiveTheme')
BEGIN
    INSERT INTO dbo.AppSettings (SettingKey, SettingValue) VALUES
    ('ActiveTheme', 'default'),
    ('ShopName', N'Devan Cafe Shop');
END
GO
