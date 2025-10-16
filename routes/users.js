
const express = require("express");
const router = express.Router();
const db = require("../dbdetails");
const authenticateToken = require("./authMiddleware");
const verifyRole = require("./roleMiddleware");

// 1. Get all users (Admin only)
router.get("/", authenticateToken, verifyRole(["Admin"]), (req, res) => {
  db.query(
    `SELECT u.id, u.username, u.contact, u.email, u.status, d.role, d.department
     FROM users u 
     LEFT JOIN user_details d ON u.id = d.user_id`,
    (err, result) => {
      if (err)
        return res.status(500).json({ success: false, message: "DB error" });
      res.json(result);
    }
  );
});

// 2. Get a specific user by ID (Admin or the same user)
router.get("/:id", authenticateToken, (req, res) => {
  const { id } = req.params;

  if (req.user.role !== "Admin" && req.user.id != id) {
    return res.status(403).json({ success: false, message: "Access denied" });
  }

  db.query(
    `SELECT u.id, u.username, u.contact, u.email, u.status, d.role, d.department
     FROM users u
     LEFT JOIN user_details d ON u.id = d.user_id
     WHERE u.id = ?`,
    [id],
    (err, result) => {
      if (err) return res.status(500).json({ success: false, message: "DB error" });
      if (result.length === 0)
        return res.status(404).json({ success: false, message: "User not found" });

      res.json({ success: true, user: result[0] });
    }
  );
});

// 3. Get current logged-in user
router.get("/me", authenticateToken, (req, res) => {
  const userId = req.user.id;

  db.query(
    `SELECT u.id, u.username, u.contact, u.email, u.status, d.role, d.department
     FROM users u
     LEFT JOIN user_details d ON u.id = d.user_id
     WHERE u.id = ?`,
    [userId],
    (err, result) => {
      if (err) return res.status(500).json({ success: false, message: "DB error" });
      if (result.length === 0)
        return res.status(404).json({ success: false, message: "User not found" });

      res.json({ success: true, user: result[0] });
    }
  );
});

//  4. Update user status (Admin only)
router.put("/update-status/:id", authenticateToken, verifyRole(["Admin"]), (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (![1, 2].includes(status))
    return res.json({ success: false, message: "Invalid status" });

  db.query("UPDATE users SET status = ? WHERE id = ?", [status, id], (err) => {
    if (err) return res.json({ success: false, message: "DB error" });

    // Return updated user so frontend can refresh immediately
    db.query(
      `SELECT u.id, u.username, u.contact, u.email, u.status, d.role, d.department
       FROM users u
       LEFT JOIN user_details d ON u.id = d.user_id
       WHERE u.id = ?`,
      [id],
      (err2, result) => {
        if (err2) return res.json({ success: false, message: "DB error fetching updated user" });
        res.json({ success: true, message: "Status updated", user: result[0] });
      }
    );
  });
});

module.exports = router;
