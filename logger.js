
const express = require("express");
const cors = require("cors");

const signupRoutes = require("./routes/signup");
const loginRoutes = require("./routes/login");
const userRoutes = require("./routes/users");
//
const authenticateToken = require("./routes/authMiddleware");
const verifyRole = require("./routes/roleMiddleware");

const app = express();

// CORS setup''*
app.use(cors('*'));

app.use(express.json());

// Routes
app.use("/api/signup", signupRoutes);
app.use("/api/login", loginRoutes);
app.use("/api/users", userRoutes);
//
// Example protected route
app.get("/api/admin-section", authenticateToken, verifyRole(["Admin"]), (req, res) => {
  res.json({ success: true, message: `Welcome Admin ${req.user.username}` });
});

// Start server
const PORT = 5000;
app.listen(PORT, () => console.log(`API running on port ${PORT}`));
