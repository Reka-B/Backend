// index.js
const express = require("express");
const app = express();
const PORT = 5000;

app.use(express.json());

// temporary "database"
let users = [];

// POST - Create user
app.post("/signup", (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ message: "All fields required!" });
  }

  // check if user exists
  const exists = users.find((u) => u.username === username);
  if (exists) {
    return res.status(409).json({ message: "User already exists!" });
  }

  const newUser = { username, email, password };
  users.push(newUser);

  res.status(201).json({ message: "User created successfully!", user: newUser });
});

// GET - Read all users
app.get("/users", (req, res) => {
  res.json(users);
});

// PUT - Update user
app.put("/users/:username", (req, res) => {
  const username = req.params.username;
  const { email, password } = req.body;

  const user = users.find((u) => u.username === username);

  if (!user) {
    return res.status(404).json({ message: "User not found!" });
  }

  if (email) user.email = email;
  if (password) user.password = password;

  res.json({ message: "User updated successfully!", user });
});

// DELETE - Remove user
app.delete("/users/:username", (req, res) => {
  const username = req.params.username;

  const index = users.findIndex((u) => u.username === username);

  if (index === -1) {
    return res.status(404).json({ message: "User not found!" });
  }

  const deletedUser = users.splice(index, 1); // remove from array
  res.json({ message: "User deleted successfully!", user: deletedUser[0] });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
