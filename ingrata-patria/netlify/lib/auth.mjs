/* Comprovació de la contrasenya del mode edició.
   Si a Netlify hi ha la variable d'entorn EDIT_PASSWORD, s'usa aquesta.
   Si no, s'usa la contrasenya inicial (aquí només se'n guarda el resum xifrat). */
import { pbkdf2Sync, timingSafeEqual } from 'node:crypto';

const SALT = '6825226ec5dce06ff6d568e6449e7caf';
const HASH = '2106c87c3443e9f5a11260728841f1756a280cdd123f6b3eb13baba2c4b245c2';

const safeEq = (a, b) => {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
};

export function checkPassword(req) {
  const given = req.headers.get('x-edit-password') || '';
  if (!given || given.length > 200) return false;
  const env = globalThis.Netlify?.env?.get('EDIT_PASSWORD');
  if (env) return safeEq(given, env);
  const h = pbkdf2Sync(given, Buffer.from(SALT, 'hex'), 200000, 32, 'sha256').toString('hex');
  return safeEq(h, HASH);
}

export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
