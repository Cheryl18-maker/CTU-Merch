import React, { useState } from 'react';
import { Wallet, X, PlusCircle, Smartphone, Landmark, CreditCard, Banknote, Check } from 'lucide-react';

const TOPUP_METHODS = [
  {
    id: 'E-Wallet',
    title: 'E-Wallet',
    subtitle: 'GCash / Maya / GrabPay',
    icon: Smartphone
  },
  {
    id: 'Online Bank',
    title: 'Online Banking',
    subtitle: 'BPI / BDO / UnionBank / LandBank',
    icon: Landmark
  },
  {
    id: 'Card',
    title: 'Debit / Credit Card',
    subtitle: 'Visa / Mastercard',
    icon: CreditCard
  },
  {
    id: 'Counter',
    title: 'Cashier Counter',
    subtitle: 'Pay cash at Counter A',
    icon: Banknote
  }
];

export default function TopUpModal({ currentBalance, onTopUp, onClose }) {
  const [selectedAmount, setSelectedAmount] = useState(500);
  const [selectedMethod, setSelectedMethod] = useState('E-Wallet');
  const [accountRef, setAccountRef] = useState('');
  const amounts = [100, 200, 500, 1000];

  const handleConfirm = (e) => {
    e.preventDefault();
    onTopUp(selectedAmount, selectedMethod);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs select-none animate-fadeIn"
      onClick={onClose}
    >
      <div 
        className="bg-white w-full max-w-md rounded-[32px] p-6 shadow-2xl space-y-4 animate-scaleUp max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-orange-50 text-ctu-orange flex items-center justify-center">
              <Wallet size={18} />
            </div>
            <h3 className="font-extrabold text-sm text-ctu-dark">Top Up Student Wallet</h3>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 hover:bg-gray-200"
          >
            <X size={16} />
          </button>
        </div>

        <div className="bg-gray-50 rounded-2xl p-3.5 border border-gray-100 text-xs flex items-center justify-between">
          <span className="text-ctu-muted text-[11px]">Current Balance</span>
          <span className="text-xl font-black text-ctu-dark">₱{Number(currentBalance || 0).toFixed(2)}</span>
        </div>

        <form onSubmit={handleConfirm} className="space-y-4">
          {/* Select Amount */}
          <div className="space-y-2">
            <span className="font-bold text-xs text-ctu-dark block">Select Amount</span>
            <div className="grid grid-cols-4 gap-2">
              {amounts.map((amt) => {
                const isSelected = selectedAmount === amt;
                return (
                  <button
                    type="button"
                    key={amt}
                    onClick={() => setSelectedAmount(amt)}
                    className={`py-3 rounded-xl text-xs font-bold border transition-all ${
                      isSelected
                        ? 'border-ctu-orange bg-ctu-orangeLight text-ctu-orange'
                        : 'border-ctu-border bg-white text-ctu-dark hover:border-gray-400'
                    }`}
                  >
                    +₱{amt}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Select Top-Up Method */}
          <div className="space-y-2">
            <span className="font-bold text-xs text-ctu-dark block">Select Top-Up Method</span>
            <div className="grid grid-cols-1 gap-2">
              {TOPUP_METHODS.map((method) => {
                const Icon = method.icon;
                const isSelected = selectedMethod === method.id;
                return (
                  <button
                    type="button"
                    key={method.id}
                    onClick={() => setSelectedMethod(method.id)}
                    className={`p-3 rounded-2xl border text-left flex items-center justify-between transition-all ${
                      isSelected
                        ? 'border-ctu-orange bg-orange-50/70'
                        : 'border-ctu-border bg-white hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                          isSelected ? 'bg-ctu-orange text-white' : 'bg-gray-100 text-ctu-dark'
                        }`}
                      >
                        <Icon size={17} />
                      </div>
                      <div>
                        <p className="text-xs font-extrabold text-ctu-dark">{method.title}</p>
                        <p className="text-[11px] text-ctu-muted">{method.subtitle}</p>
                      </div>
                    </div>
                    {isSelected && (
                      <span className="w-5 h-5 rounded-full bg-ctu-orange text-white flex items-center justify-center">
                        <Check size={12} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Reference Input for GUI completeness */}
          {selectedMethod !== 'Counter' && (
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-ctu-muted block">
                {selectedMethod === 'E-Wallet'
                  ? 'Mobile / E-Wallet Number (Optional)'
                  : selectedMethod === 'Online Bank'
                  ? 'Bank Account / Reference (Optional)'
                  : 'Last 4 Digits of Card (Optional)'}
              </label>
              <input
                type="text"
                value={accountRef}
                onChange={(e) => setAccountRef(e.target.value)}
                placeholder={
                  selectedMethod === 'E-Wallet'
                    ? '09XX XXX XXXX'
                    : selectedMethod === 'Online Bank'
                    ? 'Account or Ref #'
                    : '•••• 4242'
                }
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-ctu-dark focus:outline-none focus:ring-2 focus:ring-ctu-orange/40"
              />
            </div>
          )}

          <div className="pt-1">
            <button
              type="submit"
              className="w-full py-3.5 bg-ctu-orange hover:bg-orange-600 text-white rounded-xl text-xs font-black flex items-center justify-center gap-2 shadow-sm transition-all border-2 border-orange-400"
            >
              <PlusCircle size={16} />
              <span>Confirm Top Up (+₱{selectedAmount} via {selectedMethod})</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
