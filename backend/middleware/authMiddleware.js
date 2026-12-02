
const jwt = require("jsonwebtoken");
const { db } = require("../config/db");

// ======================================
// VERIFY JWT TOKEN
// ======================================
async function authenticateToken(req, res, next) {
  try {
    // Check JWT secret configuration
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret || jwtSecret.length < 32) {
      console.error("JWT_SECRET is missing or too weak.");

      return res.status(500).json({
        success: false,
        message: "Authentication service is not configured correctly."
      });
    }

    // Read authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access denied. Token is required."
      });
    }

    const token = authHeader.substring(7).trim();

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Invalid authorization token."
      });
    }

    // Verify JWT using HS256 only
    const decoded = jwt.verify(token, jwtSecret, {
      algorithms: ["HS256"]
    });

    // Validate user ID inside token
    if (!decoded || !Number.isInteger(decoded.id) || decoded.id <= 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid token information."
      });
    }

    // Get latest user information from database
    const [users] = await db.execute(
      `SELECT id, full_name, email, phone, city, role, account_status
       FROM users
       WHERE id = ?`,
      [decoded.id]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: "User account not found."
      });
    }

    const user = users[0];

    // Check current account status
    if (user.account_status !== "active") {
      return res.status(403).json({
        success: false,
        message: "Your account is not active."
      });
    }

    // Attach current user information to request
    req.user = {
      id: user.id,
      fullName: user.full_name,
      full_name: user.full_name,
      email: user.email,
      phone: user.phone,
      city: user.city,
      role: user.role,
      account_status: user.account_status
    };

    next();

  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Token has expired. Please login again."
      });
    }

    if (
      error.name === "JsonWebTokenError" ||
      error.name === "NotBeforeError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid or unauthorized token."
      });
    }

    console.error("AUTHENTICATION ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Authentication failed."
    });
  }
}

// ======================================
// CHECK USER ROLE
// ======================================
function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Please login first."
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource."
      });
    }

    next();
  };
}

module.exports = {
  authenticateToken,
  authorizeRoles
};
