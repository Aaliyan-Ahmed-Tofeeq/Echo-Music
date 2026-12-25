# Echo Music Web

Community web contribution for [issue #1245](https://github.com/EchoMusicApp/Echo-Music/issues/1245). The browser UI and local player are implemented; maintainer approval and a browser-compatible, authorized remote playback provider are still required for parity with the native app.

## Local development

Node 22.12+ or 24, npm:
```sh
npm ci
npm test
npm run build
npm run dev
```
No API key is needed for local audio. Default view shows the user's actual local library, not fabricated music. Open `/?preview=1` to test the design with explicitly labeled fictional tracks. Audio is never supplied for those fixtures. This is intentionally separate from normal use.

## Optional backend metadata integration

`src/provider.ts` defines the proposed browser-facing `CatalogProvider` contract. To integrate a maintainer-approved HTTPS metadata provider, set the public build-time environment variable `VITE_CATALOG_BASE_URL` to its base URL and rebuild. See `.env.example`. Never put secrets in a VITE-prefixed variable. The provider must support CORS for the deployment origin and return JSON from `GET /home` and `GET /search?q=...` with this shape:

```json
{"tracks":[{"id":"track-id","title":"Track title","artist":"Artist","album":"Album","artworkUrl":"https://example.org/authorized-artwork.png","mood":"Relax"}]}
```

This is the **proposed interface**, not a claim that Echo exposes those endpoints today. A maintainer-approved playback adapter with authorized content access is still needed to play remote items; the current app only plays user-selected local files. It does not stream, extract, download, or proxy outside audio. No YouTube Data API v3 integration remains.

## Features

- Responsive Echo design inspired by the official Android app: mood chips, large artwork carousel, search, library, floating mini-player, full player and dark theme.
- Shared UI components in `src/components.tsx`; provider boundary, library helpers and tests remain separate.
- Local audio playback, seek, queue, history, favourites, playlists, and appearance; local file handles are session-only, so reselect the same files after reload to restore playback.
- Empty/unavailable states accurately describe the absence of a provider; lyrics are never fabricated.

## Deployment

Use `web/` as the Vercel root, Vite preset, build `npm run build`, output `dist`. Optional metadata environment variable only. Android project is untouched.

## Attribution and licensing

GPL-3.0; see LICENSE. The Echo application mark at `public/brand/echo.png` is reused unchanged from the upstream repository's `assets/Echo-new.png`, solely within this contribution. Native app screenshots and DESIGN.md are the design references. Review-only artwork is original CSS and fictional. No audio, lyrics, credentials or client data are bundled. The web contribution is not endorsed or released by Echo maintainers yet.

## Prism glass rendering

`src/PrismGlass.tsx` and `src/glassMath.ts` implement a bounded, edge-dependent displacement map from a rounded rectangle signed-distance field. Compatible browsers apply the SVG displacement to the actual backdrop, then a small blur and saturation adjustment; CSS highlights define the rim. The mini player and mobile nav use independent surfaces, and the active nav pill moves continuously between tabs. The map is cached until the surface size changes; it is not animated or regenerated per frame. Browsers without SVG backdrop-filter support use CSS blur and translucent tint. Settings → Liquid glass can disable the effect, and reduced-motion preferences disable the moving capsule transition. This is a browser adaptation, not Apple's native rendering API.

## Icons

All interface icons use locally vendored, inline SVG paths from [Phosphor Icons](https://github.com/phosphor-icons/core) v2.1.1 (regular and fill weights). The reusable typed `Icon` component renders the paths in `src/iconPaths.ts` without an icon library, font, CDN, or network request. The original MIT notice is preserved in `PHOSPHOR-LICENSE.txt`. Play/pause, skip buttons and selected navigation/favourites use the appropriate filled variants.
