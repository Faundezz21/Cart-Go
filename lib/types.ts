export type User = {
  id: number;
  name: string;
  email: string;
  role: 'customer' | 'admin';
  phone: string | null;
  address: string | null;
  city: string | null;
  created_at: Date;
};

export type Category = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  product_count: number;
};

export type Product = {
  id: number;
  category_id: number | null;
  name: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  price: number;
  compare_price: number | null;
  stock: number;
  sku: string | null;
  image: string | null;
  featured: number;
  active: number;
  created_at: Date;
  category_name?: string | null;
  category_slug?: string | null;
  avg_rating?: number;
  review_count?: number;
};

export type Order = {
  id: number;
  order_number: string;
  user_id: number | null;
  customer_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  notes: string | null;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  coupon_code: string | null;
  payment_method: string;
  status: string;
  created_at: Date;
  updated_at: Date;
};

export type OrderItem = {
  id: number;
  order_id: number;
  product_id: number | null;
  product_name: string;
  price: number;
  quantity: number;
  slug?: string | null;
  image?: string | null;
};

export type Coupon = {
  id: number;
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  min_total: number;
  active: number;
  expires_at: Date | null;
};

export type ActionState = { ok?: boolean; error?: string; message?: string } | null;
