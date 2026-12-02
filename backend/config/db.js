
const mysql = require("mysql2/promise");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const ssl = {
  minVersion: "TLSv1.2"
};

if (process.env.DB_SSL_CA) {
  const caPath = path.resolve(process.env.DB_SSL_CA);

  if (!fs.existsSync(caPath)) {
    throw new Error("TiDB CA certificate file not found: " + caPath);
  }

  ssl.ca = fs.readFileSync(caPath, "utf8");
}

const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 4000),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: ssl,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

async function connectDB() {
  let connection;

  try {
    connection = await db.getConnection();

    console.log("TiDB Cloud Database Connected Successfully!");

    return true;
  } catch (error) {
    console.error("Database Connection Failed:", error.message);
    throw error;
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

module.exports = {
  db,
  connectDB
};
