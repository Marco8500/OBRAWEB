/* GET: llista de versions guardades. POST ?v=<clau>: restaura una versió (amb contrasenya). */
import { getStore } from '@netlify/blobs';
import { checkPassword, json } from '../lib/auth.mjs';

export default async (req) => {
  if (!checkPassword(req)) return json({ error: 'Contrasenya incorrecta' }, 401);
  const store = getStore({ name: 'ingrata-patria', consistency: 'strong' });
  if (req.method === 'GET') {
    const { blobs } = await store.list({ prefix: 'historial/' });
    const versions = blobs.map((b) => b.key).sort().reverse().slice(0, 30);
    return json({ versions });
  }
  const key = new URL(req.url).searchParams.get('v') || '';
  if (!key.startsWith('historial/')) return json({ error: 'Versió no vàlida' }, 400);
  const old = await store.get(key, { type: 'text' });
  if (old === null) return json({ error: 'No existeix' }, 404);
  const cur = await store.get('contingut', { type: 'text' });
  if (cur) await store.set(`historial/${new Date().toISOString()}`, cur);
  await store.set('contingut', old);
  return json({ ok: true });
};

export const config = { path: '/api/historial', method: ['GET', 'POST'] };
