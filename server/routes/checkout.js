// server/routes/checkout.js

const express = require('express');
const router = express.Router();
const pool = require('../db');
const { verifyToken } = require('../middleware/authMiddleware');

// ─── Place Order (Cash on Delivery) ─────────────────
router.post('/place-order', verifyToken, async (req, res) => {
  const { address, cartItems, totalAmount } = req.body;

  // Validate
  if (!address.fullName || !address.phone || !address.street ||
      !address.city || !address.state || !address.pincode) {
    return res.status(400).json({ message: ' Please fill all address fields!' });
  }

  if (!cartItems || cartItems.length === 0) {
    return res.status(400).json({ message: 'Cart is empty!' });
  }

  try {
    // Step 1: Save order to DB
    const fullAddress = `${address.street}, ${address.city}, ${address.state} - ${address.pincode}`;

    const newOrder = await pool.query(
      `INSERT INTO orders (user_id, total, status, full_name, phone, address)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [req.user.id, totalAmount, 'pending',
       address.fullName, address.phone, fullAddress]
    );
    const orderId = newOrder.rows[0].id;

    // Step 2: Save order items
    for (const item of cartItems) {
      await pool.query(
        `INSERT INTO order_items (order_id, product_id, quantity, price)
         VALUES ($1, $2, $3, $4)`,
        [orderId, item.product_id, item.quantity, item.price]
      );

      // Step 3: Reduce stock
      await pool.query(
        'UPDATE products SET stock = stock - $1 WHERE id = $2',
        [item.quantity, item.product_id]
      );
    }

    // Step 4: Clear cart
    await pool.query('DELETE FROM cart WHERE user_id = $1', [req.user.id]);

    res.status(201).json({
      message: 'Order placed successfully!',
      orderId,
    });

  } catch (err) {
    console.log(' Checkout error:', err.message);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;