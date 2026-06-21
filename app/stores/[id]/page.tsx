import { notFound } from "next/navigation";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { serverClient } from "@/lib/db/client";
import { ProductGrid } from "./product-grid";
import { CartBar } from "@/components/cart-bar";
import type { Product, Store } from "@/lib/db/types";

export default async function StorePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await serverClient();
  const { data: store } = await supabase
    .from("stores")
    .select("*")
    .eq("id", id)
    .eq("active", true)
    .maybeSingle();

  if (!store) notFound();

  const { data: products } = await supabase
    .from("products")
    .select("*")
    .eq("store_id", id)
    .eq("active", true)
    .order("category")
    .order("name");

  const grouped = groupByCategory((products ?? []) as Product[]);

  return (
    <>
      <SiteHeader />
      <main className="container py-8 pb-32">
        <Link
          href="/stores"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← All feed stores
        </Link>
        <div className="mt-3 flex items-end justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold">
              {(store as Store).name}
            </h1>
            <p className="text-muted-foreground mt-1">
              {(store as Store).address}
            </p>
          </div>
          <p className="text-sm text-muted-foreground">
            {(products ?? []).length} SKUs in stock
          </p>
        </div>

        <div className="mt-8 space-y-10">
          {Object.entries(grouped).map(([cat, prods]) => (
            <section key={cat}>
              <h2 className="text-xl font-serif font-semibold mb-3">{cat}</h2>
              <ProductGrid storeId={id} products={prods} />
            </section>
          ))}
        </div>
      </main>
      <CartBar />
      <SiteFooter />
    </>
  );
}

function groupByCategory(products: Product[]) {
  const out: Record<string, Product[]> = {};
  for (const p of products) {
    const cat = p.category || "Other";
    if (!out[cat]) out[cat] = [];
    out[cat].push(p);
  }
  return out;
}
