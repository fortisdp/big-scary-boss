'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const Practice=require('./practice.js'),Progress=require('./progress.js');
const themes=require('./practice-music.js');
const {Session,rooms,days,status}=Practice;
const gates=s=>rooms.map((_,k)=>status(s,k));
function memory(){
  const data=new Map();
  return {getItem:key=>data.get(key),setItem:(key,v)=>data.set(key,v)};
}
test('Career saves migrate in place and either practice or advertising lessons open the next rooms',()=>{
  const db=memory(),old=Progress.migrate();
  delete old.practice;
  db.setItem('big-scary-boss-v2',JSON.stringify(old));
  const s=Progress.read(db);
  const first=['training','locked','locked'],second=['training','training','locked'];
  assert.deepEqual(gates(s),first);
  Progress.recordPractice(s,0,2,200,db);assert.deepEqual(gates(s),first);
  Progress.recordPractice(s,0,3,180,db);assert.deepEqual(gates(s),second);
  Progress.recordPractice(s,1,3,300,db);
  Progress.recordPractice(s,0,0,0,db);
  const restored=Progress.read(db);
  assert.deepEqual(restored.practice[0],{runs:3,best:3,score:200});
  assert.deepEqual(gates(restored),Array(3).fill('training'));
  assert.deepEqual(restored.lessons,old.lessons);assert.deepEqual(restored.interviews,old.interviews);
  const student=Progress.migrate();
  Progress.recordLesson(student,'ads',2,memory());
  assert.deepEqual(gates(student),second);
  Progress.recordLesson(student,'ads',0,memory());
  assert.deepEqual(gates(student),gates(restored));
  const preview=Progress.playtest();
  assert.deepEqual(gates(preview),gates(restored));
  Progress.recordPractice(preview,2,5,500,db);
  assert.deepEqual(Progress.read(db),restored);
});
test('Every metric has a definition, distinct options and a reason. No duplicate credit on repeated taps',()=>{
  const seen=new Set();
  for(let r=0;r<3;r++){
    const s=new Session(0,r);
    for(let i=0;i<5;i++){
      const q=s.task;
      seen.add(q.text);assert.ok(q.hint&&q.why&&q.items.includes(q.answer));
      assert.equal(new Set(q.items).size,3);
      for(const choice of q.items)assert.ok(Practice.metricNotes[choice],choice);
      s.advance();assert.equal(s.index,i);
      s.help=i===1;
      assert.equal(s.submit('invalid'),undefined);
      if(i===0)assert.equal(s.submit(q.items.find(v=>v!==q.answer)),false);
      else assert.equal(s.submit(q.answer),true);
      assert.equal(s.submit(q.answer),undefined);
      s.advance();
    }
    assert.equal(s.right,4);assert.equal(s.score,360);assert.ok(s.finished);
  }
  assert.equal(seen.size,15);
});
test('All calculation variants, including losses and fractional rates, can be entered on the keypad',()=>{
  let negative=false,fraction=false;
  for(let r=0;r<3;r++)for(let a=0;a<=20;a++){
    const s=new Session(1,r,()=>a/21);
    while(!s.finished){
      assert.ok(!s.input&&!s.help&&!s.checked);
      s.digit('.');s.digit('.');assert.equal(s.input,'0,');
      assert.equal(s.submit(),undefined);s.digit('Backspace');s.digit('Backspace');
      if(s.task.answer.startsWith('-'))negative=true;
      if(s.task.answer.includes(','))fraction=true;
      for(const c of s.task.answer.replace(',',a%2?',':'.'))s.digit(c);
      assert.equal(s.submit(),true,s.task.text+' '+s.task.answer);s.advance();
    }
    assert.equal(s.score,500);
  }
  assert.ok(negative&&fraction);
  const zero=new Session(1,1,()=>.25).tasks[4];assert.equal(zero.answer,'0');
  assert.equal(new Session(1,1,()=>0).tasks[4].answer,'-10');
});
test('The plotted data determine the max, minimum, steepest rise, point change and supported conclusion',()=>{
  for(let r=0;r<15;r++){
    const s=new Session(2,r);
    for(const [i,q] of s.tasks.entries()){
      const a=q.values;
      assert.equal(a.length,5);
      const changes=a.slice(1).map((n,j)=>n-a[j]);
      const expected=[days[a.indexOf(Math.max(...a))],days[a.indexOf(Math.min(...a))],
        days[changes.indexOf(Math.max(...changes))+1],String(a.at(-1)-a[0]),
        ['Продаж стало больше','Кликов стало больше','Заявок стало меньше'][r%3]][i];
      assert.equal(expected,q.answer);
      if(q.items)assert.equal(new Set(q.items).size,3);
      assert.equal(s.submit(expected),true);s.advance();
    }
    assert.ok(s.finished);assert.equal(s.score,500);
  }
});
test('Every workshop has its own playable looping arrangement',()=>{
  assert.equal(themes.length,4);
  assert.equal(new Set(themes.map(t=>t.slots*t.step*t.bars)).size,4);
  for(const t of themes){
    function notes(n){
      const events=[];
      t.arrange(n,(id,pitch,time,level,pan,delay)=>{
        assert.ok(['bass','chip','keys','cloud','plink','kick','snare','hat'].includes(id));
        assert.ok(Number.isInteger(pitch)&&time>0&&level>0&&level<.2&&Math.abs(pan)<=1&&delay>=0&&delay<t.step);
        events.push([id,pitch]);
      });
      return events;
    }
    const count=t.bars*t.slots;
    for(let n=0;n<count;n++)notes(n);
    assert.deepEqual(notes(count),notes(0));
  }
});
