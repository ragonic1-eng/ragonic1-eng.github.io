import test from 'node:test';
import assert from 'node:assert/strict';
import {createPassportHandler,cleanNames} from '../supabase/functions/_shared/passport.mjs';

const ROOM='13c244bf-c3b2-4819-9369-7ae3bdd9817a',KEY='a'.repeat(64);
function setup({claim={ok:true},objects=[]}={}){
 const calls=[];
 const fetcher=async(url,init)=>{calls.push([init.method,url,JSON.parse(init.body||'{}')]);
  const json=d=>new Response(JSON.stringify(d),{status:200});
  if(url.endsWith('/rpc/orbit_claim_passport'))return json(claim);
  if(url.includes('/object/list/'))return json(objects.map(name=>({name,metadata:{size:5}})));
  if(url.includes('/object/upload/sign/'))return json({url:'/object/upload/sign/'+url.split('/object/upload/sign/')[1]+'?token=t'});
  if(url.includes('/object/sign/'))return json(JSON.parse(init.body).paths.map(path=>({path,signedURL:'/object/sign/passport/'+path+'?token=t'})));
  return json({});
 };
 const handler=createPassportHandler({env:n=>({SUPABASE_URL:'https://x.supabase.co',SUPABASE_SERVICE_ROLE_KEY:'service'}[n]),fetcher});
 const ask=body=>handler(new Request('https://x/functions/v1/passport-sync',{method:'POST',body:JSON.stringify(body)}));
 return {calls,ask};
}
test('item names are an id, a dot and a time, nothing else',()=>{
 assert.deepEqual(cleanNames(['draw-abc.123','draw-abc.123']),['draw-abc.123']);
 for(const bad of [[],['../x.1'],['a/b.1'],['a.b.1'],['a'],'a.1',Array(101).fill('a.1')])assert.equal(cleanNames(bad),null);
});
test('needs the trusted family trip link',async()=>{
 assert.equal((await setup().ask({action:'list'})).status,401);
 const denied=setup({claim:{status:403,error:'no'}});assert.equal((await denied.ask({roomId:ROOM,roomKey:KEY,action:'list'})).status,403);assert.equal(denied.calls.length,1);
});
test('lists, signs uploads and downloads inside the room only, and deletes only named items',async()=>{
 const s=setup({objects:['draw-a.1','junk']});
 assert.deepEqual((await (await s.ask({roomId:ROOM,roomKey:KEY,action:'list'})).json()).items,[{name:'draw-a.1',size:5}]);
 const up=await (await s.ask({roomId:ROOM,roomKey:KEY,action:'up',names:['shot-b.2']})).json();assert.equal(up.urls['shot-b.2'],`https://x.supabase.co/storage/v1/object/upload/sign/passport/${ROOM}/shot-b.2?token=t`);
 assert.deepEqual((await (await s.ask({roomId:ROOM,roomKey:KEY,action:'up',names:['draw-a.1']})).json()).urls,{});
 const down=await (await s.ask({roomId:ROOM,roomKey:KEY,action:'down',names:['draw-a.1']})).json();assert.equal(down.urls['draw-a.1'],`https://x.supabase.co/storage/v1/object/sign/passport/${ROOM}/draw-a.1?token=t`);
 assert.equal((await s.ask({roomId:ROOM,roomKey:KEY,action:'up',names:['../../other/x.1']})).status,400);
 await s.ask({roomId:ROOM,roomKey:KEY,action:'del',names:['draw-a.1']});assert.deepEqual(s.calls.at(-1),['DELETE','https://x.supabase.co/storage/v1/object/passport',{prefixes:[ROOM+'/draw-a.1']}]);
});
