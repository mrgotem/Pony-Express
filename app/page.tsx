import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ZipGate } from "@/components/zip-gate";
import { env } from "@/lib/env";
import { Truck, Clock, Wheat, ShieldCheck } from "lucide-react";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        {/* Hero */}
        <section className="hero-grain border-b">
          <div className="container py-16 md:py-24 grid md:grid-cols-2 gap-10 items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-primary">
                Serving {env.app.county}
              </p>
              <h1 className="mt-3 text-4xl md:text-6xl font-serif font-bold tracking-tight text-balance">
                Cattle feed.
                <br />
                Delivered today.
              </h1>
              <p className="mt-4 text-lg text-muted-foreground max-w-prose">
                Order bagged feed, range cubes, hay or supplements from your
                local feed store. We send a truck. You stay on the ranch.
              </p>
              <div className="mt-8">
                <ZipGate
                  serviceZips={env.app.serviceZips}
                  county={env.app.county}
                />
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                Free delivery on your first order. No app to download.
              </p>
            </div>
            <div className="relative">
              <div className="aspect-[4/5] rounded-2xl border-4 border-primary/20 bg-card overflow-hidden shadow-2xl">
                <div className="h-full w-full grid place-items-center bg-gradient-to-br from-amber-100 via-orange-50 to-stone-100">
                  <div className="text-center p-8">
                    <Truck className="mx-auto h-24 w-24 text-primary" strokeWidth={1.5} />
                    <p className="mt-4 font-serif text-2xl">From the store</p>
                    <p className="font-serif text-2xl">to your ranch.</p>
                    <p className="mt-3 text-sm text-muted-foreground">
                      No more loading 20 sacks at the loading dock.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="container py-16">
          <h2 className="text-3xl font-serif font-bold text-center">
            How it works
          </h2>
          <div className="mt-10 grid md:grid-cols-3 gap-6">
            <Step
              n={1}
              icon={<Wheat className="h-6 w-6" />}
              title="Order from a real feed store"
              body="Browse stocked SKUs at your local feed store. Same brands, same bags, same prices you'd find at the counter."
            />
            <Step
              n={2}
              icon={<Truck className="h-6 w-6" />}
              title="We send the right truck"
              body="Pickup, flatbed, gooseneck, or dump — we match the load to the truck. No more borrowing your neighbor's trailer."
            />
            <Step
              n={3}
              icon={<Clock className="h-6 w-6" />}
              title="Same-day or scheduled"
              body="Pick a delivery window. Get a photo when it lands. Tip the driver right from the receipt."
            />
          </div>
        </section>

        {/* Trust strip */}
        <section className="bg-secondary/50 border-y">
          <div className="container py-10 grid sm:grid-cols-3 gap-6 text-sm">
            <Trust
              icon={<ShieldCheck className="h-5 w-5 text-primary" />}
              title="Insured drivers"
              body="Every driver carries owner-operator liability."
            />
            <Trust
              icon={<Truck className="h-5 w-5 text-primary" />}
              title="Heavy loads, no problem"
              body="From a single 50-lb sack to a full pallet of range cubes."
            />
            <Trust
              icon={<Wheat className="h-5 w-5 text-primary" />}
              title="Stocked locally"
              body="We pick up at your local feed store. You're supporting the same folks."
            />
          </div>
        </section>

        {/* Ranchers we serve */}
        <section className="container py-16">
          <div className="grid md:grid-cols-2 gap-10 items-center">
            <div>
              <h2 className="text-3xl font-serif font-bold">
                Built for working ranches.
              </h2>
              <p className="mt-3 text-muted-foreground">
                We're not "Uber for groceries." Pony Express is purpose-built
                for hauling heavy feed to rural addresses. Drivers know the
                county roads. Trucks fit the load. And we leave the gate the
                way we found it.
              </p>
              <ul className="mt-6 space-y-3 text-sm">
                <Bullet>Cow-calf operations</Bullet>
                <Bullet>Dairies and feedlots</Bullet>
                <Bullet>Horse barns, FFA &amp; 4-H families</Bullet>
                <Bullet>Goat, sheep, exotic operations</Bullet>
                <Bullet>Hobby farms with no flatbed</Bullet>
              </ul>
            </div>
            <div className="rounded-xl border bg-card p-6 shadow-sm">
              <p className="font-serif text-xl">
                "We were driving 40 miles round-trip every Saturday for sweet
                feed. Now Pony Express shows up Thursday afternoon. My truck
                stays clean, my back stays whole."
              </p>
              <p className="mt-3 text-sm text-muted-foreground">
                — A rancher in {env.app.county}, probably.
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

function Step({
  n,
  icon,
  title,
  body,
}: {
  n: number;
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div className="rounded-xl border bg-card p-6 shadow-sm">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-primary text-primary-foreground">
          {icon}
        </span>
        <span className="text-xs uppercase tracking-widest text-muted-foreground">
          Step {n}
        </span>
      </div>
      <h3 className="mt-4 font-serif text-xl">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{body}</p>
    </div>
  );
}

function Trust({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div className="flex gap-3">
      <div className="mt-1">{icon}</div>
      <div>
        <p className="font-semibold">{title}</p>
        <p className="text-muted-foreground">{body}</p>
      </div>
    </div>
  );
}

function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <span
        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
        aria-hidden
      />
      <span>{children}</span>
    </li>
  );
}
