import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = p => readFileSync(new URL(p, import.meta.url),'utf8');
test('FR/EN switcher is loaded across public, legal, account and authenticated pages', () => {
  for(const file of ['index','login','signup','workspace','terms','privacy','forgot-password','reset-password','check-email']){
    const html=read('../public/'+file+'.html');
    assert.match(html, /href="\/locale.css"/, file);
    assert.match(html, /src="\/locale.js"/, file);
  }
  const server=read('../server.mjs');
  assert.match(server, /'\/locale.js':'locale.js'/);
  assert.match(server, /'\/locale.css':'locale.css'/);
});
test('locale is persisted, accessible and text is translated without changing business inputs', () => {
  const js=read('../public/locale.js');
  assert.match(js, /localStorage.setItem\(languageKey, value\)/);
  assert.match(js, /aria-pressed/);
  assert.match(js, /MutationObserver/);
  assert.match(js, /google-attribution/);
  assert.match(js, /languageKey/);
  assert.match(js, /element.value = optionOriginal.get\(element\)/);
  assert.match(js, /node.nodeType === 3/);
  assert.match(js, /Never miss a call/);
  assert.match(js, /Votre entreprise, en chiffres/);
});
