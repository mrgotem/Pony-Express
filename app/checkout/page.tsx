import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CheckoutForm } from "./checkout-form";

export const metadata = { title: "Checkout · Pony Express" };

export default function CheckoutPage() {
  return (
    <>
      <SiteHeader />
      <main className="container py-8 max-w-3xl">
        <h1 className="text-3xl font-serif font-bold">Delivery details</h1>
        <p className="mt-1 text-muted-foreground">
          Tell us where to drop the feed and when works for you.
        </p>
        <CheckoutForm />
      </main>
      <SiteFooter />
    </>
  );
}
