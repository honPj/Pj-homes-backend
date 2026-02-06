// src/Leases/lease.controller.ts
import type { Context } from "hono";
import * as LeaseService from "./Lease.service.js";

// ✅ Get all leases
export const getAllLeases = async (c: Context) => {
  try {
    const leases = await LeaseService.getAllLeases();
    return c.json({
      success: true,
      data: leases,
      count: leases.length
    }, 200);
  } catch (error: any) {
    console.error("Error fetching leases:", error.message);
    return c.json({
      success: false,
      error: "Failed to fetch leases"
    }, 500);
  }
};

// ✅ Get lease by ID
export const getLeaseById = async (c: Context) => {
  const id = Number(c.req.param("id"));
  if (isNaN(id)) {
    return c.json({
      success: false,
      error: "Invalid lease ID"
    }, 400);
  }
  
  try {
    const lease = await LeaseService.getLeaseById(id);
    if (!lease) {
      return c.json({
        success: false,
        error: "Lease not found"
      }, 404);
    }
    return c.json({
      success: true,
      data: lease
    }, 200);
  } catch (error: any) {
    console.error("Error fetching lease:", error.message);
    return c.json({
      success: false,
      error: "Failed to fetch lease"
    }, 500);
  }
};

// ✅ Create lease
export const createLease = async (c: Context) => {
  try {
    const data = await c.req.json();
    
    // Validate required fields
    if (!data.BookingID || !data.StartDate || !data.EndDate || !data.MonthlyRent || !data.SecurityDeposit) {
      return c.json({
        success: false,
        error: "BookingID, StartDate, EndDate, MonthlyRent, and SecurityDeposit are required"
      }, 400);
    }
    
    const result = await LeaseService.createLease(data);
    return c.json({
      success: true,
      message: result.message,
      leaseId: result.leaseId,
      leaseNumber: result.leaseNumber // Fixed: using leaseNumber (lowercase)
    }, 201);
  } catch (error: any) {
    console.error("Error creating lease:", error.message);
    return c.json({
      success: false,
      error: error.message || "Failed to create lease"
    }, 400);
  }
};

// ✅ Update lease
export const updateLease = async (c: Context) => {
  const id = Number(c.req.param("id"));
  if (isNaN(id)) {
    return c.json({
      success: false,
      error: "Invalid lease ID"
    }, 400);
  }
  
  try {
    const data = await c.req.json();
    const updated = await LeaseService.updateLease(id, data);
    
    if (!updated) {
      return c.json({
        success: false,
        error: "Lease not found"
      }, 404);
    }
    
    return c.json({
      success: true,
      message: "Lease updated successfully",
      data: updated
    }, 200);
  } catch (error: any) {
    console.error("Error updating lease:", error.message);
    return c.json({
      success: false,
      error: "Failed to update lease"
    }, 500);
  }
};

// ✅ Get leases by tenant
export const getLeasesByTenant = async (c: Context) => {
  const tenantId = Number(c.req.param("tenantId"));
  if (isNaN(tenantId)) {
    return c.json({
      success: false,
      error: "Invalid tenant ID"
    }, 400);
  }
  
  try {
    const leases = await LeaseService.getLeasesByTenant(tenantId);
    return c.json({
      success: true,
      data: leases,
      count: leases.length
    }, 200);
  } catch (error: any) {
    console.error("Error fetching tenant leases:", error.message);
    return c.json({
      success: false,
      error: "Failed to fetch leases"
    }, 500);
  }
};

// ✅ Get active leases
export const getActiveLeases = async (c: Context) => {
  try {
    const leases = await LeaseService.getActiveLeases();
    return c.json({
      success: true,
      data: leases,
      count: leases.length
    }, 200);
  } catch (error: any) {
    console.error("Error fetching active leases:", error.message);
    return c.json({
      success: false,
      error: "Failed to fetch active leases"
    }, 500);
  }
};