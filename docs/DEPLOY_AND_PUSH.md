# Faultline · product edition

From the repository root with Node 24, run `npm ci`, `npm test`, `npm run lint`, then `npm run dev`. Open http://127.0.0.1:3000/ for the server-backed build. Keys are optional for replay. Set SUBQ_API_KEY privately for new runs and GEMINI_API_KEY plus GEMINI_MODEL for an advisor model supported by your account. Live actions can consume credits. Keep this development console local. Use synthetic records only.

## Three entry points

- **product.html** is a prebuilt, keyless React app. Try the sector filter, then Open Workbench → Load Recorded Seed-19 Replay. The guide is static. API actions require the development server.
- **marketing.html** is the executive overview and embedded media library.
- **showcase.html** is the screening room with all four films, both decks and links to primary evidence.

For Vercel use the repository root, Vite, `npm run build` and output directory `dist`. For an Actions-based project Pages build run `GITHUB_PAGES=true npm run build` and publish dist. A raw branch Pages site can use the three named HTML files directly. The untouched root index needs Vite. No workflow or hosting settings were changed.

For a portable refresh use `npm run build -- --base ./`. Preview the resulting dist directory via HTTP. The portable page and product-assets are a matched set. Preserve previous snapshots when refreshing. Static pages use the browser guide and saved model data. Do not place service keys in client variables.
