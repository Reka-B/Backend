const express=require("express")
const mysql=require("mysql")
const con=mysql.createConnection({
    host:"localhost",
    user:"root",
    password:"root"
})
con.connect(function(err){
    
})

/*const express = require("express");
const cors = require("cors");
const app = express();

app.use(cors());
app.use(express.json());

let users = []; // temporary in-memory database

// ---------------- SIGNUP ----------------
app.post("/signup", (req, res) => {
  console.log("Signup Request Body:", req.body); 
  const { username, contact, email, password } = req.body;

  if (!username || !contact || !email || !password)
    return res.json({ success: false, message: "All fields required" });

  // Check duplicate username
  if (users.find(u => u.username === username))
    return res.json({ success: false, message: "Username already exists" });

  users.push({ username, contact, email, password });
  return res.json({ success: true, message: "Signup successful" });
});

// ---------------- LOGIN ----------------
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  const user = users.find(u => u.username === username && u.password === password);
  if (!user) return res.json({ success: false, message: "Invalid username or password" });

  return res.json({ success: true, user: { username: user.username, email: user.email, contact: user.contact } });
});
// ---------------- VIEW USERS ----------------
app.get("/users", (req, res) => {
  res.json(users);   // in-memory users array return pannum
});


app.listen(5000, () => console.log("API running on port 5000"));*/