import { useId, type CSSProperties } from 'react';
import { mbsCaption, mbsHistoryFor, mbsParts, mbsStop, type MbsControls } from './mbs-controls';

type Point = [number, number];
type Pin = { part: number; point: Point; label: Point };
const pin = (part: number, x: number, y: number, lx: number, ly: number): Pin => ({
  part,
  point: [x, y],
  label: [lx, ly],
});
const ink = '#224546',
  light = '#f8f4e9',
  copper = '#a64526',
  teal = '#15686a';
const W = 360,
  H = 184;

function Arrow({ d, id, color = teal }: { d: string; id: string; color?: string }) {
  return <path d={d} stroke={color} strokeWidth="2.4" fill="none" markerEnd={`url(#${id})`} />;
}

function callout(active: boolean) {
  return active ? { stroke: copper, strokeWidth: 3.2 } : { stroke: ink, strokeWidth: 1.35 };
}

function towerIndex(trace: number) {
  return trace === 1 ? 0 : trace === 5 ? 2 : 1;
}
function skylinePins(trace: number) {
  const tower = skylineTowers[towerIndex(trace)];
  const bridgeX = trace === 4 ? 232 : 138;
  return [
    pin(1, tower.left + tower.width / 2, 113, tower.left + 18, 155),
    pin(2, bridgeX, 59, bridgeX, 22),
    pin(3, 42, 63, 32, 105),
  ];
}
const skylineTowers = [
  { left: 68, width: 35, lean: 5, name: 'T3' },
  { left: 162, width: 35, lean: 15, name: 'T2' },
  { left: 258, width: 35, lean: 24, name: 'T1' },
];
const roof = [
  'M21 59 Q32 53 62 53 L109 52 L112 63 L58 67 Q33 69 21 59Z',
  'M109 52 L161 51 L164 62 L112 63Z',
  'M161 51 L204 50 L207 61 L164 62Z',
  'M204 50 L256 49 L259 60 L207 61Z',
  'M256 49 Q298 47 324 51 L321 59 L259 60Z',
];

function Skyline({ v, id }: { v: MbsControls; id: string }) {
  return (
    <>
      <path d="M0 153 Q70 150 145 152 T359 151 V184 H0Z" fill="#d9e9e2" />
      <g stroke="#a5c9c1" strokeWidth="1.1" fill="none">
        <path d="M3 166h36m12-7h32m5 13h23m12-9h62m12 12h32m20-11h39m16 7h40" />
        <path d="M17 176h30m91 2h20m46-18h20m66 16h23" />
      </g>
      <path
        d="M33 149 L60 138 L117 142 L145 135 L214 138 L239 132 L309 140 L334 147 L334 152 L33 154Z"
        fill="#b8c6ba"
        stroke="#697e75"
        strokeWidth="1.2"
      />
      {skylineTowers.map(({ left: x, width: w, lean, name }, i) => {
        const face = `M${x} 65 L${x + w} 62 L${x + w + 2} 144 L${x + w - 9} 146 Q${x + w - 8} 112 ${x + w - 15} 91 Q${x + 9} 118 ${x - lean + 7} 147 L${x - lean} 146Z`;
        return (
          <g key={name}>
            <defs>
              <clipPath id={id + '-' + name}>
                <path d={face} />
              </clipPath>
            </defs>
            <path
              d={`M${x + w} 62 l10 -4 2 83 -10 3Z`}
              fill="#809d9c"
              stroke={ink}
              strokeWidth="1.1"
            />
            <path
              d={face}
              fill={`url(#${id}-tower)`}
              {...callout(v.component === 1 && i === towerIndex(v.roofPart))}
            />
            <g clipPath={`url(#${id}-${name})`} stroke="#728f8d" strokeWidth="0.8">
              {Array.from({ length: 13 }, (_, n) => (
                <path key={n} d={`M${x - 27} ${72 + n * 5.7} l80 -4`} />
              ))}
              {[5, 14, 23, 32].map((n) => (
                <path key={n} d={`M${x + n} 65 L${x + n - lean / 2} 148`} />
              ))}
            </g>
            <text x={x + w + 7} y={130} className="mbs-maptype" textAnchor="start">
              {name}
            </text>
          </g>
        );
      })}
      {roof.map((d, i) => {
        const selected =
          v.roofPart === i + 1 || (v.component === 2 && i === (v.roofPart === 4 ? 3 : 1));
        return (
          <path
            key={i}
            data-mbs-roof-part={i + 1}
            data-active={selected}
            d={d}
            fill={selected ? '#e8b48b' : i % 2 ? '#b9c7b9' : '#d0d5b9'}
            {...callout(selected)}
          />
        );
      })}
      <path
        d="M23 58 Q37 54 62 53 L110 52 162 51 205 50 257 49 Q303 47 323 51"
        stroke="#4d7962"
        strokeWidth="2.1"
        fill="none"
      />
      <path
        d="M110 51.5L161 50.5 204 49.5 256 48.5 251 52.5 113 55Z"
        fill="#2b94a0"
        stroke="#155c65"
        strokeWidth="0.9"
        data-mbs-pool-footprint="true"
      />
      {[120, 130, 140, 150, 214, 224, 234, 244].map((x) => (
        <path
          key={x}
          d={`M${x} 60 l5 -6 5 5`}
          stroke={ink}
          opacity=".65"
          strokeWidth="1"
          fill="none"
        />
      ))}
      {v.component === 3 && (
        <path
          d="M21 59 Q31 52 68 53 L68 67 Q35 70 21 59Z"
          stroke={copper}
          strokeWidth="3"
          fill="none"
        />
      )}
      <path d="M17 43h30m-30 0 6-4m-6 4 6 4" stroke={teal} strokeWidth="1.65" fill="none" />
      <text x="17" y="33" className="mbs-maptype">
        North
      </text>
    </>
  );
}

const bearingPins = (shift: boolean) => [
  pin(2, 100, 74, 47, 41),
  pin(4, shift ? 196 : 174, 106, 282, 119),
];
function Bearing({ v, id }: { v: MbsControls; id: string }) {
  const dx = v.shifted ? 26 : 0;
  return (
    <>
      <path d="M25 66 H265 V82 H25Z" fill="#c9d1c4" {...callout(v.component === 2)} />
      <path
        d="M30 66 L44 81 60 66 76 81 92 66 108 81 124 66 140 81 156 66 172 81 188 66 204 81 220 66 236 81 252 66"
        fill="none"
        stroke={ink}
        strokeWidth="1.2"
      />
      <path d="M118 82h100v11H118Z" fill="#95a59d" stroke={ink} strokeWidth="1.2" />
      <path d="M109 93h120v13H109Z" fill="#dab08f" {...callout(v.component === 4)} />
      <g transform={`translate(${dx} 0)`} data-mbs-seat={dx}>
        <path d="M108 106h124v12H108Z" fill="#b6c9c3" {...callout(v.component === 4)} />
        <path
          d="M115 118h110l-8 15-6 29h-82l-5-29Z"
          fill={`url(#${id}-concrete)`}
          stroke={ink}
          strokeWidth="1.4"
        />
        <path d="M174 108v9" data-mbs-mark="seat" stroke={copper} strokeWidth="3.5" />
      </g>
      <path d="M174 94v10" data-mbs-mark="upper" stroke={copper} strokeWidth="3.5" />
      <path d="M174 120v33" stroke="#617e77" strokeDasharray="3 3" strokeWidth="1.4" />
      <Arrow d="M174 31v30" id={id + '-arrow'} />
      <text x="184" y="43" className="mbs-maptype">
        Deck weight
      </text>
      {v.shifted && <Arrow d="M172 147h22" id={id + '-arrow'} />}
      <path d="M80 163H251" stroke="#8c9b8e" strokeWidth="1" />
      <text x="28" y="156" className="mbs-maptype">
        Tower seat
      </text>
      <path d={`M91 151L${122 + dx} 132`} fill="none" stroke="#66827a" strokeWidth="1" />
    </>
  );
}

function poolShape(moved: boolean, sample: boolean) {
  const dx = moved ? (sample ? 13 : 26) : 0,
    left = 150 - (sample ? dx : 0),
    right = 187 + dx;
  const outerLeft = 43 - (sample ? dx : 0),
    outerRight = 303 + dx;
  const floor = 115,
    bottom = moved ? 130 : 143;
  const c1 = left + (right - left) * 0.24,
    c2 = left + (right - left) * 0.71;
  return {
    left,
    right,
    outerLeft,
    outerRight,
    floor,
    bottom,
    forward: `M${left} ${floor} C${c1} ${bottom} ${c2} ${bottom} ${right} ${floor}`,
    reverse: `C${c2} ${bottom} ${c1} ${bottom} ${left} ${floor}`,
  };
}

function poolPins(v: MbsControls, sample: boolean) {
  if (sample) return [pin(8, 296, 130, 300, 159)];
  const { left, right, outerRight, floor, bottom } = poolShape(v.shifted, false);
  return [
    pin(5, outerRight, 92, 309, 42),
    pin(6, (left + right) / 2, floor * 0.25 + bottom * 0.75, 147, 158),
  ];
}
function Pool({ v, id, sample = false }: { v: MbsControls; id: string; sample?: boolean }) {
  const moved = sample ? v.tested : v.shifted;
  const { left, right, outerLeft, outerRight, floor, forward, reverse } = poolShape(moved, sample);
  return (
    <>
      {sample && (
        <g data-mbs-workshop="frame" stroke={ink} fill={`url(#${id}-concrete)`} strokeWidth="2">
          <path d="M20 39h24v5H25v89h-5ZM340 39h-23v5h18v89h5Z" />
          <path d="M25 130h69v-12h8v20H25Zm310 0h-68v-12h-8v20h76Z" />
          <path d="M18 139h324v4H18Zm18 5h5v16h-5Zm281 0h5v16h-5Z" />
        </g>
      )}
      <path
        d={`M${outerLeft} 70 H${outerRight} V${floor} H${right} ${reverse} H${outerLeft} Z`}
        fill={`url(#${id}-water)`}
        data-mbs-contained-water="true"
      />
      <path
        d={`M${outerLeft} 70H${outerRight}`}
        data-mbs-waterline="continuous"
        stroke={teal}
        strokeWidth="2.8"
      />
      <path
        d={`M${outerLeft} 46V${floor} H${left} M${right} ${floor}H${outerRight}V46`}
        data-mbs-shell="true"
        fill="none"
        stroke={v.component === 5 ? copper : ink}
        strokeWidth={v.component === 5 ? 5.6 : 4.4}
      />
      <path
        d={forward}
        data-mbs-seal="joined"
        fill="none"
        stroke={
          v.component === 6 || (sample && (v.tested || v.component === 8)) ? copper : '#3f645a'
        }
        strokeWidth="4.4"
      />
      <g fill={light} stroke={copper} strokeWidth="1.4">
        <circle cx={left} cy={floor} r="2.8" />
        <circle cx={right} cy={floor} r="2.8" />
      </g>
      <path d="M187 98v49" stroke="#55796e" strokeDasharray="3 3" strokeWidth="1.35" />
      <text x="54" y="62" className="mbs-maptype">
        Wet side
      </text>
      {moved && (
        <>
          <Arrow d={`M190 148h${Math.max(8, right - 193)}`} id={id + '-arrow'} />
          {sample && <Arrow d="M146 148h-13" id={id + '-arrow'} />}
        </>
      )}
      {sample && v.component === 8 && (
        <rect
          x="15"
          y="33"
          width="330"
          height="114"
          rx="3"
          fill="none"
          stroke={copper}
          strokeWidth="2"
          strokeDasharray="5 3"
        />
      )}
    </>
  );
}

function Lift({ v, id }: { v: MbsControls; id: string }) {
  const y = v.raised ? 55 : 141;
  return (
    <>
      <path d="M25 155H334" stroke="#668477" strokeWidth="2" />
      <g fill={`url(#${id}-concrete)`} stroke="#758b80" strokeWidth="1.2">
        <path d="M80 57h30l4 91-12 3-6-48-13 48-10-1Z M228 57h29l7 93-13 1-9-50-12 49-10-1Z" />
        <path d="M53 51h93v8H53Zm167 0h74v8h-74Z" />
      </g>
      <path
        d="M146 52h74v8h-74Z"
        stroke="#527a70"
        strokeDasharray="4 3"
        strokeWidth="1.6"
        fill="none"
      />
      <path d="M161 42v95m46-95v95" stroke="#81988d" strokeDasharray="3 4" strokeWidth="1" />
      {!v.raised && <Arrow d="M185 116V70" id={id + '-arrow'} />}
      <g
        data-mbs-lift="section"
        transform={`translate(0 ${y})`}
        stroke={copper}
        strokeWidth={v.component === 7 ? 2.8 : 1.6}
        fill="#e6b79b"
      >
        <path d="M147 -4h72v11h-72Z" />
        <path d="M147 6l9-9 9 9 9-9 9 9 9-9 9 9 9-9 9 9" fill="none" />
      </g>
      <path d="M153 152h16m29 0h16" stroke="#667c70" strokeWidth="3" />
      <text x="45" y="37" className="mbs-maptype">
        SkyPark
      </text>
      <text x="32" y="171" className="mbs-maptype">
        Ground
      </text>
    </>
  );
}

function Edge({ v, id }: { v: MbsControls; id: string }) {
  return (
    <>
      <path d="M33 68h254v24H33Z" fill={`url(#${id}-water)`} />
      <path
        d="M33 49v43h254V69h12"
        fill="none"
        stroke={v.component === 5 ? copper : ink}
        strokeWidth="4"
      />
      <path
        data-mbs-waterline="overflow"
        d="M33 68h260q10 0 10 10v9"
        fill="none"
        stroke={teal}
        strokeWidth="2.7"
      />
      <path d="M297 87v11h24v-9" fill="none" stroke="#697e70" strokeWidth="2" />
      <text x="222" y="40" className="mbs-maptype">
        Level lip
      </text>
      <path d="M273 42l20 20" fill="none" stroke="#628276" strokeWidth="1.2" />
      {v.below && (
        <>
          <path
            d="M31 130l260 22v8L31 138Z"
            fill={`url(#${id}-concrete)`}
            stroke={ink}
            strokeWidth="1.25"
          />
          {[61, 130, 199, 266].map((x, i) => {
            const length = 34 + i * 5.8;
            return (
              <g
                key={x}
                transform={`translate(${x} 96)`}
                data-mbs-support={i + 1}
                stroke={v.component === 9 ? copper : ink}
                fill="#d2c9ae"
                strokeWidth={v.component === 9 ? 2.2 : 1.5}
              >
                <rect x="-10" y="-2" width="20" height="5" />
                <path d={`M-2 3h4v${length - 4}h-4Z`} />
                <path d="M-5 11l10-3m-10 7 10-3m-10 7 10-3" />
                <path d={`M-8 ${length}h16v3H-8Z`} />
              </g>
            );
          })}
        </>
      )}
    </>
  );
}

function History({ year }: { year: number }) {
  const years = [1958, 1965, 1971, 1994, 2000, 2006, 2010],
    x = (i: number) => 28 + i * 49.7;
  return (
    <>
      <text x="25" y="53" className="mbs-maptype">
        Marina Bay chronology
      </text>
      <path d="M24 96h311" fill="none" stroke="#91a799" strokeWidth="2" />
      {years.map((y, i) => (
        <g key={y}>
          <path d={`M${x(i)} 92v8`} stroke={ink} strokeWidth="1.6" />
          {y === year && (
            <circle cx={x(i)} cy="96" r="7" fill={copper} stroke={light} strokeWidth="2" />
          )}
          <text
            x={x(i)}
            y={i % 2 ? 125 : 80}
            textAnchor="middle"
            className="mbs-maptype"
            fill={y === year ? copper : ink}
          >
            {y}
          </text>
        </g>
      ))}
    </>
  );
}

type DiagramKind = 'skyline' | 'bearing' | 'pool' | 'lift' | 'workshop' | 'edge' | 'history';
function Diagram({
  v,
  year,
  kind,
  active,
  label,
  caption,
  onInspect,
}: {
  v: MbsControls;
  year: number;
  kind: DiagramKind;
  active: boolean;
  label: string;
  caption: string;
  onInspect: (part: number) => void;
}) {
  const id = 'mbs' + useId().replace(/[^\w-]/g, '');
  let pins: Pin[] = [];
  let drawing;
  switch (kind) {
    case 'skyline':
      drawing = <Skyline v={v} id={id} />;
      pins = skylinePins(v.roofPart);
      break;
    case 'bearing':
      drawing = <Bearing v={v} id={id} />;
      pins = bearingPins(v.shifted);
      break;
    case 'pool':
    case 'workshop':
      drawing = <Pool v={v} id={id} sample={kind === 'workshop'} />;
      pins = poolPins(v, kind === 'workshop');
      break;
    case 'lift':
      drawing = <Lift v={v} id={id} />;
      pins = [pin(7, 182, v.raised ? 57 : 143, 265, v.raised ? 39 : 127)];
      break;
    case 'edge':
      drawing = <Edge v={v} id={id} />;
      pins = [pin(5, 72, 92, 53, 43)];
      if (v.below) pins.push(pin(9, 199, 114, 190, 151));
      break;
    case 'history':
      drawing = <History year={year} />;
      break;
  }
  const picked =
    active && pins.some((mark) => mark.part === v.component)
      ? mbsParts.find((part) => part.id === v.component)
      : undefined;
  return (
    <figure
      className="mbs-plate"
      data-mbs-section={kind}
      data-active={active}
      data-mbs-state={label}
    >
      <div className="mbs-plate-title">{label}</div>
      <div className="mbs-drawing">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label + '. ' + caption}>
          <defs>
            <pattern id={id + '-concrete'} width="9" height="9" patternUnits="userSpaceOnUse">
              <rect width="9" height="9" fill="#d9ded0" />
              <path d="M1 6l1-1m5-3 1 1" stroke="#9ba899" strokeWidth=".65" />
            </pattern>
            <linearGradient id={id + '-tower'} x1="0" x2="1">
              <stop stopColor="#a8c2bb" />
              <stop offset="1" stopColor="#e2e7d7" />
            </linearGradient>
            <linearGradient id={id + '-water'} x1="0" x2="0" y1="0" y2="1">
              <stop stopColor="#bee3dc" />
              <stop offset="1" stopColor="#92c8bd" />
            </linearGradient>
            <marker
              id={id + '-arrow'}
              viewBox="0 0 6 6"
              refX="5"
              refY="3"
              markerWidth="4"
              markerHeight="4"
              orient="auto"
            >
              <path d="M0 0L6 3 0 6 1.5 3Z" fill={teal} />
            </marker>
          </defs>
          {drawing}
          {active &&
            pins.map(({ part, point, label: end }) => (
              <g
                key={part}
                stroke={v.component === part ? copper : '#54776b'}
                fill={light}
                aria-hidden="true"
              >
                <path d={`M${point.join(' ')}L${end.join(' ')}`} strokeWidth="1.5" fill="none" />
                <circle cx={point[0]} cy={point[1]} r="2.2" strokeWidth="1.3" />
              </g>
            ))}
        </svg>
        {active &&
          pins.map(({ part, label: end }) => (
            <button
              key={part}
              className="mbs-pin"
              type="button"
              data-mbs-pin={part}
              style={
                {
                  '--x': (end[0] / W) * 100 + '%',
                  '--y': (end[1] / H) * 100 + '%',
                } as CSSProperties
              }
              aria-label={`${part} ${mbsParts[part - 1].title} on the drawing`}
              aria-pressed={v.component === part}
              onClick={() => onInspect(part)}
            >
              <span>{part}</span>
            </button>
          ))}
      </div>
      <figcaption>
        {picked && (
          <span className="mbs-drawing-callout" data-mbs-drawing-purpose={picked.id}>
            <strong>
              {picked.id} · {picked.title}
            </strong>{' '}
            {picked.purpose}
          </span>
        )}
        {caption}
      </figcaption>
    </figure>
  );
}

export default function MbsSection({
  value: v,
  year,
  onInspect,
}: {
  value: MbsControls;
  year: number;
  onInspect: (part: number) => void;
}) {
  const history = mbsHistoryFor(year),
    stop = mbsStop(v, year);
  if (history)
    return (
      <Diagram
        v={v}
        year={year}
        kind="history"
        active
        label={String(year)}
        caption={history[0]}
        onInspect={onInspect}
      />
    );
  if (stop === 1 || stop === 2) {
    return (
      <div className="mbs-comparisons" aria-label="Same view at rest and shifted">
        {[false, true].map((shifted) => {
          const active = v.shifted === shifted,
            state = { ...v, shifted, component: active ? v.component : 0 };
          return (
            <Diagram
              key={String(shifted)}
              v={state}
              year={year}
              kind={stop === 1 ? 'bearing' : 'pool'}
              label={shifted ? 'One tower shifts' : 'At rest'}
              active={active}
              caption={mbsCaption(state, year)}
              onInspect={onInspect}
            />
          );
        })}
      </div>
    );
  }
  const kind: DiagramKind =
    stop === 0
      ? 'skyline'
      : stop === 3
        ? v.workshop
          ? 'workshop'
          : 'lift'
        : year !== 2050 && v.answerPart === 4
          ? 'bearing'
          : year !== 2050 && v.answerPart === 6
            ? 'pool'
            : 'edge';
  const label = {
    skyline: 'Across Marina Bay',
    lift: v.raised ? 'At roof level' : 'At ground level',
    workshop: v.tested ? 'Workshop sample under movement' : 'Workshop sample at rest',
    edge: v.below ? 'Beneath the overflow edge' : 'At the overflow edge',
    bearing: 'Weight passes through the bearing',
    pool: 'The seal keeps the water in',
  }[kind];
  return (
    <Diagram
      v={v}
      year={year}
      kind={kind}
      active
      label={label}
      caption={mbsCaption(v, year)}
      onInspect={onInspect}
    />
  );
}
