// src/Properties/property.controller.ts
import type { Context } from "hono";
import * as PropertyService from "./property.service.js";

// ✅ Get all properties
export const getAllProperties = async (c: Context) => {
  try {
    const properties = await PropertyService.getAllProperties();
    return c.json({
      success: true,
      data: properties,
      count: properties.length
    }, 200);
  } catch (error: any) {
    console.error("Error fetching properties:", error.message);
    return c.json({
      success: false,
      error: "Failed to fetch properties"
    }, 500);
  }
};

// ✅ Get property by ID
export const getPropertyById = async (c: Context) => {
  const id = Number(c.req.param("id"));
  if (isNaN(id)) {
    return c.json({
      success: false,
      error: "Invalid property ID"
    }, 400);
  }
  
  try {
    const property = await PropertyService.getPropertyById(id);
    if (!property) {
      return c.json({
        success: false,
        error: "Property not found"
      }, 404);
    }
    return c.json({
      success: true,
      data: property
    }, 200);
  } catch (error: any) {
    console.error("Error fetching property:", error.message);
    return c.json({
      success: false,
      error: "Failed to fetch property"
    }, 500);
  }
};

// ✅ Get properties by owner
export const getPropertiesByOwner = async (c: Context) => {
  const ownerId = Number(c.req.param("ownerId"));
  if (isNaN(ownerId)) {
    return c.json({
      success: false,
      error: "Invalid owner ID"
    }, 400);
  }
  
  try {
    const properties = await PropertyService.getPropertiesByOwner(ownerId);
    return c.json({
      success: true,
      data: properties,
      count: properties.length
    }, 200);
  } catch (error: any) {
    console.error("Error fetching owner properties:", error.message);
    return c.json({
      success: false,
      error: "Failed to fetch properties"
    }, 500);
  }
};

// ✅ Create property
export const createProperty = async (c: Context) => {
  try {
    const data = await c.req.json();
    
    // Validate required fields
    if (!data.OwnerID || !data.PropertyName || !data.Address || !data.City) {
      return c.json({
        success: false,
        error: "OwnerID, PropertyName, Address, and City are required"
      }, 400);
    }
    
    const result = await PropertyService.createProperty(data);
    return c.json({
      success: true,
      message: result.message,
      propertyId: result.propertyId
    }, 201);
  } catch (error: any) {
    console.error("Error creating property:", error.message);
    return c.json({
      success: false,
      error: error.message || "Failed to create property"
    }, 400);
  }
};

// ✅ Update property
export const updateProperty = async (c: Context) => {
  const id = Number(c.req.param("id"));
  if (isNaN(id)) {
    return c.json({
      success: false,
      error: "Invalid property ID"
    }, 400);
  }
  
  try {
    const data = await c.req.json();
    const updated = await PropertyService.updateProperty(id, data);
    
    if (!updated) {
      return c.json({
        success: false,
        error: "Property not found"
      }, 404);
    }
    
    return c.json({
      success: true,
      message: "Property updated successfully",
      data: updated
    }, 200);
  } catch (error: any) {
    console.error("Error updating property:", error.message);
    return c.json({
      success: false,
      error: "Failed to update property"
    }, 500);
  }
};

// ✅ Delete property
export const deleteProperty = async (c: Context) => {
  const id = Number(c.req.param("id"));
  if (isNaN(id)) {
    return c.json({
      success: false,
      error: "Invalid property ID"
    }, 400);
  }
  
  try {
    const result = await PropertyService.deleteProperty(id);
    return c.json({
      success: true,
      message: result
    }, 200);
  } catch (error: any) {
    console.error("Error deleting property:", error.message);
    return c.json({
      success: false,
      error: error.message || "Failed to delete property"
    }, 400);
  }
};