import type { Currency, Money } from "./money";

export type Category = "headphones" | "earbuds" | "wearables" | "speakers" | "accessories";

export type Badge = "new" | "bestseller" | "featured";

export type ProductColor = {
  name: string;
  hex: string;
  stock: number;
  images: string[];
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: Category;
  description: string;
  specs: { label: string; value: string }[];
  price: Money;
  salePrice?: Money;
  colors: ProductColor[];
  badge?: Badge;
  /** ISO date the product joined the catalog; used for "newest" sorting. */
  addedAt: string;
};

export type CartItem = { productId: string; color: string; quantity: number };

export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";

export type Order = {
  id: string;
  createdAt: string;
  currency: Currency;
  items: { productId: string; name: string; color: string; quantity: number; unitPrice: number }[];
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  customer: { fullName: string; phone: string; email: string };
  address: {
    country: string;
    line1: string;
    line2?: string;
    barangay?: string;
    city: string;
    region?: string;
    postalCode: string;
    notes?: string;
  };
  paymentMethod: "COD";
  status: OrderStatus;
};
