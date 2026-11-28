import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const path = req.query.path;
  if (!path) return res.status(400).json({ error: 'path required' });
  const { data, error } = await supabase.storage.from('cloudbox-files').createSignedUrl(path, 60);
  if (error || !data) return res.status(404).json({ error: 'not found' });
  res.redirect(data.signedUrl);
}
