// client/app/checkout/page.js
'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function CheckoutPage() {
  const router = useRouter();
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [user, setUser] = useState(null);
  const [address, setAddress] = useState({
    fullName: '', phone: '', street: '',
    city: '', state: '', pincode: ''
  });

  const fetchCart = useCallback(async (token) => {
    try {
      const res = await fetch('http://localhost:5000/api/cart', {
        headers: { authorization: token },
      });
      const data = await res.json();
      if (data.length === 0) {
        router.push('/cart');
        return;
      }
      setCart(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [router]);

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

  // ─── Calculate Totals ────────────────────────────
  const subtotal = cart.reduce(
    (sum, item) => sum + parseFloat(item.price) * item.quantity, 0
  );
  const shipping = subtotal > 500 ? 0 : 40;
  const total = subtotal + shipping;

  // ─── Place Order ─────────────────────────────────
  const handlePlaceOrder = async () => {
    const token = localStorage.getItem('token');

    // Validate address
    if (!address.fullName || !address.phone || !address.street ||
        !address.city || !address.state || !address.pincode) {
      alert('Please fill in all address fields!');
      return;
    }

    setPlacing(true);
    try {
      const res = await fetch('http://localhost:5000/api/checkout/place-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          authorization: token,
        },
        body: JSON.stringify({
          address,
          cartItems: cart,
          totalAmount: total,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        // ✅ Order placed! Redirect to success page
        router.push(`/order-success?orderId=${data.orderId}`);
      } else {
        alert(data.message || ' Failed to place order!');
      }
    } catch (err) {
      alert('Something went wrong!');
    } finally {
      setPlacing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Navbar */}
      <nav className="bg-gray-900 text-white px-6 py-3 flex items-center justify-between">
        <Link href="/">
          <h1 className="text-2xl font-bold text-orange-400">amazon</h1>
        </Link>
        <p className="text-sm text-gray-400">🔒 Secure Checkout</p>
      </nav>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">💳 Checkout</h2>

        <div className="flex flex-col lg:flex-row gap-6">

          {/* Left — Address Form */}
          <div className="flex-1 bg-white rounded-xl shadow p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              📍 Delivery Address
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Full Name</label>
                <input type="text" placeholder="John Doe"
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                  value={address.fullName}
                  onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Phone Number</label>
                <input type="tel" placeholder="9876543210"
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                  value={address.phone}
                  onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm text-gray-600 mb-1">Street Address</label>
                <input type="text" placeholder="123 Main Street, Apartment 4B"
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                  value={address.street}
                  onChange={(e) => setAddress({ ...address, street: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">City</label>
                <input type="text" placeholder="Bengaluru"
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                  value={address.city}
                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">State</label>
                <input type="text" placeholder="Karnataka"
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                  value={address.state}
                  onChange={(e) => setAddress({ ...address, state: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Pincode</label>
                <input type="text" placeholder="560001"
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                  value={address.pincode}
                  onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                />
              </div>
            </div>

            {/* COD Notice */}
            <div className="mt-6 bg-orange-50 border border-orange-200 rounded-lg p-4 flex items-center gap-3">
              <span className="text-2xl">🚚</span>
              <div>
                <p className="font-semibold text-orange-700 text-sm">Cash on Delivery</p>
                <p className="text-orange-600 text-xs mt-0.5">
                  Pay when your order arrives at your doorstep
                </p>
              </div>
            </div>
          </div>

          {/* Right — Order Summary */}
          <div className="lg:w-80">
            <div className="bg-white rounded-xl shadow p-6 sticky top-20">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Order Summary</h3>

              {/* Items List */}
              <div className="space-y-3 mb-4 max-h-48 overflow-y-auto">
                {cart.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-gray-600 line-clamp-1 flex-1 mr-2">
                      {item.name} × {item.quantity}
                    </span>
                    <span className="font-medium text-gray-800 flex-shrink-0">
                      ₹{(parseFloat(item.price) * item.quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="border-t pt-3 space-y-2 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span className={shipping === 0 ? 'text-green-600 font-medium' : ''}>
                    {shipping === 0 ? 'FREE' : `₹${shipping}`}
                  </span>
                </div>
                {shipping === 0 && (
                  <p className="text-green-600 text-xs">🎉 You qualify for free shipping!</p>
                )}
                <div className="flex justify-between font-bold text-gray-900 text-base border-t pt-2">
                  <span>Total</span>
                  <span>₹{total.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Place Order Button */}
              <button
                onClick={handlePlaceOrder}
                disabled={placing}
                className="mt-5 w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition text-base"
              >
                {placing ? '⏳ Placing Order...' : '🛒 Place Order'}
              </button>

              <p className="text-center text-xs text-gray-400 mt-2">
                Cash on Delivery — Pay when it arrives!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}