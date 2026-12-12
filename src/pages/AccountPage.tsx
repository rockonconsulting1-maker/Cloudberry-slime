import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, LogOut, RotateCcw, Save } from 'lucide-react';
import { CartItem, Order, PageRoute, UserAccount } from '../types';
import { authService, formatCad, orderService } from '../services/storage';
import { CountrySearchInput } from '../components/CountrySearchInput';

interface AccountPageProps {
  currentUser: UserAccount | null;
  onAuthChange: (user: UserAccount | null) => void;
  onBuyAgain: (items: CartItem[]) => void;
  onShowToast: (message: string, tone?: 'calm' | 'error') => void;
  onNavigate: (route: PageRoute) => void;
}

export const AccountPage: React.FC<AccountPageProps> = ({
  currentUser,
  onAuthChange,
  onBuyAgain,
  onShowToast,
  onNavigate,
}) => {
  const [authTab, setAuthTab] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Profile editing state
  const [editName, setEditName] = useState(currentUser?.name ?? '');
  const [editPhone, setEditPhone] = useState(currentUser?.phone ?? '');
  const [editCountry, setEditCountry] = useState(
    currentUser?.savedAddress?.country ?? ''
  );
  const [editCity, setEditCity] = useState(currentUser?.savedAddress?.city ?? '');
  const [editStreet, setEditStreet] = useState(currentUser?.savedAddress?.street ?? '');
  const [editPostal, setEditPostal] = useState(
    currentUser?.savedAddress?.postalCode ?? ''
  );
  const [editBoxNumber, setEditBoxNumber] = useState(
    currentUser?.savedAddress?.boxNumber ?? currentUser?.savedAddress?.apartment ?? ''
  );

  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  const orders: Order[] = useMemo(() => {
    if (!currentUser) return [];
    return orderService.getOrdersForUser(currentUser.id, currentUser.email);
  }, [currentUser]);

  const syncProfileForm = (user: UserAccount) => {
    setEditName(user.name);
    setEditPhone(user.phone ?? '');
    setEditCountry(user.savedAddress?.country ?? '');
    setEditCity(user.savedAddress?.city ?? '');
    setEditStreet(user.savedAddress?.street ?? '');
    setEditPostal(user.savedAddress?.postalCode ?? '');
    setEditBoxNumber(
      user.savedAddress?.boxNumber ?? user.savedAddress?.apartment ?? ''
    );
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (authTab === 'signup') {
      const res = authService.signUp({ name, email, password });
      if (!res.ok) {
        setAuthError(res.error);
        return;
      }
      onAuthChange(res.user);
      syncProfileForm(res.user);
      onShowToast(`Welcome to Cloudberry, ${res.user.name}`);
      setPassword('');
    } else {
      const res = authService.logIn({ email, password });
      if (!res.ok) {
        setAuthError(res.error);
        return;
      }
      onAuthChange(res.user);
      syncProfileForm(res.user);
      onShowToast(`Signed in as ${res.user.name}`);
      setPassword('');
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    const updated = authService.updateProfile(currentUser.id, {
      name: editName,
      phone: editPhone,
      savedAddress: {
        country: editCountry.trim(),
        city: editCity.trim(),
        street: editStreet.trim(),
        postalCode: editPostal.trim().toUpperCase(),
        boxNumber: editBoxNumber.trim(),
      },
    });
    if (updated) {
      onAuthChange(updated);
      onShowToast('Profile saved');
    }
  };

  const handleLogout = () => {
    authService.logOut();
    onAuthChange(null);
    onShowToast('Signed out');
  };

  if (!currentUser) {
    return (
      <section className="max-w-md mx-auto px-4 sm:px-6 py-12 sm:py-16 animate-calm-in">
        <div className="bg-[#FBF7F0] border border-[#E8DCC8] rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-1.5">
            <h1 className="font-display text-3xl font-medium text-[#4A3F33]">
              {authTab === 'login' ? 'Welcome back' : 'Create an account'}
            </h1>
            <p className="text-sm text-[#6B5B4A]">
              Save your shipping details and view your past slime orders.
            </p>
          </div>

          <div className="grid grid-cols-2 p-1 rounded-full bg-[#EFE6D8]">
            <button
              type="button"
              onClick={() => {
                setAuthTab('login');
                setAuthError('');
              }}
              className={`py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                authTab === 'login'
                  ? 'bg-[#FBF7F0] text-[#4A3F33] shadow-xs'
                  : 'text-[#6B5B4A] hover:text-[#4A3F33]'
              }`}
            >
              Log In
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthTab('signup');
                setAuthError('');
              }}
              className={`py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                authTab === 'signup'
                  ? 'bg-[#FBF7F0] text-[#4A3F33] shadow-xs'
                  : 'text-[#6B5B4A] hover:text-[#4A3F33]'
              }`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} noValidate className="space-y-4">
            {authTab === 'signup' && (
              <div className="space-y-1.5">
                <label htmlFor="auth-name" className="block text-xs font-medium text-[#4A3F33]">
                  Full name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Mercer"
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#F7F1E6] border border-[#D8CBB8] text-sm text-[#4A3F33] focus:outline-none focus:border-[#5B705D]"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="auth-email" className="block text-xs font-medium text-[#4A3F33]">
                Email address
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-2.5 rounded-2xl bg-[#F7F1E6] border border-[#D8CBB8] text-sm text-[#4A3F33] focus:outline-none focus:border-[#5B705D]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="auth-password"
                className="block text-xs font-medium text-[#4A3F33]"
              >
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                autoComplete={authTab === 'signup' ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full px-4 py-2.5 rounded-2xl bg-[#F7F1E6] border border-[#D8CBB8] text-sm text-[#4A3F33] focus:outline-none focus:border-[#5B705D]"
              />
            </div>

            {authError && (
              <p className="text-xs text-[#9D4946]" role="alert">
                {authError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3 px-6 rounded-full bg-[#5B705D] hover:bg-[#4C5F4E] text-[#FBF7F0] text-sm font-medium transition-colors cursor-pointer"
            >
              {authTab === 'login' ? 'Log In' : 'Create Account'}
            </button>
          </form>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-10 animate-calm-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E8DCC8]">
        <div>
          <p className="text-xs text-[#6B5B4A]">Account · {currentUser.email}</p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#4A3F33] mt-1">
            Hello, {currentUser.name}
          </h1>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#EFE6D8] hover:bg-[#E8DCC8] text-xs font-medium text-[#4A3F33] transition-colors self-start sm:self-auto cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Log Out
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Editable Profile */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-5 bg-[#FBF7F0] border border-[#E8DCC8] rounded-3xl p-6 sm:p-8 space-y-4"
        >
          <h2 className="font-display text-xl font-medium text-[#4A3F33]">
            Profile &amp; Saved Address
          </h2>

          <div className="space-y-1.5">
            <label htmlFor="prof-name" className="block text-xs font-medium text-[#4A3F33]">
              Name
            </label>
            <input
              id="prof-name"
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl bg-[#F7F1E6] border border-[#D8CBB8] text-sm text-[#4A3F33] focus:outline-none focus:border-[#5B705D]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prof-phone" className="block text-xs font-medium text-[#4A3F33]">
              Phone number
            </label>
            <input
              id="prof-phone"
              type="tel"
              value={editPhone}
              onChange={(e) => setEditPhone(e.target.value)}
              placeholder="+1 (555) 234-5678"
              className="w-full px-4 py-2.5 rounded-2xl bg-[#F7F1E6] border border-[#D8CBB8] text-sm text-[#4A3F33] focus:outline-none focus:border-[#5B705D]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prof-country" className="block text-xs font-medium text-[#4A3F33]">
              Country
            </label>
            <CountrySearchInput
              id="prof-country"
              value={editCountry}
              onChange={setEditCountry}
              placeholder="Search Canada or United States..."
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prof-city" className="block text-xs font-medium text-[#4A3F33]">
              City
            </label>
            <input
              id="prof-city"
              type="text"
              value={editCity}
              onChange={(e) => setEditCity(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl bg-[#F7F1E6] border border-[#D8CBB8] text-sm text-[#4A3F33] focus:outline-none focus:border-[#5B705D]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prof-street" className="block text-xs font-medium text-[#4A3F33]">
              Address
            </label>
            <input
              id="prof-street"
              type="text"
              value={editStreet}
              onChange={(e) => setEditStreet(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl bg-[#F7F1E6] border border-[#D8CBB8] text-sm text-[#4A3F33] focus:outline-none focus:border-[#5B705D]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="prof-postal" className="block text-xs font-medium text-[#4A3F33]">
                Postal code
              </label>
              <input
                id="prof-postal"
                type="text"
                value={editPostal}
                onChange={(e) => setEditPostal(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl bg-[#F7F1E6] border border-[#D8CBB8] text-sm text-[#4A3F33] focus:outline-none focus:border-[#5B705D]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prof-box" className="block text-xs font-medium text-[#4A3F33]">
                Box number (optional)
              </label>
              <input
                id="prof-box"
                type="text"
                value={editBoxNumber}
                onChange={(e) => setEditBoxNumber(e.target.value)}
                placeholder="PO Box / unit"
                className="w-full px-4 py-2.5 rounded-2xl bg-[#F7F1E6] border border-[#D8CBB8] text-sm text-[#4A3F33] focus:outline-none focus:border-[#5B705D]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 px-5 rounded-full bg-[#4A3F33] hover:bg-[#3A3127] text-[#FBF7F0] text-sm font-medium transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Save Profile
          </button>
        </form>

        {/* Right: Past Purchases / Order History */}
        <div className="lg:col-span-7 space-y-5">
          <h2 className="font-display text-2xl font-medium text-[#4A3F33]">
            Past Purchases
          </h2>

          {orders.length === 0 ? (
            <div className="bg-[#FBF7F0] border border-[#E8DCC8] rounded-3xl p-8 text-center space-y-4">
              <p className="font-display text-lg text-[#4A3F33]">No past orders yet</p>
              <p className="text-sm text-[#6B5B4A]">
                When you place an order, it will appear here with full slime details and
                one-click reordering.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('create')}
                className="px-5 py-2.5 rounded-full bg-[#5B705D] hover:bg-[#4C5F4E] text-[#FBF7F0] text-xs font-medium transition-colors cursor-pointer"
              >
                Create Your First Slime
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const isExpanded = expandedOrderId === order.orderNumber;
                const formattedDate = new Date(order.createdAt).toLocaleDateString(
                  'en-CA',
                  { year: 'numeric', month: 'short', day: 'numeric' }
                );
                return (
                  <div
                    key={order.orderNumber}
                    className="bg-[#FBF7F0] border border-[#E8DCC8] rounded-3xl p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B5B4A]">
                          <span className="font-semibold text-[#4A3F33] tabular-nums">
                            {order.orderNumber}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{formattedDate}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-[#5B705D]">
                            Status: {order.status}
                          </span>
                        </div>
                        <p className="text-sm text-[#4A3F33]">
                          {order.items.map((i) => `${i.name} (×${i.quantity})`).join(', ')}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-sm font-semibold text-[#4A3F33] tabular-nums">
                          {formatCad(order.totalCad)}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedOrderId(isExpanded ? null : order.orderNumber)
                          }
                          aria-expanded={isExpanded}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#EFE6D8] hover:bg-[#E8DCC8] text-xs font-medium text-[#4A3F33] transition-colors cursor-pointer"
                        >
                          {isExpanded ? 'Hide' : 'Details'}
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="pt-4 border-t border-[#E8DCC8] space-y-4">
                        <div className="space-y-2.5">
                          {order.items.map((item) => (
                            <div
                              key={item.id}
                              className="flex items-start justify-between gap-3 text-xs sm:text-sm"
                            >
                              <div>
                                <p className="font-medium text-[#4A3F33]">
                                  {item.name} × {item.quantity}
                                </p>
                                {item.customConfig ? (
                                  <p className="text-xs text-[#6B5B4A]">
                                    {item.customConfig.texture} · {item.customConfig.sizeMl}{' '}
                                    ml / {item.customConfig.sizeOz ?? 4} oz ·{' '}
                                    {item.customConfig.colorName}
                                    {item.customConfig.charms &&
                                    item.customConfig.charms.length > 0
                                      ? ` · Charms: ${item.customConfig.charms
                                          .map((c) => `${c.scoops}× ${c.name}`)
                                          .join(', ')}`
                                      : ' · No charms'}
                                  </p>
                                ) : item.detailsText ? (
                                  <p className="text-xs text-[#6B5B4A]">
                                    {item.detailsText}
                                  </p>
                                ) : null}
                              </div>
                              <span className="tabular-nums text-[#4A3F33]">
                                {formatCad(item.unitPriceCad * item.quantity)}
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 text-xs text-[#6B5B4A]">
                          <span>
                            Shipped to {order.shippingAddress.city},{' '}
                            {order.shippingAddress.country}
                            {' · '}
                            {order.paymentSummary.brand} •••• {order.paymentSummary.last4}
                          </span>
                          <button
                            type="button"
                            onClick={() => onBuyAgain(order.items)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#5B705D] hover:bg-[#4C5F4E] text-[#FBF7F0] text-xs font-medium transition-colors self-start sm:self-auto cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            Buy Again
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
