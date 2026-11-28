import supabase from './db-client.js';
import crypto from 'crypto';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const user_id = req.query.user_id || req.body?.user_id;
    if (!user_id) return res.status(400).json({ error: 'user_id required' });

    if (req.method === 'GET') {
      const tab = req.query.tab || 'all';
      const search = req.query.search || '';
      let query = supabase.from('files').select('*').eq('user_id', user_id).is('deleted_at', null);
      if (search) query = query.ilike('name', `%${search}%`);
      if (tab === 'photos') query = query.in('mime_type', ['image/jpeg','image/png','image/webp','image/gif']);
      if (tab === 'videos') query = query.in('mime_type', ['video/mp4','video/webm','video/mkv']);
      if (tab === 'music') query = query.in('mime_type', ['audio/mpeg','audio/wav','audio/ogg']);
      if (tab === 'documents') query = query.in('mime_type', ['application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document']);
      if (tab === 'favorites') query = query.eq('is_favorite', true);
      if (tab === 'trash') query = supabase.from('files').select('*').eq('user_id', user_id).not('deleted_at', 'is', null);
      const { data, error } = await query.order('created_at', { ascending: false });
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'POST') {
      const { name, size, mime_type, storage_path, parent_id, is_folder } = req.body;
      const { data, error } = await supabase.from('files').insert({ id: crypto.randomUUID(), user_id, name, size: size||0, mime_type, storage_path, parent_id, is_folder: !!is_folder, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }).select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    if (req.method === 'PUT') {
      const { id, is_favorite } = req.body;
      // If is_favorite not provided, toggle it
      if (is_favorite === undefined) {
        const { data: current } = await supabase.from('files').select('is_favorite').eq('id', id).eq('user_id', user_id).single();
        const newVal = !(current?.is_favorite);
        const { data, error } = await supabase.from('files').update({ is_favorite: newVal, updated_at: new Date().toISOString() }).eq('id', id).eq('user_id', user_id).select().single();
        if (error) throw error;
        return res.status(200).json(data);
      }
      const { data, error } = await supabase.from('files').update({ is_favorite, updated_at: new Date().toISOString() }).eq('id', id).eq('user_id', user_id).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'DELETE') {
      const { id } = req.body;
      const { error } = await supabase.from('files').update({ deleted_at: new Date().toISOString() }).eq('id', id).eq('user_id', user_id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
}
