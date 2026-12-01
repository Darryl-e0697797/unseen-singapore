'use client';
import { catalogueSources, type WorldState } from '@unseen/world';
import claims from '../../../../content/workflow/newater-claims.json';
import {
  deliverySteps,
  newaterExhibit,
  newaterLabels,
  newaterStop,
  tracerResult,
  type NewaterControls,
} from './newater-controls';
import './newater.css';

const publications = new Map(catalogueSources.map((s) => [s.source_id, s]));
const evidence = new Map(claims.claims.map((c) => [c.claim_id, c]));
const questions = [
  'What arrives at this inlet?',
  'Which tracer gets through?',
  'Where does the salt go?',
  'What changes in the light?',
  'Who receives the water?',
  'Why put a factory on a roof?',
  'Can you tell the story?',
];
const scales = [
  'Conventional train · schematic section',
  'First membrane · enlarged specimen',
  'RO membrane · enlarged specimen',
  'UV chamber · enlarged specimen',
  'Delivery routes · diagrammatic distances',
  'Changi · separate schematic section',
  'Treatment train · illustrative equipment',
];
const teachBack = [
  [
    'Why can a chipmaker take a dedicated supply?',
    'It needs high-quality water for industrial use. A dedicated NEWater network serves customers such as wafer fabrication plants.',
    'newater-industry',
  ],
  [
    'Why does the household route include a waterworks?',
    'NEWater blends with raw reservoir water. A waterworks treats that blend before it reaches a home.',
    'newater-reservoir',
  ],
  [
    'What happens to dissolved salt?',
    'It can pass the first membrane. Reverse osmosis leaves much of it in the concentrate along with some water. UV acts on remaining microorganisms.',
    'newater-ro',
  ],
] as const;
function Reference({ id }: { id: string }) {
  const item = publications.get(id)!;
  return (
    <a href={item.url} target="_blank" rel="noreferrer">
      {item.title} ↗
    </a>
  );
}
function Trail({
  steps,
  active,
  tone = 'water',
}: {
  steps: string[];
  active: number;
  tone?: string;
}) {
  return (
    <ol className={'newater-trail ' + tone} aria-label="Water path">
      {steps.map((s, i) => (
        <li key={s} aria-current={i === active ? 'step' : undefined}>
          {s}
        </li>
      ))}
    </ol>
  );
}
export default function NewaterJourney({
  value,
  onChange,
  onStop,
  onStage,
  onVariant,
  onMap,
  onPresent,
  year,
  mode,
  stage,
  reduceMotion,
}: {
  value: NewaterControls;
  onChange: (v: NewaterControls) => void;
  onStop: (i: number) => void;
  onStage: (i: number) => void;
  onVariant: (kind: 'conventional' | 'integrated') => void;
  onMap: () => void;
  onPresent: () => void;
  year: number;
  mode: WorldState['mode'];
  stage: number;
  reduceMotion: boolean;
}) {
  const focus = newaterStop(value, mode),
    stop = newaterExhibit.stops[focus];
  const labels = newaterLabels(value, mode, stage, year);
  const selected = labels.find(({ id }) => id === value.component);
  const update = (changes: Partial<NewaterControls>) =>
    onChange({ ...value, component: 0, ...changes });
  const construction = mode === 'construction' || value.roof === 'construction';
  const eraClaims =
    year === 2050 ? ['newater-outlook', 'newater-tradeoffs'] : ['newater-pilot', 'newater-review'];
  const cited = new Set(
    year === 2026
      ? [
          ...stop.claim_ids,
          ...(focus === 5 && construction ? newaterExhibit.stages[stage].claim_ids : []),
          ...(selected?.claim_ids ?? []),
        ]
      : eraClaims,
  );
  const choices =
    focus === 2 ? (['water', 'salt'] as const) : (['water', 'particle', 'salt'] as const);
  const destinations = (
    <div className="newater-choices" role="group" aria-label="Water destination">
      <button
        aria-pressed={value.destination === 'industry'}
        onClick={() => update({ destination: 'industry', deliveryStep: 0 })}
      >
        Chipmaker
      </button>
      <button
        aria-pressed={value.destination === 'home'}
        onClick={() => update({ destination: 'home', deliveryStep: 0 })}
      >
        Home via reservoir
      </button>
    </div>
  );
  const drawingKey = (
    <section className="tuas-drawing-key newater-key" aria-label="NEWater drawing key">
      <h4>What am I looking at?</h4>
      {labels.length ? (
        <>
          <p>Choose a number on the model or in the key.</p>
          <div>
            {labels.map((l) => (
              <button
                key={l.id}
                aria-pressed={selected?.id === l.id}
                onClick={() => update({ component: l.id })}
              >
                <b>{String(l.id).padStart(2, '0')}</b> {l.title}
              </button>
            ))}
          </div>
          <article aria-live="polite">
            {selected ? (
              <>
                <h4>
                  {String(selected.id).padStart(2, '0')} · {selected.title}
                </h4>
                <p>{selected.description}</p>
              </>
            ) : (
              <p>
                {labels.length} visible {labels.length === 1 ? 'part' : 'parts'} in this section.
              </p>
            )}
          </article>
        </>
      ) : (
        <p>This era predates NEWater. The blank base marks the absence of works.</p>
      )}
    </section>
  );
  return (
    <section className="dtss-journey newater-journey" aria-label="NEWater guided tour">
      <div className="dtss-tour-heading">
        <span>A second life for water</span>
        <b>{year === 2026 ? String(focus + 1).padStart(2, '0') + ' / 07' : year}</b>
      </div>
      {year === 2026 ? (
        <>
          <nav className="newater-stops" aria-label="NEWater teaching stops">
            {newaterExhibit.stops.map((s, i) => (
              <button key={s.id} aria-pressed={i === focus} onClick={() => onStop(i)}>
                {String(i + 1).padStart(2, '0')} {s.title}
              </button>
            ))}
          </nav>
          <span className="newater-scale">{scales[focus]}</span>
          <h3>{questions[focus]}</h3>
          <p>{stop.body}</p>
          {focus === 0 && (
            <>
              <Trail
                steps={['DTSS conveys', 'Reclamation treats', 'NEWater purifies']}
                active={2}
              />
              {destinations}
              <p role="status">
                {value.destination === 'industry'
                  ? 'A chipmaker can receive a dedicated industrial supply.'
                  : 'For a home, trace a reservoir blend and a further treatment step.'}
              </p>
              <button className="newater-action" onClick={() => onStop(4)}>
                Trace this delivery route ↗
              </button>
            </>
          )}
          {(focus === 1 || focus === 2) && (
            <>
              <div className="newater-choices" role="group" aria-label="Choose a tracer">
                {choices.map((tracer) => (
                  <button
                    key={tracer}
                    aria-pressed={value.tracer === tracer}
                    onClick={() => update({ tracer, advanced: false })}
                  >
                    {tracer === 'water'
                      ? 'Water'
                      : tracer === 'salt'
                        ? 'Dissolved salt'
                        : 'Suspended particle'}
                  </button>
                ))}
              </div>
              {focus === 2 && (
                <div className="newater-legend">
                  <span>Permeate → UV</span>
                  <span>Concentrate → leaves section</span>
                </div>
              )}
            </>
          )}
          {focus >= 1 && focus <= 3 && (
            <div className="newater-observation">
              <button
                className="newater-action"
                aria-pressed={value.advanced}
                onClick={() => update({ advanced: !value.advanced })}
              >
                {value.advanced
                  ? 'Return to the inlet'
                  : focus === 3
                    ? 'Pass through UV light'
                    : focus === 2
                      ? 'Follow the split'
                      : 'Step through the membrane'}
              </button>
              <p role="status">{tracerResult(value, focus)}</p>
              <label>
                <input
                  type="checkbox"
                  checked={value.motion && !reduceMotion}
                  disabled={reduceMotion}
                  onChange={(e) => update({ motion: e.target.checked })}
                />{' '}
                {reduceMotion ? 'Motion off · device preference' : 'Animate the tracer'}
              </label>
            </div>
          )}
          {focus === 3 && (
            <details className="newater-disclosure">
              <summary>How was it checked?</summary>
              <p>
                Bedok’s 2000 demonstration supported two years of assessment. Experts reviewed the
                evidence and in September 2002 the government accepted indirect potable use. PUB
                also reports ongoing laboratory monitoring across the NEWater system.
              </p>
              <Reference id="newater-decision-2002" /> · <Reference id="newater-annual-2026" />
            </details>
          )}
          {focus === 4 && (
            <>
              {destinations}
              {value.destination === 'industry' ? (
                <>
                  <Trail steps={['NEWater', 'Dedicated pipe', 'Chipmaker']} active={2} />
                  <p role="status">
                    Most NEWater serves industrial and cooling uses. This line ends at the
                    customer’s supply.
                  </p>
                </>
              ) : (
                <>
                  <div className="newater-choices" role="group" aria-label="Household route steps">
                    {deliverySteps.map((s, i) => (
                      <button
                        key={s}
                        aria-pressed={value.deliveryStep === i}
                        onClick={() => update({ deliveryStep: i })}
                      >
                        {i + 1} {s}
                      </button>
                    ))}
                  </div>
                  <Trail
                    steps={['NEWater', ...deliverySteps]}
                    active={value.deliveryStep + 1}
                    tone="blend"
                  />
                  <p role="status">
                    {
                      [
                        'Dry-period example. NEWater blends with raw water in the reservoir.',
                        'The waterworks treats water drawn from the blended reservoir.',
                        'Treated drinking water now reaches a household. Follow the whole dashed blue path back to the reservoir.',
                      ][value.deliveryStep]
                    }
                  </p>
                </>
              )}
              <p className="newater-note">
                Arrowheads show direction. Line widths and distances are schematic.
              </p>
            </>
          )}
          {focus === 5 && (
            <>
              <div className="newater-choices" role="group" aria-label="Changi construction states">
                {newaterExhibit.stages.map((s, i) => (
                  <button
                    key={s.title}
                    aria-pressed={construction && stage === i}
                    onClick={() => onStage(i)}
                  >
                    {s.title}
                  </button>
                ))}
              </div>
              {construction && (
                <div className="newater-observation">
                  <b>{newaterExhibit.stages[stage].accuracy_class} · Sembcorp project</b>
                  <p role="status">{newaterExhibit.stages[stage].body}</p>
                </div>
              )}
              <h4>Where does first filtration happen?</h4>
              <div className="newater-choices" role="group" aria-label="Compare feed designs">
                <button
                  aria-pressed={!construction && value.roof === 'conventional'}
                  onClick={() => onVariant('conventional')}
                >
                  Conventional feed
                </button>
                <button
                  aria-pressed={!construction && value.roof === 'integrated'}
                  onClick={() => onVariant('integrated')}
                >
                  CNF3 design
                </button>
              </div>
              {!construction && (
                <p role="status">
                  {value.roof === 'integrated'
                    ? 'Third Changi factory · under construction in 2026, scheduled for completion in 2028. First filtration is integrated into upstream treatment. Trace the lower membrane to reverse osmosis upstairs, then UV.'
                    : 'Conventional comparison · a separate first membrane sits in the NEWater train before RO and UV. The enlarged elements show the treatment order.'}
                </p>
              )}
              <p className="newater-note">
                Bedok closed in July 2024. PUB reported four operating factories in FY2025/26. CNF3
                is a separate project from the Sembcorp plant opened in 2010.
              </p>
            </>
          )}
          {focus === 6 &&
            teachBack.map(([q, answer, id]) => (
              <details className="newater-disclosure" key={id}>
                <summary>{q}</summary>
                <p>{answer}</p>
                <Reference id={evidence.get(id)!.evidence[0].source_id} />
              </details>
            ))}
          {drawingKey}
        </>
      ) : (
        <>
          <h3>
            {year === 2050
              ? 'How could more incoming water be recovered?'
              : year === 2000
                ? 'Bedok demonstrates the idea'
                : 'Before NEWater'}
          </h3>
          <p>
            {year === 2050
              ? 'Envisioned learning scenario. At a fixed feed, a greater recovery would put more water into the permeate branch and less into the concentrate. The membrane specimen illustrates that trade-off. Energy, maintenance and quality still matter.'
              : year === 2000
                ? 'A demonstration plant at Bedok tested the approach at a larger scale. These two enlarged membrane specimens explain the technology under study. The first two factories officially opened in 2003.'
                : year === 1958
                  ? 'In 1958, Singapore’s water supply relied on earlier sources. The first reclaimed-water feasibility studies lay ahead in the 1970s.'
                  : 'At independence in 1965, NEWater had yet to be developed. Its first feasibility study and the later Bedok demonstration belong to subsequent decades.'}
          </p>
          {drawingKey}
          {year === 2050 && (
            <div className="newater-observation">
              <button
                className="newater-action"
                aria-pressed={value.recovery}
                onClick={() => update({ recovery: !value.recovery })}
              >
                Compare recovery at the same feed
              </button>
              <p role="status">
                {value.recovery
                  ? 'Higher recovery gives a larger product stream and a smaller concentrate stream for the same feed.'
                  : 'Reference split. Some water crosses the membrane and some leaves with the concentrate.'}
              </p>
              <div
                className="newater-balance"
                data-higher={value.recovery}
                aria-label="Qualitative share of product and concentrate"
              >
                <span>Permeate</span>
                <span>Concentrate</span>
              </div>
              <small>Envisioned example · bar widths illustrate direction of change.</small>
            </div>
          )}
          <button className="newater-action" onClick={onPresent}>
            Explore the 2026 section
          </button>
        </>
      )}
      <label className="mrt-quality">
        <input
          type="checkbox"
          checked={value.low}
          onChange={(e) => onChange({ ...value, low: e.target.checked })}
        />{' '}
        Low graphics
      </label>
      <details className="newater-disclosure newater-evidence">
        <summary>Evidence for this view</summary>
        {[...cited].map((id) => {
          const c = evidence.get(id)!;
          return (
            <article key={id}>
              <p>{c.statement}</p>
              <small>
                {c.accuracy_class} · {c.limitations}
              </small>
              <ul>
                {c.evidence.map((e) => (
                  <li key={e.source_id}>
                    <Reference id={e.source_id} />
                    <small>{e.locator}</small>
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </details>
      <button className="mrt-map-return" onClick={onMap}>
        Back to Eastern water loop map ↗
      </button>
    </section>
  );
}
