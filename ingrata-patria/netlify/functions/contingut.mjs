/* GET: torna el contingut guardat en línia. PUT: el guarda (amb contrasenya). */
import { getStore } from '@netlify/blobs';
import { checkPassword, json } from '../lib/auth.mjs';

const MAX = 2 * 1024 * 1024; // 2 MB de text és moltíssim

export default async (req) => {
  const store = getStore({ name: 'ingrata-patria', consistency: 'strong' });

  if (req.method === 'GET') {
    const data = await store.get('contingut', { type: 'json' });
    if (data === null) return new Response(null, { status: 204, headers: { 'cache-control': 'no-store' } });
    return json(data);
  }

  if (req.method === 'PUT') {
    if (!checkPassword(req)) return json({ error: 'Contrasenya incorrecta' }, 401);
    const text = await req.text();
    if (text.length > MAX) return json({ error: 'El contingut és massa gran' }, 413);
    let data;
    try { data = JSON.parse(text); } catch { return json({ error: 'Format no vàlid' }, 400); }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return json({ error: 'Format no vàlid' }, 400);

    // Còpia de seguretat de la versió anterior
    const prev = await store.get('contingut', { type: 'text' });
    if (prev) await store.set(`historial/${new Date().toISOString()}`, prev);
    await store.set('contingut', JSON.stringify(data));
    return json({ ok: true, guardat: new Date().toISOString() });
  }

  return json({ error: 'Mètode no permés' }, 405);
};

export const config = { path: '/api/contingut', method: ['GET', 'PUT'] };
