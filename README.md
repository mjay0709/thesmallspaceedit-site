# The Small Space Edit — site

A static site built with [Eleventy](https://www.11ty.dev/). Every pick is
its own small file under `src/picks/`. Nothing is ever overwritten:

- The **homepage** shows the 3 most recent picks.
- The **`/archive/`** page lists every pick ever published, newest first.
  It grows automatically as you add files — there's nothing to move or
  copy between "current" and "old".

## Adding a pick by hand

Copy any file in `src/picks/` to a new filename (convention:
`YYYY-MM-DD-short-slug.md`), then edit the frontmatter:

```yaml
---
tags: pick
permalink: false
title: "Over-the-door shoe organizer"
price: "$14"
blurb: "Fits 24 pairs, zero screws, works on any standard door."
image: "/img/placeholder-pick.svg"
link: "#"
date: 2026-09-29
---
```

- `link` — replace with your tagged redirect link once the redirector
  is set up (main project checklist, Phase 6). Leave as `#` until then.
- `image` — replace with a real photo path (drop the file in `src/img/`)
  once you have one; leave the placeholder otherwise.
- `permalink: false` — keep this on every pick file. It means the pick
  only feeds the homepage/archive lists and doesn't also generate its
  own standalone page.

Then:
```
git add -A
git commit -m "add pick: over-the-door shoe organizer"
git push
```
Pushing to `main` triggers the GitHub Actions workflow, which builds
the site and deploys it. No manual build step, no separate "publish"
button — the push (or a merged PR, see below) *is* the publish.

## The agent-draft workflow ("click publish")

This is the pattern to wire an agent (n8n, Claude, whatever) into:

1. The agent creates a new branch, adds one new file under
   `src/picks/` following the format above, and opens a **pull
   request** against `main` (via the GitHub API — this needs a
   GitHub personal access token with repo permissions, stored as a
   credential in whatever's driving the agent).
2. You open the PR on GitHub. The diff shows exactly one new file —
   easy to read, easy to catch a bad price or a broken link before
   it goes live.
3. You click **Merge pull request**. That's the entire "publish"
   action. The merge triggers the Actions workflow, which builds and
   deploys automatically.

Nothing touches the live site until you merge. If a draft's wrong,
you close the PR or ask the agent to push a fix to the same branch
before merging.

## Local preview

```
npm install
npm run serve
```
Opens a local preview with live reload as you edit.

## First-time deploy (GitHub Pages)

1. Create a new **empty** GitHub repository (no README/.gitignore —
   this folder already has its own git history).
2. From this folder:
   ```
   git remote add origin https://github.com/<your-username>/<repo-name>.git
   git branch -M main
   git push -u origin main
   ```
3. Repo → **Settings → Pages** → under "Build and deployment", set
   **Source** to **GitHub Actions** (not "Deploy from a branch" — the
   workflow in `.github/workflows/deploy.yml` handles the build).
4. The first push already ran the workflow (Actions tab). Once it
   finishes, go to **Settings → Pages → Custom domain**, enter
   `thesmallspaceedit.site`, and save.

## DNS (at your domain registrar, not GitHub)

| Type | Host | Value |
|------|------|-------|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |

Can take minutes to hours to propagate. Once it resolves, tick
**Enforce HTTPS** in Pages settings if it wasn't auto-enabled.

## After the site is live

Verify the domain in Meta Business Manager (Brand Safety → Domains),
then create the Meta Pixel and add it to `src/_includes/base.njk`
(inside `<head>`) so it applies to every page.

## Programmatic guide pages

Guides under `/guides/` are generated from `src/_data/combos.json` (one entry
= one page) through `src/guides/guide.njk`. The Amazon tag lives in
`src/_data/site.json`.

- `npm run check` runs the quality gates in `scripts/check-pseo.js`: word
  minimums, unique slug/title/description, no placeholder text, a cap on
  text similarity between pages, tagged Amazon links, disclosure and valid
  JSON-LD in the built output.
- CI runs the checks before and after the build, so a failing batch never
  deploys.
- To add a guide, append an entry to `combos.json` with text written for
  that exact room and need. Do not copy another entry and swap words.
- The site is indexable. Picks live in `src/picks/` and link to Amazon with the
  tag from `site.json`. Do not type prices: Amazon's rules only allow prices
  shown through its own tools, so the button says "Check the price".
