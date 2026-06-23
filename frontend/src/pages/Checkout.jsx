import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { apiFetch } from '../lib/api.js';
import { useAuth } from '../contexts/AuthContext.jsx';

export default function Checkout() {
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState(null);
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated) { setLocation('/login'); return; }
    apiFetch('/cart').then(setCart).catch(() => {});
  }, [isAuthenticated]);

  async function handlePlaceOrder(e) {
    e.preventDefault();
    if (!address.trim()) return setError('Please enter a shipping address.');
    setLoading(true);
    setError('');
    try {
      const order = await apiFetch('/orders', {
        method: 'POST',
        body: JSON.stringify({ shippingAddress: address }),
      });
      setLocation(`/orders/${order.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-slate-800 mb-8">Checkout</h1>

      {cart && (
        <div className="bg-white rounded-xl border border-stone-200 p-5 mb-6">
          <h2 className="font-semibold text-slate-700 mb-3">Order Summary</h2>
          <div className="space-y-2 text-sm text-gray-600">
            {cart.items.map((item) => (
              <div key={item.productId} className="flex justify-between">
                <span>{item.productName} × {item.quantity}</span>
                <span>${item.subtotal.toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="border-t mt-3 pt-3 flex justify-between font-bold text-slate-800">
            <span>Total</span>
            <span>${cart.total.toFixed(2)}</span>
          </div>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="bg-white rounded-xl border border-stone-200 p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Shipping Address</label>
          <textarea
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            rows={3}
            placeholder="Enter your full shipping address"
            className="w-full border border-stone-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-slate-500 resize-none"
          />
        </div>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-slate-800 text-white font-medium rounded-xl hover:bg-slate-700 disabled:opacity-50 transition-colors"
        >
          {loading ? 'Placing Order...' : 'Place Order'}
        </button>
      </form>
    </div>
  );
}
