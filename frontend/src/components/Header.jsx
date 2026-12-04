import React from 'react';
import { ShoppingBag, ArrowLeft, Wallet, Home, User, LogOut, ShieldCheck } from 'lucide-react';

export default function Header({ 
  currentScreen, 
  onNavigate, 
  cartCount, 
  cartTotal, 
  user,
  onOpenTopUp,
  onOpenLogin,
  onLogout
}) {
  const isGuest = user?.isGuest;
  const isAdmin = !isGuest && user?.role === 'Admin';

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-ctu-border shadow-xs select-none">
      {/* Announcement Bar */}
      <div className="bg-[#18181b] text-white text-[11px] py-1.5 px-4 font-medium border-b border-gray-800">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="font-semibold text-gray-200">
              Campus notice: Official CTU Campus Store · Online Kiosk
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-gray-400">
            <span>Pickup: Mon–Fri 8:00 AM – 5:00 PM · Ground Floor Counter A</span>
          </div>
        </div>
      </div>

      {/* Main Nav Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
        
        {/* Left: Back + Brand */}
        <div className="flex items-center gap-3">
          {currentScreen !== 'welcome' && (
            <button
              onClick={() => onNavigate(currentScreen === 'catalog' ? 'welcome' : 'catalog')}
              className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 active:scale-95 transition-transform text-ctu-dark lg:hidden"
              title="Back"
            >
              {currentScreen === 'catalog' ? <Home size={20} /> : <ArrowLeft size={20} />}
            </button>
          )}

          <div 
            onClick={() => onNavigate('welcome')}
            className="flex items-center gap-3 cursor-pointer select-none group"
          >
            <img
              src="/assets/icons/ctu-logo.png"
              alt="Cebu Technological University Logo"
              className="w-11 h-11 rounded-2xl object-contain bg-white p-0.5 shadow-md border border-gray-200 group-hover:scale-105 transition-transform"
            />
            <div className="leading-tight">
              <h1 className="font-black text-base sm:text-lg text-ctu-dark tracking-tight">
                CTU Merch
              </h1>
              <p className="text-[11px] text-ctu-muted font-semibold tracking-wide">
                Cebu Technological University
              </p>
            </div>
          </div>
        </div>

        {/* Center: Nav Links (Guests can view all public screens) */}
        <nav className="hidden md:flex items-center gap-1 bg-gray-100/80 p-1.5 rounded-2xl border border-gray-200">
          <button
            onClick={() => onNavigate('welcome')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all ${
              currentScreen === 'welcome'
                ? 'bg-white text-ctu-dark shadow-sm'
                : 'text-ctu-muted hover:text-ctu-dark'
            }`}
          >
            Home
          </button>

          <button
            onClick={() => onNavigate('catalog')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all ${
              currentScreen === 'catalog'
                ? 'bg-white text-ctu-dark shadow-sm'
                : 'text-ctu-muted hover:text-ctu-dark'
            }`}
          >
            Catalog
          </button>

          <button
            onClick={() => onNavigate('rewards')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all ${
              currentScreen === 'rewards'
                ? 'bg-white text-ctu-dark shadow-sm'
                : 'text-ctu-muted hover:text-ctu-dark'
            }`}
          >
            Campus Rewards
          </button>

          <button
            onClick={() => onNavigate('orders')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all ${
              currentScreen === 'orders'
                ? 'bg-white text-ctu-dark shadow-sm'
                : 'text-ctu-muted hover:text-ctu-dark'
            }`}
          >
            Order History
          </button>

          {isAdmin && (
            <button
              id="nav-admin"
              onClick={() => onNavigate('admin')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 ${
                currentScreen === 'admin'
                  ? 'bg-ctu-orange text-white shadow-sm'
                  : 'text-ctu-orange hover:bg-orange-50'
              }`}
            >
              <ShieldCheck size={15} />
              <span>Admin</span>
            </button>
          )}
        </nav>

        {/* Right: Account + Wallet + Cart */}
        <div className="flex items-center gap-2 sm:gap-3">

          {/* Mobile Admin shortcut */}
          {isAdmin && (
            <button
              id="nav-admin"
              onClick={() => onNavigate('admin')}
              className={`md:hidden flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-black border transition-colors ${
                currentScreen === 'admin'
                  ? 'bg-ctu-orange text-white border-orange-400'
                  : 'bg-ctu-orangeLight text-ctu-orange border-orange-200'
              }`}
              title="Admin Dashboard"
            >
              <ShieldCheck size={15} />
            </button>
          )}

          {/* Guest: show Log In button */}
          {isGuest ? (
            <button
              id="btn-header-login"
              onClick={onOpenLogin}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-ctu-orange hover:bg-orange-600 active:scale-95 transition-all text-white text-xs font-black border-2 border-orange-400 shadow-sm"
              title="Log in to your campus account"
            >
              <User size={15} />
              <span className="hidden sm:inline">Log In</span>
            </button>
          ) : (
            /* Logged in: show name + wallet + logout */
            <div className="flex items-center gap-2">
              <button
                onClick={onOpenTopUp}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-ctu-orangeLight text-ctu-orange rounded-xl text-xs font-bold hover:bg-orange-100 transition-colors border border-orange-200 shadow-xs"
                title="Campus Wallet Balance"
              >
                <Wallet size={14} />
                <span>₱{user?.balance?.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </button>

              <div
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gray-100 text-xs font-bold text-ctu-dark border border-gray-200"
                title={user?.email || 'Signed in account'}
              >
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                <User size={14} className="text-gray-600" />
                <span className="hidden sm:inline">{user?.name?.split(' ')[0]}</span>
              </div>

              <button
                onClick={onLogout}
                className="p-2 rounded-xl bg-gray-100 hover:bg-red-50 hover:text-red-500 transition-colors text-gray-500 border border-gray-200"
                title="Log out"
              >
                <LogOut size={16} />
              </button>
            </div>
          )}

          {/* Cart Button */}
          <button
            onClick={() => onNavigate('cart')}
            className={`relative p-2.5 rounded-2xl transition-all shadow-xs flex items-center gap-2 ${
              currentScreen === 'cart'
                ? 'bg-ctu-orange text-white'
                : 'bg-gray-100 text-ctu-dark hover:bg-gray-200 border border-gray-200'
            }`}
            title="Shopping Cart"
          >
            <ShoppingBag size={20} />
            <span className="hidden sm:inline text-xs font-bold">
              {cartCount > 0 ? `₱${cartTotal.toFixed(2)}` : 'Cart'}
            </span>
            {cartCount > 0 && (
              <span className="min-w-[20px] h-[20px] px-1 bg-ctu-orange text-white text-[11px] font-black rounded-full flex items-center justify-center ring-2 ring-white">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
