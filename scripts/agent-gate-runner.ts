import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { linkSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import {
  checks,
  finalDecision,
  findings,
  readReport,
  reportExists,
  reportSchema,
  researchPackage,
  reviewPair,
  type ResearchPackage,
  type ReviewRole,
  type ReportHashes,
} from '../packages/workflow/agent-gate';

const instructions: Record<ReviewRole, string> = {
  evidence:
    'Audit engineering facts, chronology, sources, independence, applicability, publication and reuse terms. Open the cited primary sources and verify substantive claims against their locators. Record specific findings with links or page/section identifiers.',
  experience:
    'Review the entire package against the actual starter and project standard. Check what each visitor will see and do, every drawing-key number and visible part, construction states, era claims, schematic geography, accessibility, return navigation, budgets and acceptance tests. Inspect the storyboard itself.',
  authorisation:
    'Read the entire package and both completed reviewer reports. Reconcile their findings and limitations, verify that every release-blocking issue was resolved, and decide whether this exact revision is ready for detailed modelling. Identify at least two concrete checks you made yourself.',
};

async function invoke(root: string, pkg: ResearchPackage, role: ReviewRole, hashes?: ReportHashes) {
  if (reportExists(root, pkg, role)) {
    readReport(root, pkg, role);
    return;
  }
  const scratch = mkdtempSync(join(tmpdir(), 'unseen-independent-review-'));
  try {
    const decisions =
      role === 'authorisation'
        ? (['authorise', 'request-changes'] as const)
        : (['approve', 'request-changes'] as const);
    const requested = z.strictObject({
      revision: z.literal(pkg.revision),
      digest: z.literal(pkg.digest),
      role: z.literal(role),
      decision: z.enum(decisions),
      summary: z.string(),
      findings,
      ...(hashes
        ? {
            review_hashes: z.strictObject({
              evidence: z.literal(hashes.evidence),
              experience: z.literal(hashes.experience),
            }),
          }
        : {}),
    });
    const schema = join(scratch, 'schema.json'),
      output = join(scratch, 'response.json');
    writeFileSync(schema, JSON.stringify(z.toJSONSchema(requested, { target: 'draft-7' })));
    const prompt = [
      'You are an independent ' +
        role +
        ' reviewer for UNSEEN Singapore working in a fresh read-only session.',
      'Read AGENTS.md, docs/ENGINEERING-MARVEL-STANDARD.md, docs/briefs/USER-EXPECTATIONS.md, docs/MARVEL-WORKFLOW.md, content/workflow/progress.json, and every listed package file.',
      JSON.stringify(pkg),
      instructions[role],
      ...(hashes
        ? [
            'Read ' +
              pkg.directory +
              '/evidence.json and ' +
              pkg.directory +
              '/experience.json. Their SHA-256 values are ' +
              JSON.stringify(hashes) +
              '.',
          ]
        : []),
      'Do not modify repository files or make external communications. Write your own findings in the structured response. Request changes for missing evidence, substantive mismatches, an inaccessible required input, or unresolved blockers. Use verified, resolved, limitation, or blocking for each finding. Approval is limited to this research revision.',
    ].join('\n');
    const child = spawn(
      'codex',
      [
        '--search',
        '--ask-for-approval',
        'never',
        'exec',
        '--sandbox',
        'read-only',
        '--ephemeral',
        '--json',
        '--output-schema',
        schema,
        '-o',
        output,
        '-',
      ],
      { cwd: root, stdio: ['pipe', 'pipe', 'inherit'] },
    );
    let thread: string | undefined;
    const finished = new Promise<void>((done, fail) => {
      child.on('error', fail);
      child.on('close', (code, signal) =>
        code === 0 ? done() : fail(Error(role + ' session failed: ' + (signal ?? code))),
      );
    });
    const lines = createInterface({ input: child.stdout });
    lines.on('line', (line) => {
      try {
        const event = JSON.parse(line);
        if (event.type === 'thread.started' && typeof event.thread_id === 'string')
          thread = event.thread_id;
      } catch {
        /* Only the CLI's structured thread-start event can supply the identity. */
      }
    });
    child.stdin.on('error', () => {}); // A missing CLI or closed pipe is reported by the process result.
    child.stdin.end(prompt);
    await finished;
    if (!thread) throw Error('No actual Codex thread ID returned for ' + role);
    const reply = requested.parse(JSON.parse(readFileSync(output, 'utf8')));
    const report = reportSchema.parse({ ...reply, agent: 'codex:' + thread });
    if (researchPackage(root, pkg.revision).digest !== pkg.digest)
      throw Error('Package changed while ' + role + ' was reading');
    const directory = join(root, pkg.directory);
    mkdirSync(directory, { recursive: true });
    const temp = join(directory, '.' + randomUUID() + '.tmp'),
      file = join(directory, role + '.json');
    try {
      writeFileSync(temp, JSON.stringify(report, null, 2) + '\n', { flag: 'wx', flush: true });
      // A concurrent or resumed run may have already recorded the decision.
      try {
        linkSync(temp, file);
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
      }
    } finally {
      rmSync(temp, { force: true });
    }
    readReport(root, pkg, role);
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

export async function runReviewers(root: string, pkg: ResearchPackage) {
  const attempts = await Promise.allSettled(checks.map((role) => invoke(root, pkg, role)));
  const failures = attempts.flatMap((attempt) =>
    attempt.status === 'rejected' ? [String(attempt.reason)] : [],
  );
  if (failures.length) throw Error(failures.join('\n'));
  await invoke(root, pkg, 'authorisation', reviewPair(root, pkg).hashes);
  finalDecision(root, pkg);
}
