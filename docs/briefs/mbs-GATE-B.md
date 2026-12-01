# Marina Bay Sands · Gate B review for mbs-r1

**How can a bridge move and still carry people, and how can a pool move and still hold water?** Start across Marina Bay with Tower 3 and the projecting observation deck on your left. Follow the connecting bridge to Tower 2. Shift the seat under the bridge, then take that same sideways movement into the pool joint.

**Accepted 1 December 2026.** The user replied “Accept” to `mbs-r1` at build `9e3eb0ad11038f5b59352be3cc659cca3afc0090`. The five-file research revision had Gate A approval at `c011f09`. Marina Bay Sands is the tenth accepted Detailed exhibit in the local atlas and phone reading list. The measurements below belong to the build presented for that decision. [Recorded acceptance](../../content/workflow/approval-evidence.md) · [Approved visual scope](mbs-BUILD-BRIEF.md)

[Open the local atlas](http://127.0.0.1:3028/explore) · [Enter the local 3D exhibit](http://127.0.0.1:3028/explore/?mbs=story) · [Read the illustrated story on this device](http://127.0.0.1:3028/explore/mbs/)

## Try the five stops

| Stop | What to do | What to look for |
| --- | --- | --- |
| **1. Read the skyline** | Trace the roof from north to south. | Two bridges cross the gaps between the three tower-top portions. The tip at the north end projects past its last support. |
| **2. Let a support move** | Compare **At rest** and **One tower shifts**. | Two marks begin together. The seat travels with the tower, the bearing stays in contact with the bridge and the arrow still points down through the support. |
| **3. Keep water inside** | Keep the tower shifted and follow the submerged joint. | The flexible seal follows the ends of two neighbouring steel shells as the gap widens. Water above still reaches across the joint. The bridge bearing has a different job. |
| **4. Build and test** | Raise one steel section from its starting position. Switch to the workshop and displace the full-size joint sample. | The lift moves the same steel section into the roof. In the separate workshop view, the sample moves in its test fixture. |
| **5. Back at the pool** | Look below the edge and identify the part that carries the bridge and the part that seals the pool. | The overflow lip stays level on adjustable supports. Each answer takes you back to the part and explains its job. |

**What am I looking at?** The numbered key identifies the hotel tower, steel bridge, north cantilever, bridge bearing, pool shell, flexible pool joint, lifted steel section, joint mock-up and adjustable pool support. Select a number in the drawing or the key to locate the part and read its purpose. A phone reader can try the same controls and sections before choosing to load the model.

## Place, time and accuracy

The original hotel stands at Bayfront. The marker is the rounded centre of the public Tower 2 footprint. **Back to Marina Bay** opens the district. **Back to Singapore** restores the unselected national atlas. The 1958, 1965 and 2000 views use written evidence for the historical condition and suppress the modern hotel. The 2026 view represents the original three-tower hotel. The 2050 inspection is an imagined exercise with those existing parts. [Map source](https://www.openstreetmap.org/way/172307472) · [Dated sources](mbs-RESEARCH.md)

The Blender model and section drawings are original schematics. Their displacements and close-ups are enlarged for teaching. The downward arrow shows the direction in which the deck’s weight is transferred. The skyline isolates the hotel and its shared roof from the surrounding waterfront buildings. The flexible seal shows the principle of maintaining a watertight connection. Actual movement allowances, seal profiles, loads, and maintenance settings are outside the scope of these drawings. [Arup’s roof diagram, figure 5](https://www.arup.com/globalassets/downloads/arup-journal/the-arup-journal-2012-issue-1.pdf#page=25) · [Pool fabricator’s account](https://natare.com/project/marina-bay-sands-pool/) · [Architect’s hotel and SkyPark account](https://www.safdiearchitects.com/projects/marina-bay-sands-hotel-and-skypark)


## Accepted catalogue

The local atlas opens with ten Detailed exhibits and zero Simplified. The Marina Bay Sands marker opens its accepted story at the three-tower skyline. On a 390-pixel phone viewport, Marina Bay Sands appears as story ten and its illustrated chapter opens with the Detailed label and zero model requests. Returning from the exhibit restores the unselected Singapore overview. Accepted overview (local map capture) · [Accepted skyline](../qa/mbs/accepted-skyline.png) · [Phone reading list](../qa/mbs/accepted-phone-stories.png) · [Illustrated chapter](../qa/mbs/accepted-phone-reader.png)

After recording acceptance, all 65 unit tests, 84 production browser tests and 15 static-export browser tests passed. Both local previews delivered the reviewed model hash.

## What the reviewers saw

![Two fixed-camera comparisons from the running exhibit show the sliding bridge bearing and the flexible pool seal.](../qa/mbs/two-joints-contact-sheet.png)

The three-tower skyline establishes where the shorter pool sits above Tower 2 and the two bridges. In the construction view, the lifting frame stands on the already built tower-top roof portions on each side of the gap. The workshop view shows a full-size test specimen. [Across the bay](../qa/mbs/1440-01-three-tower-skyline.png) · [Ground assembly](../qa/mbs/1440-07-ground-assembly.png) · [Lifted section](../qa/mbs/1440-08-raised-steel.png) · [Displaced workshop sample](../qa/mbs/1440-10-workshop-sample-moved.png)

Under the overflow lip, supports of different lengths carry the same level edge. The teach-back lets a learner try either answer and see the part’s actual job. The dedicated reading chapter offers paired stills, drawing pins and the same source links. [Adjustable supports](../qa/mbs/1440-11-level-overflow-edge.png) · [Bearing answer](../qa/mbs/1440-12-answer-bridge-bearing.png) · [Seal answer](../qa/mbs/1440-12-answer-watertight-seal.png) · [Reading on a 390-pixel phone viewport](../qa/mbs/390-15-phone-pool-stills.png)

The independent evidence reviewer checked all five eras and five stops against the frozen research. The reviewer verified the downward load arrow over the bearing’s contact area, the four gantry feet on completed roof, both shell-to-seal connections and the source supporting both 2010 openings. The model, compressed transfer and five research files were checked against their recorded hashes. [Claim ledger](../../content/workflow/mbs-claims.json) · [Build and engineering checks](../../tests/browser/mbs.spec.ts)

The independent visitor-experience reviewer tried every key part, all five stops and dates, both correct and incorrect quiz answers, the phone reading route, both map exits and re-entry at rest. On the smallest screen the selected part’s name and purpose appear below the model, with the bridge and pool surfaces still visible. Keyboard focus stays on the selected pin and one polite status reports the change. The historical inset identifies the original site on a dated modern map. The reviewer supports presenting this candidate for the user’s Gate B decision. [320-pixel bearing selection](../qa/mbs/320-selected-bearing.png) · [Desktop historical map](../qa/mbs/1440-historical-locator.png) · [320-pixel historical map](../qa/mbs/320-historical-locator.png)

## Production measurements

The local production preview used build ID `Jn-Z-n8uMv-4gd-WEfNM7`. Chrome 158.0.8127.88 on an Apple M4 Pro ran with a cold cache, 1.6 Mbps download, 750 Kbps upload and 150 ms simulated latency for the loading check. Each orbit measurement used the running WebGL renderer. Phone runs used touch emulation. [Final measurements](../qa/mbs/performance.json) · [Earlier cold sample](../qa/mbs/performance-before-parallel-loading.json)

| Measurement | Observed | Programme target |
| --- | ---: | ---: |
| Model file / compressed transfer | 494,952 B (483.4 KiB) / 113,525 B | ≤512 KiB per model |
| Authored mesh groups / triangular faces | 35 / 14,880 | ≤35 groups |
| Model requests before exhibit entry | 0 | Load on entry |
| Desktop reading introduction / first contentful paint | 0.197 s / 0.476 s | Useful text ≤2.5 s |
| Desktop atlas heading / interactive map controls | **5.025 s / 5.028 s** | Useful text ≤2.5 s |
| From opening the desktop story to a loaded model | **5.224 s** | ≤5 s |
| Desktop JavaScript through entry, including the atlas | **1,110,219 B gzip (1,084 KiB)** | ≤650 KiB |
| Phone reading gateway | 0.194 s, 136,685 B gzip | ≤2.5 s and ≤250 KiB |
| First illustrated chapter drawing / first working stop selection after tapping | 0.410 s / 1.650 s | Useful text ≤2.5 s |
| Phone JavaScript through the illustrated chapter | 166,274 B gzip, zero model transfers | ≤250 KiB |
| Peak draw calls / triangles across full settings | 31 / 18,260 | ≤150 / ≤120,000 |
| Peak draw calls / triangles across low settings | 19 / 9,444 | ≤90 / ≤60,000 |
| Sustained orbit, full / low | 59.9 / 60.0 WebGL draw frames per second | ≥45 / ≥30 |

Both cold runs exceeded the desktop 3D target. The earlier entry took 5.175 s. Fetching the exhibit code alongside its shared renderer in the final build gave 5.224 s. The pre-entry desktop atlas transferred 654,630 B of JavaScript gzip, including its map. The minimum desktop critical subset was not instrumented independently. Desktop map readiness and JavaScript size remain release-budget misses. The model has zero embedded textures. Verification on a physical phone and ordinary integrated-GPU laptop, active GPU memory, hardware presentation times and spoken screen-reader output remain outstanding. Keyboard operation, accessible names and live-region updates were checked in the browser.

The model SHA-256 is `2f07d7cf0b0ec36bb46bc666620dc601e84ee474f2f0122bb59c79144f02b24e`. The production and static servers delivered the same raw bytes and their packed transfers decoded to that same hash.

## Build checks

All 65 unit tests and all 84 browser tests passed against the final production build, including 13 MBS scenarios. All 15 MBS and catalogue tests passed against the independent portable static export. Lint, type checking, source and workflow validation, the ten-model asset checks, and both builds passed. Both return paths restored the unselected Singapore overview. [Verification record and reviewed hashes](../qa/mbs/verification.json) · [Regression suite](../../tests/browser) · [MBS control tests](../../tests/mbs.test.ts)

## Reproduce the review

The local candidate is on the branch `review/mbs-r1-build`. Its Gate A parent is `c011f097172b9896688a15bd853da4e5388e1f6f`. The 35-group Blender export was produced twice with identical bytes. The original nine GLBs and their manifest records match the parent. In the candidate checkout, the following command reproduces only the Marina Bay Sands asset.

```sh
MBS_ONLY=1 blender --background --factory-startup --python pipeline/blender/world.py
```

The production preview uses port 3028. Reproduce the MBS functional suite and timings against it with the commands below. Model checks validate the slide contact, moving shell connections, water triangles, hoist supports and adjustable supports in the served geometry. [Model authoring](../../pipeline/blender/mbs_detail.py) · [Renderer](../../apps/web/components/explorer/mbs-scene.tsx)

```sh
npm run build
npm run start --workspace @unseen/web -- --port 3028
# In a second shell
UNSEEN_REVIEW_URL=http://127.0.0.1:3028 npm run test:e2e -- --config scripts/qa/caverns-production.config.ts mbs.spec.ts
UNSEEN_REVIEW_URL=http://127.0.0.1:3028 node scripts/qa/mbs-performance.mjs
```
