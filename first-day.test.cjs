'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const Story=require('./first-day.js');
const Progress=require('./progress.js');
const {companies}=require('./content.js');
const Practice=require('./practice.js');

function memory(){
  const map=new Map();
  return {getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
}
test('First day teaches the first lesson CPC and compares prices rather than totals',()=>{
  const {terms,lessons}=companies[0];
  assert.ok(lessons[0].includes(Story.code));
  assert.equal(terms[Story.code].full.split(' ').map(a=>a[0]).join(''),Story.code);
  assert.deepEqual(Story.ads.map(row=>row.map(Story.price)),[[10,20],[20,15]]);
  assert.equal(Story.price(Story.example),15);
});
for(const trial of [true,false])test('Playable first day with reload at every action, trial = '+trial,()=>{
  const db=memory();
  let save=Progress.read(db);
  const original=JSON.stringify(save);
  let state=Story.restore({step:'bus'});
  function play(id,step){
    assert.ok(Story.options(state).includes(id),state.step+' '+id);
    const result=Story.turn(state,id);
    if(!step){
      assert.ok(result.hint);assert.equal(result.day,undefined);return;
    }
    assert.equal(result.day.step,step);
    Progress.recordDay(save,result.day,db);
    save=Progress.read(db);
    state=save.firstDay;
    assert.deepEqual(state,result.day);
    assert.equal(Story.pending(state),step!=='done');
    assert.equal(Story.earned(state),['award','done'].includes(step));
  }
  play('next','interview');
  play(trial?'cat':'pot','offer');
  assert.equal(state.trial,trial);
  if(trial)play('next','desk');
  play('next','tea');play('next','count');
  play('30');play('10');play('15','sign');
  for(const [index,ch] of [...Story.code].entries()){
    play('K');assert.equal(state.typed,index);
    play(ch,'sign');assert.equal(state.typed,index+1);
  }
  play('next','return');play('cat');play('pot','orders');
  play('yes');play('sales','award');play(trial?'lesson':'city','done');
  Progress.recordDay(save,{step:'skip'},db);
  assert.equal(Story.earned(Progress.read(db).firstDay),true);
  const {firstDay,...rest}=save;
  assert.equal(JSON.stringify(rest),original);
  assert.equal(Progress.status(save,'ads'),'lessons');
});
test('Invalid checkpoints and stale button events cannot skip a challenge',()=>{
  for(const row of [null,0,{}, {step:'other'}, {step:'desk',trial:false}])assert.equal(Story.restore(row),undefined);
  for(const typed of [4,-2,1.7,'2'])assert.equal(Story.restore({step:'sign',typed}).typed,0);
  for(const step of ['interview','sign','count','return','orders','award','skip','done']){
    assert.equal(Story.turn(Story.restore({step}),'next'),undefined);
  }
});
test('The first lesson refers back to the commission without replacing other material',()=>{
  const job=companies[0],won={step:'done'};
  for(const code of job.lessons[0]){
    const l={job,number:0,code,term:job.terms[code]};
    assert.notEqual(Story.exampleFor(won,l),l.term.example);
    assert.equal(Story.exampleFor({step:'skip'},l),l.term.example);
    assert.equal(Story.exampleFor(won,{...l,number:1}),l.term.example);
  }
});
test('Skipping and both test modes preserve campaign progress and practice locks',()=>{
  const db=memory(),player=Progress.read(db);
  Progress.recordLesson(player,'ads',0,db);
  Progress.recordDay(player,{step:'skip'},db);
  const original=Progress.read(db);
  assert.ok(!Story.pending(original.firstDay));
  assert.equal(original.lessons.ads[0],true);
  const preview={...Progress.migrate(),playtest:true,preview:true};
  assert.equal(Practice.status(preview,1),'locked');
  assert.equal(Practice.status(Progress.playtest(),1),'training');
  for(const save of [preview,Progress.playtest()]){
    Progress.recordDay(save,{step:'award'},db);
    Progress.recordLesson(save,'ads',2,db);
    assert.deepEqual(Progress.read(db),original);
  }
});
