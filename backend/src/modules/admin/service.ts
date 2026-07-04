import { query } from "@/lib/db";
import { demoProducts, isDemoMode } from "@/lib/demo-data";

export async function getDashboardSummary() {
  if (isDemoMode()) {
    const lowStock = demoProducts
      .filter((item) => item.is_active && item.stock > 0 && item.stock < 5)
      .slice(0, 10)
      .map((item) => ({ id: item.id, name: item.name, stock: item.stock, category_name: item.category_name }));
    const outOfStock = demoProducts
      .filter((item) => item.is_active && item.stock === 0)
      .slice(0, 10)
      .map((item) => ({ id: item.id, name: item.name, stock: item.stock, category_name: item.category_name }));
    const sales = demoProducts.slice(0, 8).map((item, index) => ({
      id: item.id,
      name: item.name,
      category_name: item.category_name,
      sold_quantity: Math.max(0, 12 - index),
      revenue: item.price * Math.max(0, 12 - index),
    }));

    return {
      totals: {
        products: demoProducts.filter((item) => item.is_active).length,
        users: 1,
        orders: 2,
        revenue: 11770,
      },
      recentOrders: [
        {
          id: 1,
          order_number: "PCB-DEMO-001",
          customer_name: "Friend",
          total_price: 10580,
          payment_method: "bank_transfer",
          status: "pending_payment",
          created_at: new Date().toISOString(),
        },
        {
          id: 2,
          order_number: "PCB-DEMO-002",
          customer_name: "Admin",
          total_price: 1190,
          payment_method: "cash_on_delivery",
          status: "paid",
          created_at: new Date().toISOString(),
        },
      ],
      lowStock,
      outOfStock,
      bestSellers: sales,
      slowSellers: [...sales].reverse(),
    };
  }

  const [
    products,
    users,
    orders,
    revenue,
    recentOrders,
    lowStock,
    outOfStock,
    bestSellers,
    slowSellers,
  ] = await Promise.all([
    query<{ total: string }>(`SELECT COUNT(*) AS total FROM products WHERE is_active = true`),
    query<{ total: string }>(`SELECT COUNT(*) AS total FROM users WHERE role = 'user'`),
    query<{ total: string }>(`SELECT COUNT(*) AS total FROM orders`),
    query<{ total: string }>(
      `SELECT COALESCE(SUM(total_price), 0) AS total
       FROM orders
       WHERE status IN ('paid', 'preparing', 'shipping', 'completed')`,
    ),
    query<{
      id: number;
      order_number: string;
      customer_name: string;
      total_price: string;
      payment_method: string;
      status: string;
      created_at: string;
    }>(
      `SELECT o.id, o.order_number, u.name AS customer_name, o.total_price, o.payment_method, o.status,
              o.created_at::text
       FROM orders o
       JOIN users u ON u.id = o.user_id
       ORDER BY o.created_at DESC
       LIMIT 6`,
    ),
    query<{
      id: number;
      name: string;
      stock: number;
      category_name: string;
    }>(
      `SELECT p.id, p.name, p.stock, c.name AS category_name
       FROM products p
       JOIN categories c ON c.id = p.category_id
       WHERE p.is_active = true AND p.stock > 0 AND p.stock < 5
       ORDER BY p.stock ASC, p.name ASC
       LIMIT 10`,
    ),
    query<{
      id: number;
      name: string;
      stock: number;
      category_name: string;
    }>(
      `SELECT p.id, p.name, p.stock, c.name AS category_name
       FROM products p
       JOIN categories c ON c.id = p.category_id
       WHERE p.is_active = true AND p.stock = 0
       ORDER BY p.name ASC
       LIMIT 10`,
    ),
    query<{
      id: number;
      name: string;
      category_name: string;
      sold_quantity: string;
      revenue: string;
    }>(
      `SELECT p.id, p.name, c.name AS category_name,
              COALESCE(SUM(oi.quantity), 0) AS sold_quantity,
              COALESCE(SUM(oi.subtotal), 0) AS revenue
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       JOIN products p ON p.id = oi.product_id
       JOIN categories c ON c.id = p.category_id
       WHERE o.status IN ('paid', 'preparing', 'shipping', 'completed')
         AND o.created_at >= date_trunc('month', now())
         AND o.created_at < date_trunc('month', now()) + interval '1 month'
       GROUP BY p.id, p.name, c.name
       ORDER BY sold_quantity DESC, revenue DESC, p.name ASC
       LIMIT 8`,
    ),
    query<{
      id: number;
      name: string;
      category_name: string;
      sold_quantity: string;
      revenue: string;
    }>(
      `SELECT p.id, p.name, c.name AS category_name,
              COALESCE(SUM(oi.quantity) FILTER (
                WHERE o.status IN ('paid', 'preparing', 'shipping', 'completed')
                  AND o.created_at >= date_trunc('month', now())
                  AND o.created_at < date_trunc('month', now()) + interval '1 month'
              ), 0) AS sold_quantity,
              COALESCE(SUM(oi.subtotal) FILTER (
                WHERE o.status IN ('paid', 'preparing', 'shipping', 'completed')
                  AND o.created_at >= date_trunc('month', now())
                  AND o.created_at < date_trunc('month', now()) + interval '1 month'
              ), 0) AS revenue
       FROM products p
       JOIN categories c ON c.id = p.category_id
       LEFT JOIN order_items oi ON oi.product_id = p.id
       LEFT JOIN orders o ON o.id = oi.order_id
       WHERE p.is_active = true
       GROUP BY p.id, p.name, c.name
       ORDER BY sold_quantity ASC, revenue ASC, p.name ASC
       LIMIT 8`,
    ),
  ]);

  return {
    totals: {
      products: Number(products.rows[0]?.total ?? 0),
      users: Number(users.rows[0]?.total ?? 0),
      orders: Number(orders.rows[0]?.total ?? 0),
      revenue: Number(revenue.rows[0]?.total ?? 0),
    },
    recentOrders: recentOrders.rows.map((order) => ({
      ...order,
      total_price: Number(order.total_price),
    })),
    lowStock: lowStock.rows,
    outOfStock: outOfStock.rows,
    bestSellers: bestSellers.rows.map((item) => ({
      ...item,
      sold_quantity: Number(item.sold_quantity),
      revenue: Number(item.revenue),
    })),
    slowSellers: slowSellers.rows.map((item) => ({
      ...item,
      sold_quantity: Number(item.sold_quantity),
      revenue: Number(item.revenue),
    })),
  };
}
