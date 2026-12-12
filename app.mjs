import { parseContent, normalizeTitle, documentHTML, fileName } from './model.mjs';
const get = id => document.getElementById(id);
const form = get('editor');
const value = key => form.elements.namedItem(key).value;
const preview = get('preview-host').attachShadow({mode:'open'});
const styles = document.createElement('link');
styles.rel = 'stylesheet'; styles.href = './preview.css';
const canvas = document.createElement('article');
preview.append(styles, canvas);
function render(n) {
  if (typeof n === 'string') return document.createTextNode(n);
  const el = document.createElement(n.tag);
  for (const child of n.children) el.append(render(child));
  return el;
}
function update() {
  const title = document.createElement('h1');
  title.textContent = normalizeTitle(value('title'));
  const fragment = document.createDocumentFragment();
  fragment.append(title);
  if (!value('source').trim()) {
    const empty = document.createElement('p');
    empty.textContent = 'Start typing to see your page here.';
    fragment.append(empty);
  } else {
    for (const n of parseContent(value('source'), value('format'))) fragment.append(render(n));
  }
  canvas.replaceChildren(fragment);
}
let timer;
form.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(update,100); get('status').textContent = ''; });
form.addEventListener('submit', event => {
  event.preventDefault();
  const url = URL.createObjectURL(new Blob([documentHTML(value('title'), value('source'), value('format'))], {type:'text/html;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url; link.download = fileName(value('title'));
  document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  get('status').textContent = 'Download requested. Open the HTML file in any browser to print.';
});
get('sample').addEventListener('click', () => {
  form.elements.namedItem('title').value = 'Community library setup';
  form.elements.namedItem('format').value = 'markdown';
  form.elements.namedItem('source').value = '# Before the doors open\n\n1. Put up the **return box** sign.\n2. Set out a *spare* pen at the desk.\n\n> Please keep the doorway clear.\n\n## Supplies\n\n- Name tags\n- Reusable labels';
  get('status').textContent = '';
  update();
});
update();
