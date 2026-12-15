import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = file => readFileSync(new URL(file, import.meta.url),'utf8');

test('signup final step separates password, legal consent, plan review and actions', () => {
  const css=read('../public/auth.css');
  const html=read('../public/signup.html');
  assert.match(html,/data-step="3"/);
  assert.match(html,/class="auth-check legal-agreement"/);
  assert.match(html,/id="signup-review"/);
  assert.match(css,/\.signup-step\[data-step="3"\]>label:not\(\.legal-agreement\)/);
  assert.match(css,/\.signup-step\[data-step="3"\] \.legal-agreement/);
  assert.match(css,/\.signup-step\[data-step="3"\] \.signup-review/);
  assert.match(css,/\.signup-card \.form-actions/);
});
test('signup spacing remains responsive and hidden steps and buttons remain hidden', () => {
  const css=read('../public/auth.css');
  assert.match(css,/@media\(max-width:620px\)/);
  assert.match(css,/\.auth-form \[hidden\],\.signup-step\[hidden\]/);
  assert.match(css,/\.form-actions \.auth-primary\[hidden\]/);
  assert.equal((css.match(/\{/g)||[]).length,(css.match(/\}/g)||[]).length);
});
