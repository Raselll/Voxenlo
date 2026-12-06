import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
const css=readFileSync(new URL('../public/landing.css',import.meta.url),'utf8');
test('Business illustration explains Voice plus Advisor and business intelligence',()=>{
 assert.match(html,/business-preview-heading/);
 assert.match(html,/VOICE<\/small><strong>27 requests/);
 assert.match(html,/ADVISOR<\/small><strong>Sales \+18%/);
 assert.match(html,/BUSINESS INTELLIGENCE/);
});
test('Business Plus includes a monthly business intelligence review',()=>{
 assert.match(html,/Business Plus adds a 60-minute monthly business intelligence review/);
 assert.match(html,/personalized business intelligence/);
 assert.match(html,/60-minute remote business review every month/);
 assert.match(html,/MONTHLY BUSINESS INTELLIGENCE REVIEW/);
});
test('Advisor iPhone label is placed in normal document flow',()=>{
 assert.match(css,/\.advisor-floating-label\{position:relative/);
 assert.match(css,/\.advisor-showcase\{min-height:730px/);
 assert.match(css,/\.advisor-floating-label\{font-size:10px/);
});
