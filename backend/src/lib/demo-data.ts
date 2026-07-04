import type { AuthUser } from "@/lib/auth";
import type { Category } from "@/modules/categories/repository";
import type { Product, ProductFilters } from "@/modules/products/types";

export function isDemoMode() {
  return !process.env.DATABASE_URL;
}

export const demoUsers: (AuthUser & { password: string })[] = [
  { id: 1, name: "Admin", email: "admin@example.com", role: "admin", password: "admin123456" },
  { id: 2, name: "Friend", email: "user@example.com", role: "user", password: "user123456" },
];

export const demoCategories: Category[] = [
  { id: 1, name: "CPU", slug: "cpu" },
  { id: 2, name: "GPU", slug: "gpu" },
  { id: 3, name: "RAM", slug: "ram" },
  { id: 4, name: "SSD", slug: "ssd" },
  { id: 5, name: "Mainboard", slug: "mainboard" },
  { id: 6, name: "PSU", slug: "psu" },
  { id: 7, name: "Case", slug: "case" },
  { id: 8, name: "Monitor", slug: "monitor" },
  { id: 9, name: "Keyboard", slug: "keyboard" },
  { id: 10, name: "Mouse", slug: "mouse" },
];

const now = new Date().toISOString();

function product(input: Omit<Product, "slug" | "category_slug" | "created_at" | "is_active">): Product {
  const category = demoCategories.find((item) => item.id === input.category_id) ?? demoCategories[0];
  return {
    ...input,
    slug: input.name.toLowerCase().replace(/[^a-z0-9]+/gi, "-"),
    category_slug: category.slug,
    created_at: now,
    is_active: true,
  };
}

export const demoProducts: Product[] = [
  product({
    id: 1,
    name: "CPU AMD AM4 Ryzen 5 5500 3.6GHz 6C 12T",
    brand: "AMD",
    category_id: 1,
    category_name: "CPU",
    price: 3190,
    stock: 12,
    image_url: "/product-images/cpu.png",
    description: "CPU AMD Ryzen 5 5500 สำหรับเล่นเกมและทำงานทั่วไป คุ้มค่าสำหรับพอร์ตเดโม",
    specification: { socket: "AM4", cores_threads: "6 Cores / 12 Threads", base_frequency: "3.6 GHz", default_tdp: "65W" },
  }),
  product({
    id: 2,
    name: "CPU AMD AM5 Ryzen 7 7800X3D 4.2GHz 8C 16T",
    brand: "AMD",
    category_id: 1,
    category_name: "CPU",
    price: 15190,
    stock: 5,
    image_url: "/product-images/cpu.png",
    description: "CPU เกมมิ่งระดับสูงพร้อม 3D V-Cache เหมาะกับเครื่องที่ต้องการ FPS สูง",
    specification: { socket: "AM5", cores_threads: "8 Cores / 16 Threads", base_frequency: "4.2 GHz", default_tdp: "120W" },
  }),
  product({
    id: 3,
    name: "VGA MSI GeForce RTX 4080 Super Ventus 3X OC 16GB GDDR6X",
    brand: "MSI",
    category_id: 2,
    category_name: "GPU",
    price: 38900,
    stock: 3,
    image_url: "/product-images/gpu.png",
    description: "การ์ดจอระดับสูงสำหรับ 4K Gaming, Creator และงาน AI",
    specification: { memory: "16GB GDDR6X", vram_gb: 16, recommended_psu: 750, power_requirement: "750W" },
  }),
  product({
    id: 4,
    name: "VGA Colorful GeForce GTX 1650 NB 4GB GDDR6",
    brand: "Colorful",
    category_id: 2,
    category_name: "GPU",
    price: 4990,
    stock: 9,
    image_url: "/product-images/gpu.png",
    description: "การ์ดจอเริ่มต้นสำหรับเล่นเกมออนไลน์และงานทั่วไป",
    specification: { memory: "4GB GDDR6", vram_gb: 4, recommended_psu: 450, power_requirement: "450W" },
  }),
  product({
    id: 5,
    name: "RAM ADATA XPG Lancer Blade RGB 16GB DDR5 6000MHz",
    brand: "ADATA",
    category_id: 3,
    category_name: "RAM",
    price: 8990,
    stock: 18,
    image_url: "/product-images/ram.png",
    description: "แรม DDR5 ความเร็วสูงพร้อม RGB สำหรับเครื่องเล่นเกมและทำงานหนัก",
    specification: { memory_capacity: "16GB", capacity_gb: 16, speed: "6000MHz", ram_type: "DDR5" },
  }),
  product({
    id: 6,
    name: "M.2 Kingston NV3 500GB PCIe 4.0 NVMe M.2 2280",
    brand: "Kingston",
    category_id: 4,
    category_name: "SSD",
    price: 1590,
    stock: 20,
    image_url: "/product-images/ssd.png",
    description: "SSD NVMe PCIe 4.0 สำหรับลง Windows เกม และโปรแกรม",
    specification: { capacity: "500GB", capacity_gb: 500, interface: "PCIe 4.0 NVMe", read_speed: "5000MB/s" },
  }),
  product({
    id: 7,
    name: "MAINBOARD ASUS ROG Strix B650E-F Gaming WiFi AM5 DDR5",
    brand: "ASUS",
    category_id: 5,
    category_name: "Mainboard",
    price: 11900,
    stock: 4,
    image_url: "/product-images/mainboard.png",
    description: "เมนบอร์ด AM5 DDR5 ฟีเจอร์ครบสำหรับเครื่องเกมมิ่ง",
    specification: { socket: "AM5", cpu_socket: "AM5", ram_type: "DDR5", memory_type: "DDR5" },
  }),
  product({
    id: 8,
    name: "PSU Corsair RM750e 750W 80+ Gold Fully Modular",
    brand: "Corsair",
    category_id: 6,
    category_name: "PSU",
    price: 3990,
    stock: 10,
    image_url: "/product-images/psu.png",
    description: "พาวเวอร์ซัพพลาย 750W 80+ Gold สำหรับการ์ดจอรุ่นใหม่",
    specification: { wattage: 750, continuous_power_w: "750W", energy_efficient: "80+ Gold" },
  }),
  product({
    id: 9,
    name: "CASE Montech AIR 1000 Premium Black",
    brand: "Montech",
    category_id: 7,
    category_name: "Case",
    price: 2290,
    stock: 8,
    image_url: "/product-images/case.png",
    description: "เคส airflow ดี ประกอบง่าย เหมาะกับสเปคเล่นเกม",
    specification: { form_factor: "ATX", airflow: "High Airflow", color: "Black" },
  }),
  product({
    id: 10,
    name: "MOUSE Logitech G Pro X Superlight 2 Wireless Black",
    brand: "Logitech",
    category_id: 10,
    category_name: "Mouse",
    price: 4990,
    stock: 7,
    image_url: "/product-images/mouse.png",
    description: "เมาส์ไร้สายเกมมิ่งน้ำหนักเบาสำหรับ e-sport",
    specification: { interface: "2.4GHz Wireless", sensor_resolution: "32000 DPI", wireless: true },
  }),
  product({
    id: 11,
    name: "KEYBOARD SteelSeries Apex Pro TKL Wireless EN",
    brand: "SteelSeries",
    category_id: 9,
    category_name: "Keyboard",
    price: 7990,
    stock: 4,
    image_url: "/product-images/keyboard.png",
    description: "คีย์บอร์ดเกมมิ่ง TKL Wireless สำหรับเกมเมอร์",
    specification: { switch_name: "OmniPoint", type: "Mechanical Keyboard", localization: "EN" },
  }),
  product({
    id: 12,
    name: "MONITOR LG UltraGear 27GS60F-B 27 inch 180Hz IPS",
    brand: "LG",
    category_id: 8,
    category_name: "Monitor",
    price: 6290,
    stock: 6,
    image_url: "/product-images/monitor.png",
    description: "จอเกมมิ่ง 27 นิ้ว 180Hz IPS สำหรับเล่นเกมลื่น ๆ",
    specification: { panel_size: "27 inch", refresh_rate: "180Hz", resolution: "1920 x 1080" },
  }),
];

export function demoListProducts(filters: ProductFilters, includeInactive = false) {
  const page = filters.page ?? 1;
  const limit = filters.limit ?? 12;
  const keyword = filters.search?.toLowerCase();
  const category = filters.category?.toLowerCase();
  const brand = filters.brand?.toLowerCase();
  let items = demoProducts.filter((item) => includeInactive || item.is_active);

  if (keyword) {
    items = items.filter((item) => `${item.name} ${item.brand}`.toLowerCase().includes(keyword));
  }
  if (category) {
    items = items.filter(
      (item) => item.category_slug === category || item.category_name.toLowerCase().includes(category),
    );
  }
  if (brand) {
    items = items.filter((item) => item.brand.toLowerCase().includes(brand));
  }
  if (filters.minPrice) items = items.filter((item) => item.price >= filters.minPrice!);
  if (filters.maxPrice) items = items.filter((item) => item.price <= filters.maxPrice!);

  items = [...items].sort((a, b) => {
    if (filters.sort === "price_asc") return a.price - b.price;
    if (filters.sort === "price_desc") return b.price - a.price;
    return b.id - a.id;
  });

  return {
    items: items.slice((page - 1) * limit, page * limit),
    total: items.length,
    page,
    limit,
  };
}
