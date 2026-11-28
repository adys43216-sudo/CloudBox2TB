import supabase from './db-client.js';
import crypto from 'crypto';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();

  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { user_id, name, size, mime_type, base64 } = req.body;
    if (!user_id || !name) return res.status(400).json({ error: 'user_id and name required' });
    if (!base64) return res.status(400).json({ error: 'base64 data missing' });

    const { data: files } = await supabase.from('files').select('size').eq('user_id', user_id).is('deleted_at', null);
    const used = (files || []).reduce((a,f)=>a+(f.size||0),0);
    const QUOTA = 2 * 1024 ** 4;
    if (used + (size||0) > QUOTA) return res.status(413).json({ error: 'Quota exceeded' });

    const safeName = name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const path = `${user_id}/${Date.now()}_${safeName}`;
    const buffer = Buffer.from(base64, 'base64');
    if (buffer.length === 0) throw new Error('Empty file buffer');
    const { error: uploadError } = await supabase.storage.from('cloudbox-files').upload(path, buffer, { contentType: mime_type || 'application/octet-stream', upsert: false });
    if (uploadError) throw new Error(uploadError.message || 'Storage upload failed');

    const { error: dbError } = await supabase.from('files').insert({
      id: crypto.randomUUID(),
      user_id,
      name,
      size: size||0,
      mime_type,
      storage_path: path,
      is_folder: false,
      is_favorite: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });
    if (dbError) throw dbError;

    return res.status(201).json({ ok:true, path });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
}
