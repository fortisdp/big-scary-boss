'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {cityLayout,blocks}=require('./city.js');
const {expand}=require('./camera.js'),{places}=require('./city-secrets.js');
const Districts=require('./districts.js');
global.round=Math.round;
const src=file=>fs.readFileSync(require.resolve('./'+file+'.js'),'utf8');

test('Civic buildings use free plots on every street plan and stay on the near bank',()=>{
  const seen=new Set();
  for(const [w,h] of [[480,300],[310,671],[310,336],[410,349],[653,270],[310,480]]){
    const world=expand(cityLayout(w,h)),plan=world.plan;
    seen.add(plan);
    const occupied=[...blocks(w,h,world),...places(world)];
    for(const [kind,[i,j]] of Object.entries(Districts.sites[plan])){
      assert.equal(Districts.site(plan,i,j),kind);
      assert.ok((i+j)%2===0&&i+j<world.river);
      assert.ok(!occupied.some(point=>point.i===i&&point.j===j),plan+' '+kind);
      const x=world.ox+i*world.pitch,y=world.oy+j*world.pitch/2;
      assert.ok(x>=55&&x<world.width-55&&y>=76&&y<=world.bottom,plan+' '+kind);
    }
  }
  assert.equal(seen.size,3);
});

test('Tea room framing keeps a valid tabletop and a visible master on phones and desktops',()=>{
  const env=vm.createContext({mode:'school',touchKeys:false,round:Math.round});
  vm.runInContext(src('mentor')+'\n'+src('tea-room'),env);
  for(const [W,H] of [[310,705],[310,480],[310,336],[365,336],[410,349],[480,300],[653,270]]){
    Object.assign(env,{W,H,touchKeys:H>=480});
    for(const step of ['school','explain','drill','check','mock','done','intro']){
      env.mode=step==='school'||step==='intro'?step:'lesson';
      const room=vm.runInContext('lesson={step:"'+step+'"};TeaRoom.layout()',env);
      for(const k of ['desk','scale','sill','cy','moonY','height','span'])assert.ok(Number.isFinite(room[k]),k);
      assert.ok(room.desk>0&&room.desk<=room.height);
      assert.ok(room.moonY<room.sill&&room.moonY>room.sky);
      if(step!=='intro'){
        assert.ok(room.cy-55*room.scale>30);
        assert.ok(room.span>64*room.scale);
      }
    }
  }
});

test('Li only sips at rest, raises a hand for the glasses, blinks and nods for a correct answer',()=>{
  const pose=vm.runInNewContext(src('hands')+'\n'+src('mentor')+'\nmentorPose',{round:Math.round});
  assert.equal(pose(4000).drink,1);assert.equal(pose(0).sip,0);
  assert.equal(pose(1695).blink,1);assert.equal(pose(7300).think,1);
  for(const state of ['teach','check','mock']){
    for(let t=0;t<9300;t+=35)assert.equal(pose(t,state,t).sip,0);
  }
  assert.equal(pose(0,'check',0).point,0);
  assert.equal(pose(0,'check',420).point,1);
  assert.equal(pose(0,'check',940).point,0);
  assert.equal(pose(0,'teach',930).point,1);
  assert.equal(pose(0,'check',2000,220).nod,1);
  assert.equal(pose(0,'check',2000,610).nod,0);
});
