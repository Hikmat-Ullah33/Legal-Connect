
const { db } = require("../config/db");

// GET ALL APPROVED LAWYERS (PUBLIC)
async function getApprovedLawyers(req, res) {
  try {
    const [lawyers] = await db.query(`
      SELECT
        lp.id AS lawyer_profile_id,
        u.id AS user_id,
        u.full_name,
        u.email,
        u.phone,
        u.city,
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
      WHERE lp.verification_status = 'approved'
        AND u.account_status = 'active'
      GROUP BY
        lp.id, u.id, u.full_name, u.email, u.phone, u.city,
        lp.license_number, lp.experience_years, lp.qualification,
        lp.bio, lp.consultation_fee, lp.verification_status
      ORDER BY lp.created_at DESC
    `);

    return res.status(200).json({
      success: true,
      count: lawyers.length,
      lawyers
    });
  } catch (error) {
    console.error("GET APPROVED LAWYERS ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch approved lawyers."
    });
  }
}

// GET ONE APPROVED LAWYER BY PROFILE ID (PUBLIC)
async function getApprovedLawyerById(req, res) {
  try {
    const lawyerId = Number(req.params.id);

    if (!Number.isInteger(lawyerId) || lawyerId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid lawyer ID."
      });
    }

    const [lawyers] = await db.query(`
      SELECT
        lp.id AS lawyer_profile_id,
        u.id AS user_id,
        u.full_name,
        u.email,
        u.phone,
        u.city,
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
      WHERE lp.id = ?
        AND lp.verification_status = 'approved'
        AND u.account_status = 'active'
      GROUP BY
        lp.id, u.id, u.full_name, u.email, u.phone, u.city,
        lp.license_number, lp.experience_years, lp.qualification,
        lp.bio, lp.consultation_fee, lp.verification_status
      LIMIT 1
    `, [lawyerId]);

    if (lawyers.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Lawyer not found or not approved."
      });
    }

    return res.status(200).json({
      success: true,
      lawyer: lawyers[0]
    });
  } catch (error) {
    console.error("GET LAWYER PROFILE ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch lawyer profile."
    });
  }
}

// GET ALL SPECIALIZATIONS
async function getSpecializations(req, res) {
  try {
    const [specializations] = await db.query(`
      SELECT id, name
      FROM specializations
      ORDER BY name ASC
    `);

    return res.status(200).json({
      success: true,
      specializations
    });
  } catch (error) {
    console.error("GET SPECIALIZATIONS ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch specializations."
    });
  }
}

// GET LOGGED-IN LAWYER'S OWN PROFILE
async function getLawyerProfile(req, res) {
  try {
    const userId = req.user.id;

    const [profiles] = await db.query(`
      SELECT
        lp.id AS lawyer_profile_id,
        lp.user_id,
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
        lp.verification_status
      FROM lawyer_profiles lp
      INNER JOIN users u ON lp.user_id = u.id
      WHERE lp.user_id = ?
      LIMIT 1
    `, [userId]);

    if (profiles.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Lawyer profile not found."
      });
    }

    const profile = profiles[0];

    const [specializations] = await db.query(`
      SELECT s.id, s.name
      FROM lawyer_specializations ls
      INNER JOIN specializations s
        ON ls.specialization_id = s.id
      WHERE ls.lawyer_id = ?
      ORDER BY s.name ASC
    `, [profile.lawyer_profile_id]);

    return res.status(200).json({
      success: true,
      profile: {
        ...profile,
        specialization_ids: specializations.map(item => item.id),
        specializations
      }
    });
  } catch (error) {
    console.error("GET MY LAWYER PROFILE ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch your lawyer profile."
    });
  }
}

// UPDATE LOGGED-IN LAWYER'S OWN PROFILE
async function updateLawyerProfile(req, res) {
  let connection;

  try {
    const userId = req.user.id;

    const {
      experienceYears,
      qualification,
      bio,
      consultationFee,
      specializationIds
    } = req.body;

    const experience = Number(experienceYears);
    const fee = Number(consultationFee);

    if (
      !Number.isInteger(experience) ||
      experience < 0 ||
      experience > 80
    ) {
      return res.status(400).json({
        success: false,
        message: "Experience must be a whole number between 0 and 80."
      });
    }

    if (
      typeof qualification !== "string" ||
      qualification.trim().length > 255
    ) {
      return res.status(400).json({
        success: false,
        message: "Qualification is required and must be under 255 characters."
      });
    }

    if (
      typeof bio !== "string" ||
      bio.trim().length > 5000
    ) {
      return res.status(400).json({
        success: false,
        message: "Bio is required and must be under 5000 characters."
      });
    }

    if (
      consultationFee === "" ||
      !Number.isFinite(fee) ||
      fee < 0 ||
      fee > 99999999.99
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid consultation fee."
      });
    }

    if (
      !Array.isArray(specializationIds) ||
      specializationIds.some(
        id => !Number.isInteger(Number(id)) || Number(id) <= 0
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Please select valid specializations."
      });
    }

    const selectedIds = [...new Set(specializationIds.map(Number))];

    connection = await db.getConnection();
    await connection.beginTransaction();

    const [profiles] = await connection.query(
      `SELECT id FROM lawyer_profiles WHERE user_id = ? LIMIT 1`,
      [userId]
    );

    if (profiles.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: "Lawyer profile not found."
      });
    }

    const lawyerProfileId = profiles[0].id;

    if (selectedIds.length > 0) {
      const placeholders = selectedIds.map(() => "?").join(",");

      const [validSpecializations] = await connection.query(
        `SELECT id FROM specializations WHERE id IN (${placeholders})`,
        selectedIds
      );

      if (validSpecializations.length !== selectedIds.length) {
        await connection.rollback();
        return res.status(400).json({
          success: false,
          message: "One or more selected specializations are invalid."
        });
      }
    }

    await connection.query(`
      UPDATE lawyer_profiles
      SET
        experience_years = ?,
        qualification = ?,
        bio = ?,
        consultation_fee = ?
      WHERE user_id = ?
    `, [
      experience,
      qualification.trim(),
      bio.trim(),
      fee,
      userId
    ]);

    await connection.query(
      `DELETE FROM lawyer_specializations WHERE lawyer_id = ?`,
      [lawyerProfileId]
    );

    for (const specializationId of selectedIds) {
      await connection.query(`
        INSERT INTO lawyer_specializations
          (lawyer_id, specialization_id)
        VALUES (?, ?)
      `, [lawyerProfileId, specializationId]);
    }

    await connection.commit();

    return res.status(200).json({
      success: true,
      message: "Your lawyer profile has been updated successfully."
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error("UPDATE LAWYER PROFILE ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update your lawyer profile."
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

module.exports = {
  getApprovedLawyers,
  getApprovedLawyerById,
  getSpecializations,
  getLawyerProfile,
  updateLawyerProfile
};
