// src/Users/user.services.ts
import { getDbPool } from "../db/config.js";
import bcrypt from "bcrypt";

export interface UserResponse {
  UserId: number;
  FirstName: string;
  LastName: string;
  Email: string;
  PhoneNumber?: string;
  UserType: string;
  IsActive: boolean;
  CreatedAt?: Date;
}

export interface UserWithPassword extends UserResponse {
  PasswordHash: string;
}

// ✅ Get all users
export const getAllUsers = async (): Promise<UserResponse[]> => {
  const db = await getDbPool();
  const query = `
    SELECT UserId, FirstName, LastName, Email, PhoneNumber, UserType, IsActive, CreatedAt
    FROM Users
    ORDER BY UserId DESC
  `;
  const result = await db.request().query(query);
  return result.recordset as UserResponse[];
};

// ✅ Get user by ID
export const getUserById = async (UserId: number): Promise<UserResponse | null> => {
  const db = await getDbPool();
  const query = `
    SELECT UserId, FirstName, LastName, Email, PhoneNumber, UserType, IsActive, CreatedAt
    FROM Users
    WHERE UserId = @UserId
  `;
  const result = await db.request().input("UserId", UserId).query(query);
  if (!result.recordset.length) return null;
  return result.recordset[0] as UserResponse;
};

// ✅ Get user by email (used for login)
export const getUserByEmail = async (email: string): Promise<UserWithPassword | null> => {
  const db = await getDbPool();
  const query = `
    SELECT UserId, FirstName, LastName, Email, PhoneNumber, UserType, IsActive, PasswordHash, CreatedAt
    FROM Users 
    WHERE Email = @Email
  `;
  const result = await db.request().input("Email", email).query(query);
  if (!result.recordset.length) return null;
  return result.recordset[0] as UserWithPassword;
};

// ✅ Create new user (with hashed password)
export const createUser = async (data: {
  FirstName: string;
  LastName: string;
  Email: string;
 PasswordHash: string;
  PhoneNumber?: string;
  UserType?: string;
}): Promise<{ message: string; UserId?: number }> => {
  const db = await getDbPool();
  
  // Check if email already exists
  const existingUser = await getUserByEmail(data.Email);
  if (existingUser) {
    throw new Error("Email already registered");
  }

  const hashedPassword = await bcrypt.hash(data.PasswordHash, 10);

  const query = `
    INSERT INTO Users (FirstName, LastName, Email, PasswordHash, PhoneNumber, UserType)
    OUTPUT INSERTED.UserId
    VALUES (@FirstName, @LastName, @Email, @PasswordHash, @PhoneNumber, @UserType)
  `;

  try {
    const result = await db.request()
      .input("FirstName", data.FirstName)
      .input("LastName", data.LastName)
      .input("Email", data.Email)
      .input("PasswordHash", hashedPassword)
      .input("PhoneNumber", data.PhoneNumber || null)
      .input("UserType", data.UserType || "tenant")
      .query(query);

    const UserId = result.recordset[0]?.UserId;
    
    if (UserId) {
      return { 
        message: "User created successfully ✅", 
        UserId 
      };
    } else {
      return { message: "Failed to create user ❌" };
    }
  } catch (error: any) {
    if (error.number === 2627) { // SQL Server unique constraint violation
      throw new Error("Email already exists");
    }
    throw error;
  }
};

// ✅ Update user (password hashed if provided)
export const updateUser = async (
 UserId: number,
  data: {
    FirstName?: string;
    LastName?: string;
    Email?: string;
    PasswordHash?: string;
    PhoneNumber?: string;
    UserType?: string;
    IsActive?: boolean;
  }
): Promise<UserResponse | null> => {
  const db = await getDbPool();

  // Hash password if provided
  let hashedPassword: string | null = null;
  if (data.PasswordHash) {
    hashedPassword = await bcrypt.hash(data.PasswordHash, 10);
  }

  const query = `
    UPDATE Users
    SET
      FirstName = COALESCE(@FirstName, FirstName),
      LastName = COALESCE(@LastName, LastName),
      Email = COALESCE(@Email, Email),
      PasswordHash = COALESCE(@PasswordHash, PasswordHash),
      PhoneNumber = COALESCE(@PhoneNumber, PhoneNumber),
      UserType = COALESCE(@UserType, UserType),
      IsActive = COALESCE(@IsActive, IsActive)
    WHERE UserId = @UserId
  `;

  await db.request()
    .input("UserId", UserId)
    .input("FirstName", data.FirstName ?? null)
    .input("LastName", data.LastName ?? null)
    .input("Email", data.Email ?? null)
    .input("PasswordHash", hashedPassword ?? null)
    .input("PhoneNumber", data.PhoneNumber ?? null)
    .input("UserType", data.UserType ?? null)
    .input("IsActive", data.IsActive ?? null)
    .query(query);

  return await getUserById(UserId);
};

// ✅ Delete user (soft delete by setting IsActive to false)
export const deleteUser = async (UserId: number): Promise<string> => {
  const db = await getDbPool();
  const query = "UPDATE Users SET IsActive = 0 WHERE UserId = @UserId";
  const result = await db.request().input("UserId", UserId).query(query);

  return result.rowsAffected[0] === 1
    ? "User deactivated successfully 🗑️"
    : "User not found or already deactivated ⚠️";
};

// ✅ Get users by type
export const getUsersByType = async (UserType: string): Promise<UserResponse[]> => {
  const db = await getDbPool();
  const query = `
    SELECT UserId, FirstName, LastName, Email, PhoneNumber, UserType, IsActive, CreatedAt
    FROM Users
    WHERE UserType = @UserType AND IsActive = 1
    ORDER BY CreatedAt DESC
  `;
  const result = await db.request()
    .input("UserType", UserType)
    .query(query);
  return result.recordset as UserResponse[];
};

// ✅ Get all owners
export const getAllOwners = async (): Promise<UserResponse[]> => {
  return getUsersByType('owner');
};

// ✅ Get all tenants
export const getAllTenants = async (): Promise<UserResponse[]> => {
  return getUsersByType('tenant');
};

// ✅ Get all admins
export const getAllAdmins = async (): Promise<UserResponse[]> => {
  return getUsersByType('admin');
};

// ✅ Verify user password
export const verifyPasswordHash = async (
  email: string, 
  PasswordHash: string
): Promise<{ isValid: boolean; user?: UserResponse }> => {
  const user = await getUserByEmail(email);
  
  if (!user || !user.PasswordHash) {
    return { isValid: false };
  }

  const isValid = await bcrypt.compare(PasswordHash, user.PasswordHash);
  
  if (isValid) {
    const { PasswordHash, ...userWithoutPassword } = user;
    return { isValid: true, user: userWithoutPassword };
  }
  
  return { isValid: false };
};

// ✅ Toggle user active status
export const toggleUserStatus = async (UserId: number): Promise<UserResponse | null> => {
  const db = await getDbPool();
  const query = `
    UPDATE Users 
    SET IsActive = CASE WHEN IsActive = 1 THEN 0 ELSE 1 END
    WHERE UserId = @UserId
  `;
  
  const result = await db.request()
    .input("UserId", UserId)
    .query(query);
  
  if (result.rowsAffected[0] === 1) {
    return getUserById(UserId);
  }
  
  return null;
};