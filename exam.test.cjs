'use strict';
// Three parts of an interview, the save behind the skills and the days of repetition.
const test=require('node:test'),assert=require('node:assert/strict');
const Exam=require('./exam.js'),Review=require('./review.js'),Progress=require('./progress.js'),Skills=require('./skills.js');
const {companies}=require('./content.js'),Cases=require('./exam-cases.js');
const random=(seed=11)=>()=>((seed=seed*16807%2147483647)/2147483647);
const nowhere={setItem(){}};
function words(g){while(!g.part){for(const c of g.question.letters)g.type(c);g.advance();}}
function sum(g){
  const {sheet:s}=g,q=s.task;
  if(s.way==='choice')return g.submit(q.answer);
  for(const c of q.path){
    if('abcde'.includes(c))s.insert('abcde'.indexOf(c));
    else if('yz'.includes(c))s.insert(q.cards.length+'yz'.indexOf(c));
    else for(const key of c==='M'?['1','000']:[c])s.press(key);
  }
  return g.submit();
}
const wrong=g=>{
  const {sheet:s}=g;
  if(s.way==='choice')return g.submit(s.task.items.find(v=>v!==s.task.answer&&!g.out.includes(v)));
  s.press('C');for(const c of '777')s.press(c);
  return g.submit();
};
// Guess on until the boss has had enough. A question leaves two wrong options at most.
function lose(g){
  for(let i=0;i<20&&g.phase!=='fired';i++){
    if(g.phase!=='sheet')g.advance();
    else if(g.out.length===2)sum(g);else wrong(g);
  }
  assert.equal(g.phase,'fired');
}
test('An interview goes from words to sums and then to a case',()=>{
  companies.forEach((company,level)=>{
    const g=new Exam(companies,level,{random:random(level+3)}),codes=g.job.questions.map(q=>q.code);
    assert.equal(codes.length,level?7:6);assert.equal(new Set(codes).size,codes.length);
    company.lessons.forEach(row=>assert.equal(row.filter(code=>codes.includes(code)).length,2));
    if(level){
      const old=codes.filter(code=>!company.terms[code]);
      assert.equal(old.length,1);assert.notEqual(codes[0],old[0]);
      assert.ok(Skills.home(companies,old[0])<3*level);assert.ok(g.job.terms[old[0]].full);
    }
    assert.equal(g.total,codes.length);
    words(g);
    assert.deepEqual([g.part,g.phase,g.total],[1,'brief',3]);
    for(let i=0;i<3;i++){
      g.advance();assert.equal(g.phase,'sheet');assert.equal(g.skill,3*level+i);assert.equal(g.place,i);
      assert.equal(sum(g),'solved');assert.equal(g.submit(),undefined);
    }
    g.advance();assert.deepEqual([g.part,g.phase],[2,'brief']);
    const {asks}=Cases[level][0];
    for(const q of asks){g.advance();assert.equal(g.sheet.task.text,q.text);assert.equal(sum(g),'solved');}
    assert.equal(g.advance(),'hired');assert.equal(g.phase,'hired');
    assert.deepEqual(g.right,[codes.length,3,3]);assert.deepEqual(g.proof,[0,1,2].map(i=>3*level+i));
    assert.equal(g.accuracy,100);assert.equal(g.studyNumber,3*level);
    g.advance();assert.equal(g.phase,'hired');
  });
});
test('Old skills are asked after the new ones and count in the result',()=>{
  const g=new Exam(companies,1,{random:random(8),past:[1]});
  words(g);assert.equal(g.total,4);
  for(let i=0;i<4;i++){g.advance();if(i===3){assert.equal(g.skill,1);wrong(g);}sum(g);}
  g.advance();assert.equal(g.part,2);assert.equal(g.total,3);assert.deepEqual(g.proof,[3,4,5]);
  for(let i=0;i<3;i++){g.advance();sum(g);}
  assert.equal(g.advance(),'hired');assert.equal(g.accuracy,Math.round((100+75+100)/3));
});
test('A mistake costs patience, names its reason and never shows the answer',()=>{
  const g=new Exam(companies,0,{random:random(9)});
  words(g);g.advance();
  assert.equal(g.mood,3);
  assert.equal(wrong(g),'miss');assert.equal(g.mood,1);assert.equal(g.phase,'sheet');assert.ok(g.reply);
  // The formula stays on the screen to be mended.
  assert.equal(g.sheet.formula.text,'777');g.sheet.press('C');
  const score=g.score;
  assert.equal(sum(g),'solved');assert.equal(g.score,score+150);assert.equal(g.mood,1);assert.deepEqual(g.proof,[]);
  g.advance();sum(g);assert.equal(g.mood,2);assert.deepEqual(g.proof,[1]);
  g.advance();wrong(g);assert.equal(g.mood,0);wrong(g);assert.equal(g.mood,-2);
  assert.equal(wrong(g),'fired');assert.equal(g.mood,-3);assert.equal(g.phase,'fired');assert.equal(g.skill,2);
  assert.equal(g.submit(),undefined);
});
test('In a case every wrong decision is explained and crossed out',()=>{
  const g=new Exam(companies,3,{random:random(4)});
  words(g);g.advance();for(let i=0;i<3;i++){sum(g);g.advance();}
  g.advance();
  const {asks}=Cases[3][0],first=wrong(g);
  assert.equal(first,'miss');assert.equal(g.out.length,1);
  assert.equal(g.reply,asks[0].replies[asks[0].items.indexOf(g.out[0])-1]);
  assert.equal(g.submit('Чужой ответ'),undefined);
  assert.equal(sum(g),'solved');assert.equal(g.right[2],0);
  g.advance();assert.deepEqual(g.out,[]);
  sum(g);g.advance();sum(g);g.advance();
  assert.equal(g.phase,'hired');assert.equal(g.right[2],2);assert.ok(g.accuracy<100&&g.accuracy>80);
});
test('After a failure only that part starts anew, with other numbers and another case',()=>{
  const g=new Exam(companies,1,{random:random(21),seen:[0,0,0,2,0,1]});
  assert.equal(g.studyNumber,4,'an unsolved case comes first');
  words(g);g.advance();sum(g);g.advance();
  const before=g.sheet.task.text;
  lose(g);
  g.retry();assert.deepEqual([g.part,g.phase,g.mood],[1,'brief',0]);assert.deepEqual(g.proof,[]);
  g.advance();sum(g);g.advance();assert.notEqual(g.sheet.task.text,before);
  sum(g);g.advance();sum(g);g.advance();g.advance();
  lose(g);
  assert.equal(g.skill,4);g.retry();
  assert.equal(g.studyNumber,5);assert.equal(g.phase,'brief');
  const w=new Exam(companies,0,{random:random(2)}),letters=w.question.letters;
  for(const c of '!!!')w.type(c);
  assert.equal(w.phase,'fired');assert.ok(w.solution);w.retry();
  assert.deepEqual([w.phase,w.mood,w.pos,w.question.letters],['typing',0,0,letters]);
});
test('The invitation of the first day asks only what the first lesson taught',()=>{
  const g=new Exam(companies,0,{random:random(5),early:true});
  assert.deepEqual(new Set(g.job.questions.map(q=>q.code)),new Set(companies[0].lessons[0]));
  words(g);assert.equal(g.total,1);g.advance();assert.equal(g.skill,0);sum(g);g.advance();
  assert.equal(g.study.title,'Две афиши');
  for(let i=0;i<3;i++){g.advance();sum(g);}
  assert.equal(g.advance(),'hired');assert.equal(g.accuracy,100);assert.deepEqual(g.proof,[0]);
});
test('A word or a skill waits longer after each success and returns tomorrow after a slip',()=>{
  const s=Progress.migrate();
  Progress.recordWords(s,0,nowhere);Review.learn(s,companies[0].lessons[0],100);
  assert.deepEqual(Review.due(s,100),{words:[],skills:[]});assert.equal(Review.wait(s,100),1);
  assert.equal(Review.due(s,101).words.length,5);
  let day=101;
  for(const pause of [3,7,21,60,60]){
    Review.answer(s,'PPC',true,day);assert.equal(s.deck.PPC[1],day+pause);
    // Coming back early does not hurry the card.
    Review.answer(s,'PPC',true,day+pause-1);assert.equal(s.deck.PPC[1],day+pause);
    day+=pause;
  }
  Review.answer(s,'PPC',false,day);assert.deepEqual(s.deck.PPC,[0,day+1]);
  Review.answer(s,'XYZ',true,day);assert.equal(s.deck.XYZ,undefined);
  // A skill without its own task has nothing to repeat yet.
  Review.answer(s,0,false,day);assert.equal(s.skills[0].due,0);
  Progress.recordOwn(s,0,nowhere);Review.start(s,0,day);assert.deepEqual([s.skills[0].box,s.skills[0].due],[0,day+1]);
  Review.answer(s,0,true,day+1);Review.answer(s,0,true,day+4);assert.equal(s.skills[0].box,2);
  Progress.recordProof(s,[0],0,true,nowhere);assert.equal(Skills.mark(s,0),4);
  Review.answer(s,0,false,day+11);assert.equal(Skills.mark(s,0),3);
});
test('Old lessons come back a few words a day, and one evening is short',()=>{
  const s=Progress.playtest(2);s.deck={};
  for(const row of s.skills)Object.assign(row,{own:false,proven:false,box:0,due:0});
  assert.equal(Review.adopt(s,companies,500),6);assert.equal(Review.adopt(s,companies,500),0);
  for(let k=0;k<6;k++)assert.equal(Review.due(s,500+k).words.length,5*(k+1));
  const {words:list,skills}=Review.session(s,505);
  assert.equal(list.length,5);assert.deepEqual(skills,[]);
  assert.ok(list.every(code=>companies[0].lessons[0].includes(code)),'the longest waiting come first');
  assert.equal(Review.today(Date.UTC(2026,11,23,12)),Math.floor(Date.UTC(2026,11,23,12)/864e5-new Date(Date.UTC(2026,11,23,12)).getTimezoneOffset()/1440));
});
test('Marks survive a reload, an old save loses nothing and damaged data stays harmless',()=>{
  let kept;
  const storage={getItem:()=>kept,setItem:(_,v)=>{kept=v;}};
  const s=Progress.read(storage);
  Progress.recordWords(s,0,storage);Review.learn(s,['PPC'],9);Progress.recordOwn(s,0,storage);Progress.recordProof(s,[0],2,false,storage);
  const back=Progress.read(storage);
  assert.deepEqual(back.skills,s.skills);assert.deepEqual(back.deck,{PPC:[0,10]});assert.deepEqual(back.cases,s.cases);
  // A save from before the skills: finished lessons stay finished, their tasks are ahead.
  kept=JSON.stringify({lessons:{ads:[true,true,true],social:[true,false,false]},interviews:{ads:{passed:true,bestAccuracy:97}}});
  const old=Progress.read(storage);
  assert.equal(Progress.status(old,'ads'),'passed');assert.equal(Progress.status(old,'social'),'lessons');
  assert.deepEqual(old.skills.slice(0,5).map(r=>[r.words,r.own,r.proven]),[[true,false,false],[true,false,false],[true,false,false],[true,false,false],[false,false,false]]);
  assert.equal(Skills.station(old,0),'');assert.equal(Skills.lesson(old),4);
  kept=JSON.stringify({lessons:{},interviews:{},skills:[{box:9,due:-4,own:'yes'},null,7],cases:[5,'x'],deck:{PPC:[7,1.5],'<b>':[1,1],CPC:3}});
  const odd=Progress.read(storage);
  assert.deepEqual(odd.skills[0],{words:false,own:false,proven:false,box:0,due:0});assert.deepEqual(odd.cases.slice(0,2),[0,0]);assert.deepEqual(odd.deck,{PPC:[0,0]});
});
