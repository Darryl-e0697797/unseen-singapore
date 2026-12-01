'use client';
import { catalogueSources, type WorldState } from '@unseen/world';
import ledger from '../../../../content/workflow/power-claims.json';
import {
  powerExhibit,
  powerLabels,
  powerStop,
  selectPowerPart,
  selectedPowerPart,
  type PowerControls,
  type PowerMilestone,
} from './power-controls';
import './power.css';

const evidence = new Map(ledger.claims.map((claim) => [claim.claim_id, claim]));
const publications = new Map(catalogueSources.map((source) => [source.source_id, source]));
const questions = [
  'Where would the work take place?',
  'Which parts leave and which stay?',
  'What carries the current?',
  'Which part needs renewing?',
  'What did each milestone measure?',
];
const scales = [
  'Illustrative street section',
  'Reconstructed construction sequence',
  'Enlarged cable specimen',
  'Permanent tunnel and replaceable cable',
  'Civil works and electrical commissioning',
];
const milestones: { id: PowerMilestone; title: string; copy: string; source: string }[] = [
  {
    id: 'civil',
    title: '2019 · Tunnel completion',
    copy: 'Construction began in 2012. SP reports that the original 40 km of civil tunnels were complete in 2019. The empty lined bay shows what the civil team delivered.',
    source: 'power-completion',
  },
  {
    id: 'circuits',
    title: 'FY2019/20 · Circuit commissioning',
    copy: 'By FY2019/20, SP reported seven transmission circuits installed and commissioned in the tunnels. One supported cable represents this separate electrical milestone.',
    source: 'power-commissioning',
  },
  {
    id: 'plan',
    title: 'October 2026 · National planning',
    copy: 'EMA reported about 50 km of cable tunnels across Singapore in October 2026. It was studying the feasibility of more than tripling tunnel length. The existing bay provides context for that study.',
    source: 'power-outlook',
  },
];
const eraCopy: Record<1958 | 1965 | 2000, string> = {
  1958: 'Pasir Panjang Power Station had opened in 1953. The street gives present-day geographic context as you look back to an earlier electricity system.',
  1965: 'Rural electrification had begun in 1963. In 1965, generating capacity at Pasir Panjang expanded. The street is an illustrative reference for the city above.',
  2000: 'The city already had an electricity grid. The featured transmission tunnel programme began construction in 2012. The street shows the setting before those works.',
};
const stageNames = ['Undisturbed ground', 'Excavate', 'Assemble a ring', 'Fit out the tunnel'];
const stagePurpose = [
  'Interpret the ground before excavation. On these works, engineers compared ground observations with how the tunnelling machines progressed.',
  'The cutterhead works at the face. The shield behind it protects the space where the permanent lining can be assembled.',
  'A checked, curved segment arrives behind the shield. Seat it in the matching gap to see how the pieces form a ring.',
  'The machine has moved on. The completed ring encloses the tunnel and the brackets carry the cable. Installation and electrical commissioning follow the civil works.',
];
function Choice({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button type="button" aria-pressed={pressed} onClick={onClick}>
      {children}
    </button>
  );
}
type Props = {
  value: PowerControls;
  onChange: (next: PowerControls) => void;
  onStop: (index: number) => void;
  onStage: (index: number) => void;
  onMap: () => void;
  onPresent: () => void;
  year: number;
  mode: WorldState['mode'];
  stage: number;
  reduceMotion: boolean;
};
export default function PowerJourney({
  value,
  onChange,
  onStop,
  onStage,
  onMap,
  onPresent,
  year,
  mode,
  stage,
  reduceMotion,
}: Props) {
  const focus = powerStop(value, mode, year);
  const stop = powerExhibit.stops[focus];
  const labels = powerLabels(value, mode, stage, year);
  const selected = labels.find((label) => label.id === selectedPowerPart(value, mode, year));
  const update = (changes: Partial<PowerControls>) =>
    onChange({ ...value, component: 0, ...changes });
  const milestone = milestones.find((m) => m.id === value.milestone)!;
  const cited = new Set(
    year === 2026
      ? [
          ...stop.claim_ids,
          ...(focus === 1 ? powerExhibit.stages[stage].claim_ids : []),
          ...(focus === 4 ? [milestone.source] : []),
          ...(selected?.claim_ids ?? []),
        ]
      : year === 2050
        ? ['power-future', 'power-renewal', 'power-outlook']
        : ['power-history', 'power-programme'],
  );
  const changeCable = (
    <>
      <div className="power-choices" role="group" aria-label="Cable renewal">
        <Choice pressed={!value.replacement} onClick={() => update({ replacement: false })}>
          Installed cable
        </Choice>
        <Choice pressed={value.replacement} onClick={() => update({ replacement: true })}>
          Replacement cable
        </Choice>
      </div>
      <p role="status" className="power-result">
        <strong>{value.replacement ? 'Replacement cable.' : 'Installed cable.'}</strong>{' '}
        {value.replacement
          ? 'The banded sample occupies the same bracket. The street and concrete lining stay in place.'
          : 'Find the cable on its bracket inside the lined space. Compare it with the replacement sample.'}
      </p>
    </>
  );
  return (
    <section className="power-journey" aria-label="Transmission cable tunnels guided tour">
      <header className="power-heading">
        <span>Transmission cable tunnels</span>
        <b>{year === 2026 ? String(focus + 1).padStart(2, '0') + ' / 05' : year}</b>
      </header>
      {year === 2026 ? (
        <>
          <nav aria-label="Transmission teaching stops" className="power-stops">
            {powerExhibit.stops.map((s, i) => (
              <Choice key={s.id} pressed={focus === i} onClick={() => onStop(i)}>
                {String(i + 1).padStart(2, '0')} {s.title}
              </Choice>
            ))}
          </nav>
          <p className="power-scale">{scales[focus]}</p>
          <h3>{questions[focus]}</h3>
          <p>{stop.body}</p>
          {focus === 0 && (
            <>
              <div className="power-choices" role="group" aria-label="Street comparison">
                <Choice pressed={!value.trench} onClick={() => update({ trench: false })}>
                  Reuse the tunnel
                </Choice>
                <Choice pressed={value.trench} onClick={() => update({ trench: true })}>
                  Open trench
                </Choice>
              </div>
              <p className="power-result" role="status">
                {value.trench
                  ? 'Open trench. The barriers mark a break in the street where crews reach a buried cable from above.'
                  : 'Reuse the tunnel. The road is continuous above the lined bay. Investing in the tunnel first can reduce road openings when the cable later needs renewal.'}
              </p>
              <details>
                <summary>Where does this fit in the grid?</summary>
                <p>
                  Transmission moves electricity in bulk. Distribution then carries it at lower
                  voltages to homes and businesses. This tunnel contains part of the transmission
                  system.
                </p>
              </details>
            </>
          )}
          {focus === 1 && (
            <>
              <div className="power-choices" role="group" aria-label="Tunnel construction states">
                {stageNames.map((title, i) => (
                  <Choice key={title} pressed={stage === i} onClick={() => onStage(i)}>
                    {title}
                  </Choice>
                ))}
              </div>
              <p className="power-result" role="status">
                <strong>{stageNames[stage]}.</strong> {stagePurpose[stage]}
              </p>
              {stage === 2 && (
                <div className="power-operation">
                  <button
                    type="button"
                    aria-pressed={value.seated}
                    onClick={() => update({ seated: !value.seated })}
                  >
                    {value.seated ? 'Lift the segment' : 'Seat the segment'}
                  </button>
                  <p aria-live="polite">
                    {value.seated
                      ? 'The segment sits in the gap. Compare the fitted piece with the previously completed ring.'
                      : 'The curved segment is clear of its matching gap. Number 03 follows this piece.'}
                  </p>
                  <label>
                    <input
                      type="checkbox"
                      checked={!reduceMotion && value.motion}
                      disabled={reduceMotion}
                      onChange={(e) => onChange({ ...value, motion: e.target.checked })}
                    />
                    {reduceMotion ? 'Motion off · device preference' : 'Animate segment seating'}
                  </label>
                </div>
              )}
            </>
          )}
          {focus === 2 && (
            <>
              <div className="power-choices" role="group" aria-label="Cable layers">
                {([6, 7, 8] as const).map((id) => (
                  <Choice
                    key={id}
                    pressed={value.layer === id}
                    onClick={() => onChange(selectPowerPart(value, id))}
                  >
                    {powerExhibit.components[id - 1].title}
                  </Choice>
                ))}
              </div>
              <p className="power-result" role="status">
                <strong>{powerExhibit.components[value.layer - 1].title}.</strong>{' '}
                {powerExhibit.components[value.layer - 1].description}
              </p>
              <p className="power-note">
                The enlarged end specimen omits intermediate layers. Use <b>Explode layers</b> to
                separate the three parts along the cable’s axis.
              </p>
            </>
          )}
          {focus === 3 && <>{changeCable}</>}
          {focus === 4 && (
            <>
              <div
                className="power-choices power-dates"
                role="group"
                aria-label="Transmission milestones"
              >
                {milestones.map((m) => (
                  <Choice
                    key={m.id}
                    pressed={m.id === value.milestone}
                    onClick={() => update({ milestone: m.id })}
                  >
                    {m.title}
                  </Choice>
                ))}
              </div>
              <p className="power-result" role="status">
                {milestone.copy}
              </p>
              <details>
                <summary>Which length does 40 km measure?</summary>
                <p>
                  The original project’s civil tunnels. The length of electrical cable is a separate
                  measure because a single passage can house multiple cables.
                </p>
              </details>
              <details>
                <summary>Which expansion was still under study?</summary>
                <p>
                  EMA was investigating more than tripling national tunnel length in October 2026.
                  Its announcement describes a feasibility study.
                </p>
              </details>
            </>
          )}
        </>
      ) : year === 2050 ? (
        <>
          <p className="power-scale">Envisioned · future renewal</p>
          <h3>Which part could a future team replace?</h3>
          <p>
            Use the same street and tunnel to test a possibility for 2050. Choose a cable state and
            watch which civil parts stay in place.
          </p>
          {changeCable}
        </>
      ) : (
        <>
          <p className="power-scale">Before the tunnel programme</p>
          <h3>Electricity in {year}</h3>
          <p>{eraCopy[year as keyof typeof eraCopy]}</p>
        </>
      )}
      {year !== 2026 && (
        <button className="power-present" type="button" onClick={onPresent}>
          Explore the 2026 section
        </button>
      )}
      <section aria-label="Transmission drawing key" className="power-key">
        <h4>What am I looking at?</h4>
        {labels.length > 0 ? (
          <>
            <p className="power-note">Select a number on the drawing or in the key.</p>
            <div className="power-key-items">
              {labels.map((part) => (
                <Choice
                  key={part.id}
                  pressed={selected?.id === part.id}
                  onClick={() => onChange(selectPowerPart(value, part.id))}
                >
                  <span>{String(part.id).padStart(2, '0')}</span> {part.title}
                </Choice>
              ))}
            </div>
            <article aria-live="polite">
              {selected ? (
                <>
                  <h5>
                    {String(selected.id).padStart(2, '0')} · {selected.title}
                  </h5>
                  <p>{selected.description}</p>
                </>
              ) : (
                <p>
                  {labels.length} visible {labels.length === 1 ? 'part' : 'parts'} in this view.
                </p>
              )}
            </article>
          </>
        ) : (
          <p>
            Undisturbed ground. Choose <b>Excavate</b> to see the first numbered part.
          </p>
        )}
      </section>
      <label className="power-quality">
        <input
          type="checkbox"
          checked={value.low}
          onChange={(e) => onChange({ ...value, low: e.target.checked })}
        />{' '}
        Low graphics
      </label>
      <details className="power-evidence">
        <summary>Evidence for this view</summary>
        {[...cited].map((id) => {
          const claim = evidence.get(id)!;
          return (
            <article key={id}>
              <p>{claim.statement}</p>
              <small>
                {claim.accuracy_class} · {claim.limitations}
              </small>
              <ul>
                {claim.evidence.map((ref) => {
                  const source = publications.get(ref.source_id)!;
                  return (
                    <li key={ref.source_id}>
                      <a href={source.url} target="_blank" rel="noreferrer">
                        {source.title} ↗
                      </a>
                      <small>{ref.locator}</small>
                    </li>
                  );
                })}
              </ul>
            </article>
          );
        })}
      </details>
      <button type="button" className="power-back" onClick={onMap}>
        ← Back to Singapore’s transmission network map
      </button>
    </section>
  );
}
