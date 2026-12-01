# Coastal resilience and Long Island · Gate B for coast-r1

**When the tide is high, where does the rain go?** Start at East Coast Park, raise the sea and leave the rain switched off. Water can run inland through the same open drain that emptied towards the sea moments before. The rest of the exhibit follows that water through two proposed protection options and a working Singapore example.

**Accepted 1 December 2026 at local commit `2db4c8619668ac9c779644d884d11c26c0f6edfd`.** Open the Singapore overview, select **Coastal resilience & Long Island**, then **Enter the engineering story**. On a phone, expand **Try the full experience on this device** and tap **Launch full experience**. The local catalogue now lists nine Detailed exhibits. [Local overview](http://127.0.0.1:3016/explore) · [User acceptance](../../content/workflow/approval-evidence.md) · [Approved storyboard](coast-r1-storyboard.svg) · [Workflow register](../../content/workflow/progress.json)

![The Marina reference shows rain feeding the inland side, the closed gate, the higher sea and the separate pumping route.](../qa/coast/1440-06-marina-pump.png)

## Five things to try

| Stop | Action | What to look for |
| --- | --- | --- |
| **1 · At the park drain** | Compare **Sea lower** and **Sea higher** with rain off. Then turn rain on. | The open drain lets water follow the difference in water levels. A higher sea can send water towards the park on a dry day. Rain adds another source of water inland. [Open drain at high tide](../qa/coast/1440-01-dry-high-tide-backflow.png) |
| **2 · Where would the machinery go?** | Switch from **Park-edge wall** to **Raised land offshore**. Count the outlets in the small drawing. | Both options serve the same twelve drains. One puts gates and pumping provision at twelve park sites. The other connects the drains to a proposed reservoir with two centralised barrage-and-pump sites. The representative offshore cut illustrates an open gate discharging at a lower sea level. Compare park space, marine works and access. [Park edge](../qa/coast/1440-02-park-edge-option.png) · [Offshore option](../qa/coast/1440-03-offshore-option.png) |
| **3 · Move water past a closed gate** | Choose the **Marina Barrage reference**. Try **Gravity discharge**, **Hold**, then **Pump discharge**. | At low sea, excess inland water can leave through the open gate. At high sea, the gate closes. The hold exercise asks what would happen if the pump stayed idle during rain. The dashed line marks the earlier inland level. Pumping uses a second route over the closed gate. Switch to the Long Island concept to see how the same principle informs a proposal. [Gravity](../qa/coast/1440-04-marina-gravity.png) · [Hold](../qa/coast/1440-05-marina-hold.png) · [Pump](../qa/coast/1440-06-marina-pump.png) · [PUB operating reference](https://www.pub.gov.sg/Public/Places-of-Interest/Marina-Barrage/FAQs) |
| **4 · What could a park visitor see, and when?** | Move from land investigation to obstruction clearance, temporary bund and infill. | The rig samples ground beneath the park. The later marine cut shows material inside the temporary bund and a silt screen at the water side. The November announcement schedules western preparation from January 2027 and the eastern phase after the 2029 Southeast Asian Games. [Land investigation](../qa/coast/1440-07-land-investigation.png) · [Clearance](../qa/coast/1440-08-seabed-clearance.png) · [Bund](../qa/coast/1440-09-temporary-bund.png) · [Contained sand](../qa/coast/1440-10-contained-infill.png) · [URA and HDB’s works schedule](https://www.ura.gov.sg/news/media/pr26-79/) |
| **5 · What would you keep at the water’s edge?** | Choose **Public access**, **Intertidal habitat**, or both. | The 2050 scenario adds a path and a terraced water edge independently while drainage still has a route to sea. The final shoreline and programme are under study. [Both choices on desktop](../qa/coast/1440-11-envisioned-access-and-habitat.png) · [Both choices on a phone](../qa/coast/390-11-envisioned-access-and-habitat.png) |

**What am I looking at?** The ten numbered parts each have a plain-language purpose. The numbers in the model and keyboard-accessible key track the visible parts, including the moving gate. The reading guide also draws the current water levels, connections and work stage if the model download fails. Three questions let visitors check their reasoning against a drawing. [320 px drawing key](../qa/coast/320-10-silt-screen-drawing-key.png) · [Component definitions](../../content/workflow/coast-exhibit.json)

## Place, dates and accuracy

Bedok Jetty anchors the west and east direction labels on today’s street and photo maps. The point is the rounded centroid of the public pier from OpenStreetMap. The two labels describe the phasing on either side of the jetty, and the works announcement supplies the dates. The 1958 and 1965 views give historical planning context. The 2000 view shows an illustrative park on earlier reclaimed land. **Back to East Coast Park map** and **Back to Singapore** return to the regional and national maps respectively. Desktop map (local map capture) · 390 px map (local map capture) · 320 px map (local map capture) · Restored overview (local map capture) · [Map provenance and licence](../SOURCE-PROVENANCE.md#bedok-jetty-map-landmark--1-december-2026)

The original Blender geometry compresses distances and exaggerates vertical differences. Water levels show relative head. Engineering capacities, operating thresholds and a definitive Long Island alignment require project-specific design data. The 2050 view illustrates a public choice, with no completion date implied. The claims and source locators cover the observed park, the operating barrage, documented investigation and announced preparation as separate contexts. [Research dossier](coast-RESEARCH.md) · [19 claims and locators](../../content/workflow/coast-claims.json) · [Independent research reviews and file hashes](coast-GATE-A-REVIEW.md)

## Build and verification

The user approved the five-file research revision at `ceb0eab4fc61c983fea500e9ce2473ed8d834420`. The named modelling preflight passed before the Blender work began. The authored GLB contains **9,260 triangles in 34 mesh groups**, occupies **215,640 bytes**, and downloads in **57,628 bytes** packed. Both served forms match SHA-256 `1296a888cccc2b996e861d6462cdaa90de4d5d95b0a1b19e2e704abf8b8b54c5`. Eleven initial scripts and styles served at the local URL matched production build `5rjWxfan6puShAVienn3i`. [Approval](../../content/workflow/approval-evidence.md) · [Asset manifest](../../assets/processed/world-manifest.json) · [Original Blender source](../../pipeline/blender/coast_detail.py)

The evidence reviewer traced the working model to the approved research and checked both map modes. Their review corrected the high-sea gravity arrow, distinguished Marina’s hypothetical pump-idle state from the operating reference, and put the land investigation on continuous ground. The experience reviewer walked all five stops at 1440, 390 and 320 pixels. Their findings led to the count diagrams, a changing model caption, and a visible entrance and map directions on phones. A separate build verifier checked the running app, the mesh itself and the transfer and rendering measurements. The final 320 px check also confirmed that the map scale, compass, direction labels and entry action each have their own space. The user accepted the reviewed build on 1 December.

The production build, source and geography validation, nine-model asset checks, workflow checks, lint, TypeScript and all **58 unit tests** passed. All **nine coastal browser checks** passed on the final production preview. **59 neighbouring browser checks** passed across the existing exhibits, catalogue, map, reading gateway, portfolio and pipeline. The coastal checks cover the four tide/rain combinations, all three gate/pump states, both options, four work stages, four future lens combinations, five eras, keyboard and touch selection, reduced motion, retry after model failure, the reading path with failed tiles or WebGL, and both map returns. [Browser checks](../../tests/browser/coast.spec.ts) · [Water levels, rig and moving label checks](../../tests/coast.test.ts)

## Accepted catalogue

The acceptance build lists all nine exhibits as Detailed on the map, in the catalogue and on the portfolio. The phone gateway shows nine reading entries and requests zero models before the visitor opens the atlas. The desktop entry now reads **Enter the engineering story**. The review followed both routes back to Singapore and reopened the coastal story at the park drain. [Accepted coastal entrance](../qa/coast/accepted-entry.png) · [Nine phone stories](../qa/coast/accepted-phone-stories.png) · Restored Singapore overview (local map capture)

The local catalogue build `yAsS9rrafFWy1rgaehp-r` passed 58 unit tests and 68 production browser checks. Both coastal downloads reproduce the model at the accepted commit. The figures below were measured on the reviewed Gate B build.

## Measured performance

One cold-cache desktop run used an Apple M4 Pro and Chrome 158 at 1440 × 1000, with 1.6 Mbps down, 750 Kbps up and 150 ms latency. A separate 390 × 844 emulated touch session used the reading gateway. Continuous orbit was measured on the same host after loading. [Full report and methods](../qa/coast/performance.json) · [Programme targets](../PERFORMANCE-BUDGET.md)

| Measure | Final candidate | Target |
| --- | --- | --- |
| Original 3D model | 215,640 bytes, 34 authored groups | ≤512 KiB, ≤35 groups |
| Transfer on entry | 57,628 bytes packed, zero model requests before entry | Load on entry |
| Desktop reading introduction and first contentful paint | 0.198 s and 0.456 s | Useful text ≤2.5 s |
| Desktop atlas heading and interactive controls | **4.540 s and 4.542 s** | Useful text ≤2.5 s |
| From selecting the entrance to loaded 3D | 4.676 s | ≤5 s |
| Phone reading gateway | 0.191 s, 136,371 bytes gzip, zero model downloads | ≤2.5 s and ≤250 KiB critical JS |
| JavaScript through first desktop story | **1,078,366 bytes gzip (1,053 KiB)** | ≤650 KiB |
| Full graphics across 18 states | Peak 28 draw calls and 9,750 rendered triangles | ≤150 and ≤120,000 |
| Low graphics across the same 18 states | Peak 22 draw calls and 5,670 rendered triangles | ≤90 and ≤60,000 |
| Continuous orbit, desktop / emulated phone | 60.4 / 60.0 WebGL draw frames per second | ≥45 / ≥30 fps |

The desktop map and pre-entry reading path requested 631,491 bytes of JavaScript gzip. The atlas took longer than its useful-text target, and first-story JavaScript exceeds the programme ceiling. Both remain open for release. The desktop critical-only subset, dedicated-worker transfer, GPU presentation time, active GPU memory, a physical phone and an ordinary integrated-GPU laptop remain unmeasured. Reported orbit rates count frames that issued draw calls. [Raw timings, renderer and limitations](../qa/coast/performance.json)

To reproduce the coastal checks, run the following from the candidate checkout with its production server on port 3016.

```sh
npm run test:e2e -- --config scripts/qa/caverns-production.config.ts coast.spec.ts
node scripts/qa/coast-performance.mjs
```
