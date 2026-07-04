import { query } from "@/lib/db";
import { demoProducts, isDemoMode } from "@/lib/demo-data";

type CartItemRow = {
  id: number;
  product_id: number;
  name: string;
  brand: string;
  category_name: string;
  image_url: string;
  stock: number;
  quantity: number;
  price_at_time: string;
  subtotal: string;
};

const demoCarts = new Map<number, { productId: number; quantity: number }[]>();

function getDemoCartItems(userId: number) {
  return demoCarts.get(userId) ?? [];
}

function setDemoCartItems(userId: number, items: { productId: number; quantity: number }[]) {
  demoCarts.set(userId, items);
}

function buildDemoCart(userId: number) {
  const items = getDemoCartItems(userId).flatMap((item, index) => {
    const product = demoProducts.find((demoProduct) => demoProduct.id === item.productId && demoProduct.is_active);
    if (!product) return [];
    const subtotal = product.price * item.quantity;
    return [{
      id: index + 1,
      product_id: product.id,
      name: product.name,
      brand: product.brand,
      category_name: product.category_name,
      image_url: product.image_url,
      stock: product.stock,
      quantity: item.quantity,
      price_at_time: product.price,
      subtotal,
    }];
  });

  return {
    id: userId,
    items,
    total: items.reduce((sum, item) => sum + item.subtotal, 0),
  };
}

async function ensureCart(userId: number) {
  const result = await query<{ id: number }>(
    `INSERT INTO carts (user_id)
     VALUES ($1)
     ON CONFLICT (user_id) DO UPDATE SET updated_at = now()
     RETURNING id`,
    [userId],
  );

  return result.rows[0].id;
}

export async function getCart(userId: number) {
  if (isDemoMode()) return buildDemoCart(userId);

  const cartId = await ensureCart(userId);
  const result = await query<CartItemRow>(
    `SELECT
       ci.id,
       p.id AS product_id,
       p.name,
       p.brand,
       c.name AS category_name,
       p.image_url,
       p.stock,
       ci.quantity,
       ci.price_at_time,
       (ci.quantity * ci.price_at_time) AS subtotal
     FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     JOIN categories c ON c.id = p.category_id
     WHERE ci.cart_id = $1
     ORDER BY ci.created_at DESC`,
    [cartId],
  );

  const items = result.rows.map((item) => ({
    ...item,
    price_at_time: Number(item.price_at_time),
    subtotal: Number(item.subtotal),
  }));

  return {
    id: cartId,
    items,
    total: items.reduce((sum, item) => sum + item.subtotal, 0),
  };
}

export async function addCartItem(userId: number, productId: number, quantity: number) {
  if (isDemoMode()) {
    const product = demoProducts.find((item) => item.id === productId && item.is_active);
    if (!product) return { ok: false as const, message: "Product not found." };
    const items = getDemoCartItems(userId);
    const existing = items.find((item) => item.productId === productId);
    const nextQuantity = (existing?.quantity ?? 0) + quantity;
    if (nextQuantity > product.stock) {
      return { ok: false as const, message: "Cannot add more than available stock." };
    }
    if (existing) existing.quantity = nextQuantity;
    else items.push({ productId, quantity });
    setDemoCartItems(userId, items);
    return { ok: true as const, cart: buildDemoCart(userId) };
  }

  const cartId = await ensureCart(userId);
  const productResult = await query<{ price: string; stock: number }>(
    `SELECT price, stock
     FROM products
     WHERE id = $1 AND is_active = true`,
    [productId],
  );

  const product = productResult.rows[0];
  if (!product) return { ok: false as const, message: "Product not found." };

  const existingResult = await query<{ quantity: number }>(
    `SELECT quantity
     FROM cart_items
     WHERE cart_id = $1 AND product_id = $2`,
    [cartId, productId],
  );

  const nextQuantity = (existingResult.rows[0]?.quantity ?? 0) + quantity;
  if (nextQuantity > product.stock) {
    return { ok: false as const, message: "Cannot add more than available stock." };
  }

  await query(
    `INSERT INTO cart_items (cart_id, product_id, quantity, price_at_time)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (cart_id, product_id) DO UPDATE SET
       quantity = EXCLUDED.quantity,
       price_at_time = EXCLUDED.price_at_time`,
    [cartId, productId, nextQuantity, product.price],
  );

  return { ok: true as const, cart: await getCart(userId) };
}

export async function updateCartItem(userId: number, itemId: number, quantity: number) {
  if (isDemoMode()) {
    const items = getDemoCartItems(userId);
    const index = itemId - 1;
    if (!items[index]) return { ok: false as const, message: "Cart item not found." };
    const product = demoProducts.find((item) => item.id === items[index].productId);
    if (product && quantity > product.stock) {
      return { ok: false as const, message: "Cannot add more than available stock." };
    }
    if (quantity === 0) items.splice(index, 1);
    else items[index].quantity = quantity;
    setDemoCartItems(userId, items);
    return { ok: true as const, cart: buildDemoCart(userId) };
  }

  const cartId = await ensureCart(userId);

  if (quantity === 0) {
    await query(
      `DELETE FROM cart_items
       WHERE id = $1 AND cart_id = $2`,
      [itemId, cartId],
    );
    return { ok: true as const, cart: await getCart(userId) };
  }

  const itemResult = await query<{ product_id: number; stock: number }>(
    `SELECT ci.product_id, p.stock
     FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     WHERE ci.id = $1 AND ci.cart_id = $2`,
    [itemId, cartId],
  );

  const item = itemResult.rows[0];
  if (!item) return { ok: false as const, message: "Cart item not found." };
  if (quantity > item.stock) {
    return { ok: false as const, message: "Cannot add more than available stock." };
  }

  await query(
    `UPDATE cart_items
     SET quantity = $1
     WHERE id = $2 AND cart_id = $3`,
    [quantity, itemId, cartId],
  );

  return { ok: true as const, cart: await getCart(userId) };
}

export async function removeCartItem(userId: number, itemId: number) {
  if (isDemoMode()) {
    const items = getDemoCartItems(userId);
    items.splice(itemId - 1, 1);
    setDemoCartItems(userId, items);
    return buildDemoCart(userId);
  }

  const cartId = await ensureCart(userId);
  await query(
    `DELETE FROM cart_items
     WHERE id = $1 AND cart_id = $2`,
    [itemId, cartId],
  );

  return getCart(userId);
}

export async function clearCart(userId: number) {
  if (isDemoMode()) {
    setDemoCartItems(userId, []);
    return buildDemoCart(userId);
  }

  const cartId = await ensureCart(userId);
  await query(`DELETE FROM cart_items WHERE cart_id = $1`, [cartId]);
  return getCart(userId);
}
