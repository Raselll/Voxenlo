import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
const js=readFileSync(new URL('../public/landing.js',import.meta.url),'utf8');
test('public site removes developer demo and local workspace',()=>{
 assert.doesNotMatch(html,/try the demo|developer preview|developer workspace|local workspace|open my workspace|product preview/i);
 assert.doesNotMatch(html,/href="\/app(?:\?|")/);assert.doesNotMatch(html,/<form id="profile"/);
});
test('product-selection CTA is navigable',()=>{
 assert.match(html,/id="start"/);assert.match(html,/class="start-options"/);
 for(const slug of ['voice','advisor','business'])assert.match(html,new RegExp('href="#'+slug+'" class="start-option(?: start-option--[a-z-]+)*"'));
});
test('metrics and integrations are not misrepresented as live',()=>{
 assert.match(html,/Figures are illustrative/);assert.match(html,/Live POS integrations and mobile notifications are not yet active/);
});
test('marketing interactions remain',()=>{assert.match(html,/id="hero-preview"/);assert.match(html,/id="iphone-notifications"/);assert.match(js,/function showHero/);assert.match(js,/function showAlert/);});
