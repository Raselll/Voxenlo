import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../public/index.html', import.meta.url),'utf8');
const css=readFileSync(new URL('../public/landing.css', import.meta.url),'utf8');
const js=readFileSync(new URL('../public/landing.js', import.meta.url),'utf8');
const server=readFileSync(new URL('../server.mjs', import.meta.url),'utf8');
test('distinct favicon preserves branded wordmark in header',()=>{
 assert.match(html,/brand-mark\.png/);
 assert.match(html,/class="brand"[^>]*>[\s\S]*?<img src="\/brand-mark\.png"/);
 assert.match(server,/brand-mark\.png/);
});
test('Advisor includes owner and assistant messages',()=>{
 assert.match(html,/step-chat-row owner/);
 assert.match(html,/step-chat-row ai/);
 assert.match(js,/advisor-chat-bubble owner/);
 assert.match(js,/advisor-chat-bubble ai/);
 assert.match(js,/iphone-chat-mode/);
});
test('Business is defined as bundle with planned cross-analysis',()=>{
 assert.match(html,/Voice \+ Advisor/);
 assert.match(html,/Planned later: insights combining/);
 assert.match(html,/Business is not a third AI/);
});
test('footer and popup fixes remain in stylesheet',()=>{
 assert.match(css,/\.hero-note-copy/);
 assert.match(css,/\.footer-ghost\{font-size:clamp\(48px/);
});
