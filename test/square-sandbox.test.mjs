import test from 'node:test';
import assert from 'node:assert/strict';
import {seed} from '../core.mjs';
import {report,testAdvisorAnswer} from '../advisor.mjs';
import {testReceptionistAnswer} from '../receptionist.mjs';
import {testSquareConnection,syncSquare} from '../square.mjs';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');

test('Square Sandbox status, sync and idempotent re-import with no live network',async()=>{
 const previous={env:process.env.SQUARE_ENV,token:process.env.SQUARE_ACCESS_TOKEN};
 process.env.SQUARE_ENV='sandbox';process.env.SQUARE_ACCESS_TOKEN='fake-unit-test-token';
 const requests=[];
 const fetcher=async(url,options)=>{
  requests.push({url,method:options.method,body:options.body});
  if(url.endsWith('/v2/locations'))
   return {ok:true,json:async()=>({locations:[{id:'loc-canada',name:'Montreal Test Seller',status:'ACTIVE',currency:'CAD'}]})};
  if(url.endsWith('/v2/orders/search'))
   return {ok:true,json:async()=>({orders:[{
     id:'order-001',state:'COMPLETED',closed_at:'2026-12-13T18:00:00.000Z',
     total_money:{amount:2598,currency:'CAD'},
     line_items:[{uid:'line-1',catalog_object_id:'shawarma-01',name:'Shawarma',quantity:'2',base_price_money:{amount:1299,currency:'CAD'}}]
   }]})};
  throw Error('Unexpected endpoint: '+url);
 };
 try{
  const status=await testSquareConnection(fetcher);
  assert.equal(status.eligibleLocations,1);
  assert.equal(status.environment,'sandbox');
  const s=seed();s.orders=[];
  const now=Date.parse('2026-12-14T17:00:00.000Z');
  const first=await syncSquare(s,{fetcher,now});
  assert.equal(first.count,1);
  assert.equal(s.orders.length,1);
  assert.equal(report(s,now).orderValue,25.98);
  assert.match(testAdvisorAnswer(s,'Quel produit le plus vendu ?',now),/Shawarma \(2 unités\)/);
  assert.match(testAdvisorAnswer(s,'Combien hier ?',now),/25,98/);
  assert.ok(requests.every(req=>req.url.startsWith('https://connect.squareupsandbox.com/')));
  const second=await syncSquare(s,{fetcher,now});
  assert.equal(second.count,1);
  assert.equal(s.orders.length,1,'re-import does not duplicate');
  assert.equal(s.catalog.filter(x=>x.id==='square:shawarma-01').length,1);
 }finally{
  if(previous.env===undefined)delete process.env.SQUARE_ENV;else process.env.SQUARE_ENV=previous.env;
  if(previous.token===undefined)delete process.env.SQUARE_ACCESS_TOKEN;else process.env.SQUARE_ACCESS_TOKEN=previous.token;
 }
});
test('a scripted Voice preview is labeled, grounded in business data and never invents allergens',()=>{
 const s=seed();
 assert.match(testReceptionistAnswer(s,'Are you open tonight?'),/11h–22h/);
 assert.match(testReceptionistAnswer(s,'êtes vous ouverts ce soir?'),/11h–22h/);
 assert.match(testReceptionistAnswer(s,'Combien coûte le shawarma ?'),/12,99/);
 assert.match(testReceptionistAnswer(s,'Est-ce qu’il y a des oeufs ?'),/ne peux pas confirmer les allergènes/);
 assert.match(testReceptionistAnswer(s,'Puis-je réserver ?'),/Mode de test scripté/);
});
test('Square authenticated sandbox use is scoped to a single permitted test account',()=>{
 const server=read('../server.mjs');
 assert.match(server,/SQUARE_TEST_OWNER_EMAIL/);
 assert.match(server,/owner\?\.email/);
 assert.match(server,/squareSandboxAllowed\(owner\)/);
 assert.match(server,/case '\/api\/square-test'/);
 assert.match(server,/case '\/api\/square'/);
 assert.match(server,/process.env.SQUARE_ENV==='production'/);
 assert.doesNotMatch(read('../.env.example'),/SQUARE_ACCESS_TOKEN=EAA/);
});
test('signup helper stays hidden until there is a real search, result, or error',()=>{
 const html=read('../public/signup.html'),css=read('../public/auth.css'),auth=read('../public/auth.js');
 assert.match(html,/id="places-hint"[^>]*hidden/);
 assert.match(css,/\.places-status\[hidden\]/);
 assert.match(auth,/hint.hidden=!message/);
 assert.doesNotMatch(html,/Commencez à saisir une adresse pour afficher/);
});
