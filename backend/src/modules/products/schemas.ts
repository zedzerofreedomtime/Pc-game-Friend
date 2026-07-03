import { z } from "zod";

export const productQuerySchema = z.object({
  search: z.string().trim().optional(),
  category: z.string().trim().optional(),
  brand: z.string().trim().optional(),
  minPrice: z.coerce.number().positive().optional(),
  maxPrice: z.coerce.number().positive().optional(),
  sort: z.enum(["price_asc", "price_desc", "newest"]).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(60).default(12),
});

export const productInputSchema = z.object({
  name: z.string().trim().min(1),
  brand: z.string().trim().min(1),
  category_id: z.coerce.number().int().positive(),
  price: z.coerce.number().positive(),
  stock: z.coerce.number().int().min(0),
  image_url: z.string().trim().url(),
  description: z.string().trim().min(1),
  specification: z.record(z.string(), z.unknown()).default({}),
  is_active: z.boolean().default(true),
});

export type ProductInput = z.infer<typeof productInputSchema>;
