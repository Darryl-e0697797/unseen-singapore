import { readFileSync, renameSync, rmSync, writeFileSync, realpathSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { lookupDelegation } from '../packages/workflow/delegations';
import { projects } from '../packages/world';
import { progressSchema } from '../packages/workflow';
import { workflowErrors } from '../packages/workflow/check-files';
import {
  finalDecision,
  researchPackage,
  reviewPair,
  sha256,
} from '../packages/workflow/agent-gate';
import { runReviewers } from './agent-gate-runner';

function state(root: string, revision: string, catalog = projects) {
  const path = join(root, 'content/workflow/progress.json');
  const original = readFileSync(path, 'utf8');
  const progress = progressSchema.parse(JSON.parse(original));
  const scope = lookupDelegation(root, revision);
  const row = progress.projects.find((p) => p.project_id === scope.project);
  if (!row || row.research_revision !== revision)
    throw Error('No active or recorded delegation for ' + revision);
  const { errors } = workflowErrors(root, progress, undefined, catalog);
  if (errors.length) throw Error(errors.join('\n'));
  if (row.research_approval && 'authority' in row.research_approval)
    return { path, original, progress, row, recorded: true };
  if (
    row.stage !== 'awaiting-research-approval' ||
    row.research_approval ||
    row.acceptance ||
    row.accepted_build_commit
  )
    throw Error(revision + ' must be awaiting research approval with no previous decision');
  return { path, original, progress, row, recorded: false };
}

export async function applyReview(root: string, revision: string, catalog = projects) {
  // A filesystem-local SQLite lock is released by the OS if a writer exits mid-transition.
  const { DatabaseSync } = await import('node:sqlite');
  const lock = new DatabaseSync(
    join(tmpdir(), 'unseen-gate-a-' + sha256(realpathSync(root)) + '.sqlite'),
  );
  try {
    lock.exec('PRAGMA busy_timeout = 5000; BEGIN IMMEDIATE');
    const { path, original, progress, row, recorded } = state(root, revision, catalog);
    if (recorded) return 'Already recorded ' + revision + ' at ' + row.stage;
    const pkg = researchPackage(root, revision);
    const decision = finalDecision(root, pkg);
    row.research_approval = {
      ...decision,
      date: new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Singapore' }).format(new Date()),
    };
    row.stage = 'building';
    const { errors } = workflowErrors(root, progress, row.project_id, catalog);
    if (errors.length) throw Error(errors.join('\n'));
    if (original !== readFileSync(path, 'utf8'))
      throw Error('Register changed during review application; retry');
    const temp = path + '.' + randomUUID() + '.tmp';
    try {
      writeFileSync(temp, JSON.stringify(progress, null, 2) + '\n', { flag: 'wx', flush: true });
      renameSync(temp, path);
    } finally {
      rmSync(temp, { force: true });
    }
    return revision + ' authorised by ' + decision.agent + ' for package ' + pkg.digest;
  } finally {
    lock.close();
  }
}

async function main() {
  const [command, revision, ...extra] = process.argv.slice(2);
  if (
    extra.length ||
    !['digest', 'reviewers', 'verify', 'apply', 'run'].includes(command) ||
    !revision
  )
    throw Error('Usage: npm run gate:a -- <digest|reviewers|verify|apply|run> <revision>');
  const root = process.cwd();
  const pkg = researchPackage(root, revision);
  if (command === 'digest') return { ...pkg, authors: lookupDelegation(root, revision).authors };
  if (command === 'reviewers') return reviewPair(root, pkg);
  if (command === 'verify') return finalDecision(root, pkg);
  if (command === 'run' && !state(root, revision).recorded) await runReviewers(root, pkg);
  return applyReview(root, revision);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href)
  main()
    .then((value) =>
      console.log(typeof value === 'string' ? value : JSON.stringify(value, null, 2)),
    )
    .catch((error) => {
      console.error(error instanceof Error ? error.message : String(error));
      process.exitCode = 1;
    });
