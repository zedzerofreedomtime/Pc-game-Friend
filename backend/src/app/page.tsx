export default function Home() {
  const endpoints = [
    "GET /api/products",
    "POST /api/auth/login",
    "POST /api/orders",
    "GET /api/admin/dashboard",
    "POST /api/pc-builder/recommend",
  ];

  return (
    <main className="min-h-screen bg-[#0a0d12] px-6 py-12 text-slate-100">
      <section className="mx-auto flex max-w-4xl flex-col gap-8">
        <div className="flex flex-col gap-3 border-b border-white/10 pb-8">
          <p className="font-mono text-sm text-sky-300">localhost:4100</p>
          <h1 className="text-4xl font-semibold tracking-normal">
            PC Builder E-Commerce API
          </h1>
          <p className="max-w-2xl text-base leading-7 text-slate-400">
            Next.js route handlers for auth, catalog, cart, checkout, admin
            operations, PostgreSQL persistence, Redis cache, and rule-based PC
            build recommendations.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {endpoints.map((endpoint) => (
            <code
              key={endpoint}
              className="rounded border border-white/10 bg-white/[0.04] px-4 py-3 font-mono text-sm text-slate-200"
            >
              {endpoint}
            </code>
          ))}
        </div>
      </section>
    </main>
  );
}
