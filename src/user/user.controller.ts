// src/Users/user.controllers.ts
import type { Context } from "hono";
import * as UserService from "./user.service.js";

// ✅ Get all Users
export const getAllUsers = async (c: Context) => {
  try {
    const items = await UserService.getAllUsers();
    return c.json(items, 200);
  } catch (error: any) {
    console.error("Error fetching users:", error.message);
    return c.json({ error: "Failed to fetch users" }, 500);
  }
};

// ✅ Get User by ID
export const getUserById = async (c: Context) => {
  const UserId = Number(c.req.param("id")); // Changed from "user_id" to "id"
  if (isNaN(UserId)) {
    return c.json({ error: "Invalid user ID" }, 400);
  }

  try {
    const item = await UserService.getUserById(UserId);
    if (!item) {
      return c.json({ error: "User not found" }, 404);
    }
    return c.json(item, 200);
  } catch (error: any) {
    console.error("Error fetching user:", error.message);
    return c.json({ error: "Failed to fetch user" }, 500);
  }
};

// Create User - FIXED
export const createUser = async (c: Context) => {
  try {
    const data = await c.req.json();
    const result = await UserService.createUser(data);
    return c.json({
      success: true,
      message: result.message,
      UserId: result.UserId
    }, 201);
  } catch (error: any) {
    console.error("Error creating user:", error);
    return c.json({ 
      success: false,
      error: error.message || "Failed to create user" 
    }, 400); // Use 400 for client errors (like duplicate email)
  }
};

// ✅ Update User
export const updateUser = async (c: Context) => {
  const UserId = Number(c.req.param("id")); // Changed from "user_id" to "id"
  if (isNaN(UserId)) {
    return c.json({ error: "Invalid user ID" }, 400);
  }

  try {
    const data = await c.req.json();
    const updated = await UserService.updateUser(UserId, data);
    if (!updated) {
      return c.json({ error: "User not found" }, 404);
    }
    return c.json({ 
      success: true,
      message: "User updated successfully",
      user: updated 
    }, 200);
  } catch (error: any) {
    console.error("Error updating user:", error.message);
    return c.json({ error: "Failed to update user" }, 500);
  }
};

// ✅ Delete User
export const deleteUser = async (c: Context) => {
  const UserId = Number(c.req.param("id")); // Changed from "user_id" to "id"
  if (isNaN(UserId)) {
    return c.json({ error: "Invalid user ID" }, 400);
  }

  try {
    const deleted = await UserService.deleteUser(UserId);
    if (deleted.includes("Failed")) {
      return c.json({ error: "User not found or failed to delete" }, 404);
    }
    return c.json({ 
      success: true,
      message: deleted 
    }, 200);
  } catch (error: any) {
    console.error("Error deleting user:", error.message);
    return c.json({ error: "Failed to delete user" }, 500);
  }
};

// ✅ Login User
export const loginUser = async (c: Context) => {
  try {
    const { email, password } = await c.req.json();
    
    if (!email || !password) {
      return c.json({ error: "Email and password are required" }, 400);
    }

    const result = await UserService.verifyPasswordHash(email, password);
    
    if (!result.isValid) {
      return c.json({ error: "Invalid email or password" }, 401);
    }

    // Here you would typically generate a JWT token
    return c.json({
      success: true,
      message: "Login successful",
      user: result.user
    }, 200);
  } catch (error: any) {
    console.error("Error logging in:", error.message);
    return c.json({ error: "Failed to login" }, 500);
  }
};