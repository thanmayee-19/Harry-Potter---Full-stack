// server/routes/cart.js

const express = require('express');
const router = express.Router();
const pool = require('../db');
const { verifyToken } = require('../middleware/authMiddleware');

// ─── Get Cart Items for logged in user ──────────────
router.get('/', verifyToken, async (req, res) => {
  try {
    const cart = await pool.query(
      `SELECT cart.id, cart.quantity,
              products.id AS product_id,
              products.name, products.price,
              products.image_url, products.stock
       FROM cart
       JOIN products ON cart.product_id = products.id
       WHERE cart.user_id = $1`,
      [req.user.id]
    );
    res.json(cart.rows);
  } catch (err) {
    res.status(500).json({ message: ' Server error', error: err.message });
  }
});

// ─── Add item to cart ────────────────────────────────
router.post('/', verifyToken, async (req, res) => {
  const { product_id, quantity } = req.body;
  try {
    // Check if item already exists in cart
    const existing = await pool.query(
      'SELECT * FROM cart WHERE user_id = $1 AND product_id = $2',
      [req.user.id, product_id]
    );

    if (existing.rows.length > 0) {
      // Update quantity instead of adding duplicate
      const updated = await pool.query(
        'UPDATE cart SET quantity = quantity + $1 WHERE user_id = $2 AND product_id = $3 RETURNING *',
        [quantity, req.user.id, product_id]
      );
      return res.json(updated.rows[0]);
    }

    // Add new item
    const newItem = await pool.query(
      'INSERT INTO cart (user_id, product_id, quantity) VALUES ($1, $2, $3) RETURNING *',
      [req.user.id, product_id, quantity]
    );
    res.status(201).json(newItem.rows[0]);
  } catch (err) {
    res.status(500).json({ message: ' Server error', error: err.message });
  }
});

// ─── Update quantity ─────────────────────────────────
router.put('/:id', verifyToken, async (req, res) => {
  const { id } = req.params;
  const { quantity } = req.body;
  try {
    if (quantity <= 0) {
      // Remove item if quantity is 0
      await pool.query('DELETE FROM cart WHERE id = $1 AND user_id = $2', [id, req.user.id]);
      return res.json({ message: 'Item removed!' });
    }
    const updated = await pool.query(
      'UPDATE cart SET quantity = $1 WHERE id = $2 AND user_id = $3 RETURNING *',
      [quantity, id, req.user.id]
    );
    res.json(updated.rows[0]);
  } catch (err) {
    res.status(500).json({ message: ' Server error', error: err.message });
  }
});

// ─── Remove item from cart ───────────────────────────
router.delete('/:id', verifyToken, async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query(
      'DELETE FROM cart WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    );
    res.json({ message: ' Item removed from cart!' });
  } catch (err) {
    res.status(500).json({ message: ' Server error', error: err.message });
  }
});

module.exports = router;