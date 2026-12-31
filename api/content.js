import { json, missingSetup, sameOrigin, signedIn, isLocal } from '../lib/auth.js';
import { load, save } from '../lib/store.js';
import { validate } from '../lib/validate.js';
import { renderBody, clientData } from '../src/render.js';

export const config = { maxDuration: 30 };
const run = async fn => { try { return json(await fn()); } catch (e) { if (!e.status) console.error(e); return json({ error: e.status ? e.message : 'Something went wrong. Try again.' }, e.status || 500); } };

// Never save something the site could not draw.
function draws(c) { try { renderBody(c); clientData(c); return ''; } catch { return 'This content would break the site, so it was not saved. Undo your last change and try again.'; } }

export function GET(req) {
  const missing = missingSetup(); if (missing.length) return json({ error: 'setup', missing }, 503);
  if (!signedIn(req)) return json({ error: 'Sign in first.' }, 401);
  return run(async () => ({ ...await load(), local: isLocal() }));
}
export async function PUT(req) {
  if (!sameOrigin(req)) return json({ error: 'Not allowed.' }, 403);
  if (!signedIn(req)) return json({ error: 'You were signed out. Sign in again; your changes are kept.' }, 401);
  const b = await req.json().catch(() => null), bad = validate(b) || draws(b.content);
  return bad ? json({ error: bad }, 400) : run(() => save(b));
}
