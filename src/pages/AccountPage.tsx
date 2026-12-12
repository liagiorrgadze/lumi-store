import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Package, User as UserIcon, Lock, LogOut, ShieldCheck, Check, AlertCircle } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import type { Order } from '../types';
import { ResilientImage } from '../components/ResilientImage';

type AccountTab = 'orders' | 'profile' | 'security';

export function AccountPage() {
  const { user, logout, updateProfile, changePassword } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<AccountTab>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  // Profile form state
  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [country, setCountry] = useState(user?.country || '');
  const [city, setCity] = useState(user?.city || '');
  const [address, setAddress] = useState(user?.address || '');
  const [profileMsg, setProfileMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    if (!user) return;
    setFirstName(user.firstName);
    setLastName(user.lastName);
    setPhone(user.phone);
    setCountry(user.country);
    setCity(user.city);
    setAddress(user.address);

    api
      .get<{ orders: Order[] }>('/orders/my')
      .then((res) => setOrders(res.data.orders))
      .catch(() => setOrders([]))
      .finally(() => setLoadingOrders(false));
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    setSavingProfile(true);
    try {
      await updateProfile({ firstName, lastName, phone, country, city, address });
      setProfileMsg({ type: 'ok', text: 'Profile information updated.' });
    } catch (err) {
      setProfileMsg({ type: 'err', text: err instanceof Error ? err.message : 'Unable to save changes' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMsg(null);
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ type: 'err', text: 'New passwords do not match.' });
      return;
    }
    setSavingPassword(true);
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordMsg({ type: 'ok', text: 'Password changed successfully.' });
    } catch (err) {
      setPasswordMsg({ type: 'err', text: err instanceof Error ? err.message : 'Unable to change password' });
    } finally {
      setSavingPassword(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-10 sm:py-14">
      <div className="border-b border-[#E7E3DA] pb-6 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-[#57534E] mb-2">Client Account</p>
          <h1 className="font-editorial text-4xl font-medium text-[#141413]">
            Welcome, {user.firstName} {user.lastName}
          </h1>
          <p className="text-xs text-[#57534E] mt-1">{user.email}</p>
        </div>

        <div className="flex items-center gap-3">
          {user.role === 'admin' && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#141413] text-[#FAF9F6] text-xs uppercase tracking-[0.1em] font-medium hover:bg-[#2A2927]"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Admin Dashboard</span>
            </Link>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#D4CFC4] bg-white text-xs uppercase tracking-[0.1em] font-medium text-[#141413] hover:border-[#141413]"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Account Navigation */}
        <aside className="lg:col-span-3 bg-white border border-[#E7E3DA] p-3 space-y-1">
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`w-full flex items-center gap-3 px-4 py-3 text-xs uppercase tracking-[0.1em] font-medium transition-colors ${
              activeTab === 'orders' ? 'bg-[#141413] text-[#FAF9F6]' : 'text-[#57534E] hover:text-[#141413]'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Order History</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`w-full flex items-center gap-3 px-4 py-3 text-xs uppercase tracking-[0.1em] font-medium transition-colors ${
              activeTab === 'profile' ? 'bg-[#141413] text-[#FAF9F6]' : 'text-[#57534E] hover:text-[#141413]'
            }`}
          >
            <UserIcon className="w-4 h-4" />
            <span>Profile &amp; Delivery</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('security')}
            className={`w-full flex items-center gap-3 px-4 py-3 text-xs uppercase tracking-[0.1em] font-medium transition-colors ${
              activeTab === 'security' ? 'bg-[#141413] text-[#FAF9F6]' : 'text-[#57534E] hover:text-[#141413]'
            }`}
          >
            <Lock className="w-4 h-4" />
            <span>Change Password</span>
          </button>
        </aside>

        {/* Tab Viewport */}
        <div className="lg:col-span-9">
          {activeTab === 'orders' && (
            <div className="space-y-6">
              <h2 className="font-editorial text-2xl font-medium text-[#141413]">Order History</h2>
              {loadingOrders ? (
                <div className="bg-white border border-[#E7E3DA] p-8 text-sm text-[#57534E]">
                  Loading your orders...
                </div>
              ) : orders.length === 0 ? (
                <div className="bg-white border border-[#E7E3DA] p-12 text-center">
                  <p className="font-editorial text-2xl text-[#141413] mb-2">No orders placed yet</p>
                  <p className="text-sm text-[#57534E] mb-6">
                    Once you complete a purchase, your order receipts and tracking details will appear here.
                  </p>
                  <Link
                    to="/catalog"
                    className="inline-block px-6 py-3 bg-[#141413] text-[#FAF9F6] text-xs uppercase tracking-[0.12em]"
                  >
                    Explore Collection
                  </Link>
                </div>
              ) : (
                orders.map((order) => (
                  <div key={order.id} className="bg-white border border-[#E7E3DA] p-6 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E7E3DA] pb-4">
                      <div>
                        <p className="font-mono text-sm font-medium text-[#141413]">{order.orderNumber}</p>
                        <p className="text-xs text-[#57534E] tabular-nums mt-0.5">
                          Placed on {new Date(order.createdAt).toLocaleDateString()} · {order.city}, {order.country}
                        </p>
                      </div>
                      <div className="flex items-center gap-6">
                        <span className="text-xs uppercase tracking-[0.1em] font-medium px-3 py-1 bg-[#F3F1EC] text-[#141413]">
                          {order.status}
                        </span>
                        <span className="text-base font-semibold text-[#141413] tabular-nums">
                          ${order.total.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {order.items.map((item) => (
                        <div key={item.id} className="flex items-center gap-4">
                          <div className="w-14 aspect-[3/4] bg-[#F3F1EC] shrink-0 overflow-hidden">
                            <ResilientImage
                              src={item.productImage}
                              alt={item.productName}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-[#141413] truncate">{item.productName}</p>
                            <p className="text-xs text-[#57534E]">
                              Size {item.size} · {item.color} · Qty {item.quantity}
                            </p>
                          </div>
                          <p className="text-sm font-medium text-[#141413] tabular-nums">
                            ${(item.unitPrice * item.quantity).toFixed(2)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'profile' && (
            <form onSubmit={handleProfileSave} className="bg-white border border-[#E7E3DA] p-6 sm:p-8 space-y-6">
              <h2 className="font-editorial text-2xl font-medium text-[#141413] border-b border-[#E7E3DA] pb-3">
                Profile &amp; Saved Delivery Address
              </h2>

              {profileMsg && (
                <div
                  className={`p-3.5 text-xs flex items-center gap-2 border ${
                    profileMsg.type === 'ok'
                      ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#166534]'
                      : 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]'
                  }`}
                >
                  {profileMsg.type === 'ok' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                  <span>{profileMsg.text}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs uppercase tracking-[0.08em] text-[#57534E] mb-1.5">First Name</label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#D4CFC4] bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#141413]"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.08em] text-[#57534E] mb-1.5">Last Name</label>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#D4CFC4] bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#141413]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs uppercase tracking-[0.08em] text-[#57534E] mb-1.5">Phone</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#D4CFC4] bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#141413]"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.08em] text-[#57534E] mb-1.5">Country</label>
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#D4CFC4] bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#141413]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs uppercase tracking-[0.08em] text-[#57534E] mb-1.5">City</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#D4CFC4] bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#141413]"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.08em] text-[#57534E] mb-1.5">Street Address</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#D4CFC4] bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#141413]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="px-7 py-3 bg-[#141413] text-[#FAF9F6] text-xs uppercase tracking-[0.12em] font-medium hover:bg-[#2A2927] disabled:opacity-50"
              >
                {savingProfile ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          )}

          {activeTab === 'security' && (
            <form onSubmit={handlePasswordSave} className="bg-white border border-[#E7E3DA] p-6 sm:p-8 space-y-5 max-w-xl">
              <h2 className="font-editorial text-2xl font-medium text-[#141413] border-b border-[#E7E3DA] pb-3">
                Change Password
              </h2>

              {passwordMsg && (
                <div
                  className={`p-3.5 text-xs flex items-center gap-2 border ${
                    passwordMsg.type === 'ok'
                      ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#166534]'
                      : 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]'
                  }`}
                >
                  {passwordMsg.type === 'ok' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                  <span>{passwordMsg.text}</span>
                </div>
              )}

              <div>
                <label className="block text-xs uppercase tracking-[0.08em] text-[#57534E] mb-1.5">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D4CFC4] bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#141413]"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.08em] text-[#57534E] mb-1.5">
                  New Password (min. 6 characters)
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D4CFC4] bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#141413]"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.08em] text-[#57534E] mb-1.5">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D4CFC4] bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#141413]"
                />
              </div>

              <button
                type="submit"
                disabled={savingPassword}
                className="px-7 py-3 bg-[#141413] text-[#FAF9F6] text-xs uppercase tracking-[0.12em] font-medium hover:bg-[#2A2927] disabled:opacity-50"
              >
                {savingPassword ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
