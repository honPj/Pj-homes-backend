// src/Units/unit.controller.ts
import type { Context } from "hono";
import * as UnitService from "./units.service.js";

// ✅ Get all units
export const getAllUnits = async (c: Context) => {
  try {
    const units = await UnitService.getAllUnits();
    return c.json({
      success: true,
      data: units,
      count: units.length
    }, 200);
  } catch (error: any) {
    console.error("Error fetching units:", error.message);
    return c.json({
      success: false,
      error: "Failed to fetch units"
    }, 500);
  }
};

// ✅ Get unit by ID
export const getUnitById = async (c: Context) => {
  const id = Number(c.req.param("id"));
  if (isNaN(id)) {
    return c.json({
      success: false,
      error: "Invalid unit ID"
    }, 400);
  }
  
  try {
    const unit = await UnitService.getUnitById(id);
    if (!unit) {
      return c.json({
        success: false,
        error: "Unit not found"
      }, 404);
    }
    return c.json({
      success: true,
      data: unit
    }, 200);
  } catch (error: any) {
    console.error("Error fetching unit:", error.message);
    return c.json({
      success: false,
      error: "Failed to fetch unit"
    }, 500);
  }
};

// ✅ Get available units
export const getAvailableUnits = async (c: Context) => {
  try {
    const units = await UnitService.getAvailableUnits();
    return c.json({
      success: true,
      data: units,
      count: units.length
    }, 200);
  } catch (error: any) {
    console.error("Error fetching available units:", error.message);
    return c.json({
      success: false,
      error: "Failed to fetch available units"
    }, 500);
  }
};

// ✅ Get units by property
export const getUnitsByProperty = async (c: Context) => {
  const propertyId = Number(c.req.param("propertyId"));
  if (isNaN(propertyId)) {
    return c.json({
      success: false,
      error: "Invalid property ID"
    }, 400);
  }
  
  try {
    const units = await UnitService.getUnitsByProperty(propertyId);
    return c.json({
      success: true,
      data: units,
      count: units.length
    }, 200);
  } catch (error: any) {
    console.error("Error fetching property units:", error.message);
    return c.json({
      success: false,
      error: "Failed to fetch units"
    }, 500);
  }
};

// ✅ Create unit
export const createUnit = async (c: Context) => {
  try {
    const data = await c.req.json();
    
    // Validate required fields
    if (!data.PropertyID || !data.UnitNumber || !data.Bedrooms || !data.Bathrooms || !data.MonthlyRent) {
      return c.json({
        success: false,
        error: "PropertyID, UnitNumber, Bedrooms, Bathrooms, and MonthlyRent are required"
      }, 400);
    }
    
    const result = await UnitService.createUnit(data);
    return c.json({
      success: true,
      message: result.message,
      unitId: result.unitId
    }, 201);
  } catch (error: any) {
    console.error("Error creating unit:", error.message);
    return c.json({
      success: false,
      error: error.message || "Failed to create unit"
    }, 400);
  }
};

// ✅ Update unit
export const updateUnit = async (c: Context) => {
  const id = Number(c.req.param("id"));
  if (isNaN(id)) {
    return c.json({
      success: false,
      error: "Invalid unit ID"
    }, 400);
  }
  
  try {
    const data = await c.req.json();
    const updated = await UnitService.updateUnit(id, data);
    
    if (!updated) {
      return c.json({
        success: false,
        error: "Unit not found"
      }, 404);
    }
    
    return c.json({
      success: true,
      message: "Unit updated successfully",
      data: updated
    }, 200);
  } catch (error: any) {
    console.error("Error updating unit:", error.message);
    return c.json({
      success: false,
      error: "Failed to update unit"
    }, 500);
  }
};

// ✅ Delete unit
export const deleteUnit = async (c: Context) => {
  const id = Number(c.req.param("id"));
  if (isNaN(id)) {
    return c.json({
      success: false,
      error: "Invalid unit ID"
    }, 400);
  }
  
  try {
    const result = await UnitService.deleteUnit(id);
    return c.json({
      success: true,
      message: result
    }, 200);
  } catch (error: any) {
    console.error("Error deleting unit:", error.message);
    return c.json({
      success: false,
      error: error.message || "Failed to delete unit"
    }, 400);
  }
};

// ✅ Search units
export const searchUnits = async (c: Context) => {
  try {
    const params = c.req.query();
    const filters = {
      minRent: params.minRent ? Number(params.minRent) : undefined,
      maxRent: params.maxRent ? Number(params.maxRent) : undefined,
      bedrooms: params.bedrooms ? Number(params.bedrooms) : undefined,
      city: params.city,
      availableOnly: params.availableOnly !== 'false'
    };
    
    const units = await UnitService.searchUnits(filters);
    return c.json({
      success: true,
      data: units,
      count: units.length
    }, 200);
  } catch (error: any) {
    console.error("Error searching units:", error.message);
    return c.json({
      success: false,
      error: "Failed to search units"
    }, 500);
  }
};