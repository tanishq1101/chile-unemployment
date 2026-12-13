import test from 'node:test';
import assert from 'node:assert/strict';
import { choices, categoryPrompt, related } from '../src/matching.ts';
import { intent, promptFor } from '../src/coaching.ts';
import coach from '../api/coach.js';
import status from '../api/status.js';

test('AI suggestions can only point to supplied categories', () => {
  const names = ['Design', 'Programming', 'Sales'];
  assert.deepEqual(choices(names, '3, 1, 3'), ['Sales', 'Design']);
  for (const invalid of [
    '0',
    '0,99',
    '-1',
    '1,2,3,4',
    'https://example.com',
    '3: made up job',
    '',
  ]) {
    assert.deepEqual(choices(names, invalid), []);
  }
  assert.match(categoryPrompt(names, 'Excel'), /3. Sales/);
});
test('Offline keyword fallback matches Spanish accents and whole words', () => {
  const jobs = [
    {
      title: 'Diseñadora',
      description: 'Ilustración y Figma',
      category: 'Design',
    },
    { title: 'Ventas', description: 'Excel', category: 'Sales' },
  ];
  assert.deepEqual(related(jobs, 'Experiencia en ilustracion'), ['Design']);
  assert.deepEqual(related(jobs, 'Excellente'), []);
});
test('Both languages use a targeted weekly plan without previous chat', () => {
  for (const title of ['7-day search plan', 'Plan de búsqueda de 7 días']) {
    assert.equal(intent(title), 'week');
    const prompt = promptFor(
      'week',
      true,
      'Sales',
      'Excel',
      'CRM',
      'contacts',
      title,
      [{ q: 'unrelated', a: 'text', ai: false }],
    );
    assert.match(prompt, /7-day/);
    assert.match(prompt, /CRM/);
    assert.doesNotMatch(prompt, /unrelated/);
  }
});
const headers = {
  origin: 'https://test.example',
  host: 'test.example',
  'content-type': 'application/json',
};
async function run(handler, overrides) {
  let code = 200,
    body;
  const response = {
    setHeader() {},
    status(n) {
      code = n;
      return this;
    },
    end() {},
    json(value) {
      body = value;
    },
  };
  await handler(
    { headers, method: 'POST', body: { prompt: 'career help' }, ...overrides },
    response,
  );
  return { code, body };
}
test('Rejects cross-site, invalid, oversized and uncredentialed requests', async () => {
  assert.equal((await run(coach, { method: 'GET' })).code, 405);
  assert.equal(
    (
      await run(coach, {
        headers: { ...headers, origin: 'https://elsewhere.example' },
      })
    ).code,
    403,
  );
  assert.equal(
    (await run(coach, { body: { prompt: ' '.repeat(50) } })).code,
    400,
  );
  assert.equal(
    (await run(coach, { body: { prompt: 'a'.repeat(6001) } })).code,
    400,
  );
  assert.equal(
    (await run(coach, { headers: { ...headers, 'content-length': '18001' } }))
      .code,
    413,
  );
  assert.equal((await run(coach, {})).code, 503);
});
test('Never returns credentials. The server selects the model and limits repeated requests.', async (t) => {
  const req = {
    headers: { ...headers, 'x-vercel-oidc-token': 'test-only' },
    body: { prompt: 'Job plan', model: 'other' },
  };
  assert.deepEqual((await run(status, req)).body, {
    enabled: true,
    hosted: true,
  });
  const mock = t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, 'https://ai-gateway.vercel.sh/v1/chat/completions');
    assert.equal(options.headers.Authorization, 'Bearer test-only');
    assert.equal(
      JSON.parse(options.body).model,
      'nvidia/nemotron-3.5-lightning-free',
    );
    return Response.json({
      choices: [{ message: { content: 'Example plan' } }],
    });
  });
  for (let i = 0; i < 8; i++)
    assert.deepEqual((await run(coach, req)).body, { answer: 'Example plan' });
  assert.equal((await run(coach, req)).code, 429);
  assert.equal(mock.mock.callCount(), 8);
});
