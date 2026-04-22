// server/routes/products.js

const express = require('express');
const router = express.Router();
const { getAllProducts, addProduct, updateProduct, deleteProduct, getProductById } = require('../controllers/productController');
const { verifyToken, verifyAdmin } = require('../middleware/authMiddleware');

router.get('/', getAllProducts);                               //Public
router.get('/:id', getProductById);                           // Public
router.post('/', verifyToken, verifyAdmin, addProduct);              // Admin only
router.put('/:id', verifyToken, verifyAdmin, updateProduct);         // Admin only
router.delete('/:id', verifyToken, verifyAdmin, deleteProduct);      // Admin only 
      

module.exports = router;