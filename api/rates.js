import { rates } from '../feeds.mjs';
export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();
  try {
    const result = await rates();
    res.setHeader('Cache-Control', 'public, max-age=90, s-maxage=900');
    res.json(result);
  } catch {
    res.status(503).json({ error: 'Source unavailable' });
  }
}
