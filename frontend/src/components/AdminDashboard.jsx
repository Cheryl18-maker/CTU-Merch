import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Package,
  Ticket,
  ClipboardList,
  Plus,
  Pencil,
  Trash2,
  Upload,
  X,
  Check,
  ArrowLeft,
  Sparkles,
  AlertCircle,
  Loader2
} from 'lucide-react';
import {
  insertSupabaseProduct,
  updateSupabaseProduct,
  deleteSupabaseProduct,
  uploadProductImage,
  insertSupabaseReward,
  updateSupabaseReward,
  deleteSupabaseReward,
  fetchSupabaseVouchers,
  createSupabaseVoucher,
  fetchSupabaseOrders,
  updateSupabaseOrderStatus
} from '../supabase.js';

const LOCAL_PRODUCT_ASSETS = [
  '/assets/products/Product photograph.png',
  '/assets/products/Product photograph (1).png',
  '/assets/products/Product photograph (2).png',
  '/assets/products/Product photograph (3).png',
  '/assets/products/Product photograph (4).png',
  '/assets/products/Product photograph (5).png',
  '/assets/products/Product photograph (6).png',
  '/assets/products/Product photograph (7).png',
  '/assets/products/Product photograph (8).png',
  '/assets/products/Product photograph (9).png',
  '/assets/products/Product photograph (10).png',
  '/assets/products/Product photograph (11).png',
  '/assets/products/Product photograph (12).png',
  '/assets/products/Product photograph (13).png',
  '/assets/products/Product media.png',
  '/assets/products/prod_1.png',
  '/assets/products/prod_2.jpg',
  '/assets/products/prod_3.jpg',
  '/assets/products/prod_4.jpg',
  '/assets/products/prod_5.jpg',
  '/assets/products/prod_7.png',
  '/assets/products/prod_8.png',
  '/assets/products/prod_9.jpg',
  '/assets/products/prod_11.png',
  '/assets/products/prod_12.jpg',
  '/assets/products/prod_13.png',
  '/assets/products/prod_14.jpg',
  '/assets/products/prod_15.jpg',
  '/assets/products/prod_16.png',
  '/assets/products/prod_17.png',
  '/assets/products/prod_18.png',
  '/assets/products/prod_19.png',
  '/assets/products/prod_20.png'
];

const EMPTY_PRODUCT = {
  id: '',
  name: '',
  tag: 'CAMPUS ESSENTIALS',
  category: 'Apparel',
  price: '',
  stockCount: 15,
  description: '',
  image: '/assets/products/prod_9.jpg',
  sizesText: 'S, M, L, XL',
  inStock: true
};

const EMPTY_REWARD = {
  id: '',
  title: '',
  cost: 200,
  discount_amount: 50,
  voucher_type: 'DISCOUNT',
  description: '',
  icon: 'ticket',
  is_active: true
};

export default function AdminDashboard({
  user,
  products,
  setProducts,
  rewards,
  setRewards,
  categories,
  onNavigate
}) {
  const [activeTab, setActiveTab] = useState('products');
  const [statusBanner, setStatusBanner] = useState(null);

  // Product Form State
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);

  // Reward / Coupon Form State
  const [showRewardForm, setShowRewardForm] = useState(false);
  const [editingRewardId, setEditingRewardId] = useState(null);
  const [rewardForm, setRewardForm] = useState(EMPTY_REWARD);
  const [savingReward, setSavingReward] = useState(false);

  // Vouchers & Orders
  const [vouchers, setVouchers] = useState([]);
  const [selectedRewardForCode, setSelectedRewardForCode] = useState('');
  const [customVoucherCode, setCustomVoucherCode] = useState('');
  const [adminOrders, setAdminOrders] = useState([]);
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');
  const [loadingExtra, setLoadingExtra] = useState(false);

  const isAdmin = !user?.isGuest && user?.role === 'Admin';

  useEffect(() => {
    if (!isAdmin) return;
    if (activeTab === 'coupons') {
      setLoadingExtra(true);
      fetchSupabaseVouchers().then((data) => {
        if (data) setVouchers(data);
        setLoadingExtra(false);
      });
    } else if (activeTab === 'orders') {
      setLoadingExtra(true);
      fetchSupabaseOrders().then((data) => {
        if (data) setAdminOrders(data);
        setLoadingExtra(false);
      });
    }
  }, [activeTab, isAdmin]);

  // Route guard (must be after all hooks)
  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] p-6 text-center select-none animate-fadeIn">
        <div className="w-20 h-20 rounded-3xl bg-red-50 text-red-500 flex items-center justify-center mb-4 border border-red-200">
          <AlertCircle size={36} />
        </div>
        <h2 className="text-2xl font-black text-ctu-dark">Admin Access Required</h2>
        <p className="text-xs sm:text-sm text-ctu-muted max-w-sm mt-1 mb-6">
          You must be signed in with an Administrator account to manage menu items, coupons, and orders.
        </p>
        <button
          onClick={() => onNavigate('welcome')}
          className="px-6 py-3.5 bg-ctu-orange hover:bg-orange-600 text-white rounded-2xl text-sm font-black transition-all shadow-md border-2 border-orange-400"
        >
          Back to Kiosk
        </button>
      </div>
    );
  }

  const notify = (type, text) => {
    setStatusBanner({ type, text });
    setTimeout(() => setStatusBanner(null), 4000);
  };

  // ── PRODUCT CRUD ───────────────────────────────────────────────────────────

  const openNewProduct = () => {
    setEditingProductId(null);
    setProductForm({ ...EMPTY_PRODUCT, id: `ctu-item-${Date.now().toString(36)}` });
    setShowProductForm(true);
  };

  const openEditProduct = (prod) => {
    setEditingProductId(prod.id);
    setProductForm({
      id: prod.id,
      name: prod.name || '',
      tag: prod.tag || 'CAMPUS ESSENTIALS',
      category: prod.category || 'Apparel',
      price: prod.price ?? '',
      stockCount: prod.stockCount ?? 10,
      description: prod.description || '',
      image: prod.image || '/assets/products/prod_1.png',
      sizesText: Array.isArray(prod.sizes) ? prod.sizes.join(', ') : 'Standard',
      inStock: prod.inStock ?? true
    });
    setShowProductForm(true);
  };

  const handleImageFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    const { url, error } = await uploadProductImage(file);
    if (url) {
      setProductForm((prev) => ({ ...prev, image: url }));
      notify('success', 'Image uploaded!');
    } else {
      // Fallback: local preview DataURL
      const reader = new FileReader();
      reader.onload = () => {
        setProductForm((prev) => ({ ...prev, image: reader.result }));
        notify('success', 'Image loaded and ready.');
      };
      reader.readAsDataURL(file);
      if (error) console.warn('Image upload fallback:', error.message);
    }
    setUploadingImage(false);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSavingProduct(true);
    const sizes = productForm.sizesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      id: productForm.id || `ctu-item-${Date.now().toString(36)}`,
      name: productForm.name.trim(),
      tag: productForm.tag.trim() || 'CAMPUS ESSENTIALS',
      category: productForm.category,
      price: Number(productForm.price) || 0,
      stockCount: Number(productForm.stockCount) || 0,
      stockInfo: `${Number(productForm.stockCount) || 0} available`,
      description: productForm.description.trim(),
      image: productForm.image,
      gallery: [productForm.image],
      sizes: sizes.length > 0 ? sizes : ['Standard'],
      colors: [{ name: 'CTU Orange', hex: '#F47721', border: '#F47721' }],
      inStock: productForm.inStock
    };

    if (editingProductId) {
      const { data, error } = await updateSupabaseProduct(editingProductId, payload);
      if (error) {
        notify('error', `Update failed: ${error.message}`);
      } else {
        setProducts((prev) => prev.map((p) => (p.id === editingProductId ? (data || payload) : p)));
        notify('success', `Updated "${payload.name}"`);
        setShowProductForm(false);
      }
    } else {
      const { data, error } = await insertSupabaseProduct(payload);
      if (error) {
        notify('error', `Create failed: ${error.message}`);
      } else {
        setProducts((prev) => [data || payload, ...prev]);
        notify('success', `Added "${payload.name}" to the menu!`);
        setShowProductForm(false);
      }
    }
    setSavingProduct(false);
  };

  const handleDeleteProduct = async (prod) => {
    if (!window.confirm(`Delete "${prod.name}" from the menu?`)) return;
    const { error } = await deleteSupabaseProduct(prod.id);
    if (error) {
      notify('error', `Delete failed: ${error.message}`);
      return;
    }
    setProducts((prev) => prev.filter((p) => p.id !== prod.id));
    notify('success', `Deleted "${prod.name}"`);
  };

  // ── REWARD / COUPON CRUD ───────────────────────────────────────────────────

  const openNewReward = () => {
    setEditingRewardId(null);
    setRewardForm({ ...EMPTY_REWARD, id: `rew-${Date.now().toString(36)}` });
    setShowRewardForm(true);
  };

  const openEditReward = (rew) => {
    setEditingRewardId(rew.id);
    setRewardForm({
      id: rew.id,
      title: rew.title || '',
      cost: rew.cost ?? 200,
      discount_amount: rew.discount_amount ?? 50,
      voucher_type: rew.voucher_type || 'DISCOUNT',
      description: rew.description || '',
      icon: rew.icon || 'ticket',
      is_active: rew.is_active ?? true
    });
    setShowRewardForm(true);
  };

  const handleSaveReward = async (e) => {
    e.preventDefault();
    setSavingReward(true);
    if (editingRewardId) {
      const { data, error } = await updateSupabaseReward(editingRewardId, rewardForm);
      if (error) {
        notify('error', `Update failed: ${error.message}`);
      } else {
        setRewards((prev) => prev.map((r) => (r.id === editingRewardId ? (data || rewardForm) : r)));
        notify('success', `Updated coupon "${rewardForm.title}"`);
        setShowRewardForm(false);
      }
    } else {
      const { data, error } = await insertSupabaseReward(rewardForm);
      if (error) {
        notify('error', `Create failed: ${error.message}`);
      } else {
        setRewards((prev) => [...prev, data || rewardForm]);
        notify('success', `Created coupon "${rewardForm.title}"`);
        setShowRewardForm(false);
      }
    }
    setSavingReward(false);
  };

  const handleDeleteReward = async (rew) => {
    if (!window.confirm(`Delete reward "${rew.title}"?`)) return;
    const { error } = await deleteSupabaseReward(rew.id);
    if (error) {
      notify('error', `Delete failed: ${error.message}`);
      return;
    }
    setRewards((prev) => prev.filter((r) => r.id !== rew.id));
    notify('success', `Deleted "${rew.title}"`);
  };

  const handleGenerateVoucherCode = async (e) => {
    e.preventDefault();
    const rewardId = selectedRewardForCode || rewards[0]?.id;
    if (!rewardId) return;
    const code = customVoucherCode.trim()
      ? customVoucherCode.trim().toUpperCase()
      : `CTU-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    const { data, error } = await createSupabaseVoucher({
      code,
      rewardId,
      userId: user.id
    });
    if (error) {
      notify('error', `Could not create voucher code: ${error.message}`);
      return;
    }
    setVouchers((prev) => [data, ...prev]);
    setCustomVoucherCode('');
    notify('success', `Generated voucher code: ${code}`);
  };

  const handleOrderStatusChange = async (orderId, newStatus) => {
    const { error } = await updateSupabaseOrderStatus(orderId, newStatus);
    if (error) {
      notify('error', `Failed to update status: ${error.message}`);
      return;
    }
    setAdminOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)));
    notify('success', `Order ${orderId} marked as ${newStatus}`);
  };

  const availableCategories = (categories || []).filter((c) => c !== 'All merchandise');

  return (
    <div className="flex flex-col flex-1 bg-ctu-bg pb-16 select-none animate-fadeIn">
      {/* Top Admin Header */}
      <div className="bg-gradient-to-r from-[#1c1c22] via-[#141418] to-[#0d0d10] text-white border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-ctu-orange/20 text-orange-300 text-[11px] font-black uppercase tracking-wider border border-orange-400/30">
              <ShieldCheck size={13} />
              <span>CTU Store Admin Console</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              Kiosk Management
            </h2>
            <p className="text-xs text-gray-400">
              Signed in as {user?.name} ({user?.email})
            </p>
          </div>

          <button
            onClick={() => onNavigate('catalog')}
            className="self-start sm:self-auto px-5 py-3 bg-white/10 hover:bg-white/20 text-white rounded-2xl text-xs font-black flex items-center gap-2 border border-white/15 transition-all"
          >
            <ArrowLeft size={16} />
            <span>Back to Kiosk Store</span>
          </button>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="bg-white border-b border-ctu-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap gap-2">
          {[
            { id: 'products', label: `Menu Items (${products.length})`, icon: Package },
            { id: 'coupons', label: `Coupons & Rewards (${rewards.length})`, icon: Ticket },
            { id: 'orders', label: 'Orders', icon: ClipboardList }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 rounded-2xl text-xs font-black flex items-center gap-2 transition-all border ${
                  active
                    ? 'bg-ctu-orange text-white border-orange-400 shadow-sm'
                    : 'bg-gray-100 text-ctu-muted hover:text-ctu-dark border-gray-200'
                }`}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Notification Banner */}
      {statusBanner && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 w-full">
          <div
            className={`px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-between border ${
              statusBanner.type === 'error'
                ? 'bg-red-50 text-red-700 border-red-200'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
            }`}
          >
            <span>{statusBanner.text}</span>
            <button onClick={() => setStatusBanner(null)} className="p-1">
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full space-y-6">
        {/* ── TAB 1: PRODUCTS ─────────────────────────────────────────────── */}
        {activeTab === 'products' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-black text-ctu-dark">Menu Merchandise</h3>
                <p className="text-xs text-ctu-muted">
                  Add, edit, upload images, or remove items from the live kiosk catalog.
                </p>
              </div>
              <button
                onClick={openNewProduct}
                className="px-5 py-3 bg-ctu-orange hover:bg-orange-600 active:scale-95 text-white rounded-2xl text-xs font-black flex items-center gap-2 shadow-md border-2 border-orange-400 transition-all"
              >
                <Plus size={16} />
                <span>Upload New Item</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.map((prod) => (
                <div
                  key={prod.id}
                  className="bg-white rounded-3xl p-4 border border-ctu-border shadow-xs flex flex-col justify-between gap-4"
                >
                  <div className="flex gap-3.5 items-start">
                    <div className="w-20 h-20 rounded-2xl overflow-hidden bg-gray-50 border border-gray-100 shrink-0">
                      <img
                        src={prod.image}
                        alt={prod.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.src = '/assets/products/prod_1.png';
                        }}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-[10px] font-black uppercase tracking-wider text-ctu-orange">
                        {prod.category}
                      </span>
                      <h4 className="font-extrabold text-sm text-ctu-dark truncate">
                        {prod.name}
                      </h4>
                      <p className="font-black text-base text-ctu-dark mt-0.5">
                        ₱{Number(prod.price || 0).toFixed(2)}
                      </p>
                      <p className="text-[11px] text-ctu-muted mt-0.5">
                        Stock: {prod.stockCount ?? prod.stock_count ?? 0} · {prod.inStock ? 'In Stock' : 'Out of Stock'}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2 border-t border-gray-100">
                    <button
                      onClick={() => openEditProduct(prod)}
                      className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-ctu-dark rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Pencil size={14} />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => handleDeleteProduct(prod)}
                      className="py-2.5 px-4 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Trash2 size={14} />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── TAB 2: COUPONS & REWARDS ────────────────────────────────────── */}
        {activeTab === 'coupons' && (
          <div className="space-y-6">
            {/* Reward Templates */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-black text-ctu-dark">Campus Rewards & Coupons</h3>
                  <p className="text-xs text-ctu-muted">
                    Manage redeemable point rewards and discount amounts.
                  </p>
                </div>
                <button
                  onClick={openNewReward}
                  className="px-5 py-3 bg-ctu-orange hover:bg-orange-600 active:scale-95 text-white rounded-2xl text-xs font-black flex items-center gap-2 shadow-md border-2 border-orange-400 transition-all"
                >
                  <Plus size={16} />
                  <span>Add New Coupon</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {rewards.map((rew) => (
                  <div
                    key={rew.id}
                    className="bg-white rounded-3xl p-4 border border-ctu-border shadow-xs flex items-center justify-between gap-4"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full bg-orange-50 text-ctu-orange text-[10px] font-black border border-orange-200">
                          {rew.cost} pts
                        </span>
                        {Number(rew.discount_amount) > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-black border border-emerald-200">
                            ₱{rew.discount_amount} OFF
                          </span>
                        )}
                      </div>
                      <h4 className="font-extrabold text-sm text-ctu-dark truncate">{rew.title}</h4>
                      <p className="text-xs text-ctu-muted line-clamp-1">{rew.description}</p>
                    </div>

                    <div className="flex gap-1.5 shrink-0">
                      <button
                        onClick={() => openEditReward(rew)}
                        className="p-2.5 bg-gray-100 hover:bg-gray-200 text-ctu-dark rounded-xl transition-colors"
                        title="Edit coupon"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        onClick={() => handleDeleteReward(rew)}
                        className="p-2.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition-colors"
                        title="Delete coupon"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Generate Redeemable Voucher Codes */}
            <div className="bg-white rounded-3xl p-5 border border-ctu-border shadow-xs space-y-4">
              <div>
                <h4 className="font-black text-sm text-ctu-dark flex items-center gap-2">
                  <Sparkles size={16} className="text-ctu-orange" />
                  <span>Generate Redeemable Voucher Code</span>
                </h4>
                <p className="text-xs text-ctu-muted mt-0.5">
                  Create a coupon code that customers can enter on the Cart screen.
                </p>
              </div>

              <form onSubmit={handleGenerateVoucherCode} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select
                  value={selectedRewardForCode || rewards[0]?.id || ''}
                  onChange={(e) => setSelectedRewardForCode(e.target.value)}
                  className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-bold text-ctu-dark focus:outline-none focus:ring-2 focus:ring-ctu-orange/50"
                >
                  {rewards.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title} (₱{r.discount_amount || 0} off)
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  value={customVoucherCode}
                  onChange={(e) => setCustomVoucherCode(e.target.value.toUpperCase())}
                  placeholder="Custom code (or leave blank to auto-generate)"
                  className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-mono font-bold uppercase text-ctu-dark focus:outline-none focus:ring-2 focus:ring-ctu-orange/50"
                />

                <button
                  type="submit"
                  className="px-5 py-3 bg-ctu-dark hover:bg-black text-white rounded-2xl text-xs font-black transition-all active:scale-95"
                >
                  Generate Code
                </button>
              </form>

              {loadingExtra ? (
                <div className="py-4 text-xs text-ctu-muted flex items-center gap-2">
                  <Loader2 size={14} className="animate-spin" />
                  <span>Loading voucher codes…</span>
                </div>
              ) : vouchers.length > 0 ? (
                <div className="divide-y divide-gray-100 border-t border-gray-100 pt-2">
                  {vouchers.slice(0, 12).map((v) => (
                    <div key={v.code} className="py-2.5 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-mono font-black text-ctu-dark">{v.code}</span>
                        <span className="text-ctu-muted ml-2">· {v.rewards?.title || v.reward_id}</span>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                          v.is_redeemed
                            ? 'bg-gray-100 text-gray-500'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}
                      >
                        {v.is_redeemed ? 'Redeemed' : 'Available'}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-ctu-muted">No voucher codes generated yet.</p>
              )}
            </div>
          </div>
        )}

        {/* ── TAB 3: ORDERS ───────────────────────────────────────────────── */}
        {activeTab === 'orders' && (() => {
          const orderStatuses = ['All', 'Pending', 'Preparing', 'Ready for Pickup', 'Completed', 'Cancelled'];
          const filteredOrders = orderStatusFilter === 'All'
            ? adminOrders
            : adminOrders.filter((o) => o.status === orderStatusFilter);

          return (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h3 className="text-lg font-black text-ctu-dark">Recent Kiosk Orders</h3>
                <div className="flex flex-wrap gap-1.5">
                  {orderStatuses.map((status) => {
                    const count = status === 'All'
                      ? adminOrders.length
                      : adminOrders.filter((o) => o.status === status).length;
                    const active = orderStatusFilter === status;
                    return (
                      <button
                        key={status}
                        onClick={() => setOrderStatusFilter(status)}
                        className={`px-3 py-1.5 rounded-xl text-[11px] font-black transition-all border ${
                          active
                            ? 'bg-ctu-orange text-white border-orange-400 shadow-xs'
                            : 'bg-white text-ctu-muted hover:text-ctu-dark border-ctu-border'
                        }`}
                      >
                        {status} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>

              {loadingExtra ? (
                <div className="py-8 text-xs text-ctu-muted flex items-center gap-2">
                  <Loader2 size={15} className="animate-spin" />
                  <span>Loading orders…</span>
                </div>
              ) : filteredOrders.length === 0 ? (
                <div className="bg-white rounded-3xl p-8 text-center border border-ctu-border text-xs text-ctu-muted">
                  No {orderStatusFilter === 'All' ? '' : `${orderStatusFilter.toLowerCase()} `}orders recorded yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="bg-white rounded-3xl p-4 border border-ctu-border shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-mono text-xs font-black text-ctu-dark">{ord.id}</p>
                        <p className="text-[11px] text-ctu-muted">
                          {ord.date} · {ord.paymentMethod} · ₱{Number(ord.total || 0).toFixed(2)}
                        </p>
                      </div>
                      <select
                        value={ord.status}
                        onChange={(e) => handleOrderStatusChange(ord.id, e.target.value)}
                        className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-ctu-dark"
                      >
                        {['Pending', 'Preparing', 'Ready for Pickup', 'Completed', 'Cancelled'].map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })()}
      </div>

      {/* ── PRODUCT MODAL FORM ────────────────────────────────────────────── */}
      {showProductForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs overflow-y-auto"
          onClick={() => setShowProductForm(false)}
        >
          <div
            className="bg-white w-full max-w-2xl rounded-3xl p-6 sm:p-7 shadow-2xl border border-gray-100 space-y-5 my-8 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-black text-ctu-dark">
                {editingProductId ? 'Edit Menu Item' : 'Upload New Menu Item'}
              </h3>
              <button
                onClick={() => setShowProductForm(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-ctu-dark">Item Name</label>
                  <input
                    type="text"
                    required
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    placeholder="e.g. CTU Varsity Jacket"
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-semibold text-ctu-dark"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-ctu-dark">Category</label>
                  <select
                    value={productForm.category}
                    onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-semibold text-ctu-dark"
                  >
                    {(availableCategories.length > 0 ? availableCategories : ['Apparel', 'Accessories', 'Drinkware']).map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-ctu-dark">Price (₱)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    placeholder="350.00"
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-semibold text-ctu-dark"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-ctu-dark">Stock Count</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={productForm.stockCount}
                    onChange={(e) => setProductForm({ ...productForm, stockCount: e.target.value })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-semibold text-ctu-dark"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-ctu-dark">Tag</label>
                  <input
                    type="text"
                    value={productForm.tag}
                    onChange={(e) => setProductForm({ ...productForm, tag: e.target.value })}
                    placeholder="CAMPUS ESSENTIALS"
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-semibold text-ctu-dark"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-ctu-dark">Sizes (comma separated)</label>
                  <input
                    type="text"
                    value={productForm.sizesText}
                    onChange={(e) => setProductForm({ ...productForm, sizesText: e.target.value })}
                    placeholder="S, M, L, XL"
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-semibold text-ctu-dark"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-extrabold uppercase tracking-wider text-ctu-dark">Description</label>
                <textarea
                  rows={2}
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  placeholder="e.g. Simple plain University T-Shirt or University Made pens and notebook"
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-semibold text-ctu-dark"
                />
              </div>

              {/* Image Upload + Asset Picker */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-ctu-dark">
                    Product Image
                  </label>
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 bg-ctu-orangeLight text-ctu-orange rounded-xl text-xs font-black border border-orange-200 hover:bg-orange-100">
                    <Upload size={13} />
                    <span>{uploadingImage ? 'Uploading…' : 'Upload File'}</span>
                    <input type="file" accept="image/*" onChange={handleImageFileChange} className="hidden" />
                  </label>
                </div>

                <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 max-h-32 overflow-y-auto p-2 bg-gray-50 rounded-2xl border border-gray-200">
                  {LOCAL_PRODUCT_ASSETS.map((assetPath) => {
                    const selected = productForm.image === assetPath;
                    return (
                      <button
                        type="button"
                        key={assetPath}
                        onClick={() => setProductForm({ ...productForm, image: assetPath })}
                        className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                          selected ? 'border-ctu-orange ring-2 ring-ctu-orange/30' : 'border-transparent hover:border-gray-300'
                        }`}
                      >
                        <img src={assetPath} alt="" className="w-full h-full object-cover" />
                        {selected && (
                          <span className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-ctu-orange text-white flex items-center justify-center">
                            <Check size={10} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.inStock}
                    onChange={(e) => setProductForm({ ...productForm, inStock: e.target.checked })}
                    className="w-4 h-4 accent-ctu-orange"
                  />
                  <span className="text-xs font-bold text-ctu-dark">In Stock / Available on Kiosk</span>
                </label>

                <button
                  type="submit"
                  disabled={savingProduct}
                  className="px-7 py-3.5 bg-ctu-orange hover:bg-orange-600 text-white rounded-2xl text-xs font-black shadow-lg border-2 border-orange-400 disabled:opacity-60"
                >
                  {savingProduct ? 'Saving…' : (editingProductId ? 'Save Changes' : 'Create Item')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── COUPON / REWARD MODAL FORM ────────────────────────────────────── */}
      {showRewardForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs"
          onClick={() => setShowRewardForm(false)}
        >
          <div
            className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl border border-gray-100 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-black text-ctu-dark">
                {editingRewardId ? 'Edit Coupon / Reward' : 'New Coupon / Reward'}
              </h3>
              <button
                onClick={() => setShowRewardForm(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveReward} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-[11px] font-extrabold uppercase tracking-wider text-ctu-dark">Title</label>
                <input
                  type="text"
                  required
                  value={rewardForm.title}
                  onChange={(e) => setRewardForm({ ...rewardForm, title: e.target.value })}
                  placeholder="e.g. ₱100 Apparel Voucher"
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-semibold text-ctu-dark"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-ctu-dark">Points Cost</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={rewardForm.cost}
                    onChange={(e) => setRewardForm({ ...rewardForm, cost: e.target.value })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-semibold text-ctu-dark"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-ctu-dark">Discount (₱)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={rewardForm.discount_amount}
                    onChange={(e) => setRewardForm({ ...rewardForm, discount_amount: e.target.value })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-semibold text-ctu-dark"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-extrabold uppercase tracking-wider text-ctu-dark">Description</label>
                <textarea
                  rows={2}
                  value={rewardForm.description}
                  onChange={(e) => setRewardForm({ ...rewardForm, description: e.target.value })}
                  placeholder="Applicable on any campus merchandise…"
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-semibold text-ctu-dark"
                />
              </div>

              <button
                type="submit"
                disabled={savingReward}
                className="w-full py-3.5 bg-ctu-orange hover:bg-orange-600 text-white rounded-2xl text-xs font-black shadow-lg border-2 border-orange-400 disabled:opacity-60"
              >
                {savingReward ? 'Saving…' : (editingRewardId ? 'Save Coupon' : 'Create Coupon')}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
