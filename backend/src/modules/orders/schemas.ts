import { z } from "zod";

export const orderStatusSchema = z.enum([
  "pending_payment",
  "paid",
  "preparing",
  "shipping",
  "completed",
  "cancelled",
]);

export const checkoutSchema = z.object({
  shippingAddress: z.object({
    recipient_name: z.string().trim().min(1),
    phone: z.string().trim().min(8),
    address: z.string().trim().min(1),
    province: z.string().trim().min(1),
    district: z.string().trim().min(1),
    subdistrict: z.string().trim().min(1),
    postal_code: z.string().trim().min(4),
  }),
  payment_method: z.enum(["bank_transfer", "cash_on_delivery"]),
});

export const updateOrderStatusSchema = z.object({
  status: orderStatusSchema,
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type OrderStatus = z.infer<typeof orderStatusSchema>;
