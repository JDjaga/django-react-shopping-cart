import React, { useState, useEffect } from 'react';
import { useRoute, useLocation, Link } from 'wouter';
import { ArrowLeft } from 'lucide-react';
import { apiFetch } from '../lib/api.js';
import { useAuth } from '../contexts/AuthContext.jsx';

export default function OrderDetail() {
  const [, params] = useRoute('/orders/:id');
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) { setLocation('/login'); return; }
    apiFetch(`/orders/${params?.id}`).then(setOrder).catch(() => setOrder(null)).finally(() => setLoading(false));
  }, [isAuthenticated, params?.id]);

  if (loading) return <div className="max-w-2xl mx-auto px-4 py-16 text-center text-gray-400">Loading...</div>;
  if (!order) return <div className="max-w-2xl mx-auto px-4 py-16 text-center text-gray-400">Order not found.</div>;

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <Link href="/orders">
        <button className="flex items-center gap-2 text-sm text-gray-500 hover:text-slate-800 mb-8 transition-colors">
          <ArrowLeft className="h-4 w-4" /> Back to orders
        </button>
      </Link>

      <div className="bg-white rounded-2xl border border-stone-200 p-6">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-xl font-bold text-slate-800">Order #{order.id}</h1>
            <p className="text-sm text-gray-400 mt-1">{new Date(order.createdAt).toLocaleDateString()}</p>
          </div>
          <span className="px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-700 capitalize">
            {order.status}
          </span>
        </div>

        <div className="border-t border-stone-100 pt-5 mb-5">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Items</h2>
          <div className="space-y-3">
            {order.items.map((item, i) => (
              <div key={i} className="flex justify-between items-center">
                <div>
                  <p className="font-medium text-slate-800">{item.productName}</p>
                  <p className="text-sm text-gray-400">${item.price.toFixed(2)} × {item.quantity}</p>
                </div>
                <span className="font-semibold text-slate-800">${item.subtotal.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-stone-100 pt-4 flex justify-between font-bold text-slate-800 text-lg">
          <span>Total</span>
          <span>${order.total.toFixed(2)}</span>
        </div>

        <div className="border-t border-stone-100 pt-4 mt-4">
          <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Shipping Address</p>
          <p className="text-slate-700 text-sm">{order.shippingAddress}</p>
        </div>
      </div>
    </div>
  );
}
