// src/Units/unit.routes.ts
import { Hono } from "hono";
import* as Unitcontroller from "./unit.controller.js";

const unitRoutes = new Hono();

unitRoutes.get("/", Unitcontroller.getAllUnits);
unitRoutes.get("/available", Unitcontroller.getAvailableUnits);
unitRoutes.get("/search", Unitcontroller.searchUnits);
unitRoutes.get("/property/:propertyId", Unitcontroller.getUnitsByProperty);
unitRoutes.get("/:id", Unitcontroller.getUnitById);
unitRoutes.post("/", Unitcontroller.createUnit);
unitRoutes.put("/:id", Unitcontroller.updateUnit);
unitRoutes.delete("/:id", Unitcontroller.deleteUnit);

export default unitRoutes;