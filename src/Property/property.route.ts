// src/Properties/property.routes.ts
import { Hono } from "hono";
import {
  getAllProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty,
  getPropertiesByOwner
} from "./property.controller.js";

const propertyRoutes = new Hono();

propertyRoutes.get("/", getAllProperties);
propertyRoutes.get("/:id", getPropertyById);
propertyRoutes.get("/owner/:ownerId", getPropertiesByOwner);
propertyRoutes.post("/", createProperty);
propertyRoutes.put("/:id", updateProperty);
propertyRoutes.delete("/:id", deleteProperty);

export default propertyRoutes;