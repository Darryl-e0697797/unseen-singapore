# NEWater · Gate B review of newater-r1

**Accepted 30 November 2026.** The user accepted `newater-r1` at `7ae4633c1a361dbc5add1aa3db64a42c0d55eb80` and authorised transmission cable tunnels research. The local catalogue now has seven Detailed and two Simplified exhibits. Select **NEWater & the water loop** on the Singapore overview, then **Enter the engineering story**. The project catalogue also enters it directly. On a phone, open **Try the full experience on this device** and select **Launch full experience**. [Open the local atlas](http://127.0.0.1:3016/explore) · [Approved visual brief](newater-BUILD-BRIEF.md) · [Recorded Gate A decision](../../content/workflow/approval-evidence.md)

![Reverse-osmosis cutaway from the working exhibit, with the salt at the concentrate outlet and a separate product pipe leading to UV](../qa/newater/1440-03-spiral.png)

## Walk the exhibit

| Stop | Try it | Working view |
| --- | --- | --- |
| 1. At the inlet | Select the chipmaker or home. Follow the handover from collection through reclamation to the NEWater inlet. Number 01 identifies where this exhibit begins. | [Treatment train](../qa/newater/1440-01-train.png) |
| 2. Follow a particle | Send a suspended particle, water and dissolved salt through the first membrane in turn. The particle stops on the feed side. Water and dissolved salt continue. Repeat with animation turned off to see each final position. | [Retained particle](../qa/newater/1440-02-particle.png) |
| 3. Split the stream | Follow water to the centre collection tube, then select dissolved salt. The salt marker leaves along the ochre concentrate branch with some of the water. Select number 04 to read what that outlet carries. | [Phone cutaway](../qa/newater/390-03-spiral.png) · [320 px drawing key](../qa/newater/320-03-spiral.png) |
| 4. What light does | Pass the microorganism through the UV chamber and compare its symbol and status. Open the question about checks to connect the barrier to the Bedok demonstration and expert review. | [UV exposure](../qa/newater/1440-04-uv.png) |
| 5. Two destinations | Trace dedicated supply to the chipmaker. Switch to the household example and step through the reservoir blend, waterworks treatment and delivery to a home. | [Industrial supply](../qa/newater/1440-05-industry.png) · [Reservoir to home](../qa/newater/1440-06-household.png) |
| 6. Factory on a roof | Step from the planned 2008 interface through the reconstructed fit-out to the two handovers. The 15 million imperial gallons per day available in 2009 are included in the 50 million total at the 2010 opening. Compare conventional feed with the later CNF3 design. In the latter, first filtration moves into the upstream reclamation plant. | [Fit-out](../qa/newater/1440-07-roof-1.png) · [Full opening](../qa/newater/1440-07-roof-3.png) · [Conventional feed](../qa/newater/1440-08-conventional.png) · [CNF3 design](../qa/newater/1440-08-integrated.png) |
| 7. Explain it back | Answer why a chipmaker can use a dedicated supply, why a household route includes a waterworks, and where most of the salt goes. Open each answer and its source. | [Phone teaching prompts](../qa/newater/390-09-teach-back.png) |

The 1958 and 1965 views supply pre-project context. The 2000 view shows the Bedok demonstration with two enlarged membrane specimens. In the present-day view, the 2010 Sembcorp plant is operating, Bedok closed in 2024, and the third Changi factory is under construction with completion planned for 2028. The envisioned 2050 comparison lets the visitor change recovery at the same feed and see the relative product and concentrate shares change. [Bedok in 2000](../qa/newater/1440-2000-bedok.png) · [2050 recovery comparison](../qa/newater/1440-2050-recovery.png) · [PUB annual report, printed page 13](https://www.pub.gov.sg/-/media/PUB/Publications/Report/PDF/PUBASR-202526-PDFA.pdf#page=13)

## How to read the model

Every stop includes **What am I looking at?** Ten numbered components have visible model anchors, plain-language purposes and evidence references. The key follows the active stop, date, construction stage and feed design. Selecting a number with a mouse, touch, Enter or Space selects the same part in the key. A phone gets a row of numbered buttons below the geometry. A failed model request retains the guide and source links, with a reload control. **Back to Eastern water loop map** shows Bedok and Changi at district scale. **Back to Singapore** restores all nine projects. [Drawing key, stages and claim references](../../content/workflow/newater-exhibit.json) · Eastern water loop (local map capture) · Phone overview after exit (local map capture)

Twenty reviewed claims draw on thirteen primary publications. The dates, treatment principles, water uses and handover capacities are documented. The membranes are enlarged teaching specimens. Factory, reservoir and household positions show the sequence of use. The roof fit-out is a reconstruction, and its bay count illustrates the handover sequence. The model provides no surveyed plant or pipe layout, operating settings, measured recovery or site-specific disposal route. The 2050 bar gives a direction of change with no calibrated percentage. The drawings and Blender geometry are original. The source register records reuse terms, and the native map retains its provider attribution. [Research and source comparisons](newater-RESEARCH.md) · [Claim ledger with locators](../../content/workflow/newater-claims.json) · [Supplementary publication register](../../content/workflow/newater-sources.json) · [Blender source](../../pipeline/blender/newater_detail.py)

## Performance on the reviewed build

| Measurement | Observed | Gate A target |
| --- | ---: | ---: |
| Blender model | 432,440 B · 11,704 triangles · 35 mesh groups | <512 KiB · ≤35 groups |
| Packed transfer | 79,961 B · zero model requests before entry | Load on entry |
| Full scene maximum across 12 views | 29 draw calls · 11,636 active triangles | ≤150 · ≤120,000 |
| Low scene maximum across 12 views | 17 draw calls · 5,640 active triangles | ≤90 · ≤60,000 |
| Open exhibit to 3D model ready | 4.544 s | ≤5 s |
| Navigate to useful interactive-atlas text on desktop | **4.506 s** | ≤2.5 s · exceeded |
| JavaScript requested through first desktop exhibit | **1,056,759 B gzip** | ≤650 KiB · exceeded |
| Phone reading gateway before interactive launch | 0.193 s to text · 136,355 B gzip total · zero models | ≤2.5 s · ≤250 KiB critical non-3D JS |

The desktop and phone reading samples used Chrome 158.0.8127.88 on an Apple M4 Pro. Chrome disabled the cache and emulated 1.6 Mbps downstream, 750 Kbps upstream and 150 ms of latency. The 1440 × 1000 atlas requested 619,797 B of JavaScript before exhibit entry, including the interactive map. JavaScript sizes use the gzip size of the returned bodies. The 390 × 844 reading gateway measurement covers all eight scripts fetched without launching the atlas. Its total provides an upper bound for critical scripts on that reading path. [Recorded samples and 24 scene measurements](../qa/newater/performance.json) · [Reproduction script](../../scripts/qa/newater-performance.mjs)

During a short orbit the desktop median browser frame interval was 16.7 ms in full mode and 16.7 ms in low mode. The 95th percentiles were 16.8 ms and 16.7 ms. The desktop atlas misses its startup-text and JavaScript transfer targets. A physical phone, ordinary integrated-GPU laptop, active GPU memory and the minimum critical subset of desktop atlas JavaScript remain unmeasured. Worker throttling was not independently verified. [Programme budgets](../PERFORMANCE-BUDGET.md)

## Verification and decision

The production build, content and geography checks, workflow validator, nine exhibit asset checks, lint, type checking and **44 unit tests** passed. **42 production browser tests** passed across two suites. The NEWater checks cover 1440, 390 and 320 px widths, keyboard selection, model motion and reduced motion, both RO outlets, both routes, four construction states, both feed designs, five eras, a failed transfer and recovery, repeat entry and both exits. On the default RO views, the numbered buttons and captions fit inside the canvas and remain separate. The other suites exercise the earlier detailed exhibits, the catalogue, map and all nine model downloads. [NEWater browser checks](../../tests/browser/newater.spec.ts) · [Process and geometry tests](../../tests/newater.test.ts) · Desktop overview after exit (local map capture)

The preview served production build `Xj6jDJzUlAmu8RjuYJcIx`. Eleven initial JavaScript and CSS files matched their local build outputs. The raw model and the decoded transport both matched SHA-256 `0c4edb7adac689584fa4ea98a509e65f188166c7784d204f442d79e324d4d896`. The other eight world models match the accepted Caverns manifest. The candidate was independently rebuilt and its 44 unit tests rerun in an isolated checkout based on the accepted Caverns commit. [Model manifest](../../assets/processed/world-manifest.json) · [Geometry report](../../assets/processed/world-geometry-report.json)

The production browser checks ended on the unselected Singapore overview. The in-chat browser could not open a persistent local tab. The local atlas link above opens the same overview.

The recorded acceptance applies to this exact local build with the measured limits above. Transmission cable tunnels is the next project in the programme. [Accepted map entry](../qa/newater/accepted-entry.png) · Seven Detailed on the overview (local map capture) · [Decision and delegation](../../content/workflow/approval-evidence.md) · [Live register](../../content/workflow/progress.json)
