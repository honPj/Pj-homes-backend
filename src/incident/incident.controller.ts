// src/Incidents/incident.controller.ts
import type { Context } from "hono";
import * as IncidentService from "./incident.service.js";

// ✅ Get all incidents
export const getAllIncidents = async (c: Context) => {
  try {
    const incidents = await IncidentService.getAllIncidents();
    return c.json({
      success: true,
      data: incidents,
      count: incidents.length
    }, 200);
  } catch (error: any) {
    console.error("Error fetching incidents:", error.message);
    return c.json({
      success: false,
      error: "Failed to fetch incidents"
    }, 500);
  }
};

// ✅ Get incident by ID
export const getIncidentById = async (c: Context) => {
  const id = Number(c.req.param("id"));
  if (isNaN(id)) {
    return c.json({
      success: false,
      error: "Invalid incident ID"
    }, 400);
  }
  
  try {
    const incident = await IncidentService.getIncidentById(id);
    if (!incident) {
      return c.json({
        success: false,
        error: "Incident not found"
      }, 404);
    }
    return c.json({
      success: true,
      data: incident
    }, 200);
  } catch (error: any) {
    console.error("Error fetching incident:", error.message);
    return c.json({
      success: false,
      error: "Failed to fetch incident"
    }, 500);
  }
};

// ✅ Report incident
export const reportIncident = async (c: Context) => {
  try {
    const data = await c.req.json();
    
    // Validate required fields
    if (!data.TenantID || !data.UnitID || !data.Title || !data.Description || !data.Category) {
      return c.json({
        success: false,
        error: "TenantID, UnitID, Title, Description, and Category are required"
      }, 400);
    }
    
    const result = await IncidentService.reportIncident(data);
    return c.json({
      success: true,
      message: result.message,
      incidentId: result.incidentId
    }, 201);
  } catch (error: any) {
    console.error("Error reporting incident:", error.message);
    return c.json({
      success: false,
      error: error.message || "Failed to report incident"
    }, 400);
  }
};

// ✅ Update incident
export const updateIncident = async (c: Context) => {
  const id = Number(c.req.param("id"));
  if (isNaN(id)) {
    return c.json({
      success: false,
      error: "Invalid incident ID"
    }, 400);
  }
  
  try {
    const data = await c.req.json();
    const updated = await IncidentService.updateIncident(id, data);
    
    if (!updated) {
      return c.json({
        success: false,
        error: "Incident not found"
      }, 404);
    }
    
    return c.json({
      success: true,
      message: "Incident updated successfully",
      data: updated
    }, 200);
  } catch (error: any) {
    console.error("Error updating incident:", error.message);
    return c.json({
      success: false,
      error: "Failed to update incident"
    }, 500);
  }
};

// ✅ Get incidents by tenant
export const getIncidentsByTenant = async (c: Context) => {
  const tenantId = Number(c.req.param("tenantId"));
  if (isNaN(tenantId)) {
    return c.json({
      success: false,
      error: "Invalid tenant ID"
    }, 400);
  }
  
  try {
    const incidents = await IncidentService.getIncidentsByTenant(tenantId);
    return c.json({
      success: true,
      data: incidents,
      count: incidents.length
    }, 200);
  } catch (error: any) {
    console.error("Error fetching tenant incidents:", error.message);
    return c.json({
      success: false,
      error: "Failed to fetch incidents"
    }, 500);
  }
};

// ✅ Get incidents by unit
export const getIncidentsByUnit = async (c: Context) => {
  const unitId = Number(c.req.param("unitId"));
  if (isNaN(unitId)) {
    return c.json({
      success: false,
      error: "Invalid unit ID"
    }, 400);
  }
  
  try {
    const incidents = await IncidentService.getIncidentsByUnit(unitId);
    return c.json({
      success: true,
      data: incidents,
      count: incidents.length
    }, 200);
  } catch (error: any) {
    console.error("Error fetching unit incidents:", error.message);
    return c.json({
      success: false,
      error: "Failed to fetch incidents"
    }, 500);
  }
};

// ✅ Get open incidents
export const getOpenIncidents = async (c: Context) => {
  try {
    const incidents = await IncidentService.getOpenIncidents();
    return c.json({
      success: true,
      data: incidents,
      count: incidents.length
    }, 200);
  } catch (error: any) {
    console.error("Error fetching open incidents:", error.message);
    return c.json({
      success: false,
      error: "Failed to fetch open incidents"
    }, 500);
  }
};