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
test('The story runs for 90 to 120 seconds and ends with the question that opens the lesson',()=>{
  assert.deepEqual(Story.acts.map((_,i)=>Story.shots.filter(s=>s.act===i).length),[5,9,2,6]);
  const ms=Story.shots.reduce((n,s)=>n+s.duration,0);
  assert.ok(ms>=90000&&ms<=120000);
  assert.match(Story.shots.at(-1).text,/Что такое клик/);
});
test('All story and exercise text has glyphs in the game font',()=>{
  const font=require('node:vm').runInNewContext(require('node:fs').readFileSync(require.resolve('./pixels.js'),'utf8')+'\nfont');
  const lines=[...Story.acts,...Story.shots.flatMap(s=>[s.speaker,s.text]),
    ...Story.quiz.flatMap(q=>[q.question,q.success,q.hint,...q.choices])];
  for(const ch of lines.join(''))assert.ok(font[ch],ch);
});
test('A saved scene resumes where the player stopped',()=>{
  const db=memory(),save=Progress.read(db);
  for(let index=0;index<Story.shots.length;index++){
    Progress.recordDay(save,{step:'film',index},db);
    const read=Progress.read(db);
    assert.deepEqual(read.firstDay,{step:'film',index});
    assert.ok(Story.pending(read.firstDay));
    assert.equal(Progress.status(read,'ads'),'lessons');
  }
});
test('A save from the retired return scenes leads straight to the interview',()=>{
  for(const index of [22,23,24]){
    const db=memory(),save=Progress.read(db);
    Progress.recordLesson(save,'ads',0,db);
    Progress.recordDay(save,{step:'return',index},db);
    const read=Progress.read(db);
    assert.deepEqual(read.firstDay,{step:'invited'});
    assert.ok(!Story.pending(read.firstDay));
    assert.equal(Progress.status(read,'ads'),'interview');
  }
});
test('The click question uses the numbers from the failed interview',()=>{
  assert.ok(companies[0].lessons[0].includes('CPC'));
  const [click,price]=Story.quiz;
  const [cost,clicks]=Story.shots[10].text.match(/\d+/g).map(Number);
  assert.equal(+click.choices[click.answer],clicks);
  assert.equal(parseInt(price.choices[price.answer]),cost/clicks);
  for(const task of Story.quiz)assert.ok(task.hint&&task.success);
});
test('The invitation after Li’s exercise never grants unstudied lessons',()=>{
  const db=memory(),save=Progress.read(db);
  Progress.recordDay(save,{step:'study'},db);
  assert.ok(!Story.ready(save,companies[0]));
  Progress.recordLesson(save,'ads',0,db);
  assert.ok(Story.ready(save,companies[0]));
  assert.ok(!Story.ready(save,companies[1]));
  Progress.recordDay(save,{step:'quiz',index:1},db);
  assert.equal(Progress.read(db).firstDay.index,1);
  assert.equal(Progress.status(save,'ads'),'lessons');
  Progress.recordDay(save,{step:'invited'},db);
  assert.equal(Progress.status(save,'ads'),'interview');
  Progress.recordWin(save,'ads',95,db);
  const restored=Progress.read(db);
  assert.deepEqual(restored.lessons.ads,[true,false,false]);
  assert.equal(restored.interviews.ads.bestAccuracy,95);
  assert.equal(restored.current,'social');
  assert.equal(Progress.status(restored,'social'),'lessons');
  assert.ok(Story.earned(restored.firstDay));
});
test('Old medals survive and incomplete or invalid saves cannot grant an invitation',()=>{
  for(const step of ['award','done']){
    const db=memory(),save=Progress.read(db);
    Progress.recordDay(save,{step},db);
    Progress.recordDay(save,{step:'skip'},db);
    assert.ok(Story.earned(Progress.read(db).firstDay));
    assert.equal(Progress.status(save,'ads'),'lessons');
  }
  for(const step of ['sign','desk','count','return'])
    assert.deepEqual(Story.restore({step,typed:1}),{step:'film',index:0});
  for(const index of [-1,1.5,22,Infinity])assert.equal(Story.restore({step:'film',index}).index,0);
  assert.equal(Story.restore({step:'abc'}),undefined);
  const db=memory(),save=Progress.read(db);
  Progress.recordDay(save,{step:'return',index:24},db);
  assert.equal(Progress.read(db).firstDay.step,'study');
  assert.equal(Progress.status(save,'ads'),'lessons');
});
test('The first lesson refers back to the interview without replacing other material',()=>{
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
