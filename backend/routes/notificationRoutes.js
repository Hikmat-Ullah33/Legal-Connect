
const express = require("express");
const router = express.Router();

const {
  getNotifications,
  markNotificationAsRead
} = require("../controllers/notificationController");

const { authenticateToken } = require("../middleware/authMiddleware");

// Get logged-in user's notifications
router.get("/", authenticateToken, getNotifications);

// Mark notification as read
router.patch("/:id/read", authenticateToken, markNotificationAsRead);

module.exports = router;
