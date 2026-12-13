import { useRef, useState } from 'react';
import {
  ArrowRight,
  RotateCcw,
  ChartNoAxesCombined,
  Users,
  BriefcaseBusiness,
  FileClock,
} from 'lucide-react';
import rings from './chile.json';
import { impact, regions } from './model.ts';
import { eneRelease, eneRegional, eneTrend } from './ine.ts';
import { es, Export, External, Intro, num, t } from './ui';
const centres = [
  [18.5, 69.7],
  [20.2, 69.5],
  [23.3, 69.1],
  [27.3, 69.9],
  [30.5, 71],
  [32.6, 71],
  [33.5, 70.6],
  [34.4, 71],
  [35.5, 71.5],
  [36.6, 72],
  [37.5, 72.5],
  [38.8, 72.3],
  [40, 72.6],
  [42.1, 72.7],
  [46, 73],
  [52.5, 71.8],
];
const sectors = [
  'Trade, transport, solar|Comercio, transporte, energía solar',
  'Mining and logistics|Minería y logística',
  'Mining technology and maintenance|Tecnología minera y mantenimiento',
  'Mining technology, maintenance, robotics and renewable energy|Tecnología minera, mantenimiento, robótica y energías renovables',
  'Agriculture, tourism, solar|Agricultura, turismo, energía solar',
  'Ports, logistics, e-commerce and IT|Puertos, logística, comercio electrónico y TI',
  'Digital services, retail and administration|Servicios digitales, comercio y administración',
  'Agriculture and food production|Agricultura y alimentos',
  'Agriculture and forestry|Agricultura y silvicultura',
  'Agriculture, forestry, agri-food|Agricultura, silvicultura y agroindustria',
  'Manufacturing, logistics, industrial maintenance|Manufactura, logística y mantenimiento industrial',
  'Agriculture, tourism and health services|Agricultura, turismo y salud',
  'Food production and health services|Alimentos y salud',
  'Aquaculture, logistics and food processing|Acuicultura, logística y alimentos',
  'Tourism, fishing, food production|Turismo, pesca y alimentos',
  'Energy, logistics and tourism|Energía, logística y turismo',
];
function Districts() {
  const { periods, rates } = eneRegional;
  const [period, periodSet] = useState(periods.length - 1),
    [region, select] = useState(location.hash === '#santiago' ? 6 : 9),
    [angle, rotate] = useState(-0.26);
  const [tilt, tiltTo] = useState(38);
  const elevation = (tilt * Math.PI) / 180;
  const height = (n: number | null) =>
    ((n === null ? 7 : n * 10) * Math.cos(elevation)) /
    Math.cos((38 * Math.PI) / 180);
  const drag = useRef<{ x: number; angle: number } | null>(null);
  function project(lat: number, lon: number) {
    const x = (lat - 36.5) * 18,
      y = (lon - 71) * 19;
    return [
      400 + x * Math.cos(angle) - y * Math.sin(angle),
      232 + Math.sin(elevation) * (x * Math.sin(angle) + y * Math.cos(angle)),
    ];
  }
  const path = rings
    .map(
      (r) =>
        'M' +
        r
          .map(([lon, lat]) => project(-lat, -lon).map(Math.round).join(','))
          .join('L') +
        'Z',
    )
    .join('');
  const rate = (i: number) => rates[period][i];
  const show = (n: number | null) =>
    n === null ? t('No data|Sin datos') : num(n, 1) + '%';
  return (
    <div className="card mapCard stack">
      <div className="between">
        <h2>{t('Unemployment by region|Desocupación por región')}</h2>
        <div className="chips">
          {periods.map((n, i) => (
            <button
              key={i}
              onClick={() => periodSet(i)}
              aria-pressed={i === period}
            >
              {t(n)}
            </button>
          ))}
        </div>
      </div>
      <div className="mapGrid">
        <div className="map">
          <svg
            viewBox="0 0 800 436"
            role="group"
            aria-label={t('Rotatable map of Chile|Mapa giratorio de Chile')}
            onPointerDown={(e) => {
              drag.current = { x: e.clientX, angle };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (drag.current)
                rotate(
                  Math.max(
                    -0.53,
                    Math.min(
                      0.53,
                      drag.current.angle + (e.clientX - drag.current.x) / 230,
                    ),
                  ),
                );
            }}
            onPointerUp={(e) => {
              if (drag.current && Math.abs(e.clientX - drag.current.x) < 6) {
                const b = e.currentTarget.getBoundingClientRect();
                const x = ((e.clientX - b.left) / b.width) * 800,
                  y = ((e.clientY - b.top) / b.height) * 436;
                const coords = centres.map(([a, b], i) => {
                  const [u, v] = project(a, b);
                  return Math.hypot(
                    u - x,
                    Math.max(0, y - v, v - height(rate(i)) - y),
                  );
                });
                const d = Math.min(...coords);
                if (d < 40) select(coords.indexOf(d));
              }
              drag.current = null;
            }}
            onPointerCancel={() => (drag.current = null)}
          >
            <path d={path} fill="#91b1db" transform="translate(0 7)" />
            <path d={path} fill="#c2d9fa" stroke="#90b5e9" strokeWidth=".5" />
            {centres.map(([a, b], i) => {
              const [x, y] = project(a, b),
                n = rate(i),
                h = height(n),
                c = n === null ? '#8a9bb4' : n >= 10 ? '#da4c51' : '#175fdf';
              return (
                <g
                  key={i}
                  transform={'translate(' + x + ' ' + y + ')'}
                  role="button"
                  tabIndex={0}
                  aria-label={regions[i] + ' ' + show(n)}
                  aria-pressed={region === i}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      select(i);
                    }
                  }}
                >
                  <title>{regions[i] + ' · ' + show(n)}</title>
                  <ellipse rx="10" ry="5" fill="#23457640" />
                  <rect x="-6" y={-h} width="12" height={h} rx="3" fill={c} />
                  <rect
                    x="0"
                    y={-h}
                    width="6"
                    height={h}
                    rx="2"
                    fill="#001d5630"
                  />
                  <ellipse
                    cy={-h}
                    rx="6"
                    ry="3"
                    fill={c}
                    stroke="white"
                    strokeWidth="1"
                  />
                  {region === i && (
                    <text
                      fontSize="20"
                      fontWeight="620"
                      fill="#18365a"
                      textAnchor={
                        x < 100 ? 'start' : x > 700 ? 'end' : 'middle'
                      }
                      y={-h - 24}
                    >
                      {regions[i]} · {show(n)}
                    </text>
                  )}
                  {region === i && (
                    <circle
                      cy={-h}
                      r="13"
                      fill="none"
                      stroke="#102c58"
                      strokeWidth="3"
                    />
                  )}
                </g>
              );
            })}
          </svg>
          <div className="between">
            <small>
              {t(
                'Drag to rotate · Select a column|Arrastra para girar · Elige una columna',
              )}
            </small>
            <button
              aria-label={t('Reset map|Restablecer mapa')}
              onClick={() => {
                rotate(-0.26);
                tiltTo(38);
              }}
            >
              <RotateCcw size={18} />
            </button>
          </div>
          <div className="viewControl">
            <label>
              {t('Rotation|Rotación')}
              <input
                type="range"
                min="-0.53"
                max="0.53"
                step="0.01"
                value={angle}
                onChange={(e) => rotate(+e.target.value)}
              />
            </label>
            <label>
              {t('3D tilt|Inclinación 3D')}
              <input
                type="range"
                min="22"
                max="56"
                step={1}
                value={tilt}
                onChange={(e) => tiltTo(+e.target.value)}
              />
            </label>
          </div>
        </div>
        <div className="stack">
          <label>
            {t('Region|Región')}
            <select value={region} onChange={(e) => select(+e.target.value)}>
              {regions.map((r, i) => (
                <option key={r} value={i}>
                  {r} · {show(rate(i))}
                </option>
              ))}
            </select>
          </label>
          <div aria-live="polite">
            <div className="big">{show(rate(region))}</div>
            <p>{t(periods[period])}</p>
          </div>
          <div>
            <h4>{t('Sectors to explore|Sectores a explorar')}</h4>
            <p>{t(sectors[region])}</p>
          </div>
          <a className="btn" href="#career">
            {t('Explore careers|Explorar ocupaciones')}
            <ArrowRight />
          </a>
        </div>
      </div>
      <small>
        {t(
          'Column height shows unemployment. Red ≥ 10%, blue below 10%, grey means unavailable. Positions are approximate. Sector ideas are illustrative. Map outline from Natural Earth.|La altura muestra desocupación. Rojo ≥ 10%, azul bajo 10%, gris sin datos. Posiciones aproximadas y sectores ilustrativos. Mapa de Natural Earth.',
        )}
      </small>
      <small>
        <External href={eneRegional.noteUrl}>
          {t('INE statistical note|Nota estadística del INE')}{' '}
          {eneRegional.noteNumber}
        </External>
        {' · '}
        {t(
          'Regional estimates and confidence intervals|Estimaciones regionales e intervalos de confianza',
        )}
      </small>
      <details>
        <summary>
          {t('Compare all 16 regions|Comparar las 16 regiones')}
        </summary>
        <table>
          <thead>
            <tr>
              <th>{t('Region|Región')}</th>
              {periods.map((p) => (
                <th key={p}>{t(p)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {regions.map((n, i) => (
              <tr key={n}>
                <td>{n}</td>
                {rates.map((values, j) => (
                  <td key={periods[j]}>{show(values[i])}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
const series: (number | null)[][] = [
  eneTrend.women,
  eneTrend.national,
  eneTrend.men,
];
const lastPeriod = eneTrend.national.length - 1;
const labels = ['Women|Mujeres', 'National|Nacional', 'Men|Hombres'];
const colors = ['#c83945', '#112542', '#1455de'];
function quarter(i: number) {
  const [year, month] = eneTrend.firstEndMonth.split('-').map(Number);
  const end = new Date(year, month - 1 + i);
  const start = new Date(year, month - 3 + i);
  const format = new Intl.DateTimeFormat(es ? 'es-CL' : 'en', {
    month: 'short',
  });
  return (
    format.format(start) + '–' + format.format(end) + ' ' + end.getFullYear()
  );
}
function Trend() {
  const [idx, set] = useState(lastPeriod);
  const step = 480 / lastPeriod;
  const values = series.flat().filter((n): n is number => n !== null);
  const low = Math.floor(Math.min(...values));
  const high = Math.max(low + 1, Math.ceil(Math.max(...values)));
  const interval = Math.ceil((high - low) / 4);
  const top = low + interval * 4;
  const ticks = Array.from({ length: 5 }, (_, i) => low + i * interval);
  const y = (n: number) => 20 + ((top - n) / (top - low)) * 192;
  const valueLabel = (value: number | null) =>
    value === null ? t('No data|Sin datos') : num(value, 1) + '%';
  // Each gap starts a new segment. Do not imply a value for an unverified month.
  function line(values: (number | null)[]) {
    return values
      .map((value, i) =>
        value === null
          ? ''
          : (i === 0 || values[i - 1] === null ? 'M' : 'L') +
            (44 + i * step) +
            ' ' +
            y(value),
      )
      .join(' ');
  }
  return (
    <div className="card stack">
      <h2>
        {t('Rolling three-month unemployment|Desocupación trimestral móvil')}
      </h2>
      <div className="row">
        {labels.map((s, i) => (
          <b key={i} style={{ color: colors[i] }}>
            {t(s)} {valueLabel(series[i][idx])}
          </b>
        ))}
      </div>
      <svg
        viewBox="0 0 540 245"
        width="100%"
        role="img"
        aria-label={
          t('Unemployment rates by sex|Tasas de desocupación por sexo') +
          ' · ' +
          quarter(0) +
          ' → ' +
          quarter(lastPeriod)
        }
        onPointerMove={(e) => {
          const b = e.currentTarget.getBoundingClientRect();
          set(
            Math.max(
              0,
              Math.min(
                lastPeriod,
                Math.round(
                  (((e.clientX - b.left) * 540) / b.width - 44) / step,
                ),
              ),
            ),
          );
        }}
      >
        {ticks.map((v) => (
          <g key={v}>
            <text x="3" y={y(v) + 5} fill="#506177">
              {v}%
            </text>
            <path d={'M44 ' + y(v) + 'h480'} stroke="#dfe5ef" strokeWidth={1} />
          </g>
        ))}
        <path
          d={'M' + (44 + idx * step) + ' 20v192'}
          stroke="#a1b2cd"
          strokeDasharray="4 3"
        />
        {series.map((arr, i) => {
          const point = arr[idx];
          return (
            <g key={i}>
              <path
                fill="none"
                stroke={colors[i]}
                strokeWidth={3}
                strokeLinejoin="round"
                d={line(arr)}
              />
              {point !== null && (
                <circle
                  cx={44 + idx * step}
                  cy={y(point)}
                  fill={colors[i]}
                  r={5}
                />
              )}
            </g>
          );
        })}
        <text x={44} y={239}>
          {quarter(0)}
        </text>
        <text x={524} textAnchor="end" y={239}>
          {quarter(lastPeriod)}
        </text>
      </svg>
      <label>
        {quarter(idx)}
        <input
          type="range"
          aria-label={t('Period|Período')}
          min={0}
          max={lastPeriod}
          value={idx}
          onChange={(e) => set(+e.target.value)}
        />
      </label>
    </div>
  );
}

function NationalOverview() {
  const { national, published, period, bulletinNumber, bulletinUrl } =
    eneRelease;
  const date = new Intl.DateTimeFormat(es ? 'es-CL' : 'en-GB', {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(new Date(published));
  const signed = (value: number) => (value > 0 ? '+' : '') + num(value, 1);
  const pp = (value: number) => signed(value) + ' pp';
  const stats = [
    [
      Users,
      'National unemployment|Desocupación nacional',
      num(national.unemploymentRate, 1) + '%',
      pp(national.unemploymentChangePp),
    ],
    [
      BriefcaseBusiness,
      'People unemployed|Personas desocupadas',
      t('About |Cerca de ') +
        num(Math.round(national.unemployed / 1000) * 1000),
      signed(national.unemployedChangePercent) + '%',
    ],
    [
      ChartNoAxesCombined,
      'Labour force participation|Participación laboral',
      num(national.participationRate, 1) + '%',
      pp(national.participationChangePp),
    ],
    [
      FileClock,
      'Informal employment|Ocupación informal',
      num(national.informalEmploymentRate, 1) + '%',
      pp(national.informalEmploymentChangePp),
    ],
  ] as const;
  return (
    <section className="snapshot" aria-labelledby="national-heading">
      <div className="snaphead">
        <h2 id="national-heading">
          {t('National indicators|Indicadores nacionales')}
        </h2>
        <span>{t(period)}</span>
        <External href={bulletinUrl}>
          {bulletinUrl.includes('/noticia/')
            ? t('INE release|Publicación del INE')
            : t('INE bulletin|Boletín INE') + ' ' + bulletinNumber}
        </External>
      </div>
      <p className="small">
        {t(
          'INE National Employment Survey (ENE) · Published |Encuesta Nacional de Empleo (ENE) del INE · Publicado el ',
        )}
        <time dateTime={published}>{date}</time>.
      </p>
      <p className="small eneSource">
        {t(
          'The dashboard checks INE daily and keeps the last verified release if a check fails. Annual changes use published estimates.|El panel consulta al INE a diario y conserva la última publicación verificada si falla la actualización. Las variaciones anuales usan estimaciones publicadas.',
        )}
      </p>
      <div className="metrics">
        {stats.map(([Icon, label, value, change], i) => (
          <div key={label}>
            <div className={'badge c' + i}>
              <Icon />
            </div>
            <div>
              <div className="metricLabel">{t(label)}</div>
              <strong>{value}</strong>
              <small>
                {i === 2 ? change : <b>{change}</b>}{' '}
                {t('year over year|interanual')}
              </small>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Market() {
  const { national } = eneRelease;
  return (
    <div className="stack">
      <Intro
        label="Labour market|Mercado laboral"
        title="Employment across Chile|El empleo en Chile"
        desc="Explore official unemployment estimates from Chile’s National Statistics Institute. Each figure covers a rolling three-month period.|Explora las estimaciones oficiales de desocupación del Instituto Nacional de Estadísticas de Chile. Cada cifra corresponde a un trimestre móvil."
      />
      <NationalOverview />
      <Districts />
      <div className="grid2">
        <Trend />
        <div className="card stack">
          <h2>{t('More national indicators|Más indicadores nacionales')}</h2>
          <dl className="stack tight">
            <div className="between">
              <dt>{t('Employment rate|Tasa de ocupación')}</dt>
              <dd>
                <b>{num(national.employmentRate, 1)}%</b>
              </dd>
            </div>
            <div className="between">
              <dt>
                {t('Unemployment among women|Desocupación de las mujeres')}
              </dt>
              <dd>
                <b>{num(eneTrend.women[lastPeriod], 1)}%</b>
              </dd>
            </div>
            <div className="between">
              <dt>{t('Unemployment among men|Desocupación de los hombres')}</dt>
              <dd>
                <b>{num(eneTrend.men[lastPeriod], 1)}%</b>
              </dd>
            </div>
          </dl>
        </div>
      </div>
      <div className="row">
        <a className="textBtn" href="#sources">
          {t('Review sources and limitations|Ver fuentes y limitaciones')}
        </a>
        <a className="textBtn" href="#impact">
          {t('Explore the impact simulator|Explorar el simulador de impacto')}{' '}
          <ArrowRight size={16} />
        </a>
      </div>
    </div>
  );
}

const sliders = [
  ['Gross placements|Colocaciones brutas', 0, 200000, 5000],
  ['Displacement|Desplazamiento', 0, 80, 5],
  ['Deadweight|Peso muerto', 0, 80, 5],
  [
    'Annual value added per worker (US$)|Valor anual por trabajador (US$)',
    10000,
    50000,
    1000,
  ],
  ['GDP share in adopting firms|PIB de empresas que adoptan IA', 0, 40, 1],
  [
    'Sustained value-added gain|Aumento sostenido del valor agregado',
    0,
    20,
    0.5,
  ],
] as const;
const trials = [
  [
    '+0.6%',
    'Sweden · Employment within six months, randomised vacancy recommendations|Suecia · Empleo en seis meses, recomendaciones aleatorias',
  ],
  [
    '+2%',
    'France · Job finding among women, randomised trial|Francia · Acceso al empleo de mujeres, ensayo aleatorio',
  ],
  [
    '+44%',
    'Scotland · Interviews, randomised occupational advice|Escocia · Entrevistas, orientación ocupacional aleatoria',
  ],
  [
    '+8 pp',
    'Talento Digital para Chile · Formal employment at six months, impact evaluation|Talento Digital para Chile · Empleo formal a seis meses, evaluación de impacto',
  ],
  [
    '~15%',
    'Support agents · Productivity, natural experiment|Agentes de soporte · Productividad, experimento natural',
  ],
  [
    '0',
    'Denmark · Net gain at full scale after displacement, randomised trial|Dinamarca · Ganancia neta a escala tras desplazamiento, ensayo aleatorio',
  ],
  [
    '+31%',
    'Korea Work24 · Placement counts in 2023, no control group|Corea Work24 · Colocaciones 2023, sin grupo de control',
  ],
];
export function Simulator() {
  const [v, set] = useState([50000, 0, 0, 25000, 10, 5]);
  const out = impact(v);
  const usd = (n: number) => 'US$' + num(n);
  const results = [
    num(out.jobs),
    num(out.rate, 2) + '%',
    usd(out.annual),
    usd(out.perPerson),
  ];
  const names = [
    'Net additional jobs|Empleos adicionales netos',
    'Unemployment rate|Tasa de desocupación',
    'Annual GDP added|PIB anual adicional',
    'GDP per person added|PIB adicional por persona',
  ];
  const value = (i: number) =>
    num(v[i], v[i] % 1 ? 1 : 0) + ([1, 2, 4, 5].includes(i) ? '%' : '');
  const slider = (i: number) => {
    const [n, min, max, step] = sliders[i];
    return (
      <label key={i}>
        <span className="between">
          {t(n)}
          <b>{value(i)}</b>
        </span>
        <input
          aria-label={t(n)}
          type="range"
          min={min}
          max={max}
          step={step}
          value={v[i]}
          onChange={(e) =>
            set(v.map((x, j) => (i === j ? +e.target.value : x)))
          }
        />
      </label>
    );
  };
  const extra =
    num((v[4] * v[5]) / 100, 2) +
    '% ' +
    t('of GDP|del PIB') +
    ' · ' +
    usd(out.productivity) +
    ' · ' +
    usd(out.perCapita) +
    t(' per person| por persona');
  const warning = t(
    'Keep productivity separate from job gains to avoid double counting. Costs and feedback effects are excluded.|Mantén la productividad aparte del empleo para evitar duplicaciones. Se excluyen costos y efectos indirectos.',
  );
  return (
    <div className="stack">
      <Intro
        label="Impact simulator|Simulador de impacto"
        title="How many jobs would be additional?|¿Cuántos empleos serían adicionales?"
        desc="Test assumptions against the prototype’s fixed baseline. These scenarios illustrate arithmetic, not forecasts.|Prueba supuestos con la base fija del prototipo. Estos escenarios son ejercicios, no pronósticos."
      />
      <div className="grid2">
        <div className="card stack">
          <h2>{t('Hiring scenario|Escenario de contratación')}</h2>
          <div className="chips">
            {[
              'Conservative|Conservador',
              'Moderate|Moderado',
              'Ambitious|Ambicioso',
            ].map((s, i) => {
              const n = [25000, 50000, 100000][i];
              return (
                <button
                  key={i}
                  aria-pressed={v[0] === n && !v[1] && !v[2] && v[3] === 25000}
                  onClick={() => set([n, 0, 0, 25000, v[4], v[5]])}
                >
                  {t(s)}
                </button>
              );
            })}
          </div>
          {[0, 1, 2, 3].map(slider)}
          <small>
            {t(
              'Displacement means someone else loses a job opportunity. Deadweight counts hires that would happen anyway. Each discount applies to the remaining total.|El desplazamiento quita una oportunidad a otra persona. El peso muerto cuenta contrataciones que ocurrirían igual. Cada descuento se aplica al saldo.',
            )}
          </small>
        </div>
        <div className="card stack" aria-live="polite">
          <h2>{t('Estimated change|Cambio estimado')}</h2>
          {names.map((s, i) => (
            <div key={i}>
              <small>{t(s)}</small>
              <div className="big">{results[i]}</div>
            </div>
          ))}
          <div className="meter rate">
            <i style={{ width: Math.min(100, out.rate * 10) + '%' }} />
          </div>
          <small>
            {t(
              'Band 8.2–8.8%. Baseline 1,036,291 unemployed ÷ 10,387,288 workers = 9.98% (10.0% rounded). Population 19,859,921.|Banda 8,2–8,8%. Base de 1.036.291 personas desocupadas ÷ 10.387.288 activas = 9,98% (10,0% redondeado). Población 19.859.921.',
            )}
          </small>
        </div>
      </div>
      <div className="card stack">
        <h2>
          {t(
            'Separate productivity scenario|Escenario separado de productividad',
          )}
        </h2>
        <div className="grid2">
          {slider(4)}
          {slider(5)}
        </div>
        <h3>{extra}</h3>
        <p>
          {t(
            '2025 GDP baseline US$357.37 billion. |PIB base 2025 de US$357.370 millones. ',
          )}
          {warning}
        </p>
        <div>
          <Export
            label="Download scenario|Descargar escenario"
            file="scenario.txt"
            body={[
              ...sliders.map(([s], i) => t(s) + ' ' + value(i)),
              ...names.map((s, i) => t(s) + ' ' + results[i]),
              extra,
              warning,
            ].join('\n')}
          />
        </div>
      </div>
      <div className="card stack">
        <h2>{t('Evidence from the prototype|Evidencia del prototipo')}</h2>
        <p>
          {t(
            'Outcomes and study designs differ. An interview increase does not imply the same change in jobs.|Los estudios miden resultados distintos. Más entrevistas no implican el mismo aumento de empleos.',
          )}
        </p>
        <table>
          <tbody>
            {trials.map(([n, s]) => (
              <tr key={n}>
                <td>{n}</td>
                <td>{t(s)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <a className="textBtn" href="#sources">
          {t('View sources →|Ver fuentes →')}
        </a>
      </div>
    </div>
  );
}
