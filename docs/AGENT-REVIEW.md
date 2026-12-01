# Independent Gate A review for registered research revisions

The first registered revision is the transmission cable tunnels brief, `power-r1`, under the 30 November 2026 instruction. Two agents review the same complete package. A third agent reads that package and both reports, records limitations and decides whether detailed modelling may begin. The approval applies to the transmission cable tunnels research revision. Gate B and the decision to start the next project belong to the user. [User mandate](../content/workflow/approval-evidence.md)

## Run the review

Finish the research dossier, visual brief, source register, claim ledger and storyboard, then set the active research row to `awaiting-research-approval` through the existing workflow. The following command launches the two reviewers in parallel and the authoriser after both pass. Run it from the private working project with the local, authenticated Codex CLI on the PATH. Each reviewer also reads the user expectations in `docs/briefs/USER-EXPECTATIONS.md`. The publication snapshots omit that private prompt record.

```sh
npm run gate:a -- run power-r1
npm run workflow:check -- power
```

Each reviewer runs in a fresh, read-only Codex session with web search available. The evidence reviewer checks primary publications, dates, applicability, reuse and qualifications. The experience reviewer checks the visitor journey, drawing key, storyboard, accessibility and acceptance tests. A third session reconciles the two reports and independently checks the complete brief. Each Codex CLI report takes its identity from the actual thread-start event. A missing session result or identity stops the transition.

The same checks support agents run directly by the interactive orchestrator. First collect the package digest and five file hashes. Have the two independent reviewers save their own JSON reports in the displayed directory. Read the two receipt hashes, then give the whole package and both reports to a separate authoriser. The final two commands verify the decisions and apply the transition.

```sh
npm run gate:a -- digest power-r1
npm run gate:a -- reviewers power-r1
npm run gate:a -- verify power-r1
npm run gate:a -- apply power-r1
npm run workflow:check -- power
```

## Review records

Reports live under `content/workflow/agent-reviews/<revision>/<package-sha256>/`. The files are `evidence.json`, `experience.json` and `authorisation.json`. All contain the exact `revision`, `digest`, `role`, session `agent`, `decision`, a reviewer-written `summary`, and a list of `findings`. Each finding gives an `area`, a concrete `finding`, an `evidence` locator and a `disposition` of `verified`, `resolved`, `limitation` or `blocking`. Each review needs at least two findings. Reviewers issue `approve` or `request-changes`. The authoriser issues `authorise` or `request-changes` and includes `review_hashes` for the exact bytes of both predecessor reports. Directly orchestrated agents use their actual canonical agent paths. The research author and storyboard author are excluded from all three review seats. [Record schema](../packages/workflow/agent-gate.ts) · [Registered scopes](../content/workflow/agent-delegations.json)

A substantive objection is recorded as a blocking finding or a request for changes. The runner preserves it and exits before advancing. Correct the affected package inputs and review the resulting digest afresh. Successful reports for the same digest survive interrupted runs. An existing final decision is idempotent. The apply command validates the complete first-build and upgrade registers before and after the proposed state change, serialises competing applications and atomically replaces the register. The accepted user decision for NEWater stays in its own record.

The normal validation and build paths recheck the five file hashes, each reviewer identity, both precursor receipts, the final report hash and the exact decision sentence. They establish consistency with the recorded files. Source quality and the truthfulness of a directly supplied agent identity still depend on the independent reviewers and orchestration history. The recorded signature is a content hash. [Workflow validator](../scripts/check-workflow.ts) · [Scoped regression tests](../tests/workflow-agent-gate.test.ts)

## Registering a later revision

Once the user accepts the predecessor and explicitly starts the next research project, add an entry to the versioned delegation register if the user’s mandate covers independent Gate A review. Each entry gives the project ID, named revision, identities of all package authors, and verbatim evidence for both the delegation and that project's start. Its predecessor commit must match the one the user accepted. Different projects require distinct start decisions. A later project may cite a standing review instruction alongside its own user authorisation to start. The new entry is data. The review commands accept its revision as their argument. [Delegation register](../content/workflow/agent-delegations.json) · [User decision history](../content/workflow/approval-evidence.md)

Gate A binds the same ordered five-file package and stores the scope fingerprint alongside each new decision. The first power approval predates this registry. Its entry preserves its previously recorded package and authorisation hashes, plus the fingerprint of its exact scope, so existing evidence continues to verify. A registered scope still needs all three decisions before it can advance. The modelling preflight also checks programme order, predecessor acceptance and the live registers.
