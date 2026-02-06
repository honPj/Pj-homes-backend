// src/Bookings/booking.service.ts - COMPLETE FIXED VERSION
import { getDbPool } from "../db/config.js";
import { 
  sendBookingConfirmation, 
  sendBookingApproval, 
  sendBookingUpdate,
  sendBookingRejection,
  sendEmail 
} from "../mailer/mailer.js";
import { getUnitById } from "../units/units.service.js";
import { getUserById } from "../user/user.service.js";

export interface BookingResponse {
  BookingID: number;
  TenantID: number;
  UnitID: number;
  Status: string;
  MoveInDate: Date;
  MoveOutDate: Date | null;
  BookingDate: Date;
  ApprovedDate: Date | null;
  ApprovedBy: number | null;
  Notes: string | null;
  
  // Related data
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
    Bedrooms: number;
    Bathrooms: number;
    IsAvailable: boolean;
    
    property?: {
      PropertyID: number;
      PropertyName: string;
      Address: string;
      City: string;
      State: string | null;
    } | null;
  } | null;
  
  approvedByUser?: {
    UserID: number;
    FirstName: string;
    LastName: string;
    UserType: string;
  } | null;
}

// ✅ Get all bookings - FIXED
export const getAllBookings = async (): Promise<BookingResponse[]> => {
  const db = await getDbPool();

  const query = `
    SELECT 
      b.*,
      t.UserID as t_UserID, t.FirstName as t_FirstName, t.LastName as t_LastName,
      t.Email as t_Email, t.PhoneNumber as t_PhoneNumber,
      u.UnitID as u_UnitID, u.UnitNumber as u_UnitNumber, u.UnitName as u_UnitName,
      u.MonthlyRent as u_MonthlyRent, u.Bedrooms as u_Bedrooms, u.Bathrooms as u_Bathrooms,
      u.IsAvailable as u_IsAvailable,
      p.PropertyID as p_PropertyID, p.PropertyName as p_PropertyName,
      p.Address as p_Address, p.City as p_City, p.State as p_State,
      a.UserID as a_UserID, a.FirstName as a_FirstName, a.LastName as a_LastName,
      a.UserType as a_UserType
    FROM Bookings b
    LEFT JOIN Users t ON b.TenantID = t.UserID
    LEFT JOIN Units u ON b.UnitID = u.UnitID
    LEFT JOIN Properties p ON u.PropertyID = p.PropertyID
    LEFT JOIN Users a ON b.ApprovedBy = a.UserID
    ORDER BY b.BookingDate DESC
  `;

  const result = await db.request().query(query);

  return result.recordset.map((row: any) => ({
    BookingID: row.BookingID,
    TenantID: row.TenantID,
    UnitID: row.UnitID,
    Status: row.Status,
    MoveInDate: row.MoveInDate,
    MoveOutDate: row.MoveOutDate,
    BookingDate: row.BookingDate,
    ApprovedDate: row.ApprovedDate,
    ApprovedBy: row.ApprovedBy,
    Notes: row.Notes,
    
    tenant: row.t_UserID ? {
      UserID: row.t_UserID,
      FirstName: row.t_FirstName,
      LastName: row.t_LastName,
      Email: row.t_Email,
      PhoneNumber: row.t_PhoneNumber
    } : null,
    
    unit: row.u_UnitID ? {
      UnitID: row.u_UnitID,
      UnitNumber: row.u_UnitNumber,
      UnitName: row.u_UnitName,
      MonthlyRent: row.u_MonthlyRent,
      Bedrooms: row.u_Bedrooms,
      Bathrooms: row.u_Bathrooms,
      IsAvailable: row.u_IsAvailable,
      
      property: row.p_PropertyID ? {
        PropertyID: row.p_PropertyID,
        PropertyName: row.p_PropertyName,
        Address: row.p_Address,
        City: row.p_City,
        State: row.p_State
      } : null
    } : null,
    
    approvedByUser: row.a_UserID ? {
      UserID: row.a_UserID,
      FirstName: row.a_FirstName,
      LastName: row.a_LastName,
      UserType: row.a_UserType
    } : null
  }));
};

// ✅ Get booking by ID - FIXED
export const getBookingById = async (BookingID: number): Promise<BookingResponse | null> => {
  const db = await getDbPool();

  const query = `
    SELECT 
      b.*,
      t.UserID as t_UserID, t.FirstName as t_FirstName, t.LastName as t_LastName,
      t.Email as t_Email, t.PhoneNumber as t_PhoneNumber,
      u.UnitID as u_UnitID, u.UnitNumber as u_UnitNumber, u.UnitName as u_UnitName,
      u.MonthlyRent as u_MonthlyRent, u.Bedrooms as u_Bedrooms, u.Bathrooms as u_Bathrooms,
      u.IsAvailable as u_IsAvailable,
      p.PropertyID as p_PropertyID, p.PropertyName as p_PropertyName,
      p.Address as p_Address, p.City as p_City, p.State as p_State,
      a.UserID as a_UserID, a.FirstName as a_FirstName, a.LastName as a_LastName,
      a.UserType as a_UserType
    FROM Bookings b
    LEFT JOIN Users t ON b.TenantID = t.UserID
    LEFT JOIN Units u ON b.UnitID = u.UnitID
    LEFT JOIN Properties p ON u.PropertyID = p.PropertyID
    LEFT JOIN Users a ON b.ApprovedBy = a.UserID
    WHERE b.BookingID = @BookingID
  `;

  const result = await db.request().input("BookingID", BookingID).query(query);

  if (!result.recordset.length) return null;

  const row = result.recordset[0];

  return {
    BookingID: row.BookingID,
    TenantID: row.TenantID,
    UnitID: row.UnitID,
    Status: row.Status,
    MoveInDate: row.MoveInDate,
    MoveOutDate: row.MoveOutDate,
    BookingDate: row.BookingDate,
    ApprovedDate: row.ApprovedDate,
    ApprovedBy: row.ApprovedBy,
    Notes: row.Notes,
    
    tenant: row.t_UserID ? {
      UserID: row.t_UserID,
      FirstName: row.t_FirstName,
      LastName: row.t_LastName,
      Email: row.t_Email,
      PhoneNumber: row.t_PhoneNumber
    } : null,
    
    unit: row.u_UnitID ? {
      UnitID: row.u_UnitID,
      UnitNumber: row.u_UnitNumber,
      UnitName: row.u_UnitName,
      MonthlyRent: row.u_MonthlyRent,
      Bedrooms: row.u_Bedrooms,
      Bathrooms: row.u_Bathrooms,
      IsAvailable: row.u_IsAvailable,
      
      property: row.p_PropertyID ? {
        PropertyID: row.p_PropertyID,
        PropertyName: row.p_PropertyName,
        Address: row.p_Address,
        City: row.p_City,
        State: row.p_State
      } : null
    } : null,
    
    approvedByUser: row.a_UserID ? {
      UserID: row.a_UserID,
      FirstName: row.a_FirstName,
      LastName: row.a_LastName,
      UserType: row.a_UserType
    } : null
  };
};

// ✅ Get bookings by tenant - FIXED
export const getBookingsByTenant = async (TenantID: number): Promise<BookingResponse[]> => {
  const db = await getDbPool();

  const query = `
    SELECT 
      b.*,
      t.UserID as t_UserID, t.FirstName as t_FirstName, t.LastName as t_LastName,
      t.Email as t_Email, t.PhoneNumber as t_PhoneNumber,
      u.UnitID as u_UnitID, u.UnitNumber as u_UnitNumber, u.UnitName as u_UnitName,
      u.MonthlyRent as u_MonthlyRent, u.Bedrooms as u_Bedrooms, u.Bathrooms as u_Bathrooms,
      u.IsAvailable as u_IsAvailable,
      p.PropertyID as p_PropertyID, p.PropertyName as p_PropertyName,
      p.Address as p_Address, p.City as p_City, p.State as p_State
    FROM Bookings b
    LEFT JOIN Users t ON b.TenantID = t.UserID
    LEFT JOIN Units u ON b.UnitID = u.UnitID
    LEFT JOIN Properties p ON u.PropertyID = p.PropertyID
    WHERE b.TenantID = @TenantID
    ORDER BY b.BookingDate DESC
  `;

  const result = await db.request()
    .input("TenantID", TenantID)
    .query(query);

  return result.recordset.map((row: any) => ({
    BookingID: row.BookingID,
    TenantID: row.TenantID,
    UnitID: row.UnitID,
    Status: row.Status,
    MoveInDate: row.MoveInDate,
    MoveOutDate: row.MoveOutDate,
    BookingDate: row.BookingDate,
    ApprovedDate: row.ApprovedDate,
    ApprovedBy: row.ApprovedBy,
    Notes: row.Notes,
    
    tenant: row.t_UserID ? {
      UserID: row.t_UserID,
      FirstName: row.t_FirstName,
      LastName: row.t_LastName,
      Email: row.t_Email,
      PhoneNumber: row.t_PhoneNumber
    } : null,
    
    unit: row.u_UnitID ? {
      UnitID: row.u_UnitID,
      UnitNumber: row.u_UnitNumber,
      UnitName: row.u_UnitName,
      MonthlyRent: row.u_MonthlyRent,
      Bedrooms: row.u_Bedrooms,
      Bathrooms: row.u_Bathrooms,
      IsAvailable: row.u_IsAvailable,
      
      property: row.p_PropertyID ? {
        PropertyID: row.p_PropertyID,
        PropertyName: row.p_PropertyName,
        Address: row.p_Address,
        City: row.p_City,
        State: row.p_State
      } : null
    } : null
  }));
};

// ✅ Get bookings by unit - FIXED
export const getBookingsByUnit = async (UnitID: number): Promise<BookingResponse[]> => {
  const db = await getDbPool();

  const query = `
    SELECT 
      b.*,
      t.UserID as t_UserID, t.FirstName as t_FirstName, t.LastName as t_LastName,
      t.Email as t_Email, t.PhoneNumber as t_PhoneNumber,
      u.UnitID as u_UnitID, u.UnitNumber as u_UnitNumber, u.UnitName as u_UnitName,
      u.MonthlyRent as u_MonthlyRent, u.Bedrooms as u_Bedrooms, u.Bathrooms as u_Bathrooms,
      u.IsAvailable as u_IsAvailable,
      p.PropertyID as p_PropertyID, p.PropertyName as p_PropertyName,
      p.Address as p_Address, p.City as p_City, p.State as p_State
    FROM Bookings b
    LEFT JOIN Users t ON b.TenantID = t.UserID
    LEFT JOIN Units u ON b.UnitID = u.UnitID
    LEFT JOIN Properties p ON u.PropertyID = p.PropertyID
    WHERE b.UnitID = @UnitID
    ORDER BY b.MoveInDate DESC
  `;

  const result = await db.request()
    .input("UnitID", UnitID)
    .query(query);

  return result.recordset.map((row: any) => ({
    BookingID: row.BookingID,
    TenantID: row.TenantID,
    UnitID: row.UnitID,
    Status: row.Status,
    MoveInDate: row.MoveInDate,
    MoveOutDate: row.MoveOutDate,
    BookingDate: row.BookingDate,
    ApprovedDate: row.ApprovedDate,
    ApprovedBy: row.ApprovedBy,
    Notes: row.Notes,
    
    tenant: row.t_UserID ? {
      UserID: row.t_UserID,
      FirstName: row.t_FirstName,
      LastName: row.t_LastName,
      Email: row.t_Email,
      PhoneNumber: row.t_PhoneNumber
    } : null,
    
    unit: row.u_UnitID ? {
      UnitID: row.u_UnitID,
      UnitNumber: row.u_UnitNumber,
      UnitName: row.u_UnitName,
      MonthlyRent: row.u_MonthlyRent,
      Bedrooms: row.u_Bedrooms,
      Bathrooms: row.u_Bathrooms,
      IsAvailable: row.u_IsAvailable,
      
      property: row.p_PropertyID ? {
        PropertyID: row.p_PropertyID,
        PropertyName: row.p_PropertyName,
        Address: row.p_Address,
        City: row.p_City,
        State: row.p_State
      } : null
    } : null
  }));
};

// ✅ Create new booking (with email notification)
export const createBooking = async (data: {
  TenantID: number;
  UnitID: number;
  MoveInDate: Date;
  MoveOutDate?: Date;
  Notes?: string;
}): Promise<{ message: string; bookingId?: number }> => {
  const db = await getDbPool();
  
  // Check if unit is available
  const unit = await getUnitById(data.UnitID);
  if (!unit || !unit.IsAvailable) {
    throw new Error("Unit is not available for booking");
  }
  
  // Check if tenant exists
  const tenant = await getUserById(data.TenantID);
  if (!tenant || tenant.UserType !== 'tenant') {
    throw new Error("Invalid tenant ID");
  }

  const query = `
    INSERT INTO Bookings (TenantID, UnitID, MoveInDate, MoveOutDate, Notes, Status, BookingDate)
    OUTPUT INSERTED.BookingID
    VALUES (@TenantID, @UnitID, @MoveInDate, @MoveOutDate, @Notes, 'pending', GETDATE())
  `;

  try {
    const result = await db.request()
      .input("TenantID", data.TenantID)
      .input("UnitID", data.UnitID)
      .input("MoveInDate", data.MoveInDate)
      .input("MoveOutDate", data.MoveOutDate || null)
      .input("Notes", data.Notes || null)
      .query(query);

    const bookingId = result.recordset[0]?.BookingID;
    
    if (bookingId) {
      // Mark unit as unavailable
      await db.request()
        .input("UnitID", data.UnitID)
        .query("UPDATE Units SET IsAvailable = 0 WHERE UnitID = @UnitID");
      
      // Get owner email for notification
      const ownerQuery = `
        SELECT u.Email, u.FirstName, u.LastName 
        FROM Units un
        INNER JOIN Properties p ON un.PropertyID = p.PropertyID
        INNER JOIN Users u ON p.OwnerID = u.UserID
        WHERE un.UnitID = @UnitID
      `;
      
      const ownerResult = await db.request()
        .input("UnitID", data.UnitID)
        .query(ownerQuery);
        
      const owner = ownerResult.recordset[0];
      
      // ✅ Send booking confirmation email to tenant WITH FULL HOUSE DETAILS
      try {
        const bookingDetails = {
          bookingId: bookingId,
          unitNumber: unit.UnitNumber,
          unitName: unit.UnitName || 'Apartment',
          propertyName: unit.property?.PropertyName || 'Property',
          address: unit.property?.Address || 'N/A',
          city: unit.property?.City || 'N/A',
          moveInDate: new Date(data.MoveInDate).toLocaleDateString('en-KE', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          }),
          monthlyRent: unit.MonthlyRent,
          bedrooms: unit.Bedrooms,
          bathrooms: unit.Bathrooms,
          status: 'pending'
        };
        
        await sendBookingConfirmation(
          tenant.Email,
          tenant.FirstName,
          bookingDetails
        );
        
        console.log(`✅ Booking confirmation email sent to tenant: ${tenant.Email}`);
        
        // ✅ Send notification email to owner
        if (owner) {
          const ownerEmailText = `
Dear ${owner.FirstName},

📋 **NEW BOOKING REQUEST - ACTION REQUIRED**

A tenant has requested to book your property unit.

🔍 **BOOKING DETAILS**
• Unit: ${unit.UnitNumber} (${unit.UnitName || ''})
• Tenant: ${tenant.FirstName} ${tenant.LastName}
• Email: ${tenant.Email}
• Phone: ${tenant.PhoneNumber || 'N/A'}
• Move-in Date: ${new Date(data.MoveInDate).toLocaleDateString('en-KE', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  })}
• Monthly Rent: Ksh ${unit.MonthlyRent.toLocaleString('en-KE')}
• Booking ID: ${bookingId}

💬 **TENANT MESSAGE**
"${data.Notes || 'No additional notes provided'}"

✅ **ACTION REQUIRED**
Please login to your PJ Homes dashboard to:
1. Review this booking request
2. Approve or reject the booking
3. Contact the tenant if needed

⏰ **RESPONSE TIME**
Please respond within 48 hours to avoid automatic cancellation.

Best regards,
PJ Homes Rentals System
          `;
          
          await sendEmail(
            owner.Email,
            `📋 New Booking Request - ${unit.UnitNumber}`,
            ownerEmailText
          );
          
          console.log(`✅ Booking notification email sent to owner: ${owner.Email}`);
        }
      } catch (emailError) {
        console.error("❌ Failed to send booking emails:", emailError);
        // Don't throw error - booking should still succeed
      }
      
      return {
        message: "Booking request submitted successfully ✅. A confirmation email has been sent.",
        bookingId
      };
    } else {
      return { message: "Failed to create booking ❌" };
    }
  } catch (error: any) {
    console.error("Booking creation error:", error);
    throw new Error(error.message || "Failed to create booking");
  }
};

// ✅ Approve booking (with email notification)
export const approveBooking = async (BookingID: number, ApprovedBy: number): Promise<string> => {
  const db = await getDbPool();
  
  // Check if user has permission (admin or owner)
  const user = await getUserById(ApprovedBy);
  if (!user || (user.UserType !== 'admin' && user.UserType !== 'owner')) {
    throw new Error("Unauthorized to approve bookings");
  }
  
  const query = `
    UPDATE Bookings 
    SET Status = 'approved', ApprovedDate = GETDATE(), ApprovedBy = @ApprovedBy
    WHERE BookingID = @BookingID AND Status = 'pending'
  `;

  const result = await db.request()
    .input("BookingID", BookingID)
    .input("ApprovedBy", ApprovedBy)
    .query(query);

  if (result.rowsAffected[0] === 1) {
    // Get booking details for email
    const booking = await getBookingById(BookingID);
    if (booking && booking.tenant && booking.unit) {
      try {
        const approvalDetails = {
          bookingId: BookingID,
          unitNumber: booking.unit.UnitNumber,
          propertyName: booking.unit.property?.PropertyName || 'Property',
          moveInDate: new Date(booking.MoveInDate).toLocaleDateString('en-KE', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          }),
          tenantName: `${booking.tenant.FirstName} ${booking.tenant.LastName}`,
          tenantPhone: booking.tenant.PhoneNumber || 'N/A'
        };
        
        await sendBookingApproval(
          booking.tenant.Email,
          booking.tenant.FirstName,
          approvalDetails
        );
        
        console.log(`✅ Booking approval email sent to: ${booking.tenant.Email}`);
      } catch (emailError) {
        console.error("❌ Failed to send approval email:", emailError);
      }
    }
    
    return "Booking approved successfully ✅. Approval email has been sent to the tenant.";
  }
  
  throw new Error("Booking not found or already processed");
};

// ✅ Reject booking (with email notification)
export const rejectBooking = async (BookingID: number, ApprovedBy: number, reason?: string): Promise<string> => {
  const db = await getDbPool();
  
  // Check if user has permission (admin or owner)
  const user = await getUserById(ApprovedBy);
  if (!user || (user.UserType !== 'admin' && user.UserType !== 'owner')) {
    throw new Error("Unauthorized to reject bookings");
  }
  
  const query = `
    UPDATE Bookings 
    SET Status = 'rejected', ApprovedDate = GETDATE(), ApprovedBy = @ApprovedBy,
        Notes = CONCAT(COALESCE(Notes, ''), ' | Rejection Reason: ', @Reason)
    WHERE BookingID = @BookingID AND Status = 'pending'
  `;

  const result = await db.request()
    .input("BookingID", BookingID)
    .input("ApprovedBy", ApprovedBy)
    .input("Reason", reason || "Not specified")
    .query(query);

  if (result.rowsAffected[0] === 1) {
    // Free up the unit
    await db.request()
      .input("BookingID", BookingID)
      .query(`
        UPDATE Units 
        SET IsAvailable = 1 
        WHERE UnitID = (SELECT UnitID FROM Bookings WHERE BookingID = @BookingID)
      `);
    
    // Get booking details for email
    const booking = await getBookingById(BookingID);
    if (booking && booking.tenant && booking.unit) {
      try {
        const rejectionDetails = {
          bookingId: BookingID,
          unitNumber: booking.unit.UnitNumber,
          propertyName: booking.unit.property?.PropertyName || 'Property',
          moveInDate: new Date(booking.MoveInDate).toLocaleDateString('en-KE', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          }),
          reason: reason || "Not specified by property owner"
        };
        
        await sendBookingRejection(
          booking.tenant.Email,
          booking.tenant.FirstName,
          rejectionDetails
        );
        
        console.log(`✅ Booking rejection email sent to: ${booking.tenant.Email}`);
      } catch (emailError) {
        console.error("❌ Failed to send rejection email:", emailError);
      }
    }
    
    return "Booking rejected successfully. Rejection email has been sent to the tenant.";
  }
  
  throw new Error("Booking not found or already processed");
};

// ✅ Update booking (with email notification for changes)
export const updateBooking = async (
  BookingID: number,
  data: {
    MoveInDate?: Date;
    MoveOutDate?: Date;
    Notes?: string;
  }
): Promise<BookingResponse | null> => {
  const db = await getDbPool();

  // Get current booking details first
  const currentBooking = await getBookingById(BookingID);
  if (!currentBooking) {
    throw new Error("Booking not found");
  }
  
  const query = `
    UPDATE Bookings
    SET
      MoveInDate = COALESCE(@MoveInDate, MoveInDate),
      MoveOutDate = COALESCE(@MoveOutDate, MoveOutDate),
      Notes = COALESCE(@Notes, Notes)
    WHERE BookingID = @BookingID
  `;

  await db.request()
    .input("BookingID", BookingID)
    .input("MoveInDate", data.MoveInDate ?? null)
    .input("MoveOutDate", data.MoveOutDate ?? null)
    .input("Notes", data.Notes ?? null)
    .query(query);

  const updatedBooking = await getBookingById(BookingID);
  
  // ✅ Send update email if tenant exists and changes were made
  if (updatedBooking?.tenant && currentBooking) {
    const changes: string[] = [];
    
    if (data.MoveInDate && new Date(data.MoveInDate).toISOString() !== new Date(currentBooking.MoveInDate).toISOString()) {
      changes.push(`Move-in date changed from ${new Date(currentBooking.MoveInDate).toLocaleDateString('en-KE', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      })} to ${new Date(data.MoveInDate).toLocaleDateString('en-KE', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      })}`);
    }
    
    if (data.MoveOutDate && (!currentBooking.MoveOutDate || new Date(data.MoveOutDate).toISOString() !== new Date(currentBooking.MoveOutDate).toISOString())) {
      const action = currentBooking.MoveOutDate ? 'changed' : 'set';
      changes.push(`Move-out date ${action} to ${new Date(data.MoveOutDate).toLocaleDateString('en-KE', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      })}`);
    }
    
    if (data.Notes && data.Notes !== currentBooking.Notes) {
      changes.push('Additional notes have been added to your booking');
    }
    
    if (changes.length > 0) {
      try {
        const updateDetails = {
          bookingId: BookingID,
          unitNumber: updatedBooking.unit?.UnitNumber || 'N/A',
          previousDate: new Date(currentBooking.MoveInDate).toLocaleDateString('en-KE', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          }),
          newDate: new Date(updatedBooking.MoveInDate).toLocaleDateString('en-KE', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          }),
          changes: changes
        };
        
        await sendBookingUpdate(
          updatedBooking.tenant.Email,
          updatedBooking.tenant.FirstName,
          updateDetails
        );
        
        console.log(`✅ Booking update email sent to: ${updatedBooking.tenant.Email}`);
      } catch (emailError) {
        console.error("❌ Failed to send update email:", emailError);
      }
    }
  }
  
  return updatedBooking;
};

// ✅ Delete booking
export const deleteBooking = async (BookingID: number): Promise<string> => {
  const db = await getDbPool();

  // Free the unit before deleting
  await db.request()
    .input("BookingID", BookingID)
    .query(`
      UPDATE Units 
      SET IsAvailable = 1 
      WHERE UnitID = (SELECT UnitID FROM Bookings WHERE BookingID = @BookingID)
    `);

  const query = "DELETE FROM Bookings WHERE BookingID = @BookingID";
  const result = await db.request().input("BookingID", BookingID).query(query);

  return result.rowsAffected[0] === 1
    ? "Booking deleted successfully 🗑️"
    : "Failed to delete booking ⚠️";
};