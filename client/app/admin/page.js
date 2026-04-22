// client/app/admin/page.js
'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalUsers: 0,
  });

  useEffect(() => {
  const token = localStorage.getItem('token');
  if (!token) {
    router.push('/login');
    return;
  } 

    const loadStats = async () => {
    try {
      const [productsRes, ordersRes] = await Promise.all([
        fetch('http://localhost:5000/api/products'),
        fetch('http://localhost:5000/api/orders', {
          headers: { authorization: token },
        }),
      ]);
      const products = await productsRes.json();
      const orders = await ordersRes.json();

      setStats({
        totalProducts: products.length,
        totalOrders: orders.length,
        totalUsers: 0,
      });
    } catch (err) {
      console.error(err);
    }
  };

   loadStats();
}, [router]);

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
              className="block px-4 py-2 rounded-lg bg-orange-100 text-orange-600 font-medium">
              📊 Dashboard
            </Link>
            <Link href="/admin/products"
              className="block px-4 py-2 rounded-lg hover:bg-gray-100 text-gray-700">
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
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            Dashboard Overview
          </h2>

          {/* Stat Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <StatCard title="Total Products" value={stats.totalProducts} color="bg-blue-500" icon="📦" />
            <StatCard title="Total Orders" value={stats.totalOrders} color="bg-green-500" icon="🛍️" />
            <StatCard title="Total Users" value={stats.totalUsers} color="bg-purple-500" icon="👥" />
          </div>

          {/* Quick Links */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link href="/admin/products"
              className="bg-white p-6 rounded-xl shadow hover:shadow-md transition border-l-4 border-blue-500">
              <h3 className="font-semibold text-lg">Manage Products</h3>
              <p className="text-gray-500 text-sm mt-1">Add, edit or delete products</p>
            </Link>
            <Link href="/admin/orders"
              className="bg-white p-6 rounded-xl shadow hover:shadow-md transition border-l-4 border-green-500">
              <h3 className="font-semibold text-lg">Manage Orders</h3>
              <p className="text-gray-500 text-sm mt-1">View and update order status</p>
            </Link>
          </div>
        </main>

      </div>
    </div>
  );
}

// Reusable Stat Card Component
function StatCard({ title, value, color, icon }) {
  return (
    <div className="bg-white rounded-xl shadow p-6 flex items-center gap-4">
      <div className={`${color} text-white text-3xl p-4 rounded-full`}>
        {icon}
      </div>
      <div>
        <p className="text-gray-500 text-sm">{title}</p>
        <p className="text-3xl font-bold text-gray-800">{value}</p>
      </div>
    </div>
  );
}