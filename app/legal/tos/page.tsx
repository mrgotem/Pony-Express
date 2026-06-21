import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { env } from "@/lib/env";

export const metadata = { title: "Terms of Service · Pony Express" };

export default function TermsPage() {
  return (
    <>
      <SiteHeader />
      <main className="container py-10 max-w-3xl prose-stone">
        <h1 className="text-3xl font-serif font-bold">Terms of Service</h1>
        <p className="text-sm text-muted-foreground">Last updated: {new Date().getFullYear()}</p>

        <p className="mt-4">
          Pony Express Logistics, LLC ("<strong>Pony Express</strong>", "we", "us") operates a
          same-day cattle feed delivery service in {env.app.county}. By placing an order you
          agree to these terms. If you don't agree, don't place an order.
        </p>

        <h2 className="font-serif text-xl mt-8">1. What we do</h2>
        <p>
          We pick up feed, hay, and ranch supplies from independent feed stores you select and
          deliver them to the address you provide. We are a delivery service. The feed store is
          the seller of the goods.
        </p>

        <h2 className="font-serif text-xl mt-6">2. Drivers are independent contractors</h2>
        <p>
          Drivers operate their own vehicles under their own insurance as 1099 contractors. They
          are not Pony Express employees. We require proof of valid auto insurance before any
          driver is dispatched.
        </p>

        <h2 className="font-serif text-xl mt-6">3. Ranch property waiver</h2>
        <p>
          Delivery often requires entry onto private ranch property — gates, county roads,
          driveways, pastures, barns. By placing an order you grant the driver permission to
          enter your property to complete the delivery. <strong>You assume all risk</strong>{" "}
          for any damage to property caused by ordinary delivery conditions including but not
          limited to: ruts in soft ground, gate damage from livestock movement, encounters with
          dogs or livestock, washed-out roads, and delivery to locations the driver could not
          reasonably foresee as hazardous.
        </p>
        <p>
          Pony Express's total liability for any property damage is capped at the order total.
          Claims must be filed within 7 days with photo evidence.
        </p>

        <h2 className="font-serif text-xl mt-6">4. Loading & unloading</h2>
        <p>
          Drivers are not required to perform forklift, tractor, or skid-steer operations on
          your property unless you indicated equipment is on site at checkout. For loads above
          1,500 lb, the customer is responsible for unloading equipment unless arranged
          otherwise.
        </p>

        <h2 className="font-serif text-xl mt-6">5. Refused & damaged orders</h2>
        <p>
          If feed arrives wet, torn, or contaminated, refuse the delivery and notify us within
          24 hours. We will issue a full refund or replacement. If feed is refused for other
          reasons after pickup, the buyer is responsible for the delivery fee and a 15%
          restocking charge.
        </p>

        <h2 className="font-serif text-xl mt-6">6. Delivery windows</h2>
        <p>
          Delivery windows are estimates. Severe weather, road closures, equipment failures,
          and acts of God can delay deliveries. We will notify you by SMS if we expect to miss
          a window. Time-critical orders (e.g., medicated feed required by a vet) must be
          flagged as such at order time and may not be eligible for the standard service.
        </p>

        <h2 className="font-serif text-xl mt-6">7. Payment & tips</h2>
        <p>
          Payment is charged through Stripe at checkout. Tips are 100% pass-through to the
          driver and are paid out weekly. Pony Express does not retain any portion of a tip.
        </p>

        <h2 className="font-serif text-xl mt-6">8. SMS & communications</h2>
        <p>
          By placing an order you consent to SMS and email notifications about that order. Reply
          STOP to any text to opt out of SMS (you'll still receive critical delivery messages
          required to complete an order in progress).
        </p>

        <h2 className="font-serif text-xl mt-6">9. Limitation of liability</h2>
        <p>
          To the maximum extent permitted by law, Pony Express's aggregate liability arising out
          of or relating to these terms or any order is limited to the total amount paid for
          the order in question. Pony Express is not liable for consequential or incidental
          damages, including but not limited to lost livestock, lost weight gain, or lost
          production.
        </p>

        <h2 className="font-serif text-xl mt-6">10. Governing law</h2>
        <p>
          These terms are governed by the laws of the State of Texas. Disputes shall be resolved
          in the state or federal courts of Wise County, Texas.
        </p>

        <h2 className="font-serif text-xl mt-6">11. Contact</h2>
        <p>
          Questions? Text or call the Pony Express dispatch line, or email
          orders@poniexpress.co.
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
