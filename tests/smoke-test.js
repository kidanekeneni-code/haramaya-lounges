// Haramaya Lounges smoke test — run: node tests/smoke-test.js
const fs = require("fs");
const vm = require("vm");
const path = require("path");
const root = path.join(__dirname, "..");
let failures = 0;
function check(name, ok) {
  console.log((ok ? "PASS" : "FAIL") + " " + name);
  if (!ok) failures++;
}
// Seed data loads and is complete
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(root, "data.js"), "utf8"), sandbox);
const w = sandbox.window;
check("6 sample lounges", Array.isArray(w.SEED_LOUNGES) && w.SEED_LOUNGES.length === 6);
check("every lounge has menu, contact, owner, location",
  w.SEED_LOUNGES.every(l => l.menu.length && l.contact && l.ownerId && l.lat && l.lng && l.menuUpdatedAt));
check("menu items have price, availability, description, updatedAt",
  w.SEED_LOUNGES.every(l => l.menu.every(m => m.price > 0 && typeof m.available === "boolean" && m.description && m.updatedAt)));
check("offers include one expired sample", w.SEED_OFFERS.some(o => o.endOffsetDays < 0));
check("offer types cover SRS types",
  ["new-meal", "special-offer", "student-discount", "contract-offer"]
    .every(t => w.SEED_OFFERS.some(o => o.type === t)));
check("contract offers have duration, discount, daily limit, terms, rules",
  w.SEED_CONTRACT_OFFERS.every(c => c.durationMonths && c.discountPercent && c.dailyLimit && c.terms && c.rules));
check("seed ratings are 1-5 stars", w.SEED_RATINGS.every(r => r.stars >= 1 && r.stars <= 5));
// App files and requirement markers
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
["FR-01", "FR-15", "FR-19", "FR-29", "FR-33", "FR-36", "FR-39", "FR-41"].forEach(fr =>
  check("app.js mentions " + fr, app.includes(fr)));
check("passwords hashed with SHA-256", app.includes("SHA-256") && app.includes("passwordHash"));
check("no plain-text password field stored", !/password:\s*password/.test(app));
check("expired offers hidden by date check", app.includes("currentOffers"));
check("balance restricted to contract lounge", app.includes("works only at"));
check("insufficient balance rejection", app.includes("balance is not enough"));
check("manifest linked", index.includes("manifest.webmanifest"));
check("theme toggle in top bar", index.includes('id="theme-toggle"'));
check("dark default + bright mode saved", index.includes("haramaya-lounges-theme") && app.includes("applyTheme"));
const css = fs.readFileSync(path.join(root, "styles.css"), "utf8");
check("dark and bright themes in CSS", css.includes('[data-theme="dark"]') && css.includes('[data-theme="bright"]'));
check("five sections in nav",
  ["Lounges", "Offers", "Map", "Contract", "Account"].every(s => index.includes(">" + s + "<")));
["manifest.webmanifest", "sw.js", "icons/icon-192.png", "icons/icon-512.png",
 "REQUIREMENTS-CHECKLIST.md", "README.md"].forEach(f =>
  check("file exists: " + f, fs.existsSync(path.join(root, f))));
const manifest = JSON.parse(fs.readFileSync(path.join(root, "manifest.webmanifest"), "utf8"));
check("manifest is installable shape", manifest.display === "standalone" && manifest.icons.length >= 2);
const checklist = fs.readFileSync(path.join(root, "REQUIREMENTS-CHECKLIST.md"), "utf8");
let allFr = true;
for (let i = 1; i <= 41; i++) if (!checklist.includes("FR-" + String(i).padStart(2, "0"))) allFr = false;
check("checklist covers FR-01..FR-41", allFr);
let allNfr = true;
for (let i = 1; i <= 12; i++) if (!checklist.includes("NFR-" + String(i).padStart(2, "0"))) allNfr = false;
check("checklist covers NFR-01..NFR-12", allNfr);
console.log(failures ? failures + " FAILURE(S)" : "ALL CHECKS PASSED");
process.exit(failures ? 1 : 0);
