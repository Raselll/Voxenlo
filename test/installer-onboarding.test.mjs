import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('public site explains technician on-site installation and limitations',()=>{
 const html=read('public/index.html'),css=read('public/landing.css');
 assert.match(html,/id="installation"/);
 assert.match(html,/We handle the setup/);
 assert.match(html,/No API keys to manage yourself/);
 assert.match(html,/travel costs are confirmed beforehand/);
 assert.match(html,/installation-stamp/);
 assert.match(css,/\.installation-layout/);
 assert.match(css,/@media\(max-width:600px\)/);
});
test('account pages explain technician setup without pretending visits are booked',()=>{
 const login=read('public/login.html'),signup=read('public/signup.html');
 assert.match(login,/Technical setup is handled by Voxenlo/);
 assert.match(signup,/Account creation alone does not book a visit/);
 assert.match(signup,/signup-step/);
});
test('POS displays clear technician warning, accessible popup, and collapsible sandbox instructions',()=>{
 const js=read('public/app.js'),css=read('public/style.css');
 assert.match(js,/role="alertdialog" aria-modal="true"/);
 assert.match(js,/posDialogPending=page==='square'/);
 assert.match(js,/if\(page==='square'\)posDialogPending=true/);
 assert.match(js,/data-close-installer/);
 assert.match(js,/event.key==='Escape'/);
 assert.match(js,/event.key==='Tab'/);
 assert.match(js,/<details class="square-tech-details">/);
 assert.match(js,/Tester Square/);
 assert.match(js,/Synchroniser les commandes/);
 assert.match(css,/\.vox-installer-overlay/);
 assert.match(css,/\.vox-install-callout/);
});
test('new installation explanations have dedicated two-way FR/EN translations',()=>{
 const lang=read('public/locale.js');
 assert.match(lang,/installerPublicEntries/);
 assert.match(lang,/installerWorkspaceEntries/);
 assert.match(lang,/Aucune configuration technique à faire vous-même/);
 assert.match(lang,/Voxenlo handles the connection/);
});
