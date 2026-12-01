'use client';

import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import type { Year } from '../../../../packages/world';
import ledger from '../../../../content/workflow/mbs-claims.json';
import publications from '../../../../content/workflow/mbs-sources.json';
import {
  goToMbsStop,
  initialMbs,
  inspectMbs,
  mbsAnswer,
  mbsCaption,
  mbsHistoryFor,
  mbsParts,
  mbsRoofParts,
  mbsStop,
  mbsStops,
  resetMbsMovement,
  type MbsControls,
} from './mbs-controls';
import MbsSection from './mbs-section';
import MbsLocator from './mbs-locator';
import './mbs.css';

type Props = {
  value: MbsControls;
  onChange: (value: MbsControls) => void;
  year: number;
  onYear: (year: Year) => void;
  onMap: () => void;
  onOverview: () => void;
  reduceMotion: boolean;
  onEnter3D?: () => void;
};

const years = [1958, 1965, 2000, 2026, 2050] as const;
const shortStops = ['Skyline', 'Bearing', 'Seal', 'Build', 'Pool edge'];
const stopText = [
  'Safdie split the hotel into three towers to keep views open through the site. A shared garden on the roof escapes the shade the towers would cast below. Can you find a bridge across a gap, then the projecting tip with no tower beneath it?',
  'Stand at the Tower 2 end of the bridge from Tower 1. Keep an eye on the two copper marks and the downward arrow as the tower-top seat slides.',
  'The main pool has three steel shells. The middle one sits over Tower 2, and its neighbours sit above the bridge spans. Follow the wet side of one joint as the right-hand shell moves.',
  'Building the SkyPark meant lifting steel into place. Building the pool meant testing a flexible connection. Choose one to follow the work at its own scale.',
  'An infinity pool needs a level overflow edge. Gradual, uneven settlement can change its elevation. Look under the shell, then identify the two parts that handle sideways movement.',
] as const;
const stopClaims = [
  ['mbs-place', 'mbs-architecture', 'mbs-plates', 'mbs-pool', 'mbs-use', 'mbs-expansion'],
  ['mbs-plates', 'mbs-bearing', 'mbs-drawing'],
  ['mbs-pool', 'mbs-bearing', 'mbs-drawing'],
  ['mbs-construction', 'mbs-test', 'mbs-commission', 'mbs-drawing'],
  ['mbs-levelling', 'mbs-use', 'mbs-bearing', 'mbs-pool'],
];

// Arrow keys activate a neighbouring option. Tab and Shift+Tab keep their native button behaviour.
function arrowKeys(event: KeyboardEvent<HTMLElement>) {
  if (
    !(event.target instanceof HTMLButtonElement) ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey
  )
    return;
  const buttons = Array.from(
    event.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'),
  );
  const index = buttons.indexOf(event.target);
  if (index < 0 || !buttons.length) return;
  let next: number;
  switch (event.key) {
    case 'ArrowRight':
    case 'ArrowDown':
      next = (index + 1) % buttons.length;
      break;
    case 'ArrowLeft':
    case 'ArrowUp':
      next = (index + buttons.length - 1) % buttons.length;
      break;
    case 'Home':
      next = 0;
      break;
    case 'End':
      next = buttons.length - 1;
      break;
    default:
      return;
  }
  event.preventDefault();
  event.stopPropagation();
  buttons[next].focus();
  buttons[next].click();
}

function Choice({
  pressed,
  onClick,
  children,
  roofPart,
}: {
  pressed: boolean;
  onClick: () => void;
  children: ReactNode;
  roofPart?: number;
}) {
  return (
    <button type="button" aria-pressed={pressed} data-mbs-roof-choice={roofPart} onClick={onClick}>
      {children}
    </button>
  );
}
function Group({
  label,
  children,
  primary = false,
}: {
  label: string;
  children: ReactNode;
  primary?: boolean;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="mbs-choices"
      data-mbs-primary={primary || undefined}
      onKeyDown={arrowKeys}
    >
      {children}
    </div>
  );
}

const sourceById = new Map(publications.map((source) => [source.source_id, source]));
const arupPages: Record<string, number> = {
  'mbs-place': 4,
  'mbs-history': 4,
  'mbs-ground': 12,
  'mbs-architecture': 8,
  'mbs-plates': 25,
  'mbs-bearing': 25,
  'mbs-construction': 28,
  'mbs-commission': 29,
  'mbs-scale': 30,
  'mbs-drawing': 25,
};
const safdiePaper =
  'https://architecture-history.org/library/AJ/Marina%20Bay%20Sands,%20Singapore.pdf';
function Evidence({ ids }: { ids: string[] }) {
  return (
    <details className="mbs-evidence">
      <summary>Evidence for this view</summary>
      {ledger.claims
        .filter((claim) => ids.includes(claim.claim_id))
        .map((claim) => (
          <article key={claim.claim_id} data-mbs-claim={claim.claim_id}>
            <h5>{claim.statement}</h5>
            <ul>
              {claim.evidence.map((item) => {
                const source = sourceById.get(item.source_id)!;
                const page =
                  item.source_id === 'mbs-arup-journal' ? arupPages[claim.claim_id] : undefined;
                const mirrorPage =
                  claim.claim_id === 'mbs-architecture'
                    ? 1
                    : claim.claim_id === 'mbs-construction'
                      ? 6
                      : ['mbs-levelling', 'mbs-test', 'mbs-future', 'mbs-drawing'].includes(
                            claim.claim_id,
                          )
                        ? 5
                        : 4;
                return (
                  <li key={item.source_id}>
                    <span>{item.locator} </span>
                    <a
                      href={source.url + (page ? '#page=' + page : '')}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {source.organisation}
                    </a>
                    {item.source_id === 'mbs-safdie-paper' && (
                      <>
                        {' '}
                        ·{' '}
                        <a
                          href={safdiePaper + '#page=' + mirrorPage}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Illustrated copy of Safdie’s paper
                        </a>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          </article>
        ))}
    </details>
  );
}

const questions = [
  { correct: 4, question: 'Which part carries the bridge while a tower moves?' },
  { correct: 6, question: 'Which part keeps the pool watertight as the shells move?' },
] as const;
function answerExplanation(correct: 4 | 6, chosen: 4 | 6) {
  const job =
    chosen === 4
      ? 'The bearing passes the bridge’s weight to the tower while the seat slides.'
      : 'The flexible underwater joint stays attached to both pool shells and keeps the water inside.';
  return correct === chosen ? 'Correct. ' + job : job + ' Try again.';
}

export function MbsJourney({
  value: v,
  onChange,
  year,
  onYear,
  onMap,
  onOverview,
  reduceMotion,
  onEnter3D,
}: Props) {
  const root = useRef<HTMLElement>(null);
  const [answers, setAnswers] = useState<Partial<Record<4 | 6, 4 | 6>>>({});
  const [lastAnswer, setLastAnswer] = useState<{ question: 4 | 6; chosen: 4 | 6 } | null>(null);
  const stop = mbsStop(v, year),
    history = mbsHistoryFor(year),
    future = year === 2050;
  const selected = mbsParts.find((p) => p.id === v.component);
  const keyParts = future ? mbsParts.filter((p) => p.id === 5 || p.id === 9) : mbsParts;
  const caption = mbsCaption(v, year);
  const focusControl = () =>
    requestAnimationFrame(() =>
      root.current
        ?.querySelector<HTMLButtonElement>('[data-mbs-primary] button[aria-pressed="true"]')
        ?.focus(),
    );
  const patch = (update: Partial<MbsControls>) => {
    setLastAnswer(null);
    onChange({ ...v, ...update });
  };
  const changeYear = (next: Year) => {
    if (year === next) return;
    setAnswers({});
    setLastAnswer(null);
    onChange({ ...initialMbs, low: v.low, focus: next === 2050 ? 4 : 0 });
    onYear(next);
  };
  const changeStop = (next: number) => {
    setLastAnswer(null);
    if (next !== stop) setAnswers({});
    onChange(goToMbsStop(v, next));
  };
  const inspect = (part: number, fromKey = false) => {
    const next = inspectMbs(v, part, year);
    setLastAnswer(null);
    if (next.focus !== v.focus) setAnswers({});
    onChange(next);
    if (
      fromKey &&
      (next.focus !== v.focus || next.workshop !== v.workshop || next.below !== v.below)
    )
      focusControl();
  };
  const reset = () => {
    setAnswers({});
    setLastAnswer(null);
    onChange(resetMbsMovement(v, year));
  };
  const takeAnswer = (question: 4 | 6, chosen: 4 | 6) => {
    setAnswers({ ...answers, [question]: chosen });
    setLastAnswer({ question, chosen });
    onChange(mbsAnswer(v, chosen));
  };
  const backToSkyline = () => {
    setAnswers({});
    setLastAnswer(null);
    onChange({ ...initialMbs, low: v.low });
    if (year !== 2026) onYear(2026);
    focusControl();
  };
  const reply =
    !history && !future && stop === 4 && lastAnswer?.chosen === v.answerPart
      ? answerExplanation(lastAnswer.question, lastAnswer.chosen)
      : '';
  const sources = history
    ? ['mbs-history', 'mbs-place']
    : future
      ? ['mbs-future', 'mbs-levelling']
      : [...new Set([...stopClaims[stop], ...(selected?.claims ?? [])])];
  return (
    <section
      className="mbs-journey"
      aria-label="Marina Bay Sands guided tour"
      data-mbs-journey=""
      data-focus={stop}
      data-year={year}
      data-reduced-motion={reduceMotion}
      ref={root}
    >
      {onEnter3D ? (
        <button type="button" className="mbs-enter" onClick={onEnter3D}>
          Enter 3D model
        </button>
      ) : (
        <header className="mbs-heading">
          <h2>How can one pool cross three moving towers?</h2>
        </header>
      )}
      <div className="mbs-era">
        <span className="mbs-field-title" aria-hidden="true">
          Atlas year
        </span>
        <Group label="Atlas year">
          {years.map((y) => (
            <Choice key={y} pressed={year === y} onClick={() => changeYear(y)}>
              {y === 2050 ? '2050 · Envisioned' : y}
            </Choice>
          ))}
        </Group>
      </div>
      {year === 2026 && (
        <div className="mbs-stops" role="group" aria-label="Story stops" onKeyDown={arrowKeys}>
          {mbsStops.map((name, i) => (
            <button
              key={name}
              type="button"
              aria-label={`${i + 1} ${name}`}
              title={name}
              aria-pressed={stop === i}
              onClick={() => changeStop(i)}
            >
              <b>{i + 1}</b>
              <span>{shortStops[i]}</span>
            </button>
          ))}
        </div>
      )}
      <div className="mbs-stop-intro">
        <h3>{history ? history[0] : future ? 'An inspection in 2050' : mbsStops[stop]}</h3>
        <p>
          {history
            ? history[1]
            : future
              ? 'Imagine inspecting the original pool if its supports had settled to different heights. Which feature would you examine to keep the overflow edge level? This exercise uses the existing section. Future settlement and operating conditions are unknown.'
              : stopText[stop]}
        </p>
      </div>
      {history && onEnter3D && <MbsLocator />}
      {!history && (
        <div className="mbs-actions">
          {future ? (
            <Group label="Choose a feature to inspect" primary>
              <Choice
                pressed={!v.below}
                onClick={() => patch({ focus: 4, answerPart: 0, below: false, component: 5 })}
              >
                Inspect the pool shell
              </Choice>
              <Choice
                pressed={v.below}
                onClick={() => patch({ focus: 4, answerPart: 0, below: true, component: 9 })}
              >
                Inspect the adjustable supports
              </Choice>
            </Group>
          ) : (
            <>
              {stop === 0 && (
                <>
                  <Group label="Skyline view" primary>
                    <Choice
                      pressed={v.roofPart === 0}
                      onClick={() => patch({ roofPart: 0, component: 0 })}
                    >
                      Bay view
                    </Choice>
                    <Choice
                      pressed={v.roofPart > 0}
                      onClick={() => patch({ roofPart: v.roofPart || 1, component: 0 })}
                    >
                      Trace the roof
                    </Choice>
                  </Group>
                  {v.roofPart > 0 && (
                    <div className="mbs-roof">
                      <span className="mbs-field-title">Follow the roof from north to south</span>
                      <Group label="Five roof portions">
                        {mbsRoofParts.map(([name], i) => (
                          <Choice
                            key={name}
                            roofPart={i + 1}
                            pressed={v.roofPart === i + 1}
                            onClick={() => patch({ roofPart: i + 1, component: 0 })}
                          >
                            {name}
                          </Choice>
                        ))}
                      </Group>
                    </div>
                  )}
                </>
              )}
              {(stop === 1 || stop === 2) && (
                <Group label="Tower movement" primary>
                  <Choice pressed={!v.shifted} onClick={() => patch({ shifted: false })}>
                    At rest
                  </Choice>
                  <Choice pressed={v.shifted} onClick={() => patch({ shifted: true })}>
                    One tower shifts
                  </Choice>
                </Group>
              )}
              {stop === 3 && (
                <>
                  <Group label="Build or test" primary>
                    <Choice
                      pressed={!v.workshop}
                      onClick={() => patch({ workshop: false, component: 0 })}
                    >
                      Lift a steel section
                    </Choice>
                    <Choice
                      pressed={v.workshop}
                      onClick={() => patch({ workshop: true, component: 0 })}
                    >
                      Test a pool joint
                    </Choice>
                  </Group>
                  {v.workshop ? (
                    <Group label="Workshop sample">
                      <Choice pressed={!v.tested} onClick={() => patch({ tested: false })}>
                        Sample at rest
                      </Choice>
                      <Choice pressed={v.tested} onClick={() => patch({ tested: true })}>
                        Move the sample
                      </Choice>
                    </Group>
                  ) : (
                    <Group label="Steel lift">
                      <Choice pressed={!v.raised} onClick={() => patch({ raised: false })}>
                        Assembled near the ground
                      </Choice>
                      <Choice pressed={v.raised} onClick={() => patch({ raised: true })}>
                        Raised to the roof
                      </Choice>
                    </Group>
                  )}
                </>
              )}
              {stop === 4 && (
                <Group label="View the pool edge" primary>
                  <Choice
                    pressed={!v.below && !v.answerPart}
                    onClick={() => patch({ below: false, answerPart: 0, component: 0 })}
                  >
                    At the overflow edge
                  </Choice>
                  <Choice
                    pressed={v.below && !v.answerPart}
                    onClick={() => patch({ below: true, answerPart: 0, component: 9 })}
                  >
                    Look below the edge
                  </Choice>
                </Group>
              )}
            </>
          )}
          <button type="button" className="mbs-reset" onClick={reset}>
            Reset movement
          </button>
        </div>
      )}
      <div className="mbs-section-wrap">
        <MbsSection value={v} year={year} onInspect={inspect} />
      </div>
      {future && v.component === 5 && (
        <p className="mbs-reading-note">
          The shell holds the water. To check how the rim can be levelled, look at what supports the
          shell.
        </p>
      )}
      {year === 2026 && (stop === 1 || stop === 2) && (
        <p className="mbs-reading-note">
          Schematic section. Movement is enlarged. The bearing and the pool detail each have their
          own scale.
        </p>
      )}
      {year === 2026 && stop === 0 && (
        <aside className="mbs-reading-note">
          <p>
            The north observation deck admits ticket holders. The infinity pool is for hotel guests.
          </p>
          <p>
            On the adjoining site, a separate hotel and arena were under construction in 2026. The
            original SkyPark spans three towers.
          </p>
        </aside>
      )}
      {year === 2026 && stop === 3 && (
        <aside className="mbs-reading-note">
          <p>
            {v.workshop
              ? 'Safdie documents a full-size joint movement test. Natare describes refining its seal after testing an enclosure and connector. The two accounts do not identify a shared test specimen.'
              : 'Arup records 14 major steel lifting assemblies. Roof steel erection finished in December 2009. The later cantilever vibration tests studied how people would experience the finished deck.'}
          </p>
        </aside>
      )}
      {year === 2026 && stop === 4 && (
        <section className="mbs-teach" aria-label="Test your understanding">
          <h4>Read the two details</h4>
          {questions.map(({ correct, question }) => (
            <fieldset key={correct}>
              <legend>{question}</legend>
              <div className="mbs-choices" onKeyDown={arrowKeys}>
                <Choice pressed={answers[correct] === 4} onClick={() => takeAnswer(correct, 4)}>
                  Find the bearing
                </Choice>
                <Choice pressed={answers[correct] === 6} onClick={() => takeAnswer(correct, 6)}>
                  Find the water seal
                </Choice>
              </div>
              {answers[correct] && (
                <p
                  className="mbs-feedback"
                  data-mbs-feedback-for={correct}
                  data-correct={answers[correct] === correct}
                >
                  {answerExplanation(correct, answers[correct])}
                </p>
              )}
            </fieldset>
          ))}
          <button type="button" className="mbs-text-action" onClick={backToSkyline}>
            Return to the skyline
          </button>
        </section>
      )}
      {!history && (
        <section className="mbs-key" aria-label="Marina Bay Sands drawing key">
          <h4>What am I looking at?</h4>
          <p>Select a number on the drawing or in the key to inspect that part.</p>
          <div className="mbs-key-grid">
            {keyParts.map((part) => (
              <button
                key={part.id}
                type="button"
                data-mbs-key={part.id}
                aria-pressed={v.component === part.id}
                onClick={() => inspect(part.id, true)}
              >
                <b aria-hidden="true">{part.id}</b>
                <span>
                  <span className="mbs-sr">{part.id} </span>
                  {part.title}
                </span>
              </button>
            ))}
          </div>
          {selected && (
            <div className="mbs-purpose" data-mbs-purpose={selected.id}>
              <h5>
                {selected.id} · {selected.title}
              </h5>
              <p>{selected.purpose}</p>
            </div>
          )}
        </section>
      )}
      {(history || future) && (
        <button type="button" className="mbs-text-action" onClick={backToSkyline}>
          Explore the 2026 skyline
        </button>
      )}
      <Evidence ids={sources} />
      {!onEnter3D && !history && (
        <label className="mbs-quality">
          <input
            type="checkbox"
            checked={v.low}
            onChange={(event) => patch({ low: event.target.checked })}
          />
          Low graphics
        </label>
      )}
      <nav className="mbs-returns" aria-label="Leave the Marina Bay Sands story">
        <button type="button" onClick={onMap}>
          Back to Marina Bay
        </button>
        <button type="button" onClick={onOverview}>
          Back to Singapore
        </button>
      </nav>
      <div role="status" aria-live="polite" aria-atomic="true" className="mbs-sr">
        {reply ||
          (selected && !history ? selected.title + '. ' + selected.purpose + ' ' : '') + caption}
      </div>
    </section>
  );
}

export default MbsJourney;
