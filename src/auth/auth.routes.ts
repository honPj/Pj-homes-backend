// src/auth/auth.routes.ts
import { Hono } from "hono";
import {
  register,
  login,
  getProfile,
  changePassword,
  logout,
  healthCheck
} from "./auth.controller.js";

const authRoutes = new Hono();

// Public routes
authRoutes.get("/health", healthCheck);
authRoutes.post("/register", register); // Register + Auto-login
authRoutes.post("/login", login);       // Separate login if needed

// Protected routes (require valid JWT token)
authRoutes.get("/profile", getProfile);
authRoutes.post("/change-password", changePassword);
authRoutes.post("/logout", logout);

export default authRoutes;