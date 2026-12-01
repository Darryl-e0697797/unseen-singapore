# Transmission cable tunnels · Gate B review of power-r1

**Accepted 1 December 2026 at local commit `d1c28d3149783e56a6b34e2d588eea6bf333519a`.** What stays when the cable under a street needs replacing? Start on the Singapore overview, select **Transmission cable tunnels**, then **Enter the engineering story**. On a phone, expand **Try the full experience on this device** and choose **Launch full experience**. The local catalogue lists eight Detailed exhibits and one Simplified exhibit. [Open the local overview](http://127.0.0.1:3016/explore) · [Approved visual brief and storyboard](power-BUILD-BRIEF.md) · [Live register](../../content/workflow/progress.json)

![A cutaway through a Singapore street shows the continuous road above and a cable on a bracket inside a permanent lined tunnel](../qa/power/03-street-above-lined-bay.png)

## Try the five stops

| Stop | What to do | What to look for |
| --- | --- | --- |
| 1. Compare the street | Switch between **Open trench** and **Reuse the tunnel**. | The same row of shophouses stays in view. A trench interrupts the road in the first example. The second keeps the road continuous and reveals the civil investment that makes later renewal possible. [Open trench](../qa/power/02-open-trench.png) · [Lined bay](../qa/power/03-street-above-lined-bay.png) |
| 2. Build a ring | Move through undisturbed ground, excavation, assembly and fit-out. Choose **Seat the segment**, then lift it again. | Number 03 travels with one curved piece into a matching gap behind the machine. Number 04 identifies a previously completed ring. At handover the cutterhead has left and the support and cable occupy the bay. [Before seating](../qa/power/04-fitting-a-segment.png) · [After seating](../qa/power/05-seated-segment.png) |
| 3. Read a cable | Select **Conductor**, **Electrical insulation** and **Outer jacket**. Try **Explode layers** to separate them along their common axis. | The enlarged cutaway exposes the metal strands. Each of the three visible layers has a matching number, keyboard selection and plain-language purpose. Intermediate layers are omitted at this teaching scale. [Desktop specimen](../qa/power/1440-cable-specimen.png) · [390 px phone](../qa/power/390-cable-specimen.png) · [320 px key](../qa/power/320-drawing-key.png) |
| 4. Renew the cable | Compare the installed cable with its banded replacement. | The cable changes on the same bracket. The camera, street and civil lining stay in place. SP gives the civil tunnel a 120-year design life. The exercise leaves the cable replacement interval open. [Renewal view](../qa/power/07-cable-renewal.png) · [SP, pp. 14–15](https://www.spgroup.com.sg/dam/spgroup/pdf/about-us/our-sustainability-commitment/SP-Group-Sustainability-Report-FY2024-25.pdf#page=14) |
| 5. Read the dates | Select civil completion, circuit commissioning and national planning, then answer the two questions. | SP reports 40 km for the original civil project completed in 2019 and seven circuits commissioned by FY2019/20. In October 2026 EMA gave about 50 km for the national inventory and announced a feasibility study into more than tripling it. The two tunnel figures describe different scopes. [Planning card and questions](../qa/power/08-national-planning-and-quiz.png) · [SP’s FY2019/20 account, p. 8](https://www.spgroup.com.sg/dam/jcr%3A9c7c2b27-c223-4101-83da-26757f2a5f6e/SP%20Group%20Sustainability%20Review%20FY2019-2020.pdf#page=8) · [EMA, paragraphs 7–8](https://www.ema.gov.sg/news-events/news/media-releases/2026/five-year-infrastructure-plan-to-meet-unpredecented-future-demand) |

The five stops each include **What am I looking at?** Eight numbered parts connect the model to its drawing key. Select a part in the view or use Tab and Enter or Space in the key. The available numbers follow the visible geometry. In the 1958, 1965 and 2000 views, the tour shows the street and explains what preceded the programme. The 2050 exercise asks which asset a future team could renew. It is labelled **Envisioned**. [Components, stages and claim references](../../content/workflow/power-exhibit.json)

The island-scale map gives the functional chain from generation through transmission and distribution to users. **Back to Singapore’s transmission network map** returns to the thematic island outline. **Back to Singapore** clears the selection and restores discovery of all nine exhibits. Entering again starts at the street. Island context (local map capture) · Restored Singapore overview (local map capture)

## Research and independent authorisation

The research author and storyboard author submitted five files covering 18 claims, eleven primary publications, the five stops and eight numbered parts. Two other agents examined the whole revision independently. The evidence reviewer checked primary sources, the apparent 2018/2019 discrepancy, the national inventory and reuse terms. The experience reviewer examined the storyboard, component visibility, learner choices, accessibility and proposed tests. A third agent read the package and both reports, resolved their scope and authorised modelling. The modelling preflight then passed on the unchanged files. The local checkpoint for that decision is `86984c48af6288f0d56e53c44c5ee9720a4fed4f`. [Evidence review][evidence] · [Experience review][experience] · [Authorisation][authorisation] · [Repeatable workflow](../AGENT-REVIEW.md)

The illustrated street and tunnel dimensions are schematic. The four construction states reconstruct a sequence across sources. National Grid’s published cable cross-section supports the functions of the three illustrated layers. The exact cable installed in a particular Singapore tunnel is unspecified. An EMA interview published in 2021 recalls civil completion in 2018. SP’s two reports say 2019. The exhibit shows the discrepancy in its evidence panel. The map uses a generalised Natural Earth outline. The original Blender geometry and artwork contain no operator drawings. Source terms and attribution are recorded for release review. [Research and dated comparisons](power-RESEARCH.md) · [Claim ledger](../../content/workflow/power-claims.json) · [Supplementary source terms](../../content/workflow/power-sources.json) · [Blender source](../../pipeline/blender/power_detail.py)

An independent geometry check decoded the vertex positions from the exported binary. The segment occupies the same length along the tunnel axis as the open ring. At the ring face it sits inside the opening with about 0.4 degrees of joint clearance at each end in this teaching model. The browser check follows the actual mesh through the movement, compares the fixed completed ring and checks the alternative paused and reduced-motion end states. [Geometry checks](../../scripts/check-glb.ts) · [Browser checks](../../tests/browser/power.spec.ts)

## Measured production performance

| Measurement | Local production result | Reviewed target |
| --- | ---: | ---: |
| Authored Blender mesh | 354,648 bytes · 17,536 triangles · 26 mesh groups | <512 KiB · ≤35 groups |
| Model download | 58,814 bytes packed · zero requests before entry | Load on entry |
| Full mode peak across 15 teaching views | 27 draw calls · 12,132 triangles | ≤150 calls · ≤120,000 triangles |
| Low mode peak across the same views | 13 draw calls · 5,240 triangles | ≤90 calls · ≤60,000 triangles |
| Select exhibit to model ready | 4.746 s | ≤5 s |
| First desktop introduction in the browser | 0.196 s to visible text · first contentful paint at 0.456 s | ≤2.5 s |
| Navigation to interactive desktop atlas | **4.521 s to atlas text** · 4.523 s to controls | ≤2.5 s for useful text |
| Total page JavaScript through first desktop exhibit | **1,063,505 bytes gzip** | ≤650 KiB |
| Phone reading gateway | 0.193 s to visible text · 136,360 bytes gzip · zero models | ≤2.5 s · ≤250 KiB critical JS |

The cold sample used Chrome 158.0.8127.88 on an Apple M4 Pro. The browser had an empty cache, 1.6 Mbps down, 750 Kbps up and 150 ms latency, with a 1440 × 1000 desktop viewport and a separate 390 × 844 touch-emulated reading path. The pre-exhibit desktop map and reading route requested 625,965 bytes of JavaScript after gzip. The total covers observed page responses. Dedicated worker traffic and the minimum critical subset of desktop scripts were not independently measured. The desktop atlas text and total JavaScript exceed their targets. The phone reading path and model-entry time meet theirs. [Production measurements and 30 scene samples](../qa/power/performance.json) · [Reproduction script](../../scripts/qa/power-performance.mjs) · [Programme budgets](../PERFORMANCE-BUDGET.md)

During a two-second continuous orbit with ordinary motion, the browser delivered 197 pointer events and submitted 120 WebGL frames at each quality. The median submission interval was 16.7 ms in both modes. The 95th percentiles were 16.8 ms full and 16.7 ms low. In the separate reduced-motion test with deliberately paced input, browser frame opportunities had a 16.7 ms median and actual WebGL submissions had a 33.3 ms median. The two measurements distinguish demand rendering from the display clock. GPU presentation time was unmeasured. [Orbit measurement](../../scripts/qa/power-orbit.mjs)

Active GPU memory, physical-phone behaviour and ordinary integrated-GPU laptop performance remain unmeasured. These performance and hardware findings belong to the public-release review.

## Build verification and user decision

The independent browser review exercised all five stops at 1440, 390 and 320 pixels, all five dates, the three cable layers, both renewal states, keyboard and genuine touch input, visible focus, low graphics, reduced motion, a failed transfer with retry, unavailable WebGL, re-entry and both return paths. The first phone run found that the preview return intercepted date taps. A dedicated 44-pixel return row keeps every date reachable on both phone widths. The checks ended on the unselected Singapore overview. [Phone drawing key and timeline](../qa/power/320-drawing-key.png) · Overview after exit (local map capture)

A neighbouring test also exposed a one-frame drawing-label jump when switching NEWater from 2000 to 2050 on a phone. Updating the camera before projecting labels kept the drawing inside the canvas on every sampled transition frame. All **48 production browser checks** passed on the final preview, including six for this exhibit and 42 for the neighbouring exhibits, catalogue and map.

The production build, type checking, lint and **54 unit tests** passed. The content checks covered nine engineering dossiers, 49 publications across the atlas and 45 era snapshots. The asset checks verified all nine exhibit models. A second checkout based on the exact accepted NEWater commit independently built the production app, ran all 54 unit tests and revalidated the signed research package. [Workflow checks](../../scripts/check-workflow.ts) · [Mesh and stage checks](../../scripts/check-glb.ts) · [Power interaction tests](../../tests/power.test.ts) · [Independent-approval tests](../../tests/workflow-agent-gate.test.ts)

The candidate is on the local branch `review/power-r1`, built from the accepted NEWater snapshot through the independent Gate A checkpoint. The preview served production build `vnqXDuQc6KScWZ5XDCTfW`. All eleven initial JavaScript and CSS files matched the local outputs. The original GLB and the decoded served transport both produced SHA-256 `c9a7618bb036d07391fe3c9bd11d9e326d0427a7e42c1f5b4a74239c76d8f413`. The other eight model entries match the approved predecessor. [Model manifest](../../assets/processed/world-manifest.json) · [Geometry report](../../assets/processed/world-geometry-report.json)

The test browsers returned to the unselected Singapore overview. This chat had no persistent browser connection. The local preview link opens the same overview.

The user replied “Accept” to the Gate B presentation. The acceptance covers this exact exhibit and its documented performance limits. The user subsequently authorised coastal resilience / Long Island research on 1 December. [Next research brief](coast-BUILD-BRIEF.md) [Accepted entry](../qa/power/accepted-entry.png) · Overview with eight Detailed exhibits (local map capture) · [User decision](../../content/workflow/approval-evidence.md) · [Programme register](../../content/workflow/progress.json)

[evidence]: ../../content/workflow/agent-reviews/power-r1/3865fc300a4b31a2365a0ba91ee27155cbf85c35351250eae7931cfa4b086bf8/evidence.json
[experience]: ../../content/workflow/agent-reviews/power-r1/3865fc300a4b31a2365a0ba91ee27155cbf85c35351250eae7931cfa4b086bf8/experience.json
[authorisation]: ../../content/workflow/agent-reviews/power-r1/3865fc300a4b31a2365a0ba91ee27155cbf85c35351250eae7931cfa4b086bf8/authorisation.json
