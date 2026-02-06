// src/auth/auth.controller.ts
import type { Context } from "hono";
import * as AuthService from "./auth.service.js";

// ✅ REGISTER + AUTO-LOGIN (Single endpoint)
export const register = async (c: Context) => {
  try {
    console.log("Registration request received");
    const data = await c.req.json();
    
    // Validate request body
    if (!data || typeof data !== 'object') {
      return c.json({
        success: false,
        message: "Invalid request data"
      }, 400);
    }
    
    const result = await AuthService.registerAndLogin(data);
    
    // Return appropriate status code
    if (result.success) {
      return c.json(result, 201); // 201 Created
    } else {
      return c.json(result, 400); // 400 Bad Request for validation errors
    }
    
  } catch (error: any) {
    console.error("Registration controller error:", error);
    
    // Handle JSON parse errors
    if (error.message.includes('JSON')) {
      return c.json({
        success: false,
        message: "Invalid JSON in request body"
      }, 400);
    }
    
    return c.json({
      success: false,
      message: "Registration failed. Please try again."
    }, 500);
  }
};

// ✅ LOGIN (Separate endpoint if needed)
export const login = async (c: Context) => {
  try {
    console.log("Login request received");
    const { email, password } = await c.req.json();
    
    if (!email || !password) {
      return c.json({
        success: false,
        message: "Email and password are required"
      }, 400);
    }
    
    const result = await AuthService.loginUser(email, password);
    
    if (result.success) {
      return c.json(result, 200); // 200 OK
    } else {
      return c.json(result, 401); // 401 Unauthorized
    }
    
  } catch (error: any) {
    console.error("Login controller error:", error);
    return c.json({
      success: false,
      message: "Login failed. Please try again."
    }, 500);
  }
};

// ✅ GET USER PROFILE (Protected)
export const getProfile = async (c: Context) => {
  try {
    // Get token from Authorization header
    const authHeader = c.req.header("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return c.json({
        success: false,
        message: "Authentication required. Please login."
      }, 401);
    }
    
    const token = authHeader.split(" ")[1];
    const decoded = AuthService.verifyToken(token);
    
    if (!decoded) {
      return c.json({
        success: false,
        message: "Invalid or expired token. Please login again."
      }, 401);
    }
    
    const result = await AuthService.getUserProfile(decoded.userId);
    
    if (result.success) {
      return c.json(result, 200);
    } else {
      return c.json(result, 404); // 404 Not Found if user doesn't exist
    }
    
  } catch (error: any) {
    console.error("Get profile error:", error);
    return c.json({
      success: false,
      message: "Failed to get profile"
    }, 500);
  }
};

// ✅ CHANGE PASSWORD (Protected)
export const changePassword = async (c: Context) => {
  try {
    // Get token from Authorization header
    const authHeader = c.req.header("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return c.json({
        success: false,
        message: "Authentication required"
      }, 401);
    }
    
    const token = authHeader.split(" ")[1];
    const decoded = AuthService.verifyToken(token);
    
    if (!decoded) {
      return c.json({
        success: false,
        message: "Invalid or expired token"
      }, 401);
    }
    
    const { currentPassword, newPassword } = await c.req.json();
    
    if (!currentPassword || !newPassword) {
      return c.json({
        success: false,
        message: "Current password and new password are required"
      }, 400);
    }
    
    const result = await AuthService.changePassword(
      decoded.userId, 
      currentPassword, 
      newPassword
    );
    
    const status = result.success ? 200 : 400;
    return c.json(result, status);
    
  } catch (error: any) {
    console.error("Change password error:", error);
    return c.json({
      success: false,
      message: "Failed to change password"
    }, 500);
  }
};

// ✅ LOGOUT (Client-side - just return success)
export const logout = async (c: Context) => {
  return c.json({
    success: true,
    message: "Logged out successfully. Please remove the token from client storage."
  }, 200);
};

// ✅ HEALTH CHECK
export const healthCheck = async (c: Context) => {
  return c.json({
    success: true,
    message: "Auth API is running",
    timestamp: new Date().toISOString()
  }, 200);
};