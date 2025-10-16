

const express = require("express");
const jwt = require("jsonwebtoken");

const app = express();
app.use(express.json());

// Secret key (use env variable in real projects)
const secretKey = "mysecretkey";

// LOGIN API – Generate token
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  // Simple check (dummy user)
  if (username === "admin" && password === "1234") {
    const payload = { username };

    const token = jwt.sign(payload, secretKey, { expiresIn: "1m" });

    return res.json({ success: true, token });
  }

  res.json({ success: false, message: "Invalid username or password" });
});

//  Middleware to verify token
function verifyToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Expecting "Bearer <token>"

  if (!token) return res.status(401).json({ message: "Access denied, token missing!" });

  jwt.verify(token, secretKey, (err, decoded) => {
    if (err) return res.status(403).json({ message: "Invalid or expired token!" });

    req.user = decoded; // store decoded payload in request
    next();
  });
}

//  Protected route
app.get("/dashboard", verifyToken, (req, res) => {
  res.json({
    message: "Welcome to Dashboard!",
    user: req.user, // this comes from JWT payload
  });
});

// Start server
app.listen(5000, () => console.log("Server running on port 5000"));
