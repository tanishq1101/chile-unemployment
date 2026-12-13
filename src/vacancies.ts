import type { Job } from './search.ts';
export const entryRoutes = [
  {
    label: 'No experience|Sin experiencia',
    filter: { level: 'No experience required' },
  },
  { label: 'Internships|Prácticas', filter: { type: 'Práctica/Internship' } },
  { label: 'Junior', filter: { level: 'Junior' } },
] as const;
type Feed = { data: Job[]; updated: number; cached?: boolean };
let request: Promise<Feed> | undefined,
  loaded = 0;
export function vacancies() {
  if (!request || Date.now() - loaded > 90000) {
    loaded = Date.now();
    request = fetch('/jobs', { signal: AbortSignal.timeout(23000) })
      .then(async (r) => {
        if (!r.ok) throw Error('Jobs unavailable');
        const feed = await r.json();
        if (!Array.isArray(feed.data)) throw Error('Invalid feed');
        return feed as Feed;
      })
      .catch((err) => {
        request = undefined;
        throw err;
      });
  }
  return request;
}
const labels: Record<string, string> = {
  'No experience required': 'No experience required|Sin experiencia',
  'Full time': 'Full time|Jornada completa',
  'Part time': 'Part time|Jornada parcial',
  'Práctica/Internship': 'Internship|Práctica',
  Remote: 'Remote|Remoto',
  Expert: 'Expert|Experto',
  'Customer Support': 'Customer support|Atención al cliente',
  'Technical Support': 'Technical support|Soporte técnico',
  Sales: 'Sales|Ventas',
  'Digital Marketing': 'Digital marketing|Marketing digital',
  'Operations / Admin': 'Operations / Admin|Operaciones y administración',
  Programming: 'Programming|Programación',
  'People & HR': 'People & HR|Recursos humanos',
  Cybersecurity: 'Cybersecurity|Ciberseguridad',
  'Data Science / Analytics':
    'Data science / Analytics|Ciencia y análisis de datos',
  'Design / UX': 'Design / UX|Diseño y experiencia de usuario',
  'Education & Coaching': 'Education & coaching|Educación y formación',
  'Content, Advertising & Media':
    'Content, advertising & media|Contenido, publicidad y medios',
  'Mobile Development': 'Mobile development|Desarrollo móvil',
  'Hardware / Electronics': 'Hardware / Electronics|Hardware y electrónica',
  'Machine Learning & AI': 'Machine learning & AI|Aprendizaje automático e IA',
  'Product, Innovation & Agile':
    'Product, innovation & Agile|Producto, innovación y agilidad',
  'Other categories': 'Other categories|Otras categorías',
};
export function jobLabel(value: string, translate: (s: string) => string) {
  return Object.hasOwn(labels, value) ? translate(labels[value]) : value;
}
