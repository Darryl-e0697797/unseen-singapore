'use client';
import { useState, type ReactNode } from 'react';
import { catalogueSources, type WorldState } from '@unseen/world';
import ledger from '../../../../content/workflow/coast-claims.json';
import publications from '../../../../content/workflow/coast-sources.json';
import {
  initialCoast,
  coastCaption,
  coastPhase,
  coastExhibit,
  coastFrame,
  coastLabels,
  coastStop,
  coastTracePath,
  type CoastControls,
} from './coast-controls';
import CoastSection from './coast-section';
import './coast.css';

const claims = new Map(ledger.claims.map((c) => [c.claim_id, c]));
const sources = new Map([...catalogueSources, ...publications].map((p) => [p.source_id, p]));
const questions = [
  {
    question: 'Where can runoff go with the gate closed?',
    options: ['Open outlet', 'Pump route'],
    correct: 'Pump route',
    answer: 'A pump lifts inland water to sea while the direct passage stays closed.',
    retry: 'A closed gate blocks the direct outlet. Follow the pipe above it.',
  },
  {
    question: 'Which option puts a control site at each park drain?',
    options: ['12 park sites', '2 offshore sites'],
    correct: '12 park sites',
    answer: 'The shoreline wall option would need a gate and pumping provision at all 12 outlets.',
    retry: 'Two centralised sites serve the proposed offshore reservoir.',
  },
  {
    question: 'Which work does the pictured sand bund belong to?',
    options: ['Permanent shoreline', 'Temporary works'],
    correct: 'Temporary works',
    answer:
      'The bund encloses sand during preparation. The eventual shoreline is still under study.',
    retry: 'The ring of sand in the drawing belongs to the preparatory work area.',
  },
];
function Choice({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button type="button" aria-pressed={active} onClick={onClick}>
      {children}
    </button>
  );
}
function TeachBack() {
  const [answers, setAnswers] = useState<Record<number, string>>({});
  return (
    <section className="coast-quiz" aria-label="Check your understanding">
      <h4>Read the section</h4>
      {questions.map((q, i) => (
        <fieldset key={q.question}>
          <legend>{q.question}</legend>
          <div className="coast-choices">
            {q.options.map((o) => (
              <Choice
                key={o}
                active={answers[i] === o}
                onClick={() => setAnswers({ ...answers, [i]: o })}
              >
                {o}
              </Choice>
            ))}
          </div>
          {answers[i] && (
            <div className="coast-feedback" role="status">
              <CoastSection
                value={{ ...initialCoast, operation: 'pump', offshore: false }}
                stop={[2, 1, 3][i]}
                stage={i === 2 ? 2 : 0}
                year={2026}
              />
              <p>{answers[i] === q.correct ? q.answer : q.retry}</p>
            </div>
          )}
        </fieldset>
      ))}
    </section>
  );
}

type Props = {
  value: CoastControls;
  onChange: (v: CoastControls) => void;
  onStop: (n: number) => void;
  onStage: (n: number) => void;
  onMap: () => void;
  onPresent: () => void;
  year: number;
  mode: WorldState['mode'];
  stage: number;
  reduceMotion: boolean;
};
export default function CoastJourney({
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
  const focus = coastStop(value, mode, year),
    stop = coastExhibit.stops[focus];
  const past = year < 2026;
  const labels = coastLabels(coastFrame(value, mode, stage, year));
  const selected = labels.find((l) => l.id === value.component);
  const caption = coastCaption(value, focus, stage, year);
  const cited = new Set(
    past
      ? ['coast-history', 'coast-context']
      : [
          ...stop.claim_ids,
          ...(focus === 3 ? coastExhibit.stages[stage].claim_ids : []),
          ...(focus === 4 ? ['coast-climate', 'coast-models'] : []),
          ...(selected?.claim_ids ?? []),
        ],
  );
  function change(next: Partial<CoastControls>) {
    onChange({ ...value, component: 0, trace: false, ...next });
  }
  const phase = coastPhase(value, mode, stage, year);
  return (
    <section className="coast-journey" aria-label="Coastal resilience & Long Island guided tour">
      <nav className="coast-stops" aria-label="Coastal story stops">
        {coastExhibit.stops.map((s, i) => (
          <button
            key={s.id}
            aria-pressed={!past && i === focus}
            aria-label={`Stop ${i + 1}: ${s.title}`}
            onClick={() => onStop(i)}
          >
            {String(i + 1).padStart(2, '0')}
          </button>
        ))}
      </nav>
      <p className="coast-phase">{phase}</p>
      <h3>{past ? `${year} · Before the present scheme` : stop.title}</h3>
      {!past && <p>{stop.body}</p>}
      {past ? (
        <button type="button" onClick={onPresent}>
          Return to 2026
        </button>
      ) : (
        <>
          {focus === 0 && (
            <>
              <fieldset>
                <legend>Sea relative to inland water</legend>
                <div className="coast-choices">
                  <Choice active={!value.high} onClick={() => change({ high: false })}>
                    Sea lower
                  </Choice>
                  <Choice active={value.high} onClick={() => change({ high: true })}>
                    Sea higher
                  </Choice>
                </div>
              </fieldset>
              <fieldset>
                <legend>Rain in the catchment</legend>
                <div className="coast-choices">
                  <Choice active={!value.rain} onClick={() => change({ rain: false })}>
                    Rain off
                  </Choice>
                  <Choice active={value.rain} onClick={() => change({ rain: true })}>
                    Rain on
                  </Choice>
                </div>
              </fieldset>
            </>
          )}
          {focus === 1 && (
            <fieldset>
              <legend>Protection option</legend>
              <div className="coast-choices">
                <Choice active={!value.offshore} onClick={() => change({ offshore: false })}>
                  Park-edge wall
                </Choice>
                <Choice active={value.offshore} onClick={() => change({ offshore: true })}>
                  Raised land offshore
                </Choice>
              </div>
            </fieldset>
          )}
          {focus === 2 && (
            <>
              <fieldset>
                <legend>Which place?</legend>
                <div className="coast-choices">
                  <Choice active={!value.concept} onClick={() => change({ concept: false })}>
                    Marina Barrage reference
                  </Choice>
                  <Choice active={value.concept} onClick={() => change({ concept: true })}>
                    Long Island concept
                  </Choice>
                </div>
              </fieldset>
              <fieldset>
                <legend>Water passage</legend>
                <div className="coast-choices">
                  {(['gravity', 'hold', 'pump'] as const).map((op, i) => (
                    <Choice
                      key={op}
                      active={value.operation === op}
                      onClick={() => change({ operation: op })}
                    >
                      {['Gravity discharge', 'Hold', 'Pump discharge'][i]}
                    </Choice>
                  ))}
                </div>
              </fieldset>
            </>
          )}
          {focus === 3 && (
            <fieldset>
              <legend>Investigation and planned works</legend>
              <div className="coast-choices">
                {coastExhibit.stages.map((s, i) => (
                  <Choice key={s.title} active={stage === i} onClick={() => onStage(i)}>
                    {s.title}
                  </Choice>
                ))}
              </div>
            </fieldset>
          )}
          {focus === 4 && (
            <fieldset>
              <legend>Waterfront choices · combine either or both</legend>
              <div className="coast-choices">
                <Choice active={value.access} onClick={() => change({ access: !value.access })}>
                  Public access
                </Choice>
                <Choice active={value.habitat} onClick={() => change({ habitat: !value.habitat })}>
                  Intertidal habitat
                </Choice>
              </div>
            </fieldset>
          )}
        </>
      )}
      <figure className="coast-reading">
        <CoastSection value={value} stop={focus} stage={stage} year={year} />
        <figcaption aria-live="polite">{caption}</figcaption>
      </figure>
      {!past && focus === 2 && (
        <p className="coast-note">
          {value.concept
            ? 'The proposed sites would manage water from a new reservoir. Their equipment and operating rules are still being studied.'
            : 'PUB considers rainfall, reservoir level and tide when operating Marina Barrage. The section shows the principle with exaggerated levels.'}
        </p>
      )}
      {!past && focus === 2 && value.concept && (
        <details className="coast-stewardship">
          <summary>What would an operator need?</summary>
          <p>
            If a pump were unavailable, the reservoir could hold incoming water temporarily.
            Engineers would need rainfall, incoming flow, storage levels and pump availability to
            size that buffer. They would also need access for inspection and maintenance. The design
            is under study.
          </p>
        </details>
      )}
      {!past && focus === 3 && (
        <p className="coast-note">
          As of 1 December 2026, land investigation is underway. Marine preparation west of Bedok
          Jetty is scheduled from January 2027. East of the jetty it follows the 2029 Southeast
          Asian Games. Monitoring covers water quality, sediment, noise and dust.
        </p>
      )}
      {!past && year === 2026 && coastTracePath(value, focus).length > 0 && (
        <button
          className="coast-trace"
          type="button"
          disabled={reduceMotion}
          aria-pressed={value.trace && !reduceMotion}
          onClick={() => onChange({ ...value, trace: !value.trace })}
        >
          {reduceMotion
            ? 'Trace water · static arrows'
            : value.trace
              ? 'Pause trace'
              : 'Trace water'}
        </button>
      )}
      <section className="coast-key" aria-label="Coastal drawing key">
        <h4>What am I looking at?</h4>
        {labels.length ? (
          <>
            <div className="coast-key-items">
              {labels.map((l) => (
                <Choice
                  key={l.id}
                  active={selected?.id === l.id}
                  onClick={() => onChange({ ...value, component: l.id })}
                >
                  <span>{String(l.id).padStart(2, '0')}</span> {l.title}
                </Choice>
              ))}
            </div>
            <p aria-live="polite">
              {selected ? (
                <>
                  <strong>{selected.title}. </strong>
                  {selected.description}
                </>
              ) : (
                'Select a number on the model or choose its name here.'
              )}
            </p>
          </>
        ) : (
          <p>This dated view precedes the project’s structures.</p>
        )}
      </section>
      {focus === 4 && !past && (
        <>
          <p className="coast-note">
            What space would people need to reach the shore? Which water levels and habitat
            conditions would the design team need to check?
          </p>
          <TeachBack />
        </>
      )}
      <details className="coast-evidence">
        <summary>Evidence for this view</summary>
        {[...cited].map((id) => {
          const claim = claims.get(id)!;
          return (
            <article key={id}>
              <p>{claim.statement}</p>
              <small>
                {claim.accuracy_class} · {claim.limitations}
              </small>
              <ul>
                {claim.evidence.map((e) => {
                  const source = sources.get(e.source_id)!;
                  return (
                    <li key={e.source_id}>
                      <a href={source.url} target="_blank" rel="noreferrer">
                        {source.title}
                      </a>
                      <small>{e.locator}</small>
                    </li>
                  );
                })}
              </ul>
            </article>
          );
        })}
      </details>
      <label className="coast-low">
        <input
          type="checkbox"
          checked={value.low}
          onChange={(e) => onChange({ ...value, low: e.target.checked })}
        />{' '}
        Low graphics
      </label>
      <button type="button" className="coast-return" onClick={onMap}>
        ← Back to East Coast Park map
      </button>
    </section>
  );
}
