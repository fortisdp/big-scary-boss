'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
global.Progress=require('./progress.js');
global.companies=require('./content.js').companies;
global.round=Math.round;
const {cityLayout,blocks}=require('./city.js');
const Career=require('./career.js');
const Secrets=require('./city-secrets.js');
const radio=require('./city-music.js');

test('Portrait follows the highest promotion even after replay or migration',()=>{
  const s=Progress.migrate();
  assert.equal(Career.rank(s),0);
  assert.equal(Career.role(s),'Кандидат');
  for(const [n,id] of Progress.ids.entries()){
    for(let j=0;j<3;j++)Progress.recordLesson(s,id,j);
    assert.equal(Career.rank(s),n);
    Progress.recordWin(s,id,90);
    assert.equal(Career.rank(s),n+1);
    assert.equal(Career.role(s),companies[n].role);
    Progress.recordWin(s,'ads',100);
    assert.equal(Career.rank(Progress.read({getItem:()=>JSON.stringify(s)})),n+1);
  }
  const imported=Progress.migrate([0,0,15]);
  assert.equal(Career.rank(imported),4);
  assert.equal(Career.role(imported),'Middle');
  assert.deepEqual(Career.knowledge(imported),{learned:15,total:105});
});
test('Career counts terms once per completed lesson, independent of position and previews',()=>{
  const s=Progress.migrate();
  assert.deepEqual(Career.knowledge(s),{learned:0,total:105});
  Progress.recordLesson(s,'social',0);
  for(const i of [0,1,0])Progress.recordLesson(s,'ads',i);
  assert.deepEqual(Career.knowledge(s),{learned:10,total:105});
  assert.equal(Career.role(s),'Кандидат');
  for(const id of Progress.ids){
    for(let i=0;i<3;i++)Progress.recordLesson(s,id,i);
    Progress.recordWin(s,id,95);
  }
  const restored=Progress.read({getItem:()=>JSON.stringify(s)});
  assert.deepEqual(Career.knowledge(restored),{learned:105,total:105});
  assert.equal(Career.role(restored),'Head of Marketing');
});
test('The eight central secrets fit the initial map, outside buildings and controls',()=>{
  for(let i=440;i<=2420;i+=5){
    const a=i/1000,w=a<1.17?Math.max(310,round(336*a)):Math.max(410,round(Math.min(480,315*a)),round(270*a)),h=round(w/a);
    const l=cityLayout(w,h),spots=Secrets.places(l),occupied=blocks(w,h);
    assert.equal(new Set(spots.map(s=>s.id)).size,8);
    occupied.push({left:6,top:6,right:180,bottom:46},{left:w-93,top:6,right:w-7,bottom:31});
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

test('All seven workplaces grow and stay clear of neighbouring locations',()=>{
  const {towerHeights}=require('./city.js');
  assert.ok(towerHeights[1]<=50&&towerHeights[7]>=180);
  for(let n=2;n<=7;n++)assert.ok(towerHeights[n]>towerHeights[n-1]);
  for(const [w,h] of [[480,300],[310,671],[410,340],[310,390],[650,270]]){
    const list=blocks(w,h);
    const steps=list.slice(2).map((b,i)=>Math.sign(b.x-list[i+1].x));
    assert.ok(steps.includes(1)&&steps.includes(-1));
  }
});

test('Green wave keeps even the widest vehicles separated on every type of map',()=>{
  const motor=require('./vehicles.js');
  assert.ok(motor.scale>=.8&&motor.scale<=.85);
  const seen=new Set();
  // The complete 48 × 43 sprite including its shadow is conservative. The
  // lamps and their beams are intentionally allowed to illuminate a neighbour.
  const width=Math.ceil(48*motor.scale),height=Math.ceil(43*motor.scale);
  let seed=231;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  for(const [w,h] of [[480,300],[310,671],[410,340],[310,390],[650,270]]){
    const l=cityLayout(w,h),routes=motor.routes(l,random);
    let count=0;
    for(let ms=0;ms<120000;ms+=41){
      const cars=motor.traffic(l,routes,ms);
      count+=cars.length;
      for(let i=0;i<cars.length;i++){
        const a=cars[i];seen.add(a.kind);
        for(let j=0;j<i;j++){
          const b=cars[j];
          if(Math.abs(a.x-b.x)<width&&Math.abs(a.y-b.y)<height)
            assert.fail(JSON.stringify({ms,w,h,a,b}));
        }
      }
    }
    assert.ok(count>10000);
  }
  assert.deepEqual(seen,new Set(Object.keys(motor.fleet)));
});

test('Tea house accompaniment loops after 40 seconds with three melodic sections',()=>{
  const {arrange,slots,step,bars}=require('./study-music.js');
  const count=slots*bars;
  assert.equal(count*step,40);
  const play=i=>{
    const row=[];
    arrange(i,(name,n,len,amp,pan,late)=>{
      assert.ok(Number.isFinite(n)&&len>0&&amp>0&&amp<.25&&Math.abs(pan)<=1&&late>=0&&late<step);
      row.push([name,n,len,amp,pan,late]);
    });
    return row;
  };
  const notes=Array.from({length:count},(_,i)=>play(i));
  notes.forEach((v,i)=>assert.deepEqual(v,play(i+count)));
  assert.notDeepEqual(notes.slice(0,48),notes.slice(48,96));
  assert.notDeepEqual(notes.slice(48,96),notes.slice(96));
});
