"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Panel, StatusBadge } from "@/components/ui";
import { useAuth } from "@/features/auth/auth-context";
import { apiFetch } from "@/lib/api";
import { dateTime, money } from "@/lib/format";
import type { Order } from "@/lib/types";

type OrderDetail = Order & {
  recipient_name: string;
  phone: string;
  address: string;
  province: string;
  district: string;
  subdistrict: string;
  postal_code: string;
  items: {
    id: number;
    product_id: number | null;
    product_name: string;
    quantity: number;
    price_at_time: number;
    subtotal: number;
  }[];
};

export function OrderDetailView({ id }: { id: string }) {
  const { token } = useAuth();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [message, setMessage] = useState("");
  const loginMessage = !token ? "กรุณาเข้าสู่ระบบเพื่อดูคำสั่งซื้อนี้" : "";

  useEffect(() => {
    if (!token) return;
    apiFetch<{ item: OrderDetail }>(`/api/orders/${id}`, { token })
      .then((result) => setOrder(result.item))
      .catch((error) => setMessage(error instanceof Error ? error.message : "ไม่สามารถโหลดคำสั่งซื้อได้"));
  }, [id, token]);

  if (!order) {
    return (
      <main className="ios-page min-h-screen"><div className="mx-auto max-w-5xl px-4 py-8 sm:px-6"><p className="text-slate-500">{loginMessage || message || "กำลังโหลดคำสั่งซื้อ..."}</p></div></main>
    );
  }

  return (
    <main className="ios-page min-h-screen"><div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Link href="/my-orders" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-950">
        <ArrowLeft size={16} />
        คำสั่งซื้อของฉัน
      </Link>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-sm text-[#007aff]">{order.order_number}</p>
          <h1 className="mt-1 text-3xl font-semibold text-slate-950">{money(order.total_price)}</h1>
          <p className="mt-1 text-sm text-slate-500">{dateTime(order.created_at)}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
        <Panel className="overflow-hidden">
          <div className="divide-y divide-slate-200">
            {order.items.map((item) => (
              <div key={item.id} className="grid gap-2 p-4 sm:grid-cols-[1fr_80px_120px_120px]">
                <p className="font-medium text-slate-950">{item.product_name}</p>
                <p className="text-sm text-slate-500">x{item.quantity}</p>
                <p className="text-sm text-slate-600">{money(item.price_at_time)}</p>
                <p className="font-semibold text-slate-950 sm:text-right">{money(item.subtotal)}</p>
              </div>
            ))}
          </div>
        </Panel>
        <Panel className="p-5">
          <h2 className="font-semibold text-slate-950">ที่อยู่จัดส่ง</h2>
          <p className="mt-4 text-sm leading-6 text-slate-600">
            {order.recipient_name}<br />
            {order.phone}<br />
            {order.address}<br />
            {order.subdistrict}, {order.district}<br />
            {order.province} {order.postal_code}
          </p>
        </Panel>
      </div>
      </div>
    </main>
  );
}
