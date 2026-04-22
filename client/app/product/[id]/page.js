// client/app/product/[id]/page.js
'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';

export default function ProductDetailPage() {
  const router = useRouter();
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [user, setUser] = useState(null);

  // ─── Load user + product on mount ───────────────────
 useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) setUser(JSON.parse(savedUser));
    fetchProduct();
  }, [id, fetchProduct]); 

  const fetchProduct = useCallback(async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/products/${id}`);
      if (!res.ok) {
        router.push('/');
        return;
      }
      const data = await res.json();
      setProduct(data);
    } catch (err) {
      router.push('/');
    } finally {
      setLoading(false);
    }
  }, [id, router]);

  // ─── Add to Cart ──────────────────────────────────
  const addToCart = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/customer-login');
      return;
    }

    setAdding(true);
    try {
      const res = await fetch('http://localhost:5000/api/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          authorization: token,
        },
        body: JSON.stringify({ product_id: id, quantity }),
      });

      if (res.ok) {
        setAdded(true);
        setTimeout(() => setAdded(false), 3000); // reset after 3s
      } else {
        alert('Failed to add to cart!');
      }
    } catch (err) {
      alert('Something went wrong!');
    } finally {
      setAdding(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
    router.push('/customer-login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500 text-lg">
        Loading product...
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Navbar */}
      <nav className="bg-gray-900 text-white px-6 py-3 flex items-center justify-between sticky top-0 z-10">
        <Link href="/">
          <h1 className="text-2xl font-bold text-orange-400 cursor-pointer">amazon</h1>
        </Link>
        <div className="flex items-center gap-4 text-sm">
          {user ? (
            <>
              <span className="text-gray-300">Hello, {user.name.split(' ')[0]}</span>
              <Link href="/cart"
                className="bg-orange-500 hover:bg-orange-600 px-3 py-1.5 rounded text-white font-medium">
                🛒 Cart
              </Link>
              <button onClick={handleLogout} className="text-gray-400 hover:text-white">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/customer-login" className="hover:text-orange-400">Sign In</Link>
              <Link href="/register"
                className="bg-orange-500 hover:bg-orange-600 px-3 py-1.5 rounded font-medium">
                Register
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Breadcrumb */}
      <div className="max-w-6xl mx-auto px-4 py-3 text-sm text-gray-500">
        <Link href="/" className="hover:text-orange-500">Home</Link>
        <span className="mx-2">›</span>
        <span className="text-gray-800">{product.name}</span>
      </div>

      {/* Product Detail Card */}
      <div className="max-w-6xl mx-auto px-4 pb-12">
        <div className="bg-white rounded-xl shadow p-6 md:p-10 flex flex-col md:flex-row gap-10">

          {/* Left — Product Image */}
          <div className="md:w-1/2">
            <div className="relative w-full h-80 md:h-96 bg-gray-50 rounded-xl overflow-hidden border">
              {product.image_url ? (
                <Image
                  src={product.image_url}
                  alt={product.name}
                  fill
                  className="object-contain p-6"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = 'https://placehold.co/400x400?text=No+Image';
                  }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-300 text-6xl">
                  📦
                </div>
              )}
            </div>
          </div>

          {/* Right — Product Info */}
          <div className="md:w-1/2 flex flex-col">

            {/* Name */}
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              {product.name}
            </h1>

            {/* Price */}
            <p className="text-3xl font-bold text-orange-500 mb-3">
              ₹{parseFloat(product.price).toLocaleString('en-IN')}
            </p>

            {/* Stock Status */}
            <p className={`text-sm font-medium mb-4 ${
              product.stock > 10 ? 'text-green-600' :
              product.stock > 0 ? 'text-orange-500' : 'text-red-500'
            }`}>
              {product.stock > 10
                ? 'In Stock'
                : product.stock > 0
                ? `⚠️ Only ${product.stock} left in stock!`
                : 'Out of Stock'}
            </p>

            {/* Description */}
            <div className="border-t border-b py-4 mb-4">
              <h3 className="font-semibold text-gray-700 mb-2">About this item</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                {product.description || 'No description available for this product.'}
              </p>
            </div>

            {/* Quantity Selector */}
            {product.stock > 0 && (
              <div className="flex items-center gap-3 mb-4">
                <label className="text-sm font-medium text-gray-700">Quantity:</label>
                <div className="flex items-center border rounded-lg overflow-hidden">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold transition"
                  >
                    −
                  </button>
                  <span className="px-5 py-2 text-gray-800 font-medium">{quantity}</span>
                  <button
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold transition"
                  >
                    +
                  </button>
                </div>
                <span className="text-xs text-gray-400">
                  Max: {product.stock}
                </span>
              </div>
            )}

            {/* Add to Cart Button */}
            <button
              onClick={addToCart}
              disabled={product.stock === 0 || adding}
              className={`w-full py-3 rounded-xl font-semibold text-white transition text-lg ${
                added
                  ? 'bg-green-500'
                  : product.stock === 0
                  ? 'bg-gray-300 cursor-not-allowed'
                  : 'bg-orange-400 hover:bg-orange-500'
              }`}
            >
              {added ? 'Added to Cart!' :
               adding ? 'Adding...' :
               product.stock === 0 ? 'Out of Stock' : '🛒 Add to Cart'}
            </button>

            {/* Go to Cart */}
            {added && (
              <Link href="/cart"
                className="mt-3 w-full text-center text-orange-500 hover:underline text-sm">
                Go to Cart →
              </Link>
            )}

            {/* Not logged in message */}
            {!user && (
              <p className="mt-3 text-xs text-gray-400 text-center">
                You need to{' '}
                <Link href="/customer-login" className="text-orange-500 hover:underline">
                  sign in
                </Link>{' '}
                to add items to cart
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-800 text-gray-400 text-center py-6 text-sm">
        <p>© 2026 Built with Next.js + Node.js + PostgreSQL</p>
      </footer>
    </div>
  );
}