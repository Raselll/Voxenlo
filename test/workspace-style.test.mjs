import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
test('workspace retains auth, navigation and data containers while matching Voxenlo branding', () => {
  const html=read('../public/workspace.html');
  const css=read('../public/style.css');
  for(const id of ['nav','business','status','view','error','account-email','logout-button']) assert.match(html,new RegExp('id="'+id+'"'));
  assert.match(html,/class="workspace-brand"[^>]*><img src="\/brand-mark.png"/);
  assert.match(css,/\.workspace-sidebar/);
  assert.match(css,/--vox-navy:#10171d/);
  assert.match(css,/--vox-orange:#ff5b13/);
  assert.match(css,/\.workspace-product--advisor/);
  assert.match(css,/@media\(max-width:600px\)/);
});
test('workspace explains Voice, Advisor, and true empty states without fictional metrics', () => {
  const js=read('../public/app.js');
  assert.match(js,/Voice s’occupe des demandes de vos clients/);
  assert.match(js,/Advisor vous aide à comprendre votre activité/);
  assert.match(js,/Aucune commande confirmée à analyser/);
  assert.match(js,/Données enregistrées/);
  assert.match(js,/navGroups/);
  assert.match(js,/s\.orders\.reduce/);
});
