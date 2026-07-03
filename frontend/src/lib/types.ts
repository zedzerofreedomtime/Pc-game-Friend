export type User = {
  id: number;
  name: string;
  email: string;
  role: "user" | "admin";
};

export type Category = {
  id: number;
  name: string;
  slug: string;
};

export type Product = {
  id: number;
  name: string;
  slug: string;
  brand: string;
  category_id: number;
  category_name: string;
  category_slug: string;
  price: number;
  stock: number;
  image_url: string;
  description: string;
  specification: Record<string, unknown>;
  is_active: boolean;
  created_at: string;
};

export type CartItem = {
  id: number;
  product_id: number;
  name: string;
  brand: string;
  category_name: string;
  image_url: string;
  stock: number;
  quantity: number;
  price_at_time: number;
  subtotal: number;
};

export type Cart = {
  id: number;
  items: CartItem[];
  total: number;
};

export type Order = {
  id: number;
  order_number: string;
  total_price: number;
  payment_method: "bank_transfer" | "cash_on_delivery";
  status: "pending_payment" | "paid" | "preparing" | "shipping" | "completed" | "cancelled";
  created_at: string;
  customer_name?: string;
};

export type PcRecommendation = {
  budget: number;
  total_price: number;
  items: {
    category: string;
    product_id: number;
    name: string;
    brand: string;
    price: number;
    stock: number;
    image_url: string;
    reason: string;
  }[];
  reason_summary: string;
};
