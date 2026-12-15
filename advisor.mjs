import {insights} from './core.mjs';
export function report(s,now=Date.now()) {const day=86400000;const orders=s.orders.filter(o=>['confirmed','completed'].includes(o.status)&&Date.parse(o.createdAt)<=now);const periods=[0,1].map(i=>orders.filter(o=>{const age=now-Date.parse(o.createdAt);return age>=i*30*day&&age<(i+1)*30*day}));const totals=periods.map(p=>Math.round(p.reduce((a,o)=>a+o.total,0)*100)/100);return {currency:'CAD',periodDays:30,orderValue:totals[0],previousOrderValue:totals[1],orderCount:periods[0].length,products:insights(s,now),source:s.squareSync?'Square orders and local orders (order value, not settled revenue)':'Local demo orders'};}
export function alerts(s,now=Date.now()){return report(s,now).products.filter(p=>p.previous>=5&&p.growth>=20).map(p=>({id:`growth:${p.productId}:${new Date(now).toISOString().slice(0,10)}`,title:`Demande en hausse : ${p.name}`,text:`${p.current} unités contre ${p.previous} (+${p.growth} %). Vérifiez les stocks.`,createdAt:new Date(now).toISOString()}));}
export function refreshAlerts(s,now=Date.now()){s.notifications??=[];for(const a of alerts(s,now))if(!s.notifications.some(n=>n.id===a.id))s.notifications.push(a);return s.notifications;}

/** Limited, deterministic test answers, calculated from persisted order records. */
export function testAdvisorAnswer(s,question='',now=Date.now()){
 const q=String(question).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const zone=s.business?.timezone||'America/Toronto';
 const fmt=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'});
 const localDay=t=>fmt.format(new Date(t));
 const today=localDay(now);
 const yesterday=localDay(now-86400000);
 const dateRequested=q.match(/\b(20\d{2}-\d{2}-\d{2})\b/);
 const yesterdayQuestion=/\bhier\b|\byesterday\b/.test(q);
 const todayQuestion=/\baujourd.hui\b|\btoday\b/.test(q);
 const day=dateRequested?.[1]|| (yesterdayQuestion?yesterday:todayQuestion?today:null);
 const valid=(s.orders||[]).filter(o=>['confirmed','completed'].includes(o.status)&&Number.isFinite(Number(o.total))&&Number(o.total)>=0&&Number.isFinite(Date.parse(o.createdAt)));
 const windowed=valid.filter(o=>day?localDay(o.createdAt)===day:(now-Date.parse(o.createdAt)>=0&&now-Date.parse(o.createdAt)<30*86400000));
 const sum=windowed.reduce((v,o)=>v+Number(o.total),0);
 const cad=v=>new Intl.NumberFormat('fr-CA',{style:'currency',currency:'CAD'}).format(v);
 const timeframe=day?('le '+day):'sur les 30 derniers jours';
 const hasSquare=windowed.some(o=>String(o.id).startsWith('square:'));
 const source=hasSquare?'Square Sandbox et commandes Voxenlo':'commandes Voxenlo disponibles';
 const byItem=new Map();
 for(const o of windowed)for(const l of o.items||[]){
   if(Number.isFinite(Number(l.quantity))&&Number(l.quantity)>0)
     byItem.set(l.productId,(byItem.get(l.productId)||0)+Number(l.quantity));
 }
 const best=[...byItem].sort((a,b)=>b[1]-a[1])[0];
 const productName=best?.[0]?(s.catalog||[]).find(x=>x.id===best[0])?.name||best[0]:null;
 const base=`D'après ${source} ${timeframe}, ${windowed.length} commande(s) confirmée(s), totalisant ${cad(sum)} de valeur de commande. Ce montant n'est pas un bénéfice ni un chiffre d'affaires encaissé vérifié.`;
 if(!valid.length)return 'Aucune commande confirmée accessible. Connectez Square Sandbox et importez des commandes, ou ajoutez une commande manuelle pour tester.';
 if(/marge|profit|benefic|cout|cost|margin/.test(q))return base+' Le coût d’achat, la paie et les dépenses ne sont pas connectés : impossible de calculer le bénéfice.';
 if(/produit|populair|vendu|seller|product|best/.test(q))return best?base+` Produit le plus vendu en unités : ${productName} (${best[1]} unités). Vérifiez les stocks avant une promotion.`:base+' Aucun détail de produit disponible.';
 if(/vent|sale|revenu|revenue|argent|money|combien|how much|commande|order/.test(q))return base;
 return base+(best?` Produit en tête : ${productName} (${best[1]} unités).`:'')+' Posez une question sur les ventes, les commandes ou les produits.';
}
