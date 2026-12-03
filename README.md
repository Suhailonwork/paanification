# Paanification

Marketing website for **Paanification** — shower &amp; tap water filters.
Static site (HTML/CSS/JS), zero build step, ready for Vercel.

## Files
| File | What it is |
|------|-----------|
| `index.html` | Main landing page (hero, benefits, how it works, products, social feed, FAQ, contact) |
| `admin.html` | Private admin panel to set the Instagram reel, Facebook page and contact details |
| `config.js` | Site-wide settings (the source of truth for every visitor) |
| `styles.css` / `script.js` | Styling and front-end logic |
| `robots.txt` / `sitemap.xml` | SEO — tells Google what to index |
| `favicon.svg` / `og-image.svg` | Browser icon + social share image |
| `vercel.json` | Vercel config (clean URLs, correct content types) |

## Run it locally
Just open `index.html` in a browser, or:
```
npx serve .
```
> Note: the **Facebook** feed only renders on the live (https) site, not from a local `file://` preview. Instagram previews fine locally.

## Admin page
Open `/admin.html` → passcode **`paani123`** (change it near the top of `admin.html`).
- Paste your Instagram reel link, Instagram profile, Facebook page, WhatsApp number, etc.
- **Save &amp; preview** updates the site on your current device.
- To change it for **all customers**, click **Copy config.js**, paste into `config.js`, and redeploy.

## Deploy to Vercel
1. Push this folder to a GitHub repo (see below).
2. Go to https://vercel.com → **Add New → Project** → import the repo → **Deploy**
   (Framework preset: **Other**. No build command. Output dir: project root.)
3. In Vercel → **Settings → Domains**, add `paanification.com` and point your domain's
   DNS to Vercel (A record `76.76.21.21`, or CNAME `cname.vercel-dns.com`).

Or deploy straight from this folder with the CLI:
```
npm i -g vercel
vercel        # preview
vercel --prod # production
```

## Push to GitHub
```
git init
git add .
git commit -m "Paanification website"
git branch -M main
git remote add origin https://github.com/<you>/paanification.git
git push -u origin main
```

## Live database (admin publishes to all visitors)
The admin page can save to a **MongoDB** database through a serverless API, so changes
appear for every visitor instantly — no redeploy. Files:
- `api/settings.js` — `GET /api/settings` (public read) and `POST /api/settings` (admin write)
- `package.json` — declares the `mongodb` dependency (Vercel installs it automatically)

### One-time setup
1. **MongoDB Atlas** → create a free cluster → **Database Access**: add a user + password →
   **Network Access**: allow `0.0.0.0/0` (or Vercel's IPs) → **Connect → Drivers**: copy the
   connection string.
2. **Vercel** → your project → **Settings → Environment Variables**, add:
   - `MONGODB_URI` = the Atlas connection string (with the real password)
   - `ADMIN_SECRET` = any strong secret you choose (the admin panel asks for this to publish)
   - `MONGODB_DB` = `paanification` (optional)
3. **Redeploy** (Deployments → ⋯ → Redeploy).

### Using it
`/admin.html` → fill the fields → **🚀 Publish now** → enter your `ADMIN_SECRET`.
The homepage reads `/api/settings` on load and falls back to `config.js` if the API isn't set up.
See `.env.example` for the variable template. Never commit real secrets.

## Getting found on Google ("paanification")
After deploy:
1. Add the site to [Google Search Console](https://search.google.com/search-console), verify the domain.
2. Submit `https://paanification.com/sitemap.xml`.
3. The page already includes title/description, Open Graph, and JSON-LD (Organization,
   Product, FAQ) so the brand name surfaces well once indexed. Indexing takes a few days.
