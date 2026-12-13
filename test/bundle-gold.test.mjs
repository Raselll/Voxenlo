import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const home=read('../public/index.html');
const css=read('../public/landing.css');
const signup=read('../public/signup.html');
const authCss=read('../public/auth.css');
const authJs=read('../public/auth.js');
test('only the bundled product selector and preview get the gold identity',()=>{
 assert.match(home,/class="selector-item selector-item--bundle"/);
 assert.equal((home.match(/selector-item--bundle/g)||[]).length,1);
 assert.match(home,/class="step-card step-card--bundle reveal"/);
 assert.match(css,/\.step-card--bundle \.business-preview-result/);
 assert.match(css,/\.hero-selector \.selector-item--bundle/);
 assert.match(css, /--bundle-gold-deep:#805b09/);
});
test('Business and Business Plus are visually identified as combined offers across the website',()=>{
 assert.match(home,/class="business business--bundle section"/);
 assert.match(home,/class="monthly-review monthly-review--bundle section"/);
 assert.match(home,/class="plan-card plan-featured plan-card--bundle reveal"/);
 assert.match(home,/class="plan-card plan-managed plan-card--bundle reveal"/);
 assert.match(home,/class="start-option start-option--bundle"/);
 assert.match(home,/class="start-option start-option--bundle start-option--managed"/);
 assert.equal((home.match(/class="plan-card plan-/g)||[]).length,2);
 assert.match(css,/\.plan-grid \.plan-card--bundle/);
 assert.match(css,/\.monthly-review--bundle \.review-agenda/);
 assert.match(css,/\.footer-links \.footer-bundle-link/);
});
test('signup and plan recap use the same bundle gold identity',()=>{
 assert.equal((signup.match(/focus-choice--bundle/g)||[]).length,2);
 assert.match(authJs,/review\.dataset\.plan=String\(f\.get\('focus'\)/);
 assert.match(authCss,/\.focus-options \.focus-choice--bundle/);
 assert.match(authCss,/\.signup-review\[data-plan="business-plus"\]/);
});
test('solo Voice and Advisor keep orange CTA branding',()=>{
 assert.match(css,/\.plan-auth-link\{[^}]*background:#ff5a14/);
 assert.doesNotMatch(home,/selector-item--bundle[^"]*"[^>]*href="#voice"/);
 assert.doesNotMatch(home,/selector-item--bundle[^"]*"[^>]*href="#advisor"/);
});
