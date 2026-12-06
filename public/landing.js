
document.documentElement.classList.add('js-enabled');
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const heroScreens={
 voice: '<div class="hero-preview-top"><span class="hero-preview-avatar"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 3h4l2 5-3 2c2 4 4 6 8 7l2-3 4 2v4c0 2-2 2-4 2C10 20 4 14 3 7c0-2 0-4 2-4z"/></svg></span><div><small>AI RECEPTIONIST</small><strong>Call received. Conversation handled.</strong></div></div><div class="hero-chat">“Hi, can I place an order for pickup?”</div><div class="hero-chat answer">“Absolutely! What would you like to order?”</div><div class="hero-preview-foot">✓ Customer request captured · illustrative</div>',
 advisor: '<div class="hero-preview-top"><span class="hero-preview-avatar"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V6c0-3.6-4.8-4.5-6.2-1.3A4.2 4.2 0 0 0 4 11a4.5 4.5 0 0 0 1.8 7.2c1.4 3.3 6.2 3.1 6.2.8Z"/><path d="M12 19V6c0-3.6 4.8-4.5 6.2-1.3A4.2 4.2 0 0 1 20 11a4.5 4.5 0 0 1-1.8 7.2c-1.4 3.3-6.2 3.1-6.2.8Z"/><path d="M7 10c1.6 0 2.4 1 2.4 2.2M17 10c-1.6 0-2.4 1-2.4 2.2"/></svg></span><div><small>VOXENLO ADVISOR</small><strong>Your AI partner for business decisions.</strong></div></div><div class="advisor-conversation"><div class="advisor-chat-label owner-label">OWNER</div><div class="advisor-chat-bubble owner">How much did we sell yesterday?</div><div class="advisor-chat-label ai-label">VOXENLO ADVISOR</div><div class="advisor-chat-bubble ai">Your recorded sales were $4,820, up 18.4% versus the previous day. Your best seller was the Signature bowl.</div></div><div class="hero-preview-foot">✳ Example using fictional POS data</div>',
 business: '<div class="hero-preview-top"><span class="hero-preview-avatar">↗</span><div><small>VOICE + ADVISOR</small><strong>Voice + Advisor in one workspace.</strong></div></div><div class="hero-alert-card"><small>WHAT CUSTOMERS WANT</small><strong>27 callers requested a new service.</strong><p>Illustrative customer demand from Voice.</p></div><div class="hero-alert-card"><small>WHAT THE OWNER CAN DO</small><strong>Test demand for this service.</strong><p>Combined insights are planned and shown here as an illustration.</p></div>'
};
let heroActive='voice';let heroTimer;
function showHero(name){
 heroActive=name;
 const root=$('#hero-preview');if(!root)return;root.innerHTML=heroScreens[name];
 const list=['voice','advisor','business'];$$('[data-hero-tab]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.heroTab===name)));
 $$('.demo-progress i').forEach((el,i)=>el.classList.toggle('active',list[i]===name));
}
function rotateHero(){const items=['voice','advisor','business'];showHero(items[(items.indexOf(heroActive)+1)%items.length]);}
function restartHero(){clearInterval(heroTimer);if(!reduced.matches)heroTimer=setInterval(rotateHero,5700);}
$$('[data-hero-tab]').forEach(button=>button.addEventListener('click',()=>{showHero(button.dataset.heroTab);restartHero();}));
showHero('voice');restartHero();
const alerts={
 sales:[
  {title:'Your sales were up 18.4% yesterday.',body:'Revenue recorded in your POS increased compared with the previous day.',when:'now'},
  {title:'Evening sales were strongest.',body:'Consider reviewing staff coverage for the next rush.',when:'3m'}
 ],
 product:[
  {title:'Your best seller: Signature bowl.',body:'A top item by units sold in this sample period.',when:'now'},
  {title:'Demand trend detected.',body:'Consider checking available stock for the coming days.',when:'5m'}
 ],
 question:[
  {title:'You asked: “How much did I sell?”',body:'Voxenlo Advisor summarized your selected period.',when:'now'},
  {title:'Your next action.',body:'Review the highest-volume products and customer demand.',when:'2m'}
 ]
};
let alertSelected='sales';
const alertKeys=['sales','product','question'];
function showAlert(key){
 alertSelected=key;
 const root=$('#iphone-notifications');if(!root)return;
 const isChat=key==='question';
 $('.iphone-bezel')?.classList.toggle('iphone-chat-mode',isChat);
 if(isChat){
 root.innerHTML='<div class="iphone-chat-header"><span class="chat-avatar">V</span><div><strong>Voxenlo Advisor</strong><small>Illustrative conversation</small></div></div><div class="iphone-chat-thread"><div class="phone-chat-bubble user"><small>OWNER</small>How much did I sell yesterday?</div><div class="phone-chat-bubble advisor"><small>VOXENLO ADVISOR</small>$4,820 in recorded sales, up 18.4% compared with the prior day.<br><em>Example data only.</em></div><div class="phone-chat-bubble advisor"><small>SUGGESTION</small>Your best seller was the Signature bowl. Check stock before the next rush.</div></div>';
 }else{
 root.innerHTML=alerts[key].map(x=>'<div class="ios-notification"><div class="ios-note-head"><span class="ios-app-icon">V</span><span>VOXENLO ADVISOR</span><time>'+x.when+'</time></div><strong>'+x.title+'</strong><p>'+x.body+'</p></div>').join('');
 }
 $$('.alert-tabs button').forEach(b=>{const current=b.dataset.alert===key;b.classList.toggle('active',current);b.setAttribute('aria-selected',String(current))});
 const i=alertKeys.indexOf(key)+1;$('#alert-count').textContent=String(i).padStart(2,'0')+' / 03';
}
function cycleAlert(dir){showAlert(alertKeys[(alertKeys.indexOf(alertSelected)+dir+alertKeys.length)%alertKeys.length]);}
$$('[data-alert]').forEach(b=>b.addEventListener('click',()=>showAlert(b.dataset.alert)));
$('#alert-prev')?.addEventListener('click',()=>cycleAlert(-1));$('#alert-next')?.addEventListener('click',()=>cycleAlert(1));
showAlert('sales');
if(!reduced.matches)setInterval(()=>{if(!$('#advisor-showcase')?.matches(':hover'))cycleAlert(1);},8500);
const periods={
 today:{sales:'$4,820',change:'↑ 18.4% vs yesterday',orders:'74',product:'Signature bowl',caption:'Today · sample data',bars:[25,38,54,46,68,81,58,92,78,95,84,100]},
 week:{sales:'$28,450',change:'↑ 12.1% vs prior week',orders:'402',product:'Chicken wrap',caption:'7 days · sample data',bars:[38,48,63,55,86,72,91,77,82,89,96,100]},
 month:{sales:'$112,870',change:'↑ 9.7% vs prior month',orders:'1,685',product:'Signature bowl',caption:'30 days · sample data',bars:[34,41,47,61,58,77,70,89,83,93,88,100]}
};
$$('[data-period]').forEach(b=>b.addEventListener('click',()=>{
 const data=periods[b.dataset.period];if(!data)return;
 $$('.periods button').forEach(q=>q.classList.toggle('active',q===b));
 $('#m-sales').textContent=data.sales;$('#m-change').textContent=data.change;$('#m-orders').textContent=data.orders;$('#m-product').textContent=data.product;$('#chart-caption').textContent=data.caption;
 $$('#dash-bars i').forEach((bar,i)=>bar.style.height=data.bars[i]+'%');
}));
const observer=new IntersectionObserver((entries)=>entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in-view')}),{threshold:.08});
$$('.reveal').forEach(el=>observer.observe(el));
let raf=0;
function scrollEffects(){
 raf=0;const phone=$('#advisor-phone');const stage=$('#advisor-showcase');const dash=$('#dashboard-window');const anchor=$('#dashboard-perspective');if(reduced.matches){phone?.classList.add('is-upright');dash?.style.setProperty('--tilt','0deg');dash?.style.setProperty('--scale','1');dash?.style.setProperty('--lift','0px');return;}
 if(stage&&phone){const rect=stage.getBoundingClientRect();phone.classList.toggle('is-upright',rect.top < window.innerHeight*.75);}
 if(anchor&&dash){const rect=anchor.getBoundingClientRect();const start=window.innerHeight*.95,finish=window.innerHeight*.23;const f=Math.max(0,Math.min(1,(start-rect.top)/(start-finish)));const e=f*f*(3-2*f);dash.style.setProperty('--tilt',((62*(1-e)).toFixed(1))+'deg');dash.style.setProperty('--scale',(0.80+0.20*e).toFixed(3));dash.style.setProperty('--lift',((85*(1-e)).toFixed(1))+'px');}
}
function requestScroll(){if(!raf)raf=requestAnimationFrame(scrollEffects);}
addEventListener('scroll',requestScroll,{passive:true});addEventListener('resize',requestScroll);scrollEffects();
const toggle=$('#menu-toggle'),mobile=$('#mobile-menu');toggle?.addEventListener('click',()=>{const open=mobile.hidden;mobile.hidden=!open;toggle.setAttribute('aria-expanded',String(open));});$$('#mobile-menu a').forEach(a=>a.addEventListener('click',()=>{mobile.hidden=true;toggle.setAttribute('aria-expanded','false');}));
$('#profile')?.addEventListener('submit',async e=>{
 e.preventDefault();const data=new FormData(e.currentTarget);const status=$('#formstatus');status.textContent='Saving local business profile…';
 try{const response=await fetch('/api/business',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:data.get('name'),language:data.get('language')})});if(!response.ok)throw new Error('Could not save. Check the local server.');location.href='/app?module='+encodeURIComponent(data.get('module'));}
 catch(err){status.textContent=err.message;}
});
