# UNSEEN Singapore

[ChatGPT Sites](https://unseen-singapore.darrylkai.chatgpt.site/) · [GitHub Pages](https://darryl-e0697797.github.io/unseen-singapore/) · [Public source](https://github.com/Darryl-e0697797/unseen-singapore)

An independent interactive documentary about Singapore's engineering infrastructure. Explore the national map, enter construction cutaways, inspect numbered components and follow sourced engineering stories.

## Ten engineering exhibits

**10 Detailed** · Deep Tunnel Sewerage System (DTSS), Tuas Port, MRT & underground construction, Marina Barrage, Pulau Tekong reclamation, Jurong Rock Caverns, NEWater, transmission cable tunnels, Coastal resilience & Long Island and Marina Bay Sands.

At Marina Bay Sands, give a tower a small sideways movement. Follow the bridge load through the sliding bearing, then carry that movement into the watertight joint between the pool shells. The atlas opens an original Blender model. The illustrated reading route follows the same five stops without a model download. The user accepted this tenth exhibit on 1 December 2026. [Accepted Marina Bay Sands exhibit](docs/briefs/mbs-GATE-B.md) · [Research and storyboard](docs/briefs/mbs-BUILD-BRIEF.md)

At East Coast Park, raise the sea and watch water reverse in an open drain. Follow the rain through two proposed coastal protection options, then test the principle at Marina Barrage. Select **Coastal resilience & Long Island** and **Enter the engineering story** in the local atlas. [Accepted coastal exhibit](docs/briefs/coast-GATE-B.md) · [Research and storyboard](docs/briefs/coast-BUILD-BRIEF.md)

In the transmission cable tunnels exhibit, fit a concrete lining segment and see which parts stay in place when a cable is renewed. [Accepted cable tunnels exhibit](docs/briefs/power-GATE-B.md)

Geometry is schematic or reconstructed as labelled, not surveyed engineering documentation. Historical context, current basemaps and future scenarios are distinguished. This is not a government-endorsed digital twin or engineering simulation.

## Run locally

Requires Node 24–26 and npm. No API key is required.

```sh
npm ci
npm run dev
```

Open `/explore` on the address printed by Next.js. For a production preview:

```sh
npm run build
npm run start --workspace @unseen/web -- --port 3001
```

## Static hosting

```sh
npm run build:static
python3 -m http.server 3002 --bind 127.0.0.1 --directory apps/web/.next-static
```

The default export serves ChatGPT Sites at the domain root. GitHub Pages serves the same source under the repository path. For its export, run:

```sh
NEXT_PUBLIC_BASE_PATH=/unseen-singapore \
NEXT_PUBLIC_DESKTOP_URL=https://darryl-e0697797.github.io/unseen-singapore/ \
npm run build:static
```

Publish the contents of `out/` with an empty `.nojekyll` file at the root of the `gh-pages` branch to serve Next.js assets. For ChatGPT Sites, build without the two GitHub environment variables. Both hosts serve the map worker, geography, captions and authored models as static files. The basemap streams from its provider. [Hosting handoff](docs/SITES-HANDOFF.md)

## Verify

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright test --config scripts/qa/reclamation-production.config.ts
```

Browser checks expect Chrome and a running production preview on port 3001. Set `UNSEEN_PREVIEW_URL` to test another origin, including the static preview. The production build also validates workflow records, content provenance, geographic data and GLB budgets.

## Reproduce assets

Committed GLBs allow development without Blender. To regenerate the world exhibits:

```sh
blender --background --python-exit-code 1 --python pipeline/blender/world.py
npm run assets:check
```

Read the [engineering standard](docs/ENGINEERING-MARVEL-STANDARD.md) before changing a detailed exhibit. Blender is an offline authoring pipeline; it does not run in visitors' browsers.

## Attribution and limits

Human direction and review shaped the experience. Astra assisted with research, code, asset scripts, testing and corrections. The in-app guide uses authored routing; it is not a connected live Astra service. Engineering facts cite source records; automated validation checks evidence coverage, not factual truth.

See [third-party notices](THIRD_PARTY_NOTICES.md), [release status](docs/qa/release/STATUS.md) and [performance budgets](docs/PERFORMANCE-BUDGET.md). Real-device testing, the JavaScript size overrun and remaining redistribution reviews prevent a production-cleared claim at present.

## Mobile preview and showcase

On phones, the public website opens a lightweight introduction with the captioned 60-second showcase. Video downloads only on playback; the atlas and 3D models load only after explicit entry. Desktop visitors enter the full atlas. The gateway provides a desktop link and an optional full-experience preview.

- [Watch the showcase](https://unseen-singapore.darrylkai.chatgpt.site/showcase/unseen-60s.mp4)
- [Mobile compatibility and testing notes](docs/MOBILE-GATEWAY.md)
- [Recording workflow, narration and provenance](docs/showcase/README.md)

The showcase uses actual app footage, an actual isolated Blender rebuild, original instrumental music and synthetic narration. Astra assisted during development; this website does not run a live Astra service. Raw recording frames and editing intermediates are excluded from Git; the web-ready showcase and reproducible editing scripts are included.
