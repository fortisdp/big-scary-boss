'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const Keep=require('./keep.js'),Progress=require('./progress.js');
const main='big-scary-boss-v2',spare='big-scary-boss-before-load';
function storage(start={}){
  const map=new Map(Object.entries(start));
  return {map,getItem:k=>map.get(k)??null,setItem(k,v){map.set(k,String(v));},removeItem(k){map.delete(k);}};
}
const way=()=>{const {playtest,...save}=Progress.playtest(3);save.solo[0]=[2,1,0];return save;};

test('Progress goes to a file and comes back the same on another device',()=>{
  const save=way(),here=storage({'boss-album-v1':'["ads"]','boss-likes-v1':'{"best":41}',alien:'"secret"'});
  const text=Keep.pack(save,here,new Date('2026-12-23T10:00:00Z')),found=Keep.unpack(text);
  assert.ok(!text.includes('secret'));assert.equal(found.saved.toISOString(),'2026-12-23T10:00:00.000Z');
  const there=storage({'boss-scores-v3':'{"bestScores":[5]}'});
  assert.ok(Keep.put(found,there));
  assert.deepEqual(Progress.read(there),Progress.restore(save));
  assert.equal(there.getItem('boss-album-v1'),'["ads"]');assert.equal(there.getItem('boss-likes-v1'),'{"best":41}');
  assert.equal(there.getItem('boss-scores-v3'),null);
  // What was there before stays under its own key.
  assert.equal(JSON.parse(there.getItem(spare))['boss-scores-v3'],'{"bestScores":[5]}');
});
test('Foreign and broken files are refused, and strange values are dropped',()=>{
  const good=JSON.parse(Keep.pack(way(),storage()));
  for(const text of ['','null','[]','{"a":1}','{',undefined,JSON.stringify({...good,game:'other'}),JSON.stringify({...good,version:2}),JSON.stringify({...good,progress:null}),JSON.stringify({...good,pad:'x'.repeat(400001)})])
    assert.equal(Keep.unpack(text),null,String(text).slice(0,40));
  const odd=Keep.unpack(JSON.stringify({...good,saved:'yesterday',rest:{evil:1},progress:{...good.progress,solo:[[9,'x']],playtest:true}}));
  assert.equal(odd.saved,null);assert.deepEqual(odd.rest,{});
  assert.deepEqual(odd.progress.solo[0],[0,0,0]);assert.equal(odd.progress.playtest,undefined);
});
test('A full storage keeps the old progress',()=>{
  const old=JSON.stringify(Progress.migrate()),box=storage({[main]:old,'boss-album-v1':'["ads"]'});
  const set=box.setItem;let n=0;
  box.setItem=(k,v)=>{if(++n===3)throw Error('full');set(k,v);};
  const found=Keep.unpack(Keep.pack(way(),storage({'boss-album-v1':'["ads","social"]'})));
  assert.equal(Keep.put(found,box),false);
  assert.equal(box.getItem(main),old);assert.equal(box.getItem('boss-album-v1'),'["ads"]');
});
