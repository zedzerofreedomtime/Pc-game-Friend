"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Boxes,
  CheckCircle2,
  ClipboardList,
  Edit3,
  LayoutGrid,
  Menu,
  Package,
  PackageMinus,
  PackagePlus,
  PackageX,
  Save,
  Search,
  Truck,
  X,
} from "lucide-react";
import { ProductImage } from "@/components/product-image";
import { useAuth } from "@/features/auth/auth-context";
import { apiFetch } from "@/lib/api";
import { categoryName, dateTime, money, paymentMethod } from "@/lib/format";
import type { Category, Order, Product } from "@/lib/types";

type StockAlert = {
  id: number;
  name: string;
  stock: number;
  category_name: string;
};

type SalesRank = {
  id: number;
  name: string;
  category_name: string;
  sold_quantity: number;
  revenue: number;
};

type Dashboard = {
  totals: {
    products: number;
    users: number;
    orders: number;
    revenue: number;
  };
  recentOrders: (Order & { customer_name: string })[];
  lowStock: StockAlert[];
  outOfStock: StockAlert[];
  bestSellers: SalesRank[];
  slowSellers: SalesRank[];
};

type ProductFormState = {
  name: string;
  brand: string;
  category_id: string;
  price: string;
  stock: string;
  image_url: string;
  description: string;
  specification: string;
  is_active: boolean;
};

type AdminTab = "overview" | "products" | "orders";

const emptyForm: ProductFormState = {
  name: "",
  brand: "",
  category_id: "",
  price: "",
  stock: "0",
  image_url: "",
  description: "",
  specification: "{}",
  is_active: true,
};

const navItems = [
  { id: "overview" as const, label: "ภาพรวม", icon: LayoutGrid },
  { id: "products" as const, label: "สินค้า", icon: Boxes },
  { id: "orders" as const, label: "ออเดอร์", icon: ClipboardList },
];

function productToForm(product: Product): ProductFormState {
  return {
    name: product.name,
    brand: product.brand,
    category_id: String(product.category_id),
    price: String(product.price),
    stock: String(product.stock),
    image_url: product.image_url,
    description: product.description,
    specification: JSON.stringify(product.specification, null, 2),
    is_active: product.is_active,
  };
}

export function AdminDashboard() {
  const router = useRouter();
  const { token, user, logout } = useAuth();
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductFormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const adminMessage =
    !token || user?.role !== "admin"
      ? "ต้องเข้าสู่ระบบด้วยบัญชีแอดมิน ใช้ admin@example.com / admin123456"
      : "";

  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory = !selectedCategoryId || product.category_id === Number(selectedCategoryId);
      const matchesKeyword =
        !keyword ||
        [product.name, product.brand, product.category_name].some((value) =>
          value.toLowerCase().includes(keyword),
        );

      return matchesCategory && matchesKeyword;
    });
  }, [products, search, selectedCategoryId]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<number, number>();
    for (const product of products) {
      counts.set(product.category_id, (counts.get(product.category_id) ?? 0) + 1);
    }
    return counts;
  }, [products]);

  const stats = dashboard
    ? [
        { label: "ออเดอร์ทั้งหมด", value: dashboard.totals.orders, icon: ClipboardList },
        { label: "รอตรวจสอบ", value: dashboard.recentOrders.filter((order) => order.status === "pending_payment").length, icon: Boxes },
        { label: "ชำระแล้ว", value: dashboard.recentOrders.filter((order) => order.status === "paid").length, icon: CheckCircle2 },
        { label: "จัดส่งแล้ว", value: dashboard.recentOrders.filter((order) => order.status === "shipping" || order.status === "completed").length, icon: Truck },
        { label: "ยอดขายรวม", value: money(dashboard.totals.revenue), icon: CheckCircle2 },
      ]
    : [];

  async function loadAdminData() {
    if (!token || user?.role !== "admin") return;

    const [summary, productResult, categoryResult] = await Promise.all([
      apiFetch<Dashboard>("/api/admin/dashboard", { token }),
      apiFetch<{ items: Product[] }>("/api/admin/products?limit=60", { token }),
      apiFetch<{ items: Category[] }>("/api/categories"),
    ]);

    setDashboard(summary);
    setProducts(productResult.items);
    setCategories(categoryResult.items);
    setForm((current) => ({
      ...current,
      category_id: current.category_id || (categoryResult.items[0] ? String(categoryResult.items[0].id) : ""),
    }));
  }

  useEffect(() => {
    if (!token || user?.role !== "admin") return;
    let ignore = false;

    Promise.all([
      apiFetch<Dashboard>("/api/admin/dashboard", { token }),
      apiFetch<{ items: Product[] }>("/api/admin/products?limit=60", { token }),
      apiFetch<{ items: Category[] }>("/api/categories"),
    ])
      .then(([summary, productResult, categoryResult]) => {
        if (ignore) return;
        setDashboard(summary);
        setProducts(productResult.items);
        setCategories(categoryResult.items);
        setForm((current) => ({
          ...current,
          category_id: current.category_id || (categoryResult.items[0] ? String(categoryResult.items[0].id) : ""),
        }));
      })
      .catch((error) => {
        if (!ignore) {
          setMessage(error instanceof Error ? error.message : "ไม่สามารถโหลดข้อมูลแอดมินได้");
        }
      });

    return () => {
      ignore = true;
    };
  }, [token, user?.role]);

  function updateForm<K extends keyof ProductFormState>(key: K, value: ProductFormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function startCreate() {
    setEditingProduct(null);
    setForm({
      ...emptyForm,
      category_id: categories[0] ? String(categories[0].id) : "",
    });
    setActiveTab("products");
  }

  function startEdit(product: Product) {
    setEditingProduct(product);
    setForm(productToForm(product));
    setActiveTab("products");
  }

  async function submitProduct(event: FormEvent) {
    event.preventDefault();
    if (!token) return;

    setSaving(true);
    setMessage("");
    try {
      const specification = JSON.parse(form.specification || "{}") as Record<string, unknown>;
      const body = JSON.stringify({
        name: form.name,
        brand: form.brand,
        category_id: Number(form.category_id),
        price: Number(form.price),
        stock: Number(form.stock),
        image_url: form.image_url,
        description: form.description,
        specification,
        is_active: form.is_active,
      });

      if (editingProduct) {
        await apiFetch(`/api/admin/products/${editingProduct.id}`, { method: "PUT", token, body });
        setMessage("แก้ไขสินค้าแล้ว");
      } else {
        await apiFetch("/api/admin/products", { method: "POST", token, body });
        setMessage("เพิ่มสินค้าใหม่แล้ว");
      }

      startCreate();
      await loadAdminData();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "บันทึกสินค้าไม่สำเร็จ ตรวจ JSON specification อีกครั้ง");
    } finally {
      setSaving(false);
    }
  }

  async function saveStock(product: Product, nextStock: number) {
    if (!token) return;
    const stock = Math.max(0, nextStock);
    const body = JSON.stringify({
      name: product.name,
      brand: product.brand,
      category_id: product.category_id,
      price: product.price,
      stock,
      image_url: product.image_url,
      description: product.description,
      specification: product.specification,
      is_active: product.is_active,
    });

    await apiFetch(`/api/admin/products/${product.id}`, { method: "PUT", token, body });
    setProducts((current) => current.map((item) => (item.id === product.id ? { ...item, stock } : item)));
    loadAdminData().catch(() => undefined);
  }

  async function deactivateProduct(product: Product) {
    if (!token) return;
    await apiFetch(`/api/admin/products/${product.id}`, { method: "DELETE", token });
    setMessage("ปิดขายสินค้าแล้ว");
    await loadAdminData();
  }

  function handleLogout() {
    logout();
    router.replace("/login");
  }

  return (
    <main className="min-h-screen bg-[#f5f5f7] text-slate-950">
      <button
        type="button"
        onClick={() => setSidebarOpen(true)}
        className="fixed left-4 top-4 z-40 flex h-11 w-11 items-center justify-center rounded-2xl bg-white shadow-lg lg:hidden"
        aria-label="เปิดเมนูแอดมิน"
      >
        <Menu size={20} />
      </button>

      {sidebarOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-label="ปิดเมนูแอดมิน"
        />
      ) : null}

      <div className="mx-auto grid min-h-screen max-w-[1600px] gap-7 px-4 py-6 sm:px-6 lg:grid-cols-[324px_minmax(0,1fr)] lg:px-10 lg:py-8">
        <aside
          className={`fixed bottom-4 left-4 top-4 z-50 w-[300px] rounded-[28px] border border-slate-200 bg-white p-7 shadow-2xl shadow-slate-300/60 transition lg:sticky lg:bottom-auto lg:left-auto lg:top-8 lg:z-auto lg:h-[calc(100vh-4rem)] lg:w-auto lg:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-[115%] lg:translate-x-0"
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-950 text-white">
                <Package size={22} />
              </div>
              <div>
                <p className="text-xl font-semibold">PC Builder</p>
                <p className="text-sm text-slate-500">หลังบ้านร้านค้า</p>
              </div>
            </div>
            <button type="button" onClick={() => setSidebarOpen(false)} className="lg:hidden">
              <X size={20} />
            </button>
          </div>

          <nav className="mt-14 grid gap-4">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`flex h-12 items-center gap-4 rounded-2xl px-3 text-left text-base font-semibold transition ${
                    active ? "bg-slate-950 text-white shadow-lg shadow-slate-300" : "text-slate-500 hover:bg-slate-100 hover:text-slate-950"
                  }`}
                >
                  <Icon size={22} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="mt-auto hidden pt-10 lg:block">
            <div className="rounded-3xl bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-950">{user?.name ?? "Admin"}</p>
              <p className="mt-1 text-xs text-slate-500">ผู้ดูแลระบบ</p>
              <button type="button" onClick={handleLogout} className="mt-4 text-sm font-semibold text-slate-500 hover:text-slate-950">
                ออกจากระบบ
              </button>
            </div>
          </div>
        </aside>

        <section className="min-w-0 pt-14 lg:pt-0">
          {adminMessage || message ? (
            <div className="mb-5 rounded-3xl border border-sky-200 bg-sky-50 px-5 py-4 text-sm text-sky-800">
              {adminMessage || message}
            </div>
          ) : null}

          {activeTab === "overview" ? (
            <Overview
              dashboard={dashboard}
              stats={stats}
              onAddProduct={startCreate}
              onOpenProducts={() => setActiveTab("products")}
            />
          ) : null}

          {activeTab === "products" ? (
            <ProductsAdmin
              categories={categories}
              categoryCounts={categoryCounts}
              editingProduct={editingProduct}
              filteredProducts={filteredProducts}
              form={form}
              saving={saving}
              search={search}
              selectedCategoryId={selectedCategoryId}
              setSearch={setSearch}
              setSelectedCategoryId={setSelectedCategoryId}
              updateForm={updateForm}
              startCreate={startCreate}
              startEdit={startEdit}
              submitProduct={submitProduct}
              saveStock={saveStock}
              deactivateProduct={deactivateProduct}
            />
          ) : null}

          {activeTab === "orders" ? <OrdersAdmin dashboard={dashboard} /> : null}
        </section>
      </div>
    </main>
  );
}

function Overview({
  dashboard,
  stats,
  onAddProduct,
  onOpenProducts,
}: {
  dashboard: Dashboard | null;
  stats: { label: string; value: string | number; icon: typeof ClipboardList }[];
  onAddProduct: () => void;
  onOpenProducts: () => void;
}) {
  return (
    <div className="grid gap-7">
      <section className="rounded-[30px] border border-slate-200 bg-white p-7 shadow-xl shadow-slate-200/70">
        <p className="text-sm font-semibold text-slate-500">หลังบ้านร้านค้า</p>
        <div className="mt-2 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-4xl font-semibold tracking-normal">ภาพรวมร้านค้า</h1>
            <p className="mt-3 text-slate-500">ตรวจออเดอร์ใหม่ ยอดขาย สต็อก และสถานะจัดส่งจากหน้าเดียว</p>
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={onOpenProducts} className="rounded-2xl border border-slate-200 px-4 py-3 font-semibold text-slate-700">
              จัดการสินค้า
            </button>
            <button type="button" onClick={onAddProduct} className="rounded-2xl bg-slate-950 px-4 py-3 font-semibold text-white">
              เพิ่มสินค้า
            </button>
          </div>
        </div>
      </section>

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="rounded-[26px] border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/60">
              <div className="flex items-start justify-between gap-4">
                <p className="text-sm font-semibold text-slate-500">{stat.label}</p>
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-950">
                  <Icon size={21} />
                </span>
              </div>
              <p className="mt-7 text-4xl font-semibold tracking-normal">{stat.value}</p>
            </div>
          );
        })}
      </section>

      <section className="grid gap-7 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div>
          <SectionHeading title="ออเดอร์ล่าสุด" description="รายการล่าสุดจากลูกค้าที่ส่งผ่านถึงร้านค้า" />
          <div className="mt-5 rounded-[28px] border border-dashed border-slate-200 bg-white p-4 shadow-lg shadow-slate-200/60">
            {dashboard?.recentOrders.length ? (
              <div className="divide-y divide-slate-100">
                {dashboard.recentOrders.map((order) => (
                  <OrderRow key={order.id} order={order} />
                ))}
              </div>
            ) : (
              <div className="flex h-36 items-center justify-center text-slate-500">ยังไม่มีออเดอร์เข้ามา</div>
            )}
          </div>
        </div>

        <div className="grid gap-5">
          <StockPanel title="สินค้าเหลือน้อย" icon={AlertTriangle} tone="amber" items={dashboard?.lowStock ?? []} />
          <StockPanel title="สินค้าหมด" icon={PackageX} tone="rose" items={dashboard?.outOfStock ?? []} />
        </div>
      </section>

      <section className="grid gap-7 lg:grid-cols-2">
        <SalesPanel title="สินค้าขายดีเดือนนี้" items={dashboard?.bestSellers ?? []} />
        <SalesPanel title="สินค้าขายไม่ดีเดือนนี้" items={dashboard?.slowSellers ?? []} />
      </section>
    </div>
  );
}

function ProductsAdmin({
  categories,
  categoryCounts,
  editingProduct,
  filteredProducts,
  form,
  saving,
  search,
  selectedCategoryId,
  setSearch,
  setSelectedCategoryId,
  updateForm,
  startCreate,
  startEdit,
  submitProduct,
  saveStock,
  deactivateProduct,
}: {
  categories: Category[];
  categoryCounts: Map<number, number>;
  editingProduct: Product | null;
  filteredProducts: Product[];
  form: ProductFormState;
  saving: boolean;
  search: string;
  selectedCategoryId: string;
  setSearch: (value: string) => void;
  setSelectedCategoryId: (value: string) => void;
  updateForm: <K extends keyof ProductFormState>(key: K, value: ProductFormState[K]) => void;
  startCreate: () => void;
  startEdit: (product: Product) => void;
  submitProduct: (event: FormEvent) => void;
  saveStock: (product: Product, nextStock: number) => void;
  deactivateProduct: (product: Product) => void;
}) {
  const totalProducts = Array.from(categoryCounts.values()).reduce((sum, count) => sum + count, 0);

  return (
    <div className="grid gap-7">
      <section className="rounded-[30px] border border-slate-200 bg-white p-7 shadow-xl shadow-slate-200/70">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-500">สินค้า</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-normal">จัดการสินค้าและสต็อก</h1>
            <p className="mt-3 text-slate-500">เพิ่ม แก้ไข ปิดขาย และปรับจำนวนสต็อกสินค้า</p>
          </div>
          <button type="button" onClick={startCreate} className="rounded-2xl bg-slate-950 px-4 py-3 font-semibold text-white">
            เพิ่มสินค้าใหม่
          </button>
        </div>
      </section>

      <div className="grid gap-7 xl:grid-cols-[380px_minmax(0,1fr)]">
        <form onSubmit={submitProduct} className="h-fit rounded-[28px] border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/60">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold">{editingProduct ? "แก้ไขสินค้า" : "เพิ่มสินค้า"}</h2>
              <p className="mt-1 text-sm text-slate-500">กรอกข้อมูลสินค้าให้ครบก่อนบันทึก</p>
            </div>
            {editingProduct ? (
              <button type="button" onClick={startCreate} className="rounded-xl border border-slate-200 p-2">
                <X size={18} />
              </button>
            ) : null}
          </div>

          <div className="grid gap-3">
            <AdminInput value={form.name} onChange={(value) => updateForm("name", value)} placeholder="ชื่อสินค้า" required />
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
              <AdminInput value={form.brand} onChange={(value) => updateForm("brand", value)} placeholder="แบรนด์" required />
              <select value={form.category_id} onChange={(event) => updateForm("category_id", event.target.value)} className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none focus:border-slate-400" required>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>{categoryName(category.name)}</option>
                ))}
              </select>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <AdminInput value={form.price} onChange={(value) => updateForm("price", value)} type="number" min="1" placeholder="ราคา" required />
              <AdminInput value={form.stock} onChange={(value) => updateForm("stock", value)} type="number" min="0" placeholder="สต็อก" required />
            </div>
            <AdminInput value={form.image_url} onChange={(value) => updateForm("image_url", value)} placeholder="Image URL" required />
            <textarea value={form.description} onChange={(event) => updateForm("description", event.target.value)} placeholder="รายละเอียดสินค้า" className="min-h-24 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-slate-400" required />
            <textarea value={form.specification} onChange={(event) => updateForm("specification", event.target.value)} placeholder='{"memory":"16GB"}' className="min-h-36 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-mono text-xs outline-none focus:border-slate-400" />
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-600">
              <input type="checkbox" checked={form.is_active} onChange={(event) => updateForm("is_active", event.target.checked)} className="h-4 w-4 accent-slate-950" />
              เปิดขายสินค้า
            </label>
            <button type="submit" disabled={saving} className="mt-1 flex h-12 items-center justify-center gap-2 rounded-2xl bg-slate-950 font-semibold text-white disabled:opacity-50">
              <Save size={18} />
              {saving ? "กำลังบันทึก..." : editingProduct ? "บันทึกการแก้ไข" : "เพิ่มสินค้า"}
            </button>
          </div>
        </form>

        <section className="rounded-[28px] border border-slate-200 bg-white shadow-lg shadow-slate-200/60">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-2xl font-semibold">รายการสินค้า</h2>
              <p className="mt-1 text-sm text-slate-500">สต็อกต่ำกว่า 5 ชิ้นจะแสดงเป็นสินค้าเหลือน้อย</p>
            </div>
            <label className="relative">
              <Search className="pointer-events-none absolute left-4 top-3.5 text-slate-400" size={18} />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="ค้นหาสินค้า" className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 pl-11 pr-4 outline-none focus:border-slate-400 lg:w-80" />
            </label>
          </div>

          <div className="border-b border-slate-100 px-5 py-4">
            <div className="flex flex-wrap gap-2">
              <CategoryFilterButton
                active={!selectedCategoryId}
                count={totalProducts}
                label="ทั้งหมด"
                onClick={() => setSelectedCategoryId("")}
              />
              {categories.map((category) => (
                <CategoryFilterButton
                  key={category.id}
                  active={selectedCategoryId === String(category.id)}
                  count={categoryCounts.get(category.id) ?? 0}
                  label={categoryName(category.name)}
                  onClick={() => setSelectedCategoryId(String(category.id))}
                />
              ))}
            </div>
            <p className="mt-3 text-sm text-slate-500">
              แสดง {filteredProducts.length} รายการจากหมวดที่เลือก
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {filteredProducts.map((product) => (
              <div key={product.id} className="grid gap-4 p-5 lg:grid-cols-[72px_minmax(0,1fr)_220px] lg:items-center">
                <div className="h-[72px] w-[72px] rounded-2xl border border-slate-100 bg-white">
                  <ProductImage src={product.image_url} alt={product.name} category={product.category_name} width={120} height={120} className="h-full w-full object-contain p-2" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{categoryName(product.category_name)}</span>
                    <StockBadge stock={product.stock} />
                    {!product.is_active ? <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-500">ปิดขาย</span> : null}
                  </div>
                  <p className="mt-2 line-clamp-2 font-semibold">{product.name}</p>
                  <p className="mt-1 text-sm text-slate-500">{product.brand} · {money(product.price)}</p>
                </div>
                <div className="grid gap-2">
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => saveStock(product, product.stock - 1)} className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50">
                      <PackageMinus size={16} />
                    </button>
                    <input value={product.stock} type="number" min={0} onChange={(event) => saveStock(product, Number(event.target.value))} className="h-10 w-20 rounded-xl border border-slate-200 bg-white text-center outline-none" />
                    <button type="button" onClick={() => saveStock(product, product.stock + 1)} className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50">
                      <PackagePlus size={16} />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => startEdit(product)} className="flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 font-semibold">
                      <Edit3 size={15} />
                      แก้ไข
                    </button>
                    <button type="button" onClick={() => deactivateProduct(product)} className="flex h-10 items-center justify-center gap-2 rounded-xl bg-rose-50 font-semibold text-rose-600">
                      <X size={15} />
                      ลบ
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function CategoryFilterButton({
  active,
  count,
  label,
  onClick,
}: {
  active: boolean;
  count: number;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition ${
        active
          ? "border-slate-950 bg-slate-950 text-white shadow-lg shadow-slate-200"
          : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-white hover:text-slate-950"
      }`}
    >
      <span>{label}</span>
      <span
        className={`rounded-full px-2 py-0.5 text-xs ${
          active ? "bg-white/15 text-white" : "bg-white text-slate-500"
        }`}
      >
        {count}
      </span>
    </button>
  );
}

function OrdersAdmin({ dashboard }: { dashboard: Dashboard | null }) {
  return (
    <div className="grid gap-7">
      <section className="rounded-[30px] border border-slate-200 bg-white p-7 shadow-xl shadow-slate-200/70">
        <p className="text-sm font-semibold text-slate-500">ออเดอร์</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-normal">รายการคำสั่งซื้อ</h1>
        <p className="mt-3 text-slate-500">ดูรายการล่าสุดและสถานะคำสั่งซื้อของลูกค้า</p>
      </section>
      <section className="rounded-[28px] border border-slate-200 bg-white p-4 shadow-lg shadow-slate-200/60">
        {dashboard?.recentOrders.length ? (
          <div className="divide-y divide-slate-100">
            {dashboard.recentOrders.map((order) => <OrderRow key={order.id} order={order} />)}
          </div>
        ) : (
          <div className="flex h-48 items-center justify-center text-slate-500">ยังไม่มีออเดอร์เข้ามา</div>
        )}
      </section>
    </div>
  );
}

function SectionHeading({ title, description }: { title: string; description: string }) {
  return (
    <div>
      <h2 className="text-2xl font-semibold">{title}</h2>
      <p className="mt-2 text-slate-500">{description}</p>
    </div>
  );
}

function OrderRow({ order }: { order: Order & { customer_name: string } }) {
  return (
    <div className="grid gap-3 p-4 md:grid-cols-[minmax(0,1fr)_120px_150px_120px] md:items-center">
      <div>
        <p className="font-mono text-sm font-semibold text-slate-950">{order.order_number}</p>
        <p className="mt-1 text-sm text-slate-500">{order.customer_name} · {dateTime(order.created_at)}</p>
      </div>
      <OrderStatusBadge status={order.status} />
      <p className="text-sm text-slate-500">{paymentMethod(order.payment_method)}</p>
      <p className="font-semibold md:text-right">{money(order.total_price)}</p>
    </div>
  );
}

function OrderStatusBadge({ status }: { status: string }) {
  const labels: Record<string, string> = {
    pending_payment: "รอตรวจสอบ",
    paid: "ชำระแล้ว",
    preparing: "กำลังจัดเตรียม",
    shipping: "จัดส่งแล้ว",
    completed: "สำเร็จ",
    cancelled: "ยกเลิก",
  };

  return <span className="w-fit rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{labels[status] ?? status}</span>;
}

function StockBadge({ stock }: { stock: number }) {
  if (stock === 0) {
    return <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-600">หมด</span>;
  }

  if (stock < 5) {
    return <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">เหลือน้อย {stock}</span>;
  }

  return <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">พร้อมขาย {stock}</span>;
}

function StockPanel({
  title,
  icon: Icon,
  items,
  tone,
}: {
  title: string;
  icon: typeof AlertTriangle;
  items: StockAlert[];
  tone: "amber" | "rose";
}) {
  const iconClass = tone === "amber" ? "text-amber-600 bg-amber-50" : "text-rose-600 bg-rose-50";

  return (
    <div className="rounded-[26px] border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/60">
      <div className="flex items-center gap-3">
        <span className={`flex h-11 w-11 items-center justify-center rounded-full ${iconClass}`}>
          <Icon size={20} />
        </span>
        <h3 className="font-semibold">{title}</h3>
      </div>
      <div className="mt-4 divide-y divide-slate-100">
        {items.length ? items.map((item) => (
          <div key={item.id} className="flex items-center justify-between gap-4 py-3">
            <div className="min-w-0">
              <p className="line-clamp-2 text-sm font-semibold">{item.name}</p>
              <p className="text-xs text-slate-500">{categoryName(item.category_name)}</p>
            </div>
            <span className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold">{item.stock}</span>
          </div>
        )) : <p className="py-5 text-sm text-slate-500">ยังไม่มีรายการ</p>}
      </div>
    </div>
  );
}

function SalesPanel({ title, items }: { title: string; items: SalesRank[] }) {
  return (
    <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/60">
      <h3 className="text-xl font-semibold">{title}</h3>
      <div className="mt-4 divide-y divide-slate-100">
        {items.length ? items.map((item) => (
          <div key={item.id} className="grid gap-2 py-3 sm:grid-cols-[minmax(0,1fr)_80px_110px] sm:items-center">
            <div className="min-w-0">
              <p className="line-clamp-2 text-sm font-semibold">{item.name}</p>
              <p className="text-xs text-slate-500">{categoryName(item.category_name)}</p>
            </div>
            <p className="text-sm text-slate-500 sm:text-right">{item.sold_quantity} ชิ้น</p>
            <p className="font-semibold sm:text-right">{money(item.revenue)}</p>
          </div>
        )) : <p className="py-6 text-sm text-slate-500">ยังไม่มีข้อมูลยอดขายเดือนนี้</p>}
      </div>
    </div>
  );
}

function AdminInput({
  value,
  onChange,
  ...props
}: Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value"> & {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <input
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none focus:border-slate-400"
      {...props}
    />
  );
}
