import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { Truck, LogOut } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { ok, user } = await requireAdmin();
  if (!ok) {
    redirect("/login?next=/admin/dispatch");
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b bg-card sticky top-0 z-30">
        <div className="container flex h-14 items-center justify-between">
          <Link href="/admin/dispatch" className="flex items-center gap-2 font-semibold">
            <span className="grid h-8 w-8 place-items-center rounded-md bg-primary text-primary-foreground">
              <Truck className="h-4 w-4" />
            </span>
            Pony Express · dispatch
          </Link>
          <nav className="flex items-center gap-1 text-sm">
            <Link href="/admin/dispatch" className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}>
              Dispatch
            </Link>
            <Link href="/admin/drivers" className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}>
              Drivers
            </Link>
            <Link href="/admin/stores" className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}>
              Stores
            </Link>
            <span className="hidden md:inline text-muted-foreground px-2 text-xs">
              {user.email}
            </span>
            <Link href="/logout" className={cn(buttonVariants({ variant: "ghost", size: "icon" }))} aria-label="Sign out">
              <LogOut className="h-4 w-4" />
            </Link>
          </nav>
        </div>
      </header>
      <div className="flex-1">{children}</div>
    </div>
  );
}
