import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
import { projectIds } from '../world';

export const delegationFile = 'content/workflow/agent-delegations.json';
export const agentIdentity = z
  .string()
  .regex(
    /^(?:\/root(?:\/[a-z][a-z0-9_]*)*|codex:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/,
  );
const passage = z.strictObject({
  question: z.string().trim().min(1),
  quote: z.string().trim().min(1),
});
const digest = z.string().regex(/^[0-9a-f]{64}$/);
const scopeSchema = z
  .strictObject({
    project: z.enum(projectIds),
    revision: z.string().regex(/^[a-z]+-r[1-9][0-9]*$/),
    authors: z
      .array(agentIdentity)
      .min(1)
      .refine((ids) => new Set(ids).size === ids.length, 'Duplicate package author'),
    evidence_file: z.literal('content/workflow/approval-evidence.md'),
    delegation: passage,
    start: passage.extend({ predecessor_commit: z.string().regex(/^[0-9a-f]{40}$/) }),
    // Existing decisions issued before this registry can be adopted at their exact package and receipt.
    prior_receipt: z
      .strictObject({ package_sha256: digest, decision_sha256: digest, scope_sha256: digest })
      .optional(),
  })
  .refine(
    (scope) => scope.revision.startsWith(scope.project + '-r'),
    'Revision belongs to a different project',
  );

export const delegationRegistrySchema = z
  .strictObject({ version: z.literal(1), scopes: z.array(scopeSchema) })
  .superRefine(({ scopes }, ctx) => {
    const revisions = new Set<string>(),
      starts = new Map<string, string>();
    for (const scope of scopes) {
      if (revisions.has(scope.revision))
        ctx.addIssue({ code: 'custom', message: 'Duplicate delegation for ' + scope.revision });
      revisions.add(scope.revision);
      const key = JSON.stringify([scope.evidence_file, scope.start.question, scope.start.quote]);
      if (starts.has(key) && starts.get(key) !== scope.project)
        ctx.addIssue({
          code: 'custom',
          message: 'Different projects cannot reuse the same user start',
        });
      starts.set(key, scope.project);
    }
  });
export type DelegationRegistry = z.infer<typeof delegationRegistrySchema>;
export function readDelegations(root: string) {
  const registry = delegationRegistrySchema.parse(
    JSON.parse(readFileSync(join(root, delegationFile), 'utf8')),
  );
  for (const scope of registry.scopes) {
    const sections = readFileSync(join(root, scope.evidence_file), 'utf8').split(/^## /m);
    for (const { question, quote } of [scope.delegation, scope.start]) {
      if (!sections.some((s) => s.includes(question) && s.includes(quote)))
        throw Error('Missing scoped delegation evidence for ' + scope.revision);
    }
  }
  return registry;
}

export function lookupDelegation(root: string, revision: string) {
  const scope = readDelegations(root).scopes.find((scope) => scope.revision === revision);
  if (!scope) throw Error('No delegated research approval for ' + revision);
  return scope;
}
