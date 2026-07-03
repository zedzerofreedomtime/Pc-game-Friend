import type { PoolClient } from "pg";
import { query, transaction } from "@/lib/db";
import type { CheckoutInput, OrderStatus } from "@/modules/orders/schemas";

type OrderRow = {
  id: number;
  order_number: string;
  total_price: string;
  payment_method: string;
  status: OrderStatus;
  recipient_name: string;
  phone: string;
  address: string;
  province: string;
  district: string;
  subdistrict: string;
  postal_code: string;
  created_at: string;
};

type OrderItemRow = {
  id: number;
  product_id: number | null;
  product_name: string;
  quantity: number;
  price_at_time: string;
  subtotal: string;
};

type LockedCartItem = {
  cart_id: number;
  product_id: number;
  product_name: string;
  stock: number;
  quantity: number;
  price_at_time: string;
};

const allowedTransitions: Record<OrderStatus, OrderStatus[]> = {
  pending_payment: ["paid", "cancelled"],
  paid: ["preparing", "cancelled"],
  preparing: ["shipping", "cancelled"],
  shipping: ["completed"],
  completed: [],
  cancelled: [],
};

function mapOrder(order: OrderRow) {
  return {
    ...order,
    total_price: Number(order.total_price),
  };
}

function mapOrderItem(item: OrderItemRow) {
  return {
    ...item,
    price_at_time: Number(item.price_at_time),
    subtotal: Number(item.subtotal),
  };
}

async function getLockedCartItems(client: PoolClient, userId: number) {
  const result = await client.query<LockedCartItem>(
    `SELECT
       c.id AS cart_id,
       p.id AS product_id,
       p.name AS product_name,
       p.stock,
       ci.quantity,
       ci.price_at_time
     FROM carts c
     JOIN cart_items ci ON ci.cart_id = c.id
     JOIN products p ON p.id = ci.product_id
     WHERE c.user_id = $1 AND p.is_active = true
     ORDER BY ci.id ASC
     FOR UPDATE OF p`,
    [userId],
  );

  return result.rows;
}

export async function createOrder(userId: number, input: CheckoutInput) {
  return transaction(async (client) => {
    const items = await getLockedCartItems(client, userId);
    if (items.length === 0) {
      return { ok: false as const, message: "Cart is empty." };
    }

    for (const item of items) {
      if (item.quantity > item.stock) {
        return {
          ok: false as const,
          message: `${item.product_name} has only ${item.stock} items left.`,
        };
      }
    }

    const total = items.reduce(
      (sum, item) => sum + Number(item.price_at_time) * item.quantity,
      0,
    );
    const orderNumber = `PCB-${Date.now()}-${userId}`;
    const address = input.shippingAddress;

    const orderResult = await client.query<{ id: number }>(
      `INSERT INTO orders
        (user_id, order_number, total_price, payment_method, status,
         recipient_name, phone, address, province, district, subdistrict, postal_code)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING id`,
      [
        userId,
        orderNumber,
        total,
        input.payment_method,
        input.payment_method === "cash_on_delivery" ? "preparing" : "pending_payment",
        address.recipient_name,
        address.phone,
        address.address,
        address.province,
        address.district,
        address.subdistrict,
        address.postal_code,
      ],
    );

    const orderId = orderResult.rows[0].id;

    for (const item of items) {
      const subtotal = Number(item.price_at_time) * item.quantity;
      await client.query(
        `INSERT INTO order_items
          (order_id, product_id, product_name, quantity, price_at_time, subtotal)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [orderId, item.product_id, item.product_name, item.quantity, item.price_at_time, subtotal],
      );
      await client.query(
        `UPDATE products
         SET stock = stock - $1
         WHERE id = $2`,
        [item.quantity, item.product_id],
      );
    }

    await client.query(`DELETE FROM cart_items WHERE cart_id = $1`, [items[0].cart_id]);

    return {
      ok: true as const,
      message: "Order created successfully",
      orderId,
      orderNumber,
      total_price: total,
    };
  });
}

export async function listUserOrders(userId: number) {
  const result = await query<OrderRow>(
    `SELECT id, order_number, total_price, payment_method, status,
            recipient_name, phone, address, province, district, subdistrict, postal_code,
            created_at::text
     FROM orders
     WHERE user_id = $1
     ORDER BY created_at DESC`,
    [userId],
  );

  return result.rows.map(mapOrder);
}

export async function getOrderDetail(orderId: number, userId?: number) {
  const params: unknown[] = [orderId];
  const userWhere = userId ? "AND user_id = $2" : "";
  if (userId) params.push(userId);

  const orderResult = await query<OrderRow>(
    `SELECT id, order_number, total_price, payment_method, status,
            recipient_name, phone, address, province, district, subdistrict, postal_code,
            created_at::text
     FROM orders
     WHERE id = $1 ${userWhere}`,
    params,
  );

  const order = orderResult.rows[0];
  if (!order) return null;

  const itemsResult = await query<OrderItemRow>(
    `SELECT id, product_id, product_name, quantity, price_at_time, subtotal
     FROM order_items
     WHERE order_id = $1
     ORDER BY id ASC`,
    [orderId],
  );

  return {
    ...mapOrder(order),
    items: itemsResult.rows.map(mapOrderItem),
  };
}

export async function listAllOrders() {
  const result = await query<OrderRow & { customer_name: string }>(
    `SELECT o.id, o.order_number, o.total_price, o.payment_method, o.status,
            o.recipient_name, o.phone, o.address, o.province, o.district, o.subdistrict,
            o.postal_code, o.created_at::text, u.name AS customer_name
     FROM orders o
     JOIN users u ON u.id = o.user_id
     ORDER BY o.created_at DESC`,
  );

  return result.rows.map((order) => ({
    ...mapOrder(order),
    customer_name: order.customer_name,
  }));
}

export async function updateOrderStatus(orderId: number, nextStatus: OrderStatus) {
  const current = await query<{ status: OrderStatus }>(
    `SELECT status FROM orders WHERE id = $1`,
    [orderId],
  );
  const currentStatus = current.rows[0]?.status;
  if (!currentStatus) return { ok: false as const, message: "Order not found." };

  if (!allowedTransitions[currentStatus].includes(nextStatus) && currentStatus !== nextStatus) {
    return {
      ok: false as const,
      message: `Cannot change order from ${currentStatus} to ${nextStatus}.`,
    };
  }

  const result = await query<OrderRow>(
    `UPDATE orders
     SET status = $1
     WHERE id = $2
     RETURNING id, order_number, total_price, payment_method, status,
               recipient_name, phone, address, province, district, subdistrict, postal_code,
               created_at::text`,
    [nextStatus, orderId],
  );

  return { ok: true as const, order: mapOrder(result.rows[0]) };
}
