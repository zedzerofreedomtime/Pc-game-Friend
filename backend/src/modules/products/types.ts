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

export type ProductFilters = {
  search?: string;
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "price_asc" | "price_desc" | "newest";
  page?: number;
  limit?: number;
};
