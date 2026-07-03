"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Cpu } from "lucide-react";
import { Button, Input, Panel } from "@/components/ui";
import { useAuth } from "@/features/auth/auth-context";

export function LoginForm() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("user@example.com");
  const [password, setPassword] = useState("user123456");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      await login(email, password);
      router.push("/products");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "เข้าสู่ระบบไม่สำเร็จ");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthPanel title="เข้าสู่ระบบ" subtitle="ใช้บัญชีตัวอย่างเพื่อทดลอง flow ผู้ใช้หรือแอดมินได้ทันที">
      <form onSubmit={submit} className="grid gap-4">
        <Input value={email} onChange={(event) => setEmail(event.target.value)} type="email" placeholder="อีเมล" />
        <Input value={password} onChange={(event) => setPassword(event.target.value)} type="password" placeholder="รหัสผ่าน" />
        {message ? <p className="text-sm text-rose-600">{message}</p> : null}
        <Button disabled={loading}>{loading ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}</Button>
      </form>
      <p className="mt-5 text-xs leading-6 text-slate-500">
        บัญชีแอดมิน: admin@example.com / admin123456
      </p>
    </AuthPanel>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const { register } = useAuth();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function update(key: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    if (form.password !== form.confirmPassword) {
      setMessage("รหัสผ่านและยืนยันรหัสผ่านไม่ตรงกัน");
      return;
    }

    setLoading(true);
    try {
      await register({
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
      });
      router.push("/products");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "สมัครสมาชิกไม่สำเร็จ");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthPanel title="สมัครสมาชิก" subtitle="สร้างบัญชีลูกค้าเพื่อใช้งานตะกร้าและติดตามคำสั่งซื้อ">
      <form onSubmit={submit} className="grid gap-4">
        <Input value={form.name} onChange={(event) => update("name", event.target.value)} placeholder="ชื่อ" />
        <Input value={form.email} onChange={(event) => update("email", event.target.value)} type="email" placeholder="อีเมล" />
        <Input value={form.phone} onChange={(event) => update("phone", event.target.value)} placeholder="เบอร์โทร" />
        <Input value={form.password} onChange={(event) => update("password", event.target.value)} type="password" placeholder="รหัสผ่าน" />
        <Input value={form.confirmPassword} onChange={(event) => update("confirmPassword", event.target.value)} type="password" placeholder="ยืนยันรหัสผ่าน" />
        {message ? <p className="text-sm text-rose-600">{message}</p> : null}
        <Button disabled={loading}>{loading ? "กำลังสร้างบัญชี..." : "สมัครสมาชิก"}</Button>
      </form>
    </AuthPanel>
  );
}

function AuthPanel({
  title,
  subtitle,
  children,
}: Readonly<{ title: string; subtitle: string; children: React.ReactNode }>) {
  return (
    <main className="ios-page flex min-h-[calc(100vh-65px)] items-center">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <div className="grid w-full gap-6 lg:grid-cols-[1fr_430px]">
        <section className="flex flex-col justify-center">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#007aff] text-white shadow-sm shadow-sky-500/25">
            <Cpu />
          </div>
          <h1 className="max-w-xl text-5xl font-semibold tracking-normal text-slate-950">
            ร้านอุปกรณ์คอมพร้อมระบบจัดสเปค
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
            ระบบ Full-stack สำหรับพอร์ตสมัครงาน มี Auth, PostgreSQL, Redis,
            แคตตาล็อกสินค้า ตะกร้า ชำระเงิน หลังบ้าน และระบบแนะนำสเปค
          </p>
        </section>
        <Panel className="p-6">
          <h2 className="text-2xl font-semibold text-slate-950">{title}</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </Panel>
      </div>
      </div>
    </main>
  );
}
