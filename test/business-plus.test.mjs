import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
const css=readFileSync(new URL('../public/landing.css',import.meta.url),'utf8');
test('there are exactly four plan cards with Business Plus managed growth',()=>{
 assert.equal((html.match(/class="plan-card/g)||[]).length,4);
 assert.match(html,/TWO AI PRODUCTS\. FOUR SUBSCRIPTION PLANS/);
 assert.match(html,/id="business-plus"/);
 assert.match(html,/Managed Growth/);
});
test('price is $200 CAD per month with one remote 60-minute review',()=>{
 assert.match(html,/Business Plus[\s\S]*?\$200[\s\S]*?CAD \/ month/);
 assert.match(html,/60-minute remote business review every month/);
 assert.match(html,/60 minutes · 1 session \/ month/);
 assert.match(html,/On-site visits quoted separately/);
});
test('review requires explicit data authorization and avoids pretending bookings are active',()=>{
 assert.match(html,/data you explicitly authorize us to use/);
 assert.match(html,/Review scheduling and subscriptions are not yet active/);
 assert.match(html,/id="monthly-review"/);
 assert.match(css,/\.monthly-review/);
});
