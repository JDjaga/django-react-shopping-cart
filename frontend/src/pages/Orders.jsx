import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { apiFetch } from '../lib/api.js';
import { useAuth } from '../contexts/AuthContext.jsx';

const STATUS_COLORS = {
  confirmed: 'bg-green-100 text-green-700',
  pending: 'bg-yellow-100 text-yellow-700',
  shipped: 'bg-blue-100 text-blue-700',
  delivered: 'bg-purple-100 text-purple-700',
};

export default function Orders() {
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) { setLocation('/login'); return; }
    apiFetch('/orders').then(setOrders).catch(() => setOrders([])).finally(() => setLoading(false));
  }, [isAuthenticated]);

  if (loading) return <div className="max-w-3xl mx-auto px-4 py-16 text-center text-gray-400">Loading orders...</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-slate-800 mb-8">Order History</h1>

      {orders.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-400 mb-4">No orders yet.</p>
          <Link href="/">
            <button className="px-6 py-2 bg-slate-800 text-white rounded-xl hover:bg-slate-700 text-sm font-medium transition-colors">
              Start Shopping
            </button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link key={order.id} href={`/orders/${order.id}`}>
              <div className="bg-white rounded-xl border border-stone-200 p-5 hover:shadow-sm transition-all cursor-pointer flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-800">Order #{order.id}</p>
                  <p className="text-sm text-gray-400 mt-0.5">{new Date(order.createdAt).toLocaleDateString()}</p>
                  <p className="text-sm text-gray-500 mt-1">{order.items.length} item{order.items.length !== 1 ? 's' : ''}</p>
                </div>
                <div className="text-right flex flex-col items-end gap-2">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-600'}`}>
                    {order.status}
                  </span>
                  <span className="font-bold text-slate-800">${order.total.toFixed(2)}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
