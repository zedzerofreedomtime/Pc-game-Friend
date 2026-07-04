import { query } from "@/lib/db";
import { demoProducts, isDemoMode } from "@/lib/demo-data";
import type { PcBuilderInput } from "@/modules/pc-builder/schemas";

type BuilderProduct = {
  id: number;
  name: string;
  brand: string;
  category_name: string;
  price: string;
  stock: number;
  image_url: string;
  specification: Record<string, unknown>;
};

type PickedItem = {
  category: string;
  product_id: number;
  name: string;
  brand: string;
  price: number;
  stock: number;
  image_url: string;
  reason: string;
};

const requiredCategories = ["CPU", "GPU", "RAM", "SSD", "Mainboard", "PSU", "Case"];

function price(product: BuilderProduct) {
  return Number(product.price);
}

function byCategory(products: BuilderProduct[], category: string) {
  return products
    .filter((product) => product.category_name === category && product.stock > 0)
    .sort((a, b) => price(a) - price(b));
}

function getStringSpec(product: BuilderProduct, key: string) {
  const value = product.specification?.[key];
  return typeof value === "string" ? value : undefined;
}

function getNumberSpec(product: BuilderProduct, key: string) {
  const value = product.specification?.[key];
  return typeof value === "number" ? value : Number(value ?? 0);
}

function chooseWithinBudget(
  products: BuilderProduct[],
  target: number,
  usage: PcBuilderInput["usage_type"],
) {
  const candidates = products.filter((product) => price(product) <= target);
  const pool = candidates.length > 0 ? candidates : products;

  if (usage === "ai_work") {
    return [...pool].sort(
      (a, b) => getNumberSpec(b, "vram_gb") - getNumberSpec(a, "vram_gb") || price(a) - price(b),
    )[0];
  }

  if (usage === "gaming" || usage === "editing") {
    return pool[pool.length - 1];
  }

  return pool[0];
}

function fitBudget(items: PickedItem[], budget: number, products: BuilderProduct[]) {
  let total = items.reduce((sum, item) => sum + item.price, 0);
  if (total <= budget) return items;

  const nextItems = [...items];
  const downgradeOrder = ["GPU", "CPU", "SSD", "Case", "PSU", "RAM"];

  for (const category of downgradeOrder) {
    const index = nextItems.findIndex((item) => item.category === category);
    if (index === -1) continue;

    const cheaper = byCategory(products, category)
      .filter((product) => price(product) < nextItems[index].price)
      .sort((a, b) => price(a) - price(b))[0];

    if (cheaper) {
      total = total - nextItems[index].price + price(cheaper);
      nextItems[index] = {
        category,
        product_id: cheaper.id,
        name: cheaper.name,
        brand: cheaper.brand,
        price: price(cheaper),
        stock: cheaper.stock,
        image_url: cheaper.image_url,
        reason: `ปรับ ${category} เป็นรุ่นคุ้มค่าขึ้นเพื่อให้งบใกล้เคียงที่ตั้งไว้`,
      };
    }

    if (total <= budget) break;
  }

  return nextItems;
}

export async function recommendPcBuild(input: PcBuilderInput) {
  if (isDemoMode()) {
    const demoRows = demoProducts.map((item) => ({
      id: item.id,
      name: item.name,
      brand: item.brand,
      category_name: item.category_name,
      price: String(item.price),
      stock: item.stock,
      image_url: item.image_url,
      specification: item.specification,
    }));
    return buildRecommendation(input, demoRows);
  }

  const result = await query<BuilderProduct>(
    `SELECT p.id, p.name, p.brand, c.name AS category_name, p.price, p.stock,
            p.image_url, p.specification
     FROM products p
     JOIN categories c ON c.id = p.category_id
     WHERE p.is_active = true
       AND c.name = ANY($1)
     ORDER BY p.price ASC`,
    [requiredCategories],
  );

  return buildRecommendation(input, result.rows);
}

function buildRecommendation(input: PcBuilderInput, products: BuilderProduct[]) {
  const items: PickedItem[] = [];

  const allocations: Record<PcBuilderInput["usage_type"], Record<string, number>> = {
    gaming: { CPU: 0.2, GPU: 0.38, RAM: 0.1, SSD: 0.1, Mainboard: 0.12, PSU: 0.06, Case: 0.04 },
    coding: { CPU: 0.25, GPU: 0.16, RAM: 0.14, SSD: 0.14, Mainboard: 0.14, PSU: 0.08, Case: 0.09 },
    ai_work: { CPU: 0.18, GPU: 0.44, RAM: 0.14, SSD: 0.08, Mainboard: 0.08, PSU: 0.05, Case: 0.03 },
    office: { CPU: 0.24, GPU: 0.12, RAM: 0.12, SSD: 0.16, Mainboard: 0.16, PSU: 0.1, Case: 0.1 },
    editing: { CPU: 0.24, GPU: 0.26, RAM: 0.14, SSD: 0.14, Mainboard: 0.1, PSU: 0.07, Case: 0.05 },
    mixed: { CPU: 0.22, GPU: 0.28, RAM: 0.12, SSD: 0.12, Mainboard: 0.12, PSU: 0.08, Case: 0.06 },
  };

  const usageAllocations = allocations[input.usage_type];
  const cpu = chooseWithinBudget(byCategory(products, "CPU"), input.budget * usageAllocations.CPU, input.usage_type);
  if (cpu) {
    items.push({
      category: "CPU",
      product_id: cpu.id,
      name: cpu.name,
      brand: cpu.brand,
      price: price(cpu),
      stock: cpu.stock,
      image_url: cpu.image_url,
      reason: `${cpu.name} ใช้ซ็อกเก็ต ${getStringSpec(cpu, "socket") ?? "ที่เหมาะสม"} และบาลานซ์จำนวนคอร์กับงบประมาณได้ดี`,
    });
  }

  const cpuSocket = cpu ? getStringSpec(cpu, "socket") : undefined;
  const mainboards = byCategory(products, "Mainboard").filter(
    (product) => !cpuSocket || getStringSpec(product, "socket") === cpuSocket,
  );
  const mainboard = chooseWithinBudget(
    mainboards,
    input.budget * usageAllocations.Mainboard,
    input.usage_type,
  );
  if (mainboard) {
    items.push({
      category: "Mainboard",
      product_id: mainboard.id,
      name: mainboard.name,
      brand: mainboard.brand,
      price: price(mainboard),
      stock: mainboard.stock,
      image_url: mainboard.image_url,
      reason: `เมนบอร์ดซ็อกเก็ต ${getStringSpec(mainboard, "socket") ?? "ที่เข้ากัน"} รองรับ CPU ที่เลือก`,
    });
  }

  const ramType = mainboard ? getStringSpec(mainboard, "ram_type") : undefined;
  const ramMinimum = input.usage_type === "ai_work" ? 32 : input.usage_type === "coding" || input.usage_type === "editing" ? 16 : 16;
  const ramPool = byCategory(products, "RAM").filter(
    (product) =>
      (!ramType || getStringSpec(product, "ram_type") === ramType) &&
      getNumberSpec(product, "capacity_gb") >= ramMinimum,
  );
  const ram = chooseWithinBudget(ramPool, input.budget * usageAllocations.RAM, input.usage_type);
  if (ram) {
    items.push({
      category: "RAM",
      product_id: ram.id,
      name: ram.name,
      brand: ram.brand,
      price: price(ram),
      stock: ram.stock,
      image_url: ram.image_url,
      reason: `แรม ${getNumberSpec(ram, "capacity_gb")}GB ช่วยให้การใช้งานลื่นขึ้นสำหรับงานประเภทนี้`,
    });
  }

  for (const category of ["GPU", "SSD", "PSU", "Case"]) {
    let pool = byCategory(products, category);

    if (category === "PSU") {
      const selectedGpu = items.find((item) => item.category === "GPU");
      const gpu = products.find((product) => product.id === selectedGpu?.product_id);
      const recommendedPsu = gpu ? getNumberSpec(gpu, "recommended_psu") : 550;
      pool = pool.filter((product) => getNumberSpec(product, "wattage") >= recommendedPsu);
    }

    const picked = chooseWithinBudget(pool, input.budget * usageAllocations[category], input.usage_type);
    if (picked) {
      const reasons: Record<string, string> = {
        GPU:
          input.usage_type === "ai_work"
            ? `VRAM ${getNumberSpec(picked, "vram_gb")}GB เหมาะกับงาน AI และงานที่ใช้ GPU ช่วยประมวลผล`
            : "ให้ความสำคัญกับพลังกราฟิกสำหรับเล่นเกมและงานภาพ",
        SSD: `SSD NVMe ${getNumberSpec(picked, "capacity_gb")}GB เพียงพอสำหรับระบบ โปรแกรม และโปรเจกต์`,
        PSU: `พาวเวอร์ซัพพลาย ${getNumberSpec(picked, "wattage")}W มีเผื่อกำลังสำหรับการ์ดจอที่เลือก`,
        Case: "เคสเน้น airflow ประกอบง่ายและเหมาะกับการใช้งานจริง",
      };

      items.push({
        category,
        product_id: picked.id,
        name: picked.name,
        brand: picked.brand,
        price: price(picked),
        stock: picked.stock,
        image_url: picked.image_url,
        reason: reasons[category],
      });
    }
  }

  const fittedItems = fitBudget(items, input.budget, products);
  const totalPrice = fittedItems.reduce((sum, item) => sum + item.price, 0);

  return {
    budget: input.budget,
    total_price: totalPrice,
    items: fittedItems.sort(
      (a, b) => requiredCategories.indexOf(a.category) - requiredCategories.indexOf(b.category),
    ),
    reason_summary:
      totalPrice <= input.budget
        ? `สเปคนี้เหมาะกับการใช้งานที่เลือกและยังอยู่ในงบประมาณ ${input.note}`
        : `สเปคนี้เป็นชุดที่เข้ากันได้ใกล้เคียงงบที่สุด อาจเพิ่มงบอีกเล็กน้อยเพื่อเลือกชิ้นส่วนที่ลงตัวขึ้น ${input.note}`,
  };
}
