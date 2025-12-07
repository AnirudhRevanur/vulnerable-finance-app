const express = require('express');
const router = express.Router()
const { readDB, writeDB } = require('../storage.js');

// Get user balance
router.get('/balance', (req, res) => {
  const { userID } = req.query;

  if (!userID) {
    return res.status(400).send({ error: "User ID required" });
  }

  const db = readDB();
  const user = db.users.find(u => u.id === Number(userID));

  if (!user) {
    return res.status(404).send({ error: "User not found" });
  }

  res.send({ balance: user.balance || 0 });
})

// Add money (dummy payment gateway)
router.post('/add', (req, res) => {
  const { userID, bankId, bankPassword, amount } = req.body;

  if (!userID || !bankId || !bankPassword || !amount) {
    return res.status(400).send({ error: "Missing required fields" });
  }

  const addAmount = Number(amount);
  if (isNaN(addAmount) || addAmount <= 0) {
    return res.status(400).send({ error: "Invalid amount" });
  }

  if (addAmount > 100000) {
    return res.status(400).send({ error: "Maximum amount per transaction is $100,000" });
  }

  // Validate bank ID
  if (!bankId || bankId.length < 3) {
    return res.status(400).send({ error: "Invalid bank ID" });
  }

  const db = readDB();
  const user = db.users.find(u => u.id === Number(userID));

  if (!user) {
    return res.status(404).send({ error: "User not found" });
  }

  // Validate bank password matches user password
  if (bankPassword !== user.password) {
    return res.status(401).send({ error: "Invalid bank password" });
  }

  // Initialize transactions array if it doesn't exist
  if (!db.transactions) {
    db.transactions = [];
  }

  // Log the transaction with bankID
  const transaction = {
    id: db.transactions.length + 1,
    userId: Number(userID),
    bankId: bankId,
    amount: addAmount,
    type: 'deposit',
    timestamp: new Date().toISOString()
  };
  db.transactions.push(transaction);

  // Add balance
  user.balance = (user.balance || 0) + addAmount;
  writeDB(db);

  res.send({ 
    message: "Money added successfully", 
    balance: user.balance,
    added: addAmount
  });
})

module.exports = router;

