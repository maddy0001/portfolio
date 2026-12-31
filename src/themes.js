// Every colour on the site comes from here. A theme needs seven colours; the rest is worked out.
// To add one, copy a line, change its id and colours, and it shows up in the site and the editor.
export const THEMES = {
  gargantua: { name: 'Gargantua', bg: '#0a0603', panel: '#140d07', fg: '#fff6ea', soft: '#dccbb7', mut: '#a8927b', acc: '#ffb347', acc2: '#ff6f61' },
  nebula: { name: 'Nebula', bg: '#080511', panel: '#110c1f', fg: '#f7f2ff', soft: '#cfc4e4', mut: '#9a8db8', acc: '#c79bff', acc2: '#4dd8ff' },
  miller: { name: 'Miller', bg: '#02090f', panel: '#07131c', fg: '#eefaff', soft: '#b9d2df', mut: '#7f9dae', acc: '#5cc8ff', acc2: '#3df0c0' },
  aurora: { name: 'Aurora', bg: '#030a07', panel: '#08140e', fg: '#effff5', soft: '#bcd8c8', mut: '#82a391', acc: '#6df5a0', acc2: '#d5f05a' },
  mars: { name: 'Mars', bg: '#0d0504', panel: '#180b08', fg: '#fff2ee', soft: '#e0c3ba', mut: '#b08c81', acc: '#ff7f63', acc2: '#ffcf56' },
  mono: { name: 'Mono', bg: '#000000', panel: '#080808', fg: '#ffffff', soft: '#cfcfcf', mut: '#949494', acc: '#ffffff', acc2: '#ffffff' },
};
export const DEFAULT_THEME = 'gargantua';
export const themeOf = c => Object.hasOwn(THEMES, c.site?.theme || '') ? c.site.theme : DEFAULT_THEME;
export const hasPicker = c => c.site?.themePicker !== false;
const vars = t => `--bg:${t.bg};--panel:${t.panel};--fg:${t.fg};--soft:${t.soft};--mut:${t.mut};--acc:${t.acc};--acc2:${t.acc2};--on:${t.bg};--veil:${t.bg}b8;--glow:${t.acc}1c;--glow2:${t.acc2}16;--line:${t.acc}24;--line2:${t.acc}4d`;
export const themeCSS = () => `:root{${vars(THEMES[DEFAULT_THEME])}}` + Object.entries(THEMES).map(([id, t]) => `[data-theme=${id}]{${vars(t)}}`).join('');
