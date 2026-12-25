# Echo Music web UI proposal

Independent, experimental browser companion for [issue #1245](https://github.com/EchoMusicApp/Echo-Music/issues/1245). Not an official release. This is a UI/architecture proposal, not a working port of the Android streaming engine.

## Local development

Node 22.12+ or 24, npm:
```sh
npm ci
npm test
npm run build
npm run dev
```

No API keys, accounts, external streaming services or backend calls are needed. Deploy the `web/` directory as a Vite project (build `npm run build`, output `dist`). The previous experimental YouTube Data API integration is completely removed.

## Features

- Responsive Echo-inspired interface: warm light theme, optional dark theme, horizontal mood/album carousel, search, library, capsule navigation, mini and expanded player.
- Catalog fixtures with original CSS abstract artwork and fictional metadata, visibly labeled design preview. Fixtures do not pretend to stream.
- Local audio selected by the user can be played, paused, sought, queued and repeated. No upload. File handles are session-only; favourites, history, playlists and appearance persist in local storage. To use local playlist tracks after reload, reselect the same files.
- Playlist creation, adding selected tracks, favourites, recently opened, and queue views.
- Lyrics tab displays an honest unavailable state rather than invented or copied lyrics.

## Proposed provider boundary

`src/provider.ts` defines a browser-facing `CatalogProvider` interface; home/search call it. `previewProvider` intentionally returns fixtures only. The contract is **not** an existing Echo backend or a commitment to a particular provider. A maintainer-approved authorized provider can implement metadata access and playback through a separate browser-safe adapter. Android's native playback and networking modules are not changed. Nothing extracts, proxies, downloads or plays third-party audio.

## Design & source

Echo's own repository screenshots and DESIGN.md were used as the UI reference. The original CSS artwork in this prototype is fictional and does not embed the existing screenshot covers. GPL-3.0, see LICENSE. No third-party music, lyrics, keys or private information is included. See the upstream project for its native client.
