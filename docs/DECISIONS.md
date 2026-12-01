# Architecture decisions

## ADR-001 — Web canonical, Unreal optional (2026-09-14)
Accept Next.js + TypeScript + React Three Fiber/Three.js. URL access and progressive rendering outweigh a native engine's cinematic fidelity. No Unreal installation found; no requirement to install it.

## ADR-002 — Versioned structured content first
Accept JSON + Zod, npm workspace with shared source packages. Avoid a database until editing/query requirements demand one. Validation is executable and colocated with contracts.

## ADR-003 — Schematic first, no invented coordinates
Do not import unreviewed national geometry. Initial local teaching scene deliberately has no geographic anchor; all meshes labelled SCHEMATIC. Singapore silhouette provides orientation only. Sourced facts are DOCUMENTED independently. GIS expansion needs licence and datum review.

## ADR-004 — Authored controller before model service
No supplied credentials and no need to block deterministic interaction. Use honest local intent routing and curated narrative levels. Same strict command boundary later accepts model output. No user question leaves device in this version.

## ADR-005 — Reproducible Blender proof
Install Blender cask when missing, generate representative cutaway and lower LOD. Export original authored geometry; do not download agency media. Verify axis fixture and browser selection before first slice.

## ADR-006 — Stable local units
Metres throughout, X east / Y north / Z up in Blender and X east / Y up / Z south in browser. glTF converts once. Local schematic scenes have no WGS84 claims.

## ADR-007 — Scope gate and source status
Phase 2 commissioning is scheduled from 2027 per PUB accessed 2026-09-14; never show all DTSS as operating in 2026. Historical and future UI stay unavailable until data exists. No simulated numeric outputs.

## ADR-008 — Performance proportional to payload
First small GLBs are uncompressed and texture-free. Export two LODs, instance context buildings, lazy-load canvas. Introduce compression only when it saves more than decoder cost. Local Node 26 tested; pin Node 24 LTS for CI/deployment after compatibility verification.

## ADR-009 — Pin compatible React
The registry latest React 19.3 is outside React Three Fiber 9.7's >=19 <19.3 peer range. Use React/React DOM 19.2 with the lockfile rather than forcing incompatible peers. Retest before framework upgrades.

## 2026-09-14 — Expand to a national engineering atlas

The user explicitly requested a much deeper, navigable 3D world and a five-era timeline. The earlier DTSS vertical slice stays at `/` as the portfolio entry, with `/explore` as the dedicated immersive experience. Nine project dossiers include the original themes and two underground examples. Default era is 2026; default exhibits show the completed explanatory structure with current operating/planning status visible.

The national map and local exhibits use separate scales. Natural Earth provides cleared, generalised context in SVY21-derived coordinates; nine approximate thematic pins open original local-metre Blender scenes. This preserves an extensible geographic hierarchy without pretending an exhibit is accurately positioned or dimensioned. A 2050 lens cannot imply a common completion promise. Historical years change project evidence/status and retain spatial orientation; verified historical coastlines remain an explicit missing dataset.

New deterministic commands live in `packages/world`, separately from the established DTSS command contract. Authored question routing selects a project, era and construction stage; unknown commands fail atomically. No live language model is silently claimed. Existing interfaces remain backwards compatible.

Construction meshes carry stage extras. Blender batches geometry by stage/material, so playback hides/reveals physical assemblies. Exploded views and close inspection use the same asset. The port includes schematic caisson cells, reclaimed ground, cranes, hoists, a tapered ship hull, container detail and AGV scale cues. Animations explain dependencies; no engineering simulation is claimed.

Model recommendation: GPT-6 Astra with xhigh reasoning for architecture, source synthesis and difficult 3D implementation; high for routine development; max for bounded critical reviews. Raising effort alone does not supply historical datasets, site-specific technical models, expert validation or production art direction.

## Geographic surface, 2026-09-14

Use OneMap’s documented raster embedding service for legible Singapore street context, and independently attributed OSM footprints for limited CBD extrusion. Keep the basemap and schematic engineering exhibits in separate renderers/scales. Preserve the map instance on story entry so returning restores geographic orientation. Serve MapLibre v6’s module worker and matching shared module together from generated public files. Do not imply the community heights are surveyed, or that a present-day map represents 1958/2050.


## 2026-09-14 — Explicit sequential approvals and extensible exhibits

The user's new two-gate instruction supersedes the earlier preparation-only policy. Store actual approval evidence with a research revision; never infer approval from a passing build. DTSS acceptance is grandfathered without representing engineering certification. Tuas research is authorised, but modelling is paused at Gate A and all later research is queued.

Keep legacy exhibits compatible via optional claim references and detailed-exhibit metadata. New detailed stories may have their own component tour and construction-stage count; map logical stages to authored model stage IDs. Validate commands against the selected exhibit and reject invalid batches atomically. Keep source-review obligations explicit: automated references and provenance checks do not prove a claim true.

The Tuas research baseline proposes a Phase 1 engineering core with clearly separate Phase 2 comparison. Exact unavailable geometry, ballast procedures and numeric simulations are excluded. Any asset-budget increase requires approval of the brief before enforcement changes. Whole-app acceptance precedes LinkedIn material production; deployment and posting have separate authorisations.


## Tuas detailed candidate: phase separation and measurable limits

Within approved `tuas-r1`, use role-tagged Blender groups for temporary and permanent components. Explicit camera stops and nine construction stages are independent; interactions explain mechanisms without physical simulation. Phase 2 is a source-based comparison over the labelled Phase 1 teaching district, not a fabricated second as-built model. Earlier eras remove the port geometry; later targets remain scenarios.

The mobile Tuas model stays visible above an independently scrolling story so controls visibly affect it. This change is scoped to Tuas to preserve DTSS. Combined JavaScript transfer exceeds the inherited budget despite modest geometry and local frame performance. Record this as a release blocker; do not reinterpret the user's model-byte approval as permission to raise JavaScript or hardware budgets.


## Tuas structure identification

Use stable structure numbers separately from chronological construction stages: a caisson remains structure 04 when the drawing changes. Pair technical names with familiar descriptions (concrete wall, driverless carrier, rising mould), and provide one purpose explanation per selected structure. Label selection preserves the drawing, camera and stage so readers can connect the explanation to the object they clicked. These annotations interpret the existing approved evidence; they do not imply survey precision.


## Reduced remaining programme and drawing literacy

Treat MRT and underground construction as one detailed marvel. Prioritise MRT and Marina Barrage, recommend Pulau Tekong polder third and Jurong Rock Caverns as an optional fourth. Keep the existing starter exhibits without committing to detailed development of all nine. A machine-readable programme separates selected, recommended and deferred projects; workflow validation blocks research/build outside the selected set. Two-gate approval requirements continue unchanged.

Every detailed exhibit needs a “What am I looking at?” key with stable numbers, everyday names, component purposes and a visible connection to the drawing. DTSS uses its existing component-tour numbers; Tuas retains its structure numbers independent of construction stages.


## 2026-09-14 — MRT research and build brief

MRT is one bounded underground-construction exhibit. Pair an original station/TBM teaching section with a separate labelled Marina Bay freezing case; do not create a fictitious combined real station. Preserve the 512 KiB asset ceiling. Specific network coordinates must pass geographic provenance validation; unknown survey detail is excluded. Gate A applies to mrt-r1 before modelling.


## MRT geographic station placement — 2026-09-14

MRT station placement will use verified geographic anchors rather than positions traced from a schematic network map. Separate station, exit and story-landmark identities. The Gate A brief now requires coordinate and visual comparison checks; no runtime/model changes.

## MRT — Reference identity before positional agreement (2026-09-14)

Use an explicitly identified OneMap named platform/station reference for each network node and retain the LTA station polygons for comparison. A source polygon centroid, exit and interchange platform are different reference types. Preserve originals, check SVY21/WGS84 conversion, investigate future-platform matches, and record differences rather than averaging them. Generalised route vertices reuse exactly the rendered station anchors. Unopened stations require status evidence independently of their presence in a geographic dataset.

The detailed section stays in local schematic coordinates. Original Blender geometry and qualitative construction playback cannot acquire surveyed accuracy from nearby map references. MRT's local GLB/mesh budget remains unchanged; the existing whole-app JavaScript overrun stays an open release blocker, separate from Gate B product acceptance.

## 2026-09-14 — MRT accepted; Marina Barrage Gate A

Recorded actual user acceptance and next-project authorisation. Prepared barrage-r1 research, 20 claims, 11 primary-source records and a nine-stop visual brief with twelve drawing labels. Excluded unverified detailed historical phasing, dimensions and isolation choreography. No runtime code or model changes. Barrage awaits its own research approval; no approval or performance waiver inferred.

## 2026-09-14 — Marina Barrage implementation

Recorded explicit barrage-r1 Gate A approval, then authored only Barrage using BARRAGE_ONLY. Separate compressed site and enlarged displaced gate/pump section preserve spatial honesty. Weather choices switch the explanatory view as needed; no excess rain leaves pumps idle. Twelve stable part numbers use leader lines and a spaced mobile row. Native map markers remain approximate and omit upstream branches; direct map return was added. Nine construction controls remain conceptual and distinguish the future proposal. Unchanged 512 KiB / 35 mesh budget passed. Existing JavaScript and real-device release blockers remain; no next marvel authorised.

## 2026-09-15 — Marina Barrage accepted

Recorded the user’s actual “Approve” as Gate B acceptance of barrage-r1 at `9cfbe5d74f90e729cd47a3c9822543bc1bb5c4f9`. DTSS, Tuas, MRT and Marina Barrage are now accepted. No next marvel selected or authorised; existing release limitations remain. Documentation and workflow records only; no runtime or asset changes.

## 2026-09-15 — Frame regional imagery as an atlas

Use zoom-dependent tilt and bearing limits to avoid exposing a tilted rectangular photographic sheet at island scale. Keep close views dimensional; broad views become north-up. The 3D context button chooses an appropriate minimum district zoom. Retain selected engineering-network fit bounds and source attribution. Do not introduce a new imagery provider or fabricated terrain to hide the provider's coverage edge.

## 2026-09-15 — Five-demo release and Tekong scope

User selected Pulau Tekong as next and requested five detailed-demo indicators with other projects WIP. Scope is DTSS, Tuas, MRT, Barrage, reclamation. Research revision reclamation-r1 proposes a polder section with distinct water paths and source-linked components. Do not conflate product readiness with real-world infrastructure status. Gate A is still required before geometry; WIP UI follows acceptance. Record actual app interactions for the showcase after integration review; use Vercel as the hosting candidate, subject to release, account/plan and deployment approval.

## 2026-09-15 — Tekong teaching section and native geographic context

Keep the polder as an explicitly compressed continuous section, with temporary works and alternative/future states isolated from current geometry. Use two distinct station functions without inventing installed pump counts. Source-backed mechanisms use qualitative controls, not simulations. Native map overlays show a manually generalised dike segment and pond context; no station pin or surveyed boundary is inferred from publicity artwork. Hide unrelated discovery UI on selected mobile map views while retaining prominent return and entry. Tekong waits for visual acceptance; five-demo/WIP work follows that acceptance.


## 2026-09-24 — DTSS visual upgrade preparation

User requested “Start next milestone”. Prepared docs/briefs/dtss-visual-r1/BUILD-BRIEF.md and proposal.json after source/material/rendering/budget audit and a PUB source refresh. Proposes bounded materials, lighting, camera and low-quality-path improvements; existing geometry, engineering scope and budgets remain. Gate A for the named revision is pending; no model, renderer or deployment changed. Accepted progress history stays intact. The first-build validator needs explicit upgrade-history support before reopening DTSS for implementation; do not bypass it or fabricate approval.

## 2026-09-24 — Bound visual polish to the accepted model

Use DTSS-specific, owned runtime material clones on the unchanged grouped Blender GLB. Avoid shipping the 368-object media replay to the app. Keep one skippable camera reveal, preserve reduced motion, and make decorative flow opt-in. Low mode disables shadows and caps DPR; it does not hide engineering components. Maintain separate upgrade acceptance history; do not overwrite the grandfathered DTSS acceptance. Current first-text/JS budget failures are documented, not waived.

## 2026-11-30 · Extend the programme and lead with films

Record the four newly selected exhibits as a dated follow-on to the accepted five. Keep the two existing approval steps and the one-at-a-time order. The independent DTSS visual review is still active. The public catalogue continues to describe the depth visitors can actually explore. [Programme](../content/workflow/programme.json) · [Review state](MARVEL-WORKFLOW.md)

Use a real engineering decision as the unit of each short film. Show the engineer choosing the question, an identifiable contribution from Astra, and a geometry feature or interaction a learner can check. Use real atlas footage, original Blender imagery and separately identified explanatory sections. Provide readable open captions and the editable timing, pictures and audio. Marina Bay Sands is an editorial architecture story alongside the nine catalogue entries. [Editorial kit](../social/engineering-stories/README.md)

## 2026-11-30 · Accept the reviewed DTSS revision and frame caverns-r1

Bind the user’s DTSS visual acceptance to the existing candidate commit and its review evidence. Retain first-build acceptance history separately. The revised films use fresh narration and the existing working models, with original explanatory diagrams and readable open captions. The four follow-on exhibits keep their current catalogue depth.

For Jurong Rock Caverns, propose one representative rock chamber, a separate surface land-use comparison, a phased handover count and a material-reuse sample. Use qualitative groundwater arrows and a distinct support view to teach two different functions. The regional map identifies Jurong Island. The source accounts support the industrial use, milestone dates and material story at that scale. Detailed modelling requires the user’s decision on caverns-r1. [Proposed scope](briefs/caverns-BUILD-BRIEF.md)

## 2026-11-30 · Review one cavern section and two project handovers

The user’s “Approve” answered the specific caverns-r1 Gate A question. Keep this candidate under the Simplified catalogue badge until Gate B acceptance. Offer the actual review exhibit from the Jurong Island card and keep both the regional return and the Singapore overview accessible. NEWater research requires the next programme decision. [Approval record](../content/workflow/approval-evidence.md) · [Build review](briefs/caverns-GATE-B.md)

The interactive section uses one chamber, reversible intact ground, and separate support and groundwater views. The two/five handover count is a dated project-wide strip. The rock chip, aggregate and concrete are enlarged specimens on their own plate. This keeps capacity, dates and checked reuse attached to the published evidence without inventing a site layout. The surface comparison holds the camera fixed. [Approved scope](briefs/caverns-BUILD-BRIEF.md) · [Research](briefs/caverns-RESEARCH.md)

## 30 November 2026 · Accept Caverns and review NEWater at its two scales

The user accepted the exact Caverns candidate and authorised research on NEWater. Promote Caverns throughout the local catalogue. Give the NEWater visitor a conventional treatment train and two delivery paths, plus a separate dated section of the Sembcorp rooftop in Changi. Treat the MBR design for the third factory and its 2028 completion target as a distinct project. The next decision covers the proposed facts, drawing key and visuals in newater-r1. [Approval evidence](../content/workflow/approval-evidence.md) · [NEWater review](briefs/newater-BUILD-BRIEF.md)

## 30 November 2026 · NEWater treatment, delivery and construction

The reply “Approve” authorised the newater-r1 Blender build. Use one specimen scale for the membranes, a separate schematic for the two destinations and a shared building section for the Changi handovers. The 2010 Sembcorp facility and the later integrated-feed design have separate dated controls. Keep the Simplified badge until the working exhibit receives explicit acceptance. [Reviewed scope](briefs/newater-BUILD-BRIEF.md) · [Working candidate](briefs/newater-GATE-B.md) · [Exact Gate A reply](../content/workflow/approval-evidence.md)

## 30 November 2026 · Accept NEWater and delegate review of the next research brief

The user accepted NEWater at `7ae4633c1a361dbc5add1aa3db64a42c0d55eb80` with the documented performance limits and authorised the transmission cable tunnels research brief. For power-r1 the evidence reviewer, experience reviewer and final authoriser act on a fixed set of published files. An adverse finding returns the brief to its authors for correction. Each agent speaks under its own identity. Gate B remains the decision on the completed exhibit. [Exact instruction](../content/workflow/approval-evidence.md) · [Workflow](AGENT-REVIEW.md)

Keep the five research files and both review receipts bound to their digests. A recorded objection or a change to a reviewed file requires the reviewers to consider the revised package. The authoriser accepted the documented generalisation of the street, the cross-project source for the cutaway, and the distinction between the original 40 km programme and EMA’s later national figure. The build must demonstrate actual segment seating and the two asset lives in the browser. [Decision and findings](../content/workflow/agent-reviews/power-r1/3865fc300a4b31a2365a0ba91ee27155cbf85c35351250eae7931cfa4b086bf8/authorisation.json)

## 30 November 2026 · What a cable renewal keeps

Keep the street and the tunnel fixed while the new cable appears on the same bracket. Give the replacement cable visible bands and a written state so visitors can identify the change without relying on colour. Treat the concrete segment as a separate curved mesh that closes an actual ring opening. Enlarge the cable specimen on its own scale so the metal strands, insulation and outer jacket can each be inspected. The programme maps to an island-wide context using the public-domain Natural Earth outline. The native map does not trace individual cables. [Reviewed storyboard](briefs/power-r1-storyboard.svg) · [Drawing key and role definitions](../content/workflow/power-exhibit.json) · [Build review](briefs/power-GATE-B.md)

The 2019 civil completion, subsequent circuit commissioning and October 2026 national inventory have separate controls. The 2050 exercise lets the visitor reason about which asset could stay in service. It leaves the geography and timing of any expansion open. [Research and source locators](briefs/power-RESEARCH.md)

## 1 December 2026 · Accept the transmission cable tunnels exhibit

The user accepted `power-r1` at `d1c28d3149783e56a6b34e2d588eea6bf333519a`. The catalogue, portfolio and mobile reading gateway now classify the exhibit as Detailed. The reviewed model, evidence and performance limits apply to that exact candidate. Coastal resilience / Long Island remains the single Simplified exhibit. Its research start has its own decision. [User reply](../content/workflow/approval-evidence.md) · [Accepted exhibit](briefs/power-GATE-B.md)

## 1 December 2026 · East Coast drain and Long Island

The coastal story starts beneath the path at East Coast Park. Relative water levels determine the direction of flow in the open outlet. The proposed exhibit pairs the operating example at Marina Barrage with two coastal protection options studied for East Coast. The public park and its drains, current land investigations, planned temporary offshore works and the future reservoir have separate stage labels. A future visitor can combine public access and habitat in a labelled 2050 scenario. The November agency announcement governs the works schedule in the existing Simplified catalogue. The user authorised preparation of coast-r1. Detailed modelling requires their decision on this revision. [Source comparison](briefs/coast-RESEARCH.md) · [Visual build brief](briefs/coast-BUILD-BRIEF.md)

## 1 December 2026 · Coastal exhibit water levels and work stages

The offshore option and 2050 sections use the same representative open gate and lower sea for gravity discharge. At high tide the separate Marina teaching bay holds its gate shut. Its pump-idle state is labelled as a thought experiment, and its pumping state shows a second route to sea. The model puts the investigation rig over continuous ground and contains sand inside the temporary bund. Numbered parts follow these states in both the 3D exhibit and the reading guide. The working build retains its Simplified catalogue badge while the user considers Gate B. [Source and experience evidence](briefs/coast-GATE-B.md) · [User approval of the research](../content/workflow/approval-evidence.md)

## 1 December 2026 · Ninth exhibit accepted

The user accepted `coast-r1` at `2db4c8619668ac9c779644d884d11c26c0f6edfd`. The catalogue now classifies the coastal exhibit as Detailed and offers the standard engineering-story entrance. The mobile gateway includes the park-drain question as its introduction. The five-stop exhibit retains the distinctions between the existing park, the operating Marina reference, planned marine preparation and the envisioned waterfront. The original performance measurements remain attached to that exact build. [User decision](../content/workflow/approval-evidence.md) · [Accepted exhibit and limits](briefs/coast-GATE-B.md)

## 1 December 2026 · Marina Bay Sands joins the programme for research

Following acceptance of the original nine, the user selected the hotel and SkyPark for a tenth interactive story. Register MBS separately from the nine starter assets. At research stage its absent GLB carries a null starter hash, and public counts follow available exhibits. Use one enlarged bridge bearing and a separately scaled underwater pool connection to teach how a continuous roof experience accommodates tower movement. A later levelling stop treats long-term settlement. Gate A belongs to the user for this revision. [Research-start decision](../content/workflow/approval-evidence.md) · [Drawing and build brief](briefs/mbs-BUILD-BRIEF.md)

## 1 December 2026 · The Marina Bay Sands working exhibit
The user’s “Approve” covers the sourced `mbs-r1` visual brief at `c011f09`. The model and the phone chapter use the same numbered parts and share the learner’s movement state. The bridge bearing and the pool joint occupy different drawings, with fixed cameras during comparisons. The 2050 inspection is an explicitly imagined exercise about the original structure. Each historic date removes the building from the view. The catalogue receives separate public lists for accepted and in-review projects. A first-time candidate can be tried before the visitor-facing Detailed count changes. [Research decision](../content/workflow/approval-evidence.md) · [Product review](briefs/mbs-GATE-B.md)

## 1 December 2026 · Marina Bay Sands accepted as exhibit ten

The user replied “Accept” to `mbs-r1` at `9e3eb0ad11038f5b59352be3cc659cca3afc0090`. This promotes Marina Bay Sands to Detailed alongside the nine previously accepted exhibits. The marker, 3D model and illustrated chapter retain the reviewed scope. Both workflow registers have no active project. Whole-app release and publication each require a separate decision. [User’s Gate B decision](../content/workflow/approval-evidence.md) · [Accepted build](briefs/mbs-GATE-B.md)
