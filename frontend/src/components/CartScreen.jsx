import React, { useState } from 'react';
import { Trash2, Minus, Plus, ArrowRight, ShoppingBag, LogIn, Ticket, CheckCircle2, X } from 'lucide-react';

export default function CartScreen({
  cart,
  user,
  appliedCoupon,
  onApplyCoupon,
  onRemoveCoupon,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onProceedToCheckout,
  onContinueShopping,
  onOpenLogin
}) {
  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');
  const [applying, setApplying] = useState(false);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = appliedCoupon ? Math.min(subtotal, Number(appliedCoupon.discount || 0)) : 0;
  const total = Math.max(0, subtotal - discount);
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleCouponSubmit = async (e) => {
    e.preventDefault();
    setCouponError('');
    if (user?.isGuest) {
      onOpenLogin?.();
      return;
    }
    if (!couponCode.trim()) {
      setCouponError('Enter a coupon code first.');
      return;
    }
    setApplying(true);
    const res = await onApplyCoupon(couponCode);
    setApplying(false);
    if (!res?.valid) {
      setCouponError(res?.message || 'Invalid or already redeemed coupon.');
    } else {
      setCouponCode('');
    }
  };

  if (cart.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] p-6 text-center select-none animate-fadeIn">
        <div className="w-24 h-24 rounded-3xl bg-orange-50 text-ctu-orange flex items-center justify-center mb-4 border border-orange-200">
          <ShoppingBag size={40} />
        </div>
        <h2 className="text-2xl font-black text-ctu-dark">Your bag is empty</h2>
        <p className="text-xs sm:text-sm text-ctu-muted max-w-sm mt-1 mb-6">
          Looks like you haven't added any CTU merchandise yet. Explore our campus catalog!
        </p>
        <button
          onClick={onContinueShopping}
          className="px-8 py-4 bg-ctu-orange hover:bg-orange-600 text-white rounded-2xl text-sm font-black transition-all shadow-md active:scale-95 border-2 border-orange-400"
        >
          Explore Campus Merchandise
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 bg-ctu-bg pb-40 select-none animate-fadeIn">
      {/* Top Banner */}
      <div className="bg-white border-b border-ctu-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black text-ctu-dark tracking-tight">Your shopping cart</h2>
            <p className="text-xs text-ctu-muted mt-0.5 font-medium">
              {totalItems} {totalItems === 1 ? 'item' : 'items'} ready for campus pickup at Ground Floor Counter A
            </p>
          </div>
          <button
            onClick={onClearCart}
            className="text-xs font-bold text-red-500 hover:text-red-700 hover:underline px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
          >
            Clear all
          </button>
        </div>
      </div>

      {/* Cart Items List + Coupon Box */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {cart.map((item, index) => (
            <div
              key={`${item.id}-${item.size}-${item.color}-${index}`}
              className="bg-white rounded-3xl p-4 border border-ctu-border shadow-xs flex gap-4 items-center"
            >
              {/* Thumbnail */}
              <div className="w-24 h-24 rounded-2xl overflow-hidden bg-gray-50 shrink-0 border border-gray-100">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.src = '/assets/products/prod_1.png';
                  }}
                />
              </div>

              {/* Details */}
              <div className="flex-1 min-w-0">
                <h3 className="font-extrabold text-sm sm:text-base text-ctu-dark truncate leading-tight">
                  {item.name}
                </h3>
                <p className="text-xs text-ctu-muted mt-1 font-medium">
                  {item.color} / {item.size} · ₱{item.price.toFixed(2)} each
                </p>
                <p className="font-black text-base text-ctu-dark mt-1">
                  ₱{(item.price * item.quantity).toFixed(2)}
                </p>

                {/* Quantity Stepper & Remove */}
                <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-100">
                  <div className="flex items-center gap-2 border border-ctu-border rounded-xl p-1 bg-gray-50">
                    <button
                      onClick={() => onUpdateQuantity(index, item.quantity - 1)}
                      className="w-7 h-7 rounded-lg bg-white hover:bg-gray-200 flex items-center justify-center text-ctu-dark shadow-xs"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="font-black text-xs w-6 text-center">{item.quantity}</span>
                    <button
                      onClick={() => onUpdateQuantity(index, item.quantity + 1)}
                      className="w-7 h-7 rounded-lg bg-ctu-orangeLight hover:bg-orange-200 flex items-center justify-center text-ctu-orange shadow-xs"
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <button
                    onClick={() => onRemoveItem(index)}
                    className="p-2 text-gray-400 hover:text-red-500 rounded-xl hover:bg-red-50 transition-colors"
                    title="Remove item"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Coupon Redemption Card */}
        <div className="bg-white rounded-3xl p-5 border border-ctu-border shadow-xs space-y-3">
          <div className="flex items-center gap-2">
            <Ticket size={18} className="text-ctu-orange" />
            <h3 className="font-extrabold text-sm text-ctu-dark">Redeem Campus Coupon / Voucher</h3>
          </div>

          {appliedCoupon ? (
            <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-3">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
                <div>
                  <p className="text-xs font-black text-emerald-800">
                    {appliedCoupon.code} · {appliedCoupon.title}
                  </p>
                  <p className="text-[11px] text-emerald-700 font-semibold">
                    -₱{discount.toFixed(2)} discount applied
                  </p>
                </div>
              </div>
              <button
                onClick={onRemoveCoupon}
                className="p-1.5 rounded-xl text-emerald-700 hover:bg-emerald-100 transition-colors"
                title="Remove coupon"
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <form onSubmit={handleCouponSubmit} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="Enter voucher code (e.g. CTU-REW-XXXXXX)"
                className="flex-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-xs sm:text-sm font-mono font-bold uppercase focus:outline-none focus:ring-2 focus:ring-ctu-orange/50 focus:bg-white text-ctu-dark"
              />
              <button
                type="submit"
                disabled={applying}
                className="px-6 py-3 bg-ctu-dark hover:bg-black text-white rounded-2xl text-xs font-black tracking-wide transition-all active:scale-95 disabled:opacity-60"
              >
                {user?.isGuest ? 'Log In to Redeem Coupon' : (applying ? 'Checking…' : 'Redeem Coupon')}
              </button>
            </form>
          )}

          {couponError && (
            <p className="text-xs font-bold text-red-600">{couponError}</p>
          )}
        </div>
      </div>

      {/* Fixed Checkout Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t-2 border-ctu-border shadow-2xl p-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          
          <div className="flex items-center justify-between w-full sm:w-auto gap-4">
            <div>
              <span className="text-ctu-muted font-bold uppercase tracking-wider text-xs block">
                Total ({totalItems} {totalItems === 1 ? 'item' : 'items'}):
              </span>
              {discount > 0 && (
                <span className="text-[11px] font-bold text-emerald-600">
                  Includes -₱{discount.toFixed(2)} coupon discount
                </span>
              )}
            </div>
            <span className="font-black text-2xl text-ctu-dark">
              ₱{total.toFixed(2)}
            </span>
          </div>

          <div className="flex gap-3 w-full sm:w-auto">
            <button
              onClick={onContinueShopping}
              className="flex-1 sm:flex-none px-6 py-4 border-2 border-gray-200 hover:bg-gray-50 active:scale-95 text-ctu-dark rounded-2xl text-xs font-black transition-all"
            >
              + Add More Items
            </button>

            {user?.isGuest ? (
              <button
                onClick={onOpenLogin}
                className="flex-1 sm:flex-none px-8 py-4 bg-ctu-orange hover:bg-orange-600 active:scale-95 text-white rounded-2xl text-sm font-black flex items-center justify-center gap-2 shadow-xl transition-all border-2 border-orange-400"
              >
                <LogIn size={18} />
                <span>Log In to Checkout</span>
              </button>
            ) : (
              <button
                onClick={onProceedToCheckout}
                className="flex-1 sm:flex-none px-8 py-4 bg-ctu-orange hover:bg-orange-600 active:scale-95 text-white rounded-2xl text-sm font-black flex items-center justify-center gap-2 shadow-xl transition-all border-2 border-orange-400"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight size={18} />
              </button>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
