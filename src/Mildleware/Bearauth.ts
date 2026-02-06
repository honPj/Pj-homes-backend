// src/Middleware/BearAuth.ts
import type { Context } from "hono";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

// Attach user info to context type
export interface AuthenticatedContext extends Context {
  user?: {
    user_id: number;
    email: string;
    role: "user" | "admin";
    [key: string]: any;
  };
}

// ===============================================
// ✅ GENERAL AUTH MIDDLEWARE (Any logged-in user)
// ===============================================
export const BearAuth = async (c: Context, next: () => Promise<void>) => {
  const authHeader = c.req.header("Authorization");

  if (!authHeader?.startsWith("Bearer ")) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  try {
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET) as any;

    (c as AuthenticatedContext).user = decoded;

    await next();
  } catch (err) {
    console.error("JWT verification error:", err);
    return c.json({ error: "Invalid token" }, 401);
  }
};

// ===============================================
// ✅ ADMIN ROLE MIDDLEWARE (Admins only)
// ===============================================
export const adminRoleAuth = async (
  c: Context,
  next: () => Promise<void>
) => {
  const authHeader = c.req.header("Authorization");

  if (!authHeader?.startsWith("Bearer ")) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  try {
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET) as any;

    if (decoded.role !== "admin") {
      return c.json({ error: "Forbidden: Admins only" }, 403);
    }

    (c as AuthenticatedContext).user = decoded;

    await next();
  } catch (err) {
    console.error("JWT verification error:", err);
    return c.json({ error: "Invalid token" }, 401);
  }
};

// ===============================================
// ✅ USER ROLE MIDDLEWARE (Users only)
// ===============================================
export const userRoleAuth = async (
  c: Context,
  next: () => Promise<void>
) => {
  const authHeader = c.req.header("Authorization");

  if (!authHeader?.startsWith("Bearer ")) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  try {
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET) as any;

    if (decoded.role !== "user") {
      return c.json({ error: "Forbidden: Users only" }, 403);
    }

    (c as AuthenticatedContext).user = decoded;

    await next();
  } catch (err) {
    console.error("JWT verification error:", err);
    return c.json({ error: "Invalid token" }, 401);
  }
};
