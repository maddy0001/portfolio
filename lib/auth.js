import { createHmac, createHash, timingSafeEqual } from 'node:crypto';

const DAYS = 7, NAME = 'pf_session';
// "node dev.mjs" on your own computer needs no password. This can never be true on Vercel.
export const isLocal = () => process.env.PORTFOLIO_LOCAL === '1' && !process.env.VERCEL;

const sha = s => createHash('sha256').update(String(s)).digest();
const same = (a, b) => timingSafeEqual(sha(a), sha(b));
// Changing the password signs every device out.
const sign = exp => createHmac('sha256', sha(`${process.env.ADMIN_PASSWORD}\n${process.env.GITHUB_TOKEN}`)).update(String(exp)).digest('base64url');

export const checkPassword = p => typeof p === 'string' && !!process.env.ADMIN_PASSWORD && same(p, process.env.ADMIN_PASSWORD);
export const cookie = on => {
  const exp = Date.now() + DAYS * 864e5;
  return `${NAME}=${on ? `${exp}.${sign(exp)}` : ''}; Path=/api; HttpOnly; Secure; SameSite=Strict; Max-Age=${on ? DAYS * 86400 : 0}`;
};
export function signedIn(req) {
  if (isLocal()) return true;
  if (!process.env.ADMIN_PASSWORD) return false;
  const v = (req.headers.get('cookie') || '').split(/;\s*/).find(c => c.startsWith(NAME + '='))?.slice(NAME.length + 1) || '';
  const [exp, sig] = v.split('.');
  return !!sig && +exp > Date.now() && same(sig, sign(exp));
}
// A browser always sends Origin on these requests, so other sites can't use your session.
export function sameOrigin(req) {
  try { return new URL(req.headers.get('origin')).host === (req.headers.get('x-forwarded-host') || req.headers.get('host')); } catch { return false; }
}
export function missingSetup() {
  if (isLocal()) return [];
  const m = [];
  if ((process.env.ADMIN_PASSWORD || '').length < 10) m.push('ADMIN_PASSWORD (10 characters or more)');
  if (!process.env.GITHUB_TOKEN) m.push('GITHUB_TOKEN');
  if (!process.env.GITHUB_REPO && !process.env.VERCEL_GIT_REPO_SLUG) m.push('GITHUB_REPO (for example maddy0001/portfolio)');
  return m;
}
export const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...headers } });
