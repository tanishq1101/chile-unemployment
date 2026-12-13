// Only fixed public sources. Queries, salaries and application notes never leave this device.
const feedURL = 'https://www.getonbrd.com/jobs/feed.xml';
const ratesURL =
  'https://api.frankfurter.dev/v2/rates?base=CLP&quotes=USD,EUR,GBP,BRL,ARS,PEN,COP,MXN,CAD,INR,JPY,AUD,CNY,UYU';
const escapeMap = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
};
function decode(s) {
  return s.replace(
    /&(amp|lt|gt|quot|apos|nbsp|#\d{1,6});/g,
    (_, code) => escapeMap[code] ?? String.fromCodePoint(Number(code.slice(1))),
  );
}
function field(s, k) {
  const start = s.indexOf('<' + k + '>'),
    end = s.indexOf('</' + k + '>', start);
  if (start < 0 || end < 0) return '';
  const value = s.slice(start + k.length + 2, end).trim();
  return value.startsWith('<![CDATA[')
    ? value.slice(9, -3).trim()
    : decode(value);
}
function sourceLink(s, path) {
  try {
    const u = new URL(s);
    return u.origin === 'https://www.getonbrd.com' &&
      u.pathname.startsWith(path) &&
      !u.username &&
      !u.password
      ? u.href
      : '';
  } catch {
    return '';
  }
}
export function parseJobs(xml, now = Date.now()) {
  const jobs = [];
  for (const raw of xml.split('<job>').slice(1)) {
    const country = field(raw, 'country');
    if (!country.split(',').some((v) => ['Chile', 'Remote'].includes(v.trim())))
      continue;
    const url = sourceLink(field(raw, 'url'), '/jobs/'),
      companyUrl = sourceLink(field(raw, 'company_url'), '/companies/');
    const [day, month, year] = field(raw, 'expire').split('/').map(Number);
    const expires = Date.UTC(year, month - 1, day + 1, 3);
    const title = field(raw, 'title'),
      company = field(raw, 'company');
    if (!url || !companyUrl || !title || !company || expires <= now) continue;
    const description = decode(
      field(raw, 'description')
        .replace(/<\/?(p|li|div|br)\b[^>]*>/gi, '\n')
        .replace(/<[^>]+>/g, ''),
    )
      .replace(/\s*\n\s*/g, '\n')
      .trim();
    jobs.push({
      url,
      companyUrl,
      title,
      company,
      description,
      country,
      city: field(raw, 'city'),
      date: field(raw, 'date').slice(0, 10),
      category: field(raw, 'category'),
      level: field(raw, 'experience'),
      type: field(raw, 'jobtype'),
      salary: field(raw, 'salary'),
      expire: field(raw, 'expire'),
    });
  }
  if (!jobs.length) throw Error('No job records');
  return jobs.sort((a, b) => b.date.localeCompare(a.date));
}
export function parseRates(raw) {
  const rates = JSON.parse(raw).filter(
    (x) =>
      x.base === 'CLP' &&
      /^[A-Z]{3}$/.test(x.quote) &&
      Number.isFinite(x.rate) &&
      x.rate > 0 &&
      /^\d{4}-\d{2}-\d{2}$/.test(x.date),
  );
  if (!rates.some((x) => x.quote === 'USD')) throw Error('No rates');
  return rates;
}
function cache(url, parse) {
  let snapshot, pending;
  return async () => {
    if (snapshot && Date.now() - snapshot.updated < 30 * 60 * 1000)
      return snapshot;
    if (!pending)
      pending = (async () => {
        const res = await fetch(url, {
          signal: AbortSignal.timeout(18000),
          redirect: 'error',
        });
        if (!res.ok) throw Error(String(res.status));
        const data = parse(await res.text());
        snapshot = { data, updated: Date.now() };
        return snapshot;
      })().finally(() => {
        pending = null;
      });
    try {
      return await pending;
    } catch (e) {
      if (snapshot && Date.now() - snapshot.updated < 23 * 3600000)
        return { ...snapshot, cached: true };
      throw e;
    }
  };
}
export const jobs = cache(feedURL, parseJobs);
export const rates = cache(ratesURL, parseRates);
