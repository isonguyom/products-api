const express = require("express");
const swaggerUi = require("swagger-ui-express");
const YAML = require("yaml");
const fs = require("node:fs");
const path = require("node:path");
const helmet = require("helmet");
const cors = require("cors");
const logger = require("./utils/logger");
const pinoHttp = require("pino-http");
const { randomUUID } = require("node:crypto");

const productRoutes = require("./routes/productRoutes");
const mongoProductRoutes = require("./routes/mongoProductRoutes");
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const customerRoutes = require("./routes/customerRoutes");
const orderRoutes = require("./routes/orderRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const healthRoutes = require("./routes/healthRoutes");
const externalProductRoutes = require("./routes/externalProductRoutes");
const webhookRoutes = require("./routes/webhookRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

const AppError = require("./utils/AppError");
const multerErrorHandler = require("./middleware/multerErrorHandler");
const { metricsMiddleware, metricsHandler } = require("./monitoring/metrics");

const app = express();

const openapiDocument = YAML.parse(
  fs.readFileSync(path.join(__dirname, "docs/api/openapi.yaml"), "utf8"),
);

app.use(
  pinoHttp({
    logger,

    genReqId: () => randomUUID(),

    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url,
          remoteAddress: req.remoteAddress,
        };
      },

      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);

app.use((req, res, next) => {
  res.setHeader("X-Request-Id", req.id);
  next();
});
app.use(metricsMiddleware);
app.get("/api/metrics", metricsHandler);

app.use(helmet());
const frontendOrigin = process.env.FRONTEND_URL || "http://localhost:5173";

app.use(
  cors({
    origin: frontendOrigin,
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use(
  express.json({
    verify: (req, res, buf) => {
      req.rawBody = buf;
    },
  }),
);

// Swagger documentation
app.use(
  "/api/docs",
  helmet.contentSecurityPolicy({
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
      fontSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'"],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
    },
  }),
  swaggerUi.serve,
  swaggerUi.setup(openapiDocument, {
    explorer: true,
  }),
);

// Health check endpoint
app.use("/api/health", healthRoutes);

// PostgreSQL / Sequelize endpoints
app.use("/api/products", productRoutes);

// MongoDB / Mongoose endpoints
app.use("/api/mongo/products", mongoProductRoutes);

// Authentication endpoints
app.use("/api/auth", authRoutes);

// Admin endpoints
app.use("/api/admin", adminRoutes);

// Customer endpoints
app.use("/api/customers", customerRoutes);

// Order endpoints
app.use("/api/orders", orderRoutes);

// File upload endpoint
app.use("/api/uploads", uploadRoutes);

// External products endpoint
app.use("/api/external-products", externalProductRoutes);

// Webhook endpoints
app.use("/api/webhooks", webhookRoutes);

// Notification endpoints
app.use("/api/notifications", notificationRoutes);

// Multer-specific error handling
app.use(multerErrorHandler);

// 404 handler
app.use((req, res, next) => {
  next(new AppError("Route not found", 404));
});

// Global error handler
app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const errorContext = {
    requestId: req.id,
    method: req.method,
    path: req.path,
  };

  // Operational errors are expected application errors.
  if (err.isOperational) {
    // Log operational server errors, but avoid noisy expected 4xx errors.
    if (err.statusCode >= 500) {
      req.log.error({ ...errorContext, err }, "Operational server error");
    }

    return res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
      details: err.details,
    });
  }

  // Unexpected errors should be logged but not exposed.
  req.log.error({ ...errorContext, err }, "Unexpected application error");

  return res.status(500).json({
    status: "error",
    message: "An unexpected error occurred",
  });
});

module.exports = app;
