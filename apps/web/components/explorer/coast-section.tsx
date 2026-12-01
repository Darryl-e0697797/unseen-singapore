import { useId } from 'react';
import { coastCaption, type CoastControls } from './coast-controls';

export default function CoastSection({
  value: v,
  stop,
  stage,
  year,
}: {
  value: CoastControls;
  stop: number;
  stage: number;
  year: number;
}) {
  const id = useId().replaceAll(':', '');
  const historic = year < 2026;
  const operating = stop === 2;
  const layout = stop === 1 || stop === 4;
  const marine = stop === 3 && stage > 0;
  const offshore = stop === 4 || v.offshore;
  const high = operating ? v.operation !== 'gravity' : stop === 0 ? v.high : true;
  const inland = operating && v.operation === 'hold' ? 67 : 80;
  const sea = high ? 59 : 93;
  const showRain = !historic && (operating || (stop === 0 && v.rain));
  const arrow = (path: string, kind: string, blue = false) => (
    <path
      d={path}
      data-flow={kind}
      fill="none"
      stroke={blue ? '#185a87' : '#00675c'}
      strokeWidth="3.6"
      strokeLinejoin="round"
      markerEnd={`url(#${id}-${blue ? 'in' : 'out'})`}
    />
  );
  const water = (name: string, from: number, to: number, y: number) => (
    <g data-water={name} data-level={y}>
      <rect
        x={from}
        y={y}
        width={to - from}
        height={106 - y}
        fill={name === 'sea' ? '#b9d9e3' : '#b1d8c7'}
      />
      <path
        d={`M${from} ${y}H${to}`}
        stroke={name === 'sea' ? '#4b859b' : '#528a77'}
        strokeWidth="1.6"
      />
    </g>
  );
  return (
    <svg
      className="coast-section"
      role="img"
      viewBox={layout && !historic ? '0 0 330 178' : '0 0 330 135'}
      aria-label={coastCaption(v, stop, stage, year)}
    >
      <title>{coastCaption(v, stop, stage, year)}</title>
      <defs>
        <pattern id={id + '-soil'} width="8" height="8" patternUnits="userSpaceOnUse">
          <rect width="8" height="8" fill="#e4d3b4" />
          <path d="m-1 8 5-5m2 8 5-5" stroke="#c4ac88" strokeWidth=".8" />
        </pattern>
        {['in', 'out'].map((dir) => (
          <marker
            key={dir}
            id={id + '-' + dir}
            orient="auto"
            markerWidth="3.4"
            markerHeight="3.4"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
          >
            <path d="m0 0 10 5-10 5z" fill={dir === 'in' ? '#185a87' : '#00675c'} />
          </marker>
        ))}
      </defs>
      <rect width="330" height={layout && !historic ? 178 : 135} rx="2" fill="#faf8ef" />
      <g fontFamily="Arial, sans-serif" fontSize="12" fill="#26464a">
        {historic ? (
          <>
            <text x="12" y="25">
              {year} · Historical context
            </text>
            <path d="M12 106H318" stroke="#889a90" strokeDasharray="4 4" />
            <text x="12" y="61">
              {year === 1958
                ? 'First statutory Master Plan'
                : year === 1965
                  ? 'Bedok–Tanjong Rhu reclamation'
                  : 'Earlier East Coast reclamation'}
            </text>
            <text x="12" y="83">
              {year === 2000 ? 'Park and 1991 offshore idea' : 'Present-day map for orientation'}
            </text>
          </>
        ) : layout ? (
          <>
            <text x="12" y="20">
              {stop === 4
                ? 'Envisioned waterfront · 2050'
                : offshore
                  ? 'Offshore control sites'
                  : 'Controls at the park edge'}
            </text>
            {offshore ? (
              <>
                {water('inland', 39, 165, 78)}
                {water('sea', 196, 318, 86)}
                <path
                  d="M12 65H43L56 101H146L164 61 174 52H198L220 101H318V107H12Z"
                  fill={`url(#${id}-soil)`}
                  stroke="#627263"
                />
                <path d="M140 87h79l5 14h-86z" fill="#c1dbd0" stroke="#62796c" strokeWidth="1" />
                <path
                  data-gate="open"
                  d="M172 101l19-3 1 3-20 3z"
                  fill="#81968b"
                  stroke="#3d554c"
                />
                {arrow('M111 89q50 0 68 3t54 3', 'gravity')}
                {stop === 4 && v.access && (
                  <g data-lens="access">
                    <path d="M173 51H198" stroke="#635947" strokeWidth="4" />
                    <path d="M177 50v-8h18v8" fill="none" stroke="#655d50" />
                  </g>
                )}
                {stop === 4 && v.habitat && (
                  <g data-lens="habitat">
                    <path d="M200 59h7v8h6v6h6v6" fill="none" stroke="#5f906e" strokeWidth="5" />
                  </g>
                )}
              </>
            ) : (
              <>
                {water('inland', 13, 69, 78)}
                {water('sea', 164, 318, 77)}
                <path
                  d="M12 71H146L173 102H318V107H12Z"
                  fill={`url(#${id}-soil)`}
                  stroke="#657663"
                />
                <path d="M144 94V42h7v55" fill="#99a89b" stroke="#435a54" />
                <path d="M62 70h70" stroke="#746b59" strokeWidth="3" />
              </>
            )}
            <g data-topology={offshore ? 'two-central' : 'twelve-park'}>
              <path d="M12 113H318" stroke="#c3cec1" />
              {Array.from({ length: 12 }, (_, i) => (
                <circle
                  data-outlet-mark=""
                  key={i}
                  cx={18 + (i % 6) * 5.7}
                  cy={133 + Math.floor(i / 6) * 6.8}
                  r={1.95}
                  fill="#407e6e"
                />
              ))}
              {arrow('M65 136h17', 'connection')}
              {offshore ? (
                <>
                  <path d="M91 130h52l-5 12H96z" fill="#acd1bc" stroke="#628f7e" />
                  {arrow('M151 136h16', 'connection')}
                  {[0, 1].map((i) => (
                    <g key={i} data-control-mark="">
                      <rect
                        x={178 + i * 16}
                        y="129"
                        width="10"
                        height="14"
                        fill="#91a295"
                        stroke="#486361"
                      />
                      <path d={`M${180 + i * 16} 134h6m-6 4h6`} stroke="#e3e6d9" />
                    </g>
                  ))}
                  <text x="88" y="162">
                    Reservoir
                  </text>
                  <text x="165" y="162">
                    2 control sites
                  </text>
                </>
              ) : (
                <>
                  {Array.from({ length: 12 }, (_, i) => (
                    <rect
                      key={i}
                      data-control-mark=""
                      x={116 + (i % 6) * 6.2}
                      y={130 + Math.floor(i / 6) * 7}
                      width={4.8}
                      height={4.8}
                      fill="#89978a"
                      stroke="#4d655c"
                      strokeWidth=".65"
                    />
                  ))}
                  <text x="100" y="162">
                    12 park sites
                  </text>
                </>
              )}
              {arrow(offshore ? 'M219 136h23' : 'M188 136h54', 'connection')}
              <path d="M257 136q7-4 14 0t14 0t14 0" fill="none" stroke="#56829a" strokeWidth="2" />
              <text x="12" y="162">
                12 outlets
              </text>
              <text x="266" y="162">
                Sea
              </text>
            </g>
          </>
        ) : operating ? (
          <>
            <text x="12" y="19">
              {v.concept
                ? 'Long Island · proposed'
                : v.operation === 'hold'
                  ? 'Marina principle · illustrative hold'
                  : 'Marina Barrage · operating principle'}
            </text>
            {water('inland', 12, 170, inland)}
            {water('sea', 176, 318, sea)}
            {showRain && (
              <path d="M40 49l-4 7m17-7-4 7m17-7-4 7" stroke="#438ca3" strokeWidth="1.7" />
            )}
            <path d="M12 106h306" stroke="#92816a" strokeWidth="4" />
            <path
              data-gate={high ? 'closed' : 'open'}
              d={high ? 'M170 105V49h6v56Z' : 'M170 105l26-5 1 4-27 5Z'}
              fill="#81968b"
              stroke="#3d554c"
            />
            {high && (
              <>
                <path
                  d="M75 97V39H247v37"
                  fill="none"
                  stroke="#73847b"
                  strokeWidth="7"
                  strokeLinejoin="round"
                />
                <circle cx="75" cy="67" r="7" fill="#8d9b8e" stroke="#4b6458" />
              </>
            )}
            {v.operation === 'hold' && (
              <path
                data-level-line="earlier"
                d="M13 80h145"
                stroke="#526b63"
                strokeDasharray="4 3"
              />
            )}
            {v.operation === 'gravity' && arrow('M47 89h72q42 0 66 10h76', 'gravity')}
            {v.operation === 'pump' && (
              <>
                {arrow('M75 96V39h144', 'pump')}
                {arrow('M247 46v29', 'pump')}
              </>
            )}
            <text x="12" y="125">
              Inland water
            </text>
            <text x="318" y="125" textAnchor="end">
              Sea
            </text>
          </>
        ) : marine ? (
          <>
            <text x="12" y="20">
              Planned west of Bedok Jetty
            </text>
            {water('sea', 12, 318, 66)}
            <path d="M12 105h306" stroke="#b8a583" strokeWidth="5" />
            {stage === 1 ? (
              <g data-part="obstruction">
                <path d="M53 63h50v-5H68Z M84 58l31-32 2 3-17 28" fill="#a58d6d" stroke="#676e5e" />
                <path d="M116 28v54l-7 6m7-6 6 7" stroke="#607376" fill="none" />
                <path d="m101 103 3-12 10-4 12 9 2 7z" fill="#879288" />
              </g>
            ) : (
              <g data-part="bund">
                <path
                  d="M58 104 83 62h8l24 42Zm111 0 22-42h8l25 42Z"
                  fill="#dec48a"
                  stroke="#92794f"
                />
                {stage === 3 && <path data-part="fill" d="M98 77h85l-14 27h-54Z" fill="#c9ad70" />}
              </g>
            )}
            <path
              data-part="screen"
              d="M273 66q-5 17-3 34"
              fill="none"
              stroke="#315959"
              strokeWidth="2"
              strokeDasharray="3 2"
            />
            <circle cx="273" cy="65" r="3" fill="#bf8544" />
            <text x="12" y="126">
              {
                ['', 'Remove obstructions', 'Contain the work area', 'Place sand within the bund'][
                  stage
                ]
              }
            </text>
          </>
        ) : stop === 3 ? (
          <>
            <text x="12" y="20">
              Land investigation · September 2026
            </text>
            {water('sea', 194, 318, 90)}
            <path d="M12 68h155l40 38h111v5H12Z" fill={`url(#${id}-soil)`} stroke="#847b67" />
            <path d="M12 88h159m-159 11h174" stroke="#b99b76" />
            <path
              data-part="rig"
              d="m97 67 17-40 15 40Zm8-18h17m-12-13 10 17h-15m8-24v67"
              stroke="#74674a"
              strokeWidth="2"
              fill="none"
            />
            <text x="12" y="126">
              Sampling solid ground
            </text>
          </>
        ) : (
          <>
            <text x="12" y="20">
              East Coast Park · open outlet
            </text>
            {water('inland', 12, 65, 79)}
            {water('sea', 203, 318, sea)}
            <path
              d="M12 108V95h45l17-31H187l26 42h105v5H12Z"
              fill={`url(#${id}-soil)`}
              stroke="#847b67"
            />
            <path d="M53 83 73 86h125l6 10H70l-17-6Z" fill="#aecfbd" stroke="#75877b" />
            <path d="M81 63h91" stroke="#766d5b" strokeWidth="3" />
            {v.high
              ? arrow('M236 80q-14 10-31 11H90', 'inward', true)
              : arrow('M65 88q12 2 24 2h94l41 8', 'outward')}
            {showRain && <path d="m25 49-4 8m16-8-4 8m16-8-4 8" stroke="#488da3" strokeWidth="2" />}
            {v.rain && v.high && <path d="M29 93v-10m-3 3 3-4 3 4" stroke="#956d2f" fill="none" />}
            <text x="12" y="126">
              Inland
            </text>
            <text x="318" y="126" textAnchor="end">
              Sea
            </text>
          </>
        )}
      </g>
    </svg>
  );
}
