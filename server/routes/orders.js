// server/routes/orders.js

const express = require('express');
const router = express.Router();
const { verifyToken, verifyAdmin } = require('../middleware/authMiddleware');

// Get all orders (Admin only)
router.get('/', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const pool = require('../db');
    const orders = await pool.query(
      `SELECT orders.*, users.name, users.email
       FROM orders
       JOIN users ON orders.user_id = users.id
       ORDER BY orders.created_at DESC`
    );
    res.json(orders.rows);
  } catch (err) {
    console.log('Orders error:', err.message);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Update order status (Admin only)
router.put('/:id', verifyToken, verifyAdmin, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    const pool = require('../db');
    const updated = await pool.query(
      'UPDATE orders SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );
    res.json(updated.rows[0]);
  } catch (err) {
    res.status(500).json({ message: ' Server error', error: err.message });
  }
});

module.exports = router;