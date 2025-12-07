const express = require('express');
const cors = require('cors');
const app = express()

const authRoutes = require('./routes/auth.js');
const stockRoutes = require('./routes/stocks.js');
const portfolioRoutes = require('./routes/portfolio.js');
const walletRoutes = require('./routes/wallet.js');

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/stocks', stockRoutes);
app.use('/api/portfolio', portfolioRoutes);
app.use('/api/wallet', walletRoutes);

app.get('/', (req, res) => {
  res.send("Backend is running")
})

app.listen(8080, () => console.log("Listening on port 8080"))
