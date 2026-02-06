// src/Payments/payment.routes.ts
import { Hono } from "hono";
import {
  getAllPayments,
  getPaymentById,
  createPayment,
  updatePaymentStatus,
  getPaymentsByLease,
  getPaymentsByTenant,
  getOverduePayments
} from "./Payment.controller.js";

const paymentRoutes = new Hono();

paymentRoutes.get("/", getAllPayments);
paymentRoutes.get("/overdue", getOverduePayments);
paymentRoutes.get("/lease/:leaseId", getPaymentsByLease);
paymentRoutes.get("/tenant/:tenantId", getPaymentsByTenant);
paymentRoutes.get("/:id", getPaymentById);
paymentRoutes.post("/", createPayment);
paymentRoutes.put("/:id/status", updatePaymentStatus);

export default paymentRoutes;