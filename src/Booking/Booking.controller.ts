
import type { Context } from "hono";
import * as BookingService from "./Booking.service.js";

// ✅ Get all bookings
export const getAllBookings = async (c: Context) => {
  try {
    const items = await BookingService.getAllBookings();
    return c.json({
      success: true,
      data: items,
      count: items.length
    }, 200);
  } catch (error: any) {
    console.error("Error fetching bookings:", error.message);
    return c.json({ 
      success: false,
      error: "Failed to fetch bookings" 
    }, 500);
  }
};

// ✅ Get booking by ID
export const getBookingById = async (c: Context) => {
  const id = Number(c.req.param("id"));
  if (isNaN(id)) {
    return c.json({ 
      success: false,
      error: "Invalid booking ID" 
    }, 400);
  }

  try {
    const item = await BookingService.getBookingById(id);
    if (!item) {
      return c.json({ 
        success: false,
        error: "Booking not found" 
      }, 404);
    }
    return c.json({
      success: true,
      data: item
    }, 200);
  } catch (error: any) {
    console.error("Error fetching booking:", error.message);
    return c.json({ 
      success: false,
      error: "Failed to fetch booking" 
    }, 500);
  }
};

// ✅ Create booking
export const createBooking = async (c: Context) => {
  try {
    const data = await c.req.json();
    
    // Validate required fields
    if (!data.TenantID || !data.UnitID || !data.MoveInDate) {
      return c.json({
        success: false,
        error: "TenantID, UnitID, and MoveInDate are required"
      }, 400);
    }

    const result = await BookingService.createBooking(data);
    return c.json({
      success: true,
      message: result.message,
      bookingId: result.bookingId
    }, 201);
  } catch (error: any) {
    console.error("Error creating booking:", error.message);
    return c.json({ 
      success: false,
      error: error.message || "Failed to create booking" 
    }, 400);
  }
};

// ✅ Approve booking
export const approveBooking = async (c: Context) => {
  try {
    const bookingId = Number(c.req.param("id"));
    const { ApprovedBy } = await c.req.json();
    
    if (isNaN(bookingId) || !ApprovedBy) {
      return c.json({
        success: false,
        error: "Booking ID and ApprovedBy are required"
      }, 400);
    }

    const result = await BookingService.approveBooking(bookingId, ApprovedBy);
    return c.json({
      success: true,
      message: result
    }, 200);
  } catch (error: any) {
    console.error("Error approving booking:", error.message);
    return c.json({ 
      success: false,
      error: error.message || "Failed to approve booking" 
    }, 400);
  }
};

// ✅ Reject booking
export const rejectBooking = async (c: Context) => {
  try {
    const bookingId = Number(c.req.param("id"));
    const { ApprovedBy, Reason } = await c.req.json();
    
    if (isNaN(bookingId) || !ApprovedBy) {
      return c.json({
        success: false,
        error: "Booking ID and ApprovedBy are required"
      }, 400);
    }

    const result = await BookingService.rejectBooking(bookingId, ApprovedBy, Reason);
    return c.json({
      success: true,
      message: result
    }, 200);
  } catch (error: any) {
    console.error("Error rejecting booking:", error.message);
    return c.json({ 
      success: false,
      error: error.message || "Failed to reject booking" 
    }, 400);
  }
};

// ✅ Update booking
export const updateBooking = async (c: Context) => {
  const id = Number(c.req.param("id"));
  if (isNaN(id)) {
    return c.json({ 
      success: false,
      error: "Invalid booking ID" 
    }, 400);
  }

  try {
    const data = await c.req.json();
    const updated = await BookingService.updateBooking(id, data);
    if (!updated) {
      return c.json({ 
        success: false,
        error: "Booking not found" 
      }, 404);
    }
    return c.json({
      success: true,
      message: "Booking updated successfully",
      data: updated
    }, 200);
  } catch (error: any) {
    console.error("Error updating booking:", error.message);
    return c.json({ 
      success: false,
      error: "Failed to update booking" 
    }, 500);
  }
};

// ✅ Delete booking
export const deleteBooking = async (c: Context) => {
  const id = Number(c.req.param("id"));
  if (isNaN(id)) {
    return c.json({ 
      success: false,
      error: "Invalid booking ID" 
    }, 400);
  }

  try {
    const deleted = await BookingService.deleteBooking(id);
    if (deleted.includes("Failed")) {
      return c.json({ 
        success: false,
        error: "Booking not found or failed to delete" 
      }, 404);
    }
    return c.json({
      success: true,
      message: deleted
    }, 200);
  } catch (error: any) {
    console.error("Error deleting booking:", error.message);
    return c.json({ 
      success: false,
      error: "Failed to delete booking" 
    }, 500);
  }
};

// ✅ Get bookings by tenant
export const getBookingsByTenant = async (c: Context) => {
  const tenantId = Number(c.req.param("tenantId"));
  if (isNaN(tenantId)) {
    return c.json({ 
      success: false,
      error: "Invalid tenant ID" 
    }, 400);
  }

  try {
    const bookings = await BookingService.getBookingsByTenant(tenantId);
    return c.json({
      success: true,
      data: bookings,
      count: bookings.length
    }, 200);
  } catch (error: any) {
    console.error("Error fetching tenant bookings:", error.message);
    return c.json({ 
      success: false,
      error: "Failed to fetch bookings" 
    }, 500);
  }
};

// ✅ Get bookings by unit
export const getBookingsByUnit = async (c: Context) => {
  const unitId = Number(c.req.param("unitId"));
  if (isNaN(unitId)) {
    return c.json({ 
      success: false,
      error: "Invalid unit ID" 
    }, 400);
  }

  try {
    const bookings = await BookingService.getBookingsByUnit(unitId);
    return c.json({
      success: true,
      data: bookings,
      count: bookings.length
    }, 200);
  } catch (error: any) {
    console.error("Error fetching unit bookings:", error.message);
    return c.json({ 
      success: false,
      error: "Failed to fetch bookings" 
    }, 500);
  }
};