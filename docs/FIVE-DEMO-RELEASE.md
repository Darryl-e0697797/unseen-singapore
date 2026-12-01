# Five detailed demos — release and showcase plan

1 December 2026 update. The user accepted Marina Bay Sands as the tenth Detailed exhibit after accepting all four follow-on stories and the DTSS visual upgrade. The local catalogue now lists ten Detailed exhibits and zero Simplified. Whole-app release review still tracks desktop loading, JavaScript size and physical-device coverage. The five-demo plan below records the September release scope. [Accepted MBS exhibit and limits](briefs/mbs-GATE-B.md) · [Current roadmap](ROADMAP.md)

User direction recorded 2026-09-15. Work order: approve reclamation-r1 → build/review Tekong → user acceptance → catalogue readiness treatment → whole-app release review → showcase capture and approved publication. This is planning, not a claim that five builds or the release are complete.

## Honest catalogue status

After Tekong acceptance, highlight **5 detailed construction demos**: DTSS, Tuas, MRT & underground construction, Marina Barrage, and Pulau Tekong reclamation. Mark NEWater, Jurong Rock Caverns, transmission cable tunnels and coastal resilience/Long Island **Future build**. This describes product completeness, not whether the real infrastructure is operating. “Future build” does not promise an active development schedule.

Derive availability from the accepted workflow register and actual detailed-exhibit capability (including DTSS's grandfathered accepted renderer), not a hard-coded count. Cover the landing discovery list, map markers/selection cards, atlas/project picker and detailed-entry calls to action. Keep physical project era/status separately labelled. Provide a “Detailed demos” filter. Future-build cards should offer “Read project overview”; do not present a legacy starter scene as an accepted construction demo. Retain source access and context. Hide or clearly label starter-3D entry as a preview, with no false finished badge.

Regression checks must assert the exact five eligible projects, four future-build projects, correct badge/action on every entry surface, and no premature Tekong-ready state. Test keyboard/mobile and repeated cross-project navigation. No code for this follow-up is claimed implemented during the research turn.

## Whole-app release before capture

Resolve or explicitly review the existing JavaScript budget overrun; measure cold-network loading and ordinary laptop/real phone behaviour, check map/worker/asset failures and accessible reading paths. Audit attribution, media rights, source freshness, all five stories and Future build labels. Recheck navigation and the modern-map disclaimer across eras. Verify production build and shared-link metadata. Acceptance of four individual exhibits did not clear these release requirements.

## Recording approach

Record the actual accepted production browser experience with reproducible camera/interaction steps. Astra can author and run the capture choreography, inspect takes, assemble cuts/captions and document its contribution. Preserve live app behaviour; avoid generated substitute footage that suggests capabilities not present in the interactive demo.

Proposed deliverables after complete-app acceptance:

- A 60–90 second captioned overview for LinkedIn, plus a longer optional walkthrough.
- A 1920×1080 master, with a separately composed portrait/square version only if controls remain readable. Final upload specifications checked against LinkedIn immediately before export.
- Readable close-ups of one mechanism per accepted marvel, a brief source/drawing-key moment, and a final interactive-site link.
- Captions and optional narration; silent-first readability. Keep basemap/source attribution visible. No music requiring unverified licensing.
- A factual case-study draft distinguishing user direction, Astra research/code/asset-authoring assistance, public data, and authored runtime guide behaviour.

Record from a stable build commit and retain its capture script/settings. Test playback for stutter, clipped controls, cursor distraction and legibility. Do not claim that an offline Blender pipeline is running live or that the guide is a connected Astra service. Public posting still needs explicit authorisation.

## GitHub and open-source release

The user requested a GitHub repository and open-source release on 2026-09-15. Create the repository under the authenticated owner after Tekong acceptance and the release audit; proposed name `unseen-singapore`. Check for a collision before creating it. GitHub authentication is available; no remote is currently configured. No repository has been created or source uploaded for this plan update.

Before public upload:

- Audit tracked files and the history intended for publication for credentials, personal information, raw prompts, temporary outputs and third-party media. Do not publish the entire working history without review. Preserve the local development history; use a reviewed release snapshot if needed.
- Add an explicit open-source license for original code (proposed MIT), identify original Blender scripts/assets and their license, and supply third-party notices. A code license must not relicense agency diagrams, imagery, OneMap tiles or OSM-derived data. Resolve unverified redistribution records before including affected files.
- Provide a reproducible README: supported runtime, installation, validation, production build, local preview, Blender regeneration and known limitations. Include source/accuracy attribution, contribution guidance and a security-reporting path. Explain which demos are complete and which are Future build.
- Publish only the audited source and permitted assets, with a release tag matching the reviewed app. Verify a clean checkout can install, validate and build without local-only files or secrets. Add continuous checks and link the eventual interactive site and showcase.

The user's request authorises the eventual open-source release; it does not waive these checks or accept Tekong. Never record an approval on the user's behalf. LinkedIn posting remains separate.

## Hosting choice: ChatGPT Sites

The user chose **ChatGPT Sites** and will host the site there; this supersedes the Vercel proposal. No Vercel setup or purchase is planned. Sites tools are available, but this existing Next.js/npm-workspaces app has not yet been packaged or verified for Sites.

Prepare a compatibility check after acceptance: choose a verified static export if the app supports it, or a supported Worker-compatible build. The installed Sites hosting instructions require an `index.html` for static output, or a compatible server entry for a server-backed build; the existing Next.js build alone is not proof of compatibility. Keep shared packages/content and all required model assets in the reproducible source package. Validate `/explore` deep links, MapLibre workers, lazy GLBs, MIME/cache headers, external map requests, HTTPS, fallbacks and social previews on the actual target origin. Preserve the five exhibit interactions through any adaptation.

Prepare a handoff with the tested packaging steps, asset/licensing notices and rollback source revision. Do not provision or deploy a Sites project merely to update this plan. The user will host it; if they later ask Astra to deploy, follow that authorisation and the Sites access workflow. A public GitHub repository does not itself make the app publicly hosted.

## Recorded sequencing and current blockers

Latest direction (2026-09-15): Tekong acceptance → five detailed demos/four Future build labels → complete release checks → captioned actual-app showcase; prepare GitHub open-source publication and user-led ChatGPT Sites hosting as part of release. Final showcase capture follows complete-app acceptance. The final video can use the stable interactive URL once available.

Tekong accepted on 2026-09-15 (“Approve”); catalogue readiness implemented. The existing combined JavaScript/worker gzip measurement is 1,054,999 bytes against a 650 KiB budget; resolve it without silently changing the budget. Cold-network, ordinary-laptop and real-phone measurements remain open. Source/media licensing, public-history review and Sites compatibility remain release requirements. No video, public repository, deployment or post is claimed complete.

Latest user refinement (2026-09-15): label exhibit depth “Detailed” and “Simplified”, replacing “Detailed demo”/“Future build” in the interface. Keep all nine demos accessible; five are detailed and four introductory/simplified. Use compact counts and outlined badges beside project titles. This does not authorise additional detailed modelling or change acceptance records.
