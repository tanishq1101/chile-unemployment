import { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowRight,
  ArrowUpRight,
  ChartNoAxesCombined,
  Users,
  GraduationCap,
  BriefcaseBusiness,
  FileClock,
  UserRound,
  ChevronDown,
  Sparkles,
  Menu,
  X,
  Building2,
  Wallet,
  Compass,
  ChartColumnIncreasing,
  BookOpen,
  ShieldCheck,
  Layers,
  SlidersHorizontal,
  Landmark,
  MoveDown,
} from 'lucide-react';
import { es, setLang, t, num, go } from './ui';
import { Guide, Openings, Registration, scrollToSection } from './Guide';
import { Career, hasProfile } from './Career';
import { Business } from './Business';
import { Market, Simulator } from './Market';
import { Research } from './Research';
import { Flight } from './Flight';
import { SearchDeck } from './Hero';
import { Jobs, Tracker } from './Jobs';
import { Money } from './Money';
import './style.css';
import './search.css';
import './hero.css';
import './landing.css';

const nav = [
  ['home', 'Home|Inicio'],
  ['jobs', 'Find jobs|Empleos'],
  ['tracker', 'My applications|Mis postulaciones'],
];
const services = [
  ['coach', 'AI coach|Coach IA', Sparkles],
  ['career', 'Career matches|Afinidad laboral', Compass],
  ['money', 'Salary & budget|Sueldo y presupuesto', Wallet],
  ['business', 'SME Copilot|Copiloto Pyme', Building2],
] as const;
const more = [
  ['market', 'Labour market|Mercado laboral', ChartColumnIncreasing],
  ['impact', 'Impact simulator|Simulador de impacto', SlidersHorizontal],
  ['plan', 'Pilot plan|Plan piloto', Landmark],
  ['architecture', 'Architecture|Arquitectura', Layers],
  ['safeguards', 'Safeguards|Protecciones', ShieldCheck],
  ['sources', 'Sources & notes|Fuentes y notas', BookOpen],
] as const;
const routes = [...nav, ...services, ...more];
function Brand() {
  return (
    <a className="brand" href="#home">
      <img alt="" src="mark.svg" width="36" height="36" />
      Chile Emplea <span>IA</span>
    </a>
  );
}
function Header({
  page,
  language,
}: {
  page: string;
  language: (b: boolean) => void;
}) {
  const [menu, open] = useState('');
  useEffect(() => {
    const close = () => open('');
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', key);
    window.addEventListener('click', close);
    return () => {
      window.removeEventListener('keydown', key);
      window.removeEventListener('click', close);
    };
  }, []);
  useEffect(() => open(''), [page]);
  const toggle = (id: string) => (e: React.MouseEvent) => {
    e.stopPropagation();
    open(menu === id ? '' : id);
  };
  const link = ([id, label]: readonly string[]) => (
    <a href={'#' + id} key={id} aria-current={page === id ? 'page' : undefined}>
      {t(label)}
    </a>
  );
  const renderMenu = (values: typeof more | typeof services) =>
    values.map(([id, label, I]) => (
      <a
        href={'#' + id}
        key={id}
        aria-current={page === id ? 'page' : undefined}
      >
        <I />
        {t(label)}
      </a>
    ));
  return (
    <header>
      <div className="wrap bar">
        <Brand />
        <nav>
          {nav.map(link)}
          <div className="drop">
            <button
              aria-expanded={menu === 'tools'}
              className={services.some((m) => m[0] === page) ? 'current' : ''}
              onClick={toggle('tools')}
            >
              {t('Tools|Herramientas')}
              <ChevronDown />
            </button>
            {menu === 'tools' && (
              <div className="popover">{renderMenu(services)}</div>
            )}
          </div>
          <div className="drop">
            <button
              aria-expanded={menu === 'more'}
              className={more.some((m) => m[0] === page) ? 'current' : ''}
              onClick={toggle('more')}
            >
              {t('Research|Estudios')} <ChevronDown />
            </button>
            {menu === 'more' && (
              <div className="popover">{renderMenu(more)}</div>
            )}
          </div>
        </nav>
        <div className="actions">
          <button
            type="button"
            className="languageSwitch"
            aria-label={es ? 'Switch to English' : 'Cambiar a español de Chile'}
            title={es ? 'Switch to English' : 'Cambiar a español de Chile'}
            onClick={() => language(!es)}
          >
            <span lang="es-CL" className={es ? 'activeLanguage' : ''}>
              ES
            </span>
            <span lang="en" className={!es ? 'activeLanguage' : ''}>
              EN
            </span>
          </button>
          {page === 'career' ? (
            <a className="btn top" href="#jobs">
              <BriefcaseBusiness />
              {t('Find jobs|Ver empleos')}
            </a>
          ) : (
            <a className="btn top" href="#career">
              <UserRound />
              {hasProfile()
                ? t('My profile|Mi perfil')
                : t('Create profile|Crear perfil')}
            </a>
          )}
          <button
            className="hamb"
            aria-label={t('Menu|Menú')}
            aria-expanded={menu === 'nav'}
            onClick={toggle('nav')}
          >
            {menu === 'nav' ? <X /> : <Menu />}
          </button>
        </div>
        {menu === 'nav' && (
          <div className="popover mobile">
            {nav.map(link)}
            {renderMenu(services)}
            {renderMenu(more)}
          </div>
        )}
      </div>
    </header>
  );
}
const stats = [
  [
    Users,
    'National unemployment|Desocupación nacional',
    10,
    '+1.6 pp year over year|+1,6 pp interanual',
  ],
  [
    GraduationCap,
    'Youth unemployment|Desocupación juvenil',
    25.4,
    'Ages 15–24|De 15 a 24 años',
  ],
  [
    BriefcaseBusiness,
    'People unemployed|Personas desocupadas',
    1036291,
    '+19.7% year over year|+19,7% interanual',
  ],
  [
    FileClock,
    'Informal employment|Ocupación informal',
    27,
    '+0.8 pp year over year|+0,8 pp interanual',
  ],
] as const;
export function Snapshot() {
  return (
    <section className="snapshot">
      <div className="snaphead">
        <h2>
          <ChartNoAxesCombined />
          {t('Labour market snapshot|Panorama laboral')}
        </h2>
        <span>{t('Aug–Oct 2026|Ago–Oct 2026')}</span>
        <a href="#market">
          {t('Explore data|Ver datos')} <ArrowRight />
        </a>
      </div>
      <div className="metrics">
        {stats.map(([Icon, label, n, note], i) => (
          <div key={label}>
            <div className={'badge c' + i}>
              <Icon />
            </div>
            <div>
              <div className="metricLabel">{t(label)}</div>
              <strong>{n > 100 ? num(n) : num(n, 1) + '%'}</strong>
              <small>
                {i !== 1 ? (
                  <>
                    <b>↗ {t(note).split(' ')[0]}</b>{' '}
                    {t(note).split(' ').slice(1).join(' ')}
                  </>
                ) : (
                  t(note)
                )}
              </small>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
const tools = [
  [
    'career',
    'Career matches|Afinidad laboral',
    'Discover roles that fit your skills.|Encuentra opciones para tus habilidades.',
  ],
  [
    'tracker',
    'Application tracker|Mis postulaciones',
    'Track interviews and follow-ups.|Organiza entrevistas y seguimientos.',
  ],
  [
    'money',
    'Salary & budget|Sueldo y presupuesto',
    'Compare pay and monthly costs.|Compara sueldos y gastos.',
  ],
  [
    'coach',
    'AI coach|Coach IA',
    'Practise interviews and polish your CV.|Practica entrevistas y mejora tu CV.',
  ],
] as const;
function Home() {
  return (
    <>
      <section className="sky">
        <div className="wrap scene">
          <div className="lead">
            <div className="overline">
              <span className="flag" aria-hidden="true" />
              {t('Youth employment in Chile|Empleo joven en Chile')}
            </div>
            <h1>
              {es ? 'Encuentra tu' : 'Find your first'}
              <br />
              <span>{es ? 'primera pega.' : 'job in Chile.'}</span>
            </h1>
            <p>
              {t(
                'No experience yet? Find internships and junior roles, draft a CV summary and practise interviews with AI.|¿Sin experiencia? Busca prácticas y empleos junior, mejora tu CV y ensaya entrevistas con IA.',
              )}
            </p>
          </div>
          <Flight />
          <button
            className="guideJump"
            onClick={() => scrollToSection('guide')}
          >
            <MoveDown size={17} />
            {t('How it works|Cómo funciona')}
          </button>
          <SearchDeck />
        </div>
      </section>
      <div className="wrap homeBody">
        <Guide />
        <Openings />
        <Registration />
        <section className="quick">
          <div className="between">
            <h2>{t('Your career toolkit|Herramientas para tu carrera')}</h2>
            <a className="textBtn" href="#business">
              {t('For businesses|Para empresas')} <ArrowUpRight size={17} />
            </a>
          </div>
          <div className="shortcuts">
            {tools.map(([id, name, desc], i) => (
              <a href={'#' + id} key={id} className={'shortcut tile' + i}>
                <div className={'toolArt icon' + i} />
                <ArrowUpRight className="corner" />
                <h3>{t(name)}</h3>
                <p>{t(desc)}</p>
              </a>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
function App() {
  const [hash, route] = useState(location.hash.slice(1) || 'home');
  const [, refresh] = useState(es);
  const page = hash.startsWith('money/')
    ? 'money'
    : hash === 'santiago'
      ? 'market'
      : hash === 'coach'
        ? 'career'
        : routes.some((r) => r[0] === hash)
          ? hash
          : 'home';
  useEffect(() => {
    const change = () => {
      route(location.hash.slice(1) || 'home');
      window.scrollTo(0, 0);
      document.querySelector('main')?.focus({ preventScroll: true });
    };
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);
  useEffect(() => {
    if (hash === 'guide') scrollToSection('guide');
  }, [hash]);
  useEffect(() => {
    const current =
      routes.find((r) => r[0] === hash) ?? routes.find((r) => r[0] === page)!;
    document.title = t(current[1]) + ' · Chile Emplea IA';
  }, [page, hash, es]);
  return (
    <>
      <a
        className="skip"
        href="#content"
        onClick={(e) => {
          e.preventDefault();
          document.querySelector('main')?.focus();
        }}
      >
        {t('Skip to content|Ir al contenido')}
      </a>
      <Header
        page={page}
        language={(b) => {
          setLang(b);
          refresh(b);
          try {
            localStorage.setItem('ce-lang', String(b));
          } catch {}
        }}
      />
      <main tabIndex={-1} id="content">
        {page === 'home' ? (
          <Home />
        ) : (
          <div className="wrap page">
            {page === 'jobs' ? (
              <Jobs />
            ) : page === 'tracker' ? (
              <Tracker />
            ) : page === 'money' ? (
              <Money key={hash} start={hash.split('/')[1] || ''} />
            ) : page === 'career' ? (
              <Career coach={hash === 'coach'} />
            ) : page === 'business' ? (
              <Business />
            ) : page === 'market' ? (
              <>
                {' '}
                <Market />
                <Snapshot />
                <div className="sourceLine">
                  {t(
                    'Figures from the research prototype.|Cifras del prototipo de investigación.',
                  )}{' '}
                  <a href="#sources">
                    {t('Sources and limitations|Fuentes y limitaciones')}
                  </a>
                </div>
                <section className="band">
                  <div>
                    <h2>
                      {t('How would a pilot work?|¿Cómo sería el piloto?')}
                    </h2>
                    <p>
                      {t(
                        'Explore the proposed rollout and how it would measure additional jobs.|Explora las etapas propuestas y cómo se medirían los empleos adicionales.',
                      )}
                    </p>
                  </div>
                  <a className="btn ghost" href="#plan">
                    {t('Explore the plan|Ver plan')}
                    <ArrowRight />
                  </a>
                </section>
              </>
            ) : page === 'impact' ? (
              <Simulator />
            ) : (
              <Research key={page} page={page} />
            )}
          </div>
        )}
      </main>
      <footer>
        <div className="wrap">
          <div>
            <Brand />
            <p>
              {t(
                'Independent project. No affiliation with the Chilean government, SENCE, BNE or INE.|Proyecto independiente sin afiliación al Gobierno de Chile, SENCE, BNE ni INE.',
              )}
            </p>
          </div>
          <div>
            {[...services, ...more].map(([id, label]) => (
              <a key={id} href={'#' + id}>
                {t(label)}
              </a>
            ))}
            <button onClick={() => go('home')}>{t('Home|Inicio')}</button>
          </div>
        </div>
      </footer>
    </>
  );
}
try {
  setLang(localStorage.getItem('ce-lang') !== 'false');
} catch {
  setLang(true);
}
createRoot(document.getElementById('root')!).render(<App />);
