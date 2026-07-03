import type { ButtonHTMLAttributes, InputHTMLAttributes, SelectHTMLAttributes } from "react";
import { orderStatus } from "@/lib/format";

export function Button({
  className = "",
  variant = "primary",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
}) {
  const variants = {
    primary: "bg-[#007aff] text-white shadow-sm shadow-sky-500/20 hover:bg-[#0a84ff]",
    secondary: "border border-slate-200 bg-white/80 text-slate-900 shadow-sm hover:bg-white",
    ghost: "text-slate-600 hover:bg-slate-100 hover:text-slate-950",
    danger: "bg-[#ff3b30] text-white shadow-sm shadow-rose-500/20 hover:bg-rose-500",
  };

  return (
    <button
      className={`inline-flex h-10 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}

export function Input({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`h-11 rounded-xl border border-slate-200 bg-white/85 px-3 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-[#007aff] focus:ring-4 focus:ring-sky-500/10 ${className}`}
      {...props}
    />
  );
}

export function Select({ className = "", ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={`h-11 rounded-xl border border-slate-200 bg-white/85 px-3 text-sm text-slate-950 outline-none transition focus:border-[#007aff] focus:ring-4 focus:ring-sky-500/10 ${className}`}
      {...props}
    />
  );
}

export function Panel({
  className = "",
  children,
}: Readonly<{ className?: string; children: React.ReactNode }>) {
  return (
    <section className={`ios-card rounded-3xl ${className}`}>
      {children}
    </section>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const tone = status.includes("cancel")
    ? "border-rose-200 bg-rose-50 text-rose-700"
    : status.includes("completed")
      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
      : status.includes("shipping")
        ? "border-sky-200 bg-sky-50 text-sky-700"
        : "border-amber-200 bg-amber-50 text-amber-700";

  return (
    <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${tone}`}>
      {orderStatus(status)}
    </span>
  );
}
