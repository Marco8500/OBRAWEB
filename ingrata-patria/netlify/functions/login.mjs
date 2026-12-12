/* Comprova la contrasenya del mode edició */
import { checkPassword, json } from '../lib/auth.mjs';

export default async (req) => (checkPassword(req) ? json({ ok: true }) : json({ error: 'Contrasenya incorrecta' }, 401));

export const config = { path: '/api/login', method: 'POST' };
