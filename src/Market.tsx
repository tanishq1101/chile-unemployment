import { useRef, useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import rings from './chile.json';
import { impact, periods, rates, regions } from './model.ts';
import { es, Export, Intro, num, t } from './ui';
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
  const [period, periodSet] = useState(0),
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
  const periodChange = (i: number) => {
    periodSet(i);
    if (!rates[i][region]) select(i === 1 ? 3 : 9);
  };
  return (
    <div className="card mapCard stack">
      <div className="between">
        <h2>{t('Unemployment by region|Desocupación por región')}</h2>
        <div className="chips">
          {periods.map((n, i) => (
            <button
              key={i}
              onClick={() => periodChange(i)}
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
            {region === 9 && period === 0 && (
              <small>
                {t(
                  'Women 12% · Informal employment 32.2%|Mujeres 12% · Informalidad 32,2%',
                )}
              </small>
            )}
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
                <td>{show(rates[0][i])}</td>
                <td>{show(rates[1][i])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
const series = [
  [8.8, 8.8, 8.5, 8.7, 9, 10, 10.5, 10.5, 10.4, 10.3, 10.3, 10.5, 10.7],
  [8.4, 8.4, 8, 8.3, 8.3, 8.9, 9.1, 9.4, 9.4, 9.5, 9.6, 9.8, 10],
  [8.2, 8.1, 7.7, 8, 7.8, 8.1, 8, 8.6, 8.7, 8.9, 9.1, 9.3, 9.4],
];
const labels = ['Women|Mujeres', 'National|Nacional', 'Men|Hombres'];
const colors = ['#c83945', '#112542', '#1455de'];
function quarter(i: number) {
  const month = (offset: number) =>
    new Date(2025, 7 + i + offset).toLocaleString(es ? 'es-CL' : 'en', {
      month: 'short',
    });
  return month(0) + '–' + month(2) + ' ' + new Date(2025, 9 + i).getFullYear();
}
function Trend() {
  const [idx, set] = useState(12);
  const y = (n: number) => 20 + (11 - n) * 48;
  return (
    <div className="card stack">
      <h2>
        {t('Rolling three-month unemployment|Desocupación trimestral móvil')}
      </h2>
      <div className="row">
        {labels.map((s, i) => (
          <b key={i} style={{ color: colors[i] }}>
            {t(s)} {num(series[i][idx], 1)}%
          </b>
        ))}
      </div>
      <svg
        viewBox="0 0 540 245"
        width="100%"
        role="img"
        aria-label={t(
          'Rates by sex, August 2025 to October 2026|Tasas por sexo, agosto de 2025 a octubre de 2026',
        )}
        onPointerMove={(e) => {
          const b = e.currentTarget.getBoundingClientRect();
          set(
            Math.max(
              0,
              Math.min(
                12,
                Math.round((((e.clientX - b.left) * 540) / b.width - 44) / 40),
              ),
            ),
          );
        }}
      >
        <rect x={44} width="480" y={y(8.8)} height={28.8} fill="#edf3fc" />
        {[7, 8, 9, 10, 11].map((v) => (
          <g key={v}>
            <text x="3" y={y(v) + 5} fill="#506177">
              {v}%
            </text>
            <path d={'M44 ' + y(v) + 'h480'} stroke="#dfe5ef" strokeWidth={1} />
          </g>
        ))}
        <path
          d={'M' + (44 + idx * 40) + ' 20v192'}
          stroke="#a1b2cd"
          strokeDasharray="4 3"
        />
        {series.map((arr, i) => (
          <g key={i}>
            <polyline
              fill="none"
              stroke={colors[i]}
              strokeLinejoin="round"
              style={{ strokeWidth: 3 }}
              points={arr
                .map((v, k) => [44 + k * 40, y(v)].join(','))
                .join(' ')}
            />
            <circle
              cx={44 + idx * 40}
              cy={y(arr[idx])}
              fill={colors[i]}
              r={5}
            />
          </g>
        ))}
        <text x={44} y={239}>
          {quarter(0)}
        </text>
        <text x={524} textAnchor="end" y={239}>
          {quarter(12)}
        </text>
      </svg>
      <label>
        {quarter(idx)}
        <input
          type="range"
          aria-label={t('Period|Período')}
          min={0}
          max={12}
          value={idx}
          onChange={(e) => set(+e.target.value)}
        />
      </label>
      <small>
        {t(
          'Shaded band shows the prototype’s natural rate estimate of 8.2–8.8%.|La franja indica la tasa natural estimada de 8,2–8,8% del prototipo.',
        )}
      </small>
    </div>
  );
}
const industries = [
  'Information and communications|Información y comunicaciones',
  'Other services|Otros servicios',
  'Finance and insurance|Finanzas y seguros',
  'Manufacturing|Manufactura',
  'Construction|Construcción',
  'Education|Educación',
  'Transportation|Transporte',
];
const drivers = [
  'Labour costs rising faster than productivity|Costos laborales crecen más que la productividad',
  'Cyclical slowdown in 2026|Desaceleración cíclica en 2026',
  'Weak productivity and investment|Baja productividad e inversión',
  'Automation and technology adoption|Automatización y tecnología',
  'Skill gaps and mismatch|Brechas de habilidades',
  'Care and participation barriers for women|Cuidados y barreras de participación femenina',
  'Immigration|Inmigración',
];
export function Market() {
  return (
    <div className="stack">
      <Intro
        label="Labour market|Mercado laboral"
        title="Employment across Chile|El empleo en Chile"
        desc="Explore the prototype’s research snapshot. These historical figures have not been independently verified. Missing values are marked as unavailable.|Explora los datos del prototipo, sin verificación independiente. Las cifras faltantes no se sustituyen con las de otros períodos."
      />
      <Districts />
      <div className="grid2">
        <Trend />
        <div className="card stack">
          <h2>{t('Unemployment by age|Desocupación por edad')}</h2>
          <table>
            <thead>
              <tr>
                <th>{t('Age|Edad')}</th>
                <th>Jul–Sep 2025</th>
                <th>Jul–Sep 2026</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['15–24', 19.7, 24.4],
                ['25–49', 8.3, 9.7],
                ['50+', 6.5, 6.8],
              ].map(([age, a, b]) => (
                <tr key={age}>
                  <td>{age}</td>
                  <td>{num(+a, 1)}%</td>
                  <td className="red">{num(+b, 1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            {t(
              'The next rolling quarter put youth unemployment at 25.4%, up from 18.4% in the same quarter of 2019.|El siguiente trimestre móvil situó la desocupación juvenil en 25,4%, frente a 18,4% en el mismo trimestre de 2019.',
            )}
          </p>
          <hr />
          <h3>{t('Where the national rate sits|Tasa nacional en contexto')}</h3>
          <p>
            {t(
              'The 2010–19 average was 6.9%. The prototype places the natural rate at 8.2–8.8%, below the 10.0% observed in Aug–Oct 2026. Its proposed 2030 target is 7.5%.|El promedio de 2010–19 fue 6,9%. El prototipo sitúa la tasa natural en 8,2–8,8%, debajo del 10,0% de ago–oct 2026. Su meta propuesta para 2030 es 7,5%.',
            )}
          </p>
        </div>
      </div>
      <div className="grid2">
        <div className="card stack">
          <h2>{t('Jobs by sector|Empleo por sector')}</h2>
          <p>
            {t(
              'Year-on-year change in employment, Aug–Oct 2026. A decline alone cannot establish an effect of AI.|Cambio interanual del empleo, ago–oct 2026. Una caída por sí sola no demuestra un efecto de la IA.',
            )}
          </p>
          {[-18.9, -11.5, -11.4, -4.7, 4.3, 5.3, 8.3].map((v, i) => (
            <div key={i}>
              <div className="between">
                <span>{t(industries[i])}</span>
                <b className={v < 0 ? 'red' : 'green'}>
                  {v > 0 ? '+' : ''}
                  {num(v, 1)}%
                </b>
              </div>
              <div className="meter">
                <i
                  style={{
                    background: v < 0 ? 'var(--red)' : 'var(--green)',
                    width: Math.abs(v) * 5 + '%',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
        <div className="card stack">
          <h2>{t('Drivers in the research review|Factores del estudio')}</h2>
          <p>
            {t(
              'Ordered by the prototype’s assessment of importance. No causal shares are estimated.|Orden del prototipo según importancia. No se estiman proporciones causales.',
            )}
          </p>
          {drivers.map((d, i) => (
            <div className="row" key={d}>
              <span className="index">{i + 1}</span>
              {t(d)}
            </div>
          ))}
          <small>
            {t(
              'The review gives little weight to immigration. It reports lower unemployment for foreign nationals (7.6%) than Chileans (10.3%).|El estudio asigna poco peso a la inmigración. Reporta menor desocupación en personas extranjeras (7,6%) que chilenas (10,3%).',
            )}
          </small>
        </div>
      </div>
      <div className="card stack">
        <h2>{t('Where AI could help|Dónde podría ayudar la IA')}</h2>
        <table>
          <thead>
            <tr>
              <th>{t('AI potential|Potencial IA')}</th>
              <th>{t('High employment impact|Impacto laboral alto')}</th>
              <th>{t('Very high impact|Impacto muy alto')}</th>
            </tr>
          </thead>
          <tbody>
            {[
              [
                'Very high|Muy alto',
                'Productivity and work experience|Productividad y experiencia práctica',
                'Skills mismatch and market information|Desajuste de habilidades e información laboral',
              ],
              [
                'High|Alto',
                'Displacement, informality and location|Desplazamiento, informalidad y ubicación',
                'Diversification and job creation|Diversificación y creación de empleo',
              ],
              [
                'Moderate|Moderado',
                'Care, regulation and finance|Cuidados, regulación y financiamiento',
                'Weak domestic demand|Demanda interna débil',
              ],
            ].map((row) => (
              <tr key={row[0]}>
                {row.map((c) => (
                  <td key={c}>{t(c)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <div className="row">
          <a className="btn" href="#impact">
            {t('Simulate impact|Simular impacto')}
            <ArrowRight />
          </a>
          <a className="textBtn" href="#sources">
            {t('Review sources|Ver fuentes')}
          </a>
        </div>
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
