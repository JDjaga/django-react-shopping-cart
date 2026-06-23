import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { Trash2, Plus, Minus } from 'lucide-react';
import { apiFetch } from '../lib/api.js';
import { useAuth } from '../contexts/AuthContext.jsx';

export default function Cart() {
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);

  function fetchCart() {
    apiFetch('/cart').then(setCart).catch(() => setCart({ items: [], total: 0, itemCount: 0 })).finally(() => setLoading(false));
  }

  useEffect(() => {
    if (!isAuthenticated) { setLocation('/login'); return; }
    fetchCart();
  }, [isAuthenticated]);

  async function updateQty(productId, qty) {
    const updated = await apiFetch(`/cart/items/${productId}`, {
      method: 'PATCH',
      body: JSON.stringify({ quantity: qty }),
    });
    setCart(updated);
  }

  async function removeItem(productId) {
    const updated = await apiFetch(`/cart/items/${productId}`, { method: 'DELETE' });
    setCart(updated);
  }

  if (loading) return <div className="max-w-3xl mx-auto px-4 py-16 text-center text-gray-400">Loading cart...</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-slate-800 mb-8">Your Cart</h1>

      {cart?.items?.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-400 mb-4">Your cart is empty.</p>
          <Link href="/">
            <button className="px-6 py-2 bg-slate-800 text-white rounded-xl hover:bg-slate-700 transition-colors text-sm font-medium">
              Browse Products
            </button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {cart.items.map((item) => (
            <div key={item.productId} className="bg-white rounded-xl border border-stone-200 p-4 flex items-center gap-4">
              <div className="w-16 h-16 bg-stone-100 rounded-lg flex items-center justify-center text-xs text-stone-400 overflow-hidden shrink-0">
                {item.imageUrl ? <img src={item.imageUrl} alt={item.productName} className="w-full h-full object-cover" /> : 'No img'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-slate-800 truncate">{item.productName}</p>
                <p className="text-sm text-gray-500">${item.price.toFixed(2)} each</p>
              </div>
              <div className="flex items-center border border-stone-200 rounded-lg overflow-hidden">
                <button onClick={() => updateQty(item.productId, item.quantity - 1)} className="px-2 py-1.5 hover:bg-stone-100 text-slate-700">
                  <Minus className="h-3 w-3" />
                </button>
                <span className="px-3 py-1.5 text-sm font-medium">{item.quantity}</span>
                <button onClick={() => updateQty(item.productId, item.quantity + 1)} className="px-2 py-1.5 hover:bg-stone-100 text-slate-700">
                  <Plus className="h-3 w-3" />
                </button>
              </div>
              <p className="font-bold text-slate-800 w-20 text-right">${item.subtotal.toFixed(2)}</p>
              <button onClick={() => removeItem(item.productId)} className="text-gray-400 hover:text-red-500 transition-colors ml-2">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}

          <div className="bg-white rounded-xl border border-stone-200 p-6 mt-6">
            <div className="flex justify-between items-center mb-4">
              <span className="text-gray-600">Total</span>
              <span className="text-2xl font-bold text-slate-800">${cart.total.toFixed(2)}</span>
            </div>
            <button
              onClick={() => setLocation('/checkout')}
              className="w-full py-3 bg-slate-800 text-white font-medium rounded-xl hover:bg-slate-700 transition-colors"
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
