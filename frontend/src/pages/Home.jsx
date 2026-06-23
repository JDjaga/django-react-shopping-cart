import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { apiFetch } from '../lib/api.js';

export default function Home() {
  const [location] = useLocation();
  const searchQuery = new URLSearchParams(location.split('?')[1]).get('search') || '';
  const [activeCategory, setActiveCategory] = useState('');
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/categories').then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (searchQuery) params.set('search', searchQuery);
    if (activeCategory) params.set('category', activeCategory);
    apiFetch(`/products?${params}`)
      .then((data) => setProducts(data.products || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [searchQuery, activeCategory]);

  return (
    <div className="min-h-screen">
      {!searchQuery && !activeCategory && (
        <section className="bg-stone-100 border-b py-20 text-center">
          <div className="max-w-xl mx-auto px-4">
            <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-4 leading-tight">
              Everyday essentials,<br />beautifully simple.
            </h1>
            <p className="text-gray-500 text-lg">
              A curated collection of modern goods. Built with care by jaga.
            </p>
          </div>
        </section>
      )}

      <div className="max-w-6xl mx-auto px-4 py-10 flex flex-col md:flex-row gap-8">
        <aside className="w-full md:w-56 shrink-0">
          <h2 className="font-semibold text-sm uppercase tracking-widest text-gray-400 mb-4">Categories</h2>
          <div className="flex flex-wrap md:flex-col gap-2">
            <button
              onClick={() => setActiveCategory('')}
              className={`text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeCategory === '' ? 'bg-slate-800 text-white' : 'hover:bg-stone-200 text-slate-700'}`}
            >
              All Products
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.slug)}
                className={`text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeCategory === cat.slug ? 'bg-slate-800 text-white' : 'hover:bg-stone-200 text-slate-700'}`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </aside>

        <div className="flex-1">
          {searchQuery && (
            <h2 className="text-xl font-semibold text-slate-700 mb-6">Results for "{searchQuery}"</h2>
          )}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="bg-stone-200 rounded-xl h-64 animate-pulse" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 text-gray-400">No products found.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <Link key={product.id} href={`/products/${product.id}`}>
                  <div className="bg-white rounded-xl border border-stone-200 hover:shadow-md transition-all cursor-pointer group overflow-hidden flex flex-col h-full">
                    <div className="aspect-[4/3] bg-stone-100 flex items-center justify-center text-stone-400 text-sm overflow-hidden">
                      {product.imageUrl ? (
                        <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      ) : (
                        <span>No Image</span>
                      )}
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">{product.category}</p>
                        <h3 className="font-semibold text-slate-800 line-clamp-1">{product.name}</h3>
                        <p className="text-sm text-gray-500 mt-1 line-clamp-2">{product.description}</p>
                      </div>
                      <div className="flex justify-between items-center mt-3">
                        <span className="font-bold text-slate-800">${product.price.toFixed(2)}</span>
                        {product.stock < 10 && product.stock > 0 && (
                          <span className="text-xs text-orange-500 font-medium">Only {product.stock} left</span>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
