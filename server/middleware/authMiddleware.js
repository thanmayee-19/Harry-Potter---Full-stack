// server/middleware/authMiddleware.js

const jwt = require('jsonwebtoken');

// ─── Verify if user is logged in ────────────────────────
exports.verifyToken = (req, res, next) => {
  const token = req.headers['authorization'];

  if (!token) {
    return res.status(401).json({ message: 'No token. Access denied!' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;  // Attach user info to request
    next();              // Move to next step
  } catch (err) {
    res.status(401).json({ message: 'Invalid token!' });
  }
};

// ─── Verify if user is an Admin ─────────────────────────
exports.verifyAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: ' Admin access only!' });
  }
  next();
};