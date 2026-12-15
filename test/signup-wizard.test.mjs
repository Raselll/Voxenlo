import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=(p)=>readFileSync(new URL(p,import.meta.url),'utf8');
const html=read('../public/signup.html'),css=read('../public/auth.css'),js=read('../public/auth.js');
test('only the final signup step shows the Create account action',()=>{
 assert.match(html,/id="signup-submit"[^>]*hidden disabled/);
 assert.match(html,/id="signup-next"[^>]*>Continue/);
 assert.match(css,/\.auth-form \[hidden\][^{]*\{display:none!important\}/);
 assert.match(css,/\.form-actions \.auth-primary\[hidden\]/);
 assert.match(js,/submit\.hidden=!last;submit\.disabled=!last/);
 assert.match(js,/if\(step!==steps\.length-1\)/);
});
test('signup preserves the intended 4-step order',()=>{
 const names=['What would you like Voxenlo to do?','Who are we speaking with?','Tell us about your business.','Secure your account.'];
 const positions=names.map(name=>html.indexOf(name));
 assert.ok(positions.every(n=>n>0));
 assert.ok(positions.every((v,i)=>i===0||positions[i-1]<v));
 assert.match(html,/name="phone"[^>]*required/);
});
test('Google address suggestion dropdown and keyboard controls are present',()=>{
 assert.match(html,/role="combobox"/);
 assert.match(html,/aria-expanded="false"/);
 assert.match(js,/api\/places\/autocomplete/);
 assert.match(js,/api\/places\/details/);
 assert.match(js,/Google Maps/);
 assert.match(js,/ArrowDown/);
 assert.match(js,/address-confirmed/);
 assert.match(css,/#business-address\.address-confirmed/);
 assert.match(css,/\.address-suggestions button:hover/);
});
test('provider status is honest when Google or Supabase configuration is missing',()=>{
 assert.match(js,/googlePlacesReady=!!data\.placesConfigured/);
 assert.match(js,/if\(!googlePlacesReady\)\{setHint\(''\);return\}/);
 assert.match(html,/id="places-hint"[^>]*hidden/);
 assert.match(js,/Account registration is not available yet/);
});

test('final signup review communicates the selected solution rather than duplicating personal details',()=>{
 assert.match(html,/aria-label="Selected Voxenlo solution"/);
 assert.match(js,/function renderSignupReview\(\)/);
 assert.match(js,/review\.replaceChildren\(head,product,business,foot\)/);
 assert.match(js,/Change plan/);
 assert.match(js,/Your account is free to create/);
 assert.match(js,/No charge today/);
 assert.doesNotMatch(js,/for\(const t of \[\(f\.get\('first_name'\)/);
 assert.match(css,/\.review-product/);
 assert.match(css,/\.review-company/);
});