// src/Leases/lease.service.ts
import { getDbPool } from "../db/config.js";

export interface LeaseResponse {
  LeaseID: number;
  BookingID: number;
  LeaseNumber: string;
  StartDate: Date;
  EndDate: Date;
  MonthlyRent: number;
  SecurityDeposit: number;
  Status: string;
  CreatedAt: Date;
  
  booking?: {
    BookingID: number;
    TenantID: number;
    UnitID: number;
    MoveInDate: Date;
    Notes: string | null;
    
    tenant?: {
      UserID: number;
      FirstName: string;
      LastName: string;
      Email: string;
      PhoneNumber: string;
    } | null;
    
    unit?: {
      UnitID: number;
      UnitNumber: string;
      UnitName: string | null;
      MonthlyRent: number;
    } | null;
  } | null;
}

// ✅ Generate lease number
const generateLeaseNumber = (): string => {
  const prefix = "LSE";
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `${prefix}-${timestamp}-${random}`;
};

// ✅ Get all leases
export const getAllLeases = async (): Promise<LeaseResponse[]> => {
  const db = await getDbPool();
  const query = `
    SELECT l.*, b.TenantID, b.UnitID, b.MoveInDate, b.Notes,
           t.FirstName as t_FirstName, t.LastName as t_LastName,
           t.Email as t_Email, t.PhoneNumber as t_PhoneNumber,
           u.UnitNumber, u.UnitName, u.MonthlyRent as u_MonthlyRent
    FROM Leases l
    LEFT JOIN Bookings b ON l.BookingID = b.BookingID
    LEFT JOIN Users t ON b.TenantID = t.UserID
    LEFT JOIN Units u ON b.UnitID = u.UnitID
    ORDER BY l.CreatedAt DESC
  `;
  const result = await db.request().query(query);
  
  return result.recordset.map((row: any) => ({
    LeaseID: row.LeaseID,
    BookingID: row.BookingID,
    LeaseNumber: row.LeaseNumber,
    StartDate: row.StartDate,
    EndDate: row.EndDate,
    MonthlyRent: row.MonthlyRent,
    SecurityDeposit: row.SecurityDeposit,
    Status: row.Status,
    CreatedAt: row.CreatedAt,
    
    booking: {
      BookingID: row.BookingID,
      TenantID: row.TenantID,
      UnitID: row.UnitID,
      MoveInDate: row.MoveInDate,
      Notes: row.Notes,
      
      tenant: row.TenantID ? {
        UserID: row.TenantID,
        FirstName: row.t_FirstName,
        LastName: row.t_LastName,
        Email: row.t_Email,
        PhoneNumber: row.t_PhoneNumber
      } : null,
      
      unit: row.UnitID ? {
        UnitID: row.UnitID,
        UnitNumber: row.UnitNumber,
        UnitName: row.UnitName,
        MonthlyRent: row.u_MonthlyRent
      } : null
    }
  }));
};

// ✅ Get lease by ID
export const getLeaseById = async (LeaseID: number): Promise<LeaseResponse | null> => {
  const db = await getDbPool();
  const query = `
    SELECT l.*, b.TenantID, b.UnitID, b.MoveInDate, b.Notes,
           t.FirstName as t_FirstName, t.LastName as t_LastName,
           t.Email as t_Email, t.PhoneNumber as t_PhoneNumber,
           u.UnitNumber, u.UnitName, u.MonthlyRent as u_MonthlyRent
    FROM Leases l
    LEFT JOIN Bookings b ON l.BookingID = b.BookingID
    LEFT JOIN Users t ON b.TenantID = t.UserID
    LEFT JOIN Units u ON b.UnitID = u.UnitID
    WHERE l.LeaseID = @LeaseID
  `;
  const result = await db.request()
    .input("LeaseID", LeaseID)
    .query(query);
    
  if (!result.recordset.length) return null;
  
  const row = result.recordset[0];
  return {
    LeaseID: row.LeaseID,
    BookingID: row.BookingID,
    LeaseNumber: row.LeaseNumber,
    StartDate: row.StartDate,
    EndDate: row.EndDate,
    MonthlyRent: row.MonthlyRent,
    SecurityDeposit: row.SecurityDeposit,
    Status: row.Status,
    CreatedAt: row.CreatedAt,
    
    booking: {
      BookingID: row.BookingID,
      TenantID: row.TenantID,
      UnitID: row.UnitID,
      MoveInDate: row.MoveInDate,
      Notes: row.Notes,
      
      tenant: row.TenantID ? {
        UserID: row.TenantID,
        FirstName: row.t_FirstName,
        LastName: row.t_LastName,
        Email: row.t_Email,
        PhoneNumber: row.t_PhoneNumber
      } : null,
      
      unit: row.UnitID ? {
        UnitID: row.UnitID,
        UnitNumber: row.UnitNumber,
        UnitName: row.UnitName,
        MonthlyRent: row.u_MonthlyRent
      } : null
    }
  };
};

// In your Lease.service.ts, update the createLease function:

export const createLease = async (data: {
  BookingID: number;
  StartDate: Date;
  EndDate: Date;
  MonthlyRent: number;
  SecurityDeposit: number;
  Terms?: string;
}): Promise<{ message: string; leaseId?: number; leaseNumber?: string }> => {
  const db = await getDbPool();
  
  // Check if booking exists and get tenant info
  const bookingCheck = await db.request()
    .input("BookingID", data.BookingID)
    .query(`
      SELECT b.BookingID, b.TenantID, u.UnitID, p.PropertyID
      FROM Bookings b
      INNER JOIN Units u ON b.UnitID = u.UnitID
      INNER JOIN Properties p ON u.PropertyID = p.PropertyID
      WHERE b.BookingID = @BookingID
    `);
    
  if (!bookingCheck.recordset.length) {
    throw new Error("Booking not found");
  }
  
  // Generate lease number (format: LEASE-YYYYMMDD-XXX)
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
  const randomNum = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  const leaseNumber = `LEASE-${dateStr}-${randomNum}`;
  
  const query = `
    INSERT INTO Leases (BookingID, LeaseNumber, StartDate, EndDate, MonthlyRent, SecurityDeposit, Terms, Status)
    OUTPUT INSERTED.LeaseID
    VALUES (@BookingID, @LeaseNumber, @StartDate, @EndDate, @MonthlyRent, @SecurityDeposit, @Terms, 'active')
  `;
  
  try {
    const result = await db.request()
      .input("BookingID", data.BookingID)
      .input("LeaseNumber", leaseNumber)
      .input("StartDate", data.StartDate)
      .input("EndDate", data.EndDate)
      .input("MonthlyRent", data.MonthlyRent)
      .input("SecurityDeposit", data.SecurityDeposit)
      .input("Terms", data.Terms || null)
      .query(query);
      
    const leaseId = result.recordset[0]?.LeaseID;
    
    if (leaseId) {
      // Update booking status to 'leased'
      await db.request()
        .input("BookingID", data.BookingID)
        .query("UPDATE Bookings SET Status = 'leased' WHERE BookingID = @BookingID");
        
      return {
        message: "Lease created successfully ✅",
        leaseId,
        leaseNumber // Return the generated lease number
      };
    } else {
      return { message: "Failed to create lease ❌" };
    }
  } catch (error: any) {
    throw new Error(error.message || "Failed to create lease");
  }
};

// ✅ Update lease
export const updateLease = async (
  LeaseID: number,
  data: {
    StartDate?: Date;
    EndDate?: Date;
    MonthlyRent?: number;
    SecurityDeposit?: number;
    Status?: string;
  }
): Promise<LeaseResponse | null> => {
  const db = await getDbPool();
  
  const query = `
    UPDATE Leases
    SET
      StartDate = COALESCE(@StartDate, StartDate),
      EndDate = COALESCE(@EndDate, EndDate),
      MonthlyRent = COALESCE(@MonthlyRent, MonthlyRent),
      SecurityDeposit = COALESCE(@SecurityDeposit, SecurityDeposit),
      Status = COALESCE(@Status, Status)
    WHERE LeaseID = @LeaseID
  `;
  
  await db.request()
    .input("LeaseID", LeaseID)
    .input("StartDate", data.StartDate ?? null)
    .input("EndDate", data.EndDate ?? null)
    .input("MonthlyRent", data.MonthlyRent ?? null)
    .input("SecurityDeposit", data.SecurityDeposit ?? null)
    .input("Status", data.Status ?? null)
    .query(query);
    
  return await getLeaseById(LeaseID);
};

// ✅ Get leases by tenant
export const getLeasesByTenant = async (TenantID: number): Promise<LeaseResponse[]> => {
  const db = await getDbPool();
  const query = `
    SELECT l.*, b.TenantID, b.UnitID,
           u.UnitNumber, u.UnitName,
           p.PropertyName, p.Address
    FROM Leases l
    INNER JOIN Bookings b ON l.BookingID = b.BookingID
    INNER JOIN Units u ON b.UnitID = u.UnitID
    INNER JOIN Properties p ON u.PropertyID = p.PropertyID
    WHERE b.TenantID = @TenantID
    ORDER BY l.StartDate DESC
  `;
  const result = await db.request()
    .input("TenantID", TenantID)
    .query(query);
  return result.recordset;
};

// ✅ Get active leases
export const getActiveLeases = async (): Promise<LeaseResponse[]> => {
  const db = await getDbPool();
  const query = `
    SELECT l.*, b.TenantID, b.UnitID,
           t.FirstName, t.LastName, t.Email,
           u.UnitNumber, u.UnitName
    FROM Leases l
    INNER JOIN Bookings b ON l.BookingID = b.BookingID
    INNER JOIN Users t ON b.TenantID = t.UserID
    INNER JOIN Units u ON b.UnitID = u.UnitID
    WHERE l.Status = 'active'
    AND l.EndDate >= GETDATE()
    ORDER BY l.EndDate
  `;
  const result = await db.request().query(query);
  return result.recordset;
};