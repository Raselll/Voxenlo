const apiBase=()=>process.env.SQUARE_ENV==='production'
  ? 'https://connect.squareup.com' : 'https://connect.squareupsandbox.com';
const currency='CAD';
async function request(route,body,fetcher=globalThis.fetch){
 if(!process.env.SQUARE_ACCESS_TOKEN)throw Object.assign(Error('Add a Square Sandbox access token to your private .env file.'),{status:503});
 let r;
 try{
  r=await fetcher(apiBase()+route,{
   method:body?'POST':'GET',
   headers:{Authorization:'Bearer '+process.env.SQUARE_ACCESS_TOKEN,'Content-Type':'application/json','Square-Version':'2026-11-18'},
   body:body?JSON.stringify(body):undefined,
   signal:AbortSignal.timeout(15000)
  });
 }catch{throw Object.assign(Error('Cannot reach Square. Check your network connection.'),{status:502})}
 if(!r.ok)throw Object.assign(Error(
  r.status===401?'Square rejected the token. Use your Sandbox access token.':
  r.status===403?'Square denied access. Verify your token permissions and test seller.':
  'Square API returned HTTP '+r.status
 ),{status:502});
 return r.json();
}
export async function testSquareConnection(fetcher=globalThis.fetch){
 const response=await request('/v2/locations',undefined,fetcher);
 const active=(response.locations||[]).filter(loc=>loc.status==='ACTIVE');
 return {connected:true,environment:process.env.SQUARE_ENV||'sandbox',
  locations:active.map(l=>({id:l.id,name:l.name||'Square location',currency:l.currency||''})),
  eligibleLocations:active.filter(l=>l.currency===currency).length};
}
export async function syncSquare(state,{fetcher=globalThis.fetch,now=Date.now()}={}){
 const status=await testSquareConnection(fetcher);
 const ids=status.locations.filter(l=>l.currency===currency).map(l=>l.id);
 if(!ids.length)throw Object.assign(Error('No active CAD Square location. Create a Canadian Sandbox test seller, or use an eligible CAD location.'),{status:422});
 const end=new Date(now).toISOString(),start=new Date(now-60*86400000).toISOString();
 let cursor,orders=[],pages=0;
 do{
  const body={location_ids:ids,query:{filter:{
   state_filter:{states:['COMPLETED']},
   date_time_filter:{closed_at:{start_at:start,end_at:end}}
  }},limit:100,...(cursor?{cursor}:{})};
  const response=await request('/v2/orders/search',body,fetcher);
  orders.push(...(response.orders||[]));cursor=response.cursor;
  if(++pages>=100 && cursor)throw Object.assign(Error('Square Sandbox pagination limit reached; narrow the period.'),{status:422});
 }while(cursor);
 const catalog=new Map(state.catalog.map(p=>[p.id,p]));
 const deduped=new Map();
 for(const o of orders){
  if(!o?.id||o.state!=='COMPLETED'||o.total_money?.currency!=='CAD')continue;
  const total=o.total_money.amount/100;
  if(!Number.isFinite(total)||total<0)continue;
  const items=(o.line_items||[]).map(line=>{
    const productId='square:'+(line.catalog_object_id||line.name||line.uid);
    const quantity=Number(line.quantity);
    if(!Number.isFinite(quantity)||quantity<=0)return null;
    if(!catalog.has(productId))catalog.set(productId,{
      id:productId,name:line.name||'Square item',price:(line.base_price_money?.amount||0)/100
    });
    return {productId,quantity,unitPrice:(line.base_price_money?.amount||0)/100};
  }).filter(Boolean);
  deduped.set('square:'+o.id,{
    id:'square:'+o.id,createdAt:o.closed_at||o.created_at,
    status:'confirmed',total,items,source:'square-sandbox'
  });
 }
 const imported=[...deduped.values()];
 // Preserve manually entered demo orders, replace previously imported Square orders.
 state.catalog=[...catalog.values()];
 state.orders=[...state.orders.filter(o=>!String(o.id).startsWith('square:')),...imported];
 state.squareSync={at:end,count:imported.length,environment:'sandbox',currency:'CAD',locations:ids.length};
 return state.squareSync;
}
