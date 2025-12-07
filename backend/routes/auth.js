const express = require('express');
const router = express.Router()

const { readDB, writeDB } = require('../storage.js');

router.post('/login', (req, res) => {
  const { username, password } = req.body;

  const db = readDB();
  const user = db.users.find(u => u.username === username && u.password === password);

  if (!user) return res.status(401).send({ error: "Invalid credentials" })

  const token = user.id;

  res.send({ token, username: user.username, userId: user.id })
})

router.post("/signup", (req, res) => {
  const { username, password, name } = req.body;

  const db = readDB();
  
  // Check if username already exists
  const existingUser = db.users.find(u => u.username === username);
  if (existingUser) {
    return res.status(400).send({ error: "Username already exists" });
  }

  const id = db.users.length + 1;

  db.users.push({ id, username, password, name, balance: 0 });
  
  // Create portfolio for new user
  db.portfolios.push({ userId: id, holdings: [] });
  
  writeDB(db);

  res.send({ message: "User created successfully", userId: id });
})

module.exports = router;
