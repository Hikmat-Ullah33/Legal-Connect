
const { db } = require("../config/db");

// GET ALL LAWYERS
async function getAllLawyers(req, res) {
  try {
    const [lawyers] = await db.query(`
      SELECT
        lp.id AS lawyer_profile_id,
        u.id AS user_id,
        u.full_name,
        u.email,
        u.phone,
        u.city,
        u.account_status,
        lp.license_number,
        lp.experience_years,
        lp.qualification,
        lp.bio,
        lp.consultation_fee,
        lp.verification_status,
        GROUP_CONCAT(DISTINCT s.name SEPARATOR ', ') AS specializations
      FROM lawyer_profiles lp
      INNER JOIN users u ON lp.user_id = u.id
      LEFT JOIN lawyer_specializations ls ON lp.id = ls.lawyer_id
      LEFT JOIN specializations s ON ls.specialization_id = s.id
      GROUP BY
        lp.id, u.id, u.full_name, u.email, u.phone, u.city,
        u.account_status, lp.license_number, lp.experience_years,
        lp.qualification, lp.bio, lp.consultation_fee,
        lp.verification_status
      ORDER BY lp.created_at DESC
    `);

    return res.status(200).json({
      success: true,
      count: lawyers.length,
      lawyers
    });
  } catch (error) {
    console.error("GET LAWYERS ERROR:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch lawyers."
    });
  }
}

// APPROVE OR REJECT LAWYER
async function updateLawyerVerification(req, res) {
  try {
    const lawyerProfileId = Number(req.params.id);
    const { verificationStatus } = req.body;

    if (!Number.isInteger(lawyerProfileId) || lawyerProfileId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid lawyer profile ID."
      });
    }

    if (!["approved", "rejected"].includes(verificationStatus)) {
      return res.status(400).json({
        success: false,
        message: "Status must be approved or rejected."
      });
    }

    const [result] = await db.query(
      `UPDATE lawyer_profiles
       SET verification_status = ?
       WHERE id = ?`,
      [verificationStatus, lawyerProfileId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Lawyer profile not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: `Lawyer ${verificationStatus} successfully.`,
      verificationStatus
    });
  } catch (error) {
    console.error("UPDATE LAWYER VERIFICATION ERROR:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to update lawyer verification."
    });
  }
}

// GET ALL USERS
async function getAllUsers(req, res) {
  try {
    const [users] = await db.query(`
      SELECT
        id,
        full_name,
        email,
        phone,
        city,
        role,
        account_status,
        created_at
      FROM users
      WHERE role IN ('client', 'lawyer')
      ORDER BY created_at DESC
    `);

    return res.status(200).json({
      success: true,
      count: users.length,
      users
    });
  } catch (error) {
    console.error("GET ALL USERS ERROR:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch users."
    });
  }
}

// UPDATE USER ACCOUNT STATUS
async function updateUserStatus(req, res) {
  try {
    const userId = Number(req.params.id);
    const { accountStatus } = req.body;

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID."
      });
    }

    if (!["active", "inactive", "blocked"].includes(accountStatus)) {
      return res.status(400).json({
        success: false,
        message: "Status must be active, inactive, or blocked."
      });
    }

    const [result] = await db.query(
      `UPDATE users
       SET account_status = ?
       WHERE id = ?
       AND role IN ('client', 'lawyer')`,
      [accountStatus, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Client or lawyer not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: `User account ${accountStatus} successfully.`,
      accountStatus
    });
  } catch (error) {
    console.error("UPDATE USER STATUS ERROR:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to update user status."
    });
  }
}

module.exports = {
  getAllLawyers,
  updateLawyerVerification,
  getAllUsers,
  updateUserStatus
};
