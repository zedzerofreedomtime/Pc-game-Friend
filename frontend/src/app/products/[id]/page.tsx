import { Suspense } from "react";
import { ProductDetail } from "@/features/products/product-detail";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <Suspense fallback={<main className="mx-auto max-w-6xl px-4 py-10 sm:px-6" />}>
      <ProductDetail id={id} />
    </Suspense>
  );
}
