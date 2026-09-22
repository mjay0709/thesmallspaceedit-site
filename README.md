# The Small Space Edit — site

One file, no build step: `index.html` is the entire site.

## Updating content (copy, paste, commit, push)

Open `index.html` in any text editor.

**To add or edit a pick:** find the block that starts with
`<!-- PICK START -->` and ends with `<!-- PICK END -->`. Copy the whole
block, paste it where you want the new one, then just edit the text:
- `[Product name]`
- `[One line on why this made the list]`
- `[$XX]`
- the `href="#"` on the "Check the price" button — replace with your
  tagged redirect link once the redirector is set up (see the main
  project checklist, Phase 6)
- swap the dashed placeholder box for `<img src="..." alt="...">` once
  you have a real product photo

Renumber the `<span class="pick-num">` values (01, 02, 03...) if you
reorder or add picks.

**To change headline, hero copy, or footer text:** just edit the text
directly — it's plain HTML, no template syntax.

Then, from a terminal in this folder:

```
git add -A
git commit -m "update picks"
git push
```

That's the whole update loop.

## First-time deploy (GitHub Pages)

1. Create a new **empty** repository on GitHub (no README, no
   .gitignore — this folder already has its own git history).
2. In this folder, run:
   ```
   git remote add origin https://github.com/<your-username>/<repo-name>.git
   git branch -M main
   git push -u origin main
   ```
3. On GitHub: repo → **Settings → Pages** → under "Build and
   deployment", set **Source** to "Deploy from a branch", branch
   `main`, folder `/ (root)`. Save.
4. Under **Settings → Pages → Custom domain**, enter
   `thesmallspaceedit.site` and save. GitHub will detect the `CNAME`
   file already in this repo and use it.

## DNS (at your domain registrar, not GitHub)

Add these records for `thesmallspaceedit.site`:

| Type | Host | Value |
|------|------|-------|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |

DNS can take anywhere from a few minutes to a few hours to propagate.
Once it does, back in GitHub Pages settings, tick **Enforce HTTPS**
(it may be greyed out until DNS resolves — check back if so).

## After the site is live

This is the point where, per the main checklist: verify the domain in
Meta Business Manager (Brand Safety → Domains), then create the Meta
Pixel and install it in the `<head>` of `index.html`.
