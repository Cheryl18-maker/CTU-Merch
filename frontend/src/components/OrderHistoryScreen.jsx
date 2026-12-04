import React from 'react';
import { ChevronRight, PackageCheck, ArrowLeft, LogIn, Lock, CheckCircle2 } from 'lucide-react';

export default function OrderHistoryScreen({
  user,
  orders,
  onSelectOrder,
  onMarkOrderCompleted,
  onBackToCatalog,
  onOpenLogin
}) {
  const isGuest = user?.isGuest;

  return (
    <div className="flex flex-col min-h-full bg-ctu-bg pb-12 select-none animate-fadeIn">
      {/* Header */}
      <div className="bg-white border-b border-ctu-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onBackToCatalog}
              className="p-2 rounded-xl hover:bg-gray-100 text-ctu-dark transition-colors"
              aria-label="Back to catalog"
            >
              <ArrowLeft size={20} />
            </button>
            <h2 className="text-2xl font-black text-ctu-dark tracking-tight">Order History</h2>
          </div>
          {!isGuest && (
            <span className="text-xs text-ctu-muted font-bold">
              {orders.length} {orders.length === 1 ? 'order' : 'orders'}
            </span>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full space-y-4">
        {isGuest ? (
          <div className="bg-white rounded-3xl border border-ctu-border shadow-xs p-8 sm:p-12 text-center max-w-lg mx-auto my-8 space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-orange-50 text-ctu-orange mx-auto flex items-center justify-center border border-orange-200">
              <Lock size={28} />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-xl font-black text-ctu-dark">
                Sign in to view your order history
              </h3>
              <p className="text-xs sm:text-sm text-ctu-muted leading-relaxed">
                Log in with your CTU account to track past merchandise purchases, pickup statuses, and digital receipts.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 pt-2 justify-center">
              <button
                onClick={onOpenLogin}
                className="px-6 py-3.5 bg-ctu-orange hover:bg-orange-600 active:scale-95 text-white rounded-2xl text-sm font-black flex items-center justify-center gap-2 shadow-lg transition-all border-2 border-orange-400"
              >
                <LogIn size={18} />
                <span>Sign In</span>
              </button>
              <button
                onClick={onBackToCatalog}
                className="px-6 py-3.5 bg-gray-100 hover:bg-gray-200 text-ctu-dark rounded-2xl text-sm font-bold transition-all"
              >
                Browse Catalog
              </button>
            </div>
          </div>
        ) : orders.length === 0 ? (
          <div className="py-20 text-center text-ctu-muted">
            <PackageCheck size={40} className="mx-auto mb-2 text-gray-300" />
            <p className="text-sm font-bold text-ctu-dark">No orders yet</p>
            <p className="text-xs mt-1">Your past merchandise orders will appear here.</p>
          </div>
        ) : (
          orders.map((order) => (
            <div
              key={order.id}
              onClick={() => onSelectOrder(order)}
              className="bg-white rounded-2xl p-4 border border-ctu-border shadow-xs hover:border-ctu-orange transition-all cursor-pointer space-y-3 active:scale-98"
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-mono text-xs font-black text-ctu-dark">
                    {order.id}
                  </span>
                  <p className="text-[10px] text-ctu-muted mt-0.5">{order.date}</p>
                </div>
                <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full ${
                  order.status === 'Ready for Pickup'
                    ? 'bg-orange-50 text-ctu-orange border border-orange-200'
                    : order.status === 'Completed'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : order.status === 'Pending'
                    ? 'bg-amber-50 text-amber-700 border border-amber-200'
                    : 'bg-blue-50 text-blue-700 border border-blue-200'
                }`}>
                  {order.status}
                </span>
              </div>

              {/* Items Summary */}
              <div className="text-xs text-ctu-muted space-y-1 pt-1 border-t border-gray-100">
                {order.items?.map((item, i) => (
                  <div key={i} className="flex justify-between text-[11px]">
                    <span className="truncate max-w-[210px]">
                      {item.quantity}× {item.name} ({item.size})
                    </span>
                    <span className="font-semibold text-ctu-dark">
                      ₱{(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Total & Action */}
              <div className="flex items-center justify-between pt-2 border-t border-gray-100 gap-2">
                <div>
                  <span className="text-[10px] text-ctu-muted block">Total Paid:</span>
                  <span className="font-black text-sm text-ctu-orange">
                    ₱{Number(order.total || 0).toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {order.status === 'Ready for Pickup' && onMarkOrderCompleted && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onMarkOrderCompleted(order.id);
                      }}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[11px] font-black flex items-center gap-1 shadow-xs transition-colors"
                    >
                      <CheckCircle2 size={13} />
                      <span>Order Received</span>
                    </button>
                  )}
                  <div className="flex items-center gap-1 text-xs font-bold text-ctu-dark">
                    <span>View Receipt</span>
                    <ChevronRight size={16} />
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
