import { query } from "@/lib/db";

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
  const cartId = await ensureCart(userId);
  await query(
    `DELETE FROM cart_items
     WHERE id = $1 AND cart_id = $2`,
    [itemId, cartId],
  );

  return getCart(userId);
}

export async function clearCart(userId: number) {
  const cartId = await ensureCart(userId);
  await query(`DELETE FROM cart_items WHERE cart_id = $1`, [cartId]);
  return getCart(userId);
}
