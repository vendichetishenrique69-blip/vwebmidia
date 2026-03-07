import { getProducts as getLocalProducts, getCategories as getLocalCategories, getCoupons as getLocalCoupons } from "@/data/menuStore";
import { promotions as defaultPromotions } from "@/data/menu";

// API Base URL - configurável via variável de ambiente
const API_BASE = import.meta.env.VITE_API_URL || 'https://railway-link-production-f71c.up.railway.app/api';

interface FetchOptions extends RequestInit {
  timeout?: number;
}

async function fetchWithTimeout(url: string, options: FetchOptions = {}) {
  const { timeout = 5000, ...fetchOptions } = options;
  
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  
  try {
    const response = await fetch(url, {
      ...fetchOptions,
      signal: controller.signal
    });
    
    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }
    
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}

// CATEGORIES
export async function getCategories() {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/categories`);
    return res.json();
  } catch {
    return getLocalCategories();
  }
}

// PRODUCTS
export async function getProducts(category?: string) {
  try {
    const url = category 
      ? `${API_BASE}/products?category=${category}`
      : `${API_BASE}/products`;
    const res = await fetchWithTimeout(url);
    return res.json();
  } catch {
    const products = getLocalProducts();
    return category ? products.filter(p => p.category === category) : products;
  }
}

export async function getProduct(id: string) {
  const res = await fetchWithTimeout(`${API_BASE}/products/${id}`);
  return res.json();
}

export async function getUpsellProducts() {
  const res = await fetchWithTimeout(`${API_BASE}/products/special/upsell`);
  return res.json();
}

// COUPONS
export async function getCoupons() {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/coupons`);
    return res.json();
  } catch {
    return getLocalCoupons();
  }
}

export async function validateCoupon(code: string) {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/coupons/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code })
    });
    return res.json();
  } catch {
    const coupons = getLocalCoupons();
    const coupon = coupons.find(c => c.code.toUpperCase() === code.toUpperCase());
    if (coupon) return { valid: true, coupon };
    return { valid: false, error: "Cupom inválido" };
  }
}

// PROMOTIONS
export async function getPromotions() {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/promotions`);
    return res.json();
  } catch {
    return defaultPromotions;
  }
}

// ORDERS
export async function createOrder(orderData: any) {
  const res = await fetchWithTimeout(`${API_BASE}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderData)
  });
  return res.json();
}

export async function getOrder(orderId: string) {
  const res = await fetchWithTimeout(`${API_BASE}/orders/${orderId}`);
  return res.json();
}

export async function getOrderTracking(orderId: string) {
  const res = await fetchWithTimeout(`${API_BASE}/orders/${orderId}/tracking`);
  return res.json();
}

export async function updateOrderStatus(orderId: string, status: string) {
  const res = await fetchWithTimeout(`${API_BASE}/orders/${orderId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  });
  return res.json();
}
// AUTH
export async function login(username: string, password: string) {
  const res = await fetchWithTimeout(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  return res.json();
}

export async function verifyOTP(tempToken: string, code: string) {
  const res = await fetchWithTimeout(`${API_BASE}/auth/verify-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tempToken, code })
  });
  return res.json();
}

export async function setupTwoFactor(token: string) {
  const res = await fetchWithTimeout(`${API_BASE}/auth/setup-2fa`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
  });
  return res.json();
}

export async function enableTwoFactor(token: string, secret: string, code: string) {
  const res = await fetchWithTimeout(`${API_BASE}/auth/enable-2fa`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ secret, code })
  });
  return res.json();
}

export async function disableTwoFactor(token: string, password: string) {
  const res = await fetchWithTimeout(`${API_BASE}/auth/disable-2fa`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ password })
  });
  return res.json();
}

export async function changePassword(token: string, currentPassword: string, newPassword: string) {
  const res = await fetchWithTimeout(`${API_BASE}/auth/change-password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ currentPassword, newPassword })
  });
  return res.json();
}

export async function verifyToken(token: string) {
  const res = await fetchWithTimeout(`${API_BASE}/auth/verify`, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  return res.json();
}

export async function getAdminInfo(token: string) {
  const res = await fetchWithTimeout(`${API_BASE}/auth/me`, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  return res.json();
}

export async function logout(token: string) {
  await fetchWithTimeout(`${API_BASE}/auth/logout`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
}

// ADMIN - PRODUCTS
export async function adminGetProducts(token: string) {
  const res = await fetchWithTimeout(`${API_BASE}/admin/products`, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  return res.json();
}

export async function adminCreateProduct(token: string, product: any) {
  const res = await fetchWithTimeout(`${API_BASE}/admin/products`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(product)
  });
  return res.json();
}

export async function adminUpdateProduct(token: string, id: string, product: any) {
  const res = await fetchWithTimeout(`${API_BASE}/admin/products/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(product)
  });
  return res.json();
}

export async function adminDeleteProduct(token: string, id: string) {
  const res = await fetchWithTimeout(`${API_BASE}/admin/products/${id}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  return res.json();
}

// ADMIN - COUPONS
export async function adminGetCoupons(token: string) {
  const res = await fetchWithTimeout(`${API_BASE}/admin/coupons`, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  return res.json();
}

export async function adminCreateCoupon(token: string, coupon: any) {
  const res = await fetchWithTimeout(`${API_BASE}/admin/coupons`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(coupon)
  });
  return res.json();
}

export async function adminUpdateCoupon(token: string, code: string, coupon: any) {
  const res = await fetchWithTimeout(`${API_BASE}/admin/coupons/${code}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(coupon)
  });
  return res.json();
}

export async function adminDeleteCoupon(token: string, code: string) {
  const res = await fetchWithTimeout(`${API_BASE}/admin/coupons/${code}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  return res.json();
}