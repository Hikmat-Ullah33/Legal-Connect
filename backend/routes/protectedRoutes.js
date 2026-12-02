
const express = require("express");
const router = express.Router();

const {
  authenticateToken,
  authorizeRoles
} = require("../middleware/authMiddleware");

// ADMIN CONTROLLER
const {
  getAllLawyers,
  updateLawyerVerification,
  getAllUsers,
  updateUserStatus
} = require("../controllers/adminController");

// LAWYER CONTROLLER
const {
  getApprovedLawyers,
  getApprovedLawyerById,
  getSpecializations,
  getLawyerProfile,
  updateLawyerProfile
} = require("../controllers/lawyerController");

// APPOINTMENT CONTROLLER
const {
  createAppointment,
  getClientAppointments,
  cancelClientAppointment,
  getLawyerAppointments,
  updateAppointmentStatus
} = require("../controllers/appointmentController");

// CLIENT PROFILE CONTROLLER
const {
  updateClientProfile
} = require("../controllers/clientProfileController");

// CURRENT USER PROFILE
router.get(
  "/profile",
  authenticateToken,
  (req, res) => {
    res.status(200).json({
      success: true,
      user: req.user
    });
  }
);

// CLIENT: UPDATE OWN PROFILE
router.put(
  "/client/profile",
  authenticateToken,
  authorizeRoles("client"),
  updateClientProfile
);

// CLIENT DASHBOARD
router.get(
  "/client/dashboard",
  authenticateToken,
  authorizeRoles("client"),
  (req, res) => {
    res.json({
      success: true,
      message: "Welcome to Client Dashboard."
    });
  }
);

// LAWYER DASHBOARD
router.get(
  "/lawyer/dashboard",
  authenticateToken,
  authorizeRoles("lawyer"),
  (req, res) => {
    res.json({
      success: true,
      message: "Welcome to Lawyer Dashboard."
    });
  }
);

// ADMIN DASHBOARD
router.get(
  "/admin/dashboard",
  authenticateToken,
  authorizeRoles("admin"),
  (req, res) => {
    res.json({
      success: true,
      message: "Welcome to Admin Dashboard."
    });
  }
);

// ADMIN: GET ALL LAWYERS
router.get(
  "/admin/lawyers",
  authenticateToken,
  authorizeRoles("admin"),
  getAllLawyers
);

// ADMIN: APPROVE OR REJECT LAWYER
router.patch(
  "/admin/lawyers/:id/verification",
  authenticateToken,
  authorizeRoles("admin"),
  updateLawyerVerification
);

// ADMIN: GET ALL USERS
router.get(
  "/admin/users",
  authenticateToken,
  authorizeRoles("admin"),
  getAllUsers
);

// ADMIN: UPDATE USER ACCOUNT STATUS
router.patch(
  "/admin/users/:id/status",
  authenticateToken,
  authorizeRoles("admin"),
  updateUserStatus
);

// PUBLIC: GET SPECIALIZATIONS
router.get(
  "/specializations",
  getSpecializations
);

// LAWYER: GET OWN PROFILE
router.get(
  "/lawyer/profile",
  authenticateToken,
  authorizeRoles("lawyer"),
  getLawyerProfile
);

// LAWYER: UPDATE OWN PROFILE
router.put(
  "/lawyer/profile",
  authenticateToken,
  authorizeRoles("lawyer"),
  updateLawyerProfile
);

// PUBLIC: GET ALL APPROVED LAWYERS
router.get(
  "/lawyers",
  getApprovedLawyers
);

// PUBLIC: GET ONE APPROVED LAWYER
router.get(
  "/lawyers/:id",
  getApprovedLawyerById
);

// CLIENT: CREATE APPOINTMENT
router.post(
  "/appointments",
  authenticateToken,
  authorizeRoles("client"),
  createAppointment
);

// CLIENT: GET MY APPOINTMENTS
router.get(
  "/client/appointments",
  authenticateToken,
  authorizeRoles("client"),
  getClientAppointments
);

// CLIENT: CANCEL APPOINTMENT
router.patch(
  "/client/appointments/:id/cancel",
  authenticateToken,
  authorizeRoles("client"),
  cancelClientAppointment
);

// LAWYER: GET INCOMING APPOINTMENTS
router.get(
  "/lawyer/appointments",
  authenticateToken,
  authorizeRoles("lawyer"),
  getLawyerAppointments
);

// LAWYER: UPDATE APPOINTMENT STATUS
router.patch(
  "/lawyer/appointments/:id/status",
  authenticateToken,
  authorizeRoles("lawyer"),
  updateAppointmentStatus
);

module.exports = router;
