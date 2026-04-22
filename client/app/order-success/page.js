// client/app/order-success/page.js
'use client';

import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Suspense } from 'react';

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white rounded-xl shadow-lg p-10 max-w-md w-full text-center">

        {/* Success Icon */}
        <div className="text-6xl mb-4">🎉</div>

        <h1 className="text-2xl font-bold text-gray-800 mb-2">
          Order Placed Successfully!
        </h1>
        <p className="text-gray-500 mb-4">
          Thank you for your purchase. Your order is being processed.
        </p>

        {orderId && (
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 mb-6">
            <p className="text-sm text-gray-600">Order ID</p>
            <p className="font-bold text-orange-600 text-lg">#{orderId}</p>
          </div>
        )}

        <div className="space-y-3">
          <Link href="/"
            className="block w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2 rounded-lg transition">
            Continue Shopping
          </Link>
        </div>

        <p className="text-xs text-gray-400 mt-4">
          Have a happy time shopping from our website.
        </p>
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <OrderSuccessContent />
    </Suspense>
  );
}