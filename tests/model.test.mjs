import test from 'node:test';
import assert from 'node:assert/strict';
import {
  roles,
  matches,
  samples,
  regions,
  rates,
  impact,
  skills,
  weeks,
} from '../src/model.ts';
import { cleanOutput, intent, promptFor } from '../src/coaching.ts';

test('Sample profiles reproduce the top match, gaps and training length', () => {
  assert.deepEqual(
    samples.map((p) => {
      const r = matches(p)[0];
      return [r.id, r.missing.length, r.weeks, r.score];
    }),
    [
      [0, 2, 4, 72.5],
      [1, 2, 7, 51.5],
      [1, 2, 7, 72.5],
    ],
  );
});
test('Age, job search duration and contract history never affect rankings', () => {
  for (const p of samples)
    assert.deepEqual(
      matches(p),
      matches({
        ...p,
        age: '76',
        months: '50',
        options: p.options.filter((x) => x !== 3),
      }),
    );
});
test('Catalogue references and full-skill pathways are valid', () => {
  for (const [id, r] of roles.entries()) {
    assert.equal(new Set(r.required).size, 4);
    assert.ok(r.required.every((k) => skills[k] && weeks[k] > 0));
    assert.ok(r.areas.every((i) => regions[i]));
    const m = matches({ ...samples[0], skills: r.required }).find(
      (m) => m.id === id,
    );
    assert.equal(m.weeks, 0);
    assert.equal(m.parts[0], 100);
  }
});
test('Regional data remains period-specific', () => {
  assert.equal(regions.length, 16);
  assert.deepEqual(
    rates.map((p) => p.filter((n) => n !== null).length),
    [10, 3],
  );
  assert.equal(rates[1][9], null);
  assert.equal(rates[0][9], 11.2);
});
test('Reproduces simulator presets from exact baseline', () => {
  for (const [n, rate] of [
    [25000, '9.74'],
    [50000, '9.50'],
    [100000, '9.01'],
  ]) {
    const o = impact([n, 0, 0, 25000, 10, 5]);
    assert.equal(o.annual, n * 25000);
    assert.equal(o.rate.toFixed(2), rate);
    assert.equal(o.productivity, 1786850000);
  }
});
test('Discounts are sequential and separate from productivity', () => {
  const o = impact([100000, 20, 25, 25000, 0, 5]);
  assert.equal(o.jobs, 60000);
  assert.equal(o.productivity, 0);
  assert.equal(impact([0, 0, 0, 25000, 5, 10]).annual, 0);
});
test('Prompts isolate tasks, history and benefits', () => {
  assert.equal(intent('Redactar resumen de CV'), 'cv');
  assert.equal(intent('Can I receive benefits?'), 'benefits');
  const cv = promptFor('cv', true, 'Support', 'English', 'SQL', 'order', 'CV', [
    { q: 'testSecret', a: 'other', ai: false },
  ]);
  assert.doesNotMatch(cv, /testSecret|SQL|interview|order/);
  assert.match(cv, /Chilean Spanish/);
});
test('Do not show model-generated critique on the first interview question', () => {
  assert.equal(
    cleanOutput(
      'interview',
      'How would you resolve this? Good answer. Any more?',
    ),
    'How would you resolve this?',
  );
  assert.equal(cleanOutput('interview', 'Good response.'), '');
  assert.equal(cleanOutput('cv', 'I have 12 years of experience.'), '');
});
test('Interview feedback uses reported details and omits placeholder metrics', () => {
  const answer =
    'I learned Excel and kept a product list. How can I improve my answer?';
  assert.equal(intent(answer), 'feedback');
  assert.equal(intent('¿Cómo puedo mejorar mi respuesta?'), 'feedback');
  assert.equal(
    intent('I checked the order.', [
      {
        q: 'Mock interview',
        a: 'How would you deal with a wrong order?',
        ai: true,
      },
    ]),
    'feedback',
  );
  const prompt = promptFor(
    'feedback',
    false,
    'First job',
    'Excel',
    'CRM',
    'Resolve a shipment error',
    answer,
    [],
  );
  assert.ok(prompt.includes(answer));
  assert.doesNotMatch(prompt, /Resolve a shipment error|CRM/);
  assert.match(prompt, /Do not write a replacement answer, suggest numbers/);
  assert.equal(cleanOutput('feedback', 'I reduced search time by 40%.'), '');
  assert.equal(cleanOutput('feedback', 'Use this: What did you track?'), '');
  assert.equal(
    cleanOutput('feedback', '¿Qué datos anotaste en Excel?'),
    '¿Qué datos anotaste en Excel?',
  );
});
test('Pasted vacancies stay separate from CV and interview instructions', () => {
  const q = 'Vacante · customer service, attach a CV';
  assert.equal(intent(q), 'application');
  const prompt = promptFor(
    intent(q),
    true,
    'Support',
    'Office',
    'SQL',
    'order',
    q,
    [{ q: 'prior chat', a: 'other', ai: false }],
  );
  assert.match(prompt, /customer service/);
  assert.doesNotMatch(prompt, /prior chat/);
});
