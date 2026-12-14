(()=>{
'use strict';
const $=selector=>document.querySelector(selector);
const $$=selector=>Array.from(document.querySelectorAll(selector));
const notice=$('#auth-notice');
function inform(message,success=false){if(!notice)return;notice.textContent=message;notice.classList.toggle('success',!!success);notice.hidden=false;notice.scrollIntoView({block:'nearest',behavior:'smooth'})}
function busy(button,value){if(!button)return;button.disabled=!!value;if(value){button.dataset.originalText=button.textContent;button.textContent='Please wait…'}else{button.textContent=button.dataset.originalText||button.textContent}}
async function api(path,payload){const r=await fetch('/api/auth/'+path,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify(payload)});const result=await r.json().catch(()=>({}));if(!r.ok)throw Error(result.error||'Something went wrong. Please try again.');return result}
let googlePlacesReady=false;
async function config(){
 try{
  const r=await fetch('/api/auth/config');const data=await r.json();
  googlePlacesReady=!!data.placesConfigured;
  const hint=$('#places-hint');
  if(hint){
   hint.classList.toggle('google-active',googlePlacesReady);
   hint.textContent=googlePlacesReady?'Start typing to see suggested addresses from Google Maps. You can still enter an address manually.':'Google address suggestions are not activated yet. You can enter your address manually.';
  }
  if(!data.configured)inform('Account registration is not available yet. Save Supabase settings in a private .env file (not .env.example) in the folder where you run npm start, then restart the server.');
  return data;
 }catch{return {configured:false,placesConfigured:false}}
}
if($('#confirmation-email')){const email=new URLSearchParams(location.search).get('email');if(email&&email.length<254)$('#confirmation-email').textContent=email}
const login=$('#login-form');
if(login)login.addEventListener('submit',async e=>{e.preventDefault();const btn=login.querySelector('button[type=submit]');busy(btn,true);try{const b=Object.fromEntries(new FormData(login));const result=await api('login',b);location.assign(result.redirect||'/app')}catch(error){inform(error.message)}finally{busy(btn,false)}});
const forgot=$('#forgot-form');
if(forgot)forgot.addEventListener('submit',async e=>{e.preventDefault();const btn=forgot.querySelector('button[type=submit]');busy(btn,true);try{await api('forgot',{email:forgot.elements.email.value});inform('If this email has an account, a password reset link has been sent.',true)}catch(error){inform(error.message)}finally{busy(btn,false)}});
const reset=$('#reset-form');
if(reset){const fragment=new URLSearchParams(location.hash.slice(1));const accessToken=fragment.get('access_token')||'';const error=fragment.get('error_description');history.replaceState(null,'',location.pathname);if(error)inform(error);else if(!accessToken)inform('Please open the secure reset link from your email.');reset.addEventListener('submit',async e=>{e.preventDefault();if(!accessToken){inform('Missing recovery token. Request a new password reset link.');return}const b=Object.fromEntries(new FormData(reset));if(b.password!==b.confirm_password){inform('Passwords do not match.');return}if(!validPassword(b.password)){inform('Password needs 8+ characters, a capital letter and a special character.');return}const btn=reset.querySelector('button[type=submit]');busy(btn,true);try{await api('reset',{token:accessToken,password:b.password});inform('Password updated. Redirecting to login…',true);setTimeout(()=>location.assign('/login'),1200)}catch(err){inform(err.message)}finally{busy(btn,false)}})}
function validPassword(v){return typeof v==='string'&&v.length>=8&&v.length<=128&&/[A-Z]/.test(v)&&/[^A-Za-z0-9\s]/.test(v)}
function formatNorthAmericanPhone(v){
 let digits=String(v||'').replace(/\D/g,'');
 if(digits.length===11&&digits[0]==='1')digits=digits.slice(1);
 digits=digits.slice(0,10);
 if(digits.length<=3)return digits;
 if(digits.length<=6)return digits.slice(0,3)+'-'+digits.slice(3);
 return digits.slice(0,3)+'-'+digits.slice(3,6)+'-'+digits.slice(6);
}
const signup=$('#signup-form');
if(signup){
 const phoneInput=signup.elements.phone;
 if(phoneInput){
  phoneInput.addEventListener('input',()=>{phoneInput.value=formatNorthAmericanPhone(phoneInput.value);phoneInput.setCustomValidity('')});
  phoneInput.addEventListener('blur',()=>{phoneInput.value=formatNorthAmericanPhone(phoneInput.value)});
 }
 const steps=$$('.signup-step'),bars=$$('.progress-bars i'),back=$('#signup-back'),next=$('#signup-next'),submit=$('#signup-submit'),label=$('#signup-step-label');let step=0;
 const allowed=new Set(['voice','advisor','business','business-plus']);const selection=new URLSearchParams(location.search).get('plan');
 if(allowed.has(selection)){const r=signup.querySelector('input[name="focus"][value="'+selection+'"]');if(r)r.checked=true}
 function show(n){
  step=n;
  const last=n===steps.length-1;
  steps.forEach((s,i)=>{s.hidden=i!==n});
  bars.forEach((b,i)=>b.classList.toggle('current',i<=n));
  label.textContent='Step '+(n+1)+' of '+steps.length;
  back.hidden=n===0;
  next.hidden=last;next.disabled=last;
  submit.hidden=!last;submit.disabled=!last;
  if(notice&&!notice.textContent.startsWith('Account registration is not available'))notice.hidden=true;
  document.querySelector('.auth-card').scrollIntoView({block:'start',behavior:'smooth'});
 }
 function validateStep(){for(const field of steps[step].querySelectorAll('input, select')){if(field.disabled||field.type==='hidden')continue;if(!field.checkValidity()){field.reportValidity();return false}}return true}
 const planCopy={
  voice:['Voice','Answer calls and help your customers, even when you are busy.'],
  advisor:['Advisor','Understand your business data and receive useful owner insights.'],
  business:['Business','Voice + Advisor, together in one workspace.'],
  'business-plus':['Business Plus','Voice + Advisor, with a monthly 60-minute human business review.']
 };
 function reviewNode(tag,cls,value){const node=document.createElement(tag);node.className=cls;if(value!==undefined)node.textContent=String(value);return node}
 function renderSignupReview(){
  const review=$('#signup-review'),f=new FormData(signup),chosen=planCopy[f.get('focus')]||planCopy.business;
  review.dataset.plan=String(f.get('focus')||'business');
  const head=reviewNode('div','review-head');
  head.append(reviewNode('span','review-label','YOUR VOXENLO PLAN'),reviewNode('span','review-badge','No charge today'));
  const product=reviewNode('div','review-product');
  const symbol=reviewNode('span','review-symbol','V');symbol.setAttribute('aria-hidden','true');
  const details=reviewNode('div','review-product-text');
  details.append(reviewNode('strong','review-title',chosen[0]),reviewNode('p','review-description',chosen[1]));
  product.append(symbol,details);
  const business=reviewNode('div','review-company');
  business.append(reviewNode('span','review-company-label','WORKSPACE FOR'),reviewNode('strong','review-company-name',f.get('business_name')||'Your business'));
  const foot=reviewNode('div','review-actions');
  const note=reviewNode('p','review-fineprint','Your account is free to create. A subscription is not activated by signing up.');
  const edit=reviewNode('button','review-change','Change plan');edit.type='button';edit.addEventListener('click',()=>show(0));
  foot.append(note,edit);
  review.replaceChildren(head,product,business,foot);
 }
 next.addEventListener('click',()=>{if(!validateStep())return;show(Math.min(step+1,steps.length-1));if(step===steps.length-1)renderSignupReview()});
 back.addEventListener('click',()=>show(Math.max(0,step-1)));
 signup.addEventListener('submit',async e=>{e.preventDefault();if(step!==steps.length-1){inform('Please complete the account setup steps before creating your account.');return}if(!validateStep())return;const form=Object.fromEntries(new FormData(signup));
form.phone=formatNorthAmericanPhone(form.phone);
if(!/^\d{3}-\d{3}-\d{4}$/.test(form.phone)){inform('Enter a 10-digit phone number, for example 514-555-1234.');phoneInput?.focus();return}
if(form.consent!=='on'||form.terms_version!=='2026-12-12'){inform('Please read and accept the Terms of Service and acknowledge the Privacy Policy.');return}
if(form.password!==form.confirm_password){inform('Passwords do not match.');return}if(!validPassword(form.password)){inform('Password needs 8+ characters, a capital letter and a special character.');return}if(form.consent!=='on'){inform('Please read and accept the Terms of Service and acknowledge the Privacy Policy.');return}busy(submit,true);try{const data=await api('signup',form);if(data.requiresEmailConfirmation){location.assign('/check-email?email='+encodeURIComponent(form.email))}else location.assign('/app')}catch(err){inform(err.message)}finally{busy(submit,false)}});
 // Google Places API (New) is called through Voxenlo's server: no API key in browser code.
 const address=$('#business-address'),suggestions=$('#address-suggestions'),hint=$('#places-hint');
 let timer,sequence=0,selectionInProgress=false;
 let sessionToken=(globalThis.crypto&&crypto.randomUUID)?crypto.randomUUID():'voxenlo-address';
 function setOpen(open){suggestions.hidden=!open;address.setAttribute('aria-expanded',String(open))}
 function clearSuggestions(){suggestions.replaceChildren();setOpen(false)}
 const setHint=(message,kind='')=>{hint.textContent=message;hint.classList.toggle('google-error',kind==='error');hint.classList.toggle('google-active',kind==='success');hint.classList.toggle('google-loading',kind==='loading')};
 async function chooseAddress(item){
  sequence++;clearTimeout(timer);selectionInProgress=true;setOpen(false);
  address.value=item.mainText||item.text||'';
  setHint('Looking up address details…');
  try{
   const response=await fetch('/api/places/details?placeId='+encodeURIComponent(item.placeId)+'&sessionToken='+encodeURIComponent(sessionToken));
   if(!response.ok){const failure=await response.json().catch(()=>({}));throw Error(failure.error||'Address details temporarily unavailable.');}
   const p=await response.json();
   address.value=p.address||p.formattedAddress||item.mainText;
   signup.elements.city.value=p.city||'';
   signup.elements.region.value=p.region||'';
   signup.elements.postal_code.value=p.postalCode||'';
   signup.elements.country.value=p.country||'';
   signup.elements.place_id.value=p.placeId||'';
   address.classList.add('address-confirmed');
   setHint('✓ Address selected from Google Maps. City, province and postal code filled automatically.','success');
  }catch{
   address.value=item.mainText||item.text||'';
   setHint('Could not verify the address. Enter the city, province and postal code manually.','error');
  }finally{
   selectionInProgress=false;
   sessionToken=(globalThis.crypto&&crypto.randomUUID)?crypto.randomUUID():'voxenlo-address';
  }
 }
 function renderSuggestions(items){
  clearSuggestions();
  for(const item of items){
   if(!item?.placeId)continue;
   const b=document.createElement('button');b.type='button';b.setAttribute('role','option');b.setAttribute('aria-selected','false');
   const info=document.createElement('span'),main=document.createElement('strong'),secondary=document.createElement('small');
   main.textContent=item.mainText||item.text||'';
   secondary.textContent=item.secondaryText||'';
   info.append(main,secondary);b.append(info);
   b.addEventListener('click',()=>chooseAddress(item));
   suggestions.appendChild(b);
  }
  if(items.length){
   const credit=document.createElement('div');credit.className='google-attribution';credit.textContent='Powered by Google Maps';credit.setAttribute('translate','no');suggestions.appendChild(credit);
   setOpen(true);
  }
 }
 address?.addEventListener('input',()=>{
  if(selectionInProgress)return;
  const query=address.value.trim();sequence++;clearTimeout(timer);clearSuggestions();
  address.classList.remove('address-confirmed');if(signup.elements.place_id.value){for(const n of ['city','region','postal_code'])signup.elements[n].value='';}signup.elements.place_id.value='';
  if(!googlePlacesReady){if(query.length>=3)setHint('Google suggestions are not enabled yet; enter your address manually.');return}
  if(query.length<3){setHint('Type your street number and street name to search Google Maps.');return}
  setHint('Searching Google Maps…','loading');
  const requestId=sequence;
  timer=setTimeout(async()=>{
   try{
    const response=await fetch('/api/places/autocomplete?input='+encodeURIComponent(query)+'&country='+encodeURIComponent(signup.elements.country.value||'Canada')+'&sessionToken='+encodeURIComponent(sessionToken),{cache:'no-store'});
    if(!response.ok){const failure=await response.json().catch(()=>({}));throw Error(failure.error||'Google Places unavailable');}
    const data=await response.json();
    if(requestId!==sequence)return;
    const items=data.suggestions||[];
    renderSuggestions(items);
    setHint(items.length?'Select your address from the Google suggestions.':'No match yet. Type more of the street name, or enter it manually.',items.length?'success':'');
   }catch{
    if(requestId!==sequence)return;
    clearSuggestions();
    setHint('Google Maps address search is unavailable right now. Check your API key, or enter the address manually.','error');
   }
  },350);
 });
 address?.addEventListener('keydown',event=>{
  if(event.key==='Escape'){clearSuggestions();return}
  if(!suggestions.hidden&&event.key==='ArrowDown'){
   const first=suggestions.querySelector('button');if(first){event.preventDefault();first.focus()}
  }
 });
 suggestions.addEventListener('keydown',event=>{
  if(event.key==='Escape'){event.preventDefault();clearSuggestions();address.focus();return}
  const buttons=Array.from(suggestions.querySelectorAll('button'));
  const current=buttons.indexOf(document.activeElement);
  if(event.key==='ArrowDown'&&current<buttons.length-1){event.preventDefault();buttons[current+1].focus()}
  else if(event.key==='ArrowUp'){event.preventDefault();if(current>0)buttons[current-1].focus();else address.focus()}
 });
 document.addEventListener('click',event=>{if(!suggestions.contains(event.target)&&event.target!==address)clearSuggestions()});
 show(0);
}
config();
})();