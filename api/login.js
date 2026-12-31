import { checkPassword, cookie, json, missingSetup, sameOrigin } from '../lib/auth.js';

const tries = new Map();   // slows guessing; resets when the function restarts
export async function POST(req) {
  if (!sameOrigin(req)) return json({ error: 'Not allowed.' }, 403);
  const missing = missingSetup(); if (missing.length) return json({ error: 'setup', missing }, 503);
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0], now = Date.now(), t = (tries.get(ip) || []).filter(x => now - x < 9e5);
  if (t.length >= 6) return json({ error: 'Too many wrong passwords. Wait 15 minutes and try again.' }, 429);
  const { password } = await req.json().catch(() => ({}));
  if (!checkPassword(password)) {
    tries.set(ip, [...t, now]); if (tries.size > 5000) tries.clear();
    await new Promise(r => setTimeout(r, 800));
    return json({ error: 'That password is not right.' }, 401);
  }
  tries.delete(ip);
  return json({ ok: true }, 200, { 'set-cookie': cookie(true) });
}
export function DELETE(req) {
  return sameOrigin(req) ? json({ ok: true }, 200, { 'set-cookie': cookie(false) }) : json({ error: 'Not allowed.' }, 403);
}
