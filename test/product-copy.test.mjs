import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
const js=readFileSync(new URL('../public/landing.js',import.meta.url),'utf8');
test('hero explains two products and Business bundle immediately',()=>{
 assert.match(html,/Voice<\/strong> answers your customers/);
 assert.match(html,/Advisor<\/strong> helps you understand sales/);
 assert.match(html,/Business<\/strong> gives you both in one plan/);
});
test('product selector communicates audience and bundle',()=>{
 assert.match(html,/FOR CUSTOMERS<\/small><strong>AI Receptionist/);
 assert.match(html,/FOR THE OWNER<\/small><strong>AI Advisor/);
 assert.match(html,/ALL-IN-ONE PLAN<\/small><strong>Voice \+ Advisor/);
});
test('plans and product pages do not pretend Business is third AI',()=>{
 assert.match(html,/TWO AI PRODUCTS\. FOUR SUBSCRIPTION PLANS/);
 assert.match(html,/Business is not a third AI/);
 assert.match(html,/Planned later: insights combining/);
 assert.match(js,/BUSINESS = VOICE \+ ADVISOR/);
});
