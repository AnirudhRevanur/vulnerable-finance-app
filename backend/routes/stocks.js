const express = require('express');
const router = express.Router()
const { readDB, writeDB } = require('../storage.js');

router.get('/search', (req, res) => {
  const { symbol } = req.query;

  const db = readDB()
  const stock = db.stocks.find(s => s.symbol === symbol);

  res.send(stock || {});
})

router.get('/all', (req, res) => {
  const db = readDB();
  res.send(db.stocks || []);
})

router.post("/comment", (req, res) => {
  const { username, symbol, comment } = req.body;

  const db = readDB();
  db.comments.push({ username, symbol, comment });
  writeDB(db);

  res.send({ message: "Comment saved" });
})

router.get('/comments', (req, res) => {
  const { symbol } = req.query;

  const db = readDB();
  const comments = db.comments.filter(c => c.symbol === symbol);

  res.send(comments);
})

router.get('/history', (req, res) => {
  const { symbol, days = 30 } = req.query;

  const db = readDB();
  const stock = db.stocks.find(s => s.symbol === symbol);

  if (!stock) {
    return res.send({ data: [] });
  }

  // Generate mock historical data
  const data = [];
  const basePrice = stock.price;
  const numDays = Math.min(Number(days) || 30, 90);
  
  for (let i = numDays; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    // Generate price with some random variation
    const variation = (Math.random() - 0.5) * 0.1; // ±5% variation
    const price = basePrice * (1 + variation);
    
    data.push({
      date: date.toISOString().split('T')[0],
      price: Math.round(price * 100) / 100,
      volume: Math.floor(Math.random() * 1000000) + 100000
    });
  }

  res.send({ symbol, data });
})

module.exports = router;
