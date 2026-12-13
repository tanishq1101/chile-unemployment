import { Privacy } from './ui';
import { useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { toggle } from './model.ts';
import { es, Export, Intro, Mode, t, useAssistant } from './ui';

const areas = [
  [
    'Sales|Ventas',
    'Draft follow-ups to warm leads. Compare replies and orders against one week of manual outreach.|Redacta seguimientos para interesados. Compara respuestas y pedidos con una semana de gestión manual.',
    'More orders could support a sales assistant.|Más pedidos podrían justificar un asistente de ventas.',
    'Write a follow-up email|Escribir un correo de seguimiento',
  ],
  [
    'Marketing|Marketing',
    'Test two campaign messages in different markets. Measure qualified enquiries per campaign.|Prueba dos mensajes en mercados distintos. Mide las consultas relevantes por campaña.',
    'New markets could support a local coordinator.|Nuevos mercados podrían requerir coordinación local.',
    'Draft two campaign messages|Redactar dos mensajes de campaña',
  ],
  [
    'Inventory|Inventario',
    'Flag low stock using weekly sales and lead times. Verify counts and record stockouts.|Detecta faltantes según ventas y plazos. Verifica cantidades y registra quiebres de stock.',
    'Lower waste can free up funds for warehouse staffing.|Reducir pérdidas puede liberar fondos para personal de bodega.',
    'Create a stock review checklist|Crear una lista de control de inventario',
  ],
  [
    'Accounting|Contabilidad',
    'Extract invoice fields into a draft ledger. Reconcile totals manually and measure corrections.|Extrae datos de facturas a un borrador. Concilia los totales y mide correcciones.',
    'More reliable books can support formal operations.|Mejores registros facilitan operaciones formales.',
    'Design an invoice review template|Diseñar una plantilla de revisión de facturas',
  ],
  [
    'Customer service|Atención al cliente',
    'Draft answers to frequent questions for human review. Track resolution time and reopened cases.|Prepara respuestas a consultas frecuentes para revisión humana. Mide tiempo y casos reabiertos.',
    'More customers served could justify a support shift.|Más clientes atendidos podrían justificar otro turno.',
    'Draft a customer support reply|Redactar una respuesta al cliente',
  ],
  [
    'Logistics|Logística',
    'Group deliveries by area and time window. Compare kilometres and late deliveries.|Agrupa envíos por zona y horario. Compara kilómetros y atrasos.',
    'Higher capacity could support another delivery route.|Mayor capacidad podría sostener otra ruta.',
    'Make a dispatch checklist|Preparar una lista de despacho',
  ],
  [
    'Procurement|Compras',
    'Compare quotes by price, lead time and reliability. Check each term with the supplier.|Compara precios, plazos y confiabilidad. Confirma cada condición con el proveedor.',
    'Steadier supplies help maintain production shifts.|Un suministro estable permite mantener turnos.',
    'Build a supplier comparison template|Crear una plantilla para comparar proveedores',
  ],
  [
    'Product development|Desarrollo de productos',
    'Group anonymised feedback by need. Test a small prototype before investing.|Agrupa comentarios anónimos por necesidad. Prueba un prototipo antes de invertir.',
    'A validated service could support a new role.|Un servicio validado podría crear un puesto.',
    'Write customer discovery questions|Escribir preguntas para conocer al cliente',
  ],
];
const sizes = ['Small|Pequeña', 'Medium|Mediana', 'Large|Grande'];
const rollout = [
  'Start with one owner and one repeatable task.|Comienza con una persona responsable y una tarea repetible.',
  'Run a pilot with one team and compare with a similar team.|Prueba con un equipo y compara con otro similar.',
  'Start in one branch with a data review and a comparison branch.|Prueba en una sucursal con revisión de datos y otra de comparación.',
];
export function Business() {
  const [size, resize] = useState(0),
    [selected, select] = useState([0, 3, 4]),
    [focus, setFocus] = useState(0);
  const [context, edit] = useState(''),
    [draft, write] = useState(''),
    [failed, fail] = useState(false);
  const { online, pending, ask } = useAssistant();
  function reset() {
    write('');
    fail(false);
  }
  const instructions = t(rollout[size]);
  const plan = [
    t(sizes[size]),
    instructions,
    ...selected.map((i) => areas[i].slice(0, 3).map(t).join('\n')),
    t(
      'After four weeks compare costs, service quality, wages and formal hires with the baseline. Keep human review.|Tras cuatro semanas compara costos, calidad, salarios y empleos formales con la línea de base. Mantén revisión humana.',
    ),
  ].join('\n\n');
  async function generate() {
    const response = await ask(
      'Respond in ' +
        (es ? 'Chilean Spanish' : 'English') +
        '. SME task: ' +
        t(areas[focus][3]) +
        '. Business size: ' +
        t(sizes[size]) +
        '. Use the actual product and audience in the context. Do not assume prior conversations or specific orders. Write the editable draft for human review. Use brackets only for missing details. Context: ' +
        context,
    );
    fail(!response);
    write(
      response ||
        [
          t(areas[focus][3]),
          context,
          t(areas[focus][1]),
          t(
            'Owner [ ] · Review date [ ] · Before [ ] · After [ ]|Responsable [ ] · Fecha [ ] · Antes [ ] · Después [ ]',
          ),
        ].join('\n\n'),
    );
  }
  return (
    <>
      <Intro
        label="SME Copilot|Copiloto Pyme"
        title="Plan your first AI project|Planifica tu primer proyecto de IA"
        desc="Choose the work taking up your team’s time. Get a four-week test plan and prepare a draft for staff review.|Elige las tareas que ocupan a tu equipo. Obtén un plan de cuatro semanas y prepara un borrador para revisión."
      />
      <div className="grid2">
        <section className="stack">
          <div className="card stack">
            <h2>{t('Readiness check|Diagnóstico')}</h2>
            <label>
              {t('Firm size|Tamaño de empresa')}
              <select
                disabled={pending}
                value={size}
                onChange={(e) => {
                  resize(+e.target.value);
                  reset();
                }}
              >
                {sizes.map((s, i) => (
                  <option value={i} key={i}>
                    {t(s)}
                  </option>
                ))}
              </select>
            </label>
            <h3>{t('Where would help most?|¿Dónde necesitas apoyo?')}</h3>
            <div className="chips">
              {areas.map(([name], i) => (
                <button
                  key={i}
                  disabled={pending}
                  aria-pressed={selected.includes(i)}
                  onClick={() => {
                    const next = toggle(selected, i);
                    select(next);
                    if (!next.includes(focus)) {
                      setFocus(next[0] ?? 0);
                      reset();
                    }
                  }}
                >
                  {selected.includes(i) && <Check />}
                  {t(name)}
                </button>
              ))}
            </div>
          </div>
          <div className="card stack">
            <div className="between">
              <h2>{t('Draft workspace|Borradores')}</h2>
              <Mode online={online} />
            </div>
            {online && <Privacy />}
            {selected.length > 0 ? (
              <>
                <label>
                  {t('Task|Tarea')}
                  <select
                    disabled={pending}
                    value={focus}
                    onChange={(e) => {
                      setFocus(+e.target.value);
                      reset();
                    }}
                  >
                    {selected.map((i) => (
                      <option key={i} value={i}>
                        {t(areas[i][3])}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {t('Business context|Contexto del negocio')}
                  <textarea
                    rows={4}
                    maxLength={1200}
                    value={context}
                    disabled={pending}
                    onChange={(e) => {
                      edit(e.target.value);
                      reset();
                    }}
                    placeholder={t(
                      'Describe the product, audience and goal. Omit names and private details.|Describe producto, público y objetivo. Omite nombres y datos privados.',
                    )}
                  />
                </label>
                <button
                  className="btn"
                  disabled={pending || !context.trim()}
                  onClick={generate}
                >
                  <Sparkles />
                  {pending
                    ? t('Preparing…|Preparando…')
                    : online
                      ? t('Generate draft|Generar borrador')
                      : t('Create worksheet|Crear ficha')}
                </button>
                {failed && (
                  <small>
                    {t(
                      'Using a planning worksheet. AI was unavailable.|Usando una ficha de planificación. IA no disponible.',
                    )}
                  </small>
                )}
                {draft && (
                  <>
                    <label>
                      {t('Review and edit|Revisa y edita')}
                      <textarea
                        rows={10}
                        value={draft}
                        onChange={(e) => write(e.target.value)}
                      />
                    </label>
                    <Export body={draft} file="pyme.txt" />
                  </>
                )}
              </>
            ) : (
              <p>{t('Select a task above.|Selecciona una tarea arriba.')}</p>
            )}
          </div>
        </section>
        <section className="stack">
          <div className="card stack">
            <h2>{t('Your four-week pilot|Tu piloto de cuatro semanas')}</h2>
            <p className="notice">{instructions}</p>
            {selected.map((i) => (
              <div key={i}>
                <h3>{t(areas[i][0])}</h3>
                <p>{t(areas[i][1])}</p>
                <small className="green">{t(areas[i][2])}</small>
              </div>
            ))}
            <p>{plan.split('\n\n').at(-1)}</p>
            {selected.length > 0 && (
              <Export
                body={plan}
                label="Download plan|Descargar plan"
                file="pilot.txt"
              />
            )}
          </div>
          <div className="card stack">
            <h3>{t('AI use by firm size|Uso de IA por tamaño')}</h3>
            {['6.8', '12.8', '27.6'].map((v, i) => (
              <div key={i}>
                <div className="between">
                  <span>{t(sizes[i])}</span>
                  <b>{v}%</b>
                </div>
                <div className="meter">
                  <i
                    style={{
                      width: v + '%',
                      background: i === size ? 'var(--blue)' : '#a5badc',
                    }}
                  />
                </div>
              </div>
            ))}
            <small>
              {t(
                'Latin America by size. Chile overall 13.5%. Prototype figures attributed to ILIA 2026.|América Latina por tamaño. Chile en total 13,5%. Datos del prototipo atribuidos a ILIA 2026.',
              )}
            </small>
            <hr />
            <h3>{t('Proposed voucher|Bono propuesto')}</h3>
            <p>
              {t(
                'The pilot would co-fund software, training and a junior implementation role, starting with small firms. Payment would depend on sustained formal hiring, sales and wages. This is a proposal with no enrolment here.|El piloto cofinanciaría software, capacitación y un puesto inicial de implementación, comenzando con pequeñas empresas. El pago dependería de contratación formal sostenida, ventas y salarios. Es una propuesta sin inscripción.',
              )}
            </p>
            <a className="textBtn" href="#plan">
              {t('View pilot targets →|Ver metas →')}
            </a>
          </div>
        </section>
      </div>
    </>
  );
}
