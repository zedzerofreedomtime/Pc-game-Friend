import { z } from "zod";
import { query } from "@/lib/db";
import { demoCategories, isDemoMode } from "@/lib/demo-data";
import { slugify } from "@/lib/slug";

export const categorySchema = z.object({
  name: z.string().trim().min(1),
});

export type Category = {
  id: number;
  name: string;
  slug: string;
};

export async function listCategories() {
  if (isDemoMode()) return demoCategories;

  const result = await query<Category>(
    `SELECT id, name, slug
     FROM categories
     ORDER BY name ASC`,
  );

  return result.rows;
}

export async function createCategory(name: string) {
  const result = await query<Category>(
    `INSERT INTO categories (name, slug)
     VALUES ($1, $2)
     RETURNING id, name, slug`,
    [name, slugify(name)],
  );

  return result.rows[0];
}

export async function updateCategory(id: number, name: string) {
  const result = await query<Category>(
    `UPDATE categories
     SET name = $1, slug = $2
     WHERE id = $3
     RETURNING id, name, slug`,
    [name, slugify(name), id],
  );

  return result.rows[0] ?? null;
}

export async function deleteCategory(id: number) {
  const result = await query<{ id: number }>(
    `DELETE FROM categories
     WHERE id = $1
       AND NOT EXISTS (SELECT 1 FROM products WHERE category_id = $1)
     RETURNING id`,
    [id],
  );

  return (result.rowCount ?? 0) > 0;
}
