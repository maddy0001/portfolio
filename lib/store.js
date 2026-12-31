// Where edits are saved. On Vercel: one commit to your GitHub repository, which
// makes Vercel rebuild the site. On your own computer: straight to the files.
import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { isLocal } from './auth.js';

const FILE = 'content/content.json';
export class StoreError extends Error { constructor(message, status = 502) { super(message); this.status = status; } }

const repo = () => process.env.GITHUB_REPO || `${process.env.VERCEL_GIT_REPO_OWNER}/${process.env.VERCEL_GIT_REPO_SLUG}`;
const branch = () => process.env.GITHUB_BRANCH || process.env.VERCEL_GIT_COMMIT_REF || 'main';

async function gh(path, body, method = body ? 'POST' : 'GET') {
  const r = await fetch(`${process.env.GITHUB_API_URL || 'https://api.github.com'}/repos/${repo()}${path}`, {
    method, body: body && JSON.stringify(body), cache: 'no-store',
    headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28', 'user-agent': 'portfolio-editor' },
  });
  if (r.ok) return r.json();
  if (r.status === 401) throw new StoreError('GitHub refused the token. It may have expired: create a new one and update GITHUB_TOKEN in Vercel, then redeploy.');
  if (r.status === 403 || r.status === 404) throw new StoreError(`GitHub can't find ${repo()} (${branch()}) or the token can't write to it. The token needs this repository with Contents set to Read and write.`);
  if (r.status === 409 || r.status === 422) throw new StoreError('The repository changed while saving. Try again.', 409);
  throw new StoreError(`GitHub answered with an error (${r.status}). Try again in a minute.`);
}
const ref = () => branch().split('/').map(encodeURIComponent).join('/');

export async function load() {
  if (isLocal()) { const t = await readFile(FILE, 'utf8'); return { content: JSON.parse(t), sha: createHash('sha1').update(t).digest('hex') }; }
  const f = await gh(`/contents/${FILE}?ref=${encodeURIComponent(branch())}`);
  return { content: JSON.parse(Buffer.from(f.content, 'base64').toString('utf8')), sha: f.sha };
}

export async function save({ content, sha, files }) {
  const text = JSON.stringify(content, null, 2) + '\n', clash = () => new StoreError('This content was changed somewhere else since you opened it. Reload the editor to get the latest version.', 409);
  if (isLocal()) {
    if ((await load()).sha !== sha) throw clash();
    await mkdir('public/uploads', { recursive: true });
    for (const f of files) await writeFile(`public/${f.path}`, Buffer.from(f.data, 'base64'));
    await writeFile(FILE, text);
    return { sha: createHash('sha1').update(text).digest('hex') };
  }
  const head = (await gh(`/git/ref/heads/${ref()}`)).object.sha;
  if ((await gh(`/contents/${FILE}?ref=${head}`)).sha !== sha) throw clash();
  const base = (await gh(`/git/commits/${head}`)).tree.sha;
  const blobs = await Promise.all([{ path: FILE, content: text, encoding: 'utf-8' }, ...files.map(f => ({ path: `public/${f.path}`, content: f.data, encoding: 'base64' }))]
    .map(async ({ path, ...b }) => ({ path, mode: '100644', type: 'blob', sha: (await gh('/git/blobs', b)).sha })));
  const tree = await gh('/git/trees', { base_tree: base, tree: blobs });
  const commit = await gh('/git/commits', { message: 'Update portfolio from the editor', tree: tree.sha, parents: [head] });
  await gh(`/git/refs/heads/${ref()}`, { sha: commit.sha, force: false }, 'PATCH');
  return { sha: blobs[0].sha };
}
