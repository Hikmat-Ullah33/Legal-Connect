
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
require("dotenv").config();

const database = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const protectedRoutes = require("./routes/protectedRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

const app = express();

// ======================================
// SECURITY HEADERS
// ======================================
app.use(helmet());

// ======================================
// CORS CONFIGURATION
// ======================================
const allowedOrigins = [
  "http://localhost:5173"
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header, such as local API tools.
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Origin not allowed by CORS."));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);

// ======================================
// REQUEST BODY LIMIT
// ======================================
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({
  extended: true,
  limit: "10kb"
}));

// ======================================
// REQUEST LOGGING
// ======================================
app.use((req, res, next) => {
  console.log("\n========== INCOMING REQUEST ==========");
  console.log("Method:", req.method);
  console.log("URL:", req.originalUrl);
  console.log("======================================\n");

  next();
});

// ======================================
// API WELCOME ROUTE
// ======================================
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to Legal Connect API"
  });
});

// ======================================
// API ROUTES
// ======================================
app.use("/api/auth", authRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api", protectedRoutes);

// ======================================
// ERROR HANDLER
// ======================================
app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON format."
    });
  }

  if (error.type === "entity.too.large") {
    return res.status(413).json({
      success: false,
      message: "Request body is too large."
    });
  }

  if (error.message === "Origin not allowed by CORS.") {
    return res.status(403).json({
      success: false,
      message: "This origin is not allowed."
    });
  }

  console.error("Server Error:", error);

  return res.status(500).json({
    success: false,
    message: "Internal Server Error"
  });
});

// ======================================
// START SERVER
// ======================================
const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await database.connectDB();

    app.listen(PORT, () => {
      console.log("=================================");
      console.log("Legal Connect Backend Started!");
      console.log(`Server: http://localhost:${PORT}`);
      console.log("Security: Helmet Enabled");
      console.log("=================================");
    });

  } catch (error) {
    console.error("Server Startup Error:", error.message);
    process.exit(1);
  }
}

startServer();
