import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  const user_id = req.query.user_id;
  if (!user_id) return res.status(400).json({ error: 'user_id required' });
  const { data } = await supabase.from('files').select('size').eq('user_id', user_id).is('deleted_at', null);
  const used = (data || []).reduce((a,f)=>a+(f.size||0),0);
  res.status(200).json({ used, total: 2 * 1024 ** 4 });
}
