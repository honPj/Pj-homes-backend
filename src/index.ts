import "dotenv/config";
import { serve } from '@hono/node-server';
import { type Context, Hono } from 'hono';
import {logger} from 'hono/logger'
import { prometheus } from '@hono/prometheus';
import userRoutes from './user/user.route.js';
import  initDatabaseConnection  from './db/config.js'
import unitRoutes from './units/unit.route.js'
import propertyRoutes from './Property/property.route.js';
import leaseRoutes from "./Lease/Lease.route.js";
import bookingRoutes from "./Booking/Booking.route.js";
import paymentRoutes from "./Payments/Payment.route.js";
import incidentRoutes from "./incident/incident.route.js";
import authRoutes from './auth/auth.routes.js';


import {cors} from 'hono/cors'

const app = new Hono();

app.use('*', cors({
  origin: 'http://localhost:5173', 
  allowHeaders: ['Content-Type', 'Authorization'],
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  exposeHeaders: ['Content-Length'],
  maxAge: 600,
  credentials: true,
}))

//prometheus middleware
const {printMetrics, registerMetrics} =  prometheus()

app.use('*', registerMetrics); //prometheus to monitor metrics
app.get('/metrics', printMetrics); //endpoint to expose metrics

// Apply logger middleware
app.use('*', logger()); //logs request and response to the console

// Root endpoint
app.get('/', (c) => {
  return c.json({
    message: 'Hono.js API Server',
    documentation: 'Visit /api for available endpoints',
    status: 'running'
  });
});

// API routes
app.get('/api', (c:Context) => {
  return c.json({
    message: 'Welcome to peter and sons car renting site',
    
  },200);
});


// 404 handler
app.notFound((c: Context) => {
  return c.json({
    success: false,
    message: 'Route not found',
    path: c.req.path
  }, 404);
});

// Mount API routes

app.route("/api/User", userRoutes);
app.route('/api/auth', authRoutes);
app.route("/api/units", unitRoutes);
app.route("/api/Property", propertyRoutes);
app.route("/api/Lease", leaseRoutes);
app.route("/api/Booking", bookingRoutes);
app.route("/api/Payments", paymentRoutes);
app.route("/api/incident", incidentRoutes);


const port = Number(process.env.PORT) || 3001;


// Establish DB connection and then start the server
initDatabaseConnection()
  .then(() => {
    // Start the server only after DB connection is established
    serve({
      fetch: app.fetch,
      port
    }, (info) => {
      console.log(`🚀 Server is running on http://localhost:${info.port}`);
    })
  }).catch((error) => {
    console.error('Failed to initialize database connection:', error);
  });

  