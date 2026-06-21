# Pony Express — Launch Playbook

The plan: get to 50 paid orders in 60 days in one Texas county.

## Week 0 — Pick the county and stand up the rails

- [ ] Decide on county. Candidates: **Wise**, Parker, Erath, Jack, Palo Pinto.
- [ ] Form LLC, get EIN, open business bank account, register a DBA if needed.
- [ ] Buy domain (`poniexpress.co` or similar) and point at Vercel.
- [ ] Stand up Supabase, Stripe (live mode), Twilio (with a local-area-code number).
- [ ] Get a P.O. box in the county for the business address.
- [ ] Liability insurance for the LLC: $1M general liability + non-owned/hired auto rider.

## Week 1 — Onboard the supply side

- [ ] Visit 5 feed stores. Pitch: "We send you new sales. Customer pays at our checkout. We come pick up at your dock. You don't lift a finger."
- [ ] Sign 2–3 stores informally (no integration; you'll call orders in by phone day one).
- [ ] Photograph the bagged SKUs you'll list. Enter them in the admin / seed script.
- [ ] Set per-store pickup procedure: who is the contact, where is the dock, what's the cutoff time.

## Week 2 — Onboard the driver side

- [ ] Recruit 3–5 friend drivers. Mix of pickup, flatbed, gooseneck.
- [ ] Each driver provides: copy of license, proof of insurance (additional insured: Pony Express Logistics, LLC), W-9, banking for payouts.
- [ ] Driver agreement signed (see `docs/driver-agreement.md`).
- [ ] Test job: send each driver a mock job offer. They reply YES, accept on link, mark pickup, mark delivered.

## Week 3 — Demand side cold start

- [ ] Print 500 counter cards from `/print/counter-card` and tape one next to every register at every onboarded store.
- [ ] Offer cashier $5 spiff per first-time delivery they ring up. Track via the `ref` query param on the counter card QR (`?ref=<store-slug>`).
- [ ] **Free delivery** code for first 50 orders — communicated via the counter card and FB posts.
- [ ] Post the launch announcement (`docs/launch-post.md`) in 3–5 local Facebook ranch groups, on Marketplace, on Nextdoor.
- [ ] Buy lunch for the FFA / 4-H meeting; bring counter cards and answer questions.
- [ ] Sponsor a banner at the next county livestock auction.

## Week 4–8 — Operate and iterate

- [ ] Every order: text the customer the day before to confirm window. Texts beat emails 10:1 with this audience.
- [ ] Every order: photo proof of delivery, even if the customer is home.
- [ ] Every Sunday: pay drivers via Zelle. Don't skip a week.
- [ ] Track: orders per week, repeat rate at 4 weeks, average ticket size, delivery contribution margin.
- [ ] At 25 orders: ask 10 best customers for a one-line testimonial. Put on the homepage.
- [ ] At 50 orders: turn off free-delivery promo. Real unit economics start now.

## Numbers to know cold

- Average ticket: target $200+
- Delivery contribution margin: target $25+ per delivery after driver payout
- Repeat rate at 28 days: target 30%
- Customer LTV at 12 mo: target $1,500+

## Marketing channels that work in cattle country

1. **Facebook groups** (Wise County Buy/Sell, county cattlemen's groups, FFA parents)
2. **Counter cards** at the feed store (highest intent)
3. **Cowboy church** announcements
4. **County fair / livestock auction** sponsorships
5. **Word of mouth** — every photo POD is shareable

## Channels NOT to waste money on at first

- Google Ads — your customer doesn't search "feed delivery" yet
- Instagram — your customer is on Facebook
- TikTok — your customer is on Facebook (we promise)
- Billboards — too broad
- Radio — only worth it after $50K MRR

## The first time you say "no"

Don't deliver outside the county yet. Don't deliver loose bulk feed yet. Don't
do equine medication runs. Don't deliver fence supplies. Stay narrow. The
moment you broaden, you erode unit economics and you can't tell what's working.
