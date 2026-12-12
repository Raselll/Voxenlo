import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('committed .env.example never contains working credentials or secrets',()=>{
 const template=readFileSync(new URL('../.env.example',import.meta.url),'utf8');
 for(const name of ['SUPABASE_URL','SUPABASE_PUBLISHABLE_KEY','AUTH_SESSION_SECRET','GOOGLE_MAPS_API_KEY','OPENAI_API_KEY','SQUARE_ACCESS_TOKEN','ADMIN_PASSWORD']){
  const line=template.split(/\r?\n/).find(l=>l.startsWith(name+'='));
  assert.ok(line, 'Missing expected template setting '+name);
  assert.equal(line.slice(name.length+1).trim(),'',
   'Security: '+name+' must be blank in .env.example. Put the real value in untracked .env and rotate any exposed secret.');
 }
});
