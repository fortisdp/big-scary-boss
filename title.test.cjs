'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const score=require('./title-music.js');

test('Opening lands the logo, three shouted syllables and the controls in order',()=>{
  const {logo,syllables,buttons,leadIn,jaw}=score;
  assert.equal(logo.length,3);assert.equal(syllables.length,3);assert.equal(buttons.length,3);
  const times=[...logo,...syllables.flatMap(([t,len])=>[t,t+len]),...buttons,leadIn];
  assert.ok(times.every((t,i)=>t>(times[i-1]||0)));
  assert.ok(leadIn<3.5);
  for(const [start,len,,,,,amount] of syllables){
    assert.equal(jaw(start),0);
    assert.equal(jaw(start+len/2),amount);
    assert.ok(jaw(start+len)<.001);
  }
  assert.equal(jaw(buttons[0]),0);
});

test('Menu score has a bridge and returns to the first phrase after 32 bars',()=>{
  const beat=i=>{
    const hits=[];
    score.arrange(i,(...hit)=>hits.push(hit));
    return hits;
  };
  const length=score.bars*16;
  assert.equal(length,512);
  const music=Array.from({length},(_,i)=>beat(i));
  assert.notDeepEqual(music.slice(0,128),music.slice(256,384));
  for(const [i,hits] of music.entries()){
    assert.deepEqual(beat(i+length),hits);
    for(const [id,n,len,vol,pan,late] of hits){
      assert.ok(id&&Number.isFinite(n)&&len>0&&len<2);
      assert.ok(vol>0&&vol<=1&&Math.abs(pan)<=1);
      assert.ok(late>=0&&late<score.step);
    }
  }
});

// Exercise the opening controller without a DOM or an audio device.
function launch({blocked=false,muted=false,calm=false}={}){
  const events=[];
  const env={
    document:{createElement:()=>({})},clock:0,mode:'title',reduced:{matches:calm},
    audio:{muted,music:true,musicVolume:7,effectVolume:8,start(){
      this.ctx={state:blocked?'suspended':'running'};
    }},
    OpeningScore:{...score,create:()=>({
      start:intro=>events.push(intro?'intro':'loop'),
      stop:()=>events.push('stop'),update(){},get elapsed(){return env.clock/1000;}
    })},
    live:{},dirty:false,hover:'',announce(){},changeMode(mode){env.mode=mode;}
  };
  const title=vm.runInNewContext(fs.readFileSync(require.resolve('./title.js'),'utf8')+'\nTitleScreen',env);
  title.boot();
  const tick=ms=>{env.clock=ms;title.update();};
  return {title,env,events,tick};
}

test('Blocked audio waits for a gesture, then the sting continues into a single loop',()=>{
  const {title,env,tick,events}=launch({blocked:true});
  tick(500);
  assert.equal(title.phase,'waiting');assert.deepEqual(events,[]);
  env.audio.ctx.state='running';
  title.chooseItem('opening');
  assert.equal(title.phase,'opening');
  tick(4000);
  assert.equal(title.phase,'ready');assert.deepEqual(events,['intro']);
  title.chooseItem('replayOpening');
  title.chooseItem('opening');
  assert.equal(title.phase,'ready');
  assert.deepEqual(events,['intro','stop','intro','stop','loop']);
});

test('Muted users see a silent intro, reduced motion and city return go straight to controls',()=>{
  const silent=launch({muted:true});
  assert.equal(silent.title.phase,'opening');
  silent.tick(3600);assert.equal(silent.title.phase,'ready');assert.deepEqual(silent.events,[]);
  const calm=launch({calm:true});
  assert.equal(calm.title.phase,'ready');assert.deepEqual(calm.events,['loop']);
  const normal=launch();
  assert.equal(normal.title.phase,'opening');
  normal.title.enter();
  assert.equal(normal.title.phase,'ready');assert.deepEqual(normal.events,['intro','stop','loop']);
});
