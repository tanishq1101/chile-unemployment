import { External, Intro, omil, t } from './ui';
const sources = [
  [
    'INE · ENE 337, Nov 2026',
    'https://www.ine.gob.cl/docs/default-source/ocupacion-y-desocupacion/boletines/2026/nacional/ene-nacional-337.pdf',
  ],
  [
    'Banco Central · IPoM Sep 2026',
    'https://www.bcentral.cl/documents/33528/8621177/Recuadro%20I.2%20IPoM%20Septiembre%202026.pdf/4589ee24-2da8-7508-bb56-cc80dd978ec6',
  ],
  [
    'OECD · Economic Outlook Dec 2026',
    'https://www.oecd.org/en/publications/oecd-economic-outlook-volume-2026-issue-2_7d1b78b8-en/full-report/chile_f1142756.html',
  ],
  [
    'SOFOFA · Radiografía Laboral',
    'https://www.sofofa.cl/wp-content/uploads/2026/11/Radiografia-Laboral-julio-septiembre-2026-1.pdf',
  ],
  [
    'OCEC UDP · Emol',
    'https://www.emol.com/noticias/Economia/2026/11/28/1218436/los-desempleados-chile.html',
  ],
  ['ProgramBI · Jóvenes', 'https://www.programbi.com/datos/desempleo/jovenes'],
  [
    'OECD · Education at a Glance',
    'https://www.oecd.org/en/publications/education-at-a-glance-2026_c0e523a9-en/chile_108468b4-en.html',
  ],
  [
    'OECD · Adult Skills 2023',
    'https://www.oecd.org/en/publications/2024/12/survey-of-adults-skills-2023-country-notes_df7b4a60/chile_043083fb.html',
  ],
  [
    'ENADEL 2024',
    'https://www.subtrab.gob.cl/wp-content/uploads/2025/05/Informe-de-Resultados-ENADEL-2024.pdf',
  ],
  [
    'CEPAL · ILIA 2026',
    'https://www.cepal.org/es/publicaciones/90413-indice-latinoamericano-inteligencia-artificial-ilia-2026',
  ],
  [
    'IMF · Chile 2024 Article IV',
    'https://www.elibrary.imf.org/view/journals/002/2025/037/article-A001-en.xml',
  ],
  [
    'World Bank & ILO · AI in LAC',
    'https://www.worldbank.org/en/topic/poverty/publication/generative-ai-and-jobs-in-lac',
  ],
  [
    'Sweden · Le Barbanchon et al.',
    'https://www.povertyactionlab.org/sites/default/files/research-paper/WP4642_How-can-AI-improve-search-and-matching-in-Sweden_Rathelot-et-al_July2023.pdf',
  ],
  [
    'France · Banque de France WP 900',
    'https://www.banque-france.fr/en/publications-and-statistics/publications/encouraging-and-directing-job-search-direct-and-spillover-effects-large-scale-experiment',
  ],
  [
    'Denmark · Altmann et al.',
    'http://www.robertmahlstedt.com/media/files/agms_search_advice.pdf',
  ],
  [
    'Scotland · IZA DP 15452',
    'https://www.econstor.eu/bitstream/10419/263668/1/dp15452.pdf',
  ],
  ['Brynjolfsson, Li & Raymond · QJE', 'https://doi.org/10.1093/qje/qjae044'],
  [
    'OECD · Talento Digital para Chile',
    'https://www.oecd.org/en/publications/sme-technology-adoption-in-the-united-kingdom_cecfb794-en/talento-digital-para-chile-digital-talent-for-chile_fd709ceb-en.html',
  ],
  [
    'Fribourg · Caseworker experiment',
    'https://jkortner.github.io/documents/AlgoBeliefs.pdf',
  ],
  ['SENCE · OMIL', omil],
  [
    'Ley 21.719 · BCN',
    'https://www.bcn.cl/leychile/Navegar/imprimir?idNorma=1209272&idParte=10527471&idVersion=2026-12-01',
  ],
  ['World Bank · Chile', 'https://data.worldbank.org/country/chile'],
  [
    'Natural Earth · Map',
    'https://www.naturalearthdata.com/downloads/50m-cultural-vectors/50m-admin-0-countries-2/',
  ],
];
const notes = [
  [
    'GDP growth 2026|Crecimiento PIB 2026',
    'Banco Central 0.25–0.75% (Sep), IMF 0.6% (Oct), OECD −0.6% (Dec).',
  ],
  ['GDP growth 2025|Crecimiento PIB 2025', 'OECD 2.6% · World Bank ≈ 2.5%.'],
  [
    'Regional rates|Tasas regionales',
    'Jun–Aug → Aug–Oct 2026 · La Araucanía 10.1 → 9.4%, Atacama 9.5 → 9.1%, Metropolitana 9.8 → 10.5%.',
  ],
  ['Youth unemployment|Desocupación juvenil', 'Jul–Sep 24.4% → Aug–Oct 25.4%.'],
  ['Underutilisation SU3|Subutilización SU3', 'Jan–Mar 17.4% → Aug–Oct 17.6%.'],
  [
    'R&D spending|Gasto en I+D',
    'Total 0.39% (ILIA) · business ≈ 0.3% (OECD).|Total 0,39% (ILIA) · empresas ≈ 0,3% (OCDE).',
  ],
  [
    'Search duration|Duración de búsqueda',
    'All job seekers 8.6 months · youth 5.2 months.|Total 8,6 meses · jóvenes 5,2 meses.',
  ],
  [
    'OECD unemployment|Desocupación OCDE',
    'OECD 5.0% (Aug) · press compilation 5.9%.|OCDE 5,0% (ago) · prensa 5,9%.',
  ],
];
const phases = [
  [
    '0–6',
    'Prepare datasets, governance, regional priorities, trainers and employers.|Preparar datos, gobernanza, prioridades regionales, formadores y empleadores.',
  ],
  [
    '6–12',
    'Pilot matching and SME vouchers with 10,000 young people in regions above 10% unemployment.|Probar orientación y bonos para pymes con 10.000 jóvenes en regiones sobre 10% de desocupación.',
  ],
  [
    '12–24',
    'Expand effective programmes regionally, with vocational centres and international employer links.|Ampliar programas eficaces con centros técnicos y empleadores internacionales.',
  ],
  [
    '24–36',
    'Scale proven services nationally, integrate forecasts and track contracts and earnings.|Ampliar servicios validados, integrar proyecciones y medir contratos e ingresos.',
  ],
  [
    '2029–30',
    'Support lifelong training, service exports and diversification beyond copper.|Apoyar capacitación continua, exportación de servicios y diversificación más allá del cobre.',
  ],
];
const targets = [
  ['Unemployment|Desocupación', 10, 8.5, 7.5],
  ['Youth 15–24|Jóvenes 15–24', 25.4, 20, 17],
  ['Female participation|Participación femenina', 53.8, 56, 58],
  ['NEET 18–24|Sin empleo ni estudios 18–24', 19, 16, 14],
  ['Informality|Informalidad', 27, 25, 23],
  ['Long-term unemployment share|Desocupación de larga duración', 18.7, 14, 12],
  ['Firms using AI|Empresas que usan IA', 13.5, 25, 35],
  ['R&D as share of GDP|I+D como parte del PIB', 0.39, 0.6, 0.8],
];
const risks = [
  [
    'Job displacement|Desplazamiento laboral',
    'Measure net new hires and reward support for existing workers.|Medir contrataciones netas y premiar el apoyo al trabajador.',
  ],
  [
    'Discrimination|Discriminación',
    'Independent audits, appeals and human review.|Auditoría independiente, apelaciones y revisión humana.',
  ],
  [
    'Incorrect advice|Orientación incorrecta',
    'Ground advice in verified information. Confirm details with an OMIL.|Usar información verificada y confirmar detalles en la OMIL.',
  ],
  [
    'Poor training|Formación deficiente',
    'Base funding on skills demonstrated and employment outcomes.|Financiar según competencias y resultados laborales.',
  ],
  [
    'Fraudulent vacancies|Vacantes falsas',
    'Verify employers and investigate suspicious listings.|Verificar empleadores e investigar avisos sospechosos.',
  ],
  [
    'Personal data misuse|Uso indebido de datos',
    'Minimise collection, limit access and encrypt records.|Minimizar la recopilación, limitar acceso y cifrar registros.',
  ],
  [
    'Rural exclusion|Exclusión rural',
    'Public access points, phone support and connectivity.|Puntos de acceso público, atención telefónica y conexión.',
  ],
  [
    'Subsidy abuse|Abuso de subsidios',
    'Verify additional hiring and retention after funding ends.|Verificar empleos adicionales y continuidad tras el subsidio.',
  ],
  [
    'Provider dependence|Dependencia tecnológica',
    'Interoperable systems and local research with CENIA and Latam-GPT.|Sistemas interoperables e investigación local con CENIA y Latam-GPT.',
  ],
  [
    'Unequal gains|Ganancias desiguales',
    'Monitor wages and worker participation.|Medir salarios y participación laboral.',
  ],
  [
    'Profiling bias|Sesgo de perfilamiento',
    'Duration predictions must never reduce assistance. Offer counselling early.|Nunca reducir la ayuda por predicciones de duración. Ofrecer orientación temprana.',
  ],
];
function List({ items }: { items: string[] }) {
  return (
    <div className="stack tight">
      {items.map((s, i) => (
        <div key={s} style={{ display: 'flex', gap: 12 }}>
          <span className="index">{i + 1}</span>
          <p>{t(s)}</p>
        </div>
      ))}
    </div>
  );
}
export function Research({ page }: { page: string }) {
  if (page === 'sources')
    return (
      <div className="stack">
        <Intro
          label="Research|Estudios"
          title="Sources and limitations|Fuentes y limitaciones"
          desc="The supplied prototype is the source for the charts, assumptions, targets and trial summaries. Its December 2026 bibliography is reproduced below. Individual links and figures may be unavailable or unverified.|El prototipo proporcionado es la fuente de gráficos, supuestos, metas y estudios. Se reproduce su bibliografía de diciembre de 2026. Algunos enlaces o cifras podrían no estar disponibles o verificados."
        />
        <div className="card stack">
          <h2>{t('Why some figures differ|Por qué difieren las cifras')}</h2>
          <p>
            {t(
              'Dates, populations and definitions matter. Compare like periods before drawing conclusions.|Las fechas, poblaciones y definiciones importan. Compara períodos equivalentes.',
            )}
          </p>
          <table>
            <tbody>
              {notes.map(([a, b]) => (
                <tr key={a}>
                  <td>{t(a)}</td>
                  <td>{t(b)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card stack">
          <h2>{t('References|Referencias')}</h2>
          <div className="grid2">
            {sources.map(([n, url]) => (
              <External key={url} href={url}>
                {n}
              </External>
            ))}
          </div>
          <small>
            {t(
              'The Santiago skyline is AI-generated. The occupations, regional sector suggestions, profiles, training lengths and calculations are illustrative.|La imagen de Santiago fue generada por IA. Las ocupaciones, sugerencias regionales, perfiles, plazos y cálculos son ilustrativos.',
            )}
          </small>
        </div>
      </div>
    );
  if (page === 'safeguards')
    return (
      <div className="stack">
        <Intro
          label="Research|Estudios"
          title="Safeguards and human review|Protecciones y revisión humana"
          desc="This app offers guidance only. It never submits applications, verifies employers, books placements or decides benefits.|Esta aplicación orienta. No envía postulaciones, verifica empleadores, reserva cupos ni determina beneficios."
        />
        <div className="card stack">
          <h2>{t('Control over your data|Control de tus datos')}</h2>
          <p>
            {t(
              'The app holds your profile in memory unless you choose to save it in this browser. Clear profile removes the saved copy and progress. Downloaded plans stay on your device. Public AI requests send your input and relevant context to Vercel AI Gateway and its model provider. Avoid personal details.|Tu perfil permanece en memoria a menos que lo guardes en el navegador. Borrar perfil quita la copia guardada y el avance. Los archivos descargados quedan en tu equipo. La IA pública envía tu consulta y contexto a Vercel AI Gateway y al proveedor del modelo. Omite datos personales.',
            )}
          </p>
          <p>
            {t(
              'You can correct your skills and rerun matches. Age, search duration, gender and nationality never affect scores. Bring your downloaded plan to an OMIL for another opinion.|Puedes corregir tus habilidades y volver a comparar. Edad, duración de búsqueda, género y nacionalidad nunca afectan el puntaje. Lleva tu plan a una OMIL para otra opinión.',
            )}
          </p>
          <div className="row">
            <a className="btn outline" href="#career">
              {t('Manage profile|Gestionar perfil')}
            </a>
            <External href={omil}>{t('Find an OMIL|Buscar una OMIL')}</External>
          </div>
        </div>
        <div className="card stack">
          <h2>
            {t(
              'Proposed programme safeguards|Protecciones propuestas para el programa',
            )}
          </h2>
          <table>
            <thead>
              <tr>
                <th>{t('Risk|Riesgo')}</th>
                <th>{t('Proposed mitigation|Mitigación propuesta')}</th>
              </tr>
            </thead>
            <tbody>
              {risks.map(([a, b]) => (
                <tr key={a}>
                  <td>{t(a)}</td>
                  <td>{t(b)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  if (page === 'architecture')
    return (
      <div className="stack">
        <Intro
          label="Research|Estudios"
          title="How the service works|Cómo funciona el servicio"
          desc="The working app uses browser-based calculations, a local occupation catalogue and optional AI. Institutional data connections are proposals only.|La aplicación usa cálculos en el navegador, un catálogo local y una IA opcional. Las conexiones institucionales son propuestas."
        />
        <div className="card stack">
          <h2>{t('In this version|En esta versión')}</h2>
          <List
            items={[
              'Your match score is calculated in the browser. The score gives 55% to skills, 20% to regional fit, 15% to education and 10% to working preferences.|La afinidad se calcula en el navegador. Se pondera 55% habilidades, 20% región, 15% educación y 10% preferencias.',
              'Missing modules determine training time. Each role has four skills. The programme does not verify credentials.|Los módulos pendientes determinan la duración. Cada rol tiene cuatro habilidades. El programa no verifica credenciales.',
              'The public preview uses Vercel AI Gateway. The Mac version can use Apple Foundation Models. Guided exercises work without a model.|La versión pública usa Vercel AI Gateway. La versión de Mac admite Apple Foundation Models. Hay ejercicios guiados sin modelo.',
            ]}
          />
        </div>
        <h2>
          {t('Proposed national architecture|Arquitectura nacional propuesta')}
        </h2>
        {[
          [
            'Channels|Canales',
            'Next.js + TypeScript · React Native · WhatsApp · OMIL',
          ],
          [
            'Services|Servicios',
            'Python / FastAPI · Verified retrieval, recommendations, skill gaps, forecasting and evaluation|Python / FastAPI · Recuperación verificada, recomendaciones, brechas, proyecciones y evaluación',
          ],
          [
            'Data and models|Datos y modelos',
            'PostgreSQL + pgvector · Airflow / Prefect · scikit-learn · LightGBM · Metabase · Grafana · OpenTelemetry',
          ],
          [
            'Potential data partners|Fuentes posibles',
            'INE ENE · BNE · Banco Central IALI · ENADEL · SENCE · ChileValora · AFC',
          ],
        ].map(([a, b]) => (
          <div className="card" key={a}>
            <h3>{t(a)}</h3>
            <p>{t(b)}</p>
          </div>
        ))}
        <p className="notice">
          {t(
            'Before linking records, review Law 21.719, consent and data minimisation. Require access roles, encryption, audit logs, independent fairness checks and human appeals.|Antes de vincular registros, revisar Ley 21.719, consentimiento y minimización. Exigir roles, cifrado, registro de accesos, auditorías independientes y apelación humana.',
          )}
        </p>
      </div>
    );
  return (
    <div className="stack">
      <Intro
        label="Research|Estudios"
        title="A pilot for 10,000 job seekers|Un piloto para 10.000 personas"
        desc="The prototype proposes a randomised comparison by commune. Expansion would depend on net additional formal jobs and sustained earnings.|El prototipo propone una comparación aleatoria por comuna. La expansión dependería de empleos formales adicionales e ingresos sostenidos."
      />
      <div className="grid2">
        <section className="card stack">
          <h2>{t('Rollout|Etapas')}</h2>
          {phases.map(([time, d], i) => (
            <div key={time}>
              <h4>
                {time} {i < 4 ? t('months|meses') : ''}
              </h4>
              <p>{t(d)}</p>
            </div>
          ))}
        </section>
        <section className="card stack">
          <h2>{t('Comparison groups|Grupos de comparación')}</h2>
          <List
            items={[
              'Existing employment services|Servicios actuales',
              'Existing services with AI matching|Servicios actuales con orientación por IA',
              'Matching plus personalised training|Orientación con formación personalizada',
              'Matching, training and paid apprenticeships|Orientación, formación y aprendizaje remunerado',
              'Employer AI incentives measured on hiring|Incentivos de IA medidos por contratación',
            ]}
          />
          <hr />
          <h3>{t('Why small firms?|¿Por qué las pymes?')}</h3>
          <p>
            {t(
              'The prototype reports a loss of 119,793 formal wage jobs at micro, small and medium firms in one year, versus 110,512 across the private sector.|El prototipo indica 119.793 empleos asalariados formales perdidos en mipymes en un año, frente a 110.512 en todo el sector privado.',
            )}
          </p>
          <a href="#business" className="textBtn">
            {t('Open SME Copilot →|Abrir Copiloto Pyme →')}
          </a>
        </section>
      </div>
      <div className="card stack">
        <h2>{t('Proposed targets|Metas propuestas')}</h2>
        <table>
          <thead>
            <tr>
              <th>{t('Indicator|Indicador')}</th>
              <th>{t('Baseline|Base')}</th>
              <th>2028</th>
              <th>2030</th>
            </tr>
          </thead>
          <tbody>
            {targets.map(([a, ...values]) => (
              <tr key={a}>
                <td>{t(String(a))}</td>
                {values.map((v, i) => (
                  <td key={i}>{v}%</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="card stack">
        <h2>{t('Policy beyond AI|Políticas más allá de la IA')}</h2>
        <List
          items={[
            'Review labour costs alongside productivity and temporary hiring support.|Revisar costos laborales, productividad y apoyos temporales.',
            'Expand childcare access under a universal model.|Ampliar acceso a sala cuna universal.',
            'Simplify project permitting.|Simplificar permisos de proyectos.',
            'Execute budgeted maintenance and housing projects.|Ejecutar mantenimiento y viviendas presupuestadas.',
            'Invest in foundational literacy and numeracy.|Invertir en lectura y matemáticas básicas.',
            'Diversify into data, engineering and mining services.|Diversificar hacia datos, ingeniería y servicios mineros.',
          ]}
        />
        <a className="textBtn" href="#impact">
          {t('Test the assumptions →|Probar los supuestos →')}
        </a>
      </div>
    </div>
  );
}
