import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { projects, researchSources } from '../world';
import { programmeSchema, validateWorkflow, type Progress } from './index';
import { upgradesSchema, validateUpgrades } from './upgrades';
import { readDelegations } from './delegations';
import { sha256, verifyDelegatedRecord } from './agent-gate';

export function workflowErrors(
  root: string,
  progress: Progress,
  target?: string,
  catalog = projects,
) {
  const has = (path: string) => existsSync(join(root, path));
  const read = (path: string) => readFileSync(join(root, path));
  const json = (path: string) => JSON.parse(read(path).toString('utf8'));
  const names = readdirSync(join(root, 'content/workflow'));
  const ledgers = names
    .filter((f) => f.endsWith('-claims.json'))
    .map((f) => json('content/workflow/' + f));
  const sources = names
    .filter((f) => f.endsWith('-sources.json'))
    .flatMap((f) => json('content/workflow/' + f));
  const programme = programmeSchema.parse(json('content/workflow/programme.json'));
  const errors = validateWorkflow(
    progress,
    ledgers,
    [...researchSources, ...sources],
    catalog,
    programme,
    readDelegations(root),
  );
  const expansion = programme.follow_on;
  if (
    expansion &&
    (!has(expansion.request.evidence_file) ||
      !read(expansion.request.evidence_file).toString('utf8').includes(expansion.request.quote))
  )
    errors.push('Follow-on programme request missing from evidence file');
  for (const p of progress.projects) {
    try {
      verifyDelegatedRecord(root, p);
    } catch (error) {
      errors.push(String(error));
    }
    for (const evidence of [p.research_approval, p.acceptance, p.start_authorisation].filter(
      (e) => e !== null,
    )) {
      if ('authority' in evidence) continue; // The JSON report is checked by its parsed decision and digest.
      if (
        !has(evidence.evidence_file) ||
        !read(evidence.evidence_file).toString('utf8').includes(evidence.quote)
      )
        errors.push(`${p.project_id}: approval quotation missing from evidence file`);
    }
    if (['queued', 'researching', 'awaiting-research-approval'].includes(p.stage)) {
      const model = `apps/web/public/models/world-${p.project_id}.glb`;
      if (p.baseline_model_sha256 === null) {
        if (has(model) || has(model + '.pack.gz'))
          errors.push(`${p.project_id}: new model must be absent before Gate A`);
      } else if (!has(model) || sha256(read(model)) !== p.baseline_model_sha256) {
        errors.push(`${p.project_id}: model changed before Gate A`);
      }
    }
  }
  const upgrades = upgradesSchema.parse(json('content/workflow/upgrades.json'));
  errors.push(...validateUpgrades(upgrades, progress));
  for (const row of upgrades.upgrades) {
    if (!has(row.brief) || sha256(read(row.brief)) !== row.brief_sha256)
      errors.push(`${row.revision}: approved brief changed`);
    for (const evidence of [row.start_authorisation, row.approval, row.acceptance].filter(
      (e) => e !== null,
    )) {
      if (
        !has(evidence.evidence_file) ||
        !read(evidence.evidence_file).toString('utf8').includes(evidence.quote)
      )
        errors.push(`${row.revision}: approval quotation missing`);
    }
  }
  if (target) {
    const p = progress.projects.find((p) => p.project_id === target);
    const approvedUpgrade = upgrades.upgrades.some(
      (r) => r.project_id === target && r.stage === 'building',
    );
    if (
      !approvedUpgrade &&
      (!p || p.stage !== 'building' || p.research_approval?.revision !== p.research_revision)
    )
      errors.push(`${target}: detailed build is not authorised; explicit Gate A approval required`);
  }
  return { errors, upgrades };
}
