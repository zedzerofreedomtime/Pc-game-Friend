"use client";

import { FormEvent, useMemo, useState } from "react";
import { Check, Cpu, Plus, RefreshCw, Trash2 } from "lucide-react";
import { Button, Input, Panel, Select } from "@/components/ui";
import { ProductImage } from "@/components/product-image";
import { useAuth } from "@/features/auth/auth-context";
import { apiFetch } from "@/lib/api";
import { categoryName, money, usageType } from "@/lib/format";
import type { PcRecommendation, Product } from "@/lib/types";

type BuildItem = PcRecommendation["items"][number];

const builderCategories = ["CPU", "Mainboard", "RAM", "GPU", "SSD", "PSU", "Case"] as const;

const categoryHints: Record<string, string> = {
  CPU: "เลือกซีพียูให้เข้ากับงบและงานหลัก",
  Mainboard: "เมนบอร์ดต้องตรงซ็อกเก็ตและชนิดแรม",
  RAM: "แนะนำอย่างน้อย 16GB สำหรับเล่นเกมและทำงาน",
  GPU: "การ์ดจอมีผลกับเกม งานภาพ และงาน AI มากที่สุด",
  SSD: "พื้นที่เก็บข้อมูลสำหรับระบบ เกม และโปรเจกต์",
  PSU: "วัตต์ต้องพอกับการ์ดจอและเผื่ออัปเกรด",
  Case: "เลือกเคสที่ใส่อุปกรณ์ได้และระบายอากาศดี",
};

const categorySlug: Record<string, string> = {
  CPU: "cpu",
  Mainboard: "mainboard",
  RAM: "ram",
  GPU: "gpu",
  SSD: "ssd",
  PSU: "psu",
  Case: "case",
};

const emptyBuild = builderCategories.map((category) => ({ category, item: null as BuildItem | null }));

function productToBuildItem(product: Product): BuildItem {
  return {
    category: product.category_name,
    product_id: product.id,
    name: product.name,
    brand: product.brand,
    price: product.price,
    stock: product.stock,
    image_url: product.image_url,
    reason: "เลือกสินค้าชิ้นนี้แทนรายการเดิม",
  };
}

export function PcBuilderView({ compact = false }: { compact?: boolean }) {
  const { token } = useAuth();
  const [budget, setBudget] = useState("25000");
  const [usage, setUsage] = useState("gaming");
  const [note, setNote] = useState("เล่นเกมและเขียนโค้ด");
  const [result, setResult] = useState<PcRecommendation | null>(null);
  const [selectedItems, setSelectedItems] = useState<BuildItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [alternatives, setAlternatives] = useState<Product[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingAlternatives, setLoadingAlternatives] = useState(false);

  const rows = useMemo(
    () =>
      emptyBuild.map(({ category }) => ({
        category,
        item: selectedItems.find((item) => item.category === category) ?? null,
      })),
    [selectedItems],
  );

  const totalPrice = selectedItems.reduce((sum, item) => sum + item.price, 0);
  const budgetNumber = Number(budget) || 0;
  const budgetDiff = budgetNumber - totalPrice;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    setLoading(true);
    try {
      const recommendation = await apiFetch<PcRecommendation>("/api/pc-builder/recommend", {
        method: "POST",
        body: JSON.stringify({
          budget: Number(budget),
          usage_type: usage,
          note,
        }),
      });
      setResult(recommendation);
      setSelectedItems(recommendation.items);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "ไม่สามารถแนะนำสเปคได้");
    } finally {
      setLoading(false);
    }
  }

  async function openAlternatives(category: string) {
    setActiveCategory(category);
    setAlternatives([]);
    setLoadingAlternatives(true);
    try {
      const result = await apiFetch<{ items: Product[] }>(
        `/api/products?category=${categorySlug[category]}&sort=price_asc&limit=12`,
      );
      setAlternatives(result.items);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "โหลดสินค้าในหมวดนี้ไม่ได้");
    } finally {
      setLoadingAlternatives(false);
    }
  }

  function selectAlternative(product: Product) {
    const nextItem = productToBuildItem(product);
    setSelectedItems((current) => [
      ...current.filter((item) => item.category !== nextItem.category),
      nextItem,
    ]);
    setActiveCategory(null);
  }

  function removeItem(category: string) {
    setSelectedItems((current) => current.filter((item) => item.category !== category));
  }

  async function addAllToCart() {
    if (!token) {
      setMessage("กรุณาเข้าสู่ระบบก่อนเพิ่มชุดสเปคลงตะกร้า");
      return;
    }
    if (selectedItems.length === 0) return;

    try {
      for (const item of selectedItems) {
        await apiFetch("/api/cart/items", {
          method: "POST",
          token,
          body: JSON.stringify({ productId: item.product_id, quantity: 1 }),
        });
      }
      setMessage("เพิ่มชุดสเปคลงตะกร้าแล้ว");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "ไม่สามารถเพิ่มชุดสเปคลงตะกร้าได้");
    }
  }

  if (compact) {
    return (
      <Panel className="p-5">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#007aff] text-white">
            <Cpu size={18} />
          </span>
          <div>
            <h2 className="text-2xl font-semibold text-slate-950">จัดสเปคคอม</h2>
            <p className="mt-1 text-sm text-slate-500">แนะนำชุดคอมจากงบและการใช้งาน</p>
          </div>
        </div>
        <form onSubmit={submit} className="mt-5 grid gap-3">
          <Input value={budget} onChange={(event) => setBudget(event.target.value)} type="number" min={12000} />
          <Select value={usage} onChange={(event) => setUsage(event.target.value)}>
            <option value="gaming">เล่นเกม</option>
            <option value="coding">เขียนโค้ด</option>
            <option value="ai_work">งาน AI</option>
            <option value="office">งานเอกสาร</option>
            <option value="editing">ตัดต่อ</option>
            <option value="mixed">ใช้งานผสม</option>
          </Select>
          <Button disabled={loading}>{loading ? "กำลังจัดสเปค..." : "แนะนำสเปค"}</Button>
        </form>
        {selectedItems.length ? (
          <div className="mt-5 border-t border-slate-200 pt-4">
            <p className="text-sm text-slate-500">ราคารวม</p>
            <p className="text-2xl font-semibold text-slate-950">{money(totalPrice)}</p>
          </div>
        ) : null}
      </Panel>
    );
  }

  return (
    <main className="grid gap-6 xl:grid-cols-[280px_1fr_300px]">
      <Panel className="h-fit p-5">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#007aff] text-white">
            <Cpu size={20} />
          </span>
          <div>
            <h1 className="text-2xl font-semibold text-slate-950">จัดสเปคคอม</h1>
            <p className="mt-1 text-sm leading-6 text-slate-500">เลือกงบและงานที่ใช้ ระบบจะจัดชุดเริ่มต้นให้</p>
          </div>
        </div>

        <form onSubmit={submit} className="mt-5 grid gap-3">
          <label className="grid gap-2">
            <span className="text-sm font-medium text-slate-600">งบประมาณ</span>
            <Input value={budget} onChange={(event) => setBudget(event.target.value)} type="number" min={12000} />
          </label>
          <label className="grid gap-2">
            <span className="text-sm font-medium text-slate-600">การใช้งาน</span>
            <Select value={usage} onChange={(event) => setUsage(event.target.value)}>
              <option value="gaming">เล่นเกม</option>
              <option value="coding">เขียนโค้ด</option>
              <option value="ai_work">งาน AI</option>
              <option value="office">งานเอกสาร</option>
              <option value="editing">ตัดต่อ</option>
              <option value="mixed">ใช้งานผสม</option>
            </Select>
          </label>
          <label className="grid gap-2">
            <span className="text-sm font-medium text-slate-600">รายละเอียดเพิ่มเติม</span>
            <Input value={note} onChange={(event) => setNote(event.target.value)} />
          </label>
          <Button disabled={loading}>{loading ? "กำลังจัดสเปค..." : "จัดสเปคอัตโนมัติ"}</Button>
        </form>

        {message ? <p className="mt-4 rounded-xl bg-sky-50 px-4 py-3 text-sm text-sky-700">{message}</p> : null}
      </Panel>

      <section className="grid gap-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-[#007aff]">DIY PC Builder</p>
            <h2 className="text-3xl font-semibold text-slate-950">รายการอุปกรณ์</h2>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setSelectedItems([])}>
              <Trash2 size={16} />
              ล้างรายการ
            </Button>
            <Button onClick={addAllToCart} disabled={selectedItems.length === 0}>
              <Plus size={16} />
              เพิ่มทั้งหมด
            </Button>
          </div>
        </div>

        {rows.map(({ category, item }) => (
          <Panel key={category} className="grid gap-4 p-4 md:grid-cols-[96px_1fr_auto] md:items-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-xl bg-white">
              {item ? (
                <ProductImage
                  src={item.image_url}
                  alt={item.name}
                  category={category}
                  width={180}
                  height={180}
                  className="h-full w-full object-contain p-2"
                />
              ) : (
                <Cpu className="text-slate-600" size={30} />
              )}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-sky-50 px-2 py-1 text-xs font-semibold text-[#007aff]">
                  {categoryName(category)}
                </span>
                {item ? <span className="text-xs text-slate-500">เหลือ {item.stock}</span> : null}
              </div>
              <h3 className="mt-2 text-lg font-semibold text-slate-950">{item?.name ?? `ยังไม่ได้เลือก${categoryName(category)}`}</h3>
              <p className="mt-1 text-sm text-slate-500">{item?.reason ?? categoryHints[category]}</p>
            </div>

            <div className="grid gap-3 md:min-w-40 md:justify-items-end">
              <strong className="text-xl text-slate-950">{item ? money(item.price) : "-"}</strong>
              <div className="flex gap-2">
                <Button variant="secondary" className="h-10 px-3" onClick={() => openAlternatives(category)}>
                  <RefreshCw size={16} />
                  {item ? "เปลี่ยน" : "เลือก"}
                </Button>
                {item ? (
                  <Button variant="secondary" className="h-10 px-3" onClick={() => removeItem(category)}>
                    <Trash2 size={16} />
                  </Button>
                ) : null}
              </div>
            </div>
          </Panel>
        ))}
      </section>

      <aside className="h-fit xl:sticky xl:top-24">
        <Panel className="p-5">
          <p className="text-sm text-slate-500">ราคารวม</p>
          <p className="mt-1 text-4xl font-semibold text-slate-950">{money(totalPrice)}</p>
          <div className="mt-4 grid gap-2 text-sm">
            <div className="flex justify-between text-slate-500">
              <span>งบที่ตั้งไว้</span>
              <span>{money(budgetNumber)}</span>
            </div>
            <div className={budgetDiff >= 0 ? "flex justify-between text-emerald-300" : "flex justify-between text-rose-300"}>
              <span>{budgetDiff >= 0 ? "เหลืองบ" : "เกินงบ"}</span>
              <span>{money(Math.abs(budgetDiff))}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>จำนวนชิ้น</span>
              <span>{selectedItems.length} / {builderCategories.length}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>รูปแบบงาน</span>
              <span>{usageType(usage)}</span>
            </div>
          </div>
          <Button onClick={addAllToCart} disabled={selectedItems.length === 0} className="mt-5 w-full">
            <Plus size={16} />
            เพิ่มทั้งหมดลงตะกร้า
          </Button>
          {result?.reason_summary ? (
            <p className="mt-4 border-t border-slate-200 pt-4 text-sm leading-6 text-slate-500">{result.reason_summary}</p>
          ) : null}
        </Panel>
      </aside>

      {activeCategory ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 backdrop-blur-sm p-4">
          <Panel className="max-h-[86vh] w-full max-w-4xl overflow-hidden p-0">
            <div className="flex items-center justify-between border-b border-slate-200 p-5">
              <div>
                <p className="text-sm text-[#007aff]">เลือกสินค้า</p>
                <h3 className="text-xl font-semibold text-slate-950">{categoryName(activeCategory)}</h3>
              </div>
              <Button variant="secondary" onClick={() => setActiveCategory(null)}>ปิด</Button>
            </div>
            <div className="max-h-[68vh] overflow-y-auto p-5">
              {loadingAlternatives ? <p className="text-slate-500">กำลังโหลดสินค้า...</p> : null}
              <div className="grid gap-3 md:grid-cols-2">
                {alternatives.map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => selectAlternative(product)}
                    className="grid grid-cols-[86px_1fr] gap-3 rounded-xl border border-slate-200 bg-white/85 p-3 text-left transition hover:border-sky-400/70"
                  >
                    <div className="h-20 w-20 rounded bg-white">
                      <ProductImage
                        src={product.image_url}
                        alt={product.name}
                        category={product.category_name}
                        width={160}
                        height={160}
                        className="h-full w-full object-contain p-2"
                      />
                    </div>
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs text-slate-500">{product.brand}</span>
                        {selectedItems.some((item) => item.product_id === product.id) ? (
                          <Check className="text-emerald-300" size={16} />
                        ) : null}
                      </div>
                      <p className="mt-1 line-clamp-2 font-semibold text-slate-950">{product.name}</p>
                      <p className="mt-2 font-semibold text-sky-700">{money(product.price)}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </Panel>
        </div>
      ) : null}
    </main>
  );
}
