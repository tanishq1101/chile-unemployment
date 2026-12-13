import { useState, useEffect } from 'react';
import { ArrowRightLeft, RefreshCw } from 'lucide-react';
import { Intro, Export, t, es, num, External } from './ui';
import { monthly, convert } from './search.ts';

type Rate = { quote: string; date: string; rate: number };
type Pay = { amount: string; currency: string; period: string; hours: string };
const costs = [
  'Housing|Vivienda',
  'Food|Alimentación',
  'Transport|Transporte',
  'Care & other bills|Cuidados y otras cuentas',
];
function money(n: number, currency = 'CLP') {
  return n.toLocaleString(es ? 'es-CL' : 'en-US', {
    style: 'currency',
    currency,
    currencyDisplay: 'code',
    maximumFractionDigits: currency === 'CLP' ? 0 : 2,
  });
}
function Amount({
  label,
  v,
  edit,
}: {
  label: string;
  v: string;
  edit: (s: string) => void;
}) {
  return (
    <label>
      {label}
      <input
        type="number"
        min={0}
        step="any"
        max={1000000000000}
        value={v}
        placeholder="0"
        onChange={(e) => {
          if (!e.target.value || e.target.validity.valid) edit(e.target.value);
        }}
      />
    </label>
  );
}
export function Money({ start }: { start: string }) {
  const [rates, setRates] = useState<Rate[]>([]),
    [retry, refresh] = useState(0),
    [status, set] = useState('loading');
  const [manual, put] = useState('');
  const [a, first] = useState<Pay>({
    amount: /^\d{1,9}$/.test(start) ? start : '',
    currency: 'USD',
    period: 'month',
    hours: '40',
  });
  const [b, second] = useState<Pay>({
    amount: '',
    currency: 'CLP',
    period: 'month',
    hours: '40',
  });
  const [spend, edit] = useState(['', '', '', '']),
    [savings, save] = useState('');
  useEffect(() => {
    let valid = true;
    set('loading');
    async function update() {
      try {
        if (location.protocol === 'file:') throw Error();
        const r = await fetch('/rates');
        if (!r.ok) throw Error();
        const { data, cached } = await r.json();
        if (valid) {
          setRates(data);
          put('');
          set(cached ? 'cached' : 'ready');
        }
      } catch {
        if (valid) set('failed');
      }
    }
    update();
    return () => {
      valid = false;
    };
  }, [retry]);
  const rate = (c: string) =>
    c === 'CLP'
      ? 1
      : manual && c === 'USD'
        ? 1 / +manual
        : rates.find((r) => r.quote === c)?.rate;
  function payment(p: Pay) {
    const r = rate(p.currency);
    if (
      !Number.isFinite(r) ||
      !r ||
      p.amount === '' ||
      (p.period === 'hour' && (!+p.hours || +p.hours > 168))
    )
      return null;
    return convert(monthly(+p.amount, p.period, +p.hours), r, 1);
  }
  function offer(p: Pay, change: (p: Pay) => void, name: string) {
    const value = payment(p);
    const data = rates.find((r) => r.quote === p.currency);
    return (
      <section className="card stack">
        <h2>{name}</h2>
        <div className="grid2">
          <Amount
            label={t('Pay amount|Monto')}
            v={p.amount}
            edit={(amount) => change({ ...p, amount })}
          />
          <label>
            {t('Currency|Moneda')}
            <select
              value={p.currency}
              onChange={(e) => change({ ...p, currency: e.target.value })}
            >
              {[...new Set(['CLP', 'USD', ...rates.map((r) => r.quote)])].map(
                (c) => (
                  <option key={c}>{c}</option>
                ),
              )}
            </select>
          </label>
        </div>
        <div className="chips">
          {['Hourly|Por hora', 'Monthly|Mensual', 'Annual|Anual'].map(
            (s, i) => {
              const period = ['hour', 'month', 'year'][i];
              return (
                <button
                  key={s}
                  aria-pressed={period === p.period}
                  onClick={() => change({ ...p, period })}
                >
                  {t(s)}
                </button>
              );
            },
          )}
        </div>
        {p.period === 'hour' && (
          <label>
            {t('Hours per week (1–168)|Horas semanales (1–168)')}
            <input
              type="number"
              min={1}
              max={168}
              value={p.hours}
              onChange={(e) => change({ ...p, hours: e.target.value })}
            />
          </label>
        )}
        <div>
          <small>{t('Monthly equivalent|Equivalente mensual')}</small>
          <div className="big">{value === null ? '—' : money(value)}</div>
          {p.currency !== 'CLP' && rate(p.currency) && (
            <small>
              1 {p.currency} = {num(1 / rate(p.currency)!, 4)} CLP ·{' '}
              {manual && p.currency === 'USD' ? t('Manual|Manual') : data?.date}
            </small>
          )}
          {value !== null &&
            (p === a ? b.currency : a.currency) !== 'CLP' &&
            rate(p === a ? b.currency : a.currency) && (
              <p>
                {money(
                  value * rate(p === a ? b.currency : a.currency)!,
                  p === a ? b.currency : a.currency,
                )}{' '}
                {t('per month|al mes')}
              </p>
            )}
        </div>
      </section>
    );
  }
  const total = spend.reduce((n, v) => n + Number(v), 0),
    x = payment(a),
    y = payment(b);
  const line = (n: number | null) => (n === null ? '—' : money(n - total));
  const result =
    x === null && y === null
      ? t(
          'Enter a salary to see your monthly balance.|Ingresa un sueldo para ver el saldo mensual.',
        )
      : x === null || y === null
        ? t(
            'Add a second salary to compare offers.|Agrega un segundo sueldo para comparar.',
          )
        : Math.abs(x - y) < 0.5
          ? t(
              'The two monthly amounts are equal.|Los dos montos mensuales son iguales.',
            )
          : t('Offer |Oferta ') +
            (x > y ? 'A' : 'B') +
            t(' pays | paga ') +
            money(Math.abs(x - y)) +
            t(' more per month.| más al mes.');
  const dateInfo = (c: string) =>
    c === 'CLP'
      ? ''
      : c === 'USD' && manual
        ? 'USD/CLP ' + manual + ' (manual)'
        : c + ' ' + (rates.find((r) => r.quote === c)?.date || '');
  return (
    <div className="stack">
      <Intro
        label="Salary & budget|Sueldo y presupuesto"
        title="Compare your offers|Compara tus ofertas"
        desc="Enter take-home pay for a spending plan, or gross amounts to compare salaries. Use the same basis for both. Taxes and fees are not deducted.|Ingresa sueldos líquidos para tu presupuesto o brutos para comparar. Usa la misma base en ambos. No se descuentan impuestos ni comisiones."
      />
      <div className="between notice">
        <span>
          {status === 'failed'
            ? t(
                'Could not refresh rates. Use CLP or enter a manual USD rate.|No se pudo actualizar. Usa CLP o ingresa una tasa USD manual.',
              )
            : status === 'loading'
              ? t('Loading rates…|Cargando tasas…')
              : t(
                  'Dated reference rates · |Tipos de cambio de referencia · ',
                )}{' '}
          <External href="https://frankfurter.dev/">Frankfurter</External>{' '}
          {status === 'cached' && t(' · Cached| · En caché')}
        </span>
        <button
          className="textBtn"
          disabled={status === 'loading'}
          onClick={() => refresh(retry + 1)}
        >
          <RefreshCw size={15} /> {t('Refresh|Actualizar')}
        </button>
      </div>
      {status === 'failed' && (
        <Amount
          label={t('Manual rate · CLP per USD|Tasa manual · CLP por USD')}
          v={manual}
          edit={put}
        />
      )}
      <div className="grid2 offers">
        {offer(a, first, t('Offer A|Oferta A'))}
        {offer(b, second, t('Offer B|Oferta B'))}
      </div>
      <div className="between">
        <h3 aria-live="polite">{result}</h3>
        <button
          className="btn outline"
          onClick={() => {
            first(b);
            second(a);
          }}
        >
          <ArrowRightLeft />
          {t('Swap offers|Intercambiar ofertas')}
        </button>
      </div>
      <section className="card stack">
        <h2>
          {t(
            'Monthly budget in Chilean pesos|Presupuesto mensual en pesos chilenos',
          )}
        </h2>
        <div className="fields">
          {costs.map((c, i) => (
            <Amount
              label={t(c)}
              key={i}
              v={spend[i]}
              edit={(s) => edit(spend.map((v, j) => (j === i ? s : v)))}
            />
          ))}
        </div>
        <div className="between">
          <b>{t('Total expenses|Gastos totales')}</b>
          <h3>{money(total)}</h3>
        </div>
        <div className="grid2">
          {[x, y].map((n, i) => (
            <div className="notice" key={i}>
              {t('Balance after expenses|Saldo tras gastos')} · {i ? 'B' : 'A'}
              <h2 className={n !== null && n < total ? 'red' : 'green'}>
                {line(n)}
              </h2>
            </div>
          ))}
        </div>
        <div className="grid2">
          <Amount
            label={t('Available savings (CLP)|Ahorros disponibles (CLP)')}
            v={savings}
            edit={save}
          />
          <div>
            {savings && total > 0 ? (
              <>
                <p>
                  {t('Without income|Sin ingresos')} ·{' '}
                  {num(+savings / total, 1)} {t('months|meses')}
                </p>
                {[x, y].map((n, i) =>
                  n !== null && total > n ? (
                    <p key={i}>
                      {t(
                        'Savings cover the gap on |Ahorros cubren la diferencia en ',
                      )}
                      {i ? 'B' : 'A'} · {num(+savings / (total - n), 1)}{' '}
                      {t('months|meses')}
                    </p>
                  ) : null,
                )}
              </>
            ) : (
              <p>
                {t(
                  'Add savings and expenses to estimate how long your savings will last.|Agrega ahorros y gastos para calcular cuánto durarán tus ahorros.',
                )}
              </p>
            )}
          </div>
        </div>
        <small>
          {t(
            'Hourly estimates assume 52 paid weeks. Rates can differ by date and provider. Inputs stay in memory until you leave this page.|Se asumen 52 semanas pagadas. Las tasas varían por fecha y proveedor. Los datos se mantienen en memoria hasta salir.',
          )}
        </small>
        <div>
          <Export
            label="Download comparison|Descargar comparación"
            file="budget.txt"
            body={[
              result,
              'A · ' +
                (x === null ? '—' : money(x)) +
                ' ' +
                dateInfo(a.currency),
              'B · ' +
                (y === null ? '—' : money(y)) +
                ' ' +
                dateInfo(b.currency),
              ...costs.map((s, i) => t(s) + ' ' + money(+spend[i])),
              t('Total expenses |Gastos totales ') + money(total),
              t('Balance|Saldo') + ' A ' + line(x) + ' / B ' + line(y),
            ].join('\n')}
          />
        </div>
      </section>
    </div>
  );
}
