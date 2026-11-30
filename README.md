# Punch Pro Roofing & Siding

Website for Punch Pro Roofing & Siding, Inc., 1783 N Buckley Dr, Fayetteville, AR 72701. (479) 225-8085.

Plain HTML, CSS and JavaScript. No build step. The visual style (coral / near-black / warm gray, thin grid lines, technical-drawing details) is modeled on enerblock.net; all text, drawings and code here are original. Open `index.html` in a browser, or host the folder on any static host (GitHub Pages, Netlify, Cloudflare Pages).

## Adding job photos

1. Copy the photos into `images/work/`. Resize them to about 2000px wide first so the page loads fast.
2. List them in `photos.js`. There are examples in that file.
3. The "Our Work" carousel and its menu link show up once at least one photo is listed.

Before/after pairs get a drag slider. Take both shots from the same spot so they line up.

## Things to check with the owner before going live

- Business hours (listed as Mon–Fri, 9–5)
- That the cleanup and "price before work starts" lines in the How It Goes section match how jobs are run
- Whether to list specific towns served

## Estimate form

The form doesn't need a server. On a phone it opens a text message to (479) 225-8085 with the customer's details filled in. On a computer it shows the message and copies it so they can text or call.

## Publishing on GitHub Pages

Settings → Pages → Deploy from a branch → `main` / root.
