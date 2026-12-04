import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://aograbohxutnakmcnrgm.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export const isSupabaseConfigured = Boolean(supabase && supabaseAnonKey);

// ─── AUTH ──────────────────────────────────────────────────────────────────────

/**
 * Sign in with email + password via Supabase Auth
 */
export async function signIn(email, password) {
  if (!supabase) return { error: { message: 'Supabase not configured' } };
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  return { user: data?.user, session: data?.session, error };
}

/**
 * Sign up a new user and create a profile row matching public.profiles schema
 */
export async function signUp(email, password, fullName, studentId) {
  if (!supabase) return { error: { message: 'Supabase not configured' } };
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName, student_id: studentId } }
  });
  if (error) return { error };

  if (data?.user) {
    await supabase.from('profiles').upsert({
      id: data.user.id,
      name: fullName || email.split('@')[0],
      email,
      role: 'Student',
      department: 'Cebu Technological University',
      campus: 'Main Campus',
      balance: 0,
      points: 0
    });
  }

  return { user: data?.user, error: null };
}

/**
 * Sign out the current user
 */
export async function signOut() {
  if (!supabase) return;
  await supabase.auth.signOut();
}

/**
 * Get the currently logged-in Supabase auth user (if any)
 */
export async function getCurrentAuthUser() {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data?.session?.user ?? null;
}

/**
 * Subscribe to auth state changes (login, logout)
 */
export function onAuthStateChange(callback) {
  if (!supabase) return () => {};
  const { data: { subscription } } = supabase.auth.onAuthStateChange(callback);
  return () => subscription.unsubscribe();
}

// ─── PRODUCTS ─────────────────────────────────────────────────────────────────

function normalizeProduct(p) {
  if (!p) return p;
  return {
    ...p,
    price: Number(p.price) || 0,
    inStock: p.in_stock ?? p.inStock ?? true,
    stockCount: p.stock_count ?? p.stockCount ?? 0,
    stockInfo: p.stock_info ?? p.stockInfo ?? `${p.stock_count ?? 0} available`,
    gallery: Array.isArray(p.gallery) && p.gallery.length > 0 ? p.gallery : [p.image],
    sizes: Array.isArray(p.sizes) && p.sizes.length > 0 ? p.sizes : ['Standard'],
    colors: Array.isArray(p.colors) && p.colors.length > 0
      ? p.colors
      : [{ name: 'Default', hex: '#F47721', border: '#F47721' }]
  };
}

export async function fetchSupabaseProducts() {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) { console.warn('Supabase products query note:', error.message); return null; }
    return (data || []).map(normalizeProduct);
  } catch (err) { console.warn('Supabase fetch products error:', err); return null; }
}

export async function insertSupabaseProduct(product) {
  if (!supabase) return { data: null, error: { message: 'Supabase not configured' } };
  const payload = {
    id: product.id,
    name: product.name,
    tag: product.tag || 'CAMPUS ESSENTIALS',
    category: product.category,
    price: Number(product.price),
    image: product.image,
    gallery: product.gallery || [product.image],
    description: product.description || '',
    in_stock: product.inStock ?? true,
    stock_count: Number(product.stockCount ?? 10),
    stock_info: product.stockInfo || `${product.stockCount ?? 10} available`,
    sizes: product.sizes || ['Standard'],
    colors: product.colors || [{ name: 'CTU Orange', hex: '#F47721', border: '#F47721' }]
  };
  const { data, error } = await supabase.from('products').insert([payload]).select().single();
  return { data: data ? normalizeProduct(data) : null, error };
}

export async function updateSupabaseProduct(id, updates) {
  if (!supabase) return { data: null, error: { message: 'Supabase not configured' } };
  const payload = {
    name: updates.name,
    tag: updates.tag,
    category: updates.category,
    price: Number(updates.price),
    image: updates.image,
    gallery: updates.gallery || [updates.image],
    description: updates.description,
    in_stock: updates.inStock ?? true,
    stock_count: Number(updates.stockCount ?? 0),
    stock_info: updates.stockInfo || `${updates.stockCount ?? 0} available`,
    sizes: updates.sizes,
    colors: updates.colors
  };
  const { data, error } = await supabase.from('products').update(payload).eq('id', id).select().maybeSingle();
  return { data: data ? normalizeProduct(data) : null, error };
}

export async function deleteSupabaseProduct(id) {
  if (!supabase) return { error: { message: 'Supabase not configured' } };
  const { error } = await supabase.from('products').delete().eq('id', id);
  return { error };
}

export async function decrementProductStock(cartItems) {
  if (!supabase || !Array.isArray(cartItems)) return;
  for (const item of cartItems) {
    try {
      const { data: prod } = await supabase
        .from('products')
        .select('stock_count')
        .eq('id', item.id)
        .maybeSingle();
      if (prod && typeof prod.stock_count === 'number') {
        const nextStock = Math.max(0, prod.stock_count - (item.quantity || 1));
        await supabase
          .from('products')
          .update({
            stock_count: nextStock,
            in_stock: nextStock > 0,
            stock_info: nextStock > 0 ? `${nextStock} available` : 'Out of stock'
          })
          .eq('id', item.id);
      }
    } catch (err) {
      console.warn('Stock decrement note:', err);
    }
  }
}

/**
 * Upload product image to Supabase Storage ('product-images' bucket).
 * Falls back gracefully if bucket is unavailable.
 */
export async function uploadProductImage(file) {
  if (!supabase || !file) return { url: null, error: { message: 'No file or Supabase not configured' } };
  const ext = file.name.split('.').pop();
  const fileName = `prod_${Date.now()}_${Math.random().toString(36).slice(2, 7)}.${ext}`;
  const { error: uploadError } = await supabase.storage
    .from('product-images')
    .upload(fileName, file, { upsert: true });
  if (uploadError) return { url: null, error: uploadError };
  const { data } = supabase.storage.from('product-images').getPublicUrl(fileName);
  return { url: data?.publicUrl || null, error: null };
}

// ─── PROFILES ─────────────────────────────────────────────────────────────────

/**
 * Fetch profile by Supabase auth user ID or email
 */
export async function fetchProfileByAuthId(authUserId, email = null) {
  if (!supabase || !authUserId) return null;
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUserId)
      .maybeSingle();
    if (!error && data) return data;
    if (email) {
      const { data: byEmail } = await supabase
        .from('profiles')
        .select('*')
        .eq('email', email)
        .maybeSingle();
      if (byEmail) return byEmail;
    }
    return null;
  } catch { return null; }
}

export async function fetchSupabaseUserProfile(userId = 'CTU-2024-08219') {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    if (error) return null;
    return data;
  } catch { return null; }
}

export async function updateSupabaseProfile(userId, updates) {
  if (!supabase || !userId) return null;
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .maybeSingle();
  if (error) return null;
  return data;
}

// ─── ORDERS ───────────────────────────────────────────────────────────────────

export async function createSupabaseOrder(orderData) {
  if (!supabase) return null;
  try {
    const payload = {
      id: orderData.id,
      user_id: orderData.user_id,
      date: orderData.date,
      status: orderData.status || 'Ready for Pickup',
      pickup_location: orderData.pickupLocation || 'Campus Store Counter A',
      kiosk_terminal: orderData.kioskTerminal || 'Kiosk Terminal #01',
      payment_method: orderData.paymentMethod,
      payment_status: orderData.paymentMethod === 'Cash at Counter' ? 'Pending Counter Payment' : 'Paid',
      subtotal: orderData.subtotal,
      tax: orderData.tax || 0,
      discount: orderData.discount || 0,
      total: orderData.total,
      points_earned: orderData.pointsEarned || 0,
      items: orderData.items || []
    };
    const { data, error } = await supabase
      .from('orders')
      .insert([payload])
      .select()
      .single();
    if (error) { console.warn('Supabase insert order note:', error.message); return null; }
    return data;
  } catch (err) { console.warn('Supabase order creation error:', err); return null; }
}

export async function fetchSupabaseOrders(userId = null) {
  if (!supabase) return null;
  try {
    let query = supabase.from('orders').select('*').order('created_at', { ascending: false });
    if (userId) query = query.eq('user_id', userId);
    const { data, error } = await query;
    if (error) return null;
    return (data || []).map((o) => ({
      ...o,
      pickupLocation: o.pickup_location || o.pickupLocation,
      kioskTerminal: o.kiosk_terminal || o.kioskTerminal,
      paymentMethod: o.payment_method || o.paymentMethod,
      pointsEarned: o.points_earned ?? o.pointsEarned ?? 0
    }));
  } catch { return null; }
}

export async function updateSupabaseOrderStatus(orderId, status) {
  if (!supabase) return { error: { message: 'Supabase not configured' } };
  const { data, error } = await supabase
    .from('orders')
    .update({ status })
    .eq('id', orderId)
    .select()
    .maybeSingle();
  if (!error && !data) {
    return {
      data: null,
      error: {
        message: 'Order update blocked by Supabase RLS. Run: CREATE POLICY "Kiosk Update Orders" ON public.orders FOR UPDATE USING (true);'
      }
    };
  }
  return { data, error };
}

// ─── REWARDS & COUPONS ────────────────────────────────────────────────────────

export async function fetchSupabaseRewards() {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('rewards')
      .select('*')
      .order('cost', { ascending: true });
    if (error) return null;
    return data;
  } catch { return null; }
}

export async function insertSupabaseReward(reward) {
  if (!supabase) return { data: null, error: { message: 'Supabase not configured' } };
  const payload = {
    id: reward.id,
    title: reward.title,
    cost: Number(reward.cost),
    description: reward.description || '',
    icon: reward.icon || 'ticket',
    voucher_type: reward.voucher_type || 'DISCOUNT',
    discount_amount: Number(reward.discount_amount ?? 0),
    is_active: reward.is_active ?? true
  };
  const { data, error } = await supabase.from('rewards').insert([payload]).select().single();
  return { data, error };
}

export async function updateSupabaseReward(id, updates) {
  if (!supabase) return { data: null, error: { message: 'Supabase not configured' } };
  const payload = {
    title: updates.title,
    cost: Number(updates.cost),
    description: updates.description,
    icon: updates.icon,
    voucher_type: updates.voucher_type,
    discount_amount: Number(updates.discount_amount ?? 0),
    is_active: updates.is_active ?? true
  };
  const { data, error } = await supabase.from('rewards').update(payload).eq('id', id).select().maybeSingle();
  return { data, error };
}

export async function deleteSupabaseReward(id) {
  if (!supabase) return { error: { message: 'Supabase not configured' } };
  const { error } = await supabase.from('rewards').delete().eq('id', id);
  return { error };
}

export async function fetchSupabaseVouchers() {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('reward_vouchers')
      .select('*, rewards(title, discount_amount, voucher_type)')
      .order('created_at', { ascending: false });
    if (error) return null;
    return data;
  } catch { return null; }
}

export async function createSupabaseVoucher({ code, rewardId, userId }) {
  if (!supabase) return { data: null, error: { message: 'Supabase not configured' } };
  const { data, error } = await supabase
    .from('reward_vouchers')
    .insert([{
      code: code.trim().toUpperCase(),
      reward_id: rewardId,
      user_id: userId,
      is_redeemed: false
    }])
    .select('*, rewards(title, discount_amount, voucher_type)')
    .single();
  return { data, error };
}

/**
 * Validate a coupon/voucher code against reward_vouchers & rewards
 */
export async function validateCouponCode(code) {
  if (!supabase) return { valid: false, message: 'Database unavailable' };
  const cleanCode = code.trim().toUpperCase();
  if (!cleanCode) return { valid: false, message: 'Please enter a coupon code.' };

  const { data, error } = await supabase
    .from('reward_vouchers')
    .select('*, rewards(id, title, discount_amount, voucher_type)')
    .eq('code', cleanCode)
    .maybeSingle();

  if (error || !data) {
    return { valid: false, message: 'Invalid coupon code.' };
  }
  if (data.is_redeemed) {
    return { valid: false, message: 'This coupon has already been redeemed.' };
  }
  const discount = Number(data.rewards?.discount_amount || 0);
  return {
    valid: true,
    voucher: data,
    discount,
    voucherType: data.rewards?.voucher_type || 'DISCOUNT',
    title: data.rewards?.title || 'Campus Voucher'
  };
}

export async function markVoucherRedeemed(code, orderId) {
  if (!supabase || !code) return;
  await supabase
    .from('reward_vouchers')
    .update({
      is_redeemed: true,
      redeemed_in_order_id: orderId,
      redeemed_at: new Date().toISOString()
    })
    .eq('code', code.trim().toUpperCase());
}
