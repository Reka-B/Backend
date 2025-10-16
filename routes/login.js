
const express = require("express");
const router = express.Router();
const db = require("../dbdetails");
const jwt = require("jsonwebtoken");
const CryptoJS = require("crypto-js");

const JWT_SECRET = "SecretKey123";
const JWT_EXPIRES_IN = "1h";
const PASSWORD_SECRET = "MyPasswordSecret";

// LOGIN
router.post("/", (req, res) => {
  const { username, password: encryptedFromFrontend } = req.body;

  if (!username || !encryptedFromFrontend)
    return res.json({ success: false, message: "All fields required" });

  db.query(
    `SELECT u.id, u.username, u.contact, u.email, u.password, u.status, d.role, d.department
     FROM users u LEFT JOIN user_details d ON u.id = d.user_id
     WHERE u.username = ?`,
    [username],
    (err, result) => {
      if (err) return res.json({ success: false, message: "DB error" });
      if (result.length === 0) return res.json({ success: false, message: "Invalid username/password" });

      const user = result[0];

      // 1 Decrypt DB password
      const bytesDB = CryptoJS.AES.decrypt(user.password, PASSWORD_SECRET);
      const decryptedDBPassword = bytesDB.toString(CryptoJS.enc.Utf8);

      // 2 Decrypt frontend password
      const bytesFrontend = CryptoJS.AES.decrypt(encryptedFromFrontend, PASSWORD_SECRET);
      const decryptedFrontendPassword = bytesFrontend.toString(CryptoJS.enc.Utf8);

      // 3 Compare plaintext passwords
      if (decryptedDBPassword !== decryptedFrontendPassword) {
        return res.json({ success: false, message: "Invalid username/password" });
      }

      //  4 Check user status only for non-admins
      if (user.role !== "Admin") {
        if (user.status === 0) {
          return res.json({ success: false, message: "Your account is pending approval. Please contact admin." });
        } else if (user.status === 2) {
          return res.json({ success: false, message: "You have resigned. Access denied." });
        }
      }

      // 5 Generate JWT token
      const token = jwt.sign(
        { id: user.id, username: user.username, role: user.role, contact: user.contact, email: user.email, department: user.department, status: user.status },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
      );

      res.json({ success: true, user, token });
    }
  );
});

module.exports = router;
