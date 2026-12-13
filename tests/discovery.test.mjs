import test from 'node:test';
import assert from 'node:assert/strict';
import { parseJobs, parseRates } from '../feeds.mjs';
import {
  calendar,
  convert,
  findJobs,
  initial,
  monthly,
  safeLink,
  salaryAmount,
} from '../src/search.ts';
const fake = (
  country = 'Chile',
  end = '31/12/2026',
  site = 'www.getonbrd.com',
) => `<job>
<title><![CDATA[Analista de datos]]></title><country><![CDATA[${country}]]></country>
<city>Concepción</city><description><![CDATA[<ul><li>SQL</li><li>Atención al cliente</li></ul>]]></description>
<url>https://${site}/jobs/analytics/example</url><company>Example</company>
<company_url>https://www.getonbrd.com/companies/example</company_url>
<expire>${end}</expire><date>2026-12-10 22:03:22 UTC</date>
<experience>Junior</experience><salary>700 - 900 USD/month</salary><jobtype>Full time</jobtype></job>`;
const now = Date.UTC(2026, 11, 12);
test('Feed keeps Chile and remote jobs, excluding expired and foreign-only entries', () => {
  const data = parseJobs(
    fake() +
      fake('Remote') +
      fake('Colombia') +
      fake('Chile', '10/12/2026') +
      fake('Peru , Chile'),
    now,
  );
  assert.deepEqual(
    data.map((j) => j.country),
    ['Chile', 'Remote', 'Peru , Chile'],
  );
  assert.equal(data[0].description, 'SQL\nAtención al cliente');
});
test('Unsafe listing URLs and credentials cannot become application links', () => {
  assert.throws(() =>
    parseJobs(fake('Chile', '31/12/2026', 'other.test'), now),
  );
  for (const url of [
    'javascript:alert(1)',
    'data:text/html,test',
    'https://u:p@host.test',
    'http://example.com',
  ])
    assert.equal(safeLink(url), '');
  assert.equal(safeLink('https://example.org/job'), 'https://example.org/job');
});
test('Search combines accent-insensitive text, city, pay and experience', () => {
  const data = parseJobs(fake(), now);
  assert.equal(
    findJobs(data, {
      ...initial,
      q: 'atencion SQL',
      city: 'Concepcion',
      paid: true,
      level: 'Junior',
    }).length,
    1,
  );
  for (const f of [
    { q: 'barista' },
    { level: 'Senior' },
    { city: 'Remote' },
    { category: 'Sales' },
    { type: 'Freelance' },
  ])
    assert.equal(findJobs(data, { ...initial, ...f }).length, 0);
  assert.equal(
    findJobs([{ ...data[0], salary: '' }], { ...initial, paid: true }).length,
    0,
  );
});
test('Compare links extract only recognised USD monthly amounts', () => {
  assert.deepEqual(salaryAmount('1200 - 1800 USD/month'), [1200, 1800]);
  assert.deepEqual(salaryAmount('1500 USD/month'), [1500, 1500]);
  assert.equal(salaryAmount('1500 USD/week'), null);
});
test('Reference rates must be positive and dated', () => {
  const usd = { base: 'CLP', quote: 'USD', date: '2026-12-10', rate: 0.001 };
  assert.deepEqual(
    parseRates(
      JSON.stringify([usd, { ...usd, rate: 0 }, { ...usd, date: null }]),
    ),
    [usd],
  );
  assert.throws(() => parseRates('[]'));
});
test('Two currency legs normalise to the same monthly basis', () => {
  assert.equal(convert(900, 0.001, 1), 900000);
  assert.equal(convert(900000, 1, 0.001), 900);
  assert.equal(monthly(120000, 'year', 40), 10000);
  assert.equal(monthly(12, 'hour', 40), 2080);
  assert.equal(monthly(600, 'month', 40), 600);
});
test('Follow-ups become calendar dates with escaped titles and no private notes', () => {
  const event = calendar({
    next: '2026-12-16',
    company: 'Demo, Inc.',
    title: 'Analyst\nOTHER:1',
    notes: 'confidential',
    id: '123',
  });
  assert.match(event, /DTSTART;VALUE=DATE:20261216/);
  assert.ok(event.includes('Demo\\, Inc.'));
  assert.doesNotMatch(event, /confidential|\r\nOTHER/);
});

import { entryRoutes, jobLabel, vacancies } from '../src/vacancies.ts';
test('First job shortcuts keep junior, no experience and internship filters separate', () => {
  const jobs = [
    { city: 'Santiago', level: 'Junior', type: 'Full time' },
    { city: 'Santiago', level: 'No experience required', type: 'Full time' },
    { city: 'Santiago', level: 'Junior', type: 'Práctica/Internship' },
  ];
  const rows = entryRoutes.map(({ filter }) =>
    findJobs(jobs, { ...initial, ...filter }),
  );
  assert.deepEqual(rows, [[jobs[1]], [jobs[2]], [jobs[0], jobs[2]]]);
  const spanish = (value) => value.split('|')[1];
  assert.equal(jobLabel('No experience required', spanish), 'Sin experiencia');
  assert.equal(jobLabel('Práctica/Internship', spanish), 'Práctica');
  assert.equal(jobLabel('Santiago', spanish), 'Santiago');
});
test('A failed feed can be retried, and the guide and search reuse one request', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ data: [{ title: 'Example' }] }),
  );
  fetch.mock.mockImplementationOnce(
    async () => new Response(null, { status: 503 }),
  );
  await assert.rejects(vacancies());
  const [guide, jobs] = await Promise.all([vacancies(), vacancies()]);
  assert.equal(guide, jobs);
  assert.equal(fetch.mock.callCount(), 2);
});
