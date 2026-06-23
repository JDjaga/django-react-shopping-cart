import React, { useState, useEffect } from 'react';
import { useRoute, useLocation } from 'wouter';
import { ShoppingCart, ArrowLeft } from 'lucide-react';
import { apiFetch } from '../lib/api.js';
import { useAuth } from '../contexts/AuthContext.jsx';

export default function ProductDetail() {
  const [, params] = useRoute('/products/:id');
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!params?.id) return;
    apiFetch(`/products/${params.id}`)
      .then(setProduct)
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [params?.id]);

  async function handleAddToCart() {
    if (!isAuthenticated) {
      setLocation('/login');
      return;
    }
    setAdding(true);
    try {
      await apiFetch('/cart/items', {
        method: 'POST',
        body: JSON.stringify({ productId: product.id, quantity }),
      });
      setMessage('Added to cart!');
      setTimeout(() => setMessage(''), 2500);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setAdding(false);
    }
  }

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-16 text-center text-gray-400">Loading...</div>;
  if (!product) return <div className="max-w-4xl mx-auto px-4 py-16 text-center text-gray-400">Product not found.</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <button onClick={() => setLocation('/')} className="flex items-center gap-2 text-sm text-gray-500 hover:text-slate-800 mb-8 transition-colors">
        <ArrowLeft className="h-4 w-4" /> Back to products
      </button>

      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden flex flex-col md:flex-row">
        <div className="md:w-1/2 aspect-square bg-stone-100 flex items-center justify-center text-stone-400">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
          ) : (
            <span className="text-sm">No Image</span>
          )}
        </div>
        <div className="md:w-1/2 p-8 flex flex-col justify-between">
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-widest mb-2">{product.category}</p>
            <h1 className="text-2xl font-bold text-slate-800 mb-3">{product.name}</h1>
            <p className="text-gray-500 leading-relaxed mb-6">{product.description}</p>
            <p className="text-3xl font-bold text-slate-800">${product.price.toFixed(2)}</p>
          </div>
          <div className="mt-8 space-y-4">
            <div className="flex items-center gap-3">
              <label className="text-sm font-medium text-gray-600">Qty:</label>
              <div className="flex items-center border border-stone-300 rounded-lg overflow-hidden">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-3 py-2 hover:bg-stone-100 text-slate-700">−</button>
                <span className="px-4 py-2 text-sm font-medium">{quantity}</span>
                <button onClick={() => setQuantity(quantity + 1)} className="px-3 py-2 hover:bg-stone-100 text-slate-700">+</button>
              </div>
            </div>
            <button
              onClick={handleAddToCart}
              disabled={adding}
              className="w-full flex items-center justify-center gap-2 py-3 bg-slate-800 text-white font-medium rounded-xl hover:bg-slate-700 disabled:opacity-50 transition-colors"
            >
              <ShoppingCart className="h-5 w-5" />
              {adding ? 'Adding...' : 'Add to Cart'}
            </button>
            {message && <p className="text-center text-sm text-green-600 font-medium">{message}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
