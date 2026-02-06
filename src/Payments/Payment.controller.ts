// src/Payments/payment.controller.ts
import type { Context } from "hono";
import * as PaymentService from "./Payment.service.js";

// ✅ Get all payments
export const getAllPayments = async (c: Context) => {
  try {
    const payments = await PaymentService.getAllPayments();
    return c.json({
      success: true,
      data: payments,
      count: payments.length
    }, 200);
  } catch (error: any) {
    console.error("Error fetching payments:", error.message);
    return c.json({
      success: false,
      error: "Failed to fetch payments"
    }, 500);
  }
};

// ✅ Get payment by ID
export const getPaymentById = async (c: Context) => {
  const id = Number(c.req.param("id"));
  if (isNaN(id)) {
    return c.json({
      success: false,
      error: "Invalid payment ID"
    }, 400);
  }
  
  try {
    const payment = await PaymentService.getPaymentById(id);
    if (!payment) {
      return c.json({
        success: false,
        error: "Payment not found"
      }, 404);
    }
    return c.json({
      success: true,
      data: payment
    }, 200);
  } catch (error: any) {
    console.error("Error fetching payment:", error.message);
    return c.json({
      success: false,
      error: "Failed to fetch payment"
    }, 500);
  }
};

// ✅ Create payment
export const createPayment = async (c: Context) => {
  try {
    const data = await c.req.json();
    
    // Validate required fields
    if (!data.LeaseID || !data.TenantID || !data.Amount || !data.DueDate) {
      return c.json({
        success: false,
        error: "LeaseID, TenantID, Amount, and DueDate are required"
      }, 400);
    }
    
    const result = await PaymentService.createPayment(data);
    return c.json({
      success: true,
      message: result.message,
      paymentId: result.paymentId
    }, 201);
  } catch (error: any) {
    console.error("Error creating payment:", error.message);
    return c.json({
      success: false,
      error: error.message || "Failed to create payment"
    }, 400);
  }
};

// ✅ Update payment status
export const updatePaymentStatus = async (c: Context) => {
  const id = Number(c.req.param("id"));
  if (isNaN(id)) {
    return c.json({
      success: false,
      error: "Invalid payment ID"
    }, 400);
  }
  
  try {
    const { Status, TransactionID } = await c.req.json();
    
    if (!Status) {
      return c.json({
        success: false,
        error: "Status is required"
      }, 400);
    }
    
    const updated = await PaymentService.updatePaymentStatus(id, Status, TransactionID);
    
    if (!updated) {
      return c.json({
        success: false,
        error: "Payment not found"
      }, 404);
    }
    
    return c.json({
      success: true,
      message: "Payment status updated",
      data: updated
    }, 200);
  } catch (error: any) {
    console.error("Error updating payment status:", error.message);
    return c.json({
      success: false,
      error: "Failed to update payment status"
    }, 500);
  }
};

// ✅ Get payments by lease
export const getPaymentsByLease = async (c: Context) => {
  const leaseId = Number(c.req.param("leaseId"));
  if (isNaN(leaseId)) {
    return c.json({
      success: false,
      error: "Invalid lease ID"
    }, 400);
  }
  
  try {
    const payments = await PaymentService.getPaymentsByLease(leaseId);
    return c.json({
      success: true,
      data: payments,
      count: payments.length
    }, 200);
  } catch (error: any) {
    console.error("Error fetching lease payments:", error.message);
    return c.json({
      success: false,
      error: "Failed to fetch payments"
    }, 500);
  }
};

// ✅ Get payments by tenant
export const getPaymentsByTenant = async (c: Context) => {
  const tenantId = Number(c.req.param("tenantId"));
  if (isNaN(tenantId)) {
    return c.json({
      success: false,
      error: "Invalid tenant ID"
    }, 400);
  }
  
  try {
    const payments = await PaymentService.getPaymentsByTenant(tenantId);
    return c.json({
      success: true,
      data: payments,
      count: payments.length
    }, 200);
  } catch (error: any) {
    console.error("Error fetching tenant payments:", error.message);
    return c.json({
      success: false,
      error: "Failed to fetch payments"
    }, 500);
  }
};

// ✅ Get overdue payments
export const getOverduePayments = async (c: Context) => {
  try {
    const payments = await PaymentService.getOverduePayments();
    return c.json({
      success: true,
      data: payments,
      count: payments.length
    }, 200);
  } catch (error: any) {
    console.error("Error fetching overdue payments:", error.message);
    return c.json({
      success: false,
      error: "Failed to fetch overdue payments"
    }, 500);
  }
};