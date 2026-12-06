import {createHash,createCipheriv,createDecipheriv,randomBytes} from 'node:crypto';
const base=(process.env.SUPABASE_URL||process.env.NEXT_PUBLIC_SUPABASE_URL||'').trim().replace(/\/$/,'');
const key=(process.env.SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||'').trim();
const secret=(process.env.AUTH_SESSION_SECRET||'').trim();
export const authConfigured=!!(base&&key&&secret.length>=32);
if((base||key||secret)&&!authConfigured)throw Error('Set SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY and AUTH_SESSION_SECRET (32+ characters) in .env.');
if(base&&!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(base))throw Error('SUPABASE_URL must be a valid HTTPS Supabase project URL.');
const cookieName='vx_session',aesKey=authConfigured?createHash('sha256').update(secret).digest():null;
const secure=()=>{try{return new URL(process.env.SITE_URL||'http://127.0.0.1:3000').protocol==='https:'}catch{return false}};
export function validPassword(s){return typeof s==='string'&&s.length>=8&&s.length<=128&&/[A-Z]/.test(s)&&/[^A-Za-z0-9\s]/.test(s)}
export function safeNext(v){return typeof v==='string'&&(v==='/app'||(v.startsWith('/app?')&&!v.includes('\\')&&!v.includes('//')&&!/[\r\n]/.test(v)))?v:'/app'}
export function sealSession(o){if(!aesKey)throw Error('Supabase auth is not configured');const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',aesKey,iv);const ct=Buffer.concat([cipher.update(JSON.stringify(o),'utf8'),cipher.final()]);return Buffer.concat([iv,cipher.getAuthTag(),ct]).toString('base64url')}
export function openSession(v){try{if(!aesKey||typeof v!=='string'||v.length>12000)return null;const b=Buffer.from(v,'base64url');if(b.length<32)return null;const dec=createDecipheriv('aes-256-gcm',aesKey,b.subarray(0,12));dec.setAuthTag(b.subarray(12,28));const o=JSON.parse(Buffer.concat([dec.update(b.subarray(28)),dec.final()]).toString());return typeof o?.access_token==='string'&&typeof o?.refresh_token==='string'?o:null}catch{return null}}
function cookie(req){const p=String(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(cookieName+'='));return p?p.slice(cookieName.length+1):''}
export function clearAuthCookie(res){res.setHeader('Set-Cookie',cookieName+'=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0'+(secure()?'; Secure':''))}
export function setAuthCookie(res,t){if(!t?.access_token||!t?.refresh_token)throw Error('Missing session tokens');const expires_at=Number(t.expires_at)||Math.floor(Date.now()/1000)+Number(t.expires_in||3600);res.setHeader('Set-Cookie',cookieName+'='+sealSession({access_token:t.access_token,refresh_token:t.refresh_token,expires_at})+'; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800'+(secure()?'; Secure':''))}
export async function supabaseAuth(path,method='GET',payload=null,token=''){
 if(!authConfigured)throw Error('Voxenlo auth not configured. Read docs/AUTH_SETUP.md.');
 const r=await fetch(base+'/auth/v1/'+path,{method,headers:{apikey:key,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:payload===null?undefined:JSON.stringify(payload),signal:AbortSignal.timeout(15000)});
 const data=await r.json().catch(()=>({}));
 if(!r.ok){const err=new Error(String(data.msg||data.error_description||data.message||data.error||'Authentication failed').slice(0,240));err.status=r.status;throw err}
 return data
}
export async function currentUser(req,res){
 if(!authConfigured)return null;let t=openSession(cookie(req));if(!t)return null;
 try{
  if(!Number.isFinite(t.expires_at)||t.expires_at*1000<Date.now()+60000){t=await supabaseAuth('token?grant_type=refresh_token','POST',{refresh_token:t.refresh_token});setAuthCookie(res,t)}
  const user=await supabaseAuth('user','GET',null,t.access_token);
  if(!/^[a-f\d-]{36}$/i.test(String(user.id||'')))return null;
  return {user,accessToken:t.access_token};
 }catch{clearAuthCookie(res);return null}
}
export function sessionToken(req){return openSession(cookie(req))?.access_token||''}
