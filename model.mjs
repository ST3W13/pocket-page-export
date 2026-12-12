export const MAX_SOURCE = 120000;
const PARTS = /(`[^`\n]+`|\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g;
const element = (tag, children) => ({tag, children});
export function inline(text) {
  const parts = [];
  let end = 0;
  for (const match of text.matchAll(PARTS)) {
    if (match.index > end) parts.push(text.slice(end, match.index));
    const part = match[0];
    const tag = part.startsWith('`') ? 'code' : part.startsWith('**') ? 'strong' : 'em';
    const width = tag === 'strong' ? 2 : 1;
    parts.push(element(tag, [part.slice(width,-width)]));
    end = match.index + part.length;
  }
  if (end < text.length) parts.push(text.slice(end));
  return parts;
}
export function parseContent(input, format = 'markdown') {
  const clean = String(input).slice(0, MAX_SOURCE).replace(/\r\n?/g, '\n');
  if (format !== 'markdown') return clean ? [element('pre',[clean])] : [];
  const blocks = [];
  let kind = '', lines = [];
  const flush = () => {
    if (!kind) return;
    if (kind === 'pre') blocks.push(element('pre', [lines.join('\n')]));
    else if (kind === 'ol' || kind === 'ul') blocks.push(element(kind, lines.map(line => element('li', inline(line)))));
    else blocks.push(element(kind, inline(lines.join(' '))));
    kind = ''; lines = [];
  };
  for (const line of clean.split('\n')) {
    if (line.trim().startsWith('```')) { if (kind === 'pre') flush(); else { flush(); kind = 'pre'; } continue; }
    if (kind === 'pre') { lines.push(line); continue; }
    if (!line.trim()) { flush(); continue; }
    const heading = /^(#{1,6})\s+(.+)$/.exec(line);
    if (heading) { flush(); blocks.push(element('h' + Math.min(6, heading[1].length + 1), inline(heading[2]))); continue; }
    const marker = /^(?:([-+*])\s+|(\d{1,8})[.)]\s+|(>)\s*)(.*)$/.exec(line);
    const next = marker ? (marker[1] ? 'ul' : marker[2] ? 'ol' : 'blockquote') : 'p';
    if (next !== kind) flush();
    kind = next;
    lines.push(marker ? marker[4] : line.trim());
  }
  flush();
  return blocks;
}
export function normalizeTitle(title) { return String(title).trim().slice(0,120) || 'Untitled page'; }
const escape = text => String(text).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
const serialize = n => typeof n === 'string' ? escape(n) : '<'+n.tag+'>'+n.children.map(serialize).join('')+'</'+n.tag+'>';
const CSS = 'html{color:#15281f;font:17px/1.65 system-ui,sans-serif;overflow-wrap:anywhere}body{max-width:70ch;margin:3rem auto;padding:0 1.2rem}h1,h2,h3,h4,h5,h6{line-height:1.22}pre{white-space:pre-wrap}pre,code{font:0.92em/1.6 ui-monospace,monospace;background:#eff3ef}pre{padding:1em}blockquote{margin-inline:0;padding-inline-start:1em;border-inline-start:3px solid #788c80}@page{margin:17mm}@media print{body{max-width:none;margin:0;padding:0}h1,h2,h3,h4,h5,h6{break-after:avoid}}';
export function documentHTML(title, source, format) {
  const cleanTitle = escape(normalizeTitle(title));
  return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+cleanTitle+'</title><style>'+CSS+'</style></head><body><main><h1>'+cleanTitle+'</h1>'+parseContent(source,format).map(serialize).join('\n')+'</main></body></html>\n';
}
export function fileName(title) {
  const base = normalizeTitle(title).normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,70).replace(/-+$/g,'');
  return (!base || /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(base) ? 'pocket-page' : base) + '.html';
}
