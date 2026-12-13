import { useState, useRef, useEffect } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Check,
  MapPin,
  Landmark,
  RefreshCw,
  Link2,
} from 'lucide-react';
import { t, External } from './ui';
import { hasProfile } from './Career';
import { search } from './Jobs';
import { findJobs, initial, type Job } from './search';
import { entryRoutes, vacancies, jobLabel } from './vacancies';

export function scrollToSection(id: string) {
  const section = document.getElementById(id);
  section?.focus({ preventScroll: true });
  section?.scrollIntoView({
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'instant'
      : 'smooth',
  });
}

function CopyGuide() {
  const [result, set] = useState<'ready' | 'copied' | 'manual'>('ready');
  const url = 'https://chile-emplea-ia-preview.vercel.app/#guide';
  useEffect(() => {
    if (result !== 'copied') return;
    const timer = setTimeout(() => set('ready'), 3000);
    return () => clearTimeout(timer);
  }, [result]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      set('copied');
    } catch {
      set(result === 'manual' ? 'ready' : 'manual');
    }
  }
  return (
    <>
      <button className="guideShare" aria-live="polite" onClick={copy}>
        {result === 'copied' ? <Check /> : <Link2 />}
        {result === 'copied'
          ? t('Link copied|Enlace copiado')
          : result === 'manual'
            ? t('Close|Cerrar')
            : t('Copy guide link|Copiar enlace a la guía')}
      </button>
      {result === 'manual' && (
        <input
          readOnly
          autoFocus
          onFocus={(e) => e.target.select()}
          className="shareFallback"
          value={url}
          aria-label={t('Guide link|Enlace a la guía')}
        />
      )}
    </>
  );
}

export function Guide() {
  const [current, select] = useState(hasProfile() ? 1 : 0);
  const steps = [
    [
      'Discover what you can do|Descubre en qué destacas',
      'Helped in a family shop? That counts as customer service. Add what you know and see which jobs use those skills.|¿Ayudaste en un negocio familiar? Eso cuenta como atención al cliente. Marca lo que sabes hacer y descubre en qué trabajos te sirve.',
      hasProfile()
        ? 'Review my profile|Revisar mi perfil'
        : 'Create my profile|Crear mi perfil',
      'career',
    ],
    [
      'Find a job to start with|Elige una oferta para empezar',
      'Look for an internship or a job that asks for no experience. Open a listing, check the requirements and save it to My applications.|Busca una práctica o una oferta sin experiencia. Abre el aviso, revisa los requisitos y guárdalo en Mis postulaciones.',
      'Explore openings|Explorar ofertas',
      'openings',
    ],
    [
      'Get ready to apply|Prepárate para postular',
      'Open a job and choose Prepare with AI coach. Practise a question or draft an introduction. Review it, then apply on the original site.|Abre una oferta y elige Preparar con coach IA. Practica una pregunta o redacta tu presentación. Revísala y postula en el sitio del aviso.',
      'Practise an interview|Ensayar una entrevista',
      'coach',
    ],
  ];
  return (
    <section
      className="youthGuide"
      id="guide"
      tabIndex={-1}
      aria-labelledby="guideTitle"
    >
      <div className="guideCopy">
        <span className="labelBlue">
          {t('Your first job in 3 steps|Tu primer empleo en 3 pasos')}
        </span>
        <h2 id="guideTitle">{t('Where do I start?|¿Por dónde empiezo?')}</h2>
        {steps.map(([title, body, action, id], i) => (
          <div
            key={id}
            className={'stepItem ' + (current === i ? 'opened' : '')}
          >
            <h3>
              <button
                aria-expanded={current === i}
                aria-controls={'step-' + i}
                onClick={() => select(i === current ? -1 : i)}
              >
                <span className="stepN">{i + 1}</span>
                {t(title)}
                <ChevronDown size={19} />
              </button>
            </h3>
            <div id={'step-' + i} hidden={current !== i}>
              <p>{t(body)}</p>
              {id === 'openings' ? (
                <button
                  className="textBtn"
                  onClick={() => scrollToSection('openings')}
                >
                  {t(action)} <ArrowRight size={18} />
                </button>
              ) : (
                <a className="textBtn" href={'#' + id}>
                  {t(action)} <ArrowRight size={18} />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="guideImage">
        <img
          width="1170"
          height="780"
          alt=""
          src="jovenes.webp"
          loading="lazy"
        />
        <CopyGuide />
        <span>
          <Check size={20} />
          {t('Free to use. No account needed.|Gratis y sin crear una cuenta.')}
        </span>
      </div>
    </section>
  );
}

export function Openings() {
  const [selected, set] = useState(0),
    [jobs, show] = useState<Job[]>(),
    [error, fail] = useState(false),
    [attempt, retry] = useState(0);
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    let mounted = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        vacancies()
          .then(({ data }) => {
            if (mounted) show(data);
          })
          .catch(() => {
            if (mounted) fail(true);
          });
      },
      { rootMargin: '300px' },
    );
    observer.observe(section.current!);
    return () => {
      mounted = false;
      observer.disconnect();
    };
  }, [attempt]);
  const filter = entryRoutes[selected].filter;
  const rows = findJobs(jobs || [], { ...initial, ...filter });
  return (
    <section
      id="openings"
      className="firstJobs"
      tabIndex={-1}
      ref={section}
      aria-labelledby="openTitle"
    >
      <div className="between">
        <h2 id="openTitle">
          {t('Jobs to get you started|Ofertas para empezar')}
        </h2>
        <button className="textBtn" onClick={() => search({})}>
          {t('All jobs|Todos los empleos')} <ArrowRight size={18} />
        </button>
      </div>
      <div
        className="filterPills"
        role="group"
        aria-label={t('Job group|Tipo de oferta')}
      >
        {entryRoutes.map(({ label }, i) => (
          <button
            key={label}
            aria-pressed={i === selected}
            onClick={() => set(i)}
          >
            {t(label)}
          </button>
        ))}
      </div>
      <div aria-live="polite" className="openingRows">
        {error ? (
          <p>
            {t('Listings unavailable. |No se pudieron cargar las ofertas. ')}
            <button
              className="textBtn"
              onClick={() => {
                fail(false);
                retry(attempt + 1);
              }}
            >
              <RefreshCw size={15} /> {t('Try again|Reintentar')}
            </button>
          </p>
        ) : !jobs ? (
          <p>{t('Loading jobs…|Buscando ofertas…')}</p>
        ) : !rows.length ? (
          <p>
            {t(
              'No listings here yet. Try another group or browse all jobs.|Por ahora no hay avisos en esta categoría. Prueba otra o revisa todos los empleos.',
            )}
          </p>
        ) : (
          rows.slice(0, 3).map((j, i) => (
            <div key={j.url} className="openingRow">
              <div className={'monogram c' + i} aria-hidden="true">
                {j.company.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <h3>
                  <button onClick={() => search(filter, j)}>{j.title}</button>
                </h3>
                <External href={j.companyUrl}>{j.company}</External>
              </div>
              <span>
                <MapPin size={16} />
                {jobLabel(j.city || j.country, t)}
              </span>
              <button
                className="textBtn"
                onClick={() => search(filter, j)}
                aria-label={t('View job|Ver oferta') + ' · ' + j.title}
              >
                {t('View job|Ver oferta')} <ArrowRight size={17} />
              </button>
            </div>
          ))
        )}
      </div>
      <div className="between">
        <small>
          {t('Listings from |Ofertas de ')}
          <External href="https://www.getonbrd.com">Get on Board</External>
        </small>
        {rows.length > 3 && (
          <button className="textBtn" onClick={() => search(filter)}>
            {t('See more|Ver más')} ({rows.length}) <ArrowRight size={16} />
          </button>
        )}
      </div>
    </section>
  );
}

export function Registration() {
  return (
    <section className="bne">
      <Landmark size={30} />
      <div>
        <h2>
          {t('Want to register with the BNE?|¿Quieres inscribirte en la BNE?')}
        </h2>
        <p>
          {t(
            'The Bolsa Nacional de Empleo is a separate job board. Create your account on its official site and follow the instructions there. Your profile here stays in this browser.|La Bolsa Nacional de Empleo es otro portal de trabajo. Crea tu cuenta en su sitio oficial y sigue las instrucciones. El perfil que armas aquí queda en este navegador.',
          )}
        </p>
      </div>
      <a
        className="btn outline"
        href="https://www.bne.cl/registro/postulante"
        target="_blank"
        rel="noopener noreferrer"
      >
        {t('Register on BNE|Inscribirme en la BNE')}
        <ArrowUpRight size={18} />
      </a>
    </section>
  );
}
