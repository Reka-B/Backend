
const express = require("express");
const router = express.Router();
const db = require("../dbdetails"); // MySQL connection
const jwt = require("jsonwebtoken");
const CryptoJS = require("crypto-js");

const JWT_SECRET = "SecretKey123";
const JWT_EXPIRES_IN = "1h";
const PASSWORD_SECRET = "MyPasswordSecret";

// SIGNUP ROUTE
router.post("/", (req, res) => {
  const { username, contact, email, password, role, department } = req.body;

  // Validate input
  if (!username || !contact || !email || !password || !role || !department) {
    return res.json({ success: false, message: "All fields are required" });
  }

  // 🔹 Admin limit check (only 3 admins allowed)
  if (role === "Admin") {
    const countAdmins = `
      SELECT COUNT(*) AS count 
      FROM user_details 
      WHERE role = 'Admin'
    `;
    db.query(countAdmins, (err, result) => {
      if (err)
        return res.json({
          success: false,
          message: "Database error checking admin count",
        });

      const adminCount = result[0].count;
      if (adminCount >= 3) {
        return res.json({
          success: false,
          message: "Admin signup limit reached (only 3 admins allowed)",
        });
      }

      // less than 3 admins → continue normal signup
      continueSignup();
    });
  } else {
    continueSignup();
  }

  // 🔹 function for normal signup process
  function continueSignup() {
    // Check for duplicates
    const checkQuery =
      "SELECT username, contact, email FROM users WHERE username = ? OR contact = ? OR email = ?";
    db.query(checkQuery, [username, contact, email], (err, result) => {
      if (err) return res.json({ success: false, message: "Database error" });

      const errors = {};
      result.forEach((u) => {
        if (u.username === username) errors.username = "Username already exists";
        if (u.contact === contact) errors.contact = "Contact already exists";
        if (u.email === email) errors.email = "Email already exists";
      });

      if (Object.keys(errors).length > 0) {
        return res.json({ success: false, errors });
      }

      // Encrypt password
      const encryptedPassword = CryptoJS.AES.encrypt(password, PASSWORD_SECRET).toString();

      // Insert user with default status = 0 (pending)
      const insertUser =
        "INSERT INTO users (username, contact, email, password, status) VALUES (?, ?, ?, ?, ?)";
      db.query(insertUser, [username, contact, email, encryptedPassword, 0], (err, result) => {
        if (err) return res.json({ success: false, message: "Error inserting user" });

        const userId = result.insertId;

        // Insert user details
        const insertDetails = "INSERT INTO user_details (user_id, role, department) VALUES (?, ?, ?)";
        db.query(insertDetails, [userId, role, department], (err) => {
          if (err)
            return res.json({ success: false, message: "Error inserting user details" });

          // Generate JWT token
          const token = jwt.sign({ id: userId, username, role }, JWT_SECRET, {
            expiresIn: JWT_EXPIRES_IN,
          });

          res.json({
            success: true,
            message:
              role === "Admin"
                ? "Admin account created successfully."
                : "Signup successful. Your account is pending approval by admin.",
            token,
            user: { id: userId, username, role, status: 0 },
          });
        });
      });
    });
  }
});

module.exports = router;
