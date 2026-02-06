// src/Properties/property.service.ts
import { getDbPool } from "../db/config.js";

export interface PropertyResponse {
  PropertyID: number;
  OwnerID: number;
  PropertyName: string;
  Address: string;
  City: string;
  State: string | null;
  ZipCode: string | null;
  CreatedAt: Date;
  
  owner?: {
    UserID: number;
    FirstName: string;
    LastName: string;
    Email: string;
    PhoneNumber: string;
  } | null;
  
  units?: {
    UnitID: number;
    UnitNumber: string;
    UnitName: string | null;
    MonthlyRent: number;
    Bedrooms: number;
    Bathrooms: number;
    IsAvailable: boolean;
  }[];
}

// ✅ Get all properties
export const getAllProperties = async (): Promise<PropertyResponse[]> => {
  const db = await getDbPool();
  const query = `
    SELECT 
      p.*,
      o.UserID as o_UserID, o.FirstName as o_FirstName, o.LastName as o_LastName,
      o.Email as o_Email, o.PhoneNumber as o_PhoneNumber
    FROM Properties p
    LEFT JOIN Users o ON p.OwnerID = o.UserID
    ORDER BY p.CreatedAt DESC
  `;
  const result = await db.request().query(query);
  
  const properties = result.recordset.map((row: any): PropertyResponse => ({
    PropertyID: row.PropertyID,
    OwnerID: row.OwnerID,
    PropertyName: row.PropertyName,
    Address: row.Address,
    City: row.City,
    State: row.State,
    ZipCode: row.ZipCode,
    CreatedAt: row.CreatedAt,
    owner: row.o_UserID ? {
      UserID: row.o_UserID,
      FirstName: row.o_FirstName,
      LastName: row.o_LastName,
      Email: row.o_Email,
      PhoneNumber: row.o_PhoneNumber
    } : null,
    units: [] // Initialize units as empty array
  }));
  
  // Get units for each property
  for (const property of properties) {
    const unitsQuery = `
      SELECT UnitID, UnitNumber, UnitName, MonthlyRent, Bedrooms, Bathrooms, IsAvailable
      FROM Units
      WHERE PropertyID = @PropertyID
      ORDER BY UnitNumber
    `;
    const unitsResult = await db.request()
      .input("PropertyID", property.PropertyID)
      .query(unitsQuery);
    property.units = unitsResult.recordset;
  }
  
  return properties;
};

// ✅ Get property by ID
export const getPropertyById = async (PropertyID: number): Promise<PropertyResponse | null> => {
  const db = await getDbPool();
  const query = `
    SELECT 
      p.*,
      o.UserID as o_UserID, o.FirstName as o_FirstName, o.LastName as o_LastName,
      o.Email as o_Email, o.PhoneNumber as o_PhoneNumber
    FROM Properties p
    LEFT JOIN Users o ON p.OwnerID = o.UserID
    WHERE p.PropertyID = @PropertyID
  `;
  const result = await db.request()
    .input("PropertyID", PropertyID)
    .query(query);
    
  if (!result.recordset.length) return null;
  
  const row = result.recordset[0];
  
  // Get units
  const unitsQuery = `
    SELECT UnitID, UnitNumber, UnitName, MonthlyRent, Bedrooms, Bathrooms, IsAvailable
    FROM Units
    WHERE PropertyID = @PropertyID
    ORDER BY UnitNumber
  `;
  const unitsResult = await db.request()
    .input("PropertyID", PropertyID)
    .query(unitsQuery);
  
  const property: PropertyResponse = {
    PropertyID: row.PropertyID,
    OwnerID: row.OwnerID,
    PropertyName: row.PropertyName,
    Address: row.Address,
    City: row.City,
    State: row.State,
    ZipCode: row.ZipCode,
    CreatedAt: row.CreatedAt,
    owner: row.o_UserID ? {
      UserID: row.o_UserID,
      FirstName: row.o_FirstName,
      LastName: row.o_LastName,
      Email: row.o_Email,
      PhoneNumber: row.o_PhoneNumber
    } : null,
    units: unitsResult.recordset
  };
  
  return property;
};

// ✅ Get properties by owner
export const getPropertiesByOwner = async (OwnerID: number): Promise<PropertyResponse[]> => {
  const db = await getDbPool();
  const query = `
    SELECT p.*,
           COUNT(u.UnitID) as TotalUnits,
           SUM(CASE WHEN u.IsAvailable = 1 THEN 1 ELSE 0 END) as AvailableUnits
    FROM Properties p
    LEFT JOIN Units u ON p.PropertyID = u.PropertyID
    WHERE p.OwnerID = @OwnerID
    GROUP BY p.PropertyID, p.PropertyName, p.Address, p.City, p.State, p.ZipCode, p.CreatedAt
    ORDER BY p.CreatedAt DESC
  `;
  const result = await db.request()
    .input("OwnerID", OwnerID)
    .query(query);
  
  // Convert to PropertyResponse format
  const properties: PropertyResponse[] = result.recordset.map((row: any) => ({
    PropertyID: row.PropertyID,
    OwnerID: row.OwnerID,
    PropertyName: row.PropertyName,
    Address: row.Address,
    City: row.City,
    State: row.State,
    ZipCode: row.ZipCode,
    CreatedAt: row.CreatedAt,
    owner: null, // We don't fetch owner details in this query
    units: [] // Initialize as empty array
  }));
  
  return properties;
};

// ✅ Create property
export const createProperty = async (data: {
  OwnerID: number;
  PropertyName: string;
  Address: string;
  City: string;
  State?: string;
  ZipCode?: string;
}): Promise<{ message: string; propertyId?: number }> => {
  const db = await getDbPool();
  
  // Verify owner exists
  const ownerCheck = await db.request()
    .input("OwnerID", data.OwnerID)
    .query("SELECT UserID FROM Users WHERE UserID = @OwnerID AND UserType = 'owner'");
    
  if (!ownerCheck.recordset.length) {
    throw new Error("Invalid owner ID or user is not an owner");
  }
  
  const query = `
    INSERT INTO Properties (OwnerID, PropertyName, Address, City, State, ZipCode)
    OUTPUT INSERTED.PropertyID
    VALUES (@OwnerID, @PropertyName, @Address, @City, @State, @ZipCode)
  `;
  
  try {
    const result = await db.request()
      .input("OwnerID", data.OwnerID)
      .input("PropertyName", data.PropertyName)
      .input("Address", data.Address)
      .input("City", data.City)
      .input("State", data.State || null)
      .input("ZipCode", data.ZipCode || null)
      .query(query);
      
    const propertyId = result.recordset[0]?.PropertyID;
    
    if (propertyId) {
      return {
        message: "Property created successfully ✅",
        propertyId
      };
    } else {
      return { message: "Failed to create property ❌" };
    }
  } catch (error: any) {
    throw new Error(error.message || "Failed to create property");
  }
};

// ✅ Update property
export const updateProperty = async (
  PropertyID: number,
  data: {
    PropertyName?: string;
    Address?: string;
    City?: string;
    State?: string;
    ZipCode?: string;
  }
): Promise<PropertyResponse | null> => {
  const db = await getDbPool();
  
  const query = `
    UPDATE Properties
    SET
      PropertyName = COALESCE(@PropertyName, PropertyName),
      Address = COALESCE(@Address, Address),
      City = COALESCE(@City, City),
      State = COALESCE(@State, State),
      ZipCode = COALESCE(@ZipCode, ZipCode)
    WHERE PropertyID = @PropertyID
  `;
  
  await db.request()
    .input("PropertyID", PropertyID)
    .input("PropertyName", data.PropertyName ?? null)
    .input("Address", data.Address ?? null)
    .input("City", data.City ?? null)
    .input("State", data.State ?? null)
    .input("ZipCode", data.ZipCode ?? null)
    .query(query);
    
  return await getPropertyById(PropertyID);
};

// ✅ Delete property
export const deleteProperty = async (PropertyID: number): Promise<string> => {
  const db = await getDbPool();
  
  // Check if property has units
  const unitsCheck = await db.request()
    .input("PropertyID", PropertyID)
    .query("SELECT COUNT(*) as UnitCount FROM Units WHERE PropertyID = @PropertyID");
    
  if (unitsCheck.recordset[0].UnitCount > 0) {
    throw new Error("Cannot delete property with existing units. Delete units first.");
  }
  
  const query = "DELETE FROM Properties WHERE PropertyID = @PropertyID";
  const result = await db.request()
    .input("PropertyID", PropertyID)
    .query(query);
    
  return result.rowsAffected[0] === 1
    ? "Property deleted successfully 🗑️"
    : "Property not found ⚠️";
};