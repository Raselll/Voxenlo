import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalizeNorthAmericanPhone} from '../phone.mjs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
test('phone numbers normalize to XXX-XXX-XXXX',()=>{
 assert.equal(normalizeNorthAmericanPhone('5145551234'),'514-555-1234');
 assert.equal(normalizeNorthAmericanPhone('514-555-1234'),'514-555-1234');
 assert.equal(normalizeNorthAmericanPhone('+1 (514) 555-1234'),'514-555-1234');
 assert.equal(normalizeNorthAmericanPhone('(514) 555.1234'),'514-555-1234');
 for(const invalid of ['51455555','5145551234555','not a phone',null,undefined,'+44 203 555 7777'])assert.equal(normalizeNorthAmericanPhone(invalid),null);
});
test('signup phone, Terms and Privacy UI are mandatory and accessible',()=>{
 const html=read('../public/signup.html'),js=read('../public/auth.js'),css=read('../public/auth.css');
 assert.match(html,/id="signup-phone"[^>]+pattern="\[0-9\]\{3\}-\[0-9\]\{3\}-\[0-9\]\{4\}"/);
 assert.match(html,/placeholder="e\.g\. 514-555-1234"/);
 assert.doesNotMatch(html,/Canadian \/ U\.S\. phone number: 3 digits/);
 assert.match(css,/#signup-phone::placeholder\{font-style:italic/);
 assert.match(html,/href="\/terms"/);
 assert.match(html,/href="\/privacy"/);
 assert.match(html,/name="consent" required/);
 assert.match(html,/name="terms_version" value="2026-12-12"/);
 assert.match(js,/formatNorthAmericanPhone/);
 assert.match(css,/\.legal-agreement a/);
});
test('backend validates both Terms acceptance and phone independently',()=>{
 const server=read('../server.mjs');
 assert.match(server,/normalizeNorthAmericanPhone\(b\.phone\)/);
 assert.match(server,/b\.terms_version!=='2026-12-12'/);
 assert.match(server,/b\.consent!=='on'/);
 assert.match(server,/terms_accepted_at:new Date\(\)\.toISOString\(\)/);
 assert.match(server,/privacy_notice_version:'2026-12-12'/);
});
test('legal documents are linked and do not pretend to be final commercial terms',()=>{
 const server=read('../server.mjs');
 assert.match(server,/'\/terms':'terms\.html'/);
 assert.match(server,/'\/privacy':'privacy\.html'/);
 const terms=read('../public/terms.html'),privacy=read('../public/privacy.html');
 assert.match(terms,/Terms of Service/);
 assert.match(privacy,/Privacy Policy/);
 assert.match(terms,/pre-launch draft/i);
 assert.match(privacy,/pre-launch draft/i);
 assert.match(terms,/registration does not/i);
 assert.match(privacy,/Supabase/);
});
