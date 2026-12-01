import { writeFileSync } from 'node:fs';
import { eras, notebooks, projects, catalogueSources } from '../packages/world';
import coastResearchSources from '../content/workflow/coast-sources.json';

const publications = [...catalogueSources, ...coastResearchSources];
const source = (id: string) => {
  const s = publications.find((s) => s.source_id === id)!;
  return `[${s.organisation}: ${s.title}](${s.url})`;
};
const links = (ids: string[]) => ids.map(source).join(' · ');
const out = [
  `# UNSEEN Singapore — Engineering atlas\n\nThe original atlas covers research through 14 September 2026. The Caverns, NEWater and transmission cable tunnel sections include the 30 November 2026 detailed reviews. The East Coast and Long Island research was refreshed on 1 December 2026. The Marina Bay Sands chapter follows the original hotel and SkyPark. The atlas covers ${projects.length} subjects, ${projects.reduce((n,p) => n + p.chapters.length,0)} sourced chapters, ${Object.values(notebooks).flat().length} notebook entries and ${projects.reduce((n,p) => n+p.snapshots.length,0)} dated snapshots. Prepared for the interactive explorer at /explore.\n\n## Executive synthesis\n\nSingapore’s engineering story is a set of connected decisions: move water toward reclamation; fit rail into an occupied city; create ground that can support an automated port; reuse water through qualified treatment barriers; coordinate reservoir drainage with the tide; trade sand demand against the operating responsibilities of a polder; consider coastal protection alongside inland drainage; and use underground space to conserve land and support renewal. The exhibits begin with what each system does, then unpack how construction and planning make that outcome possible.\n\nThe 2050 view is a horizon for distinct targets and scenarios. Master Plan 2025 guides development over roughly 10–15 years; it is not a single “2050 masterplan” promising completion of every project. ${links(['ura-masterplan', 'ura-longterm'])}\n\n## Method and evidence boundaries\n\nPrimary agency and infrastructure-owner material, an archived project briefing, and public engineering publications were prioritised. NLB provides historical synthesis. Each chapter retains its source IDs; notebook entries separate documented context from our explanatory planning questions. No agency images, CAD, exact buried alignments or restricted operating data were imported. Natural Earth is public domain and used only for coarse orientation. Every engineering model is original schematic geometry.\n\nThis is a substantial first research atlas, not a complete archive of Singapore engineering, a contract reconstruction, or an independently peer-reviewed design assessment. Specific omissions include historical GIS coastlines, full station-by-station histories, approved construction programmes, detailed technical drawings, cost models, environmental assessment datasets and verified operating simulations.\n\n## Temporal coverage\n`,
];
for (const e of eras)
  out.push(`### ${e.label} — ${e.title}\n\n${e.body}\n\n${links(e.source_ids)}\n`);
out.push(
  '## All projects across time\n\n| Project | 1950s | 1965 | 2000 | 2026 | 2050 |\n|---|---|---|---|---|---|',
);
for (const p of projects)
  out.push(`| ${p.title} | ${p.snapshots.map((s) => s.status).join(' | ')} |`);
for (const p of projects) {
  out.push(
    `\n## ${p.title}\n\n**Now:** ${p.current_status}.\n\n**Reference measure:** ${p.metric.value} — ${p.metric.label}.\n\n${p.summary}\n\n${links(p.source_ids)}\n`,
  );
  if (p.project_id === 'mbs')
    out.push('The original SkyPark crosses the gaps between the three hotel towers. A sliding bridge bearing carries gravity load as one tower shifts. A flexible seal keeps the neighbouring pool shells watertight. Our enlarged sectional drawings let visitors compare these two jobs at the same movement state.\n');
  if (p.project_id === 'coast')
    out.push('At high tide, rain can collect behind a barrier. The coastal exhibit compares controls at twelve park outlets with two proposed sites around an offshore reservoir. Visitors can open the gate, hold rain inland or trace pumped water to sea. [Working build](../briefs/coast-GATE-B.md) · [Research and status](../briefs/coast-RESEARCH.md) · [Five-stop illustrated brief](../briefs/coast-BUILD-BRIEF.md)\n');
  if (p.project_id === 'power')
    out.push('The working cable tunnel story compares a street, a lined bay and an enlarged cable. The research reconciles different dates for civil completion and scopes the 40 km and 50 km figures. [Research with locators](../briefs/power-RESEARCH.md) · [Reviewed drawing](../briefs/power-r1-storyboard.svg) · [Working exhibit](../briefs/power-GATE-B.md)\n');
  if (p.project_id === 'newater')
    out.push('The working NEWater exhibit follows a water sample through three barriers and traces its destinations. A second scale shows the shared Changi footprint. [Research with page locators](../briefs/newater-RESEARCH.md) · [Working exhibit and review](../briefs/newater-GATE-B.md)\n');
  for (const [i, c] of p.chapters.entries())
    out.push(
      `### ${i + 1}. ${c.title}\n\n*${c.kind === 'documented' ? 'Documented public-source synthesis' : 'Interpretation grounded in the cited context'}*\n\n${c.body}\n\n${links(c.source_ids)}\n`,
    );
  out.push(
    '### Engineering notebook\n\nThe following are explanatory engineering and planning questions, not disclosed contract requirements. Sources are those cited above.\n',
  );
  for (const n of notebooks[p.project_id]) out.push(`**${n.title}**\n\n${n.body}\n`);
  out.push(
    '### Representative construction sequence\n\nIllustrative order; no actual durations or contractor package schedule are implied.\n',
  );
  const stages = ['newater', 'power', 'coast', 'mbs'].includes(p.project_id) && p.detailed_exhibit ? p.detailed_exhibit.stages : p.stages;
  for (const [i, s] of stages.entries()) out.push(`${i + 1}. **${s.title}.** ${s.body}`);
  out.push('\n### Dated milestones\n');
  for (const e of p.events)
    out.push(`- **${e.year}${e.target ? ' — target' : ''}:** ${e.title}. ${source(e.source_id)}`);
  out.push('\n### Era snapshots\n');
  for (const s of p.snapshots)
    out.push(
      `- **${s.year === 1958 ? '1950s / 1958' : s.year} — ${s.status}:** ${s.summary} ${links(s.source_ids)}`,
    );
  out.push(`\n**Geometry boundary:** ${p.location_note}\n`);
}
out.push(
  `## Verification ledger and discrepancies\n\n- **MRT opening:** use the MOT history’s November 1987 public opening. A date in a secondary passage of the LTA TBM article conflicts; it is not used to set the first-service milestone.\n- **DTSS Phase 2:** a 2023 excavation milestone is not operational commissioning. The current PUB page supplies the from-2027 phased commissioning statement.\n- **Tuas:** current MPA pages mix refreshed page dates with older forward-looking prose. The atlas avoids claiming a verified 2026 berth count and separates opening, full-capacity target and net-zero ambition.\n- **Long Island:** The 17 November update records land investigations since September 2026, schedules the first marine preparation west of Bedok Jetty from January 2027, and puts the eastern phase after the 2029 Games. The preparatory working areas and future land measure different things.\n- **Transmission tunnels:** use SP’s later FY2024/25 report for completed-in-2019 status, rather than promoting the older prospective programme to an as-built date.\n- **Master Plan history:** the first-plan date is documented in the accessible Master Plan 2019 written statement. A prior MP2025 document path was unavailable; it was not treated as evidence.\n- **Historical geometry:** chronology is sourced, but no time-specific coastline dataset has been cleared and imported. Markers change status; the context polygon does not claim to transform historically.\n- **2050:** all entries are scenarios or an explicitly attributed official target. Long Island has no invented shared 2050 completion date.\n\n## Source register\n`,
);
for (const s of publications)
  out.push(
    `### ${s.source_id}\n\n${source(s.source_id)}\n\n- Reliability: ${s.reliability_level}\n- Accessed: ${s.access_date}\n- Publication / update: ${s.publication_date ?? 'not stated'} / ${s.update_date ?? 'not stated'}\n- Reuse: ${s.licence}\n- Intended use: ${s.intended_use}\n- Notes: ${s.notes}\n`,
  );
writeFileSync('docs/research/ENGINEERING-ATLAS.md', out.join('\n').trimEnd() + '\n');
console.log('Wrote research atlas with source-level bibliography.');
