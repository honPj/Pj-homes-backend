// src/Payments/payment.service.ts
import { getDbPool } from "../db/config.js";

export interface PaymentResponse {
  PaymentID: number;
  LeaseID: number;
  TenantID: number;
  Amount: number;
  PaymentDate: Date;
  DueDate: Date;
  Status: string;
  PaymentMethod: string | null;
  TransactionID: string | null;
  Notes: string | null;
  CreatedAt: Date;
  
  lease?: {
    LeaseNumber: string;
    MonthlyRent: number;
    StartDate: Date;
    EndDate: Date;
    
    tenant?: {
      UserID: number;
      FirstName: string;
      LastName: string;
      Email: string;
    } | null;
    
    unit?: {
      UnitNumber: string;
      UnitName: string | null;
    } | null;
  } | null;
}

// ✅ Get all payments
export const getAllPayments = async (): Promise<PaymentResponse[]> => {
  const db = await getDbPool();
  const query = `
    SELECT p.*, l.LeaseNumber, l.MonthlyRent, l.StartDate, l.EndDate,
           t.FirstName as t_FirstName, t.LastName as t_LastName, t.Email as t_Email,
           u.UnitNumber, u.UnitName
    FROM Payments p
    LEFT JOIN Leases l ON p.LeaseID = l.LeaseID
    LEFT JOIN Users t ON p.TenantID = t.UserID
    LEFT JOIN Bookings b ON l.BookingID = b.BookingID
    LEFT JOIN Units u ON b.UnitID = u.UnitID
    ORDER BY p.PaymentDate DESC
  `;
  const result = await db.request().query(query);
  
  return result.recordset.map((row: any) => ({
    PaymentID: row.PaymentID,
    LeaseID: row.LeaseID,
    TenantID: row.TenantID,
    Amount: row.Amount,
    PaymentDate: row.PaymentDate,
    DueDate: row.DueDate,
    Status: row.Status,
    PaymentMethod: row.PaymentMethod,
    TransactionID: row.TransactionID,
    Notes: row.Notes,
    CreatedAt: row.CreatedAt,
    
    lease: {
      LeaseNumber: row.LeaseNumber,
      MonthlyRent: row.MonthlyRent,
      StartDate: row.StartDate,
      EndDate: row.EndDate,
      
      tenant: row.TenantID ? {
        UserID: row.TenantID,
        FirstName: row.t_FirstName,
        LastName: row.t_LastName,
        Email: row.t_Email
      } : null,
      
      unit: row.UnitNumber ? {
        UnitNumber: row.UnitNumber,
        UnitName: row.UnitName
      } : null
    }
  }));
};

// ✅ Get payment by ID
export const getPaymentById = async (PaymentID: number): Promise<PaymentResponse | null> => {
  const db = await getDbPool();
  const query = `
    SELECT p.*, l.LeaseNumber, l.MonthlyRent, l.StartDate, l.EndDate,
           t.FirstName as t_FirstName, t.LastName as t_LastName, t.Email as t_Email,
           u.UnitNumber, u.UnitName
    FROM Payments p
    LEFT JOIN Leases l ON p.LeaseID = l.LeaseID
    LEFT JOIN Users t ON p.TenantID = t.UserID
    LEFT JOIN Bookings b ON l.BookingID = b.BookingID
    LEFT JOIN Units u ON b.UnitID = u.UnitID
    WHERE p.PaymentID = @PaymentID
  `;
  const result = await db.request()
    .input("PaymentID", PaymentID)
    .query(query);
    
  if (!result.recordset.length) return null;
  
  const row = result.recordset[0];
  return {
    PaymentID: row.PaymentID,
    LeaseID: row.LeaseID,
    TenantID: row.TenantID,
    Amount: row.Amount,
    PaymentDate: row.PaymentDate,
    DueDate: row.DueDate,
    Status: row.Status,
    PaymentMethod: row.PaymentMethod,
    TransactionID: row.TransactionID,
    Notes: row.Notes,
    CreatedAt: row.CreatedAt,
    
    lease: {
      LeaseNumber: row.LeaseNumber,
      MonthlyRent: row.MonthlyRent,
      StartDate: row.StartDate,
      EndDate: row.EndDate,
      
      tenant: row.TenantID ? {
        UserID: row.TenantID,
        FirstName: row.t_FirstName,
        LastName: row.t_LastName,
        Email: row.t_Email
      } : null,
      
      unit: row.UnitNumber ? {
        UnitNumber: row.UnitNumber,
        UnitName: row.UnitName
      } : null
    }
  };
};

// ✅ Create payment
export const createPayment = async (data: {
  LeaseID: number;
  TenantID: number;
  Amount: number;
  DueDate: Date;
  PaymentMethod?: string;
  TransactionID?: string;
  Notes?: string;
}): Promise<{ message: string; paymentId?: number }> => {
  const db = await getDbPool();
  
  // Verify lease exists and tenant matches
  const leaseCheck = await db.request()
    .input("LeaseID", data.LeaseID)
    .query(`
      SELECT l.LeaseID, b.TenantID 
      FROM Leases l
      INNER JOIN Bookings b ON l.BookingID = b.BookingID
      WHERE l.LeaseID = @LeaseID
    `);
    
  if (!leaseCheck.recordset.length) {
    throw new Error("Lease not found");
  }
  
  if (leaseCheck.recordset[0].TenantID !== data.TenantID) {
    throw new Error("Tenant does not match lease");
  }
  
  const query = `
    INSERT INTO Payments (LeaseID, TenantID, Amount, DueDate, PaymentMethod, TransactionID, Notes, Status)
    OUTPUT INSERTED.PaymentID
    VALUES (@LeaseID, @TenantID, @Amount, @DueDate, @PaymentMethod, @TransactionID, @Notes, 'pending')
  `;
  
  try {
    const result = await db.request()
      .input("LeaseID", data.LeaseID)
      .input("TenantID", data.TenantID)
      .input("Amount", data.Amount)
      .input("DueDate", data.DueDate)
      .input("PaymentMethod", data.PaymentMethod || null)
      .input("TransactionID", data.TransactionID || null)
      .input("Notes", data.Notes || null)
      .query(query);
      
    const paymentId = result.recordset[0]?.PaymentID;
    
    if (paymentId) {
      return {
        message: "Payment recorded successfully ✅",
        paymentId
      };
    } else {
      return { message: "Failed to record payment ❌" };
    }
  } catch (error: any) {
    throw new Error(error.message || "Failed to create payment");
  }
};

// ✅ Update payment status
export const updatePaymentStatus = async (
  PaymentID: number,
  Status: string,
  TransactionID?: string
): Promise<PaymentResponse | null> => {
  const db = await getDbPool();
  
  const query = `
    UPDATE Payments
    SET Status = @Status,
        TransactionID = COALESCE(@TransactionID, TransactionID),
        PaymentDate = CASE WHEN @Status = 'paid' THEN GETDATE() ELSE PaymentDate END
    WHERE PaymentID = @PaymentID
  `;
  
  await db.request()
    .input("PaymentID", PaymentID)
    .input("Status", Status)
    .input("TransactionID", TransactionID || null)
    .query(query);
    
  return await getPaymentById(PaymentID);
};

// ✅ Get payments by lease
export const getPaymentsByLease = async (LeaseID: number): Promise<PaymentResponse[]> => {
  const db = await getDbPool();
  const query = `
    SELECT p.*, l.LeaseNumber, l.MonthlyRent, l.StartDate, l.EndDate
    FROM Payments p
    LEFT JOIN Leases l ON p.LeaseID = l.LeaseID
    WHERE p.LeaseID = @LeaseID
    ORDER BY p.DueDate DESC
  `;
  const result = await db.request()
    .input("LeaseID", LeaseID)
    .query(query);
  
  return result.recordset.map((row: any) => ({
    PaymentID: row.PaymentID,
    LeaseID: row.LeaseID,
    TenantID: row.TenantID,
    Amount: row.Amount,
    PaymentDate: row.PaymentDate,
    DueDate: row.DueDate,
    Status: row.Status,
    PaymentMethod: row.PaymentMethod,
    TransactionID: row.TransactionID,
    Notes: row.Notes,
    CreatedAt: row.CreatedAt,
    
    lease: {
      LeaseNumber: row.LeaseNumber,
      MonthlyRent: row.MonthlyRent,
      StartDate: row.StartDate,
      EndDate: row.EndDate,
      
      tenant: null,
      unit: null
    }
  }));
};

// ✅ Get payments by tenant
export const getPaymentsByTenant = async (TenantID: number): Promise<PaymentResponse[]> => {
  const db = await getDbPool();
  const query = `
    SELECT p.*, l.LeaseNumber, l.MonthlyRent, l.StartDate, l.EndDate,
           u.UnitNumber, u.UnitName,
           t.FirstName as t_FirstName, t.LastName as t_LastName, t.Email as t_Email
    FROM Payments p
    LEFT JOIN Leases l ON p.LeaseID = l.LeaseID
    LEFT JOIN Bookings b ON l.BookingID = b.BookingID
    LEFT JOIN Units u ON b.UnitID = u.UnitID
    LEFT JOIN Users t ON p.TenantID = t.UserID
    WHERE p.TenantID = @TenantID
    ORDER BY p.PaymentDate DESC
  `;
  const result = await db.request()
    .input("TenantID", TenantID)
    .query(query);
  
  return result.recordset.map((row: any) => ({
    PaymentID: row.PaymentID,
    LeaseID: row.LeaseID,
    TenantID: row.TenantID,
    Amount: row.Amount,
    PaymentDate: row.PaymentDate,
    DueDate: row.DueDate,
    Status: row.Status,
    PaymentMethod: row.PaymentMethod,
    TransactionID: row.TransactionID,
    Notes: row.Notes,
    CreatedAt: row.CreatedAt,
    
    lease: {
      LeaseNumber: row.LeaseNumber,
      MonthlyRent: row.MonthlyRent,
      StartDate: row.StartDate,
      EndDate: row.EndDate,
      
      tenant: row.TenantID ? {
        UserID: row.TenantID,
        FirstName: row.t_FirstName,
        LastName: row.t_LastName,
        Email: row.t_Email
      } : null,
      
      unit: row.UnitNumber ? {
        UnitNumber: row.UnitNumber,
        UnitName: row.UnitName
      } : null
    }
  }));
};

// ✅ Get overdue payments
export const getOverduePayments = async (): Promise<PaymentResponse[]> => {
  const db = await getDbPool();
  const query = `
    SELECT p.*, l.LeaseNumber, l.MonthlyRent, l.StartDate, l.EndDate,
           t.FirstName, t.LastName, t.Email,
           u.UnitNumber, u.UnitName,
           DATEDIFF(day, p.DueDate, GETDATE()) as DaysOverdue
    FROM Payments p
    LEFT JOIN Leases l ON p.LeaseID = l.LeaseID
    LEFT JOIN Users t ON p.TenantID = t.UserID
    LEFT JOIN Bookings b ON l.BookingID = b.BookingID
    LEFT JOIN Units u ON b.UnitID = u.UnitID
    WHERE p.Status IN ('pending', 'late')
    AND p.DueDate < GETDATE()
    ORDER BY p.DueDate
  `;
  const result = await db.request().query(query);
  
  return result.recordset.map((row: any) => ({
    PaymentID: row.PaymentID,
    LeaseID: row.LeaseID,
    TenantID: row.TenantID,
    Amount: row.Amount,
    PaymentDate: row.PaymentDate,
    DueDate: row.DueDate,
    Status: row.Status,
    PaymentMethod: row.PaymentMethod,
    TransactionID: row.TransactionID,
    Notes: row.Notes,
    CreatedAt: row.CreatedAt,
    
    lease: {
      LeaseNumber: row.LeaseNumber,
      MonthlyRent: row.MonthlyRent,
      StartDate: row.StartDate,
      EndDate: row.EndDate,
      
      tenant: row.TenantID ? {
        UserID: row.TenantID,
        FirstName: row.FirstName,
        LastName: row.LastName,
        Email: row.Email
      } : null,
      
      unit: row.UnitNumber ? {
        UnitNumber: row.UnitNumber,
        UnitName: row.UnitName
      } : null
    }
  }));
};