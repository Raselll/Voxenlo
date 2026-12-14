import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
test('BandWhip-style Google Places suggestions are next to the address input and properly described',()=>{
 const html=read('../public/signup.html'),css=read('../public/auth.css'),js=read('../public/auth.js');
 assert.match(html,/aria-describedby="places-hint"/);
 assert.equal((html.match(/id="places-hint"/g)||[]).length,1);
 assert.ok(html.indexOf('id="places-hint"')<html.indexOf('name="city"'));
 assert.match(html,/role="combobox"/);
 assert.match(js,/api\/places\/autocomplete/);
 assert.match(js,/api\/places\/details/);
 assert.match(js,/signup\.elements\.country\.value/);
 assert.match(js,/Google Maps/);
 assert.match(css,/\.places-status\.google-loading/);
});
test('server uses country-aware search without exposing Google API key in HTML',()=>{
 const backend=read('../places.mjs'),server=read('../server.mjs');
 assert.match(backend,/includedRegionCodes/);
 assert.match(backend,/languageCode:'en'/);
 assert.match(backend,/country:comp\(c,'country'\)\?\.longText/);
 assert.match(server,/url\.searchParams\.get\('country'\)/);
 assert.doesNotMatch(read('../public/signup.html'),/GOOGLE_MAPS_API_KEY=/);
});
