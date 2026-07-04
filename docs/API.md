# API Documentation

Base URL for local development: `http://localhost:4100`

Protected endpoints require:

```http
Authorization: Bearer <jwt_token>
```

## Runtime

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/health` | Backend health check |
| GET | `/api/serverless` | Verify Vercel Node.js Serverless Function runtime |

## Auth

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/auth/register` | Create user account |
| POST | `/api/auth/login` | Login and receive JWT |

## Catalog

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/products` | Product list with `search`, `category`, `brand`, `minPrice`, `maxPrice`, `sort`, `page`, `limit` |
| GET | `/api/products/:id` | Product detail |
| GET | `/api/categories` | Public category list |

## Cart

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/cart` | Current user cart |
| POST | `/api/cart/items` | Add item |
| PUT | `/api/cart/items/:id` | Update quantity |
| DELETE | `/api/cart/items/:id` | Remove item |
| DELETE | `/api/cart/clear` | Clear cart |

## Orders

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/orders` | Checkout and create order |
| GET | `/api/orders/my-orders` | Current user order history |
| GET | `/api/orders/:id` | Current user order detail |

## PC Builder

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/pc-builder/recommend` | Rule-based PC build recommendation |

Request:

```json
{
  "budget": 25000,
  "usage_type": "gaming",
  "note": "เล่นเกมและเขียนโค้ด"
}
```

## Admin

Admin endpoints require a JWT from a user with `role = admin`.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/admin/dashboard` | Dashboard totals, recent orders, low stock |
| GET | `/api/admin/products` | Admin product list |
| POST | `/api/admin/products` | Create product |
| GET | `/api/admin/products/:id` | Product detail including inactive |
| PUT | `/api/admin/products/:id` | Update product |
| DELETE | `/api/admin/products/:id` | Soft-delete product with `is_active = false` |
| GET | `/api/admin/categories` | Category list |
| POST | `/api/admin/categories` | Create category |
| PUT | `/api/admin/categories/:id` | Update category |
| DELETE | `/api/admin/categories/:id` | Delete category if no products use it |
| GET | `/api/admin/orders` | All orders |
| GET | `/api/admin/orders/:id` | Order detail |
| PUT | `/api/admin/orders/:id/status` | Update order status with transition guard |
