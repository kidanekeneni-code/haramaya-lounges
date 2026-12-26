# Requirements Checklist — University Lounges SRS

Traceability for the Haramaya Lounges build. Every functional requirement
FR-01 to FR-41 from SRS Chapter 5, and every non-functional requirement
NFR-01 to NFR-12 from SRS Chapter 7, with where it is implemented and
honest limits of this on-device build. Sample data is labelled sample.

## Functional requirements

| ID | Requirement (short) | Where | Status |
| --- | --- | --- | --- |
| FR-01 | Create account: name, phone/email, password | Account → Create account (`renderRegister`) | Done |
| FR-02 | Log in and log out securely | Login / Account → Log out (`renderLogin`) | Done |
| FR-03 | View and update profile | Account → Profile | Done |
| FR-04 | Reset forgotten password via verified phone/email | Forgot password flow; demo code shown in-app (no email/SMS service yet) | Done with demo limit |
| FR-05 | Lounge list: name, area, hours, rating, open/closed | Lounges home cards | Done |
| FR-06 | Search by lounge name, area, meal name | Home search | Done |
| FR-07 | Filter: open now, price level, rating, meal availability | Home filter chips | Done |
| FR-08 | Sort: rating, price level, distance | Home sort + Use my location | Done |
| FR-09 | Compare lounges: menu price, rating, offers, contract terms | Home compare checkboxes + table | Done |
| FR-10 | Detail page: description, location, hours, contact, menu, offers, contract, rating | Lounge detail page | Done |
| FR-11 | Menu: name, description, category, price ETB | Detail → Menu & prices | Done |
| FR-12 | Availability: available / sold out | Menu item tags | Done |
| FR-13 | Menu price/availability last-updated date and time | Detail menu footer + meal search | Done |
| FR-14 | Search meals across lounges | Home meal results table | Done |
| FR-15 | Offers section, all lounges | Offers section | Done |
| FR-16 | Offer: lounge name, text, start and end date | Offer cards | Done |
| FR-17 | Filter offers by type | Offers type chips | Done |
| FR-18 | Hide expired offers automatically | `currentOffers()` date check; expired sample offer never shows | Done |
| FR-19 | Contract offers: duration, discount, terms, rules | Detail + Contract offers | Done |
| FR-20 | Read and explicitly agree to terms first | Agree checkbox before opening | Done |
| FR-21 | Logged-in user opens contract with selected lounge | Open contract account flow | Done |
| FR-22 | Top-up recorded when owner/admin confirms payment at lounge | Top-up request + owner/admin confirm/record | Done |
| FR-23 | Balance only at the specific contract lounge | Pay form lounge check + rejection message | Done |
| FR-24 | Discount and rules: self-only, daily limit | Pay logic + daily counter | Done |
| FR-25 | Deduct correct amount for meal/service | Pay from balance / owner deduction | Done |
| FR-26 | Reject insufficient balance, show remaining | Pay rejection message | Done |
| FR-27 | Show balance, duration, discount, expiry | Contract card + Account summary | Done |
| FR-28 | History: date, meal, amount, discount, balance after | Contract history table | Done |
| FR-29 | Logged-in customer rates 1–5 stars | Detail rating form | Done |
| FR-30 | Short review comment with rating | Rating form comment | Done |
| FR-31 | Average rating and number of ratings | Cards, detail, compare | Done |
| FR-32 | Edit/delete own rating | Own review Edit/Delete | Done |
| FR-33 | Lounge pins on a map | Map section (Leaflet/OpenStreetMap) | Done |
| FR-34 | Directions from current location when allowed | Use my location + route line | Done |
| FR-35 | Written directions and area when not allowed | Route box written directions | Done |
| FR-36 | Owner updates only own lounge/menu/prices/availability | Account → Lounge owner tools, permission checks | Done |
| FR-37 | Owner posts/edits/ends offers and contract offers | Owner tools offer/contract editors | Done |
| FR-38 | Owner views own contracts and transactions | Owner tools contract/transaction tables | Done |
| FR-39 | Admin approves/edits/suspends/removes lounges and users | Account → Admin manage lounges/users | Done |
| FR-40 | Admin system reports | Account → Admin reports | Done |
| FR-41 | Installable downloadable web app (PWA) | manifest + icons + service worker + Install button | Done |

## Non-functional requirements

| ID | Requirement (short) | How / honest limit |
| --- | --- | --- |
| NFR-01 | Lounge list loads in 3 s on 3G/4G (95%) | Light static pages, local images/vendor; not measured on a real 3G/4G network or hosting yet |
| NFR-02 | Search/filter results within 2 s | Instant on-device filtering |
| NFR-03 | Find menu and price within 3 taps | Home card → Menu & details (1 tap) |
| NFR-04 | Usable from 360 px, no horizontal scrolling | Mobile-first CSS, checked at phone width |
| NFR-05 | Passwords only as secure hashes | Salted SHA-256 (`crypto.subtle`), labelled fallback hash only if Web Crypto is unavailable; never plain text |
| NFR-06 | Only owner/admin changes a lounge's data | Permission checks reject other owners/customers |
| NFR-07 | Balance audit: who, when, amount | Every transaction stores recorder + time; shown in history |
| NFR-08 | 99% monthly availability | Needs hosting; nothing deployed yet — not claimed |
| NFR-09 | Atomic deduction, no partial deduction | Balance check first, then one mutation + history record + save |
| NFR-10 | Works on current Chrome/Edge/Firefox, Android + computer | Standard HTML/CSS/JS, no build step |
| NFR-11 | Data editable via owner/admin pages, no code change | Owner/admin editors in Account |
| NFR-12 | Price/availability shows last-updated time | Menu footer + meal search column |

## Honest limits of this build

- On-device demo database (`localStorage`): data does not sync between
  phones/people. Real multi-user use needs a backend (e.g. free Supabase)
  and deployment, with the project owner's approval. $0 spent, no deploy.
- Password-reset code is shown in-app for testing; real verification
  needs an email/SMS service.
- All lounge/menu/offer/contract/rating data is sample data, labelled
  sample, until real data is collected from lounges.
- Out of scope for version 1 (SRS §1.2): delivery tracking, online
  payment, gym/weight-loss special care, paid ads/search favour.
