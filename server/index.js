// server/index.js

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const db = require('./db');

const app = express();

// Middlewares
app.use(cors());           // Allow frontend to talk to backend
app.use(express.json());   // Allow server to read JSON data

// Test route — to check if server is running
app.get('/', (req, res) => {
  res.json({ message: 'Server is running!' });
});

// Import Routes (we'll add these soon)
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/cart', require('./routes/cart'));
app.use('/api/checkout', require('./routes/checkout'));

// Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});