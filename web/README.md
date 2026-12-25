# Echo Music web prototype

Independent browser companion proposal for [issue #1245](https://github.com/EchoMusicApp/Echo-Music/issues/1245). Not an official release. The web module follows the existing Echo design language without modifying Android sources.

## Run locally
Requires Node.js 22.12+ or 24 and npm.
```sh
npm ci
npm test
npm run build
npm run dev
```

Vite dev mode supports the local library and pasted YouTube link player; the serverless search endpoint runs on Vercel (or with Vercel CLI development mode). No sample tracks masquerade as real content.

## Online integration
Use a dedicated Google Cloud project with YouTube Data API v3 enabled. Restrict the key to that API, add `YOUTUBE_API_KEY` as a secret in the Vercel project and redeploy. The server returns only permitted video metadata; it never returns raw stream URLs or credentials. Searches are explicit (not on each keystroke) and include a short-lived cache and best-effort per-instance rate limiting; the provider's quota is the hard cap. This is a prototype and a public production service should use stronger abuse protection and a privacy review.

Playback uses the visible, official YouTube iframe controlled by the user. Ads, availability, playback and copyright restrictions are enforced by YouTube. Closing the player, switching away from Search or hiding the tab removes the embedded player. No audio-only stream extraction, ad blocking, media downloads or background YouTube playback. Pasted video URLs are validated. Users may also open local audio files they have permission to use, with no upload.

## Deploy
Use this directory as the root, Vite preset, build command `npm run build`, output directory `dist`. Add the API key in the hosting environment, never source code. Without a key the search API returns an explicit setup error. User-selected YouTube links and local audio still work independently of search.

GPL-3.0; see LICENSE. This prototype does not claim endorsement from Echo Music or YouTube.
