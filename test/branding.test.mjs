import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
const css=readFileSync(new URL('../public/landing.css',import.meta.url),'utf8');
const workspace=readFileSync(new URL('../public/workspace.html',import.meta.url),'utf8');
const server=readFileSync(new URL('../server.mjs',import.meta.url),'utf8');
const mark=readFileSync(new URL('../public/brand-mark.png',import.meta.url));
test('transparent orange V PNG is served as favicon',()=>{
 assert.equal(mark.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
 assert.match(html,/rel="icon" type="image\/png"[^>]*brand-mark\.png/);
 assert.match(server,/brand-mark\.png/);
});
test('dark navbar uses V mark plus white Voxenlo text',()=>{
 assert.match(html,/class="brand"[^>]*>\s*<img src="\/brand-mark\.png"[^>]*><span class="brand-wordmark">Voxenlo<\/span>/);
 assert.match(css,/\.nav-header\{background:rgba\(16,23,29/);
 assert.match(css,/\.brand \.brand-wordmark[^\n]*color:#fff/);
});
test('footer, workspace and dashboard use same mark',()=>{
 assert.match(html,/class="footer-brand"[^>]*><img src="\/brand-mark\.png"/);
 assert.match(html,/class="dash-mini-brand"[^>]*><img src="\/brand-mark\.png"/);
 assert.match(workspace,/class="workspace-brand"[^>]*><img src="\/brand-mark\.png"/);
});
