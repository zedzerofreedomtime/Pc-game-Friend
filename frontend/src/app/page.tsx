import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Database, ShieldCheck, Zap } from "lucide-react";
import { Button, Panel } from "@/components/ui";
import { CartView } from "@/features/cart/cart-view";
import { PcBuilderView } from "@/features/pc-builder/pc-builder-view";
import { ProductBrowser } from "@/features/products/product-browser";

export default function Home() {
  return (
    <main className="ios-page min-h-screen">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_390px]">
        <div className="ios-card flex min-h-[300px] flex-col justify-between rounded-[2rem] p-5 sm:min-h-[360px] sm:p-8">
          <div>
            <h1 className="max-w-3xl text-3xl font-semibold tracking-normal text-slate-950 sm:text-4xl lg:text-5xl">
              ร้านอุปกรณ์คอมพร้อมระบบจัดสเปค
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
              เว็บขายอุปกรณ์คอมพิวเตอร์แบบ Full-stack มีหน้าร้าน ตะกร้า
              ชำระเงิน ระบบคำสั่งซื้อ หลังบ้านแอดมิน PostgreSQL, Redis
              และระบบแนะนำสเปคคอมแบบ rule-based
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/products">
              <Button>
                ดูสินค้า
                <ArrowRight size={16} />
              </Button>
            </Link>
            <Link href="/pc-builder">
              <Button variant="secondary">จัดสเปคคอม</Button>
            </Link>
          </div>
        </div>

        <Panel className="grid content-between gap-4 p-5">
          <div className="grid gap-3">
            {[
              { label: "ฐานข้อมูล PostgreSQL", icon: Database },
              { label: "ล็อกอิน JWT แยกสิทธิ์", icon: ShieldCheck },
              { label: "Redis cache และ rate limit", icon: Zap },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="flex items-center gap-3 rounded-2xl bg-slate-100/80 p-3">
                  <Icon size={18} className="text-[#007aff]" />
                  <span className="text-sm text-slate-700">{item.label}</span>
                </div>
              );
            })}
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
            <p className="font-mono text-xs text-emerald-700">MVP flow</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              สมัคร/เข้าสู่ระบบ ดูสินค้า ตะกร้า ชำระเงิน คำสั่งซื้อ
              หลังบ้าน และระบบจัดสเปค ถูกแยกเป็น route ที่ใช้งานได้จริง
            </p>
          </div>
        </Panel>
      </section>

      <section className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1fr)_390px]">
        <Suspense fallback={<div className="h-80 animate-pulse rounded-3xl bg-white/70" />}>
          <ProductBrowser compact />
        </Suspense>
        <div className="grid gap-6">
          <PcBuilderView compact />
          <CartView compact />
        </div>
      </section>
      </div>
    </main>
  );
}
