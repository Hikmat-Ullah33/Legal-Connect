
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { db } = require("../config/db");

// ======================================
// INPUT VALIDATION HELPERS
// ======================================
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function cleanString(value) {
  return typeof value === "string" ? value.trim() : "";
}

// ======================================
// REGISTER USER
// ======================================
async function registerUser(req, res) {
  let connection;

  try {
    const {
      fullName,
      email,
      phone,
      city,
      role,
      password,
      confirmPassword,
      specialization,
      experience,
      licenseNumber
    } = req.body || {};

    // Normalize input
    const cleanFullName = cleanString(fullName);
    const cleanEmail = cleanString(email).toLowerCase();
    const cleanPhone = cleanString(phone);
    const cleanCity = cleanString(city);
    const cleanSpecialization = cleanString(specialization);
    const cleanLicenseNumber = cleanString(licenseNumber);

    // Required fields
    if (
      !cleanFullName ||
      !cleanEmail ||
      !cleanPhone ||
      typeof password !== "string" ||
      typeof confirmPassword !== "string" ||
      !password ||
      !confirmPassword
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields."
      });
    }

    // Length validation
    if (cleanFullName.length > 100 || cleanEmail.length > 254) {
      return res.status(400).json({
        success: false,
        message: "Name or email is too long."
      });
    }

    if (cleanPhone.length > 20 || cleanCity.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Phone number or city is too long."
      });
    }

    // Role validation
    if (!["client", "lawyer"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Role must be client or lawyer."
      });
    }

    // Email validation
    if (!isValidEmail(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address."
      });
    }

    // Password validation
    if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
      return res.status(400).json({
        success: false,
        message: "Password must contain 8 to 72 bytes."
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match."
      });
    }

    // Lawyer-specific validation
    if (role === "lawyer") {
      if (
        !cleanSpecialization ||
        !cleanLicenseNumber ||
        experience === undefined ||
        experience === null ||
        experience === ""
      ) {
        return res.status(400).json({
          success: false,
          message: "Lawyer specialization, license number and experience are required."
        });
      }

      const experienceNumber = Number(experience);

      if (
        !Number.isInteger(experienceNumber) ||
        experienceNumber < 0 ||
        experienceNumber > 80
      ) {
        return res.status(400).json({
          success: false,
          message: "Experience must be a valid number between 0 and 80."
        });
      }

      if (cleanLicenseNumber.length > 100) {
        return res.status(400).json({
          success: false,
          message: "License number is too long."
        });
      }
    }

    // Check duplicate email or phone
    const [existingUsers] = await db.execute(
      "SELECT id FROM users WHERE email = ? OR phone = ?",
      [cleanEmail, cleanPhone]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Email or phone number already registered."
      });
    }

    let specializationId = null;

    if (role === "lawyer") {
      const [specializations] = await db.execute(
        "SELECT id FROM specializations WHERE name = ?",
        [cleanSpecialization]
      );

      if (specializations.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid specialization."
        });
      }

      specializationId = specializations[0].id;

      const [existingLicense] = await db.execute(
        "SELECT id FROM lawyer_profiles WHERE license_number = ?",
        [cleanLicenseNumber]
      );

      if (existingLicense.length > 0) {
        return res.status(409).json({
          success: false,
          message: "License number already registered."
        });
      }
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Database transaction
    connection = await db.getConnection();
    await connection.beginTransaction();

    const [userResult] = await connection.execute(
      `INSERT INTO users
       (full_name, email, phone, password_hash, city, role)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        cleanFullName,
        cleanEmail,
        cleanPhone,
        passwordHash,
        cleanCity || null,
        role
      ]
    );

    const userId = userResult.insertId;

    // Create lawyer profile
    if (role === "lawyer") {
      const [profileResult] = await connection.execute(
        `INSERT INTO lawyer_profiles
         (user_id, license_number, experience_years, consultation_fee, verification_status)
         VALUES (?, ?, ?, ?, ?)`,
        [
          userId,
          cleanLicenseNumber,
          Number(experience),
          0,
          "pending"
        ]
      );

      await connection.execute(
        `INSERT INTO lawyer_specializations
         (lawyer_id, specialization_id)
         VALUES (?, ?)`,
        [profileResult.insertId, specializationId]
      );
    }

    await connection.commit();

    return res.status(201).json({
      success: true,
      message: `${role} registered successfully.`,
      user: {
        id: userId,
        fullName: cleanFullName,
        email: cleanEmail,
        role
      }
    });

  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error("REGISTRATION ERROR:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "Email, phone or license number already exists."
      });
    }

    return res.status(500).json({
      success: false,
      message: "Registration failed. Please try again."
    });

  } finally {
    if (connection) {
      connection.release();
    }
  }
}

// ======================================
// LOGIN USER
// ======================================
async function loginUser(req, res) {
  try {
    const { email, password } = req.body || {};

    const cleanEmail = cleanString(email).toLowerCase();

    if (
      !cleanEmail ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required."
      });
    }

    if (!isValidEmail(cleanEmail) || cleanEmail.length > 254) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address."
      });
    }

    if (Buffer.byteLength(password, "utf8") > 72) {
      return res.status(400).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    // Check JWT configuration
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret || jwtSecret.length < 32) {
      console.error("JWT_SECRET is missing or too weak.");

      return res.status(500).json({
        success: false,
        message: "Server authentication configuration error."
      });
    }

    // Find user
    const [users] = await db.execute(
      `SELECT id, full_name, email, password_hash, role, account_status
       FROM users
       WHERE email = ?`,
      [cleanEmail]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    const user = users[0];

    // Verify password
    const passwordMatch = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    // Check account status
    if (user.account_status !== "active") {
      return res.status(403).json({
        success: false,
        message: "Your account is not active. Please contact admin."
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role
      },
      jwtSecret,
      {
        algorithm: "HS256",
        expiresIn: "1d",
        issuer: "legal-connect",
        audience: "legal-connect-users"
      }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error("LOGIN ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Login failed. Please try again."
    });
  }
}

module.exports = {
  registerUser,
  loginUser
};
