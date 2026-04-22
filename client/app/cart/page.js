// client/app/cart/page.js
'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';

export default function CartPage() {
  const router = useRouter();
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  // ─── Fetch Cart ──────────────────────────────────────
  const fetchCart = useCallback(async (token) => {
    try {
      const res = await fetch('http://localhost:5000/api/cart', {
        headers: { authorization: token },
      });
      const data = await res.json();
      setCart(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  // ─── Auth Check + Load ───────────────────────────────
  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    if (!token) {
      router.push('/customer-login');
      return;
    }
    if (savedUser) setUser(JSON.parse(savedUser));
    fetchCart(token);
  }, [router, fetchCart]);

  // ─── Update Quantity ─────────────────────────────────
  const updateQuantity = async (cartId, newQty) => {
    const token = localStorage.getItem('token');
    setUpdatingId(cartId);
    try {
      const res = await fetch(`http://localhost:5000/api/cart/${cartId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          authorization: token,
        },
        body: JSON.stringify({ quantity: newQty }),
      });

      if (res.ok) {
        if (newQty <= 0) {
          setCart((prev) => prev.filter((item) => item.id !== cartId));
        } else {
          setCart((prev) =>
            prev.map((item) =>
              item.id === cartId ? { ...item, quantity: newQty } : item
            )
          );
        }
      }
    } catch (err) {
      alert('Failed to update quantity!');
    } finally {
      setUpdatingId(null);
    }
  };

  // ─── Remove Item ─────────────────────────────────────
  const removeItem = async (cartId) => {
    const token = localStorage.getItem('token');
    setUpdatingId(cartId);
    try {
      const res = await fetch(`http://localhost:5000/api/cart/${cartId}`, {
        method: 'DELETE',
        headers: { authorization: token },
      });
      if (res.ok) {
        setCart((prev) => prev.filter((item) => item.id !== cartId));
      }
    } catch (err) {
      alert(' Failed to remove item!');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    router.push('/customer-login');
  };

  // ─── Calculate Totals ────────────────────────────────
  const subtotal = cart.reduce(
    (sum, item) => sum + parseFloat(item.price) * item.quantity, 0
  );
  const shipping = subtotal > 0 ? (subtotal > 500 ? 0 : 40) : 0;
  const total = subtotal + shipping;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-black">

      {/* Navbar */}
      <nav className="bg-gradient-to-r from-purple-900 via-black to-gray-900 text-yellow-200">
        <Link href="/">
          <h1 className="text-2xl font-bold text-yellow-300 cursor-pointer font-serif">
          🧙‍♂️ Wizard Cart
          </h1>
        </Link>
        <div className="flex items-center gap-4 text-sm">
          {user && <span className="text-gray-300">Hello, {user.name.split(' ')[0]}</span>}
          <button onClick={handleLogout} className="text-gray-400 hover:text-white">
            Logout
          </button>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <h2 className="text-2xl font-bold text-yellow-300 mb-6 font-serif">
        🪄 Your Magical Cart
        </h2>

        {loading ? (
          <div className="text-center text-gray-500 mt-20 text-lg">Loading cart...</div>
        ) : cart.length === 0 ? (
          // Empty Cart
          <div className="text-center mt-20">
            <p className="text-gray-400 text-6xl mb-4">🛒</p>
            <p className="text-gray-500 text-xl mb-2">Your cart is empty!</p>
            <Link href="/"
              className="mt-4 inline-block bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-lg font-medium">
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-6">

            {/* Cart Items */}
            <div className="flex-1 space-y-4">
              {cart.map((item) => (
                <div key={item.id}
                  className="bg-gray-800 text-yellow-100 rounded-xl shadow-lg border border-yellow-700 p-4 flex gap-4 items-center">


                  {/* Product Image */}
                  <div className="relative w-24 h-24 bg-gray-50 rounded-lg border overflow-hidden flex-shrink-0">
                    {item.image_url ? (
                      <Image
                        src={item.image_url}
                        alt={item.name}
                        fill
                        className="object-contain p-2"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = 'https://placehold.co/96x96?text=?';
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-300 text-2xl">
                        📦
                      </div>
                    )}
                  </div>

                  {/* Product Info */}
                  <div className="flex-1">
                    <Link href={`/product/${item.product_id}`}>
                      <h3 className="font-medium text-yellow-200 hover:text-yellow-400">
                        {item.name}
                      </h3>
                    </Link>
                    <p className="text-yellow-400 font-bold mt-1">
                      ₹{parseFloat(item.price).toLocaleString('en-IN')}
                    </p>

                    {/* Quantity Controls */}
                    <div className="flex items-center gap-3 mt-2">
                      <div className="flex items-center border rounded-lg overflow-hidden">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          disabled={updatingId === item.id}
                          className="px-3 py-1 bg-gray-700 hover:bg-gray-600 font-bold text-gray-200 disabled:opacity-50"
                        >
                          −
                        </button>
                        <span className="px-4 py-1 font-medium text-yellow-200">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          disabled={updatingId === item.id || item.quantity >= item.stock}
                          className="px-3 py-1 bg-gray-100 hover:bg-gray-200 font-bold text-gray-700 disabled:opacity-50"
                        >
                          +
                        </button>
                      </div>

                      <button
                        onClick={() => removeItem(item.id)}
                        disabled={updatingId === item.id}
                        className="text-red-300 hover:text-red-500 text-sm transition disabled:opacity-50"
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  {/* Item Total */}
                  <div className="text-right flex-shrink-0">
                    <p className="font-bold text-gray-900">
                      ₹{(parseFloat(item.price) * item.quantity).toLocaleString('en-IN')}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {item.quantity} × ₹{parseFloat(item.price).toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
              ))}

              {/* Continue Shopping */}
              <Link href="/"
                className="inline-block text-orange-500 hover:underline text-sm mt-2">
                ← Continue Shopping
              </Link>
            </div>

            {/* Order Summary */}
            <div className="lg:w-80">
              <div className="bg-gray-900 text-yellow-100 rounded-xl shadow-lg border border-yellow-700 p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Order Summary</h3>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal ({cart.length} item{cart.length !== 1 ? 's' : ''})</span>
                    <span>₹{subtotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Shipping</span>
                    <span className={shipping === 0 ? 'text-green-600 font-medium' : ''}>
                      {shipping === 0 ? 'FREE' : `₹${shipping}`}
                    </span>
                  </div>
                  {shipping === 0 && subtotal > 0 && (
                    <p className="text-green-600 text-xs">
                       You qualify for free shipping!
                    </p>
                  )}
                  {shipping > 0 && (
                    <p className="text-gray-400 text-xs">
                      Add ₹{(500 - subtotal).toLocaleString('en-IN')} more for free shipping
                    </p>
                  )}
                  <div className="border-t pt-3 flex justify-between font-bold text-gray-900 text-base">
                    <span>Total</span>
                    <span>₹{total.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {/* Checkout Button */}
                <button
                  onClick={() => router.push('/checkout')}
                  className="mt-6 w-full bg-yellow-500 hover:bg-yellow-600 text-black font-semibold py-3 rounded-xl transition text-base"
                >
                  Proceed to Checkout →
                </button>

                {/* Security note */}
                <p className="text-center text-xs text-gray-400 mt-3">
                  Secure checkout
                </p>
              </div>
            </div>

          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-black text-yellow-400 text-center py-6 mt-12 text-sm border-t border-yellow-700">
        <p>© 2024 Wizard Store. Built with Magic ✨ and a lil bit of Next.js + Node.js + PostgreSQL</p>
      </footer>
    </div>
  );
}