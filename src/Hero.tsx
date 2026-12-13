import { vacancies, jobLabel } from './vacancies';
import { useState } from 'react';
import { ArrowRight, BriefcaseBusiness, Search, Sparkles } from 'lucide-react';
import { type Job } from './search';
import { JobSearch, Popular, Modal, search } from './Jobs';
import { categoryPrompt, choices, related } from './matching';
import { Privacy, t, useAssistant } from './ui';

function SkillsSearch() {
  const { ask, online } = useAssistant();
  const [skills, set] = useState(''),
    [busy, wait] = useState(false),
    [error, fail] = useState(false);
  const [result, show] = useState<{
    names: string[];
    jobs: Job[];
    ai: string[];
  }>();
  async function match() {
    if (!skills.trim() || busy) return;
    wait(true);
    fail(false);
    try {
      const { data: jobs } = await vacancies();
      const categories = [
        ...new Set(jobs.map((j) => j.category).filter(Boolean)),
      ].sort();
      const names = related(jobs, skills);
      show({ jobs, names, ai: [] });
      if (online) {
        const selected = choices(
          categories,
          await ask(categoryPrompt(categories, skills)),
        );
        // Leave buttons in place while people browse and respect a dismissed dialog.
        show((prev) =>
          prev
            ? {
                ...prev,
                ai: selected,
                names: [...new Set([...names, ...selected])],
              }
            : undefined,
        );
      }
    } catch {
      fail(true);
    } finally {
      wait(false);
    }
  }
  return (
    <>
      <form
        className="jobSearch bySkill"
        onSubmit={(e) => {
          e.preventDefault();
          match();
        }}
      >
        <label>
          <Sparkles />
          <input
            type="search"
            value={skills}
            required
            disabled={busy}
            maxLength={300}
            onChange={(e) => set(e.target.value)}
            aria-label={t('Describe your skills|Describe tus habilidades')}
            placeholder={t(
              'I use Excel and enjoy helping customers…|Uso Excel y me gusta atender clientes…',
            )}
          />
        </label>
        <button className="btn" disabled={!skills.trim() || busy}>
          {busy ? t('Matching…|Buscando…') : t('Match skills|Ver opciones')}{' '}
          <ArrowRight size={17} />
        </button>
      </form>
      <div className="aiNotes" role="status">
        {error ? (
          <span>
            {t(
              'Job feed unavailable. Try again or |Ofertas no disponibles. Inténtalo de nuevo o ',
            )}
            <a href="#career">
              {t('explore career matches|explora ocupaciones')}
            </a>
            .
          </span>
        ) : online ? (
          <Privacy />
        ) : (
          t(
            'Using keyword matching while AI is unavailable.|Búsqueda por palabras clave mientras la IA no está disponible.',
          )
        )}
      </div>
      {result && (
        <Modal
          name={t('Suggested job fields|Áreas sugeridas')}
          onClose={() => show(undefined)}
        >
          <p role="status" className="matchStatus">
            <Sparkles size={17} />
            {busy
              ? t(
                  'Finding AI suggestions… Keyword results appear first.|Buscando sugerencias con IA… Primero verás las coincidencias por palabras.',
                )
              : result.ai.length
                ? t(
                    'AI picks are marked below. Other fields match your keywords.|Las opciones de IA están marcadas. Las demás coinciden con tus palabras.',
                  )
                : t(
                    'No AI suggestions. Showing keyword results.|Sin sugerencias de IA. Se muestran resultados por palabras.',
                  )}
          </p>
          {(!!result.names.length || !busy) && (
            <p>
              {result.names.length
                ? t(
                    'Choose a field to browse openings from Get on Board. Check the requirements for each job.|Elige un área para ver ofertas de Get on Board. Revisa los requisitos de cada empleo.',
                  )
                : t(
                    'No related listings found. Try specific tools or skills, or explore more occupations.|No encontramos ofertas relacionadas. Prueba con otras herramientas o habilidades o explora más ocupaciones.',
                  )}
            </p>
          )}
          {result.names.map((category) => {
            const list = result.jobs.filter((j) => j.category === category);
            return (
              <button
                key={category}
                className="matchRow"
                onClick={() => search({ category })}
              >
                <BriefcaseBusiness />
                <span>
                  <strong>
                    {jobLabel(category, t)} · {list.length}{' '}
                    {result.ai.includes(category) && (
                      <span className="aiPick">{t('AI pick|Con IA')}</span>
                    )}
                  </strong>
                  <small>
                    {list[0].title} · {list[0].company}
                  </small>
                </span>
                <ArrowRight />
              </button>
            );
          })}
          <a className="textBtn" href="#career">
            {t('Explore career matches|Explorar afinidad laboral')}{' '}
            <ArrowRight size={16} />
          </a>
        </Modal>
      )}
    </>
  );
}

export function SearchDeck() {
  const [ai, set] = useState(false);
  return (
    <div className="searchDeck">
      <div
        className="searchModes"
        role="group"
        aria-label={t('Search mode|Modo de búsqueda')}
      >
        <button aria-pressed={!ai} onClick={() => set(false)}>
          <Search />
          {t('Find jobs|Empleos')}
        </button>
        <button aria-pressed={ai} onClick={() => set(true)}>
          <Sparkles />
          {t('AI skill match|Buscar con IA')}
        </button>
      </div>
      <div hidden={ai}>
        <JobSearch />
        <Popular />
      </div>
      {ai && <SkillsSearch />}
    </div>
  );
}
