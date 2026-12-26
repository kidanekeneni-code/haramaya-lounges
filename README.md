# Haramaya Lounges

**Find your lounge. See the menu. Follow the map.**

Haramaya Lounges is the web system from the **University Lounges Software
Requirements Specification (SRS)** — Software Engineering Group 5, Haramaya
University. Students are the main users; guests and local people use the same
features. A user can check lounge information in one place instead of walking
from lounge to lounge: menus, meal availability, current prices, offers,
contract terms, ratings and map directions.

> ⚠️ **Sample data:** lounge names, menus, prices, offers, contract terms,
> ratings, seats and map pins in this build are **sample data**, clearly
> labelled in the app. Real data collected from lounges will replace them
> before real use.

## What is built — every SRS functional requirement (FR-01 to FR-41)

Built and pushed in 4 phases, following the SRS Incremental approach:

### Phase 1 — Accounts, browsing and menus (FR-01 to FR-14)
- Create account with name, phone number or email, and password; log in and
  log out; view and update profile; forgot-password reset flow
  (demo code shown in-app in this on-device build — see honest limits)
- Lounge list with name, area, opening hours, rating and open/closed status
- Search by lounge name, area or meal name; meal search across all lounges
- Filters: open now, seats free, rating 4+, meal available, quiet study,
  food, coffee, low price, saved
- Sort by rating, price level, or distance/walk time
- Compare selected lounges side by side: menu prices, rating, offers,
  contract terms, seats and walk time
- Lounge detail page: description, location, hours, contact, menu, offers,
  contract terms and rating
- Menu with meal name, description, category, current price in ETB,
  available / sold out, and **last-updated date and time**

### Phase 2 — Offers and ratings (FR-15 to FR-18, FR-29 to FR-32)
- Offers section with current offers from all lounges: lounge name, offer
  text, start date and end date
- Filter offers by type: new meal, special offer, student discount,
  contract offer
- Expired offers are hidden automatically
- Logged-in customers rate a lounge 1–5 stars with a short review;
  average rating and number of ratings are shown; customers can edit or
  delete their own rating

### Phase 3 — Contract account and balance (FR-19 to FR-28)
- Contract offers per lounge: duration, discount, written terms and rules
  (self-only use, daily discounted-meal limit)
- The user must read and explicitly agree to the terms before a contract
  account is opened; one active contract per lounge
- Balance top-up is recorded only when the lounge owner or admin confirms
  payment made at the lounge (customer can send a top-up request)
- Each balance works **only at its specific contract lounge** — payment at
  another lounge is rejected
- Pay for a meal/service from balance with the contract discount applied;
  daily limit enforced; insufficient balance is rejected with the remaining
  balance shown; deduction is atomic (no partial deduction)
- Account shows balance left, contract duration, discount and expiry date
- Meal and transaction history: date, meal/service, amount, discount,
  balance after, and who recorded it (audit history)

### Phase 4 — Map, owner/admin tools and PWA (FR-33 to FR-41)
- Lounge pins on a free OpenStreetMap/Leaflet campus map ($0, no billing)
- Directions from the user's current location when location is allowed;
  written directions and lounge area when it is not allowed
- Lounge owner updates **only their own** lounge information, menu, prices
  and availability; posts, edits and ends offers and contract offers;
  views own contract accounts and transactions; records top-ups and
  meal deductions
- Admin approves, edits, suspends or removes lounge and user accounts,
  and views system reports (lounges, users, contracts, ratings, offers,
  balances, top-ups, meal payments)
- Installable downloadable web app (PWA) with manifest, icons and a
  service worker that caches the app shell

Out of scope for version 1, as written in the SRS: delivery tracking,
online payment to fill the balance, gym/weight-loss special care, and
paid ads / paid search favour. These are later increments.

## Design

Dark artisan style from the owner's reference picture: near-black
charcoal textured background, cream serif headings (Fraunces), warm tan
accent buttons, a big round hero photo, centred tan section headings and
dark photo cards with price first — one best-rated lounge card is
highlighted in tan. A **Bright mode** in the same layout (warm cream
background, espresso text, tan accent) is one tap away: the ☀ Bright /
☾ Dark button in the top bar. The choice is saved on the device; dark is
the first-visit default. Deep green still marks open/contract/success.
Mobile-first (usable from 360 px, no horizontal scrolling) with a bottom
bar on phones — Lounges, Offers, Map, Contract, Account — and the same
sections in the top bar on computers. Owner and admin tools live inside
Account so the main screens stay clean and not crowded. Simple basic
English is used in the app.

## Sample accounts for testing

| Role | Phone or email | Password |
| --- | --- | --- |
| Customer | `demo@sample.et` | `demo1234` |
| Lounge owner (Buna Corner) | `owner@sample.et` | `owner1234` |
| Admin | `admin@sample.et` | `admin1234` |

These are sample accounts, shown on the login screen. Passwords are saved
only as a salted SHA-256 hash, never as plain text. You can also register
a new customer account. **Reset demo data** in Account brings back the
sample data on that device.

## Run it

No build step:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Opening `index.html` directly also works for browsing; the installable
PWA and location features need the local server (or HTTPS hosting later).

## Architecture — honest limits

This is the **full SRS feature build running locally / on one device**:
a static PWA whose demo database is the browser's `localStorage`
(versioned key, seeded from `data.js`). All 41 functional requirements
work in this build on one device.

What this build is **not** yet:

- **No shared server:** accounts, contracts and balances live on one
  device/browser only. Real multi-user use needs a backend (for example a
  free Supabase project, as suggested in SRS Chapter 10) plus deployment.
  That needs the project owner's decision — nothing is deployed and no
  money is spent.
- **Password reset verification is a demo:** the reset code is shown
  in-app because there is no email/SMS service. In the real system the
  code is sent to the verified phone number or email (FR-04).
- **Availability is sample/owner-updated**, not live sensors; the
  last-updated time shows how fresh menu information is.
- **Uptime (NFR-08)** depends on future hosting; there is no hosting yet.

## Files

| File | What it does |
| --- | --- |
| `index.html` | App shell: header, five sections, bottom bar |
| `styles.css` | Design system (dark artisan charcoal/tan + bright mode) |
| `data.js` | Sample seed data: lounges, menus, offers, contract offers, ratings |
| `app.js` | All application logic, organised by SRS phase/FR groups |
| `manifest.webmanifest`, `sw.js`, `icons/` | Installable PWA (FR-41) |
| `vendor/` | Leaflet map library (free, open source) |
| `images/` | Sample lounge photos |
| `REQUIREMENTS-CHECKLIST.md` | FR-01–FR-41 and NFR-01–NFR-12 traceability + limits |
| `tests/smoke-test.js` | Automated checks: seed data, files, requirement markers |

## Adding real lounge data

Replace the sample seed in `data.js` with real lounge names, areas,
locations, hours, contacts, menus with ETB prices, offers and contract
terms collected from lounges — or use the owner tools in Account to edit
a lounge, its menu, offers and contract offers without changing code
(NFR-11). Keep the sample label until the data is real.

## Budget

$0 — free OpenStreetMap/Leaflet map, free tools, no paid services,
no deployment yet.
