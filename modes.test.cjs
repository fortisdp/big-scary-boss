'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const Modes=require('./modes.js'),Progress=require('./progress.js'),{companies}=require('./content.js');
const {stepOpen}=require('./practice.js'),{available}=require('./inquiry.js');
const open=save=>Object.keys(Modes.list).filter(id=>Modes.open(save,id));
const nowhere={getItem:()=>null,setItem(){}};
test('Every won company brings exactly one new way to train',()=>{
  const s=Progress.migrate(),all=['metrics','sums','charts','inquiry','archive'];
  assert.deepEqual(open(s),['metrics']);
  // Lessons alone open nothing new.
  for(let i=0;i<3;i++)Progress.recordLesson(s,'ads',i,nowhere);
  assert.deepEqual(open(s),['metrics']);
  companies.forEach((job,i)=>{
    for(let n=0;n<3;n++)Progress.recordLesson(s,job.id,n,nowhere);
    const before=open(s);
    Progress.recordWin(s,job.id,90,nowhere);
    const added=open(s).filter(id=>!before.includes(id)),news=Modes.unlockedBy(i+1);
    assert.deepEqual(added,all.slice(i+1,i+2));
    const {place,title,hint}=Modes.list[added[0]]||{};
    assert.deepEqual(news,added.length?{place,title,hint,news:i===3?'Новая полка в бюро':'Открылось новое место'}:undefined);
  });
  assert.equal(Modes.unlockedBy(0),undefined);
});
test('A mode that was already used stays open and stops being new',()=>{
  const s=Progress.migrate();
  s.practice[1].runs=1;s.inquiry[0]=1;
  assert.deepEqual(open(s),['metrics','sums','inquiry']);
  s.practice[1].runs=0;s.practice[7].runs=2;
  assert.ok(Modes.open(s,'sums'));
  s.interviews.ads.passed=s.interviews.social.passed=true;
  assert.deepEqual(Object.keys(Modes.list).filter(id=>Modes.fresh(s,id)),['charts']);
  // The bureau holds two modes, either of them marks the building.
  s.interviews.analytics.passed=true;
  assert.deepEqual([8,9,10,12].filter(place=>Modes.news(s,place)),[10,12]);
  s.archive[0]=2;assert.ok(!Modes.news(s,12));
});
test('The test link opens everything, a preview after N interviews opens what they have brought',()=>{
  const all=Object.keys(Modes.list),first={...Progress.migrate(),playtest:true,preview:true};
  assert.deepEqual(open(first),['metrics']);assert.ok(!Progress.complete(first));
  for(let n=1;n<=7;n++){
    const save=Progress.playtest(n),news=Modes.unlockedBy(n);
    assert.deepEqual(open(save),all.slice(0,n+1));
    if(news)assert.ok(Modes.news(save,news.place));
    // Steps and cases follow the usual rules until the campaign is complete.
    assert.equal(Progress.complete(save),n===7);
    assert.equal(stepOpen(save,1,2),n===7);assert.equal(available(save,'archive',5),n===7);
  }
  const save=Progress.playtest();
  assert.ok(Progress.recordCase(save,'archive',5,true));assert.equal(save.archive[5],2);
  // A real save with seven victories still climbs the steps one by one.
  const real={...Progress.playtest(),playtest:undefined};
  assert.ok(!stepOpen(real,1,1)&&!available(real,'inquiry',1));
  assert.equal(Progress.recordCase(real,'inquiry',1,true,nowhere),false);
});
test('An old save with a later company only still opens the earlier modes',()=>{
  const s=Progress.migrate([0,0,15]);
  assert.ok(s.interviews.analytics.passed);
  assert.deepEqual(open(s),['metrics','sums','charts','inquiry','archive']);
  assert.equal(Modes.condition('sums'),'После победы · '+companies[0].company);
});
