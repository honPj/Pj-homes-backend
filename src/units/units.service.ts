// src/Units/unit.service.ts
import { getDbPool } from "../db/config.js";

export interface UnitResponse {
  UnitID: number;
  PropertyID: number;
  UnitNumber: string;
  UnitName: string | null;
  Bedrooms: number;
  Bathrooms: number;
  MonthlyRent: number;
  IsAvailable: boolean;
  Description: string | null;
  CreatedAt: Date;
  
  property?: {
    PropertyID: number;
    PropertyName: string;
    Address: string;
    City: string;
    State: string | null;
    OwnerID: number;
  } | null;
}

// ✅ Get all units
export const getAllUnits = async (): Promise<UnitResponse[]> => {
  const db = await getDbPool();
  const query = `
    SELECT u.*, p.PropertyName, p.Address, p.City, p.State, p.OwnerID
    FROM Units u
    LEFT JOIN Properties p ON u.PropertyID = p.PropertyID
    ORDER BY u.CreatedAt DESC
  `;
  const result = await db.request().query(query);
  
  return result.recordset.map((row: any) => ({
    UnitID: row.UnitID,
    PropertyID: row.PropertyID,
    UnitNumber: row.UnitNumber,
    UnitName: row.UnitName,
    Bedrooms: row.Bedrooms,
    Bathrooms: row.Bathrooms,
    MonthlyRent: row.MonthlyRent,
    IsAvailable: row.IsAvailable,
    Description: row.Description,
    CreatedAt: row.CreatedAt,
    property: {
      PropertyID: row.PropertyID,
      PropertyName: row.PropertyName,
      Address: row.Address,
      City: row.City,
      State: row.State,
      OwnerID: row.OwnerID
    }
  }));
};

// ✅ Get unit by ID
export const getUnitById = async (UnitID: number): Promise<UnitResponse | null> => {
  const db = await getDbPool();
  const query = `
    SELECT u.*, p.PropertyName, p.Address, p.City, p.State, p.OwnerID
    FROM Units u
    LEFT JOIN Properties p ON u.PropertyID = p.PropertyID
    WHERE u.UnitID = @UnitID
  `;
  const result = await db.request()
    .input("UnitID", UnitID)
    .query(query);
    
  if (!result.recordset.length) return null;
  
  const row = result.recordset[0];
  return {
    UnitID: row.UnitID,
    PropertyID: row.PropertyID,
    UnitNumber: row.UnitNumber,
    UnitName: row.UnitName,
    Bedrooms: row.Bedrooms,
    Bathrooms: row.Bathrooms,
    MonthlyRent: row.MonthlyRent,
    IsAvailable: row.IsAvailable,
    Description: row.Description,
    CreatedAt: row.CreatedAt,
    property: {
      PropertyID: row.PropertyID,
      PropertyName: row.PropertyName,
      Address: row.Address,
      City: row.City,
      State: row.State,
      OwnerID: row.OwnerID
    }
  };
};

// ✅ Get available units
export const getAvailableUnits = async (): Promise<UnitResponse[]> => {
  const db = await getDbPool();
  const query = `
    SELECT u.*, p.PropertyName, p.Address, p.City, p.State
    FROM Units u
    LEFT JOIN Properties p ON u.PropertyID = p.PropertyID
    WHERE u.IsAvailable = 1
    ORDER BY u.MonthlyRent
  `;
  const result = await db.request().query(query);
  return result.recordset;
};

// ✅ Get units by property
export const getUnitsByProperty = async (PropertyID: number): Promise<UnitResponse[]> => {
  const db = await getDbPool();
  const query = `
    SELECT u.*, p.PropertyName, p.Address, p.City, p.State
    FROM Units u
    LEFT JOIN Properties p ON u.PropertyID = p.PropertyID
    WHERE u.PropertyID = @PropertyID
    ORDER BY u.UnitNumber
  `;
  const result = await db.request()
    .input("PropertyID", PropertyID)
    .query(query);
  return result.recordset;
};

// ✅ Create unit
export const createUnit = async (data: {
  PropertyID: number;
  UnitNumber: string;
  UnitName?: string;
  Bedrooms: number;
  Bathrooms: number;
  MonthlyRent: number;
  Description?: string;
}): Promise<{ message: string; unitId?: number }> => {
  const db = await getDbPool();
  
  // Verify property exists
  const propertyCheck = await db.request()
    .input("PropertyID", data.PropertyID)
    .query("SELECT PropertyID FROM Properties WHERE PropertyID = @PropertyID");
    
  if (!propertyCheck.recordset.length) {
    throw new Error("Invalid property ID");
  }
  
  // Check if unit number already exists in this property
  const unitCheck = await db.request()
    .input("PropertyID", data.PropertyID)
    .input("UnitNumber", data.UnitNumber)
    .query("SELECT UnitID FROM Units WHERE PropertyID = @PropertyID AND UnitNumber = @UnitNumber");
    
  if (unitCheck.recordset.length > 0) {
    throw new Error("Unit number already exists in this property");
  }
  
  const query = `
    INSERT INTO Units (PropertyID, UnitNumber, UnitName, Bedrooms, Bathrooms, MonthlyRent, Description)
    OUTPUT INSERTED.UnitID
    VALUES (@PropertyID, @UnitNumber, @UnitName, @Bedrooms, @Bathrooms, @MonthlyRent, @Description)
  `;
  
  try {
    const result = await db.request()
      .input("PropertyID", data.PropertyID)
      .input("UnitNumber", data.UnitNumber)
      .input("UnitName", data.UnitName || null)
      .input("Bedrooms", data.Bedrooms)
      .input("Bathrooms", data.Bathrooms)
      .input("MonthlyRent", data.MonthlyRent)
      .input("Description", data.Description || null)
      .query(query);
      
    const unitId = result.recordset[0]?.UnitID;
    
    if (unitId) {
      return {
        message: "Unit created successfully ✅",
        unitId
      };
    } else {
      return { message: "Failed to create unit ❌" };
    }
  } catch (error: any) {
    throw new Error(error.message || "Failed to create unit");
  }
};

// ✅ Update unit
export const updateUnit = async (
  UnitID: number,
  data: {
    UnitNumber?: string;
    UnitName?: string;
    Bedrooms?: number;
    Bathrooms?: number;
    MonthlyRent?: number;
    IsAvailable?: boolean;
    Description?: string;
  }
): Promise<UnitResponse | null> => {
  const db = await getDbPool();
  
  const query = `
    UPDATE Units
    SET
      UnitNumber = COALESCE(@UnitNumber, UnitNumber),
      UnitName = COALESCE(@UnitName, UnitName),
      Bedrooms = COALESCE(@Bedrooms, Bedrooms),
      Bathrooms = COALESCE(@Bathrooms, Bathrooms),
      MonthlyRent = COALESCE(@MonthlyRent, MonthlyRent),
      IsAvailable = COALESCE(@IsAvailable, IsAvailable),
      Description = COALESCE(@Description, Description)
    WHERE UnitID = @UnitID
  `;
  
  await db.request()
    .input("UnitID", UnitID)
    .input("UnitNumber", data.UnitNumber ?? null)
    .input("UnitName", data.UnitName ?? null)
    .input("Bedrooms", data.Bedrooms ?? null)
    .input("Bathrooms", data.Bathrooms ?? null)
    .input("MonthlyRent", data.MonthlyRent ?? null)
    .input("IsAvailable", data.IsAvailable ?? null)
    .input("Description", data.Description ?? null)
    .query(query);
    
  return await getUnitById(UnitID);
};

// ✅ Delete unit
export const deleteUnit = async (UnitID: number): Promise<string> => {
  const db = await getDbPool();
  
  // Check if unit has active bookings
  const bookingsCheck = await db.request()
    .input("UnitID", UnitID)
    .query("SELECT COUNT(*) as BookingCount FROM Bookings WHERE UnitID = @UnitID AND Status = 'approved'");
    
  if (bookingsCheck.recordset[0].BookingCount > 0) {
    throw new Error("Cannot delete unit with active bookings");
  }
  
  const query = "DELETE FROM Units WHERE UnitID = @UnitID";
  const result = await db.request()
    .input("UnitID", UnitID)
    .query(query);
    
  return result.rowsAffected[0] === 1
    ? "Unit deleted successfully 🗑️"
    : "Unit not found ⚠️";
};

// ✅ Search units by filters
export const searchUnits = async (filters: {
  minRent?: number;
  maxRent?: number;
  bedrooms?: number;
  city?: string;
  availableOnly?: boolean;
}): Promise<UnitResponse[]> => {
  const db = await getDbPool();
  
  let query = `
    SELECT u.*, p.PropertyName, p.Address, p.City, p.State
    FROM Units u
    LEFT JOIN Properties p ON u.PropertyID = p.PropertyID
    WHERE 1=1
  `;
  
  const request = db.request();
  
  if (filters.minRent) {
    query += " AND u.MonthlyRent >= @minRent";
    request.input("minRent", filters.minRent);
  }
  
  if (filters.maxRent) {
    query += " AND u.MonthlyRent <= @maxRent";
    request.input("maxRent", filters.maxRent);
  }
  
  if (filters.bedrooms) {
    query += " AND u.Bedrooms = @bedrooms";
    request.input("bedrooms", filters.bedrooms);
  }
  
  if (filters.city) {
    query += " AND p.City LIKE @city";
    request.input("city", `%${filters.city}%`);
  }
  
  if (filters.availableOnly !== false) {
    query += " AND u.IsAvailable = 1";
  }
  
  query += " ORDER BY u.MonthlyRent";
  
  const result = await request.query(query);
  return result.recordset;
};