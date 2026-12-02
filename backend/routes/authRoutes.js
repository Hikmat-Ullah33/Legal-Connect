
const express = require("express");
const rateLimit = require("express-rate-limit");

const router = express.Router();

const {
  registerUser,
  loginUser
} = require("../controllers/authController");

// ======================================
// LOGIN RATE LIMITER
// Maximum 5 attempts in 15 minutes
// ======================================
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 50,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Please try again after 15 minutes."
  }
});

// ======================================
// REGISTRATION RATE LIMITER
// Maximum 10 attempts in 1 hour
// ======================================
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many registration attempts. Please try again after one hour."
  }
});

// Registration API
router.post("/register", registerLimiter, registerUser);

// Login API
router.post("/login", loginLimiter, loginUser);

module.exports = router;
