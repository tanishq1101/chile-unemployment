import { entryRoutes, vacancies, jobLabel } from './vacancies';
import { useState, useEffect, useRef, useMemo, type ReactNode } from 'react';
import {
  Bookmark,
  Search,
  MapPin,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  CalendarPlus,
  Plus,
  X,
  Trash2,
  Sparkles,
  BriefcaseBusiness,
  Wallet,
  Clock3,
  Check,
  RefreshCw,
} from 'lucide-react';
import { t, go, es, External, Intro, download, Export } from './ui';
import {
  initial,
  findJobs,
  stages,
  safeLink,
  calendar,
  today,
  salaryAmount,
  type Job,
  type Entry,
  type Filters,
} from './search.ts';
import { goToCoach } from './context.ts';

const provider = 'https://www.getonbrd.com';
const cities = [
  'Remote',
  'Santiago',
  'Valparaíso',
  'Viña del Mar',
  'Concepción',
  'Rancagua',
  'Osorno',
  'Puerto Montt',
  'Melipilla',
  'San Vicente',
];
const key = 'ce-applications-v1';
let last = initial;
let stored: Entry[] = [];
function load() {
  try {
    const data = JSON.parse(localStorage.getItem(key) || '[]');
    if (Array.isArray(data))
      stored = data.filter(
        (e) =>
          e &&
          /^[a-z0-9-]+$/.test(e.id) &&
          [e.id, e.title, e.company, e.url, e.notes, e.next].every(
            (x) => typeof x === 'string',
          ) &&
          stages[e.stage] &&
          (!e.url || safeLink(e.url)),
      );
  } catch {}
  return stored;
}
function useEntries() {
  const [items, set] = useState(load);
  const [failed, fail] = useState(false);
  useEffect(() => {
    function sync(e: StorageEvent) {
      if (e.key === key) set(load());
    }
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);
  function update(next: Entry[]) {
    stored = next;
    set(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      fail(false);
    } catch {
      fail(true);
    }
  }
  return { items, update, failed };
}
let requestedJob: Job | undefined;
export function search(f: Partial<Filters>, job?: Job) {
  requestedJob = job;
  last = { ...initial, ...f };
  go('jobs');
}
export function JobSearch({
  results,
  submit,
}: {
  results?: Filters;
  submit?: (f: Filters) => void;
}) {
  const [q, setQ] = useState(results?.q || ''),
    [city, setCity] = useState(results?.city || '');
  useEffect(() => {
    if (results) {
      setQ(results.q);
      setCity(results.city);
    }
  }, [results?.q, results?.city]);
  return (
    <form
      className="jobSearch"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        if (submit && results) {
          submit({ ...results, q, city });
          document.querySelector<HTMLElement>('.jobsGrid')?.focus();
        } else search({ q, city });
      }}
    >
      <label>
        <Search />
        <input
          type="search"
          maxLength={120}
          aria-label={t('Title, skill or company|Cargo, habilidad o empresa')}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            if (results && submit) submit({ ...results, q: e.target.value });
          }}
          placeholder={t(
            'Job title, skill or company|Cargo, habilidad o empresa',
          )}
        />
      </label>
      <label>
        <MapPin />
        <select
          aria-label={t('Location|Ubicación')}
          value={city}
          onChange={(e) => {
            setCity(e.target.value);
            if (results && submit) submit({ ...results, city: e.target.value });
          }}
        >
          <option value="">{t('All locations|Ubicación')}</option>
          {cities.map((c) => (
            <option value={c} key={c}>
              {c === 'Remote' ? t('Remote|Remoto') : c}
            </option>
          ))}
        </select>
        <ChevronDown className="chev" />
      </label>
      <button className="btn">{t('Search jobs|Buscar')}</button>
    </form>
  );
}
export function Popular() {
  return (
    <div className="popular">
      <b>{t('Try|Prueba')}</b>
      {[
        ...entryRoutes,
        { label: 'Remote|Remoto', filter: { city: 'Remote' } },
      ].map(({ label, filter }) => (
        <button key={label} onClick={() => search(filter)}>
          {t(label)}
        </button>
      ))}
    </div>
  );
}
export function Modal({
  children,
  onClose,
  name,
}: {
  children: ReactNode;
  onClose: () => void;
  name: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={name}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="dialogContent stack">
        <div className="between">
          <h2>{name}</h2>
          <button
            className="square"
            aria-label={t('Close|Cerrar')}
            onClick={onClose}
          >
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
function MoreSources() {
  return (
    <div className="card stack tight">
      <h3>{t('Other job boards|Otras bolsas de empleo')}</h3>
      <p className="small">
        {t(
          'For local trades, public services and other sectors, try these portals. You can add any listing to your tracker.|Para oficios, servicios públicos y otros sectores, revisa estos portales. Puedes agregar cualquier aviso al seguimiento.',
        )}
      </p>
      <div className="row">
        <External href="https://www.bne.cl/buscar-empleo">
          Bolsa Nacional de Empleo
        </External>
        <External href="https://www.empleospublicos.cl/">
          Empleos Públicos
        </External>
        <External href="https://www.chiletrabajos.cl/">Chiletrabajos</External>
        <External href="https://www.linkedin.com/jobs/">LinkedIn</External>
      </div>
    </div>
  );
}
const warning =
  'Browser storage unavailable. Export your list before leaving.|No se puede guardar en el navegador. Descarga tu lista antes de salir.';
export function Jobs() {
  const [jobs, setJobs] = useState<Job[]>([]),
    [status, setStatus] = useState('loading'),
    [retry, reload] = useState(0);
  const [filters, change] = useState(last),
    [count, more] = useState(10),
    [active, show] = useState<Job | undefined>(requestedJob);
  useEffect(() => {
    requestedJob = undefined;
  }, []);
  const { items, update, failed } = useEntries();
  useEffect(() => {
    let mounted = true;
    async function refresh() {
      try {
        if (location.protocol === 'file:') throw Error();
        const { data, updated, cached } = await vacancies();
        if (mounted) {
          setJobs(data);
          setStatus(
            (cached ? t('Cached · |En caché · ') : '') +
              new Date(updated).toLocaleString(es ? 'es-CL' : 'en-US', {
                dateStyle: 'medium',
                timeStyle: 'short',
              }),
          );
        }
      } catch {
        if (mounted) {
          setStatus('failed');
          setJobs([]);
        }
      }
    }
    setStatus('loading');
    refresh();
    const timer = setInterval(refresh, 30 * 60 * 1000);
    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, [retry, es]);
  const rows = useMemo(() => findJobs(jobs, filters), [jobs, filters]);
  function submit(f: Filters) {
    change(f);
    last = f;
    more(10);
  }
  const saved = (job: Job) => items.some((i) => i.url === job.url);
  function save(j: Job) {
    if (saved(j)) return;
    update([
      {
        title: j.title,
        company: j.company,
        url: j.url,
        notes: '',
        stage: 0,
        next: '',
        id: crypto.randomUUID(),
        source: true,
      },
      ...items,
    ]);
  }
  function saveButton(j: Job) {
    return saved(j) ? (
      <a className="save saved" href="#tracker">
        <Check size={17} />
        {t('Saved|Guardada')}
      </a>
    ) : (
      <button
        className="save"
        aria-label={t('Save |Guardar ') + j.title}
        onClick={() => save(j)}
      >
        <Bookmark size={17} />
        {t('Save|Guardar')}
      </button>
    );
  }
  function pay(j: Job) {
    const amounts = salaryAmount(j.salary);
    if (!amounts) return null;
    return (
      <div className="row">
        {amounts
          .filter((a, i) => amounts.indexOf(a) === i)
          .map((a) => (
            <a key={a} className="textBtn" href={'#money/' + a}>
              <Wallet size={16} /> {t('Compare|Comparar')} US${a} →
            </a>
          ))}
      </div>
    );
  }
  return (
    <div className="stack">
      <div className="between">
        <h1>{t('Find jobs|Buscar empleos')}</h1>
        <a className="btn outline" href="#tracker">
          <Bookmark />
          {t('My applications|Mis postulaciones')} ({items.length})
        </a>
      </div>
      <JobSearch results={filters} submit={submit} />
      <div className="filterRow">
        {(
          [
            ['category', 'All categories|Toda categoría'],
            ['type', 'Job type|Jornada'],
            ['level', 'Experience|Experiencia'],
          ] as const
        ).map(([k, label]) => (
          <select
            key={k}
            aria-label={t(label)}
            value={filters[k]}
            onChange={(e) => submit({ ...filters, [k]: e.target.value })}
          >
            <option value="">{t(label)}</option>
            {[...new Set([...jobs.map((j) => j[k]), filters[k]])]
              .filter(Boolean)
              .sort()
              .map((x) => (
                <option key={x} value={x}>
                  {jobLabel(x, t)}
                </option>
              ))}
          </select>
        ))}
        <label className="check">
          <input
            type="checkbox"
            checked={filters.paid}
            onChange={(e) => submit({ ...filters, paid: e.target.checked })}
          />
          {t('Salary listed|Con sueldo')}
        </label>
        <button className="textBtn" onClick={() => submit({ ...initial })}>
          {t('Reset|Limpiar')}
        </button>
      </div>
      {failed && <p role="alert">{t(warning)}</p>}
      <div className="jobsGrid" tabIndex={-1}>
        <div className="stack tight">
          {status === 'loading' ? (
            <p className="notice" role="status">
              {t('Loading vacancies…|Buscando ofertas…')}
            </p>
          ) : status === 'failed' ? (
            <div className="card stack">
              <h3>
                {t('Live listings are unavailable|Ofertas no disponibles')}
              </h3>
              <p>
                {t(
                  'Check your connection or search the other job boards.|Revisa tu conexión o busca en los otros portales.',
                )}
              </p>
              <button className="btn outline" onClick={() => reload(retry + 1)}>
                <RefreshCw />
                {t('Try again|Reintentar')}
              </button>
            </div>
          ) : (
            <>
              <div className="between">
                <span role="status">
                  <b>{rows.length}</b> {t('results from|resultados de')}{' '}
                  <External href={provider}>Get on Board</External>
                </span>
                <small>{status}</small>
              </div>
              {!rows.length && (
                <div className="card stack">
                  <h3>
                    {t('No matches for these filters|No hay coincidencias')}
                  </h3>
                  <p>
                    {t(
                      'Try a shorter search in English or Spanish. Only listings that say “Remote” appear in the remote filter.|Prueba una búsqueda más breve en español o inglés. El filtro remoto solo incluye avisos marcados “Remote”.',
                    )}
                  </p>
                  <button
                    className="btn"
                    onClick={() => submit({ ...initial })}
                  >
                    {t('Show all jobs|Ver todos los empleos')}
                  </button>
                </div>
              )}
              {rows.slice(0, count).map((j, i) => (
                <article className="jobRow card" key={j.url}>
                  <div className={'monogram c' + (i % 4)} aria-hidden="true">
                    {j.company.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="stack tight">
                    <div>
                      <h3>
                        <button className="jobTitle" onClick={() => show(j)}>
                          {j.title}
                        </button>
                      </h3>
                      <External href={j.companyUrl}>{j.company}</External>
                    </div>
                    <div className="jobMeta">
                      <span>
                        <MapPin />
                        {jobLabel(j.city || j.country, t)}
                      </span>
                      <span>
                        <Clock3 />
                        {jobLabel(j.type, t)}
                      </span>
                      <span>
                        <BriefcaseBusiness />
                        {jobLabel(j.level, t)}
                      </span>
                    </div>
                    {j.salary && <b className="green">{j.salary}</b>}
                    <div className="between">
                      <small>{j.date}</small>
                      <External href={j.url}>
                        {t('View on Get on Board|Ver en Get on Board')}
                      </External>
                    </div>
                  </div>
                  {saveButton(j)}
                </article>
              ))}
              {rows.length > count && (
                <button
                  className="btn outline"
                  onClick={() => more(count + 10)}
                >
                  {t('Load more jobs|Cargar más empleos')}
                </button>
              )}
            </>
          )}
        </div>
        <aside className="stack">
          <div className="card stack tight">
            <h3>{t('About these vacancies|Sobre estas ofertas')}</h3>
            <p className="small">
              {t(
                'Technology and business roles in Chile, plus remote listings. Check location and eligibility with the employer. Saved jobs stay in this browser.|Puestos de tecnología y negocios en Chile y ofertas remotas. Confirma requisitos y ubicación con la empresa. Los avisos guardados quedan en este navegador.',
              )}
            </p>
            <External href={provider}>Get on Board</External>
          </div>
          <MoreSources />
          <a href="#career" className="btn outline">
            {t('Match my skills|Comparar habilidades')}
            <ArrowRight />
          </a>
        </aside>
      </div>
      {active && (
        <Modal name={active.title} onClose={() => show(undefined)}>
          <div className="between">
            <External href={active.companyUrl}>{active.company}</External>
            {saveButton(active)}
          </div>
          <div className="jobMeta">
            {[
              active.city,
              active.country,
              active.type,
              active.level,
              active.category,
            ]
              .filter(Boolean)
              .map((x, i) => (
                <span key={i}>{jobLabel(x, t)}</span>
              ))}
          </div>
          {active.salary && (
            <>
              <b className="green">{active.salary}</b>
              {pay(active)}
            </>
          )}
          <div className="row">
            <a
              className="btn"
              href={active.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t('Apply on Get on Board|Postular en Get on Board')}{' '}
              <ArrowUpRight />
            </a>
            <button className="btn outline" onClick={() => goToCoach(active)}>
              <Sparkles />
              {t('Prepare with AI coach|Preparar con coach IA')}
            </button>
          </div>
          <h3>{t('Requirements|Requisitos')}</h3>
          <p className="pre">{active.description}</p>
          <small>
            Get on Board · {t('Published|Publicación')} {active.date} ·{' '}
            {t('Closes|Cierre')} {active.expire}
          </small>
        </Modal>
      )}
    </div>
  );
}
export function Tracker() {
  const { items, update, failed } = useEntries();
  const [editing, edit] = useState<Entry>(),
    [stage, filter] = useState(-1),
    [deleted, restore] = useState<Entry>();
  const rows = items
    .filter((i) => stage < 0 || i.stage === stage)
    .sort((a, b) => (a.next || 'z').localeCompare(b.next || 'z'));
  const replace = (v: Entry) =>
    update(
      items.some((i) => i.id === v.id)
        ? items.map((i) => (i.id === v.id ? v : i))
        : [v, ...items],
    );
  const fresh = () =>
    edit({
      title: '',
      company: '',
      url: '',
      notes: '',
      stage: 0,
      next: '',
      id: crypto.randomUUID(),
    });
  const exportText = items
    .map((i) =>
      [i.title, i.company, t(stages[i.stage]), i.next, i.url, i.notes].join(
        '\n',
      ),
    )
    .join('\n\n');
  const due = items.filter(
    (i) => i.next && i.next <= today() && i.stage < 4,
  ).length;
  return (
    <div className="stack">
      <div className="between">
        <h1>{t('My applications|Mis postulaciones')}</h1>
        <div className="row">
          {!!items.length && (
            <Export body={exportText} file="applications.txt" />
          )}
          <button className="btn" onClick={fresh}>
            <Plus />
            {t('Add application|Agregar postulación')}
          </button>
        </div>
      </div>
      <p>
        {t(
          'Saved only in this browser. Status changes are private and never send an application.|Solo se guarda en este navegador. Los cambios son privados y no envían postulaciones.',
        )}
      </p>
      {failed && <p role="alert">{t(warning)}</p>}
      {!!due && (
        <div className="notice">
          {t('Follow-ups due|Seguimientos pendientes')} · {due}
        </div>
      )}
      <div className="chips">
        {['All|Todas', ...stages].map((s, i) => (
          <button
            key={i}
            aria-pressed={stage === i - 1}
            onClick={() => filter(i - 1)}
          >
            {t(s)} ·{' '}
            {i ? items.filter((v) => v.stage === i - 1).length : items.length}
          </button>
        ))}
      </div>
      {deleted && (
        <div className="between notice">
          {t('Removed|Eliminada')} · {deleted.title}
          <button
            className="textBtn"
            onClick={() => {
              replace(deleted);
              restore(undefined);
            }}
          >
            {t('Undo|Deshacer')}
          </button>
        </div>
      )}
      {!rows.length && (
        <div className="card stack emptyTracker">
          <span className="toolArt icon1" />
          <h2>
            {items.length
              ? t(
                  'No applications in this stage|Sin postulaciones en esta etapa',
                )
              : t('Keep your job search organised|Organiza tu búsqueda')}
          </h2>
          <p>
            {t(
              'Save a vacancy or add an application from another job board. Track interviews, notes and follow-up dates here.|Guarda una oferta o agrega una de otro portal. Registra entrevistas, notas y fechas de seguimiento.',
            )}
          </p>
          <a className="btn" href="#jobs">
            {t('Find jobs|Buscar empleos')} <ArrowRight />
          </a>
        </div>
      )}
      {rows.map((i) => (
        <article className="card stack tight" key={i.id}>
          <div className="between">
            <div>
              <h3>{i.title}</h3>
              <p>{i.company}</p>
            </div>
            <select
              className="stageSelect"
              aria-label={t('Stage for |Etapa de ') + i.title}
              value={i.stage}
              onChange={(e) => replace({ ...i, stage: +e.target.value })}
            >
              {stages.map((s, j) => (
                <option value={j} key={j}>
                  {t(s)}
                </option>
              ))}
            </select>
          </div>
          {i.notes && <p className="pre">{i.notes}</p>}
          {i.next && (
            <div className="row">
              <b className={i.next <= today() && i.stage < 4 ? 'red' : ''}>
                {t('Follow up|Seguimiento')} · {i.next}
              </b>
              <button
                className="textBtn"
                onClick={() => download('follow-up.ics', calendar(i))}
              >
                <CalendarPlus size={17} />{' '}
                {t('Calendar file|Archivo de calendario')}
              </button>
            </div>
          )}
          <div className="between">
            <div className="row">
              <button className="textBtn" onClick={() => edit(i)}>
                {t('Edit details|Editar detalles')}
              </button>
              {i.url && (
                <External href={i.url}>
                  {i.source
                    ? 'Get on Board'
                    : t('Original listing|Aviso original')}
                </External>
              )}
            </div>
            <button
              className="square"
              aria-label={t('Remove |Eliminar ') + i.title}
              onClick={() => {
                update(items.filter((v) => v.id !== i.id));
                restore(i);
              }}
            >
              <Trash2 size={19} />
            </button>
          </div>
        </article>
      ))}
      {editing && (
        <Modal
          name={t('Application details|Datos de postulación')}
          onClose={() => edit(undefined)}
        >
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget),
                read = (k: string) => String(f.get(k) || '').trim();
              replace({
                ...editing,
                title: read('title'),
                company: read('company'),
                url: safeLink(read('url')),
                notes: read('notes'),
                next: read('next'),
                stage: +read('stage'),
              });
              filter(-1);
              edit(undefined);
            }}
          >
            <label>
              {t('Job title|Cargo')}
              <input
                required
                pattern=".*\S.*"
                name="title"
                maxLength={160}
                defaultValue={editing.title}
                readOnly={editing.source}
              />
            </label>
            <label>
              {t('Company|Empresa')}
              <input
                required
                pattern=".*\S.*"
                name="company"
                maxLength={130}
                defaultValue={editing.company}
                readOnly={editing.source}
              />
            </label>
            <label>
              {t('Listing link (optional)|Enlace opcional')}
              <input
                name="url"
                type="url"
                placeholder="https://"
                readOnly={editing.source}
                defaultValue={editing.url}
                onChange={(e) =>
                  e.target.setCustomValidity(
                    e.target.value && !safeLink(e.target.value)
                      ? t(
                          'Enter a valid HTTPS link.|Ingresa un enlace HTTPS válido.',
                        )
                      : '',
                  )
                }
              />
            </label>
            <div className="grid2">
              <label>
                {t('Stage|Etapa')}
                <select name="stage" defaultValue={editing.stage}>
                  {stages.map((s, j) => (
                    <option key={j} value={j}>
                      {t(s)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {t('Follow-up date|Fecha de seguimiento')}
                <input type="date" name="next" defaultValue={editing.next} />
              </label>
            </div>
            <label>
              {t('Notes|Notas')}
              <textarea
                name="notes"
                rows={3}
                defaultValue={editing.notes}
                maxLength={2000}
              />
            </label>
            <button className="btn">
              {t('Save application|Guardar postulación')}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}
