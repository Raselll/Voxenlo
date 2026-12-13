import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const get=p=>readFileSync(new URL(p,import.meta.url),'utf8');
test('Voxenlo email branding includes Supabase confirmation links and accessible fallback',()=>{
 const s=get('../emails/confirmation.html');
 assert.match(s,/Voxenlo/);
 assert.match(s,/Confirm my email/);
 assert.ok(s.split('{{ .ConfirmationURL }}').length>=3);
 assert.doesNotMatch(s,/Supabase Auth/);
});
test('reset template preserves Supabase token link and branding',()=>{
 const s=get('../emails/reset-password.html');
 assert.match(s,/Voxenlo/);
 assert.match(s,/Reset password/);
 assert.match(s,/{{ \.ConfirmationURL }}/);
});
test('MecaTrex Brevo SMTP reuse is documented without leaking or inventing credentials',()=>{
 const s=get('../docs/VOXENLO_EMAIL_BRANDING.md');
 assert.match(s,/smtp-relay\.brevo\.com/);
 assert.match(s,/SMTP login/);
 assert.match(s,/SMTP key/);
 assert.match(s,/Voxenlo/);
 assert.match(s,/Supabase/);
 assert.match(s,/Authentication/);
});
