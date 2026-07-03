"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { ProductImage } from "@/components/product-image";
import { Button, Panel } from "@/components/ui";
import { useAuth } from "@/features/auth/auth-context";
import { apiFetch } from "@/lib/api";
import { categoryName, money } from "@/lib/format";
import type { Cart } from "@/lib/types";

export function CartView({ compact = false }: { compact?: boolean }) {
  const { token } = useAuth();
  const [cart, setCart] = useState<Cart | null>(null);
  const [message, setMessage] = useState("");
  const loginMessage = !token ? "กรุณาเข้าสู่ระบบเพื่อดูตะกร้าสินค้า" : "";

  useEffect(() => {
    if (!token) return;

    apiFetch<{ cart: Cart }>("/api/cart", { token })
      .then((result) => setCart(result.cart))
      .catch((error) => setMessage(error instanceof Error ? error.message : "ไม่สามารถโหลดตะกร้าได้"));
  }, [token]);

  async function updateItem(itemId: number, quantity: number) {
    if (!token || quantity < 1) return;
    const result = await apiFetch<{ cart: Cart }>(`/api/cart/items/${itemId}`, {
      method: "PUT",
      token,
      body: JSON.stringify({ quantity }),
    });
    setCart(result.cart);
  }

  async function removeItem(itemId: number) {
    if (!token) return;
    const result = await apiFetch<{ cart: Cart }>(`/api/cart/items/${itemId}`, {
      method: "DELETE",
      token,
    });
    setCart(result.cart);
  }

  return (
    <section className="flex flex-col gap-5">
      <div>
        <h2 className="text-2xl font-semibold text-slate-950">ตะกร้าสินค้า</h2>
        <p className="mt-1 text-sm text-slate-500">ตรวจสอบจำนวนสินค้า ก่อนดำเนินการชำระเงิน</p>
      </div>

      {loginMessage || message ? (
        <p className="rounded-xl bg-sky-50 px-4 py-3 text-sm text-sky-700">
          {loginMessage || message}
        </p>
      ) : null}

      <Panel className="overflow-hidden">
        {cart?.items.length ? (
          <div className="divide-y divide-white/10">
            {cart.items.slice(0, compact ? 4 : undefined).map((item) => (
              <div key={item.id} className="grid gap-4 p-4 sm:grid-cols-[90px_1fr] lg:grid-cols-[90px_minmax(0,1fr)_360px] lg:items-center">
                <ProductImage
                  src={item.image_url}
                  alt={item.name}
                  category={item.category_name}
                  width={90}
                  height={90}
                  className="h-22 w-22 rounded-xl bg-white object-contain p-2"
                />
                <div className="min-w-0">
                  <h3 className="line-clamp-2 font-semibold text-slate-950">{item.name}</h3>
                  <p className="mt-1 text-sm text-slate-500">{categoryName(item.category_name)} · {money(item.price_at_time)}</p>
                </div>
                <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between lg:col-span-1 lg:justify-end">
                  <div className="inline-flex w-fit items-center overflow-hidden rounded-xl border border-slate-200 bg-white/85">
                    <button
                      type="button"
                      className="flex h-11 w-11 items-center justify-center text-slate-950 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                      onClick={() => updateItem(item.id, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                      aria-label="ลดจำนวน"
                    >
                      <Minus size={20} strokeWidth={2.4} />
                    </button>
                    <span className="flex h-11 min-w-12 items-center justify-center border-x border-slate-200 px-3 text-base font-semibold text-slate-950">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      className="flex h-11 w-11 items-center justify-center text-slate-950 transition hover:bg-slate-100"
                      onClick={() => updateItem(item.id, item.quantity + 1)}
                      aria-label="เพิ่มจำนวน"
                    >
                      <Plus size={20} strokeWidth={2.4} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <strong className="min-w-24 text-lg text-slate-950 sm:text-right">{money(item.subtotal)}</strong>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="flex h-11 w-11 items-center justify-center rounded-xl border border-rose-400/30 bg-rose-500/10 text-rose-200 transition hover:bg-rose-500/20"
                      aria-label="ลบสินค้าออกจากตะกร้า"
                      title="ลบสินค้า"
                    >
                      <Trash2 size={20} strokeWidth={2.3} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center text-slate-500">ยังไม่มีสินค้าในตะกร้า</div>
        )}
      </Panel>

      <div className="flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
        <p className="text-xl font-semibold text-slate-950">รวมทั้งหมด {money(cart?.total ?? 0)}</p>
        <Link href="/checkout">
          <Button disabled={!cart?.items.length} className="w-full sm:w-auto">ชำระเงิน</Button>
        </Link>
      </div>
    </section>
  );
}
