import React, { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { ShoppingCart, LogOut, Package, Search, User, Upload, Trash2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { apiFetch } from '../lib/api.js';
import { useEffect } from 'react';

export default function Navbar() {
  const [, setLocation] = useLocation();
  const { user, isAuthenticated, logout } = useAuth();
  const [search, setSearch] = useState('');
  const [cartCount, setCartCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setCartCount(0);
      return;
    }
    apiFetch('/cart')
      .then((cart) => setCartCount(cart.itemCount))
      .catch(() => setCartCount(0));
  }, [isAuthenticated]);

  function handleSearch(e) {
    e.preventDefault();
    if (search.trim()) {
      setLocation(`/?search=${encodeURIComponent(search.trim())}`);
    } else {
      setLocation('/');
    }
  }

  function handleLogout() {
    logout();
    setLocation('/');
  }

  return (
    <nav className="sticky top-0 z-50 bg-white border-b shadow-sm">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="text-xl font-bold text-slate-800 tracking-tight">
          SimpleCart
        </Link>

        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="search"
            placeholder="Search products..."
            className="w-full pl-9 pr-4 py-2 rounded-lg bg-gray-100 border border-transparent focus:border-slate-300 focus:bg-white outline-none text-sm transition-all"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </form>

        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <>
              <div className="relative">
                <button
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                  title="Profile"
                >
                  {user?.profilePic ? (
                    <img
                      src={user.profilePic}
                      alt={user.name}
                      className="h-8 w-8 rounded-full object-cover"
                    />
                  ) : (
                    <User className="h-5 w-5 text-gray-600" />
                  )}
                </button>
                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-xl border border-gray-100 overflow-hidden">
                    <div className="p-4 border-b border-gray-100">
                      <p className="font-semibold text-slate-800">{user?.name}</p>
                      <p className="text-xs text-gray-500">{user?.email}</p>
                    </div>
                    <div className="py-1">
                      <Link href="/profile">
                        <button
                          onClick={() => setMenuOpen(false)}
                          className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-gray-100"
                        >
                          Profile
                        </button>
                      </Link>
                      <Link href="/orders">
                        <button
                          onClick={() => setMenuOpen(false)}
                          className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-gray-100"
                        >
                          Orders
                        </button>
                      </Link>
                      <div className="border-t border-gray-100 mt-1 pt-1">
                        <button
                          onClick={handleLogout}
                          className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-gray-100"
                        >
                          Logout
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <Link href="/cart">
                <button className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors" title="Cart">
                  <ShoppingCart className="h-5 w-5 text-gray-600" />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-slate-700 text-white text-[10px] flex items-center justify-center font-bold">
                      {cartCount}
                    </span>
                  )}
                </button>
              </Link>
            </>
          ) : (
            <>
              <Link href="/login">
                <button className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-gray-100 rounded-lg transition-colors">
                  Log in
                </button>
              </Link>
              <Link href="/register">
                <button className="px-4 py-2 text-sm font-medium text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors">
                  Register
                </button>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
