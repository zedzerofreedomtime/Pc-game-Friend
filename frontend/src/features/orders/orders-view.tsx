"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Panel, StatusBadge } from "@/components/ui";
import { useAuth } from "@/features/auth/auth-context";
import { apiFetch } from "@/lib/api";
import { dateTime, money, paymentMethod } from "@/lib/format";
import type { Order } from "@/lib/types";

export function OrdersView() {
  const { token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [message, setMessage] = useState("");
  const loginMessage = !token ? "กรุณาเข้าสู่ระบบเพื่อดูคำสั่งซื้อ" : "";

  useEffect(() => {
    if (!token) return;
    apiFetch<{ items: Order[] }>("/api/orders/my-orders", { token })
      .then((result) => setOrders(result.items))
      .catch((error) => setMessage(error instanceof Error ? error.message : "ไม่สามารถโหลดคำสั่งซื้อได้"));
  }, [token]);

  return (
    <main className="ios-page min-h-screen"><div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-semibold text-slate-950">คำสั่งซื้อของฉัน</h1>
      {loginMessage || message ? (
        <p className="mt-4 rounded-2xl bg-sky-50 px-4 py-3 text-sm text-sky-700">
          {loginMessage || message}
        </p>
      ) : null}
      <Panel className="mt-5 overflow-hidden">
        <div className="divide-y divide-slate-200">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/my-orders/${order.id}`}
              className="grid gap-3 p-4 transition hover:bg-slate-50 sm:grid-cols-[1fr_140px_160px_140px]"
            >
              <div>
                <p className="font-mono text-sm text-[#007aff]">{order.order_number}</p>
                <p className="text-sm text-slate-500">{dateTime(order.created_at)}</p>
              </div>
              <p className="text-sm text-slate-600">{paymentMethod(order.payment_method)}</p>
              <StatusBadge status={order.status} />
              <p className="font-semibold text-slate-950 sm:text-right">{money(order.total_price)}</p>
            </Link>
          ))}
          {orders.length === 0 ? <p className="p-8 text-center text-slate-500">ยังไม่มีคำสั่งซื้อ</p> : null}
        </div>
      </Panel>
      </div>
    </main>
  );
}
