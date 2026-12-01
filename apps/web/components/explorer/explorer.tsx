'use client';
import { demoLabel, type CatalogueProps } from './demo-readiness';
import { constructionStages, type Year } from '@unseen/world';
import dynamic from 'next/dynamic';
import { preload } from 'react-dom';
import { modelUrl } from './model-url';
import Link from 'next/link';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from 'react';
import {
  askWorld,
  notebooks,
  eras,
  initialWorld,
  projects,
  catalogueSources,
  runCommands,
  type Project,
  type WorldState,
} from '@unseen/world';
import { SceneBoundary } from '../scene-boundary';
import './explorer.css';
import { initialPower, type PowerControls } from './power-controls';
import { initialNewater, type NewaterControls } from './newater-controls';
import { initialCaverns, type CavernsControls } from './caverns-controls';
import ReclamationJourney from './reclamation-journey';
import { initialReclamation, type ReclamationControls } from './reclamation-controls';
import BarrageJourney from './barrage-journey';
import { initialBarrage, type BarrageControls } from './barrage-controls';
import MrtJourney from './mrt-journey';
import { initialMrt, type MrtControls } from './mrt-controls';
import { initialMbs, inspectMbs, mbsParts, type MbsControls } from './mbs-controls';
import MbsLocator from './mbs-locator';
import { coastPhase, initialCoast, type CoastControls } from './coast-controls';
import DtssJourney from './dtss-journey';
import { tuasLabels } from './tuas-labels';
import TuasJourney, { initialTuas, type TuasControls } from './tuas-journey';
const SurfaceMap = dynamic(() => import('./surface-map'), {
  ssr: true,
  loading: () => (
    <div className="world-loading">
      <p>Opening the surface atlas…</p>
    </div>
  ),
});
const MbsJourney = dynamic(() => import('./mbs-journey'));
const CoastJourney = dynamic(() => import('./coast-journey'));
const PowerJourney = dynamic(() => import('./power-journey'));
const NewaterJourney = dynamic(() => import('./newater-journey'));
const CavernsJourney = dynamic(() => import('./caverns-journey'));
const loadScene = () => import('./scene');
const Scene = dynamic(loadScene, {
  ssr: false,
  loading: () => (
    <div className="world-loading">
      <span>UNSEEN / SINGAPORE</span>
      <p>Preparing your engineering world…</p>
    </div>
  ),
});
function Sources({ ids }: { ids: string[] }) {
  return (
    <div className="chapter-sources">
      {ids.map((id) => {
        const s = catalogueSources.find((s) => s.source_id === id)!;
        return (
          <a key={id} href={s.url} target="_blank" rel="noreferrer" title={s.title}>
            {s.organisation} ↗
          </a>
        );
      })}
    </div>
  );
}
const subscribeHydration = () => () => {};
export default function Explorer({ detailedIds, reviewIds, mbsEntry }: CatalogueProps & { mbsEntry?: 'district' | 'story' }) {
  const hydrated = useSyncExternalStore(
    subscribeHydration,
    () => true,
    () => false,
  );
  const [state, setState] = useState<WorldState>(() => mbsEntry === 'story'
    ? runCommands(initialWorld, [{ type: 'focus', project: 'mbs' }]) : initialWorld),
    [flight, setFlight] = useState(false),
    [reset, setReset] = useState(0),
    [inspect, setInspect] = useState(false),
    [reduceMotion, setReduceMotion] = useState(false),
    [catalog, setCatalog] = useState(false),
    [chapter, setChapter] = useState(0),
    [panel, setPanel] = useState<'story' | 'timeline' | 'planning' | 'sources'>('story'),
    [question, setQuestion] = useState(''),
    [answer, setAnswer] = useState(''),
    [playing, setPlaying] = useState(false),
    [dtssFocus, setDtssFocus] = useState(0),
    [dtssLow, setDtssLow] = useState(false),
    [dtssFlow, setDtssFlow] = useState(false),
    [dtssReveal, setDtssReveal] = useState(false),
    [mbs, setMbs] = useState<MbsControls>(() => ({...initialMbs, low: typeof window !== 'undefined' && window.innerWidth < 768})),
    [sceneAttempt, setSceneAttempt] = useState(0),
    [coast, setCoast] = useState<CoastControls>(initialCoast),
    [power, setPower] = useState<PowerControls>(initialPower),
    [newater, setNewater] = useState<NewaterControls>(initialNewater),
    [caverns, setCaverns] = useState<CavernsControls>(initialCaverns),
    [reclamation, setReclamation] = useState<ReclamationControls>(initialReclamation),
    [barrage, setBarrage] = useState<BarrageControls>(initialBarrage),
    [mrt, setMrt] = useState<MrtControls>(initialMrt),
    [tuas, setTuas] = useState<TuasControls>(initialTuas),
    [mapReset, setMapReset] = useState(0),
    [mapTarget, setMapTarget] = useState<'tuas' | 'mrt' | 'barrage' | 'reclamation' | 'caverns' | 'newater' | 'power' | 'coast' | 'mbs' | null>(mbsEntry === 'district' ? 'mbs' : null);
  const canvasArea = useRef<HTMLDivElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const p = projects.find((p) => p.project_id === state.project) ?? null;
  const mbsHistory = p?.project_id === 'mbs' && state.year < 2026;
  const pickedMbsPart = p?.project_id === 'mbs' && !mbsHistory ? mbsParts.find((part) => part.id === mbs.component) : undefined;
  const pickedPartDescription = pickedMbsPart && (
    <>
      <strong>{pickedMbsPart.id} · {pickedMbsPart.title}</strong>
      <span>{pickedMbsPart.purpose}</span>
    </>
  );
  const era = eras.find((e) => e.year === state.year)!;
  const snapshot = p?.snapshots.find((s) => s.year === state.year);
  const dispatch = useCallback(
    (commands: unknown) => setState((s) => runCommands(s, commands)),
    [],
  );
  const stopDtssReveal = useCallback(() => setDtssReveal(false), []);
  const stopFlight = useCallback(() => setFlight(false), []);
  const focusDtss = useCallback(
    (n: number) => {
      setDtssFocus(n);
      setDtssFlow(false);
      setDtssReveal(false);
      setInspect(false);
      setFlight(false);
      setPlaying(false);
      dispatch([{ type: 'mode', mode: 'finished' }]);
    },
    [dispatch],
  );
  useEffect(() => {
    const m = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduceMotion(m.matches);
    update();
    m.addEventListener('change', update);
    return () => m.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(
      () =>
        setState((s) => {
          const project = projects.find((p) => p.project_id === s.project);
          if (!project) return s;
          return {
            ...s,
            mode: 'construction',
            stage: (s.stage + 1) % constructionStages(project).length,
          };
        }),
      4500,
    );
    return () => clearInterval(timer);
  }, [playing]);
  const select = useCallback(
    (project: Project) => {
      preload(modelUrl(project.model_file), {
        as: 'fetch',
        crossOrigin: 'anonymous',
        fetchPriority: 'high',
      });
      void loadScene();
      if (project.project_id === 'mbs') {
        // Once the visitor enters, start the exhibit chunk alongside the shared 3D renderer.
        // The scene error boundary owns any failure when React mounts the selected model.
        void import('./mbs-scene').catch(() => undefined);
      }
      dispatch([{ type: 'focus', project: project.project_id }]);
      setChapter(0);
      setDtssFocus(0);
      setDtssLow(window.innerWidth < 768);
      setDtssFlow(false);
      setDtssReveal(false);
      setTuas(initialTuas);
      setBarrage(initialBarrage);
      setReclamation(initialReclamation);
      setNewater({...initialNewater, low: window.innerWidth < 768});
      setMbs({ ...initialMbs, low: window.innerWidth < 768 });
      setCoast({ ...initialCoast, low: window.innerWidth < 768 });
      setPower({ ...initialPower, low: window.innerWidth < 768 });
      setCaverns({...initialCaverns, low: window.innerWidth < 768});
      setMrt(initialMrt);
      setInspect(false);
      setPanel('story');
      setCatalog(false);
      setPlaying(false);
      setFlight(false);
      scroll.current?.scrollTo(0, 0);
    },
    [dispatch],
  );
  useEffect(() => {
    if (mbsEntry) window.history.replaceState(null, '', window.location.pathname);
  }, [mbsEntry]);

  function setMbsYear(year: Year) {
    setMbs((v) => ({...initialMbs, low:v.low, focus:year === 2050 ? 4 : 0}));
    setPlaying(false);
    setPanel('story');
    dispatch([{type:'era',year},{type:'mode',mode:'finished'}]);
  }
  async function retryMbs() {
    const { clearModel } = await import('./use-model');
    clearModel('/models/world-mbs.glb');
    setSceneAttempt((attempt) => attempt + 1);
  }
  function inspectTuas(id: number) {
    const label = tuasLabels.find((l) => l.id === id);
    if (!label) return;
    // Keep the current drawing in place: labels identify components without changing construction state.
    setTuas((v) => ({ ...v, component: id }));
    setPlaying(false);
    setFlight(false);
    requestAnimationFrame(() =>
      scroll.current?.querySelector('.tuas-drawing-key')?.scrollIntoView({ block: 'nearest' }),
    );
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    const a = askWorld(question);
    if (a.project === 'mbs') {
      const project = projects.find((entry) => entry.project_id === 'mbs')!;
      const era = a.commands.find((command) => command.type === 'era');
      const year = era?.year ?? state.year;
      select(project);
      const construction = a.commands.some((command) => command.type === 'stage');
      setMbs({...initialMbs, low: window.innerWidth < 768, focus: year === 2050 ? 4 : construction && year === 2026 ? 3 : 0});
      if (era) dispatch([era]);
    } else {
      dispatch(a.commands);
    }
    setAnswer(a.message);
    setPlaying(false);
    setPanel('story');
    setChapter(/why/i.test(question) ? 0 : /how|built|construct/i.test(question) ? 2 : 0);
    setQuestion('');
  }
  function home() {
    setMapTarget(null);
    if (p?.detailed_exhibit) setMapReset((n) => n + 1);
    dispatch(p?.project_id === 'mbs' ? [{ type: 'reset' }, { type: 'era', year: 2026 }] : [{ type: 'reset' }]);
    setPlaying(false);
    setFlight(false);
    setAnswer('');
  }
  return (
    <main
      inert={!hydrated}
      aria-busy={!hydrated}
      data-interactive={hydrated}
      className={[
        'engineering-world', p ? 'in-exhibit' : 'on-surface', mbsHistory && 'mbs-historical',
        (p?.detailed_exhibit || p?.project_id === 'dtss') && 'dtss-exhibit',
        p?.detailed_exhibit && 'tuas-exhibit',
        p && ['mrt', 'caverns', 'newater', 'power', 'coast', 'mbs'].includes(p.project_id) && p.project_id + '-exhibit',
      ].filter(Boolean).join(' ')}
    >
      <a className="world-skip" href={p ? '#exhibit-content' : '#world-content'}>
        Skip to the engineering stories
      </a>
      <SurfaceMap
        detailedIds={detailedIds}
        reviewIds={reviewIds}
        key={mapReset}
        initialProject={mapTarget}
        year={state.year}
        hidden={!!p}
        onEnter={select}
        onCatalog={() => {
          setCatalog(true);
          void loadScene();
        }}
        reduceMotion={reduceMotion}
      />
      {p && (
        <>
          <div
            className="world-canvas"
            ref={canvasArea}
            tabIndex={mbsHistory ? -1 : 0}
            aria-label={
              mbsHistory ? 'Present-day Bayfront locator for this period' : p
                ? `Interactive ${p.title} model. Drag to orbit, scroll to zoom.`
                : 'Interactive Singapore orientation map. Use the project catalogue for keyboard navigation.'
            }
          >
            <SceneBoundary key={p.project_id + sceneAttempt} onRetry={p.project_id === 'mbs' ? retryMbs : undefined}>
              <Scene
                onTuasInspect={inspectTuas}
                tuas={tuas}
                mrt={mrt}
                barrage={barrage}
                reclamation={reclamation}
                mbs={mbs}
                onMbsRetry={retryMbs}
                onMbsInspect={(id) => {
                  setMbs((v) => inspectMbs(v,id,state.year));
                  setPlaying(false);
                  setFlight(false);
                }}
                coast={coast}
                onCoastInspect={(id) => {
                  setCoast((v) => ({ ...v, component:id }));
                  setPlaying(false);
                  scroll.current?.querySelector('.coast-key')?.scrollIntoView({block:'nearest'});
                }}
                power={power}
                onPowerInspect={(id) => {
                  setPower((v) => ({
                    ...v, component: id,
                    layer: id === 6 || id === 7 || id === 8 ? id : v.layer,
                  }));
                  setPlaying(false);
                  scroll.current?.querySelector('.power-key')?.scrollIntoView({ block: 'nearest' });
                }}
                newater={newater}
                onNewaterInspect={(id) => {
                  setNewater((v) => ({...v,component:id}));
                  setPlaying(false);
                  scroll.current?.querySelector('.newater-key')?.scrollIntoView({block:'nearest'});
                }}
                caverns={caverns}
                onCavernsInspect={(id) => {
                  setCaverns((v) => ({...v,component:id}));
                  setPlaying(false);
                  scroll.current?.querySelector('.tuas-drawing-key')?.scrollIntoView({ block: 'nearest' });
                }}
                onReclamationInspect={(id) => setReclamation((v) => ({ ...v, component: id }))}
                onBarrageInspect={(id) => setBarrage((v) => ({ ...v, component: id }))}
                onMrtInspect={(id) => setMrt((v) => ({ ...v, component: id }))}
                dtssFocus={dtssFocus}
                dtssLow={dtssLow}
                dtssFlow={dtssFlow}
                dtssReveal={dtssReveal}
                onDtssRevealEnd={stopDtssReveal}
                onDtssFocus={focusDtss}
                state={state}
                reveal={false}
                flight={flight}
                reset={reset}
                inspect={inspect}
                reduceMotion={reduceMotion}
                onSelect={select}
                onFlightEnd={stopFlight}
              />
            </SceneBoundary>
            {mbsHistory && <div className="mbs-locator-frame"><MbsLocator /></div>}
            {pickedMbsPart && (
              <div className="mbs-model-callout" aria-hidden="true" data-mbs-model-purpose={pickedMbsPart.id}>
                {pickedPartDescription}
              </div>
            )}
          </div>
        </>
      )}
      <header className="world-header">
        <Link href="/" className="world-brand">
          <span className="brand-glyph">
            U<span>\</span>
          </span>
          <span>
            UNSEEN<small>SINGAPORE</small>
          </span>
        </Link>
        <span className="world-header-caption">
          AN ENGINEERING WORLD
          <br />
          <b>01° N / 103° E</b>
        </span>
        <button
          className="world-menu"
          onClick={() => setCatalog(!catalog)}
          aria-expanded={catalog}
          aria-controls="project-catalog"
        >
          {catalog ? 'Close catalogue ×' : `Explore ${projects.length} projects +`}{' '}
        </button>
      </header>
      {p && (
        <div className="exhibit-heading">
          <button onClick={home}>← Back to Singapore</button>
          <p className="world-kicker">
            {p.theme} / EXHIBIT {String(projects.indexOf(p) + 1).padStart(2, '0')}
          </p>
          <h1>{mbsHistory ? 'Bayfront before the hotel' : p.short_title}</h1>
          <span>
            {p.project_id === 'mbs'
              ? (state.year < 2026 ? 'BEFORE THE HOTEL · PRESENT-DAY MAP' : state.year === 2050 ? 'ENVISIONED · INSPECT THE OVERFLOW EDGE' : 'ORIGINAL SKYPARK · SCHEMATIC SECTIONS')
              : p.project_id === 'coast'
              ? coastPhase(coast, state.mode, state.stage, state.year).toUpperCase()
              : p.project_id === 'power'
              ? (state.year === 2026 ? 'ELECTRICITY TRANSMISSION · SCHEMATIC SECTIONS' : state.year === 2050 ? 'CABLE RENEWAL · ENVISIONED SCENARIO' : 'BEFORE THE 2012 CABLE TUNNEL PROGRAMME')
              : p.project_id === 'newater'
              ? ({1958:'BEFORE NEWATER',1965:'BEFORE NEWATER',2000:'BEDOK DEMONSTRATION · SCHEMATIC SPECIMENS',2026:'WATER REUSE · SCHEMATIC TEACHING MODEL',2050:'WATER RECOVERY · ENVISIONED SCENARIO'}[state.year])
              : state.year === 2026
              ? 'PRESENT-DAY EXPLANATORY STRUCTURE'
              : `${era.label} STORY LENS · MODEL IS A REFERENCE EXHIBIT`}
          </span>
        </div>
      )}
      {p && !mbsHistory && (
        <>
          <div className="world-tools">
            {p.project_id === 'dtss' && (
              <>
                {dtssFocus === 5 && (
                  <button
                    aria-label={dtssFlow ? 'Pause flow' : 'Animate flow'}
                    title={
                      reduceMotion
                        ? 'Flow motion is disabled by reduced-motion preference'
                        : 'Illustrative flow direction only'
                    }
                    disabled={reduceMotion}
                    aria-pressed={dtssFlow}
                    onClick={() => setDtssFlow((v) => !v)}
                  >
                    ≈ <span>{dtssFlow ? 'Pause flow' : 'Animate flow'}</span>
                  </button>
                )}
                <button
                  aria-label={dtssLow ? 'Full detail' : 'Low detail'}
                  title={dtssLow ? 'Full detail' : 'Low detail'}
                  aria-pressed={dtssLow}
                  onClick={() => setDtssLow((v) => !v)}
                >
                  <b aria-hidden="true">◐</b>
                  <span>{dtssLow ? 'Full detail' : 'Low detail'}</span>
                </button>
                <button
                  aria-label={dtssReveal ? 'Skip reveal' : 'Reveal underground'}
                  title={dtssReveal ? 'Skip reveal' : 'Reveal underground'}
                  onClick={() => {
                    if (dtssReveal) {
                      setDtssReveal(false);
                      return;
                    }
                    focusDtss(0);
                    setDtssReveal(true);
                    setReset((r) => r + 1);
                  }}
                >
                  <b aria-hidden="true">↘</b>
                  <span>{dtssReveal ? 'Skip reveal' : 'Reveal underground'}</span>
                </button>
              </>
            )}
            {p && (
              <button
                onClick={() => {
                  setDtssReveal(false);
                  setInspect(!inspect);
                }}
                aria-pressed={inspect}
                aria-label={inspect ? 'Wide view' : 'Inspect structure'}
              >
                ⊙ <span>{inspect ? 'Wide view' : 'Inspect structure'}</span>
              </button>
            )}
            <button
              onClick={() => {
                setInspect(false);
                if (p?.project_id === 'dtss') {
                  setDtssReveal(false);
                  setDtssFocus(0);
                }
                if (p?.project_id === 'mbs') setMbsYear(2026);
                if (p?.project_id === 'tuas') setTuas(initialTuas);
                if (p?.project_id === 'coast') {
                  setCoast((v) => ({...initialCoast, low:v.low}));
                  setPlaying(false);
                  dispatch([{ type: 'era', year: 2026 }, { type: 'mode', mode:'finished' }]);
                }
                if (p?.project_id === 'power') {
                  setPower((v) => ({ ...initialPower, low: v.low, motion: v.motion }));
                  setPlaying(false);
                  dispatch([{ type: 'mode', mode: 'finished' }]);
                }
                if (p?.project_id === 'newater') {
                  setNewater((v) => ({...initialNewater,low:v.low,motion:v.motion}));
                  setPlaying(false);
                  dispatch([{type:'mode',mode:'finished'}]);
                }
                if (p?.project_id === 'caverns') {
                  setCaverns((v) => ({...initialCaverns,low:v.low}));
                  setPlaying(false);
                  dispatch([{type:'mode',mode:'finished'}]);
                }
                if (p?.project_id === 'reclamation') {
                  setReclamation(initialReclamation);
                  setPlaying(false);
                  dispatch([{ type: 'mode', mode: 'finished' }]);
                }
                if (p?.project_id === 'barrage') {
                  setBarrage(initialBarrage);
                  setPlaying(false);
                  dispatch([{ type: 'mode', mode: 'finished' }]);
                }
                if (p?.project_id === 'mrt') {
                  setMrt(initialMrt);
                  setPlaying(false);
                  dispatch([{ type: 'mode', mode: 'finished' }]);
                }
                setReset((r) => r + 1);
              }}
              title="Reset camera"
              aria-label="Reset view"
            >
              ↺ <span>Reset view</span>
            </button>
            <button
              className={flight ? 'active' : ''}
              onClick={() => {
                setFlight(!flight);
                canvasArea.current?.focus();
              }}
              aria-pressed={flight}
              aria-label={flight ? 'Exit flight' : 'Enter flight'}
            >
              ⌁ <span>{flight ? 'Exit flight' : 'Enter flight'}</span>
            </button>
            {p && p.project_id !== 'coast' && p.project_id !== 'mbs' && (
              <button
                onClick={() =>
                  dispatch([
                    { type: 'mode', mode: state.mode === 'exploded' ? 'finished' : 'exploded' },
                  ])
                }
                aria-pressed={state.mode === 'exploded'}
                aria-label={state.mode === 'exploded' ? 'Assemble' : 'Explode layers'}
              >
                ↟ <span>{state.mode === 'exploded' ? 'Assemble' : 'Explode layers'}</span>
              </button>
            )}
          </div>
          <div className="world-navigation-note">
            {flight
              ? 'FLIGHT · W A S D to move · Q / E vertical · drag to look · Esc exits'
              : 'DRAG TO ORBIT · SCROLL TO ZOOM · RIGHT-DRAG TO PAN'}
            <span>
              {p
                ? 'Original schematic · representative construction'
                : state.year === 2026
                  ? 'Generalised Natural Earth geography · approximate thematic markers · illustrative buildings'
                  : 'Reference geography stays unchanged · dated project evidence, not a reconstructed historical city'}
            </span>
          </div>
        </>
      )}
      {p && (
        <aside
          className="world-story"
          id="exhibit-content"
          ref={scroll}
          aria-label="Engineering story"
        >
          {pickedMbsPart && <div className="mbs-pane-callout" aria-hidden="true" data-mbs-pane-purpose={pickedMbsPart.id}>
            {pickedPartDescription}
          </div>}
          <div className="story-top">
            <span className="world-kicker">THE ENGINEERING ATLAS</span>
            <button onClick={home} aria-label="Close exhibit">
              ×
            </button>
          </div>
          <h2>{p.title}</h2>
          <p>
            {demoLabel(p, detailedIds, reviewIds)}
            {!reviewIds.includes(p.project_id) && !detailedIds.includes(p.project_id) && (p.detailed_exhibit ? ' · Detailed exhibit in review.' : ' · An introductory model of the engineering system.')}
          </p>
          {p.project_id !== 'mbs' && <>
          <p className="current-status">{p.current_status}</p>
          <div className="world-metric">
            <b>{p.metric.value}</b>
            <span>{p.metric.label}</span>
          </div>
          <p className="project-summary">{p.summary}</p>
          </>}
          {p.project_id === 'mbs' && (
            <MbsJourney value={mbs} year={state.year} reduceMotion={reduceMotion}
              onChange={(v) => {setMbs(v);setPlaying(false);setFlight(false);}}
              onYear={setMbsYear} onOverview={home}
              onMap={() => {setFlight(false);setPlaying(false);setMapTarget('mbs');dispatch([{type:'reset'},{type:'era',year:2026}]);}} />
          )}
          {p.project_id === 'coast' && (
            <CoastJourney value={coast} onChange={(v) => {setCoast(v); setPlaying(false);}}
              onStop={(focus) => {
                setPlaying(false); setInspect(false); setFlight(false);
                setCoast((v) => ({...v, focus, component:0, trace:false}));
                dispatch([{type:'era',year:focus===4?2050:2026}, focus===3?{type:'stage',stage:0}:{type:'mode',mode:'finished'}]);
              }}
              onStage={(stage) => {
                setCoast((v) => ({...v,focus:3,component:0,trace:false})); setPlaying(false);
                dispatch([{type:'era',year:2026},{type:'stage',stage}]);
              }}
              onMap={() => {setPlaying(false);setFlight(false);setMapTarget('coast');dispatch([{type:'reset'}]);}}
              onPresent={() => {setCoast((v)=>({...initialCoast,low:v.low}));dispatch([{type:'era',year:2026},{type:'mode',mode:'finished'}]);}}
              mode={state.mode} stage={state.stage} year={state.year} reduceMotion={reduceMotion} />
          )}
          {p.project_id === 'power' && (
            <PowerJourney
              value={power}
              onChange={(v) => { setPower(v); setPlaying(false); }}
              onStop={(focus) => {
                setPower((v) => ({ ...initialPower, focus, low: v.low, motion: v.motion }));
                setPlaying(false);
                setInspect(false);
                setFlight(false);
                dispatch(focus === 1 ? [{ type: 'stage', stage: 0 }] : [{ type: 'mode', mode: 'finished' }]);
              }}
              onStage={(stage) => {
                setPower((v) => ({ ...v, focus: 1, component: 0, seated: false }));
                setPlaying(false);
                setInspect(false);
                setFlight(false);
                dispatch([{ type: 'stage', stage }]);
              }}
              onMap={() => {
                setMapTarget('power');
                setPlaying(false);
                setFlight(false);
                dispatch([{ type: 'reset' }]);
              }}
              onPresent={() => dispatch([{ type: 'era', year: 2026 }])}
              mode={state.mode} stage={state.stage} year={state.year} reduceMotion={reduceMotion}
            />
          )}
          {p.project_id === 'newater' && (
            <NewaterJourney value={newater} mode={state.mode} stage={state.stage} year={state.year} reduceMotion={reduceMotion}
              onChange={(v) => {setNewater(v); setPlaying(false);}}
              onStop={(i) => {
                setNewater((v) => ({...initialNewater,focus:i,low:v.low,motion:v.motion,destination:v.destination}));
                setPlaying(false); setInspect(false); setFlight(false);
                dispatch(i===5 ? [{type:'stage',stage:0}] : [{type:'mode',mode:'finished'}]);
              }}
              onStage={(i) => {
                setNewater((v) => ({...v,focus:5,roof:'construction',component:0}));
                setPlaying(false); setInspect(false); setFlight(false);
                dispatch([{type:'stage',stage:i}]);
              }}
              onVariant={(roof) => {
                setNewater((v) => ({...v,focus:5,roof,component:0})); setPlaying(false); setInspect(false); setFlight(false);
                dispatch([{type:'mode',mode:'finished'}]);
              }}
              onMap={() => {setPlaying(false); setFlight(false); setMapTarget('newater'); dispatch([{type:'reset'}]);}}
              onPresent={() => dispatch([{type:'era',year:2026}])}
            />
          )}
          {p.project_id === 'caverns' && (
            <CavernsJourney value={caverns} mode={state.mode} stage={state.stage} year={state.year}
              onChange={(v) => {setCaverns(v); setPlaying(false);}}
              onStop={(i) => {
                setCaverns((v) => ({...initialCaverns, focus:i,low:v.low}));
                setPlaying(false); setFlight(false); setInspect(false);
                dispatch(i === 2 ? [{type:'stage',stage:0}] : [{type:'mode',mode:'finished'}]);
              }}
              onStage={(i) => {
                setCaverns((v) => ({...v,focus:2,component:0})); setPlaying(false); setFlight(false); setInspect(false);
                dispatch([{type:'stage',stage:i}]);
              }}
              onMap={() => {setPlaying(false); setFlight(false); setMapTarget('caverns'); dispatch([{type:'reset'}]);}}
              onPresent={() => dispatch([{type:'era',year:2026}])}
            />
          )}
          {p.project_id === 'tuas' && (
            <TuasJourney
              mode={state.mode}
              stage={state.stage}
              onInspect={inspectTuas}
              year={state.year}
              value={tuas}
              onMap={() => {
                setPlaying(false);
                setFlight(false);
                setMapTarget('tuas');
                setState(initialWorld);
              }}
              onChange={(v) => {
                setTuas(v);
                setPlaying(false);
                setFlight(false);
                setInspect(false);
                dispatch([{ type: 'mode', mode: 'finished' }]);
              }}
            />
          )}
          {p.project_id === 'mrt' && (
            <MrtJourney
              value={mrt}
              year={state.year}
              mode={state.mode}
              stage={state.stage}
              reduceMotion={reduceMotion}
              onMap={() => {
                setPlaying(false);
                setFlight(false);
                setMapTarget('mrt');
                setState(initialWorld);
              }}
              onChange={(v) => {
                setMrt(v);
                setPlaying(false);
                setFlight(false);
                setInspect(false);
                if (p?.project_id === 'dtss') {
                  setDtssReveal(false);
                  setDtssFocus(0);
                }
                if (v.focus !== mrt.focus || v.progress !== mrt.progress || v.method !== mrt.method)
                  dispatch([{ type: 'mode', mode: 'finished' }]);
              }}
            />
          )}
          {p.project_id === 'barrage' && (
            <BarrageJourney
              value={barrage}
              year={state.year}
              mode={state.mode}
              stage={state.stage}
              reduceMotion={reduceMotion}
              onMap={() => {
                setPlaying(false);
                setFlight(false);
                setMapTarget('barrage');
                setState(initialWorld);
              }}
              onChange={(v) => {
                setBarrage(v);
                setPlaying(false);
                setFlight(false);
                setInspect(false);
                if (p?.project_id === 'dtss') {
                  setDtssReveal(false);
                  setDtssFocus(0);
                }
                if (v.focus !== barrage.focus || v.progress !== barrage.progress)
                  dispatch([{ type: 'mode', mode: 'finished' }]);
              }}
            />
          )}
          {p.project_id === 'reclamation' && (
            <ReclamationJourney
              value={reclamation}
              year={state.year}
              mode={state.mode}
              stage={state.stage}
              reduceMotion={reduceMotion}
              onMap={() => {
                setPlaying(false);
                setFlight(false);
                setMapTarget('reclamation');
                setState(initialWorld);
              }}
              onChange={(v) => {
                setReclamation(v);
                setPlaying(false);
                setFlight(false);
                setInspect(false);
                if (p?.project_id === 'dtss') {
                  setDtssReveal(false);
                  setDtssFocus(0);
                }
                if (
                  v.focus !== reclamation.focus ||
                  v.progress !== reclamation.progress ||
                  v.weather !== reclamation.weather ||
                  v.comparison !== reclamation.comparison ||
                  v.future !== reclamation.future
                )
                  dispatch([{ type: 'mode', mode: 'finished' }]);
              }}
            />
          )}
          {p.project_id === 'dtss' && <DtssJourney focus={dtssFocus} onFocus={focusDtss} />}
          <div className="story-tabs" role="tablist" aria-label="Exhibit information">
            {(['story', 'planning', 'timeline', 'sources'] as const).map((t) => (
              <button key={t} role="tab" aria-selected={panel === t} onClick={() => setPanel(t)}>
                {t === 'story'
                  ? 'Story'
                  : t === 'timeline'
                    ? 'Through time'
                    : t === 'planning'
                      ? 'Engineering'
                      : 'Evidence'}
              </button>
            ))}
          </div>
          {panel === 'story' && (
            <div className="story-body">
              <div className="chapter-navigation" aria-label="Story chapters">
                {p.chapters.map((c, i) => (
                  <button key={c.title} onClick={() => setChapter(i)} aria-pressed={chapter === i}>
                    <span>0{i + 1}</span>
                    {c.title}
                  </button>
                ))}
              </div>
              <article className="active-chapter">
                <span className={`evidence-tag ${p.chapters[chapter].kind}`}>
                  {p.chapters[chapter].kind === 'documented'
                    ? 'DOCUMENTED / PUBLIC SOURCES'
                    : 'INTERPRETATION / PLANNING LOGIC'}
                </span>
                <h3>{p.chapters[chapter].title}</h3>
                <p>{p.chapters[chapter].body}</p>
                <Sources ids={p.chapters[chapter].source_ids} />
                <button
                  className="chapter-next"
                  onClick={() => setChapter((chapter + 1) % p.chapters.length)}
                >
                  {chapter === 4 ? 'Return to the beginning' : 'Continue the story'} →
                </button>
              </article>
              {p.project_id !== 'mbs' && (p.project_id !== 'coast' || state.year === 2026) && <section className="construction-panel">
                <div>
                  <span className="world-kicker">BUILD THE STRUCTURE</span>
                  <button
                    onClick={() => {
                      setPlaying(!playing);
                      dispatch([{ type: 'mode', mode: 'construction' }]);
                    }}
                    aria-pressed={playing}
                  >
                    {playing ? 'Pause' : 'Play sequence'} {playing ? 'Ⅱ' : '▷'}
                  </button>
                </div>
                <p>Representative method · steps are illustrative, not a contract programme.</p>
                <div className="stage-buttons">
                  {constructionStages(p).map((s, i) => (
                    <button
                      key={s.title}
                      aria-label={`Construction stage ${i + 1}: ${s.title}`}
                      aria-pressed={state.mode === 'construction' && state.stage === i}
                      onClick={() => {
                        setPlaying(false);
                        dispatch([{ type: 'stage', stage: i }]);
                      }}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
                <h4>{constructionStages(p)[state.stage].title}</h4>
                <p>{constructionStages(p)[state.stage].body}</p>
                <button
                  className="text-button"
                  onClick={() => {
                    setPlaying(false);
                    if (p.project_id === 'coast') setCoast((v)=>({...initialCoast,low:v.low}));
                    if (p.project_id === 'mrt') setMrt(initialMrt);
                    if (p.project_id === 'power') setPower((v) => ({ ...initialPower, low: v.low, motion: v.motion }));
                    if (p.project_id === 'newater') setNewater((v) => ({...initialNewater,low:v.low,motion:v.motion}));
                    if (p.project_id === 'caverns') setCaverns((v) => ({...initialCaverns,low:v.low}));
                    dispatch([{ type: 'mode', mode: 'finished' }]);
                  }}
                >
                  {p.project_id === 'coast' ? 'Return to the park drain' : 'Show completed reference model'} ↗
                </button>
              </section>}
            </div>
          )}
          {panel === 'planning' && (
            <div className="story-body">
              <span className="evidence-tag interpretation">
                ENGINEER’S NOTEBOOK / EXPLANATORY ANALYSIS
              </span>
              <p className="evidence-note">
                A deeper reading of the public evidence. Planning questions are our interpretation,
                not disclosed contract requirements.
              </p>
              {notebooks[p.project_id].map((note, i) => (
                <article className="notebook-entry" key={note.title}>
                  <span>0{i + 1}</span>
                  <h3>{note.title}</h3>
                  <p>{note.body}</p>
                </article>
              ))}
              <Sources ids={p.source_ids} />
            </div>
          )}
          {panel === 'timeline' && (
            <div className="story-body">
              <div className="era-callout">
                <span>
                  {era.label} / {snapshot!.status.replaceAll('-', ' ')}
                </span>
                <h3>{era.title}</h3>
                <p>{snapshot!.summary}</p>
                <Sources ids={snapshot!.source_ids} />
              </div>
              <h3 className="milestone-heading">The project chronology</h3>
              <ol className="milestones">
                {p.events.map((e, i) => (
                  <li key={i}>
                    <b>{e.year}</b>
                    <div>
                      {e.target && <span className="evidence-tag">OFFICIAL TARGET</span>}
                      <p>{e.title}</p>
                      <Sources ids={[e.source_id]} />
                    </div>
                  </li>
                ))}
              </ol>
              <p className="evidence-note">
                The era control changes the evidence lens. A finished reference exhibit is not
                evidence that the project existed in the selected year.
              </p>
            </div>
          )}
          {panel === 'sources' && (
            <div className="story-body">
              <p className="evidence-note">
                {p.project_id === 'coast' ? 'Coastal research reviewed on 1 December 2026.' : ['newater','power'].includes(p.project_id) ? 'The detailed tour includes sources reviewed on 30 November 2026.' : 'Researched 14 September 2026.'} Independent educational work; no agency endorsement.
                Geometry is original and schematic. Sources support the story, not model dimensions
                or alignment.
              </p>
              <p>{p.location_note}</p>
              {p.source_ids.map((id) => {
                const s = catalogueSources.find((s) => s.source_id === id)!;
                return (
                  <article className="source-record" key={id}>
                    <span>
                      {s.reliability_level} / {s.organisation}
                    </span>
                    <a href={s.url} target="_blank" rel="noreferrer">
                      {s.title} ↗
                    </a>
                    <p>{s.notes}</p>
                    <small>
                      Accessed {s.access_date} ·{' '}
                      {s.redistribution_status === 'permitted'
                        ? 'Reuse permitted'
                        : 'Reference text; media reuse not cleared'}
                    </small>
                  </article>
                );
              })}
            </div>
          )}
          <form className="world-ask" onSubmit={submit}>
            <label htmlFor="world-question">
              Ask Singapore <small>AUTHORED SPATIAL GUIDE</small>
            </label>
            <div>
              <input
                id="world-question"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="How was Tuas Port built?"
                maxLength={500}
              />
              <button aria-label="Ask Singapore" type="submit">
                ↗
              </button>
            </div>
            {answer && <p role="status">{answer}</p>}
          </form>
        </aside>
      )}
      <footer className="world-timeline">
        <div className="timeline-label">
          <span>TRAVEL THROUGH TIME</span>
          <b>{era.title}</b>
        </div>
        <div className="era-buttons" aria-label="Select historical or future era">
          {eras.map((e) => (
            <button
              key={e.year}
              aria-pressed={state.year === e.year}
              onClick={() => {
                dispatch([{ type: 'era', year: e.year }]);
                if (p?.project_id === 'mbs') setMbsYear(e.year);
                else if (p?.project_id === 'coast') {
                  setCoast((v) => ({...v,focus:e.year===2050?4:0,component:0,trace:false}));
                  setPlaying(false);
                  dispatch([{type:'mode',mode:'finished'}]); setPanel('story');
                } else if (p?.project_id === 'power') {
                  setPower((v) => ({ ...v, component: 0, replacement: false }));
                  setPlaying(false);
                  setPanel('story');
                } else if (p) setPanel('timeline');
              }}
            >
              <i />
              <span>{e.label}</span>
              <small>
                {e.year === 2050
                  ? 'SCENARIOS'
                  : e.year === 2026
                    ? 'PRESENT'
                    : e.year === 1958
                      ? '1958 PLAN'
                      : 'HISTORY'}
              </small>
            </button>
          ))}
        </div>
        <button
          className="timeline-expand"
          onClick={() => setCatalog(true)}
          aria-label="Open timeline for all projects"
        >
          All projects ↗
        </button>
      </footer>
      {catalog && (
        <section
          className="world-catalog"
          id="project-catalog"
          aria-label="All engineering projects"
        >
          <div className="catalog-header">
            <span className="world-kicker">THE ENGINEERING ATLAS / {era.label}</span>
            <button onClick={() => setCatalog(false)} aria-label="Close project catalogue">
              ×
            </button>
          </div>
          <h2>
            Ways to see
            <br />
            Singapore differently.
          </h2>
          <p>
            {detailedIds.length} Detailed · {projects.length - detailedIds.length - reviewIds.length} Simplified{reviewIds.length > 0 && ` · ${reviewIds.length} In review`}
          </p>
          <p>{era.body}</p>
          <Sources ids={era.source_ids} />
          <div className="catalog-list">
            {projects.map((project, i) => {
              const snap = project.snapshots.find((s) => s.year === state.year)!;
              return (
                <button key={project.project_id} onClick={() => select(project)}>
                  <span className="catalog-number" style={{ color: project.color }}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span>
                    <strong>{project.title}</strong>
                    <small>{demoLabel(project, detailedIds, reviewIds)}</small>
                    <small>
                      {snap.status.replaceAll('-', ' ')} / {project.theme}
                    </small>
                    <p>{snap.summary}</p>
                  </span>
                  <b>↗</b>
                </button>
              );
            })}
          </div>
          <div className="timeline-matrix">
            <h3>Every project, across every era</h3>
            <p>
              O operating · B building / demonstration · P planning · — pre-project / context · F
              future scenario or target
            </p>
            <table>
              <thead>
                <tr>
                  <th>System</th>
                  {eras.map((e) => (
                    <th key={e.year}>{e.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {projects.map((project) => (
                  <tr key={project.project_id}>
                    <th>{project.theme}</th>
                    {project.snapshots.map((s) => (
                      <td key={s.year}>
                        <button
                          title={s.summary}
                          onClick={() => {
                            select(project);
                            dispatch([{ type: 'era', year: s.year }]);
                            setPanel('timeline');
                          }}
                        >
                          {s.year === 2050
                            ? 'F'
                            : s.status === 'operating'
                              ? 'O'
                              : ['construction', 'demonstration', 'mixed'].includes(s.status)
                                ? 'B'
                                : s.status === 'planning'
                                  ? 'P'
                                  : '—'}
                        </button>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
}
