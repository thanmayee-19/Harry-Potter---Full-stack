// client/app/admin/products/page.js
'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';

export default function ProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form state — used for both Add and Edit
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState({
    name: '', description: '', price: '',
    stock: '', image_url: '', category_id: ''
  });
  const [formLoading, setFormLoading] = useState(false);

  // ─── Fetch All Products ────────────────────────────
  const fetchProducts = useCallback(async () => {
    try {
      const res = await fetch('http://localhost:5000/api/products');
      const data = await res.json();
      setProducts(data);
    } catch (err) {
      setError('Failed to fetch products!');
    } finally {
      setLoading(false);
    }
  }, []);

  // ─── Auth Check + Fetch on Load ───────────────────
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    fetchProducts();
  }, [router, fetchProducts]);

  // ─── Open Add Form ────────────────────────────────
  const openAddForm = () => {
    setEditingProduct(null);
    setForm({
      name: '', description: '', price: '',
      stock: '', image_url: '', category_id: ''
    });
    setShowForm(true);
  };

  // ─── Open Edit Form ───────────────────────────────
  const openEditForm = (product) => {
    setEditingProduct(product);
    setForm({
      name: product.name,
      description: product.description || '',
      price: product.price,
      stock: product.stock,
      image_url: product.image_url || '',
      category_id: product.category_id || ''
    });
    setShowForm(true);
  };

  // ─── Submit Form (Add or Edit) ────────────────────
  const handleSubmit = async () => {
    const token = localStorage.getItem('token');
    setFormLoading(true);

    const url = editingProduct
      ? `http://localhost:5000/api/products/${editingProduct.id}`
      : 'http://localhost:5000/api/products';

    const method = editingProduct ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          authorization: token,
        },
        body: JSON.stringify({
  ...form,
  price: parseFloat(form.price),
  stock: parseInt(form.stock),
  category_id: form.category_id === '' ? null : form.category_id,
}),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || 'Something went wrong!');
        return;
      }

      if (editingProduct) {
        // Update product in list
        setProducts((prev) =>
          prev.map((p) => (p.id === editingProduct.id ? data : p))
        );
      } else {
        // Add new product to list
        setProducts((prev) => [data, ...prev]);
      }

      setShowForm(false);
    } catch (err) {
      alert('Failed to save product!');
    } finally {
      setFormLoading(false);
    }
  };

  // ─── Delete Product ───────────────────────────────
  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this product?')) return;

    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`http://localhost:5000/api/products/${id}`, {
        method: 'DELETE',
        headers: { authorization: token },
      });

      if (res.ok) {
        setProducts((prev) => prev.filter((p) => p.id !== id));
      } else {
        alert('Failed to delete product!');
      }
    } catch (err) {
      alert('Failed to delete product!');
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Navbar */}
      <nav className="bg-gray-900 text-white px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-orange-400">🛒 Amazon Admin</h1>
        <button
          onClick={handleLogout}
          className="bg-red-500 hover:bg-red-600 px-4 py-1 rounded text-sm"
        >
          Logout
        </button>
      </nav>

      <div className="flex">

        {/* Sidebar */}
        <aside className="w-56 bg-white min-h-screen shadow p-4">
          <nav className="space-y-2">
            <Link href="/admin"
              className="block px-4 py-2 rounded-lg hover:bg-gray-100 text-gray-700">
              📊 Dashboard
            </Link>
            <Link href="/admin/products"
              className="block px-4 py-2 rounded-lg bg-orange-100 text-orange-600 font-medium">
              📦 Products
            </Link>
            <Link href="/admin/orders"
              className="block px-4 py-2 rounded-lg hover:bg-gray-100 text-gray-700">
              🛍️ Orders
            </Link>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">

          {/* Header Row */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">📦 Products Management</h2>
            <button
              onClick={openAddForm}
              className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg font-medium transition"
            >
              + Add Product
            </button>
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-100 text-red-600 p-3 rounded mb-4">{error}</div>
          )}

          {/* Add / Edit Form */}
          {showForm && (
            <div className="bg-white rounded-xl shadow p-6 mb-6 border-l-4 border-orange-400">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                {editingProduct ? '✏️ Edit Product' : '➕ Add New Product'}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Product Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Apple iPhone 15"
                    className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-600 mb-1">Price (₹)</label>
                  <input
                    type="number"
                    placeholder="e.g. 79999"
                    className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-600 mb-1">Stock</label>
                  <input
                    type="number"
                    placeholder="e.g. 100"
                    className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-600 mb-1">Image URL</label>
                  <input
                    type="text"
                    placeholder="https://example.com/image.jpg"
                    className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                    value={form.image_url}
                    onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm text-gray-600 mb-1">Description</label>
                  <textarea
                    placeholder="Product description..."
                    rows={3}
                    className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                </div>
              </div>

              {/* Form Buttons */}
              <div className="flex gap-3 mt-4">
                <button
                  onClick={handleSubmit}
                  disabled={formLoading}
                  className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
                >
                  {formLoading
                    ? 'Saving...'
                    : editingProduct ? 'Update Product' : 'Add Product'}
                </button>
                <button
                  onClick={() => setShowForm(false)}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-5 py-2 rounded-lg text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Loading State */}
          {loading ? (
            <div className="text-center text-gray-500 mt-20 text-lg">
              Loading products...
            </div>
          ) : products.length === 0 ? (
            // Empty State
            <div className="text-center text-gray-400 mt-20 text-lg">
              No products yet! Click &quot;+ Add Product&quot; to get started.
            </div>
          ) : (
            // Products Table
            <div className="bg-white rounded-xl shadow overflow-hidden">
              <table className="w-full text-sm">

                {/* Table Header */}
                <thead className="bg-gray-800 text-white">
                  <tr>
                    <th className="px-4 py-3 text-left">Image</th>
                    <th className="px-4 py-3 text-left">Name</th>
                    <th className="px-4 py-3 text-left">Price</th>
                    <th className="px-4 py-3 text-left">Stock</th>
                    <th className="px-4 py-3 text-left">Added On</th>
                    <th className="px-4 py-3 text-left">Actions</th>
                  </tr>
                </thead>

                {/* Table Body */}
                <tbody>
                  {products.map((product, index) => (
                    <tr
                      key={product.id}
                      className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
                    >
                      {/* Product Image */}
                      <td className="px-4 py-3">
                        {product.image_url ? (
                          <div className="relative w-12 h-12 rounded-lg border overflow-hidden">
                          <Image
                          src={product.image_url}
                          alt={product.name}
                          fill
                          sizes="48px"
                          className="object-cover"
                          />
                        </div>
                        ) : (
                          <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center text-gray-400 text-xs">
                            No img
                          </div>
                        )}
                      </td>

                      {/* Product Name + Description */}
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-800">{product.name}</p>
                        <p className="text-gray-400 text-xs mt-0.5 truncate max-w-xs">
                          {product.description || 'No description'}
                        </p>
                      </td>

                      {/* Price */}
                      <td className="px-4 py-3 font-semibold text-gray-800">
                        ₹{parseFloat(product.price).toLocaleString('en-IN')}
                      </td>

                      {/* Stock */}
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          product.stock > 10
                            ? 'bg-green-100 text-green-700'
                            : product.stock > 0
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-red-100 text-red-700'
                        }`}>
                          {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                        </span>
                      </td>

                      {/* Date */}
                      <td className="px-4 py-3 text-gray-500">
                        {new Date(product.created_at).toLocaleDateString('en-IN', {
                          day: '2-digit', month: 'short', year: 'numeric'
                        })}
                      </td>

                      {/* Action Buttons */}
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button
                            onClick={() => openEditForm(product)}
                            className="bg-blue-100 hover:bg-blue-200 text-blue-700 px-3 py-1 rounded text-xs font-medium transition"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(product.id)}
                            className="bg-red-100 hover:bg-red-200 text-red-700 px-3 py-1 rounded text-xs font-medium transition"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Products Count */}
          {!loading && products.length > 0 && (
            <div className="mt-4 text-sm text-gray-500">
              Showing {products.length} product{products.length !== 1 ? 's' : ''}
            </div>
          )}

        </main>
      </div>
    </div>
  );
}