import Link from "next/link";
import { env } from "@/lib/env";

export function SiteFooter() {
  return (
    <footer className="border-t bg-secondary/40 mt-16">
      <div className="container py-10 grid gap-6 sm:grid-cols-3 text-sm">
        <div>
          <p className="font-semibold text-base">Pony Express</p>
          <p className="text-muted-foreground mt-1">
            Same-day cattle feed delivery serving {env.app.county}.
          </p>
        </div>
        <div>
          <p className="font-semibold">For ranchers</p>
          <ul className="mt-2 space-y-1 text-muted-foreground">
            <li>
              <Link href="/stores" className="hover:text-foreground">
                Browse feed stores
              </Link>
            </li>
            <li>
              <Link href="/orders" className="hover:text-foreground">
                Track an order
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="font-semibold">Drive for us</p>
          <ul className="mt-2 space-y-1 text-muted-foreground">
            <li>Got a truck? Text "DRIVE" to your local Pony Express line.</li>
          </ul>
        </div>
      </div>
      <div className="border-t">
        <div className="container py-4 text-xs text-muted-foreground flex flex-col sm:flex-row gap-2 justify-between">
          <span>© {new Date().getFullYear()} Pony Express Logistics, LLC</span>
          <span>Bagged feed today. The frontier tomorrow.</span>
        </div>
      </div>
    </footer>
  );
}
