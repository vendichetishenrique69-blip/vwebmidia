import { products as defaultProducts, categories as defaultCategories, coupons as defaultCoupons } from "./menu";
import type { Product, Category, Coupon } from "./menu";

const PRODUCTS_KEY = "hana_products";
const CATEGORIES_KEY = "hana_categories";
const COUPONS_KEY = "hana_coupons";

export function getProducts(): Product[] {
  try {
    const stored = localStorage.getItem(PRODUCTS_KEY);
    if (stored) return JSON.parse(stored);
  } catch {}
  return [...defaultProducts];
}

export function saveProducts(products: Product[]) {
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
}

export function getCategories(): Category[] {
  try {
    const stored = localStorage.getItem(CATEGORIES_KEY);
    if (stored) return JSON.parse(stored);
  } catch {}
  return [...defaultCategories];
}

export function saveCategories(categories: Category[]) {
  localStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));
}

export function getCoupons(): Coupon[] {
  try {
    const stored = localStorage.getItem(COUPONS_KEY);
    if (stored) return JSON.parse(stored);
  } catch {}
  return [...defaultCoupons];
}

export function saveCoupons(coupons: Coupon[]) {
  localStorage.setItem(COUPONS_KEY, JSON.stringify(coupons));
}

export function resetToDefaults() {
  localStorage.removeItem(PRODUCTS_KEY);
  localStorage.removeItem(CATEGORIES_KEY);
  localStorage.removeItem(COUPONS_KEY);
}
