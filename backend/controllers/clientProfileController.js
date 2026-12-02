
const { db } = require("../config/db");

// ======================================
// UPDATE CLIENT PROFILE
// ======================================
async function updateClientProfile(req, res) {
  try {
    const userId = req.user.id;

    const { fullName, phone, city } = req.body || {};

    // Validate full name
    if (!fullName || typeof fullName !== "string") {
      return res.status(400).json({
        success: false,
        message: "Full name is required."
      });
    }

    const cleanName = fullName.trim();

    if (cleanName.length < 2 || cleanName.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Full name must be between 2 and 100 characters."
      });
    }

    // Validate phone
    const cleanPhone =
      phone === null || phone === undefined ? "" : String(phone).trim();

    if (cleanPhone.length < 7 || cleanPhone.length > 20) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid phone number."
      });
    }

    // Validate city
    const cleanCity =
      city === null || city === undefined ? "" : String(city).trim();

    if (cleanCity.length > 100) {
      return res.status(400).json({
        success: false,
        message: "City cannot exceed 100 characters."
      });
    }

    // Check whether another user already uses this phone
    const [existingUsers] = await db.execute(
      `SELECT id FROM users
       WHERE phone = ? AND id <> ?`,
      [cleanPhone, userId]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({
        success: false,
        message: "This phone number is already registered."
      });
    }

    // Update only allowed profile fields
    await db.execute(
      `UPDATE users
       SET full_name = ?, phone = ?, city = ?
       WHERE id = ? AND role = 'client'`,
      [
        cleanName,
        cleanPhone,
        cleanCity || null,
        userId
      ]
    );

    // Fetch updated profile
    const [updatedUsers] = await db.execute(
      `SELECT
        id,
        full_name,
        email,
        phone,
        city,
        role,
        account_status,
        created_at
       FROM users
       WHERE id = ? AND role = 'client'`,
      [userId]
    );

    if (updatedUsers.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Client profile not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: updatedUsers[0]
    });

  } catch (error) {
    console.error("CLIENT PROFILE UPDATE ERROR:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "This phone number is already registered."
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update profile. Please try again."
    });
  }
}

module.exports = {
  updateClientProfile
};
