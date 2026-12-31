// Checks what the editor sends before anything is written.
const LISTS = ['layout', 'experience', 'education', 'capabilities', 'skills', 'projects', 'awards', 'certificates', 'quotes', 'extra', 'links'];
const OBJECTS = ['site', 'profile', 'journey', 'stack', 'projectsIntro', 'wins', 'contact'];
const MAGIC = { pdf: '255044462d', png: '89504e470d0a1a0a', jpg: 'ffd8ff', webp: '52494646' };

export function validate(b) {
  const c = b?.content;
  if (!c || typeof c !== 'object' || Array.isArray(c)) return 'The content is missing.';
  for (const k of LISTS) if (!Array.isArray(c[k]) || c[k].length > 200 || c[k].some(x => !x || typeof x !== 'object')) return `The "${k}" list is not valid.`;
  for (const k of OBJECTS) if (!c[k] || typeof c[k] !== 'object') return `The "${k}" settings are missing.`;
  if (!String(c.profile.name || '').trim()) return 'Your name can\'t be empty.';
  if (JSON.stringify(c).length > 400_000) return 'The content is too long.';
  if (typeof b.sha !== 'string') return 'The version is missing. Reload the editor.';
  if (!Array.isArray(b.files) || b.files.length > 12) return 'Too many files at once.';
  for (const f of b.files) {
    const m = /^uploads\/[a-z0-9][a-z0-9-]{0,80}\.(pdf|png|jpg|webp)$/.exec(f?.path || '');
    if (!m || typeof f.data !== 'string' || !/^[A-Za-z0-9+/]+=*$/.test(f.data)) return 'A file has a name or format that is not allowed.';
    if (!Buffer.from(f.data.slice(0, 16), 'base64').toString('hex').startsWith(MAGIC[m[1]])) return `${f.path} is not a real ${m[1].toUpperCase()} file.`;
  }
  return '';
}
