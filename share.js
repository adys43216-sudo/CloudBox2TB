import supabase from './db-client.js';
import crypto from 'crypto';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'POST') {
    const { file_id, user_id } = req.body;
    const token = crypto.randomBytes(16).toString('hex');
    await supabase.from('shares').insert({ id: crypto.randomUUID(), file_id, user_id, token, permission: 'read', created_at: new Date().toISOString() });
    return res.status(201).json({ token });
  }
  res.status(405).json({ error: 'Method not allowed' });
}
