import Link from "next/link";
import { Truck } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function SiteHeader({ className }: { className?: string }) {
  return (
    <header
      className={cn(
        "sticky top-0 z-30 w-full border-b bg-background/80 backdrop-blur",
        className,
      )}
    >
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <span className="grid h-9 w-9 place-items-center rounded-md bg-primary text-primary-foreground">
            <Truck className="h-5 w-5" />
          </span>
          <span className="text-lg tracking-tight">Pony Express</span>
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          <Link
            href="/stores"
            className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
          >
            Stores
          </Link>
          <Link
            href="/orders"
            className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
          >
            My orders
          </Link>
          <Link
            href="/"
            className={cn(buttonVariants({ size: "sm" }))}
          >
            Order now
          </Link>
        </nav>
      </div>
    </header>
  );
}
