# Next Door
Portfolio for an influencer marketing specialist. Vite, strict TypeScript, Three.js, no UI framework.

- All words and numbers live in `src/content/site.ts`. Never hard-code copy elsewhere. Rates are computed from raw figures.
- `src/spread` is pure and tested. Light may only move along links in the graph.
- `src/scene` is the 3D world. It is decorative: every fact must also exist as HTML.
- `src/pages` returns HTML strings and runs in Node at build time, so no browser APIs there.
- `/quick` and `/campaign/*` must not import from `src/scene`.
- Colours: coral #F4796B, apricot #FFB27A, pistachio #A9C99A, butter #FFD680, teal #123F4A, cream #FFF6E6, ink #1A1D24.
- No neon, purple gradients, glass cards, emoji, stock photos, social app lookalikes or buzzwords.
- Check with: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run test:browser`.
- Screenshots: `node scripts/shot.mjs <url> .shots/<name> phone,desktop`.
