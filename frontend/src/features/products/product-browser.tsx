"use client";

import { useEffect, useMemo, useState } from "react";
import { Filter, Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Input, Select } from "@/components/ui";
import { useAuth } from "@/features/auth/auth-context";
import { apiFetch } from "@/lib/api";
import { categoryName } from "@/lib/format";
import type { Category, Product } from "@/lib/types";
import { ProductCard } from "@/features/products/product-card";

type ProductsResponse = {
  items: Product[];
  total: number;
  page: number;
  limit: number;
};

const productsReturnPathKey = "pc-builder:products-return-path";

export function ProductBrowser({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { token } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const search = searchParams.get("search") ?? "";
  const category = searchParams.get("category") ?? "";
  const sort = searchParams.get("sort") ?? "newest";

  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (category) params.set("category", category);
    if (sort) params.set("sort", sort);
    params.set("limit", compact ? "6" : "12");
    return params.toString();
  }, [category, compact, search, sort]);

  const productsPath = useMemo(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (category) params.set("category", category);
    if (sort && sort !== "newest") params.set("sort", sort);

    const queryString = params.toString();
    return queryString ? `${pathname}?${queryString}` : pathname;
  }, [category, pathname, search, sort]);

  function updateFilter(key: "search" | "category" | "sort", value: string) {
    const params = new URLSearchParams(searchParams.toString());

    if (!value || (key === "sort" && value === "newest")) {
      params.delete(key);
    } else {
      params.set(key, value);
    }

    const queryString = params.toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false });
  }

  useEffect(() => {
    if (!compact) {
      sessionStorage.setItem(productsReturnPathKey, productsPath);
    }
  }, [compact, productsPath]);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [productResult, categoryResult] = await Promise.all([
          apiFetch<ProductsResponse>(`/api/products?${query}`),
          apiFetch<{ items: Category[] }>("/api/categories"),
        ]);
        setProducts(productResult.items);
        setCategories(categoryResult.items);
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "ไม่สามารถโหลดสินค้าได้");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [query]);

  async function addToCart(productId: number) {
    if (!token) {
      setMessage("กรุณาเข้าสู่ระบบก่อนเพิ่มสินค้าลงตะกร้า");
      return;
    }

    try {
      await apiFetch("/api/cart/items", {
        method: "POST",
        token,
        body: JSON.stringify({ productId, quantity: 1 }),
      });
      setMessage("เพิ่มสินค้าลงตะกร้าแล้ว");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "ไม่สามารถเพิ่มลงตะกร้าได้");
    }
  }

  return (
    <section className="flex flex-col gap-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-slate-950">สินค้า</h2>
          <p className="mt-1 text-sm text-slate-500">
            เลือกซื้ออุปกรณ์คอมพิวเตอร์ ค้นหา กรองหมวดหมู่ และเพิ่มลงตะกร้า
          </p>
        </div>

        <div className="grid w-full gap-2 lg:w-auto sm:grid-cols-[minmax(220px,1fr)_150px_160px]">
          <label className="relative">
            <Search className="pointer-events-none absolute left-3 top-3 text-slate-500" size={16} />
            <Input
              value={search}
              onChange={(event) => updateFilter("search", event.target.value)}
              placeholder="ค้นหา RTX, Ryzen, SSD"
              className="pl-9"
            />
          </label>
          <Select value={category} onChange={(event) => updateFilter("category", event.target.value)}>
            <option value="">ทุกหมวดหมู่</option>
            {categories.map((item) => (
              <option key={item.id} value={item.slug}>
                {categoryName(item.name)}
              </option>
            ))}
          </Select>
          <Select value={sort} onChange={(event) => updateFilter("sort", event.target.value)}>
            <option value="newest">ใหม่ล่าสุด</option>
            <option value="price_asc">ราคาต่ำไปสูง</option>
            <option value="price_desc">ราคาสูงไปต่ำ</option>
          </Select>
        </div>
      </div>

      {message ? (
        <div className="rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-700">
          {message}
        </div>
      ) : null}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: compact ? 6 : 9 }).map((_, index) => (
            <div key={index} className="h-80 animate-pulse rounded-3xl bg-white/70" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAdd={addToCart}
              detailHref={`/products/${product.id}?from=${encodeURIComponent(productsPath)}`}
            />
          ))}
        </div>
      )}

      {!loading && products.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white/80 p-8 text-center text-slate-500">
          <Filter className="mx-auto mb-3" size={22} />
          ไม่พบสินค้า
        </div>
      ) : null}
    </section>
  );
}
