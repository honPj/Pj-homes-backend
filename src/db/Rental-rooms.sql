-- Core User Table
CREATE TABLE Users (
    UserID INT PRIMARY KEY IDENTITY(1,1),
    Email VARCHAR(255) UNIQUE NOT NULL,
    PasswordHash VARCHAR(255) NOT NULL,
    FirstName VARCHAR(100) NOT NULL,
    LastName VARCHAR(100) NOT NULL,
    PhoneNumber VARCHAR(20),
    UserType VARCHAR(20) NOT NULL CHECK (UserType IN ('admin', 'owner', 'tenant')),
    IsActive BIT DEFAULT 1,
    CreatedAt DATETIME DEFAULT GETDATE()
);

-- Properties Table
CREATE TABLE Properties (
    PropertyID INT PRIMARY KEY IDENTITY(1,1),
    OwnerID INT NOT NULL,
    PropertyName VARCHAR(200) NOT NULL,
    Address VARCHAR(500) NOT NULL,
    City VARCHAR(100) NOT NULL,
    State VARCHAR(100),
    ZipCode VARCHAR(20),
    CreatedAt DATETIME DEFAULT GETDATE(),
    CONSTRAINT FK_Properties_Owner FOREIGN KEY (OwnerID) REFERENCES Users(UserID)
);

-- Units/Rooms Table
CREATE TABLE Units (
    UnitID INT PRIMARY KEY IDENTITY(1,1),
    PropertyID INT NOT NULL,
    UnitNumber VARCHAR(50) NOT NULL,
    UnitName VARCHAR(100),
    Bedrooms INT NOT NULL,
    Bathrooms DECIMAL(3,1) NOT NULL,
    MonthlyRent DECIMAL(10,2) NOT NULL,
    IsAvailable BIT DEFAULT 1,
    Description TEXT,
    CreatedAt DATETIME DEFAULT GETDATE(),
    CONSTRAINT FK_Units_Property FOREIGN KEY (PropertyID) REFERENCES Properties(PropertyID)
);

-- Bookings Table
CREATE TABLE Bookings (
    BookingID INT PRIMARY KEY IDENTITY(1,1),
    TenantID INT NOT NULL,
    UnitID INT NOT NULL,
    Status VARCHAR(20) DEFAULT 'pending' CHECK (Status IN ('pending', 'approved', 'rejected', 'cancelled')),
    MoveInDate DATE NOT NULL,
    MoveOutDate DATE,
    BookingDate DATETIME DEFAULT GETDATE(),
    ApprovedDate DATETIME,
    ApprovedBy INT,
    Notes TEXT,
    CONSTRAINT FK_Bookings_Tenant FOREIGN KEY (TenantID) REFERENCES Users(UserID),
    CONSTRAINT FK_Bookings_Unit FOREIGN KEY (UnitID) REFERENCES Units(UnitID),
    CONSTRAINT FK_Bookings_ApprovedBy FOREIGN KEY (ApprovedBy) REFERENCES Users(UserID)
);

-- Leases Table
CREATE TABLE Leases (
    LeaseID INT PRIMARY KEY IDENTITY(1,1),
    BookingID INT NOT NULL,
    StartDate DATE NOT NULL,
    EndDate DATE NOT NULL,
    MonthlyRent DECIMAL(10,2) NOT NULL,
    SecurityDeposit DECIMAL(10,2) NOT NULL,
    Status VARCHAR(20) DEFAULT 'active' CHECK (Status IN ('active', 'expired', 'terminated')),
    CreatedAt DATETIME DEFAULT GETDATE(),
    CONSTRAINT FK_Leases_Booking FOREIGN KEY (BookingID) REFERENCES Bookings(BookingID)
);

-- Payments Table
CREATE TABLE Payments (
    PaymentID INT PRIMARY KEY IDENTITY(1,1),
    LeaseID INT NOT NULL,
    TenantID INT NOT NULL,
    Amount DECIMAL(10,2) NOT NULL,
    PaymentDate DATETIME DEFAULT GETDATE(),
    DueDate DATE NOT NULL,
    Status VARCHAR(20) DEFAULT 'pending' CHECK (Status IN ('pending', 'paid', 'late', 'partial')),
    PaymentMethod VARCHAR(50),
    TransactionID VARCHAR(100),
    Notes TEXT,
    CONSTRAINT FK_Payments_Lease FOREIGN KEY (LeaseID) REFERENCES Leases(LeaseID),
    CONSTRAINT FK_Payments_Tenant FOREIGN KEY (TenantID) REFERENCES Users(UserID)
);

-- Incidents Table
CREATE TABLE Incidents (
    IncidentID INT PRIMARY KEY IDENTITY(1,1),
    TenantID INT NOT NULL,
    UnitID INT NOT NULL,
    Title VARCHAR(200) NOT NULL,
    Description TEXT NOT NULL,
    Category VARCHAR(50) NOT NULL,
    Status VARCHAR(20) DEFAULT 'reported' CHECK (Status IN ('reported', 'in_progress', 'resolved', 'closed')),
    Priority VARCHAR(20) DEFAULT 'medium' CHECK (Priority IN ('low', 'medium', 'high', 'emergency')),
    ReportedDate DATETIME DEFAULT GETDATE(),
    ResolvedDate DATETIME,
    AssignedTo INT,
    ResolutionNotes TEXT,
    CONSTRAINT FK_Incidents_Tenant FOREIGN KEY (TenantID) REFERENCES Users(UserID),
    CONSTRAINT FK_Incidents_Unit FOREIGN KEY (UnitID) REFERENCES Units(UnitID),
    CONSTRAINT FK_Incidents_AssignedTo FOREIGN KEY (AssignedTo) REFERENCES Users(UserID)
);

-- Basic indexes for performance
CREATE INDEX IX_Users_Email ON Users(Email);
CREATE INDEX IX_Users_UserType ON Users(UserType);
CREATE INDEX IX_Properties_OwnerID ON Properties(OwnerID);
CREATE INDEX IX_Units_PropertyID ON Units(PropertyID);
CREATE INDEX IX_Units_IsAvailable ON Units(IsAvailable);
CREATE INDEX IX_Bookings_TenantID ON Bookings(TenantID);
CREATE INDEX IX_Bookings_Status ON Bookings(Status);
CREATE INDEX IX_Payments_LeaseID ON Payments(LeaseID);
CREATE INDEX IX_Payments_Status ON Payments(Status);
CREATE INDEX IX_Incidents_Status ON Incidents(Status);
CREATE INDEX IX_Incidents_TenantID ON Incidents(TenantID);

select * from Incidents
