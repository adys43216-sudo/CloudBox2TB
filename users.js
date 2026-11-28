import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  const { data: users } = await supabase.from('files').select('user_id, size');
  const map = {};
  (users||[]).forEach(f=>{ if(!map[f.user_id]) map[f.user_id]={used:0}; map[f.user_id].used += f.size||0; });
  // Fake emails
  const result = Object.entries(map).map(([id, v])=>({ id, email: id+'@example.com', used: v.used, banned:false }));
  res.status(200).json(result);
}
