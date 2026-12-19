'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
global.Progress=require('./progress.js');
global.round=Math.round;
const {cityLayout,blocks}=require('./city.js');
const Career=require('./career.js');
const Secrets=require('./city-secrets.js');
const radio=require('./city-music.js');

test('Portrait follows the highest promotion even after replay or migration',()=>{
  const s=Progress.migrate();
  assert.equal(Career.rank(s),0);
  for(const [n,id] of Progress.ids.entries()){
    for(let j=0;j<3;j++)Progress.recordLesson(s,id,j);
    assert.equal(Career.rank(s),n);
    Progress.recordWin(s,id,90);
    assert.equal(Career.rank(s),n+1);
    Progress.recordWin(s,'ads',100);
    assert.equal(Career.rank(Progress.read({getItem:()=>JSON.stringify(s)})),n+1);
  }
  assert.equal(Career.rank(Progress.migrate([0,0,15])),4);
});
test('All five secret targets stay on the map, outside buildings and controls',()=>{
  for(let i=440;i<=2420;i+=5){
    const a=i/1000,w=a<1.17?Math.max(310,round(336*a)):Math.max(410,round(Math.min(480,315*a)),round(270*a)),h=round(w/a);
    const l=cityLayout(w,h),spots=Secrets.places(l),occupied=blocks(w,h);
    assert.equal(new Set(spots.map(s=>s.id)).size,5);
    occupied.push({left:6,top:6,right:180,bottom:46},{left:w-144,top:6,right:w-7,bottom:31});
    if(w<327)occupied.push({left:w-33,top:36,right:w-7,bottom:61});
    for(const p of spots){
      const [x,y,b,c]=Secrets.bounds(p,l);
      assert.ok(b>0&&c>0&&x>=0&&x+b<=w+1&&y>0&&y+c<=l.dock);
      for(const q of occupied)assert.ok(q.left>=x+b||q.right<=x||q.top>=y+c||q.bottom<=y,
        'overlapping '+p.id+' at '+w+'x'+h);
      occupied.push({left:x,top:y,right:x+b,bottom:y+c});
    }
  }
});
test('Three clicks trigger one secret. Late clicks start over and different spots count separately',()=>{
  const env={clock:500,dirty:false,audio:{tone(){}},tuneHz:x=>x,live:{textContent:''},module:{}};
  vm.runInNewContext(fs.readFileSync(require.resolve('./city-secrets.js'),'utf8'),env);
  const click=key=>env.module.exports.activate('secret-'+key);
  click('light');click('bridge');env.clock+=2500;
  click('light');click('bridge');click('light');click('bridge');
  assert.equal(env.live.textContent,'');
  click('bridge');assert.match(env.live.textContent,/Кот/);
  click('light');assert.match(env.live.textContent,/босса/);
  click('bridge');assert.match(env.live.textContent,/босса/);
});
test('City score has a 144-second period, valid events and six distinct sections',()=>{
  const count=radio.bars*16,parts=Array.from({length:6},()=>[]);
  assert.equal(count*radio.step,144);
  for(let i=0;i<count;i++){
    const collect=index=>{
      const row=[];
      radio.arrange(index,(name,pitch,duration,gain,pan,delay)=>{
        assert.ok([pitch,duration,gain,pan,delay].every(Number.isFinite));
        assert.ok(duration>0&&gain>0&&gain<=1&&Math.abs(pan)<=1&&delay>=0&&delay<radio.step);
        row.push([name,pitch,duration,gain,pan,delay]);
      });
      return row;
    };
    const notes=collect(i);
    assert.deepEqual(notes,collect(i+count));
    parts[Math.floor(i/128)].push(notes);
  }
  assert.equal(new Set(parts.map(x=>JSON.stringify(x))).size,6);
});
