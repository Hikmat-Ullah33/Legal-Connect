
const { db } = require("../config/db");

// CLIENT: CREATE APPOINTMENT
async function createAppointment(req, res) {
  try {
    const clientId = req.user.id;

    const {
      lawyerId,
      appointmentDate,
      appointmentTime,
      caseDescription
    } = req.body;

    if (!lawyerId || !appointmentDate || !appointmentTime || !caseDescription) {
      return res.status(400).json({
        success: false,
        message: "All appointment fields are required."
      });
    }

    const profileId = Number(lawyerId);

    if (!Number.isInteger(profileId) || profileId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid lawyer ID."
      });
    }

    if (
      typeof caseDescription !== "string" ||
      caseDescription.trim().length < 10
    ) {
      return res.status(400).json({
        success: false,
        message: "Case description must contain at least 10 characters."
      });
    }

    const [lawyers] = await db.query(
      `SELECT lp.id, lp.user_id
       FROM lawyer_profiles lp
       INNER JOIN users u ON lp.user_id = u.id
       WHERE lp.id = ?
         AND lp.verification_status = 'approved'
         AND u.account_status = 'active'
       LIMIT 1`,
      [profileId]
    );

    if (lawyers.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Approved lawyer not found."
      });
    }

    const lawyerUserId = lawyers[0].user_id;

    const [existingAppointments] = await db.query(
      `SELECT id
       FROM appointments
       WHERE lawyer_id = ?
         AND appointment_date = ?
         AND appointment_time = ?
         AND status IN ('pending', 'approved')
       LIMIT 1`,
      [profileId, appointmentDate, appointmentTime]
    );

    if (existingAppointments.length > 0) {
      return res.status(409).json({
        success: false,
        message: "This appointment time is already booked. Please select another time."
      });
    }

    const [result] = await db.query(
      `INSERT INTO appointments
       (client_id, lawyer_id, appointment_date, appointment_time, case_description)
       VALUES (?, ?, ?, ?, ?)`,
      [clientId, profileId, appointmentDate, appointmentTime, caseDescription.trim()]
    );

    const appointmentId = result.insertId;

    await db.query(
      `INSERT INTO notifications
       (user_id, title, message, type, related_appointment_id)
       VALUES (?, ?, ?, ?, ?)`,
      [
        lawyerUserId,
        "New Appointment Request",
        "A client has booked a new appointment with you. Please review the appointment.",
        "appointment",
        appointmentId
      ]
    );

    return res.status(201).json({
      success: true,
      message: "Appointment request submitted successfully.",
      appointmentId,
      status: "pending"
    });

  } catch (error) {
    console.error("CREATE APPOINTMENT ERROR:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to create appointment."
    });
  }
}

// CLIENT: GET MY APPOINTMENTS
async function getClientAppointments(req, res) {
  try {
    const clientId = req.user.id;

    const [appointments] = await db.query(
      `SELECT
         a.id,
         a.appointment_date,
         a.appointment_time,
         a.case_description,
         a.status,
         a.created_at,
         u.full_name AS lawyer_name,
         u.city AS lawyer_city,
         lp.consultation_fee
       FROM appointments a
       INNER JOIN lawyer_profiles lp ON a.lawyer_id = lp.id
       INNER JOIN users u ON lp.user_id = u.id
       WHERE a.client_id = ?
       ORDER BY a.created_at DESC`,
      [clientId]
    );

    return res.status(200).json({
      success: true,
      count: appointments.length,
      appointments
    });

  } catch (error) {
    console.error("CLIENT APPOINTMENTS ERROR:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your appointments."
    });
  }
}

// CLIENT: CANCEL MY APPOINTMENT
async function cancelClientAppointment(req, res) {
  try {
    const clientId = req.user.id;
    const appointmentId = Number(req.params.id);

    if (!Number.isInteger(appointmentId) || appointmentId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID."
      });
    }

    // Find the appointment and its lawyer before cancellation
    const [appointments] = await db.query(
      `SELECT a.id, lp.user_id AS lawyer_user_id
       FROM appointments a
       INNER JOIN lawyer_profiles lp ON a.lawyer_id = lp.id
       WHERE a.id = ?
         AND a.client_id = ?
         AND a.status IN ('pending', 'approved')
       LIMIT 1`,
      [appointmentId, clientId]
    );

    if (appointments.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found or cannot be cancelled."
      });
    }

    const lawyerUserId = appointments[0].lawyer_user_id;

    const [result] = await db.query(
      `UPDATE appointments
       SET status = 'cancelled'
       WHERE id = ?
         AND client_id = ?
         AND status IN ('pending', 'approved')`,
      [appointmentId, clientId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Appointment could not be cancelled."
      });
    }

    // Notify lawyer about cancellation
    await db.query(
      `INSERT INTO notifications
       (user_id, title, message, type, related_appointment_id)
       VALUES (?, ?, ?, ?, ?)`,
      [
        lawyerUserId,
        "Appointment Cancelled",
        `The client has cancelled Appointment #${appointmentId}.`,
        "appointment",
        appointmentId
      ]
    );

    return res.status(200).json({
      success: true,
      message: "Appointment cancelled successfully.",
      status: "cancelled"
    });

  } catch (error) {
    console.error("CANCEL APPOINTMENT ERROR:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to cancel appointment."
    });
  }
}

// LAWYER: GET INCOMING APPOINTMENTS
async function getLawyerAppointments(req, res) {
  try {
    const userId = req.user.id;

    const [appointments] = await db.query(
      `SELECT
         a.id,
         a.appointment_date,
         a.appointment_time,
         a.case_description,
         a.status,
         a.created_at,
         c.full_name AS client_name,
         c.email AS client_email,
         c.phone AS client_phone
       FROM appointments a
       INNER JOIN lawyer_profiles lp ON a.lawyer_id = lp.id
       INNER JOIN users c ON a.client_id = c.id
       WHERE lp.user_id = ?
       ORDER BY a.created_at DESC`,
      [userId]
    );

    return res.status(200).json({
      success: true,
      count: appointments.length,
      appointments
    });

  } catch (error) {
    console.error("LAWYER APPOINTMENTS ERROR:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch appointments."
    });
  }
}

// LAWYER: UPDATE APPOINTMENT STATUS
async function updateAppointmentStatus(req, res) {
  try {
    const userId = req.user.id;
    const appointmentId = Number(req.params.id);
    const { status } = req.body;

    const allowedStatuses = ["approved", "rejected", "completed"];

    if (!Number.isInteger(appointmentId) || appointmentId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID."
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be approved, rejected, or completed."
      });
    }

    // Find the appointment and verify that it belongs to this lawyer
    const [appointments] = await db.query(
      `SELECT a.id, a.client_id, a.status
       FROM appointments a
       INNER JOIN lawyer_profiles lp ON a.lawyer_id = lp.id
       WHERE a.id = ?
         AND lp.user_id = ?
         AND a.status IN ('pending', 'approved')
       LIMIT 1`,
      [appointmentId, userId]
    );

    if (appointments.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found or cannot be updated."
      });
    }

    const clientId = appointments[0].client_id;

    const [result] = await db.query(
      `UPDATE appointments a
       INNER JOIN lawyer_profiles lp ON a.lawyer_id = lp.id
       SET a.status = ?
       WHERE a.id = ?
         AND lp.user_id = ?
         AND a.status IN ('pending', 'approved')`,
      [status, appointmentId, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Appointment could not be updated."
      });
    }

    // Prepare notification according to the new status
    const notificationMessages = {
      approved: {
        title: "Appointment Approved",
        message: `Your appointment #${appointmentId} has been approved by the lawyer.`
      },
      rejected: {
        title: "Appointment Rejected",
        message: `Your appointment #${appointmentId} has been rejected by the lawyer.`
      },
      completed: {
        title: "Appointment Completed",
        message: `Your appointment #${appointmentId} has been marked as completed.`
      }
    };

    const notification = notificationMessages[status];

    // Notify client about appointment status
    await db.query(
      `INSERT INTO notifications
       (user_id, title, message, type, related_appointment_id)
       VALUES (?, ?, ?, ?, ?)`,
      [
        clientId,
        notification.title,
        notification.message,
        "appointment",
        appointmentId
      ]
    );

    return res.status(200).json({
      success: true,
      message: `Appointment ${status} successfully.`
    });

  } catch (error) {
    console.error("UPDATE APPOINTMENT ERROR:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update appointment."
    });
  }
}

module.exports = {
  createAppointment,
  getClientAppointments,
  cancelClientAppointment,
  getLawyerAppointments,
  updateAppointmentStatus
};
