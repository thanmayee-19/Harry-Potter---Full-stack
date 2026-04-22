// server/controllers/productController.js

const pool = require('../db');

// Get all products
exports.getAllProducts = async (req, res) => {
  try {
    const products = await pool.query(
      'SELECT * FROM products ORDER BY created_at DESC'
    );
    res.json(products.rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Add a new product (Admin only)
exports.addProduct = async (req, res) => {
  const { name, description, price, stock, image_url, category_id } = req.body;

  if (!name || !price || !stock) {
    return res.status(400).json({ message: 'Name, price and stock are required!' });
  }

  try {
    const newProduct = await pool.query(
      `INSERT INTO products (name, description, price, stock, image_url, category_id)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [
        name,
        description || null,
        parseFloat(price),
        parseInt(stock),
        image_url || null,
        category_id || null,   
      ]
    );
    res.status(201).json(newProduct.rows[0]);
  } catch (err) {
    console.log('Add product error:', err.message); 
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Update a product (Admin only)
exports.updateProduct = async (req, res) => {
  const { id } = req.params;
  const { name, description, price, stock, image_url } = req.body;
  try {
    const updated = await pool.query(
      `UPDATE products SET name=$1, description=$2, price=$3, stock=$4, image_url=$5
       WHERE id=$6 RETURNING *`,
      [name, description, price, stock, image_url, id]
    );
    res.json(updated.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Delete a product (Admin only)
exports.deleteProduct = async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM products WHERE id = $1', [id]);
    res.json({ message: 'Product deleted!' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Add this to productController.js
exports.getProductById = async (req, res) => {
  const { id } = req.params;
  try {
    const product = await pool.query(
      'SELECT * FROM products WHERE id = $1', [id]
    );
    if (product.rows.length === 0) {
      return res.status(404).json({ message: 'Product not found!' });
    }
    res.json(product.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Get single product by ID
exports.getProductById = async (req, res) => {
  const { id } = req.params;
  try {
    const product = await pool.query(
      'SELECT * FROM products WHERE id = $1', [id]
    );
    if (product.rows.length === 0) {
      return res.status(404).json({ message: 'Product not found!' });
    }
    res.json(product.rows[0]);
  } catch (err) {
    console.log(' Get product error:', err.message);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};