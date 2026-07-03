import { Suspense } from "react";
import { ProductBrowser } from "@/features/products/product-browser";

export default function ProductsPage() {
  return (
    <main className="ios-page min-h-screen">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <Suspense fallback={<div className="h-80 animate-pulse rounded-3xl bg-white/70" />}>
          <ProductBrowser />
        </Suspense>
      </div>
    </main>
  );
}
