// src/Leases/lease.routes.ts
import { Hono } from "hono";
import {
  getAllLeases,
  getLeaseById,
  createLease,
  updateLease,
  getLeasesByTenant,
  getActiveLeases
} from "./Lease.controller.js";

const leaseRoutes = new Hono();

leaseRoutes.get("/", getAllLeases);
leaseRoutes.get("/active", getActiveLeases);
leaseRoutes.get("/tenant/:tenantId", getLeasesByTenant);
leaseRoutes.get("/:id", getLeaseById);
leaseRoutes.post("/", createLease);
leaseRoutes.put("/:id", updateLease);

export default leaseRoutes;