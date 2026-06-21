import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { LoginForm } from "./login-form";

export const metadata = { title: "Sign in · Pony Express" };

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <>
      <SiteHeader />
      <main className="container py-16 max-w-md">
        <h1 className="text-3xl font-serif font-bold">Sign in</h1>
        <p className="mt-2 text-muted-foreground">
          We'll text you a 6-digit code. No password to remember.
        </p>
        <LoginFormGate next={searchParams} />
      </main>
      <SiteFooter />
    </>
  );
}

async function LoginFormGate({
  next,
}: {
  next: Promise<{ next?: string }>;
}) {
  const sp = await next;
  return <LoginForm redirectTo={sp.next ?? "/orders"} />;
}
