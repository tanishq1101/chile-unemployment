export type Job = {
  title: string;
  url: string;
  company: string;
  companyUrl: string;
  city: string;
  description: string;
  salary: string;
  country: string;
  type: string;
  level: string;
  date: string;
  expire: string;
  category: string;
};
export const stages = [
  'Saved|Guardada',
  'Applied|Postulada',
  'Interview|Entrevista',
  'Offer|Oferta',
  'Closed|Cerrada',
];
export type Entry = {
  id: string;
  title: string;
  company: string;
  url: string;
  notes: string;
  stage: number;
  next: string;
  source?: boolean;
};
export type Filters = {
  q: string;
  city: string;
  type: string;
  level: string;
  paid: boolean;
  category: string;
};
export const initial: Filters = {
  q: '',
  city: '',
  type: '',
  level: '',
  paid: false,
  category: '',
};
export function normal(s: string) {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}
export function findJobs(jobs: Job[], filter: Filters) {
  const { q, city, type, level, paid, category } = filter;
  const tokens = normal(q).trim().split(/\s+/);
  return jobs.filter((j) => {
    if (
      (type && type !== j.type) ||
      (level && level !== j.level) ||
      (paid && !j.salary) ||
      (category && j.category !== category)
    )
      return false;
    if (
      city === 'Remote'
        ? j.country !== 'Remote'
        : !normal(j.city).includes(normal(city))
    )
      return false;
    const text = normal(
      [j.title, j.company, j.category, j.description].join(' '),
    );
    return tokens.every((k) => text.includes(k));
  });
}
export function safeLink(raw: string) {
  try {
    const url = new URL(raw);
    return url.protocol === 'https:' && !url.username && !url.password
      ? url.href
      : '';
  } catch {
    return '';
  }
}
export function monthly(amount: number, period: string, hours: number) {
  return period === 'year'
    ? amount / 12
    : period === 'hour'
      ? (amount * hours * 52) / 12
      : amount;
}
export function salaryAmount(s: string) {
  const match = s.match(/^(\d+)(?:\s*-\s*(\d+))? USD\/month$/);
  return match ? [+match[1], +(match[2] || match[1])] : null;
}
export function convert(amount: number, from: number, to: number) {
  return (amount / from) * to;
}
export function today() {
  const d = new Date();
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
}
export function calendar(entry: Entry) {
  const clean = (s: string) =>
    s
      .replace(/\\/g, '\\\\')
      .replace(/[\r\n]+/g, '\\n')
      .replace(/[,;]/g, '\\$&');
  const date = entry.next.replaceAll('-', '');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Chile Emplea IA//EN',
    'BEGIN:VEVENT',
    'UID:' + entry.id + '@chile-emplea.local',
    'DTSTAMP:' +
      new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) +
      'Z',
    'DTSTART;VALUE=DATE:' + date,
    'SUMMARY:' + clean(entry.company + ' - ' + entry.title),
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}
