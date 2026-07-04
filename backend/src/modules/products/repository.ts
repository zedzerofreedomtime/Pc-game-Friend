import { cacheDeleteByPrefix, cacheGet, cacheSet } from "@/lib/redis";
import { query } from "@/lib/db";
import { demoListProducts, demoProducts, isDemoMode } from "@/lib/demo-data";
import { slugify } from "@/lib/slug";
import type { Product, ProductFilters } from "@/modules/products/types";
import type { ProductInput } from "@/modules/products/schemas";

type ProductRow = Omit<Product, "price"> & {
  price: string;
};

function mapProduct(row: ProductRow): Product {
  return {
    ...row,
    price: Number(row.price),
  };
}

function buildProductWhere(filters: ProductFilters, includeInactive = false) {
  const where = includeInactive ? ["1=1"] : ["p.is_active = true"];
  const params: unknown[] = [];

  if (filters.search) {
    params.push(`%${filters.search}%`);
    where.push(`(p.name ILIKE $${params.length} OR p.brand ILIKE $${params.length})`);
  }

  if (filters.category) {
    params.push(filters.category);
    where.push(`(c.slug = $${params.length} OR c.name ILIKE $${params.length})`);
  }

  if (filters.brand) {
    params.push(filters.brand);
    where.push(`p.brand ILIKE $${params.length}`);
  }

  if (filters.minPrice) {
    params.push(filters.minPrice);
    where.push(`p.price >= $${params.length}`);
  }

  if (filters.maxPrice) {
    params.push(filters.maxPrice);
    where.push(`p.price <= $${params.length}`);
  }

  return { where: where.join(" AND "), params };
}

function sortSql(sort: ProductFilters["sort"]) {
  if (sort === "price_asc") return "p.price ASC, p.id DESC";
  if (sort === "price_desc") return "p.price DESC, p.id DESC";
  return "p.created_at DESC, p.id DESC";
}

const productSelect = `
  SELECT
    p.id,
    p.name,
    p.slug,
    p.brand,
    p.category_id,
    c.name AS category_name,
    c.slug AS category_slug,
    p.price,
    p.stock,
    p.image_url,
    p.description,
    p.specification,
    p.is_active,
    p.created_at::text
  FROM products p
  JOIN categories c ON c.id = p.category_id
`;

export async function listProducts(filters: ProductFilters, includeInactive = false) {
  if (isDemoMode()) return demoListProducts(filters, includeInactive);

  const page = filters.page ?? 1;
  const limit = filters.limit ?? 12;
  const offset = (page - 1) * limit;
  const cacheKey = `products:list:${includeInactive}:${JSON.stringify(filters)}`;

  const cached = await cacheGet<{ items: Product[]; total: number; page: number; limit: number }>(
    cacheKey,
  );
  if (cached) return cached;

  const { where, params } = buildProductWhere(filters, includeInactive);
  const dataParams = [...params, limit, offset];

  const [itemsResult, countResult] = await Promise.all([
    query<ProductRow>(
      `${productSelect}
       WHERE ${where}
       ORDER BY ${sortSql(filters.sort)}
       LIMIT $${params.length + 1}
       OFFSET $${params.length + 2}`,
      dataParams,
    ),
    query<{ total: string }>(
      `SELECT COUNT(*) AS total
       FROM products p
       JOIN categories c ON c.id = p.category_id
       WHERE ${where}`,
      params,
    ),
  ]);

  const payload = {
    items: itemsResult.rows.map(mapProduct),
    total: Number(countResult.rows[0]?.total ?? 0),
    page,
    limit,
  };

  await cacheSet(cacheKey, payload, 180);
  return payload;
}

export async function getProductById(id: number, includeInactive = false) {
  if (isDemoMode()) {
    return demoProducts.find((item) => item.id === id && (includeInactive || item.is_active)) ?? null;
  }

  const result = await query<ProductRow>(
    `${productSelect}
     WHERE p.id = $1 ${includeInactive ? "" : "AND p.is_active = true"}`,
    [id],
  );

  const row = result.rows[0];
  return row ? mapProduct(row) : null;
}

export async function createProduct(input: ProductInput) {
  if (isDemoMode()) {
    const categoryName = ["CPU", "GPU", "RAM", "SSD", "Mainboard", "PSU", "Case", "Monitor", "Keyboard", "Mouse"][
      input.category_id - 1
    ] ?? "CPU";
    const item = {
      id: Math.max(...demoProducts.map((product) => product.id)) + 1,
      name: input.name,
      slug: slugify(input.name),
      brand: input.brand,
      category_id: input.category_id,
      category_name: categoryName,
      category_slug: slugify(categoryName),
      price: input.price,
      stock: input.stock,
      image_url: input.image_url,
      description: input.description,
      specification: input.specification,
      is_active: input.is_active,
      created_at: new Date().toISOString(),
    };
    demoProducts.unshift(item);
    return item;
  }

  const result = await query<ProductRow>(
    `WITH created AS (
       INSERT INTO products
         (name, slug, brand, category_id, price, stock, image_url, description, specification, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10)
       RETURNING id
     )
     ${productSelect}
     WHERE p.id = (SELECT id FROM created)`,
    [
      input.name,
      slugify(input.name),
      input.brand,
      input.category_id,
      input.price,
      input.stock,
      input.image_url,
      input.description,
      JSON.stringify(input.specification),
      input.is_active,
    ],
  );

  await cacheDeleteByPrefix("products:");
  return mapProduct(result.rows[0]);
}

export async function updateProduct(id: number, input: ProductInput) {
  if (isDemoMode()) {
    const index = demoProducts.findIndex((item) => item.id === id);
    if (index === -1) return null;
    demoProducts[index] = {
      ...demoProducts[index],
      ...input,
      slug: slugify(input.name),
      category_slug: demoProducts[index].category_slug,
    };
    return demoProducts[index];
  }

  const result = await query<ProductRow>(
    `WITH updated AS (
       UPDATE products
       SET
         name = $1,
         slug = $2,
         brand = $3,
         category_id = $4,
         price = $5,
         stock = $6,
         image_url = $7,
         description = $8,
         specification = $9::jsonb,
         is_active = $10
       WHERE id = $11
       RETURNING id
     )
     ${productSelect}
     WHERE p.id = (SELECT id FROM updated)`,
    [
      input.name,
      slugify(input.name),
      input.brand,
      input.category_id,
      input.price,
      input.stock,
      input.image_url,
      input.description,
      JSON.stringify(input.specification),
      input.is_active,
      id,
    ],
  );

  await cacheDeleteByPrefix("products:");
  return result.rows[0] ? mapProduct(result.rows[0]) : null;
}

export async function deactivateProduct(id: number) {
  if (isDemoMode()) {
    const item = demoProducts.find((product) => product.id === id);
    if (!item) return false;
    item.is_active = false;
    return true;
  }

  const result = await query<{ id: number }>(
    `UPDATE products
     SET is_active = false
     WHERE id = $1
     RETURNING id`,
    [id],
  );

  await cacheDeleteByPrefix("products:");
  return (result.rowCount ?? 0) > 0;
}
