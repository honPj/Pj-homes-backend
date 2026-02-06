// src/Incidents/incident.routes.ts
import { Hono } from "hono";
import {
  getAllIncidents,
  getIncidentById,
  reportIncident,
  updateIncident,
  getIncidentsByTenant,
  getIncidentsByUnit,
  getOpenIncidents
} from "./incident.controller.js";

const incidentRoutes = new Hono();

incidentRoutes.get("/", getAllIncidents);
incidentRoutes.get("/open", getOpenIncidents);
incidentRoutes.get("/tenant/:tenantId", getIncidentsByTenant);
incidentRoutes.get("/unit/:unitId", getIncidentsByUnit);
incidentRoutes.get("/:id", getIncidentById);
incidentRoutes.post("/", reportIncident);
incidentRoutes.put("/:id", updateIncident);

export default incidentRoutes;