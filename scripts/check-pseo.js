#!/usr/bin/env node
// Quality gates for programmatic guide pages. Fails the build (exit 1) when a
// guide looks thin, templated, duplicated or broken. Run: npm run check
const fs = require("fs");
const path = require("path");

const combos = JSON.parse(fs.readFileSync(path.join(__dirname, "../src/_data/combos.json"), "utf8"));
const site = JSON.parse(fs.readFileSync(path.join(__dirname, "../src/_data/site.json"), "utf8"));

const words = (s) => (s.toLowerCase().match(/[a-z0-9']+/g) || []);
const shingles = (s, n = 3) => {
  const w = words(s), out = new Set();
  for (let i = 0; i + n <= w.length; i++) out.add(w.slice(i, i + n).join(" "));
  return out;
};
const jaccard = (a, b) => {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  return inter / (a.size + b.size - inter);
};
const bodyText = (c) =>
  [c.intro, ...c.tips, ...c.products.map((p) => p.why), ...c.faq.map((f) => f.a)].join(" ");

const MIN = { intro: 55, tip: 14, productWhy: 16, faqAnswer: 14 };
const MAX_SIMILARITY = 0.35;
const PLACEHOLDER = /\[[^\]]*\]|TODO|lorem|xxx|\$XX/i;
const errors = [];
const err = (c, msg) => errors.push(`${c.slug || "(no slug)"}: ${msg}`);

const seen = { slug: new Map(), title: new Map(), description: new Map() };
for (const c of combos) {
  for (const f of ["slug", "room", "need", "title", "description", "intro", "tips", "products", "faq"]) {
    if (!c[f] || (Array.isArray(c[f]) && !c[f].length)) err(c, `missing field "${f}"`);
  }
  if (errors.some((e) => e.startsWith(c.slug + ":") && e.includes("missing"))) continue;

  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(c.slug)) err(c, "slug must be lowercase-hyphenated");
  for (const key of ["slug", "title", "description"]) {
    const k = c[key].toLowerCase();
    if (seen[key].has(k)) err(c, `duplicate ${key} (also used by ${seen[key].get(k)})`);
    seen[key].set(k, c.slug);
  }
  if (c.title.length > 60) err(c, `title is ${c.title.length} chars (max 60)`);
  if (c.description.length < 70 || c.description.length > 160)
    err(c, `description is ${c.description.length} chars (want 70-160)`);

  if (words(c.intro).length < MIN.intro) err(c, `intro under ${MIN.intro} words`);
  if (c.tips.length < 3) err(c, "needs at least 3 tips");
  c.tips.forEach((t, i) => words(t).length < MIN.tip && err(c, `tip ${i + 1} under ${MIN.tip} words`));
  if (c.products.length < 3) err(c, "needs at least 3 products");
  c.products.forEach((p, i) => {
    if (!p.name || !p.query) err(c, `product ${i + 1} needs name and query`);
    if (words(p.why || "").length < MIN.productWhy) err(c, `product ${i + 1} "why" under ${MIN.productWhy} words`);
  });
  if (c.faq.length < 2) err(c, "needs at least 2 FAQ entries");
  c.faq.forEach((f, i) => words(f.a || "").length < MIN.faqAnswer && err(c, `FAQ ${i + 1} answer too short`));
  if (PLACEHOLDER.test([c.title, c.description, bodyText(c), ...c.products.map((p) => p.name + " " + p.query), ...c.faq.map((f) => f.q)].join("\n")))
    err(c, "contains placeholder text");

  // Titles must not just be a find-and-replace of another page's title.
  if (!c.title.toLowerCase().includes(c.room.toLowerCase())) err(c, "title should mention the room");
}

// Pairwise similarity: catches pages that are the same text with words swapped.
for (let i = 0; i < combos.length; i++) {
  for (let j = i + 1; j < combos.length; j++) {
    const sim = jaccard(shingles(bodyText(combos[i])), shingles(bodyText(combos[j])));
    if (sim > MAX_SIMILARITY)
      errors.push(`${combos[i].slug} vs ${combos[j].slug}: body text ${(sim * 100).toFixed(0)}% similar (max ${MAX_SIMILARITY * 100}%)`);
  }
}

// Built output checks, when _site exists.
const siteDir = path.join(__dirname, "../_site");
if (fs.existsSync(siteDir)) {
  for (const c of combos) {
    const f = path.join(siteDir, "guides", c.slug, "index.html");
    if (!fs.existsSync(f)) { err(c, "page missing from build output"); continue; }
    const html = fs.readFileSync(f, "utf8");
    const links = [...html.matchAll(/href="(https:\/\/www\.amazon\.com\/[^"]+)"/g)].map((m) => m[1]);
    if (links.length < c.products.length) err(c, "fewer Amazon links than products");
    links.forEach((l) => !l.includes(`tag=${site.amazonTag}`) && err(c, `Amazon link without tag: ${l}`));
    if (!html.includes("As an Amazon Associate I earn from qualifying purchases.")) err(c, "required Amazon Associates statement missing");
    const ld = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    try { JSON.parse(ld[1]); } catch { err(c, "invalid JSON-LD"); }
  }
}

// Homepage picks: real content, tagged Amazon links, no hand-typed prices.
const picksDir = path.join(__dirname, "../src/picks");
for (const f of fs.readdirSync(picksDir).filter((n) => n.endsWith(".md"))) {
  const t = fs.readFileSync(path.join(picksDir, f), "utf8");
  if (/\[[^\]]*\]/.test(t.replace(/^---[\s\S]*?---/, (m) => m.replace(/tags:.*/, "")))) errors.push(`${f}: contains placeholder text`);
  if (!t.includes(`tag=${site.amazonTag}`)) errors.push(`${f}: link missing Amazon tag`);
  if (/^price:/m.test(t)) errors.push(`${f}: remove hand-typed price (Amazon policy)`);
}

// Site-wide: trust pages exist and carry the required statement; pick images exist.
for (const p of ["about", "disclosure", "privacy"]) {
  const f = path.join(__dirname, "../_site", p, "index.html");
  if (fs.existsSync(path.join(__dirname, "../_site")) && !fs.existsSync(f)) errors.push(`/${p}/ page missing from build output`);
}
for (const f of fs.readdirSync(picksDir).filter((n) => n.endsWith(".md"))) {
  const m = fs.readFileSync(path.join(picksDir, f), "utf8").match(/^image:\s*"([^"]+)"/m);
  if (!m || !fs.existsSync(path.join(__dirname, "../src", m[1]))) errors.push(`${f}: image file missing`);
}

if (errors.length) {
  console.error(`\nFAILED: ${errors.length} problem(s)\n` + errors.map((e) => "  - " + e).join("\n"));
  process.exit(1);
}
console.log(`OK: ${combos.length} guides passed all checks`);
