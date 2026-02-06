// src/Bookings/booking.routes.ts
import { Hono } from "hono";
import {
  getAllBookings,
  getBookingById,
  createBooking,
  updateBooking,
  deleteBooking,
  approveBooking,
  rejectBooking,
  getBookingsByTenant,
  getBookingsByUnit
} from "./Booking.controller.js";
// import { adminRoleAuth, ownerRoleAuth } from "../Middleware/auth.js";

const bookingRoutes = new Hono();

// Public routes
bookingRoutes.get("/", getAllBookings);
bookingRoutes.get("/:id", getBookingById);
bookingRoutes.post("/", createBooking);
bookingRoutes.get("/tenant/:tenantId", getBookingsByTenant);
bookingRoutes.get("/unit/:unitId", getBookingsByUnit);

// Protected routes (add auth middleware as needed)
bookingRoutes.put("/:id", updateBooking);
bookingRoutes.delete("/:id", deleteBooking);
bookingRoutes.post("/:id/approve", approveBooking);
bookingRoutes.post("/:id/reject", rejectBooking);

export default bookingRoutes;