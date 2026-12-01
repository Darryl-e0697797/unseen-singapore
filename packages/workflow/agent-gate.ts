import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
import type { Progress } from './index';
import { agentIdentity, lookupDelegation, type DelegationRegistry } from './delegations';

const sha = z.string().regex(/^[0-9a-f]{64}$/);
export const agentAuthorityFields = {
  authority: z.literal('independent-agents'),
  agent: agentIdentity,
  scope_sha256: sha.optional(),
  package_sha256: sha,
  decision_sha256: sha,
};

export const checks = ['evidence', 'experience'] as const;
export type ReviewRole = (typeof checks)[number] | 'authorisation';
export const findings = z
  .array(
    z.strictObject({
      area: z.string().trim().min(1),
      finding: z.string().trim().min(12),
      evidence: z.string().trim().min(4),
      disposition: z.enum(['verified', 'resolved', 'limitation', 'blocking']),
    }),
  )
  .min(2);
const sharedReport = z.strictObject({
  revision: z.string().min(1),
  digest: sha,
  agent: agentIdentity,
  summary: z.string().min(12),
  findings,
});
const review = sharedReport.extend({
  role: z.enum(checks),
  decision: z.enum(['approve', 'request-changes']),
});
const authorisation = sharedReport.extend({
  role: z.literal('authorisation'),
  decision: z.enum(['authorise', 'request-changes']),
  review_hashes: z.strictObject({ evidence: sha, experience: sha }),
});
export const reportSchema = z.discriminatedUnion('role', [review, authorisation]);
export type Report = z.infer<typeof reportSchema>;
export type ReportHashes = z.infer<typeof authorisation.shape.review_hashes>;
export const sha256 = (bytes: Buffer | string) => createHash('sha256').update(bytes).digest('hex');

export function researchPackage(root: string, revision: string) {
  const { project } = lookupDelegation(root, revision);
  const files = [
    `docs/briefs/${project}-BUILD-BRIEF.md`,
    `docs/briefs/${project}-RESEARCH.md`,
    `content/workflow/${project}-claims.json`,
    `content/workflow/${project}-sources.json`,
    `docs/briefs/${revision}-storyboard.svg`,
  ].map((path) => {
    const bytes = readFileSync(join(root, path));
    if (!bytes.length) throw Error('Empty research input: ' + path);
    return { path, sha256: sha256(bytes) };
  });
  const digest = sha256(JSON.stringify({ revision, files }));
  return {
    revision,
    files,
    digest,
    directory: `content/workflow/agent-reviews/${revision}/${digest}`,
  };
}
export type ResearchPackage = ReturnType<typeof researchPackage>;

export function readReport(root: string, pkg: ResearchPackage, role: ReviewRole) {
  const path = pkg.directory + '/' + role + '.json';
  const bytes = readFileSync(join(root, path));
  const result = reportSchema.parse(JSON.parse(bytes.toString('utf8')));
  if (result.revision !== pkg.revision || result.digest !== pkg.digest || result.role !== role)
    throw Error(role + ' report has a different role, revision or digest');
  if (lookupDelegation(root, pkg.revision).authors.includes(result.agent))
    throw Error(role + ' is a package author');
  if (
    result.decision === 'request-changes' ||
    result.findings.some((f) => f.disposition === 'blocking')
  )
    throw Error(role + ' requests changes: ' + result.summary);
  return { result, path, hash: sha256(bytes) };
}

export function reviewPair(root: string, pkg: ResearchPackage) {
  const evidence = readReport(root, pkg, 'evidence'),
    experience = readReport(root, pkg, 'experience');
  if (evidence.result.agent === experience.result.agent)
    throw Error('Two distinct reviewers are required');
  return {
    agents: [evidence.result.agent, experience.result.agent],
    hashes: { evidence: evidence.hash, experience: experience.hash },
  };
}

export function finalDecision(root: string, pkg: ResearchPackage) {
  const pair = reviewPair(root, pkg);
  const final = readReport(root, pkg, 'authorisation');
  if (final.result.role !== 'authorisation' || pair.agents.includes(final.result.agent))
    throw Error('The authoriser must be distinct from both reviewers');
  for (const role of checks)
    if (final.result.review_hashes[role] !== pair.hashes[role])
      throw Error('The authorisation was issued for a different ' + role + ' report');
  const { project, revision, authors, evidence_file, delegation, start } = lookupDelegation(
    root,
    pkg.revision,
  );
  return {
    authority: 'independent-agents' as const,
    scope_sha256: sha256(
      JSON.stringify({ project, revision, authors, evidence_file, delegation, start }),
    ),
    agent: final.result.agent,
    quote: final.result.summary,
    revision: pkg.revision,
    evidence_file: final.path,
    package_sha256: pkg.digest,
    decision_sha256: final.hash,
  };
}

type ProjectRow = Progress['projects'][number];

export function delegatedRecordErrors(
  row: ProjectRow,
  registry: DelegationRegistry,
  predecessor?: ProjectRow,
) {
  const decision = row.research_approval;
  const scoped = registry.scopes.find(
    (scope) => scope.project === row.project_id && scope.revision === row.research_revision,
  );
  if (
    scoped &&
    row.stage !== 'queued' &&
    (row.start_authorisation?.quote !== scoped.start.quote ||
      row.start_authorisation?.evidence_file !== scoped.evidence_file ||
      !predecessor ||
      predecessor.stage !== 'accepted' ||
      predecessor.accepted_build_commit !== scoped.start.predecessor_commit)
  )
    return [
      row.project_id +
        ': registered scope requires the matching human start and accepted predecessor commit',
    ];
  const approved = ['building', 'awaiting-acceptance', 'accepted'].includes(row.stage);
  if (scoped && approved && (!decision || !('authority' in decision)))
    return [row.project_id + ': named delegated Gate A decision missing'];
  if (decision && 'authority' in decision && (!scoped || !approved))
    return [row.project_id + ': delegated authority is outside its revision or stage'];
  for (const record of [row.acceptance, row.start_authorisation, decision]) {
    if (record && !('authority' in record) && record.evidence_file.includes('agent-reviews/'))
      return [row.project_id + ': agent research reports cannot supply a user decision'];
  }
  return [];
}

export function verifyDelegatedRecord(root: string, row: ProjectRow) {
  const recorded = row.research_approval;
  if (!recorded || !('authority' in recorded)) return;
  const scope = lookupDelegation(root, recorded.revision ?? '');
  if (row.research_revision !== scope.revision || row.project_id !== scope.project)
    throw Error('Delegated approval belongs to a different project or revision');
  const pkg = researchPackage(root, scope.revision);
  const expected = finalDecision(root, pkg);
  for (const key of Object.keys(expected) as Array<keyof typeof expected>) {
    if (
      key === 'scope_sha256' &&
      recorded.scope_sha256 === undefined &&
      scope.prior_receipt?.package_sha256 === expected.package_sha256 &&
      scope.prior_receipt.decision_sha256 === expected.decision_sha256 &&
      scope.prior_receipt.scope_sha256 === expected.scope_sha256
    )
      continue;
    if (recorded[key] !== expected[key]) throw Error('Delegated Gate A record differs at ' + key);
  }
}

export function reportExists(root: string, pkg: ResearchPackage, role: ReviewRole) {
  return existsSync(join(root, pkg.directory, role + '.json'));
}
