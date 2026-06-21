import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CartView } from "./cart-view";

export const metadata = { title: "Your cart · Pony Express" };

export default function CartPage() {
  return (
    <>
      <SiteHeader />
      <main className="container py-8">
        <h1 className="text-3xl font-serif font-bold">Your cart</h1>
        <CartView />
      </main>
      <SiteFooter />
    </>
  );
}
