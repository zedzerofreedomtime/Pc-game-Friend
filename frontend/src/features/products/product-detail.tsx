"use client";

import { type MouseEvent, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ClipboardList, ShoppingCart } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Button, Panel } from "@/components/ui";
import { ProductImage } from "@/components/product-image";
import { useAuth } from "@/features/auth/auth-context";
import { apiFetch } from "@/lib/api";
import { categoryName, money, specificationLabel, specificationValue } from "@/lib/format";
import type { Product } from "@/lib/types";

const productsReturnPathKey = "pc-builder:products-return-path";

const specificationOrderByCategory: Record<string, string[]> = {
  CPU: [
    "brand",
    "series",
    "processor_number",
    "socket_type",
    "cores_threads",
    "base_frequency",
    "max_turbo_frequency",
    "l2_cache",
    "l3_cache",
    "graphics_models",
    "bit_support",
    "cpu_cooler",
    "default_tdp",
    "maximum_turbo_power",
    "warranty",
  ],
  GPU: [
    "brand",
    "gpu_series",
    "gpu_model",
    "memory",
    "bus_standards",
    "open_gl",
    "cuda_cores",
    "memory_interface",
    "boost_clock",
    "memory_clock",
    "max_resolution",
    "hdmi_port",
    "display_port",
    "power_connector",
    "power_requirement",
    "dimension",
    "color",
    "warranty",
  ],
  RAM: [
    "brand",
    "memory_series",
    "memory_capacity",
    "speed",
    "memory_type",
    "cas_latency",
    "tested_latency",
    "spd_voltage",
    "memory_color",
    "rgb",
    "warranty",
  ],
  SSD: ["brand", "form_factor", "capacity", "interface", "read_speed", "write_speed", "warranty"],
  Mainboard: [
    "brand",
    "cpu_support",
    "cpu_socket",
    "chipset",
    "memory_slots",
    "memory_type",
    "max_memory",
    "onboard_graphics",
    "onboard_audio_chipset",
    "audio_channels",
    "expansion_slots",
    "storage",
    "rear_panel_io",
    "lan_chipset",
    "lan_speed",
    "dimensions",
    "power_pin",
    "form_factor",
    "warranty",
  ],
  PSU: [
    "brand",
    "energy_efficient",
    "modular",
    "continuous_power_w",
    "form_factor",
    "input_voltage",
    "input_current",
    "input_frequency",
    "mb_connector",
    "cpu_connector",
    "pcie_connector",
    "sata_connector",
    "molex_connector",
    "fan_size",
    "dimensions",
    "weight",
    "protections",
    "pcie5",
    "warranty",
  ],
  Case: [
    "brand",
    "model",
    "form_factor",
    "mainboard_support",
    "vga_support",
    "cpu_cooler_support",
    "power_supply_support",
    "front_io",
    "expansion_slots",
    "drive_bays_support",
    "fan_installment",
    "fan_support",
    "radiator_support",
    "accessories",
    "color",
    "dimensions",
    "weight",
    "airflow",
    "argb",
    "warranty",
  ],
  Monitor: [
    "brand",
    "display_size",
    "panel_size",
    "resolution",
    "resolution_type",
    "refresh_rate",
    "response_time",
    "display_color",
    "brightness",
    "contrast_ratio",
    "aspect_ratio",
    "screen_curvature",
    "pixel_pitch",
    "viewing_angle",
    "color_gamut",
    "display_surface",
    "hdr_support",
    "adaptive_sync",
    "flicker_free",
    "low_blue_light",
    "connectivity",
    "signal_frequency",
    "power_consumption",
    "mechanical",
    "dimensions",
    "weight",
    "color",
    "accessory_in_box",
    "warranty",
  ],
  Keyboard: [
    "brand",
    "switch_name",
    "connectivity",
    "lighting",
    "localization",
    "material",
    "dimensions",
    "weight",
    "color",
    "type",
    "wired_wireless",
    "warranty",
  ],
  Mouse: [
    "brand",
    "tilt_scroll_function",
    "scroll_wheel",
    "macro_keys",
    "number_of_buttons",
    "battery_life",
    "interface",
    "sensor_resolution",
    "dimensions",
    "color",
    "weight",
    "wireless",
    "warranty",
  ],
};

function orderedSpecifications(product: Product) {
  const hiddenKeys = new Set([
    "tier",
    "socket",
    "cores",
    "threads",
    "vram_gb",
    "recommended_psu",
    "capacity_gb",
    "ram_type",
    "watt",
    "wattage",
    "size",
    "size_inch",
    "panel",
    "language",
    "switch_type",
    "connection",
    "dpi",
    "efficiency",
    "usage",
  ]);
  const entries = Object.entries(product.specification).filter(([key]) => !hiddenKeys.has(key));
  const order = specificationOrderByCategory[product.category_name] ?? [];

  return entries.sort(([left], [right]) => {
    const leftIndex = order.indexOf(left);
    const rightIndex = order.indexOf(right);

    if (leftIndex === -1 && rightIndex === -1) return left.localeCompare(right);
    if (leftIndex === -1) return 1;
    if (rightIndex === -1) return -1;

    return leftIndex - rightIndex;
  });
}

export function ProductDetail({ id }: { id: string }) {
  const searchParams = useSearchParams();
  const { token } = useAuth();
  const [product, setProduct] = useState<Product | null>(null);
  const [message, setMessage] = useState("");
  const fromPath = searchParams.get("from");
  const backHref = fromPath?.startsWith("/products") ? fromPath : "/products";

  useEffect(() => {
    apiFetch<{ item: Product }>(`/api/products/${id}`)
      .then((result) => setProduct(result.item))
      .catch((error) => setMessage(error instanceof Error ? error.message : "ไม่พบสินค้า"));
  }, [id]);

  useEffect(() => {
    if (fromPath?.startsWith("/products")) {
      sessionStorage.setItem(productsReturnPathKey, fromPath);
    }
  }, [fromPath]);

  function handleBackClick(event: MouseEvent<HTMLAnchorElement>) {
    if (fromPath?.startsWith("/products")) return;

    const storedPath = sessionStorage.getItem(productsReturnPathKey);
    if (!storedPath?.startsWith("/products")) return;

    event.preventDefault();
    window.location.href = storedPath;
  }

  async function addToCart() {
    if (!product) return;
    if (!token) {
      setMessage("กรุณาเข้าสู่ระบบก่อนเพิ่มสินค้าลงตะกร้า");
      return;
    }
    await apiFetch("/api/cart/items", {
      method: "POST",
      token,
      body: JSON.stringify({ productId: product.id, quantity: 1 }),
    });
    setMessage("เพิ่มสินค้าลงตะกร้าแล้ว");
  }

  if (!product) {
    return (
      <main className="ios-page min-h-screen"><div className="mx-auto max-w-6xl px-4 py-10 sm:px-6"><p className="text-slate-500">{message || "กำลังโหลดสินค้า..."}</p></div></main>
    );
  }

  const specifications = orderedSpecifications(product);

  return (
    <main className="ios-page min-h-screen"><div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Link
        href={backHref}
        onClick={handleBackClick}
        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-950"
      >
        <ArrowLeft size={16} />
        สินค้า
      </Link>

      <section className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_430px]">
        <Panel className="overflow-hidden bg-white">
          <ProductImage
            src={product.image_url}
            alt={product.name}
            category={product.category_name}
            width={900}
            height={640}
            className="h-full min-h-72 w-full object-contain p-4 sm:min-h-[420px] sm:p-8"
          />
        </Panel>
        <Panel className="p-6">
          <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700">
            มีสินค้า
          </span>
          <p className="mt-5 text-sm font-medium uppercase tracking-normal text-[#007aff]">{categoryName(product.category_name)}</p>
          <h1 className="mt-2 text-2xl font-semibold text-slate-950 sm:text-3xl">{product.name}</h1>
          <p className="mt-2 text-slate-500">แบรนด์: {product.brand}</p>
          <p className="mt-6 border-t border-slate-200 pt-6 text-2xl font-semibold text-slate-950 sm:text-3xl">{money(product.price)}</p>
          <p className="mt-5 leading-7 text-slate-600">{product.description}</p>

          {message ? <p className="mt-5 text-sm text-sky-700">{message}</p> : null}
          <Button onClick={addToCart} className="mt-6 w-full" disabled={product.stock <= 0}>
            <ShoppingCart size={16} />
            เพิ่มลงตะกร้า
          </Button>
        </Panel>
      </section>

      <section className="mt-8">
        <div className="mb-4 flex items-center gap-3">
          <ClipboardList className="text-[#007aff]" size={22} />
          <h2 className="text-2xl font-semibold text-slate-950">คุณสมบัติสินค้า</h2>
        </div>
        <Panel className="overflow-hidden p-0">
          {specifications.map(([key, value]) => (
            <div key={key} className="grid border-b border-slate-200 last:border-b-0 sm:grid-cols-[minmax(140px,0.45fr)_1fr]">
              <div className="bg-slate-50 px-4 py-3 font-medium text-slate-600 sm:px-5 sm:py-4">{specificationLabel(key)}</div>
              <div className="px-4 py-3 text-slate-950 sm:px-5 sm:py-4">{specificationValue(key, value)}</div>
            </div>
          ))}
        </Panel>
      </section>

      <section className="mt-8">
        <div className="mb-4 flex items-center gap-3">
          <ClipboardList className="text-[#007aff]" size={22} />
          <h2 className="text-2xl font-semibold text-slate-950">รายละเอียดสินค้า</h2>
        </div>
        <Panel className="p-6">
          <p className="leading-8 text-slate-600">{product.description}</p>
        </Panel>
      </section>
      </div>
    </main>
  );
}
