import QRCode from "qrcode";
import { env } from "@/lib/env";
import { Truck, Wheat, Phone } from "lucide-react";

export const metadata = {
  title: "Pony Express counter card",
  robots: { index: false, follow: false },
};

export default async function CounterCard({
  searchParams,
}: {
  searchParams: Promise<{ store?: string; ref?: string }>;
}) {
  const sp = await searchParams;
  const url = `${env.app.url}${sp.ref ? `?r=${sp.ref}` : ""}`;
  const qrSvg = await QRCode.toString(url, {
    type: "svg",
    margin: 1,
    width: 200,
  });

  return (
    <main className="p-0 m-0 bg-white text-stone-900 print:bg-white">
      <style>{`
        @page { size: letter; margin: 0.4in; }
        @media print {
          .no-print { display: none !important; }
          .pe-card { page-break-after: always; }
        }
      `}</style>

      <div className="no-print mx-auto max-w-3xl p-6 text-sm text-stone-600 print:hidden">
        Press <kbd className="px-2 py-0.5 border rounded">Ctrl/Cmd + P</kbd> to print this counter card on letter paper.
        Two cards per page. Tape one beside every register.
      </div>

      {[1, 2].map((i) => (
        <section
          key={i}
          className="pe-card mx-auto max-w-3xl border-4 border-stone-900 rounded-2xl p-8 my-6 break-inside-avoid"
          style={{ pageBreakInside: "avoid" }}
        >
          <header className="flex items-center gap-3 border-b-2 border-stone-900 pb-4">
            <span className="grid h-12 w-12 place-items-center rounded-lg bg-stone-900 text-white">
              <Truck className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-3xl font-serif font-extrabold tracking-tight">
                PONY EXPRESS
              </h1>
              <p className="text-xs uppercase tracking-widest text-stone-700">
                Same-day cattle feed delivery
              </p>
            </div>
          </header>

          <div className="mt-6 grid grid-cols-[1fr_auto] gap-6 items-center">
            <div>
              <p className="text-2xl font-serif font-bold leading-tight">
                Too many sacks to load by yourself?
              </p>
              <p className="mt-3 text-stone-700 text-lg leading-snug">
                We'll bring your feed to your gate, your barn, or your feeder.
                Same day. No lifting.
              </p>
              <ul className="mt-4 space-y-1 text-stone-800 text-sm">
                <li className="flex gap-2">
                  <Wheat className="h-4 w-4 mt-0.5 text-stone-900" />
                  Same brands, same prices as the counter.
                </li>
                <li className="flex gap-2">
                  <Truck className="h-4 w-4 mt-0.5 text-stone-900" />
                  Pickup, flatbed, gooseneck — right truck for your load.
                </li>
                <li className="flex gap-2">
                  <Phone className="h-4 w-4 mt-0.5 text-stone-900" />
                  Text questions. No app to download.
                </li>
              </ul>

              <div className="mt-5 inline-block rounded-lg bg-stone-900 text-white px-4 py-2 font-bold text-lg tracking-wide">
                First delivery is FREE
              </div>
              <p className="mt-2 text-xs text-stone-600">
                Use the QR. Order in 60 seconds. We'll do the rest.
              </p>
            </div>
            <div className="flex flex-col items-center">
              <div
                className="border-4 border-stone-900 rounded-lg p-2 bg-white"
                dangerouslySetInnerHTML={{ __html: qrSvg }}
              />
              <p className="mt-2 text-center font-mono text-xs">
                {url.replace(/^https?:\/\//, "")}
              </p>
            </div>
          </div>

          <footer className="mt-6 pt-4 border-t-2 border-stone-900 flex items-center justify-between text-xs text-stone-700">
            <span>Pony Express · {env.app.county}</span>
            {sp.store && <span>Ref: {sp.store}</span>}
            <span>poniexpress.co</span>
          </footer>
        </section>
      ))}
    </main>
  );
}
