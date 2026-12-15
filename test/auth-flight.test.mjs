import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
test('brand flight is available on the homepage, login and signup routes', () => {
  for (const page of ['index.html','login.html','signup.html']) {
    const html=read('../public/'+page);
    assert.match(html, /href="\/auth-flight\.css"/);
    assert.match(html, /src="\/auth-flight\.js"/);
  }
  const server=read('../server.mjs');
  assert.match(server, /'\/auth-flight\.js':'auth-flight\.js'/);
  assert.match(server, /'\/auth-flight\.css':'auth-flight\.css'/);
});
test('animation targets only login or signup, respects modified clicks and reduced motion', () => {
  const js=read('../public/auth-flight.js');
  const css=read('../public/auth-flight.css');
  assert.match(js, /'\/login': 'Log in', '\/signup': 'Sign up'/);
  assert.match(js, /event\.metaKey/);
  assert.match(js, /target\.origin !== location\.origin/);
  assert.match(js, /prefersReduced\(\)/);
  assert.match(js, /location\.assign\(target\.href\)/);
  assert.match(js, /\/brand-mark\.png/);
  assert.match(css, /@media\(prefers-reduced-motion:reduce\)/);
  assert.match(css, /@keyframes vx-flight-logo/);
});
