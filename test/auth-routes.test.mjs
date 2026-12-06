import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
test('BandWhip-style auth routes are served and safely unconfigured',async()=>{
 const port=39876;
 const env={...process.env,PORT:String(port),HOST:'127.0.0.1',SITE_URL:'http://127.0.0.1:'+port};
 for(const k of ['SUPABASE_URL','NEXT_PUBLIC_SUPABASE_URL','SUPABASE_PUBLISHABLE_KEY','NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY','AUTH_SESSION_SECRET','ADMIN_PASSWORD'])delete env[k];
 const child=spawn(process.execPath,['server.mjs'],{cwd:new URL('..',import.meta.url),env,stdio:'pipe'});
 try{
  let ready=false;
  for(let i=0;i<50;i++){if(child.exitCode!==null)throw Error('Server exited prematurely');try{const r=await fetch('http://127.0.0.1:'+port+'/api/auth/config');if(r.ok){ready=true;break}}catch{}await new Promise(resolve=>setTimeout(resolve,70))}
  assert.equal(ready,true,'Server should start in local mode');
  const origin='http://127.0.0.1:'+port;
  for(const [route,needle] of [['/login','Log in to Voxenlo'],['/signup','Step 1 of 4'],['/forgot-password','Forgot your password'],['/reset-password','Choose a new password']]){
   const r=await fetch(origin+route);assert.equal(r.status,200);assert.match(await r.text(),new RegExp(needle));
  }
  const cfg=await (await fetch(origin+'/api/auth/config')).json();assert.equal(cfg.configured,false);
  const r=await fetch(origin+'/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json',Origin:origin},body:JSON.stringify({email:'somebody@example.com',password:'not-real'})});
  assert.equal(r.status,503,'Without Supabase credentials, live auth must not be impersonated');
 }finally{child.kill('SIGTERM')}
});
