"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { Button, Input, Panel, Select } from "@/components/ui";
import { CartView } from "@/features/cart/cart-view";
import { useAuth } from "@/features/auth/auth-context";
import { apiFetch } from "@/lib/api";

export function CheckoutView() {
  const { token } = useAuth();
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({
    recipient_name: "Friend",
    phone: "0999999999",
    address: "123 Bangkok",
    province: "Bangkok",
    district: "Bang Khae",
    subdistrict: "Bang Khae",
    postal_code: "10160",
    payment_method: "bank_transfer",
  });

  function update(key: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!token) {
      setMessage("กรุณาเข้าสู่ระบบก่อนชำระเงิน");
      return;
    }

    try {
      const result = await apiFetch<{ orderId: number; orderNumber: string; message: string }>("/api/orders", {
        method: "POST",
        token,
        body: JSON.stringify({
          shippingAddress: {
            recipient_name: form.recipient_name,
            phone: form.phone,
            address: form.address,
            province: form.province,
            district: form.district,
            subdistrict: form.subdistrict,
            postal_code: form.postal_code,
          },
          payment_method: form.payment_method,
        }),
      });
      setMessage(`สร้างคำสั่งซื้อสำเร็จ: ${result.orderNumber}`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "ชำระเงินไม่สำเร็จ");
    }
  }

  return (
    <main className="ios-page min-h-screen"><div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_420px]">
      <Panel className="p-6">
        <h1 className="text-2xl font-semibold text-slate-950">ชำระเงิน</h1>
        <form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-2">
          <Input value={form.recipient_name} onChange={(event) => update("recipient_name", event.target.value)} placeholder="ชื่อผู้รับ" />
          <Input value={form.phone} onChange={(event) => update("phone", event.target.value)} placeholder="เบอร์โทร" />
          <Input className="sm:col-span-2" value={form.address} onChange={(event) => update("address", event.target.value)} placeholder="ที่อยู่" />
          <Input value={form.province} onChange={(event) => update("province", event.target.value)} placeholder="จังหวัด" />
          <Input value={form.district} onChange={(event) => update("district", event.target.value)} placeholder="เขต/อำเภอ" />
          <Input value={form.subdistrict} onChange={(event) => update("subdistrict", event.target.value)} placeholder="แขวง/ตำบล" />
          <Input value={form.postal_code} onChange={(event) => update("postal_code", event.target.value)} placeholder="รหัสไปรษณีย์" />
          <Select className="sm:col-span-2" value={form.payment_method} onChange={(event) => update("payment_method", event.target.value)}>
            <option value="bank_transfer">โอนผ่านธนาคาร</option>
            <option value="cash_on_delivery">เก็บเงินปลายทาง</option>
          </Select>
          {message ? <p className="sm:col-span-2 rounded-2xl bg-sky-50 px-4 py-3 text-sm text-sky-700">{message}</p> : null}
          <Button className="sm:col-span-2">ยืนยันคำสั่งซื้อ</Button>
        </form>
        <Link href="/my-orders" className="mt-5 inline-flex text-sm text-[#007aff] hover:text-sky-700">
          ดูคำสั่งซื้อของฉัน
        </Link>
      </Panel>
      <CartView compact />
      </div>
    </main>
  );
}
