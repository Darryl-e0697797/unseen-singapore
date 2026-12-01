# Jurong Rock Caverns · Gate B review of caverns-r1

**Accepted 30 November 2026.** The user accepted `caverns-r1` at `1a69c0fb615d8398759f2b8f7426133774e1528c` and authorised NEWater research. The local catalogue now lists six Detailed and three Simplified exhibits. The captures and measurements below document the reviewed candidate. [Decision and exact reply](../../content/workflow/approval-evidence.md) · [Approved scope](caverns-BUILD-BRIEF.md)

## Open the exhibit

Open the local atlas, select **Jurong Rock Caverns** from the discovery list or the Jurong Island marker, then choose **Enter the engineering story**. The project catalogue also opens the exhibit directly. On a phone, expand **Try the full experience on this device** and choose **Launch full experience**. **Back to Jurong Island map** reopens the regional context. **Back to Singapore** restores the discovery overview. [Open the local atlas](http://127.0.0.1:3016/explore) · Accepted entry (local map capture) · Six Detailed exhibits on the overview (local map capture) · Phone map at review (local map capture)

![Working cavern wall with the groundwater explanation and numbered part key](../qa/caverns/1440-06-groundwater.png)

## Walk the seven stops

| Stop | Try it | Actual app capture |
| --- | --- | --- |
| Two uses of land | Switch between **Storage in rock** and **Surface storage**. The camera holds the same plot while the building, tanks and chamber change. About 60 hectares and up to 1.47 million m³ are facility-wide figures. | [Storage in rock](../qa/caverns/1440-01-land.png) · [Surface alternative](../qa/caverns/1440-02-surface.png) |
| Read the rock | Select **Match a bed to the face**. A highlighted band links the enlarged sample to bedding on the cut face. | [Matched bed](../qa/caverns/1440-03-sample.png) |
| Make space | Step through all six states. Look for intact rock, temporary access, the excavated space and removed material, a local support patch, fit-out and the in-service use. Temporary access leaves at handover. | [Excavation](../qa/caverns/1440-04-excavation.png) |
| Read the wall | Compare **Ground support** with **Groundwater** at the same cut face. Toggle the direction arrows. Choose number 09 to read why entering water is collected separately. | [Support patch](../qa/caverns/1440-05-support.png) · [Groundwater on a phone](../qa/caverns/390-06-groundwater.png) |
| Open in stages | Switch between **2014** and **2017**. The strip counts two operating units at the opening and five completed units by 2017. It is separate from the single teaching chamber. | [Opening](../qa/caverns/1440-07-opening.png) · [Completion](../qa/caverns/1440-08-completion.png) |
| Follow the rock | Select each specimen. The outline moves between excavated rock, prepared aggregate and a cut specimen of concrete. The 2022 Smart Hub use and the separate asphalt trial each have a source. | [Materials plate](../qa/caverns/1440-09-reuse.png) |
| Explain it back | Frame an answer about one land-use decision, one ground observation and one checked material use. Compare it with the example and return to Singapore. | [Teaching prompt](../qa/caverns/390-10-explain.png) |

## Drawing key, facts and visual limits

All ten numbered parts have a name, plain-language purpose, visible model anchor and claim references. The key and on-model buttons select the same part. In construction and exploded views, the numbers follow the visible geometry. Phone layouts reserve a row for the numbers. Keyboard users can activate each part and read its description. The current-year section also works in text when the 3D download fails. [Ten components and six stages](../../content/workflow/caverns-exhibit.json) · [320 px drawing key](../qa/caverns/320-06-groundwater.png)

The 19-claim ledger cites 12 publications. The dates and facility totals come from the owner and historical records. The support explanation draws on the geotechnical project team’s account. The hydrostatic explanation draws on the project engineer’s presentation. The scale note identifies about 130 m **beneath the seabed** as the published depth datum. Local geometry, bedding shapes, liquid level, arrows, scale changes and access placement are schematic. The map identifies Jurong Island at regional scale. The groundwater diagram shows direction qualitatively. The earlier eras show intact geological context, and the 2050 view keeps an unconfirmed operating state separate from the documented present-day story. [Research and source comparison](caverns-RESEARCH.md) · [Claims with locators](../../content/workflow/caverns-claims.json)

Blender authored and exported the original geometry. The browser renders the GLB on demand. The other eight exhibit model entries match the predecessor manifest. The source terms are recorded with the publications. The screenshots of the native map retain visible provider attribution for local review. [Blender source](../../pipeline/blender/caverns_detail.py) · [Model manifest](../../assets/processed/world-manifest.json)

## Measurements and release limits

| Check | Measured | Target |
| --- | ---: | ---: |
| Caverns GLB | 419,548 B · 6,296 triangles · 32 authored mesh groups | <512 KiB and ≤35 groups |
| Packed model transfer file | 108,627 B | Loaded on entry |
| Maximum sampled full scene | 29 draws · 9,358 triangles | ≤150 draws · ≤120,000 triangles |
| Maximum sampled low scene | 17 draws · 4,686 triangles | ≤90 draws · ≤60,000 triangles |
| Entry click to loaded model | 4.681 s | ≤5 s |
| Navigation to useful atlas text | 4.529 s | ≤2.5 s · exceeded |
| Requested JavaScript through first exhibit, recompressed | 1,050,284 B | ≤650 KiB · exceeded |

One cold production sample used desktop Chrome 158 on an Apple M4 Pro, a 1440 × 1000 viewport, 1.6 Mbps down, 750 Kbps up and 150 ms latency. The Caverns GLB received zero requests before entry. Pre-entry scripts including the interactive map measured 614,228 B gzip. The separate 250 KiB critical text-only path, physical phone, ordinary integrated-GPU laptop and active GPU memory still need measurement. CDP worker throttling was not independently verified. Two short orbit samples recorded median browser frame intervals of 16.7 ms. These are measurements of this machine and build. [Per-view rendering and timing data](../qa/caverns/performance.json) · [Performance budget](../PERFORMANCE-BUDGET.md)

## Verification and decision

The production build, content and geography validation, nine GLB checks, workflow check, lint, type checking and 42 unit tests passed. The browser suite covers map context, catalogue and regional re-entry, six construction states, both wall functions, both handover dates, ten drawing numbers, historical and future lenses, reduced motion, keyboard selection, fallback reading, retry and return to Singapore. The focused exhibit tests exercised 1440, 390 and 320 px widths. Across two production runs, 33 distinct browser tests passed. These included the other five detailed exhibits, the catalogue, surface navigation and all nine model downloads. The atlas returned to the overview on desktop and phone. Phone overview after exit (local map capture) [Browser checks](../../tests/browser/caverns.spec.ts) · [Production measurement script](../../scripts/qa/caverns-performance.mjs)

The reviewed preview used production build `xNFOO16pSrxOuPDErDO1D`. All eleven initial script and stylesheet files matched their local build outputs. The raw and decoded transport models both matched SHA-256 `c7efbba66ab5e01436e23907518f956f1389ecd1e2715566d118821b44969601`. The local Git review branch is `review/caverns-r1`, at commit `1a69c0fb615d8398759f2b8f7426133774e1528c`.

The recorded acceptance applies to this local exhibit. NEWater subsequently received Gate A approval and its exhibit is ready for review. [NEWater build review](newater-GATE-B.md)