# Haramaya Lounges

**Find your lounge. See the menu. Follow the map.**

Haramaya Lounges is a web app for students inside Haramaya University. A student
chooses a lounge, sees its menu, prices and availability, and follows a map
inside the app to find where the lounge is located.

## Basic version (current)

- **Lounge list** — all lounges inside the university, with photo, area,
  opening hours, walk time from the Main Gate and price level
- **Search & filters** — search by lounge or food; filter by Open now,
  Seats free, Quiet study, Food, Coffee, Low price and Saved (★)
- **Availability** — open/closed now (from opening hours), seats free /
  busy / full with a seats bar
- **Lounge details** — description, location inside the university,
  opening hours, seats, and the full **menu with prices in ETB**,
  including items that are **sold out**
- **Campus map inside the app** — free OpenStreetMap/Leaflet map ($0, no
  billing) with a pin for every lounge; tap a pin, then **Show route** to
  see a route line and simple walking directions
- **Use my location** — route can start from the student's own location
  instead of the Main Gate
- **Saved lounges** — tap ★ to save a lounge on the device

> ⚠️ The basic version uses **sample data**: lounge names, menus, prices,
> seats and map pins are examples, clearly labelled in the app. Real lounge
> names, menus, prices and locations will replace them.

## Run it

No build step. Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Files

| File | What it does |
| --- | --- |
| `index.html` | Page structure: lounge list, detail view, map view |
| `styles.css` | Design (warm cream, espresso, terracotta) |
| `data.js` | Lounge data — edit this file to add real lounges, menus and prices |
| `app.js` | Search, filters, details, map, routes, saved lounges |
| `images/` | Lounge photos (sample photos for the basic version) |
| `vendor/` | Leaflet map library (free, open source) |

## Adding a real lounge

Add one object to `LOUNGES` in `data.js`: name, description, area,
location detail, opening hours, seats, price level, tags, photo,
latitude/longitude, walking directions, and menu items with prices and
availability. The list, filters, detail page and map pin update
automatically.

## Coming next (ideas, added on the way)

- Real lounge data from the university
- Live seat/menu updates by lounge owners (admin)
- Ratings and student reviews
- Order ahead / reserve a table
- Walking paths on real campus roads
- Accounts, notifications, and an installable app (PWA)

## Budget

$0 — free OpenStreetMap/Leaflet map, no paid services, no deploy yet.
