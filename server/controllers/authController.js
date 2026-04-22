// server/controllers/authController.js

const pool = require('../db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// ─── REGISTER ───────────────────────────────────────────
exports.register = async (req, res) => {
  const { name, email, password } = req.body;

  try {
    // 1. Check if user already exists
    const userExists = await pool.query(
      'SELECT * FROM users WHERE email = $1', [email]
    );
    if (userExists.rows.length > 0) {
      return res.status(400).json({ message: 'Email already registered!' });
    }

    // 2. Encrypt the password (never store plain passwords!)
    const hashedPassword = await bcrypt.hash(password, 10);

    // 3. Save user to database
    const newUser = await pool.query(
      'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING *',
      [name, email, hashedPassword]
    );

    res.status(201).json({ message: 'Registered successfully!', user: newUser.rows[0] });

  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ─── LOGIN ──────────────────────────────────────────────
exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    // 1. Find user by email
    const user = await pool.query(
      'SELECT * FROM users WHERE email = $1', [email]
    );
    if (user.rows.length === 0) {
      return res.status(400).json({ message: 'Invalid email or password!' });
    }

    // 2. Compare passwords
    const validPassword = await bcrypt.compare(password, user.rows[0].password);
    if (!validPassword) {
      return res.status(400).json({ message: 'Invalid email or password!' });
    }

    // 3. Create a JWT token
    const token = jwt.sign(
      { id: user.rows[0].id, role: user.rows[0].role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }  // Token expires in 7 days
    );

    res.json({ message: 'Login successful!', token, user: user.rows[0] });

  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};