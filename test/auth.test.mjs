import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {validPassword,safeNext,openSession} from '../auth.mjs';
test('password policy matches BandWhip strength',()=>{
 assert.equal(validPassword('Strongpass!9'),true);
 assert.equal(validPassword('weakpass'),false);
 assert.equal(validPassword('NoSpecial123'),false);
 assert.equal(validPassword('short!A'),false);
});
test('return URL never points outside the protected workspace',()=>{
 assert.equal(safeNext('/app?module=advisor'),'/app?module=advisor');
 for(const destination of ['https://evil.example','//evil.example','/admin','/\\evil','/app//evil','/app\nX'])assert.equal(safeNext(destination),'/app');
});
test('encrypted session cookie round-trips and detects tampering',()=>{
 const script="import {sealSession,openSession} from './auth.mjs';const b=sealSession({access_token:'secret-token',refresh_token:'refresh-token',expires_at:1000});if(openSession(b).access_token!=='secret-token')process.exit(1);if(openSession(b.slice(0,-3)+'abc')!==null)process.exit(2);";
 execFileSync(process.execPath,['--input-type=module','-e',script],{cwd:new URL('..',import.meta.url),env:{...process.env,SUPABASE_URL:'https://test-project.supabase.co',SUPABASE_PUBLISHABLE_KEY:'sb_publishable_test',AUTH_SESSION_SECRET:'a'.repeat(64)}});
});
test('auth pages, Google Places routes and per-user isolation exist',()=>{
 const file=p=>readFileSync(new URL(p,import.meta.url),'utf8');
 const server=file('../server.mjs');
 assert.match(server,/privateState\(owner\)/);
 assert.match(server,/currentUser\(req,res\)/);
 assert.match(server,/api\/auth\/signup/);
 assert.match(server,/api\/places\/autocomplete/);
 assert.match(server,/squareSandboxAllowed\(owner\)/);
 assert.match(server,/SQUARE_TEST_OWNER_EMAIL/);
 assert.match(server,/process\.env\.SQUARE_ENV==='production'/);
 assert.match(server,/case '\/api\/square-test'/);
 assert.match(file('../public/login.html'),/Log in to Voxenlo/);
 assert.match(file('../public/signup.html'),/Step 1 of 4/);
 assert.match(file('../public/auth.js'),/sessionToken/);
 assert.match(file('../public/auth.css'),/focus-choice/);
});
