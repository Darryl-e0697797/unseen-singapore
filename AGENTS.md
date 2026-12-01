# UNSEEN Singapore — mandatory sequential build workflow

Read `docs/ENGINEERING-MARVEL-STANDARD.md`, `docs/briefs/USER-EXPECTATIONS.md`, `docs/MARVEL-WORKFLOW.md` and `content/workflow/progress.json` before any detailed marvel work. Follow `apps/web/AGENTS.md` for web changes.

The user explicitly approved implementation of a two-gate programme on 2026-09-14. This replaces the older instruction that research preparation was not an approval checkpoint.

- Read the dated milestones below and the live first-build and upgrade registers. Only one marvel may be active across both registers.
- Research the active marvel extensively and prepare its sourced visual build brief first.
- **Gate A:** stop for explicit user approval of the named research revision before detailed modelling. Implementation of the programme is not approval of a later research package.
- Run `npm run workflow:check -- <project-id>` before detailed modelling; it must pass. Never insert an approval on the user's behalf or change baseline hashes merely to bypass a failure.
- **Gate B:** present the working marvel, evidence, visual QA, tests, performance and limits. Wait for acceptance AND explicit authorisation before researching or building the next marvel.
- Material factual or visual-scope changes invalidate the approved baseline; revise the brief/revision and request approval before dependent modelling.
- Record actual user approval quotations and evidence in the register. Passing tests, silence and assistant completion are not consent.
- Preserve the normal Singapore overview and explicit return navigation. Leave the browser on that overview after testing unless the user asks otherwise.
- Update DEVLOG/DECISIONS and per-project research. Maintain source licensing and accuracy classifications.
- Do not generate LinkedIn materials until the complete app is accepted. Public deployment/posting require separate user authorisation.

Checks enforce record consistency, not engineering truth or cryptographic identity. The existing nine starter exhibits are legacy foundations, not nine accepted detailed builds. DTSS is grandfathered only for its recorded product acceptance; its schematic limitations remain.

- Every detailed exhibit must include “What am I looking at?”: a numbered drawing key, matching clickable on-model labels, and plain-language component purposes. Keep it keyboard-accessible, readable on mobile, and consistent with visible geometry. This is mandatory for future briefs and acceptance reviews.

- Post-Tekong release: use the exact public label “Future build” for the other four projects; highlight five detailed demos only after acceptance. Complete whole-app checks before captioned actual-app showcase capture. Prepare the requested GitHub open-source release with licensing/history review and ChatGPT Sites handoff; do not set up Vercel. See docs/FIVE-DEMO-RELEASE.md.

Current milestone (2026-09-15): user accepted Tekong reclamation-r1 after drawing-key standardisation. All five selected demos are accepted; no marvel is active. Proceed with the five-demo catalogue and whole-app release checks. Four deferred marvels remain Future build. This supersedes earlier awaiting-acceptance status in this document.

Latest user refinement (2026-09-15): label exhibit depth “Detailed” and “Simplified”, replacing “Detailed demo”/“Future build” in the interface. Keep all nine demos accessible; five are detailed and four introductory/simplified. Use compact counts and outlined badges beside project titles. This does not authorise additional detailed modelling or change acceptance records.

Current direction (2026-11-30): the user requested the remaining four full stories and prioritised preparing LinkedIn films using existing exhibits. The first five retain acceptance. The separate DTSS visual upgrade is awaiting Gate B in `content/workflow/upgrades.json`. The follow-on selection is Jurong Rock Caverns, NEWater, transmission cable tunnels and coastal resilience / Long Island, in the recorded order. Apply the two gates to each. Keep their Simplified badges until each detailed build qualifies. Marina Bay Sands is an editorial architecture subject. For the films and article see `social/engineering-stories/README.md`; public posting is a separate action.

Latest milestone (2026-11-30, after the revised films): the user accepted DTSS visual revision dtss-visual-r1 at candidate commit 04af175e7aa278a4262ba3292ec2772e67c2faa6. Jurong Rock Caverns is the sole active project. Its research and visual brief caverns-r1 is awaiting Gate A. See docs/briefs/caverns-BUILD-BRIEF.md and the live registers. The four follow-on exhibits still display Simplified.

Latest milestone (2026-11-30, after the Caverns Gate A decision): the user replied “Approve” to detailed modelling of caverns-r1. The Jurong Rock Caverns candidate is awaiting Gate B and is the sole active exhibit. The catalogue still counts five accepted Detailed exhibits. See docs/briefs/caverns-GATE-B.md. NEWater research starts after Caverns acceptance and explicit authorisation.

Latest milestone (2026-11-30, after Caverns Gate B). The user replied “Accept and authorise”, accepting caverns-r1 at 1a69c0fb615d8398759f2b8f7426133774e1528c and authorising NEWater research. Six exhibits are Detailed. NEWater remains Simplified and is the sole active project, awaiting Gate A on newater-r1. Review docs/briefs/newater-BUILD-BRIEF.md before any detailed modelling. Transmission cable tunnels and coastal resilience remain queued.

Latest milestone (2026-11-30, after NEWater Gate A). The user replied “Approve” to detailed modelling of newater-r1. Its working exhibit now awaits Gate B. Six accepted projects retain Detailed badges, with three Simplified. Transmission cable tunnels research requires acceptance of this candidate and explicit next-project authorisation. [Working review](docs/briefs/newater-GATE-B.md)

Latest milestone (30 November 2026, after NEWater Gate B). The user accepted newater-r1 at 7ae4633c1a361dbc5add1aa3db64a42c0d55eb80 and authorised transmission cable tunnels research. Seven exhibits are Detailed and two Simplified. For the power-r1 research gate, the user delegated evidence review, experience review and final research authorisation to different agents. Record their own decisions against the complete reviewed package before detailed work. Use the normal build preflight. Product acceptance, starting the subsequent project and publishing retain their existing gates. [Delegation](content/workflow/approval-evidence.md) · [Reviewer workflow](docs/AGENT-REVIEW.md)

Latest milestone (30 November 2026, after independent research approval). Two independent agents approved the full power-r1 research and visual package. A third agent authorised modelling of that exact revision. The transmission cable tunnels exhibit is awaiting Gate B and is the sole active project. Seven exhibits are accepted. Coastal resilience / Long Island research requires product acceptance and explicit next-project authorisation. [Build review](docs/briefs/power-GATE-B.md) · [Verifiable decisions](docs/AGENT-REVIEW.md)

Latest milestone (1 December 2026, after transmission cable tunnels Gate B). The user replied “Accept” to `power-r1` at `d1c28d3149783e56a6b34e2d588eea6bf333519a`. The catalogue lists eight Detailed exhibits and one Simplified. Coastal resilience / Long Island is queued pending explicit research-start authorisation. [Accepted build](docs/briefs/power-GATE-B.md) · [Decision record](content/workflow/approval-evidence.md)

Latest milestone (1 December 2026, after Long Island research-start authorisation). The user replied “Authorised” to beginning the coastal resilience / Long Island research brief. The sole active revision is `coast-r1`, awaiting the user’s Gate A decision. Eight exhibits are Detailed and coast remains Simplified. The research submission includes the dossier, visual brief, original storyboard, claim ledger and source register. [Coast brief](docs/briefs/coast-BUILD-BRIEF.md) · [Independent reviews](docs/briefs/coast-GATE-A-REVIEW.md) · [Decision record](content/workflow/approval-evidence.md)

Latest milestone (1 December 2026, after coastal Gate A). The user replied “Approve,” to the named five-file research revision `coast-r1`. The working coastal exhibit is the sole active project and awaits the user’s Gate B acceptance. The atlas lists eight Detailed exhibits and one Simplified. [Working review](docs/briefs/coast-GATE-B.md) · [User decision](content/workflow/approval-evidence.md)

Latest milestone (1 December 2026, after coastal Gate B). The user replied “Accept” to `coast-r1` at `2db4c8619668ac9c779644d884d11c26c0f6edfd` as the ninth Detailed exhibit. All nine exhibits have product acceptance. Neither register has an active project. The accepted local catalogue and phone reading list include the coastal story. Whole-app release and publication retain their own gates. [Accepted build](docs/briefs/coast-GATE-B.md) · [Decision record](content/workflow/approval-evidence.md)

Latest milestone (1 December 2026, after Marina Bay Sands research-start authorisation). All nine existing exhibits have Gate B acceptance. Marina Bay Sands is the proposed tenth. Its sole active revision, `mbs-r1`, goes to the user for personal Gate A approval following independent evidence and experience review. MBS had no starter GLB. Keep the accepted catalogue at nine through this research stage. [Visual brief](docs/briefs/mbs-BUILD-BRIEF.md) · [Independent review](docs/briefs/mbs-GATE-A-REVIEW.md) · [Research-start evidence](content/workflow/approval-evidence.md)

Latest milestone (1 December 2026, after Marina Bay Sands Gate A). The user replied “Approve” to the named five-file research revision `mbs-r1` at `c011f09`. Marina Bay Sands is the sole active exhibit and awaits personal Gate B acceptance. Nine exhibits retain Detailed status. The new tenth exhibit is accessible as **In review** on the atlas and through the independent illustrated reading route. [Working build review](docs/briefs/mbs-GATE-B.md) · [User’s research decision](content/workflow/approval-evidence.md)

Latest milestone (1 December 2026, after Marina Bay Sands Gate B). The user replied “Accept” to `mbs-r1` at `9e3eb0ad11038f5b59352be3cc659cca3afc0090`. All ten exhibits have Gate B acceptance and are Detailed in the local catalogue. The first-build and upgrade registers have no active project. Whole-app release and public posting retain separate authorisation. [Accepted exhibit](docs/briefs/mbs-GATE-B.md) · [Decision record](content/workflow/approval-evidence.md)
