"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Cpu,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Monitor,
  ShoppingCart,
  UserPlus,
  UserRound,
  X,
} from "lucide-react";
import { Button } from "@/components/ui";
import { AuthProvider, useAuth } from "@/features/auth/auth-context";

const links = [
  { href: "/products", label: "สินค้า", icon: Monitor },
  { href: "/pc-builder", label: "จัดสเปค", icon: Cpu },
  { href: "/cart", label: "ตะกร้า", icon: ShoppingCart },
  { href: "/my-orders", label: "คำสั่งซื้อ", icon: UserRound },
];

function Navigation() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  function closeMenu() {
    setOpen(false);
  }

  function navLinkClass(href: string, mobile = false) {
    const active = pathname === href || pathname.startsWith(`${href}/`);
    const base = mobile
      ? "flex h-12 items-center gap-3 rounded-md px-3 text-base font-medium transition"
      : "inline-flex h-9 items-center gap-2 rounded-md px-3 text-sm transition";
    return `${base} ${active ? "bg-slate-950 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"}`;
  }

  return (
    <header className="sticky top-0 z-30 border-b border-black/5 bg-white/75 text-slate-950 shadow-sm shadow-black/[0.03] backdrop-blur-2xl">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" onClick={closeMenu} className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#007aff] text-white shadow-sm shadow-sky-500/25">
            <Cpu size={19} />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold leading-4">PC Builder</span>
            <span className="block truncate text-xs text-slate-500">ร้านอุปกรณ์คอม</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className={navLinkClass(item.href)}>
                <Icon size={16} />
                {item.label}
              </Link>
            );
          })}
          {user?.role === "admin" ? (
            <Link
              href="/admin"
              className="inline-flex h-9 items-center gap-2 rounded-md px-3 text-sm text-emerald-700 transition hover:bg-emerald-50"
            >
              <LayoutDashboard size={16} />
              แอดมิน
            </Link>
          ) : null}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {user ? (
            <>
              <span className="text-sm text-slate-500">{user.name}</span>
              <Button variant="ghost" onClick={logout} className="px-3" title="ออกจากระบบ">
                <LogOut size={16} />
              </Button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm text-slate-600 hover:text-slate-950">
                เข้าสู่ระบบ
              </Link>
              <Link href="/register">
                <Button className="h-9">สมัครสมาชิก</Button>
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white/80 text-slate-950 shadow-sm transition hover:bg-white lg:hidden"
          aria-label={open ? "ปิดเมนู" : "เปิดเมนู"}
          aria-expanded={open}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open ? (
        <div className="border-t border-slate-200 bg-white/95 px-4 py-4 shadow-2xl shadow-slate-300/40 backdrop-blur-2xl lg:hidden">
          <nav className="mx-auto grid max-w-7xl gap-2">
            {links.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href} onClick={closeMenu} className={navLinkClass(item.href, true)}>
                  <Icon size={18} />
                  {item.label}
                </Link>
              );
            })}
            {user?.role === "admin" ? (
              <Link
                href="/admin"
                onClick={closeMenu}
                className="flex h-12 items-center gap-3 rounded-md px-3 text-base font-medium text-emerald-700 transition hover:bg-emerald-50"
              >
                <LayoutDashboard size={18} />
                แอดมิน
              </Link>
            ) : null}
          </nav>

          <div className="mx-auto mt-4 grid max-w-7xl gap-2 border-t border-slate-200 pt-4">
            {user ? (
              <>
                <p className="px-3 text-sm text-slate-500">{user.name}</p>
                <Button
                  variant="secondary"
                  onClick={() => {
                    logout();
                    closeMenu();
                  }}
                  className="justify-start"
                >
                  <LogOut size={16} />
                  ออกจากระบบ
                </Button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link href="/login" onClick={closeMenu}>
                  <Button variant="secondary" className="w-full">
                    <LogIn size={16} />
                    เข้าสู่ระบบ
                  </Button>
                </Link>
                <Link href="/register" onClick={closeMenu}>
                  <Button className="w-full">
                    <UserPlus size={16} />
                    สมัคร
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}

export function AppShell({ children }: Readonly<{ children: React.ReactNode }>) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  return (
    <AuthProvider>
      {isAdmin ? null : <Navigation />}
      {children}
    </AuthProvider>
  );
}
