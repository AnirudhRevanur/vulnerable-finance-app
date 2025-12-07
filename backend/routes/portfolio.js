const express = require('express');
const router = express.Router()
const { readDB, writeDB } = require('../storage.js');

router.get('/view', (req, res) => {
  const { userID } = req.query;

  const db = readDB();
  const portfolio = db.portfolios.find(p => p.userId === Number(userID));

  res.send(portfolio || {});
})

router.get('/buy', (req, res) => {
  const { userID, symbol, qty } = req.query;

  if (!userID || !symbol || !qty) {
    return res.status(400).send({ error: "Missing required parameters" });
  }

  const db = readDB();
  
  // Get user to check balance
  const user = db.users.find(u => u.id === Number(userID));
  if (!user) {
    return res.status(404).send({ error: "User not found" });
  }

  // Get stock price
  const stock = db.stocks.find(s => s.symbol === symbol);
  if (!stock) {
    return res.status(404).send({ error: "Stock not found" });
  }

  const quantity = Number(qty);
  const totalCost = stock.price * quantity;

  // Check if user has enough balance
  const userBalance = user.balance || 0;
  if (userBalance < totalCost) {
    return res.status(400).send({ 
      error: "Insufficient balance", 
      required: totalCost,
      available: userBalance
    });
  }

  // Deduct balance
  user.balance = userBalance - totalCost;

  let p = db.portfolios.find(p => p.userId === Number(userID));

  // Create portfolio if it doesn't exist
  if (!p) {
    p = { userId: Number(userID), holdings: [] };
    db.portfolios.push(p);
  }

  // Check if user already has this stock
  const existingHolding = p.holdings.find(h => h.symbol === symbol);
  if (existingHolding) {
    existingHolding.qty += quantity;
  } else {
    p.holdings.push({ symbol, qty: quantity });
  }
  
  writeDB(db);

  res.send({ 
    message: "Purchased stocks", 
    portfolio: p,
    balance: user.balance,
    cost: totalCost
  });
})

router.get('/sell', (req, res) => {
  const { userID, symbol, qty } = req.query;

  const db = readDB();
  
  // Get user to update balance
  const user = db.users.find(u => u.id === Number(userID));
  if (!user) {
    return res.status(404).send({ error: "User not found" });
  }

  const p = db.portfolios.find(p => p.userId === Number(userID));

  if (!p) {
    return res.status(404).send({ error: "Portfolio not found" });
  }

  const holding = p.holdings.find(h => h.symbol === symbol);
  if (!holding) {
    return res.status(400).send({ error: "You don't own this stock" });
  }

  const sellQty = Number(qty);
  if (holding.qty < sellQty) {
    return res.status(400).send({ error: "Insufficient quantity" });
  }

  // Get stock price to calculate proceeds
  const stock = db.stocks.find(s => s.symbol === symbol);
  if (!stock) {
    return res.status(404).send({ error: "Stock not found" });
  }

  const proceeds = stock.price * sellQty;

  // Add proceeds to balance
  user.balance = (user.balance || 0) + proceeds;

  holding.qty -= sellQty;
  if (holding.qty === 0) {
    // Remove holding if quantity is 0
    p.holdings = p.holdings.filter(h => h.symbol !== symbol);
  }
  
  writeDB(db);

  res.send({ 
    message: "Sold stocks", 
    portfolio: p,
    balance: user.balance,
    proceeds: proceeds
  });
})

module.exports = router;
