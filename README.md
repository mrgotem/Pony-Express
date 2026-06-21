# Pony Express

Same-day cattle feed delivery. Mobile-web ordering for ranchers, a private
dispatch dashboard for the operator, and SMS-driven driver workflow — no native
apps required.

> **Status:** MVP. Built to launch in one Texas county.

## What's in the box

| Surface              | Path                                | Audience |
| -------------------- | ----------------------------------- | -------- |
| Landing + ZIP gate   | `/`                                 | Public   |
| Feed store catalog   | `/stores`, `/stores/[id]`           | Customer |
| Cart, checkout       | `/cart`, `/checkout`                | Customer |
| Order tracking + tip | `/orders/[id]`                      | Customer |
| Order history        | `/orders`                           | Customer |
| Sign-in (OTP/email)  | `/login`                            | Customer |
| Dispatch dashboard   | `/admin/dispatch`                   | Admin    |
| Driver / store mgmt  | `/admin/drivers`, `/admin/stores`   | Admin    |
| Driver job (tokenized) | `/d/[token]`                      | Driver   |
| Counter card print   | `/print/counter-card`               | Operator |
| Terms / ranch waiver | `/legal/tos`                        | Public   |

API: `/api/quote`, `/api/orders`, `/api/orders/[id]/tip`, `/api/admin/*`,
`/api/d/[token]/*`, `/api/stripe/webhook`, `/api/twilio/inbound`.

## Stack

- **Next.js 15** (App Router, React 19) on Vercel
- **Supabase** Postgres + Auth (phone OTP + email magic link) + Storage (POD photos)
- **Stripe Checkout** for payments
- **Twilio** SMS for driver offers, customer updates, two-way replies
- **Mapbox** for geocoding and driving distance
- **Resend** for transactional email receipts
- **Tailwind + shadcn-style components**

## Quick start

```bash
# 1. Install
npm install

# 2. Env vars (copy and fill in)
cp .env.example .env.local

# 3. Database
# Run the SQL migrations in supabase/migrations against your Supabase project.
# Easiest: paste them into the Supabase SQL editor in order:
#   0001_init.sql, 0002_rls.sql, 0003_storage.sql

# 4. Seed real-ish data
npm run seed

# 5. Run it
npm run dev
```

Then open <http://localhost:3000>.

## Required env vars

See `.env.example`. To start placing orders end-to-end you need at minimum:

- `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY` + `SUPABASE_SERVICE_ROLE_KEY`
- `ADMIN_EMAIL_ALLOWLIST` — comma-separated emails that unlock `/admin/*`
- `NEXT_PUBLIC_SERVICE_COUNTY` — display name (e.g. `Wise County, TX`)
- `NEXT_PUBLIC_SERVICE_ZIPS` — comma-separated zip codes you'll deliver to

Stripe, Twilio, Mapbox, and Resend are optional in development — the code falls
back to deterministic stubs and console logs so you can ship the rails before
paying for SaaS.

## Wiring the integrations

### Stripe
- Set `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET`.
- Webhook endpoint: `https://your-domain/api/stripe/webhook`.
- Listen for `checkout.session.completed`.

### Twilio
- Buy a long-code number in the right area code for the county.
- Set `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER`.
- Configure Messaging Webhook → `https://your-domain/api/twilio/inbound` (POST).

### Mapbox
- Free tier covers MVP comfortably.
- Public token in `NEXT_PUBLIC_MAPBOX_TOKEN`, server token (geocode + directions)
  in `MAPBOX_SECRET_TOKEN`.

### Supabase
- Run all three migrations.
- Auth → enable phone OTP (you'll need a Twilio messaging service tied to it).
- Storage → buckets `product-images` and `pod` are created by migration 0003.

## The data model

```mermaid
erDiagram
    customers ||--o{ orders : places
    stores ||--o{ products : stocks
    stores ||--o{ orders : supplies
    orders ||--o{ order_items : contains
    orders ||--o{ assignments : has
    orders ||--o{ delivery_events : logs
    drivers ||--o{ assignments : claims
    products ||--o{ order_items : snapshot

    orders {
      uuid id
      uuid customer_id
      uuid store_id
      order_status status
      text delivery_address
      double distance_miles
      timestamptz window_start
      integer weight_lbs
      truck_type truck_size
      integer total_cents
    }
```

## Order state machine

```
placed → assigned → picked_up → delivered
   \         \           \
    \--- cancelled ------\---- refused
```

Each transition writes a row to `delivery_events`. Assignments have their own
lifecycle: `offered → accepted → picked_up → delivered`, with `declined` and
`expired` exits.

## Roadmap

Documented in [`docs/launch-playbook.md`](docs/launch-playbook.md). High-leverage v2
items: standing orders / subscriptions (schema already supports it), Stripe
Connect driver payouts, store inventory portal, multi-county routing.

## Project layout

```
app/
  (customer pages)   page.tsx, stores/, cart/, checkout/, orders/
  login/, logout/    auth flows
  admin/             dispatch, drivers, stores, orders/[id]
  d/[token]/         tokenized driver job page
  api/               quote, orders, stripe webhook, twilio inbound, admin, d
  print/counter-card  printable QR card
  legal/tos          ranch waiver TOS
components/          ui/, site-header, site-footer, cart-bar, zip-gate
lib/                 env, db (client/browser), stripe, twilio, mapbox, resend,
                     sms-templates, emails, pricing, cart, utils, auth,
                     assignments
supabase/migrations  0001_init.sql, 0002_rls.sql, 0003_storage.sql
scripts/             seed.ts
docs/                driver-agreement.md, launch-playbook.md, launch-post.md
```

## License

Private / proprietary while we figure out if this thing has legs.
