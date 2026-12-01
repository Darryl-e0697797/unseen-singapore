'use client';
import type { WorldState } from '@unseen/world';
import claims from '../../../../content/workflow/caverns-claims.json';
import extraSources from '../../../../content/workflow/caverns-sources.json';
import { researchSources } from '@unseen/world';
import { cavernsExhibit, cavernLabels, cavernStop, type CavernsControls } from './caverns-controls';
import './caverns.css';

const publications = new Map([...researchSources, ...extraSources].map((s) => [s.source_id, s]));
const evidence = new Map(claims.claims.map((c) => [c.claim_id, c]));
const questions = [
  'What can the surface do?',
  'What can a sample tell you?',
  'How do you make space inside rock?',
  'What are the two jobs of the wall?',
  'Was everything ready in 2014?',
  'Where did the excavated rock go?',
  'What would you ask at another site?',
];
const captions = [
  'Surface comparison and local section · different scales',
  'Enlarged specimen beside a representative rock face',
  'Reconstructed sequence · temporary works shown separately',
  'Enlarged cut face · qualitative, arrows show direction',
  'One representative chamber · dates refer to the whole project',
  'Enlarged material samples · separate from the Jurong Island site',
  'Land-use comparison · one representative chamber',
];
const specimens = [
  [
    'chip',
    'Excavated rock',
    'First, identify what came out of the ground. Rock type and condition influence what the material can become.',
  ],
  [
    'aggregate',
    'Prepared aggregate',
    'Prepare and test the pieces for their intended application. Samwoh also tested excavated rock in asphalt in a separate road trial.',
  ],
  [
    'concrete',
    'Structural concrete',
    'Some recovered rock became an ingredient in structural concrete at Samwoh Smart Hub. The building opened in 2022.',
  ],
] as const;

export default function CavernsJourney({
  value,
  onChange,
  onStop,
  onStage,
  onMap,
  onPresent,
  year,
  mode,
  stage,
}: {
  value: CavernsControls;
  onChange: (v: CavernsControls) => void;
  onStop: (i: number) => void;
  onStage: (i: number) => void;
  onMap: () => void;
  onPresent: () => void;
  year: number;
  mode: WorldState['mode'];
  stage: number;
}) {
  const focus = cavernStop(value, mode);
  const stop = cavernsExhibit.stops[focus];
  const labels = cavernLabels(value, mode, stage, year);
  const part = labels.find((l) => l.id === value.component);
  const update = (changes: Partial<CavernsControls>) =>
    onChange({ ...value, component: 0, ...changes });
  const sourceIds = new Set([
    ...stop.claim_ids,
    ...(part?.claim_ids ?? []),
    ...(focus === 2 ? cavernsExhibit.stages[stage].claim_ids : []),
  ]);
  return (
    <section className="dtss-journey caverns-journey" aria-label="Jurong Rock Caverns guided tour">
      <div className="dtss-tour-heading">
        <span>Inside the rock</span>
        <b>{String(focus + 1).padStart(2, '0')} / 07</b>
      </div>
      <nav className="dtss-stop-list cavern-stops" aria-label="Caverns teaching stops">
        {cavernsExhibit.stops.map((s, i) => (
          <button key={s.id} aria-pressed={focus === i} onClick={() => onStop(i)}>
            {String(i + 1).padStart(2, '0')} {s.title}
          </button>
        ))}
      </nav>
      {year === 2026 ? (
        <>
          <h3>{questions[focus]}</h3>
          <p>{stop.body}</p>
          {(focus === 0 || focus === 6) && (
            <div className="cavern-study">
              <div className="cavern-options" role="group" aria-label="Land use">
                <button aria-pressed={value.surface} onClick={() => update({ surface: true })}>
                  Surface storage
                </button>
                <button aria-pressed={!value.surface} onClick={() => update({ surface: false })}>
                  Storage in rock
                </button>
              </div>
              <p role="status">
                {value.surface
                  ? 'The hypothetical tanks occupy industrial land. The rock beneath them is intact.'
                  : 'The chamber holds the liquid. The shed above illustrates another possible industrial use of the surface.'}
              </p>
              {focus === 0 && (
                <p className="cavern-note">
                  JTC reports up to 1.47 million m³ of storage across the facility, about 130 m
                  beneath the seabed. The section compresses that vertical distance.
                </p>
              )}
            </div>
          )}
          {focus === 1 && (
            <div className="cavern-study">
              <button
                className="cavern-action"
                aria-pressed={value.matched}
                onClick={() => update({ matched: !value.matched })}
              >
                {value.matched ? 'Clear bedding match' : 'Match a bed to the face'}
              </button>
              <p role="status">
                {value.matched
                  ? 'Ochre marks the band on both specimens. The match illustrates how an engineer might compare observations at two scales.'
                  : 'Examine the separate specimen in front of the cut face, then highlight a corresponding bed.'}
              </p>
            </div>
          )}
          {focus === 2 && (
            <div className="cavern-study">
              <div
                className="cavern-stage-list"
                role="group"
                aria-label="Cavern construction sequence"
              >
                {cavernsExhibit.stages.map((s, i) => (
                  <button key={s.title} aria-pressed={i === stage} onClick={() => onStage(i)}>
                    <b>{i + 1}</b> {s.title}
                  </button>
                ))}
              </div>
              <p role="status">{cavernsExhibit.stages[stage].body}</p>
            </div>
          )}
          {focus === 3 && (
            <div className="cavern-study">
              <div className="cavern-options" role="group" aria-label="Wall function">
                <button
                  aria-pressed={!value.groundwater}
                  onClick={() => update({ groundwater: false })}
                >
                  Ground support
                </button>
                <button
                  aria-pressed={value.groundwater}
                  onClick={() => update({ groundwater: true })}
                >
                  Groundwater
                </button>
              </div>
              <p role="status">
                {value.groundwater
                  ? 'Blue marks water in the rock. Surrounding water pressure helps contain the amber liquid. The blue mark at the floor represents separate collection of seepage.'
                  : 'The ochre patch highlights local support on the roof. Ground observations guided decisions about which exposed areas needed stabilising.'}
              </p>
              {value.groundwater && (
                <label>
                  <input
                    type="checkbox"
                    checked={value.arrows}
                    onChange={(e) => update({ arrows: e.target.checked })}
                  />{' '}
                  Show inward arrows
                </label>
              )}
            </div>
          )}
          {focus === 4 && (
            <div className="cavern-study">
              <div className="cavern-options" role="group" aria-label="Handover year">
                {([2014, 2017] as const).map((year) => (
                  <button
                    key={year}
                    aria-pressed={value.handover === year}
                    onClick={() => update({ handover: year })}
                  >
                    {year}
                  </button>
                ))}
              </div>
              <div className="cavern-count" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((n) => (
                  <i key={n} className={n <= (value.handover === 2014 ? 2 : 5) ? 'filled' : ''} />
                ))}
              </div>
              <p role="status">
                {value.handover === 2014
                  ? '2 of 5 operational at the September 2014 opening. The operations and maintenance contract covered a phased handover.'
                  : '5 of 5 completed. JTC dates completion of the final three to 2017. The count describes delivery across the project.'}
              </p>
            </div>
          )}
          {focus === 5 && (
            <div className="cavern-study">
              <div className="cavern-options" role="group" aria-label="Material samples">
                {specimens.map(([id, title]) => (
                  <button
                    key={id}
                    aria-pressed={value.material === id}
                    onClick={() => update({ material: id })}
                  >
                    {title}
                  </button>
                ))}
              </div>
              <p role="status">{specimens.find(([id]) => id === value.material)![2]}</p>
            </div>
          )}
          {focus === 6 && (
            <div className="cavern-study">
              <button
                className="cavern-action"
                aria-expanded={value.explain}
                onClick={() => update({ explain: !value.explain })}
              >
                {value.explain ? 'Hide the example answer' : 'Compare your explanation'}
              </button>
              {value.explain && (
                <p>
                  Going underground kept industrial land available. Engineers read the bedding and
                  checked the rock as excavation advanced. Before reusing the material, they tested
                  it for a particular use. One documented destination was structural concrete at
                  Samwoh Smart Hub.
                </p>
              )}
            </div>
          )}
          <p className="cavern-scale">{captions[focus]}</p>
          <section className="tuas-drawing-key" aria-label="Caverns drawing key">
            <h4>What am I looking at?</h4>
            <p>Choose a number on the section or in the key.</p>
            <div>
              {labels.map((l) => (
                <button
                  key={l.id}
                  aria-pressed={part?.id === l.id}
                  onClick={() => update({ component: l.id })}
                >
                  <b>{String(l.id).padStart(2, '0')}</b> {l.title}
                </button>
              ))}
            </div>
            <article aria-live="polite">
              {part ? (
                <>
                  <h4>
                    {String(part.id).padStart(2, '0')} · {part.title}
                  </h4>
                  <p>{part.description}</p>
                </>
              ) : (
                <p>
                  {labels.length} visible {labels.length === 1 ? 'part' : 'parts'} in this view.
                </p>
              )}
            </article>
          </section>
        </>
      ) : (
        <div className="cavern-study">
          <h3>{year === 2050 ? 'Looking towards 2050' : 'Before the caverns'}</h3>
          <p>
            {year === 2050
              ? 'A possible further phase was discussed in 2007. Its eventual footprint and the facility’s operating state in 2050 are unconfirmed. The view shows a geological reference.'
              : 'JTC dates conceptual planning to 2001. This view shows geological context before the project, with the ground intact.'}
          </p>
          <button className="cavern-action" onClick={onPresent}>
            Explore the 2026 section
          </button>
        </div>
      )}
      <label className="mrt-quality">
        <input
          type="checkbox"
          checked={value.low}
          onChange={(e) => onChange({ ...value, low: e.target.checked })}
        />{' '}
        Low graphics
      </label>
      <details className="cavern-sources">
        <summary>Evidence for this view</summary>
        {[
          ...(year === 2026
            ? sourceIds
            : new Set([year === 2050 ? 'caverns-future' : 'caverns-planning'])),
        ].map((id) => {
          const c = evidence.get(id)!;
          return (
            <article key={id}>
              <p>{c.statement}</p>
              <small>
                {c.accuracy_class} · {c.limitations}
              </small>
              <ul>
                {c.evidence.map((e) => {
                  const s = publications.get(e.source_id)!;
                  return (
                    <li key={e.source_id}>
                      <a href={s.url} target="_blank" rel="noreferrer">
                        {s.title} ↗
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
      <button className="mrt-map-return" onClick={onMap}>
        Back to Jurong Island map ↗
      </button>
    </section>
  );
}
