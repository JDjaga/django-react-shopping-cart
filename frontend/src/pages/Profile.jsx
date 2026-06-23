import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { User, Upload, Trash2, Package, CheckCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { apiFetch } from '../lib/api.js';

export default function Profile() {
  const [, setLocation] = useLocation();
  const { user, isAuthenticated, logout, updateUser } = useAuth();
  const [name, setName] = useState('');
  const [profilePic, setProfilePic] = useState('');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setLocation('/login');
      return;
    }
    setName(user?.name || '');
    setProfilePic(user?.profilePic || '');
    fetchOrders();
  }, [isAuthenticated, user]);

  async function fetchOrders() {
    try {
      const data = await apiFetch('/orders');
      setOrders(data);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }

  function handleImageUpload(e) {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePic(reader.result);
      };
      reader.readAsDataURL(file);
    }
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const updatedUser = await apiFetch('/me', {
        method: 'PATCH',
        body: JSON.stringify({ name, profilePic }),
      });
      updateUser(updatedUser);
      setMessage('Profile updated successfully!');
    } catch (err) {
      setMessage(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAccount() {
    if (!deleteConfirm) {
      setDeleteConfirm(true);
      return;
    }
    try {
      await apiFetch('/me', { method: 'DELETE' });
      logout();
      setLocation('/');
    } catch (err) {
      setMessage(err.message || 'Failed to delete account');
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center text-gray-500">
        Loading...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-slate-800 mb-8">My Profile</h1>

      {message && (
        <div className={`mb-4 p-3 rounded-lg text-sm ${message.includes('successfully') ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
          {message}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-white rounded-xl border border-stone-200 p-6">
          <h2 className="font-semibold text-slate-700 mb-4">Profile Information</h2>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="flex flex-col items-center mb-4">
              <div className="relative">
                {profilePic ? (
                  <img
                    src={profilePic}
                    alt={name}
                    className="h-24 w-24 rounded-full object-cover border-2 border-stone-200"
                  />
                ) : (
                  <div className="h-24 w-24 rounded-full bg-stone-100 flex items-center justify-center border-2 border-stone-200">
                    <User className="h-10 w-10 text-stone-400" />
                  </div>
                )}
                <label className="absolute bottom-0 right-0 bg-slate-800 text-white p-1 rounded-full cursor-pointer hover:bg-slate-700">
                  <Upload className="h-4 w-4" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:outline-none focus:border-slate-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50 text-stone-500"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 disabled:opacity-50 transition-colors"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-stone-200">
            <h3 className="text-sm font-medium text-red-600 mb-2">Danger Zone</h3>
            <button
              onClick={handleDeleteAccount}
              className="flex items-center gap-2 w-full px-4 py-2 border border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
            >
              <Trash2 className="h-4 w-4" />
              {deleteConfirm ? 'Click again to confirm deletion' : 'Delete Account'}
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-stone-200 p-6">
          <h2 className="font-semibold text-slate-700 mb-4 flex items-center gap-2">
            <Package className="h-5 w-5" />
            Order History
          </h2>
          {orders.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No orders yet</p>
          ) : (
            <div className="space-y-4 max-h-[500px] overflow-y-auto">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="border border-stone-200 rounded-lg p-4"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-medium text-slate-800">Order #{order.id}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-50 text-green-700 rounded-full text-xs font-medium">
                      <CheckCircle className="h-3 w-3" />
                      {order.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">
                    Total: ${order.total.toFixed(2)}
                  </p>
                  <div className="space-y-1">
                    {order.items?.map((item, idx) => (
                      <p key={idx} className="text-xs text-gray-500">
                        {item.productName} × {item.quantity}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
