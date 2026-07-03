"use client";

import Link from "next/link";
import { Eye, ShoppingCart } from "lucide-react";
import { ProductImage } from "@/components/product-image";
import { Button, Panel } from "@/components/ui";
import { categoryName, money, specificationLabel, specificationValue } from "@/lib/format";
import type { Product } from "@/lib/types";

const highlightsByCategory: Record<string, string[]> = {
  CPU: ["cores_threads", "base_frequency"],
  GPU: ["memory", "power_requirement", "recommended_psu"],
  RAM: ["memory_capacity", "speed"],
  SSD: ["capacity", "read_speed"],
  Mainboard: ["cpu_socket", "memory_type"],
  PSU: ["continuous_power_w", "energy_efficient"],
  Case: ["form_factor", "mainboard_support"],
  Monitor: ["panel_size", "refresh_rate"],
  Keyboard: ["switch_name", "type", "localization"],
  Mouse: ["interface", "sensor_resolution"],
};

function productHighlights(product: Product) {
  const keys = highlightsByCategory[product.category_name] ?? Object.keys(product.specification);

  return keys
    .filter((key) => product.specification[key] !== undefined)
    .slice(0, 2)
    .map((key) => [key, product.specification[key]] as const);
}

export function ProductCard({
  product,
  onAdd,
  detailHref,
}: {
  product: Product;
  onAdd: (productId: number) => void;
  detailHref?: string;
}) {
  const highlights = productHighlights(product);
  const productHref = detailHref ?? `/products/${product.id}`;

  return (
    <Panel className="overflow-hidden">
      <div className="aspect-[4/3] bg-white">
        <ProductImage
          src={product.image_url}
          alt={product.name}
          category={product.category_name}
          width={900}
          height={640}
          className="h-full w-full object-contain p-4"
        />
      </div>
      <div className="flex min-h-64 flex-col gap-4 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-normal text-[#007aff]">
              {categoryName(product.category_name)}
            </p>
            <h3 className="mt-1 line-clamp-2 text-base font-semibold text-slate-950">{product.name}</h3>
            <p className="mt-1 truncate text-sm text-slate-500">{product.brand}</p>
          </div>
          <span className="shrink-0 rounded-xl border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-600">
            เหลือ {product.stock}
          </span>
        </div>

        <p className="line-clamp-2 text-sm leading-6 text-slate-500">{product.description}</p>

        {highlights.length ? (
          <div className="space-y-2 border-y border-slate-200 py-3">
            {highlights.map(([key, value]) => (
              <div key={key} className="flex items-start justify-between gap-3 text-sm">
                <span className="text-slate-500">{specificationLabel(key)}</span>
                <span className="max-w-[55%] text-right font-semibold text-slate-950">
                  {specificationValue(key, value)}
                </span>
              </div>
            ))}
          </div>
        ) : null}

        <div className="mt-auto flex items-center justify-between gap-2">
          <strong className="text-lg text-slate-950">{money(product.price)}</strong>
          <div className="flex gap-2">
            <Link href={productHref}>
              <Button variant="secondary" className="w-10 px-0" title="ดูรายละเอียด">
                <Eye size={16} />
              </Button>
            </Link>
            <Button
              onClick={() => onAdd(product.id)}
              className="w-10 px-0"
              disabled={product.stock <= 0}
              title="เพิ่มลงตะกร้า"
            >
              <ShoppingCart size={16} />
            </Button>
          </div>
        </div>
      </div>
    </Panel>
  );
}
