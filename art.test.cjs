'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {cityLayout,blocks}=require('./city.js');
const {places}=require('./city-secrets.js');
const Districts=require('./districts.js');
global.round=Math.round;
const src=file=>fs.readFileSync(require.resolve('./'+file+'.js'),'utf8');

test('Civic buildings use free plots on every street plan and stay on the near bank',()=>{
  const seen=new Set();
  for(const [w,h] of [[480,300],[310,671],[310,336],[410,349],[653,270],[310,480]]){
    const world=cityLayout(w,h),plan=world.plan;
    seen.add(plan);
    const occupied=[...blocks(w,h,world),...places(world)];
    for(const [kind,[i,j]] of Object.entries(Districts.sites)){
      assert.equal(Districts.site(i,j),kind);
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
        // Li ends exactly at the painted edge of the table, so he never floats above it.
        const edge=vm.runInContext('tableTop(studyLayout().scale)*studyLayout().scale',env);
        assert.ok(Math.abs(edge-(room.desk-13))<.01,step);
        assert.ok(room.span>64*room.scale);
      }
    }
  }
});

test('The ginger cat stays on the tea table, clear of the book controls and lesson panel',()=>{
  const env=vm.createContext({round:Math.round});
  vm.runInContext(['hands','mentor','tea-room','tea-cat'].map(src).join('\n'),env);
  for(const [W,H] of [[310,705],[310,480],[310,336],[374,336],[410,349],[480,300],[480,270],[653,270]]){
    Object.assign(env,{W,H,touchKeys:H>=480});
    for(const step of ['school','course','explain','drill','check','mock','done']){
      env.mode=['school','course'].includes(step)?step:'lesson';
      const [room,spot]=vm.runInContext('lesson={step:"'+step+'"};[TeaRoom.layout(),TeaCat.spot(TeaRoom.layout())]',env);
      const {x,y,size}=spot;
      assert.ok(size>=.8&&x-35*size>=0);
      assert.ok(x+35*size<=room.span*2);
      assert.ok(y-41*size>=34);
      assert.ok(y+9*size<=room.cy+room.height);
    }
  }
});

test('Petting produces a stretch followed by a nap and a quiet wake-up',()=>{
  const cat=vm.runInNewContext(src('hands')+'\n'+src('tea-cat')+'\nTeaCat');
  for(const ms of [Infinity,0,260,1160,1720,2430,3100,10900]){
    const pose=cat.pose(531,ms,true,false);
    for(const key of ['lift','stretch','curl','breath','sway'])assert.ok(Number.isFinite(pose[key]));
  }
  assert.ok(cat.pose(0,320,false,false).lift>4);
  assert.equal(cat.pose(0,1510,false,false).stretch,1);
  assert.equal(cat.pose(0,4900,false,false).curl,1);
  assert.equal(cat.pose(0,11000,false,false).curl,0);
  const calm=cat.pose(0,1510,false,true);
  assert.ok(calm.blink&&!calm.stretch&&!calm.sway);
});

test('The purr uses the effects channel without taking over the mentor voice',()=>{
  const env=vm.createContext({});
  const sound=vm.runInContext(['pixels','voices','sound'].map(src).join('\n')+'\nnew OfficeAudio()',env);
  const voice=sound.voice={},effects=sound.effects={};
  let stopped=0;
  sound.ctx={
    currentTime:1,
    createBufferSource:()=>({start(){},connect(){},stop(){stopped++;}}),
    createGain:()=>({gain:{setTargetAtTime(){}},connect(destination){assert.equal(destination,effects);}})
  };
  sound.purr();assert.ok(!sound.cat);
  const recording=sound.bank.purr={};
  sound.muted=true;sound.purr();assert.ok(!sound.cat);
  sound.muted=false;sound.effectVolume=0;sound.purr();assert.ok(!sound.cat);
  sound.effectVolume=8;sound.purr();
  assert.equal(sound.cat.source.buffer,recording);
  sound.purr();assert.equal(stopped,1);
  sound.stopPurr();assert.equal(stopped,2);assert.equal(sound.voice,voice);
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

const {companies}=require('./content.js');
const {acting,officeHabits}=vm.runInNewContext(src('hands')+'\n({acting,officeHabits})',{round:Math.round});

test('Each company has a distinct recurring idle gesture and a short blink',()=>{
  const actions=new Set();
  for(const {art:id} of companies){
    const {start,duration,period,action}=officeHabits[id];
    actions.add(action);
    const peak=start+duration/2;
    assert.equal(acting(start,{id}).reach,0);
    assert.equal(acting(peak,{id}).reach,1);
    assert.equal(acting(period+peak,{id}).reach,1);
    assert.equal(acting(start+duration,{id}).reach,0);
    let closed=0;
    for(let t=0;t<period;t+=35){
      const pose=acting(t,{id});
      assert.ok(pose.reach>=0&&pose.reach<=1);
      if(pose.blink)closed+=35;
    }
    assert.ok(closed>=70&&closed<period*.15);
  }
  assert.equal(actions.size,companies.length);
});

test('A response releases the idle hand before the desk strike, point or welcome',()=>{
  for(const {art:id} of companies){
    const {start,duration}=officeHabits[id],t=start+duration/2;
    const pose=(gesture,gestureAge)=>acting(t,{id,gesture,gestureAge,[gesture]:true});
    assert.equal(pose('miss',180).reach,0);
    assert.equal(pose('miss',180).stand,0);
    assert.equal(pose('fired',700).reach,0);
    assert.equal(pose('fired',700).stand,1);
    assert.equal(pose('fired',700).thrust,1);
    for(const gesture of ['correct','hired']){
      assert.equal(pose(gesture,400).reach,0);
      assert.equal(pose(gesture,400).joy,1);
      assert.equal(pose(gesture,400).stand,0);
    }
    assert.equal(pose('correct',1550).joy,0);
    assert.equal(pose('hired',1550).joy,1);
  }
});

test('Reduced motion keeps a fixed pose and still communicates the interview result',()=>{
  for(const {art:id} of companies){
    for(const state of [{},{fired:true},{hired:true},{correct:true},{miss:true}]){
      const options={id,still:true,talking:true,...state};
      const pose=acting(0,options);
      assert.deepEqual(acting(3112,options),pose);
      assert.equal(pose.reach,0);
      assert.equal(pose.blink,false);
      assert.equal(pose.thrust,state.fired?1:0);
      assert.equal(pose.joy,state.correct||state.hired?1:0);
    }
  }
});
