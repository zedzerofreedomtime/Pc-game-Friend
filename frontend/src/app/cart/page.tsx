import { CartView } from "@/features/cart/cart-view";

export default function CartPage() {
  return (
    <main className="ios-page min-h-screen">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <CartView />
      </div>
    </main>
  );
}
