/* POST /api/imatge: puja una imatge (amb contrasenya). GET /api/imatge/<clau>: la serveix. */
import { getStore } from '@netlify/blobs';
import { randomBytes } from 'node:crypto';
import { checkPassword, json } from '../lib/auth.mjs';

const TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/avif': 'avif' };
const MAX = 4 * 1024 * 1024;

export default async (req) => {
  const store = getStore({ name: 'ingrata-patria-imatges' });
  const url = new URL(req.url);

  if (req.method === 'GET') {
    const key = decodeURIComponent(url.pathname.replace(/^\/api\/imatge\/?/, ''));
    if (!key) return new Response('Not found', { status: 404 });
    const entry = await store.getWithMetadata(key, { type: 'arrayBuffer' });
    if (entry === null) return new Response('Not found', { status: 404 });
    return new Response(entry.data, {
      headers: { 'content-type': entry.metadata?.type || 'application/octet-stream', 'cache-control': 'public, max-age=31536000, immutable' }
    });
  }

  if (req.method === 'POST') {
    if (!checkPassword(req)) return json({ error: 'Contrasenya incorrecta' }, 401);
    const type = (req.headers.get('content-type') || '').split(';')[0].trim();
    if (!TYPES[type]) return json({ error: 'Format d\'imatge no admés' }, 415);
    const buf = await req.arrayBuffer();
    if (buf.byteLength > MAX) return json({ error: 'La imatge és massa gran (màxim 4 MB)' }, 413);
    const key = `img/${Date.now()}-${randomBytes(4).toString('hex')}.${TYPES[type]}`;
    await store.set(key, buf, { metadata: { type } });
    return json({ ok: true, url: `/api/imatge/${key}` });
  }

  return json({ error: 'Mètode no permés' }, 405);
};

export const config = { path: ['/api/imatge', '/api/imatge/*'], method: ['GET', 'POST'] };
