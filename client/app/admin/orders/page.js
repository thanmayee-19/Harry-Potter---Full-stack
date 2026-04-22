// client/app/admin/orders/page.js
'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null); // tracks which order is being updated

  // ─── Fetch All Orders ────────────────────────────────
  const fetchOrders = useCallback(async (token) => {
    try {
      const res = await fetch('http://localhost:5000/api/orders', {
        headers: { authorization: token },
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message);
        return;
      }
      setOrders(data);
    } catch (err) {
      setError('Failed to fetch orders!');
    } finally {
      setLoading(false);
    }
  }, []);

  // ─── Auth Check + Fetch on Load ─────────────────────
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    fetchOrders(token);
  }, [router, fetchOrders]);

  // ─── Update Order Status ─────────────────────────────
  const updateStatus = async (orderId, newStatus) => {
    const token = localStorage.getItem('token');
    setUpdatingId(orderId); // show loading on that specific row

    try {
      const res = await fetch(`http://localhost:5000/api/orders/${orderId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          authorization: token,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message);
        return;
      }

      // Update the order in the list without refetching
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, status: newStatus } : order
        )
      );
    } catch (err) {
      alert('Failed to update order status!');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    router.push('/login');
  };

  // ─── Status Badge Color ──────────────────────────────
  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':   return 'bg-yellow-100 text-yellow-700';
      case 'shipped':   return 'bg-blue-100 text-blue-700';
      case 'delivered': return 'bg-green-100 text-green-700';
      case 'cancelled': return 'bg-red-100 text-red-700';
      default:          return 'bg-gray-100 text-gray-700';
    }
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
              className="block px-4 py-2 rounded-lg hover:bg-gray-100 text-gray-700">
              📦 Products
            </Link>
            <Link href="/admin/orders"
              className="block px-4 py-2 rounded-lg bg-orange-100 text-orange-600 font-medium">
              🛍️ Orders
            </Link>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            🛍️ Orders Management
          </h2>

          {/* Error Message */}
          {error && (
            <div className="bg-red-100 text-red-600 p-3 rounded mb-4">
              {error}
            </div>
          )}

          {/* Loading State */}
          {loading ? (
            <div className="text-center text-gray-500 mt-20 text-lg">
              Loading orders...
            </div>
          ) : orders.length === 0 ? (
            // Empty State
            <div className="text-center text-gray-400 mt-20 text-lg">
              No orders found yet! 🛒
            </div>
          ) : (
            // Orders Table
            <div className="bg-white rounded-xl shadow overflow-hidden">
              <table className="w-full text-sm">

                {/* Table Header */}
                <thead className="bg-gray-800 text-white">
                <tr>
                <th className="px-4 py-3 text-left">Order ID</th>
                <th className="px-4 py-3 text-left">Customer</th>
                <th className="px-4 py-3 text-left">Email</th>
                <th className="px-4 py-3 text-left">Address</th> 
                <th className="px-4 py-3 text-left">Total</th>
                <th className="px-4 py-3 text-left">Date</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Update Status</th>
                </tr>
                </thead>

                {/* Table Body */}
                <tbody>
                  {orders.map((order, index) => (
                    <tr
                      key={order.id}
                      className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
                    >
                      {/* Order ID */}
                      <td className="px-4 py-3 font-medium text-gray-700">
                        #{order.id}
                      </td>

                      {/* Customer Name */}
                      <td className="px-4 py-3 text-gray-700">
                        {order.name}
                      </td>

                      {/* Customer Email */}
                      <td className="px-4 py-3 text-gray-500">
                        {order.email}
                      </td>
      
                      <td className="px-4 py-3 text-gray-500 text-xs max-w-xs">
                        <p className="font-medium text-gray-700">
                          {order.full_name || 'N/A'}
                        </p>
                        <p>{order.phone || ''}</p>
                        <p className="truncate">{order.address || 'No address provided'}</p>
                      </td>

                      {/* Order Total */}
                      <td className="px-4 py-3 font-semibold text-gray-800">
                        ₹{parseFloat(order.total).toLocaleString('en-IN')}
                      </td>

                      {/* Order Date */}
                      <td className="px-4 py-3 text-gray-500">
                        {new Date(order.created_at).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>

                      {/* Status Badge */}
                      <td className="px-4 py-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${getStatusColor(order.status)}`}>
                          {order.status}
                        </span>
                      </td>

                      {/* Status Dropdown */}
                      <td className="px-4 py-3">
                        <select
                          value={order.status}
                          disabled={updatingId === order.id}
                          onChange={(e) => updateStatus(order.id, e.target.value)}
                          className="border rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 disabled:opacity-50"
                        >
                          <option value="pending">Pending</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                        {updatingId === order.id && (
                          <span className="ml-2 text-xs text-gray-400">
                            Updating...
                          </span>
                        )}
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Orders Summary */}
          {!loading && orders.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
              <SummaryCard
                label="Total Orders"
                value={orders.length}
                color="bg-blue-500"
              />
              <SummaryCard
                label="Pending"
                value={orders.filter(o => o.status === 'pending').length}
                color="bg-yellow-500"
              />
              <SummaryCard
                label="Shipped"
                value={orders.filter(o => o.status === 'shipped').length}
                color="bg-blue-400"
              />
              <SummaryCard
                label="Delivered"
                value={orders.filter(o => o.status === 'delivered').length}
                color="bg-green-500"
              />
            </div>
          )}

        </main>
      </div>
    </div>
  );
}

// ─── Summary Card Component ──────────────────────────
function SummaryCard({ label, value, color }) {
  return (
    <div className={`${color} text-white rounded-xl p-4 text-center shadow`}>
      <p className="text-3xl font-bold">{value}</p>
      <p className="text-sm mt-1 opacity-90">{label}</p>
    </div>
  );
}