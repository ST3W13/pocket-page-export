import test from 'node:test';
import assert from 'node:assert/strict';
import { parseContent, documentHTML, fileName, MAX_SOURCE } from '../model.mjs';
test('uses fixed allowlisted tags for supported Markdown', () => {
  const doc = documentHTML('Example','# Heading\n\n1. **Bold**\n2. *Soft*\n\n> Note','markdown');
  assert.match(doc, /<h2>Heading<\/h2>/);
  assert.match(doc, /<ol><li><strong>Bold<\/strong><\/li><li><em>Soft<\/em><\/li><\/ol>/);
  assert.match(doc, /<blockquote>Note<\/blockquote>/);
});
test('input does not become HTML, external links, or scripts', () => {
  const doc = documentHTML('</title><script>1</script>','![](https://example.test/a) <img src=x onerror=alert(1)> &','markdown');
  assert.doesNotMatch(doc, /<script|<img|<a[ >]/);
  assert.match(doc, /&lt;img src=x onerror=alert\(1\)&gt; &amp;/);
  assert.match(doc, /default-src 'none'/);
});
test('plain text preserves newlines and obeys the input limit', () => {
  assert.deepEqual(parseContent('*Hi*\r\nx','text'),[{tag:'pre',children:['*Hi*\nx']}]);
  assert.equal(parseContent('x'.repeat(MAX_SOURCE+5),'text')[0].children[0].length,MAX_SOURCE);
});
test('filenames are portable', () => {
  assert.equal(fileName('A / résumé'), 'a-resume.html');
  assert.equal(fileName('LPT1'),'pocket-page.html');
});
