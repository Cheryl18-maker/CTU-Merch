import React, { useState, useEffect, useMemo, useCallback } from 'react';

import Header from './components/Header.jsx';
import WelcomeScreen from './components/WelcomeScreen.jsx';
import CatalogScreen from './components/CatalogScreen.jsx';
import ProductDetailModal from './components/ProductDetailModal.jsx';
import CartScreen from './components/CartScreen.jsx';
import CheckoutScreen from './components/CheckoutScreen.jsx';
import ConfirmWalletModal from './components/ConfirmWalletModal.jsx';
import InsufficientBalanceModal from './components/InsufficientBalanceModal.jsx';
import OrderSuccessScreen from './components/OrderSuccessScreen.jsx';
import OrderHistoryScreen from './components/OrderHistoryScreen.jsx';
import RewardsScreen from './components/RewardsScreen.jsx';
import TopUpModal from './components/TopUpModal.jsx';
import ReceiptModal from './components/ReceiptModal.jsx';
import LoginModal from './components/LoginModal.jsx';
import AdminDashboard from './components/AdminDashboard.jsx';

import { 
  fetchSupabaseProducts, 
  fetchSupabaseRewards,
  fetchSupabaseOrders,
  fetchProfileByAuthId,
  updateSupabaseProfile,
  createSupabaseOrder, 
  createSupabaseVoucher,
  decrementProductStock,
  updateSupabaseOrderStatus,
  validateCouponCode,
  markVoucherRedeemed,
  isSupabaseConfigured,
  onAuthStateChange,
  signOut
} from './supabase.js';

// Default initial products matching Figma and backend
const INITIAL_PRODUCTS = [
  {
    id: "ctu-tee-classic",
    name: "CTU Classic Tee",
    tag: "CAMPUS ESSENTIALS",
    category: "Apparel",
    price: 350.00,
    image: "/assets/products/prod_1.png",
    gallery: [
      "/assets/products/prod_1.png",
      "/assets/products/detail_main.png",
      "/assets/products/detail_thumb1.png"
    ],
    description: "Your everyday campus essential. Soft breathable cotton, a relaxed unisex fit, and bold CTU lettering.",
    inStock: true,
    stockCount: 18,
    stockInfo: "18 available in White / M",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: [
      { name: "White", hex: "#FFFFFF", border: "#E5E5E5" },
      { name: "Orange", hex: "#F47721", border: "#F47721" }
    ]
  },
  {
    id: "ctu-varsity-hoodie",
    name: "Varsity Hoodie",
    tag: "CAMPUS ESSENTIALS",
    category: "Apparel",
    price: 850.00,
    image: "/assets/products/prod_2.jpg",
    gallery: [
      "/assets/products/prod_2.jpg",
      "/assets/products/prod_8.png"
    ],
    description: "Heavyweight premium cotton fleece hoodie featuring embroidered Cebu Technological University crest.",
    inStock: true,
    stockCount: 12,
    stockInfo: "12 available across all sizes",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: [
      { name: "Orange", hex: "#F47721", border: "#F47721" },
      { name: "Navy Blue", hex: "#1B2A4A", border: "#1B2A4A" },
      { name: "Gray", hex: "#8A8D91", border: "#8A8D91" }
    ]
  },
  {
    id: "ctu-everyday-tote",
    name: "Everyday Tote",
    tag: "DAILY COMPANIONS",
    category: "Accessories",
    price: 250.00,
    image: "/assets/products/prod_3.jpg",
    gallery: ["/assets/products/prod_3.jpg"],
    description: "Heavy-duty canvas tote with reinforced handles. Perfect for campus notebooks, laptops, and everyday essentials.",
    inStock: true,
    stockCount: 35,
    stockInfo: "35 available",
    sizes: ["Standard"],
    colors: [
      { name: "Natural Cream", hex: "#F5F2EB", border: "#D8D4CA" },
      { name: "CTU Orange", hex: "#F47721", border: "#F47721" }
    ]
  },
  {
    id: "ctu-campus-cap",
    name: "Campus Cap",
    tag: "DAILY COMPANIONS",
    category: "Accessories",
    price: 280.00,
    image: "/assets/products/prod_4.jpg",
    gallery: ["/assets/products/prod_4.jpg"],
    description: "Classic 6-panel unstructured dad cap with 3D CTU monogram embroidery and brass buckle closure.",
    inStock: true,
    stockCount: 24,
    stockInfo: "24 available",
    sizes: ["Adjustable"],
    colors: [
      { name: "Black", hex: "#252525", border: "#252525" },
      { name: "CTU Orange", hex: "#F47721", border: "#F47721" }
    ]
  },
  {
    id: "ctu-stainless-tumbler",
    name: "Stainless Tumbler 750ml",
    tag: "CAMPUS ESSENTIALS",
    category: "Drinkware",
    price: 420.00,
    image: "/assets/products/prod_5.jpg",
    gallery: ["/assets/products/prod_5.jpg"],
    description: "Double-wall vacuum insulated flask. Keeps campus coffee hot for 12 hours or cold iced drinks chilled for 24 hours.",
    inStock: true,
    stockCount: 15,
    stockInfo: "15 available",
    sizes: ["750 ml"],
    colors: [
      { name: "Matte White", hex: "#FFFFFF", border: "#E5E5E5" },
      { name: "Matte Black", hex: "#252525", border: "#252525" },
      { name: "CTU Orange", hex: "#F47721", border: "#F47721" }
    ]
  },
  {
    id: "ctu-official-lanyard",
    name: "Official Campus Lanyard",
    tag: "DAILY COMPANIONS",
    category: "Accessories",
    price: 120.00,
    image: "/assets/products/prod_6.png",
    gallery: ["/assets/products/prod_6.png"],
    description: "High-density woven lanyard with metal swivel clasp and safety breakaway buckle for CTU Student/Faculty ID cards.",
    inStock: true,
    stockCount: 80,
    stockInfo: "80 available",
    sizes: ["Standard"],
    colors: [
      { name: "CTU Orange", hex: "#F47721", border: "#F47721" }
    ]
  },
  {
    id: "ctu-enamel-pin-set",
    name: "CTU Heritage Pin Set",
    tag: "COLLECTIBLES",
    category: "Accessories",
    price: 180.00,
    image: "/assets/products/prod_7.png",
    gallery: ["/assets/products/prod_7.png"],
    description: "Set of 3 die-cast hard enamel collectible pins with gold plating and rubber clutches.",
    inStock: true,
    stockCount: 40,
    stockInfo: "40 sets available",
    sizes: ["Set of 3"],
    colors: [
      { name: "Gold / Enamel", hex: "#D4AF37", border: "#B3922D" }
    ]
  },
  {
    id: "ctu-ceramic-mug",
    name: "CTU Ceramic Coffee Mug",
    tag: "DRINKWARE",
    category: "Drinkware",
    price: 200.00,
    image: "/assets/products/prod_11.png",
    gallery: ["/assets/products/prod_11.png"],
    description: "Classic 11oz ceramic mug featuring the Cebu Technological University seal in durable glaze.",
    inStock: true,
    stockCount: 26,
    stockInfo: "26 available",
    sizes: ["11 oz"],
    colors: [
      { name: "Gloss White", hex: "#FFFFFF", border: "#E5E5E5" },
      { name: "Navy Blue", hex: "#1B2A4A", border: "#1B2A4A" }
    ]
  }
];

// Guest user — the default starting state
const GUEST_USER = {
  id: null,
  name: 'Guest',
  role: 'Guest',
  department: '',
  campus: 'Main Campus',
  balance: 0,
  points: 0,
  isGuest: true,
  email: null
};

const INITIAL_ORDERS = [
  {
    id: "CTU-ORD-84920",
    date: "Nov 25, 2026 · 02:15 PM",
    status: "Ready for Pickup",
    pickupLocation: "Campus Store Counter A",
    kioskTerminal: "Kiosk Terminal #01 (Main Building)",
    paymentMethod: "Campus Student Wallet",
    subtotal: 600.00,
    tax: 0.00,
    discount: 0.00,
    total: 600.00,
    items: [
      {
        id: "ctu-tee-classic",
        name: "CTU Classic Tee",
        size: "M",
        color: "White",
        price: 350.00,
        quantity: 1,
        image: "/assets/products/prod_1.png"
      },
      {
        id: "ctu-everyday-tote",
        name: "Everyday Tote",
        size: "Standard",
        color: "Natural Cream",
        price: 250.00,
        quantity: 1,
        image: "/assets/products/prod_3.jpg"
      }
    ]
  }
];

const INITIAL_REWARDS = [
  {
    id: "rew-1",
    title: "CTU Sticker Pack (5-pcs)",
    cost: 150,
    description: "Waterproof vinyl campus decals for laptops and water bottles.",
    icon: "sparkles"
  },
  {
    id: "rew-2",
    title: "₱50 Merchandise Voucher",
    cost: 250,
    description: "₱50 discount applicable on any campus apparel item.",
    icon: "ticket"
  },
  {
    id: "rew-3",
    title: "CTU Heritage Lanyard",
    cost: 300,
    description: "Free official university ID lanyard with metal clasp.",
    icon: "award"
  },
  {
    id: "rew-4",
    title: "Free Campus Store Tote",
    cost: 450,
    description: "Complimentary standard CTU canvas shopping tote.",
    icon: "shopping-bag"
  }
];

export default function App() {
  // Navigation & Screen View
  const [currentScreen, setCurrentScreen] = useState('welcome');
  
  // Data States
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [categories, setCategories] = useState(["All merchandise", "Apparel", "Accessories", "Drinkware"]);
  const [selectedCategory, setSelectedCategory] = useState("All merchandise");
  const [searchQuery, setSearchQuery] = useState("");
  // Always start as guest
  const [user, setUser] = useState(GUEST_USER);
  const [cart, setCart] = useState([]);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [rewards, setRewards] = useState(INITIAL_REWARDS);

  // Modals & Active Flows
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showTopUp, setShowTopUp] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showWalletConfirm, setShowWalletConfirm] = useState(false);
  const [showInsufficientBalance, setShowInsufficientBalance] = useState(false);
  const [insufficientData, setInsufficientData] = useState({ required: 0, current: 0 });
  const [selectedReceiptOrder, setSelectedReceiptOrder] = useState(null);
  const [lastCompletedOrder, setLastCompletedOrder] = useState(null);

  // ── Auth state listener ───────────────────────────────────────────────────
  useEffect(() => {
    const unsubscribe = onAuthStateChange(async (event, session) => {
      if ((event === 'SIGNED_IN' || event === 'INITIAL_SESSION') && session?.user) {
        const profile = await fetchProfileByAuthId(session.user.id, session.user.email);
        const resolvedId = profile?.id || session.user.id;
        if (profile) {
          setUser({
            id: resolvedId,
            name: profile.name || session.user.email,
            email: profile.email || session.user.email,
            role: profile.role || 'Student',
            department: profile.department || '',
            campus: profile.campus || 'Main Campus',
            balance: Number(profile.balance || 0),
            points: Number(profile.points || 0),
            isGuest: false
          });
        } else {
          setUser({
            id: resolvedId,
            name: session.user.user_metadata?.full_name || session.user.email,
            email: session.user.email,
            role: session.user.user_metadata?.role || 'Student',
            department: '',
            campus: 'Main Campus',
            balance: 0,
            points: 0,
            isGuest: false
          });
        }
        // Restore saved cart for this logged-in user and merge any current guest cart items
        try {
          const savedRaw = localStorage.getItem(`ctu_cart_${resolvedId}`);
          const savedCart = savedRaw ? JSON.parse(savedRaw) : [];
          setCart((currentGuestCart) => {
            if (!Array.isArray(savedCart) || savedCart.length === 0) return currentGuestCart;
            if (!Array.isArray(currentGuestCart) || currentGuestCart.length === 0) return savedCart;
            const merged = [...savedCart];
            for (const gItem of currentGuestCart) {
              const idx = merged.findIndex(
                (i) => i.id === gItem.id && i.size === gItem.size && i.color === gItem.color
              );
              if (idx !== -1) {
                merged[idx] = { ...merged[idx], quantity: merged[idx].quantity + gItem.quantity };
              } else {
                merged.push(gItem);
              }
            }
            return merged;
          });
        } catch {
          // Ignore storage parse errors
        }

        const sbOrders = await fetchSupabaseOrders(resolvedId);
        if (sbOrders) setOrders(sbOrders);
      } else if (event === 'SIGNED_OUT') {
        setUser(GUEST_USER);
        setAppliedCoupon(null);
      }
    });
    return unsubscribe;
  }, []);

  // Persist cart automatically for logged-in users/students
  useEffect(() => {
    if (!user?.isGuest && user?.id) {
      try {
        localStorage.setItem(`ctu_cart_${user.id}`, JSON.stringify(cart));
      } catch {
        // Ignore storage errors
      }
    }
  }, [cart, user?.isGuest, user?.id]);

  // Load products & rewards from Supabase on mount (only fall back to FastAPI if Supabase had no data)
  useEffect(() => {
    const initializeData = async () => {
      let hasSupabaseProducts = false;
      let hasSupabaseRewards = false;

      if (isSupabaseConfigured) {
        try {
          const [sbProds, sbRewards] = await Promise.allSettled([
            fetchSupabaseProducts(),
            fetchSupabaseRewards()
          ]);
          if (sbProds.status === 'fulfilled' && sbProds.value?.length > 0) {
            setProducts(sbProds.value);
            hasSupabaseProducts = true;
          }
          if (sbRewards.status === 'fulfilled' && sbRewards.value?.length > 0) {
            setRewards(sbRewards.value);
            hasSupabaseRewards = true;
          }
        } catch (err) {
          console.warn('Supabase fetch fallback:', err);
        }
      }
      // FastAPI proxy fallback (only for items not loaded from Supabase)
      try {
        const [prodRes, catRes, ordersRes, rewRes] = await Promise.allSettled([
          !hasSupabaseProducts ? fetch('/api/products').then(r => r.ok ? r.json() : null) : Promise.resolve(null),
          fetch('/api/categories').then(r => r.ok ? r.json() : null),
          fetch('/api/orders').then(r => r.ok ? r.json() : null),
          !hasSupabaseRewards ? fetch('/api/rewards').then(r => r.ok ? r.json() : null) : Promise.resolve(null),
        ]);
        if (prodRes.status === 'fulfilled' && prodRes.value?.length > 0) setProducts(prodRes.value);
        if (catRes.status === 'fulfilled' && catRes.value) setCategories(catRes.value);
        if (ordersRes.status === 'fulfilled' && ordersRes.value) setOrders(ordersRes.value);
        if (rewRes.status === 'fulfilled' && rewRes.value?.rewards) setRewards(rewRes.value.rewards);
      } catch (err) {
        console.warn('Backend proxy initialization:', err);
      }
    };
    initializeData();
  }, []);

  // Computed Cart metrics
  const cartCount = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  }, [cart]);

  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [cart]);

  const couponDiscount = useMemo(() => {
    if (!appliedCoupon) return 0;
    return Math.min(cartSubtotal, Number(appliedCoupon.discount || 0));
  }, [appliedCoupon, cartSubtotal]);

  const cartTotal = useMemo(() => {
    return Math.max(0, cartSubtotal - couponDiscount);
  }, [cartSubtotal, couponDiscount]);

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchCat =
        selectedCategory === "All merchandise" ||
        p.category?.toLowerCase() === selectedCategory?.toLowerCase();
      const matchSearch =
        !searchQuery.trim() ||
        p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (p.tag && p.tag.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchCat && matchSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  // Cart operations (guests and signed-in users can add to cart)
  const handleAddToCart = (item) => {
    setCart((prev) => {
      const existingIdx = prev.findIndex(
        (i) => i.id === item.id && i.size === item.size && i.color === item.color
      );
      if (existingIdx !== -1) {
        const next = [...prev];
        next[existingIdx] = {
          ...next[existingIdx],
          quantity: next[existingIdx].quantity + item.quantity
        };
        return next;
      }
      return [...prev, item];
    });
  };

  const handleQuickAdd = (product) => {
    handleAddToCart({
      id: product.id,
      name: product.name,
      size: product.sizes?.[0] || 'Standard',
      color: product.colors?.[0]?.name || 'Standard',
      price: product.price,
      quantity: 1,
      image: product.image
    });
  };

  const handleUpdateQuantity = (index, newQty) => {
    if (newQty <= 0) {
      handleRemoveItem(index);
      return;
    }
    setCart((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], quantity: newQty };
      return next;
    });
  };

  const handleRemoveItem = (index) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  const handleClearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
  };

  // Coupon handling
  const handleApplyCoupon = async (code) => {
    if (!requireAuth()) return { valid: false, message: 'Please log in first.' };
    const result = await validateCouponCode(code);
    if (result.valid) {
      setAppliedCoupon({
        code: result.voucher.code,
        title: result.title,
        discount: result.discount
      });
    }
    return result;
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
  };

  // Top Up Operation
  const handleTopUp = async (amount, _method) => {
    const nextBalance = Number(user.balance || 0) + Number(amount || 0);
    setUser((prev) => ({ ...prev, balance: nextBalance }));
    if (isSupabaseConfigured && user?.id) {
      await updateSupabaseProfile(user.id, { balance: nextBalance });
    }
  };

  // Hidden / Promo Code Redemption on Rewards Screen
  const handleRedeemPromoCode = async (rawCode) => {
    if (!requireAuth()) return { ok: false, message: 'Please log in first.' };
    const code = rawCode.trim().toUpperCase();
    if (!code) return { ok: false, message: 'Please enter a code.' };

    const storageKey = `ctu_redeemed_promos_${user.id}`;
    const used = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (used.includes(code)) {
      return { ok: false, message: 'You have already redeemed this promo code.' };
    }

    const HIDDEN_PROMOS = {
      CTUPOINTS100: { points: 100, balance: 0, label: '+100 CTU Points added!' },
      CTUPOINTS250: { points: 250, balance: 0, label: '+250 CTU Points added!' },
      CTUFREE50: { points: 0, balance: 50, label: '+₱50.00 Wallet Top-Up added!' },
      CTUBONUS100: { points: 0, balance: 100, label: '+₱100.00 Wallet Top-Up added!' },
      CTUGIFT200: { points: 0, balance: 200, label: '+₱200.00 Wallet Top-Up added!' },
      CTUVIP500: { points: 100, balance: 500, label: '+₱500.00 Wallet Top-Up & +100 Points added!' },
      CTUSTICKER: { points: 150, balance: 0, label: 'Freebie unlocked! +150 Points credited for your CTU Sticker Pack.' }
    };

    const promo = HIDDEN_PROMOS[code];
    if (promo) {
      const nextPoints = Number(user.points || 0) + promo.points;
      const nextBalance = Number(user.balance || 0) + promo.balance;
      setUser((prev) => ({ ...prev, points: nextPoints, balance: nextBalance }));
      localStorage.setItem(storageKey, JSON.stringify([...used, code]));
      if (isSupabaseConfigured && user?.id) {
        await updateSupabaseProfile(user.id, { points: nextPoints, balance: nextBalance });
      }
      return { ok: true, message: promo.label };
    }

    // Check Supabase reward_vouchers table
    const check = await validateCouponCode(code);
    if (check.valid) {
      const bonus = Number(check.discount || 50);
      const nextBalance = Number(user.balance || 0) + bonus;
      setUser((prev) => ({ ...prev, balance: nextBalance }));
      if (isSupabaseConfigured && user?.id) {
        await Promise.allSettled([
          markVoucherRedeemed(code, null),
          updateSupabaseProfile(user.id, { balance: nextBalance })
        ]);
      }
      return { ok: true, message: `Voucher "${check.title}" redeemed! +₱${bonus.toFixed(2)} credited to your wallet.` };
    }

    return { ok: false, message: check.message || 'Invalid or already redeemed code.' };
  };

  // ── Auth helpers ──────────────────────────────────────────────────────────
  // Opens login modal if the user is a guest; returns false to block action
  const requireAuth = useCallback(() => {
    if (user.isGuest) {
      setShowLoginModal(true);
      return false;
    }
    return true;
  }, [user.isGuest]);

  // Called by LoginModal after Supabase resolves (profile loaded via listener)
  const handleLogin = (_supabaseUser) => {
    // Profile is loaded by the onAuthStateChange listener — nothing extra needed
  };

  const handleContinueAsGuest = () => {
    setUser(GUEST_USER);
  };

  const handleLogout = async () => {
    await signOut();
    setUser(GUEST_USER);
    setCart([]);
    setAppliedCoupon(null);
    setOrders(INITIAL_ORDERS);
    setCurrentScreen('welcome');
  };

  // Checkout flow
  const handleInitiatePayment = (paymentMethod) => {
    if (paymentMethod === 'Campus Student Wallet') {
      if (user.isGuest) {
        setShowLoginModal(true);
        return;
      }
      if (user.balance < cartTotal) {
        setInsufficientData({
          required: cartTotal,
          current: user.balance
        });
        setShowInsufficientBalance(true);
        return;
      }
      setShowWalletConfirm(true);
    } else {
      finalizeOrder(paymentMethod);
    }
  };

  const handleMarkOrderCompleted = async (orderId) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: 'Completed' } : o))
    );
    if (isSupabaseConfigured) {
      await updateSupabaseOrderStatus(orderId, 'Completed');
    }
  };

  const finalizeOrder = async (paymentMethod) => {
    const subtotal = cartSubtotal;
    const discount = couponDiscount;
    const total = cartTotal;
    const isGuestOrder = Boolean(user?.isGuest);
    const earnedPoints = isGuestOrder ? 0 : Math.floor(total / 10);
    const initialStatus = paymentMethod === 'Cash at Counter' ? 'Pending' : 'Preparing';
    const orderId = `CTU-ORD-${Math.floor(10000 + Math.random() * 90000)}`;
    const newOrder = {
      id: orderId,
      user_id: isGuestOrder ? null : user?.id,
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      }) + ' · ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: initialStatus,
      pickupLocation: "Campus Store Counter A",
      kioskTerminal: "Kiosk Terminal #01 (Main Gate)",
      paymentMethod: paymentMethod,
      subtotal: subtotal,
      tax: 0.00,
      discount: discount,
      total: total,
      pointsEarned: earnedPoints,
      items: [...cart]
    };

    // 1. Try Supabase order insertion + voucher redemption + stock & profile updates
    if (isSupabaseConfigured) {
      try {
        await createSupabaseOrder(newOrder);
        if (appliedCoupon?.code) {
          await markVoucherRedeemed(appliedCoupon.code, orderId);
        }
        await decrementProductStock(cart);
        if (!isGuestOrder && user?.id) {
          const nextBalance = paymentMethod === 'Campus Student Wallet'
            ? Math.max(0, user.balance - total)
            : user.balance;
          const nextPoints = user.points + earnedPoints;
          await updateSupabaseProfile(user.id, { balance: nextBalance, points: nextPoints });
        }
      } catch (e) {
        console.warn('Supabase order creation skipped:', e);
      }
    } else {
      // 2. Try FastAPI Backend only when Supabase is not configured
      try {
        const res = await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: cart,
            paymentMethod: paymentMethod,
            discount: discount
          })
        });
        if (res.ok) {
          const data = await res.json();
          if (data.order) {
            setOrders((prev) => [data.order, ...prev]);
            setLastCompletedOrder(data.order);
          } else {
            setOrders((prev) => [newOrder, ...prev]);
            setLastCompletedOrder(newOrder);
          }
          if (!isGuestOrder && data.remainingBalance !== undefined) {
            setUser((prev) => ({
              ...prev,
              balance: data.remainingBalance,
              points: data.updatedPoints ?? prev.points + earnedPoints
            }));
          }
          setCart([]);
          setAppliedCoupon(null);
          setCurrentScreen('success');
          return;
        }
      } catch {
        // Offline fallback
      }
    }

    // Update local product stock counts
    setProducts((prev) =>
      prev.map((p) => {
        const orderedQty = cart
          .filter((item) => item.id === p.id)
          .reduce((sum, item) => sum + item.quantity, 0);
        if (orderedQty === 0) return p;
        const nextStock = Math.max(0, (p.stockCount ?? 0) - orderedQty);
        return {
          ...p,
          stockCount: nextStock,
          inStock: nextStock > 0,
          stockInfo: nextStock > 0 ? `${nextStock} available` : 'Out of stock'
        };
      })
    );

    // Local state update (only for signed-in users; guests have zero order history)
    if (!isGuestOrder) {
      if (paymentMethod === 'Campus Student Wallet') {
        setUser((prev) => ({
          ...prev,
          balance: Math.max(0, prev.balance - total),
          points: prev.points + earnedPoints
        }));
      } else {
        setUser((prev) => ({
          ...prev,
          points: prev.points + earnedPoints
        }));
      }
      setOrders((prev) => [newOrder, ...prev]);
    }

    // Automatically advance GCash / Student Wallet orders from 'Preparing' -> 'Ready for Pickup'
    if (initialStatus === 'Preparing') {
      setTimeout(async () => {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId && o.status === 'Preparing' ? { ...o, status: 'Ready for Pickup' } : o))
        );
        setLastCompletedOrder((prev) =>
          prev?.id === orderId && prev?.status === 'Preparing' ? { ...prev, status: 'Ready for Pickup' } : prev
        );
        if (isSupabaseConfigured) {
          await updateSupabaseOrderStatus(orderId, 'Ready for Pickup');
        }
      }, 5000);
    }

    setLastCompletedOrder(newOrder);
    setCart([]);
    setAppliedCoupon(null);
    setCurrentScreen('success');
  };

  // Rewards redemption (requires auth)
  const handleRedeemReward = async (reward) => {
    if (!requireAuth()) return null;

    if (user.points >= reward.cost) {
      const voucherCode = `CTU-REW-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      const nextPoints = user.points - reward.cost;
      setUser((prev) => ({ ...prev, points: nextPoints }));
      if (isSupabaseConfigured && user?.id) {
        await Promise.allSettled([
          updateSupabaseProfile(user.id, { points: nextPoints }),
          createSupabaseVoucher({ code: voucherCode, rewardId: reward.id, userId: user.id })
        ]);
      }
      return { voucherCode };
    }
    return null;
  };

  // Reset kiosk
  const handleResetKiosk = () => {
    setCart([]);
    setUser(GUEST_USER);
    setCurrentScreen('welcome');
    setSelectedProduct(null);
    setShowTopUp(false);
    setShowLoginModal(false);
    setShowWalletConfirm(false);
    setShowInsufficientBalance(false);
  };

  return (
    <div className="min-h-screen w-full bg-ctu-bg text-slate-800 font-sans selection:bg-ctu-orange selection:text-white flex flex-col">
      
      {/* Global Kiosk Header */}
      <Header
        currentScreen={currentScreen}
        onNavigate={setCurrentScreen}
        cartCount={cartCount}
        cartTotal={cartTotal}
        user={user}
        onOpenTopUp={() => requireAuth() && setShowTopUp(true)}
        onOpenLogin={() => setShowLoginModal(true)}
        onLogout={handleLogout}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col w-full">
        {currentScreen === 'welcome' && (
          <WelcomeScreen
            onStartShopping={() => {
              setSelectedCategory('All merchandise');
              setCurrentScreen('catalog');
            }}
            onNavigate={setCurrentScreen}
            onSelectCategory={setSelectedCategory}
            user={user}
            onOpenTopUp={() => requireAuth() && setShowTopUp(true)}
            onOpenLogin={() => setShowLoginModal(true)}
          />
        )}

        {currentScreen === 'catalog' && (
          <CatalogScreen
            products={filteredProducts}
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSelectProduct={setSelectedProduct}
            onQuickAdd={handleQuickAdd}
            cartCount={cartCount}
            cartTotal={cartTotal}
            onViewCart={() => setCurrentScreen('cart')}
            onNavigateHome={() => setCurrentScreen('welcome')}
            user={user}
            onOpenLogin={() => setShowLoginModal(true)}
          />
        )}

        {currentScreen === 'cart' && (
          <CartScreen
            cart={cart}
            user={user}
            appliedCoupon={appliedCoupon}
            onApplyCoupon={handleApplyCoupon}
            onRemoveCoupon={handleRemoveCoupon}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveItem}
            onClearCart={handleClearCart}
            onProceedToCheckout={() => setCurrentScreen('checkout')}
            onContinueShopping={() => setCurrentScreen('catalog')}
            onOpenLogin={() => setShowLoginModal(true)}
          />
        )}

        {currentScreen === 'checkout' && (
          <CheckoutScreen
            cart={cart}
            user={user}
            appliedCoupon={appliedCoupon}
            onConfirmOrder={handleInitiatePayment}
            onBackToCart={() => setCurrentScreen('cart')}
            onOpenTopUp={() => setShowTopUp(true)}
          />
        )}

        {currentScreen === 'success' && (
          <OrderSuccessScreen
            order={lastCompletedOrder || orders[0]}
            isReceiptOpen={Boolean(selectedReceiptOrder)}
            onHome={() => setCurrentScreen('welcome')}
            onViewReceipt={() => setSelectedReceiptOrder(lastCompletedOrder || orders[0])}
          />
        )}

        {currentScreen === 'orders' && (
          <OrderHistoryScreen
            user={user}
            orders={orders}
            onSelectOrder={(ord) => setSelectedReceiptOrder(ord)}
            onMarkOrderCompleted={handleMarkOrderCompleted}
            onBackToCatalog={() => setCurrentScreen('catalog')}
            onOpenLogin={() => setShowLoginModal(true)}
          />
        )}

        {currentScreen === 'rewards' && (
          <RewardsScreen
            user={user}
            rewards={rewards}
            onRedeemReward={handleRedeemReward}
            onRedeemPromoCode={handleRedeemPromoCode}
            onOpenTopUp={() => requireAuth() && setShowTopUp(true)}
            onBackToCatalog={() => setCurrentScreen('catalog')}
            onOpenLogin={() => setShowLoginModal(true)}
          />
        )}

        {currentScreen === 'admin' && (
          <AdminDashboard
            user={user}
            products={products}
            setProducts={setProducts}
            rewards={rewards}
            setRewards={setRewards}
            categories={categories}
            onNavigate={setCurrentScreen}
          />
        )}
      </main>

      {/* Global Modals */}
      {showLoginModal && (
        <LoginModal
          isOpen={showLoginModal}
          onClose={() => setShowLoginModal(false)}
          onLogin={handleLogin}
          onContinueAsGuest={handleContinueAsGuest}
        />
      )}

      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
        />
      )}

      {showTopUp && (
        <TopUpModal
          currentBalance={user.balance}
          onTopUp={handleTopUp}
          onClose={() => setShowTopUp(false)}
        />
      )}

      {showWalletConfirm && (
        <ConfirmWalletModal
          user={user}
          totalAmount={cartTotal}
          onConfirm={() => {
            setShowWalletConfirm(false);
            finalizeOrder('Campus Student Wallet');
          }}
          onClose={() => setShowWalletConfirm(false)}
        />
      )}

      {showInsufficientBalance && (
        <InsufficientBalanceModal
          currentBalance={insufficientData.current}
          requiredAmount={insufficientData.required}
          onTopUp={() => {
            setShowInsufficientBalance(false);
            setShowTopUp(true);
          }}
          onSwitchPayment={() => {
            setShowInsufficientBalance(false);
          }}
          onClose={() => setShowInsufficientBalance(false)}
        />
      )}

      {selectedReceiptOrder && (
        <ReceiptModal
          order={selectedReceiptOrder}
          onClose={() => setSelectedReceiptOrder(null)}
        />
      )}
    </div>
  );
}
