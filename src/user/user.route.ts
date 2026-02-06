import { Hono } from "hono";
import * as UserController from "./user.controller.js";
import { BearAuth, adminRoleAuth } from "../Mildleware/Bearauth.js";

const user = new Hono();

// Public routes (anyone can access if needed, like registration/login)
user.post("/register", UserController.createUser);

// Protected routes (any logged-in user)
user.get("/profile", BearAuth, async (c) => {
  const user = (c as any).user;
  return c.json({ message: "User Profile", user });
});

// Admin-only routes
user.get("/",  UserController.getAllUsers);

user.get("/:UserId",  UserController.getUserById);
user.post("/", UserController.createUser);
user.put("/:UserId",  UserController.updateUser);
user.delete("/:UserId", adminRoleAuth, UserController.deleteUser);

export default user;
