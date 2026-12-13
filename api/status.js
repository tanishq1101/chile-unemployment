export default function status(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.json({ enabled: !!req.headers['x-vercel-oidc-token'], hosted: true });
}
