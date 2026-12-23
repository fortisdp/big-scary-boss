'use strict';
// The own tasks of the lessons, the sums and the cases of the interviews. Every figure
// is worked out here a second time.
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const Sheet=require('./sheet.js'),Formula=require('./formula.js'),Own=require('./own-tasks.js'),Sums=require('./exam-tasks.js');
const Cases=require('./exam-cases.js'),Skills=require('./skills.js'),Exam=require('./exam.js');
const {companies}=require('./content.js');
const kit=vm.runInNewContext(fs.readFileSync(require.resolve('./pixels.js'),'utf8')+'\n({font,measure})');
const random=(seed=11)=>()=>((seed=seed*16807%2147483647)/2147483647);
// Touch the cards and keys the way the recorded solution does.
function solve(sheet){
  const {path,cards}=sheet.task;
  for(const c of path){
    if('abcde'.includes(c))assert.ok(sheet.insert('abcde'.indexOf(c)),sheet.task.text+' '+c);
    else if('yz'.includes(c))assert.ok(sheet.insert(cards.length+'yz'.indexOf(c)),sheet.task.text+' '+c);
    else for(const key of c==='M'?['1','000']:[c])assert.ok(sheet.press(key),sheet.task.text+' '+sheet.formula.text+' '+key);
  }
}
const glyphs=text=>{for(const ch of text)assert.ok(kit.font[ch],ch+' in '+text);};
// All four sets of numbers behind every task of a book.
function each(book,check){
  for(let n=0;n<21;n++)for(const k of [0,1]){
    const seen=new Set();
    for(let set=0;set<4;set++){
      const q=book.build(n,k,()=>(set+.5)/4);
      seen.add(JSON.stringify(q.cards));check(q,n,k);
    }
    assert.equal(seen.size,4,n+' '+k);
  }
}
test('Eighty-four tasks are solved with their own cards and end in a round answer',()=>{
  const losses=new Set();
  for(const book of [Own,Sums])each(book,q=>{
    const s=new Sheet(q);
    assert.equal(s.way,'formula');assert.ok(q.cards.length>=2&&q.cards.length<=5,q.text);
    solve(s);
    assert.equal(s.next,'check',q.text);
    assert.equal(s.submit(),true,q.text+' '+s.formula.text+' = '+s.formula.value+', not '+q.answer);
    assert.ok(Math.abs(q.answer*100-Math.round(q.answer*100))<1e-6,q.text+' '+q.answer);
    // One advertisement loses money on purpose.
    if(q.answer<=0)losses.add(q.text);
    assert.ok(q.why.includes(Formula.format(Math.abs(q.answer))),q.why+' '+q.answer);
  });
  assert.equal(losses.size,1);
});
test('A usual mistake gets its own reply and is never the right answer',()=>{
  for(const book of [Own,Sums])each(book,q=>{
    assert.ok(q.traps.length,q.text);
    const seen=[];
    for(const [wrong,reply] of q.traps){
      assert.ok(Number.isFinite(wrong)&&reply,q.text);
      assert.ok(!Sheet.matches(wrong,q),q.text+' '+wrong+' is right');
      // A later trap may not hide behind an earlier one with another reply.
      assert.ok(!seen.some(([v,r])=>r!==reply&&Sheet.matches(wrong,{answer:v,unit:q.unit})),q.text+' '+wrong);
      seen.push([wrong,reply]);
      const s=new Sheet(q);
      if(wrong<0)continue;
      for(const c of String(wrong).replace('.',',').slice(0,9))s.press(c);
      if(Math.abs(s.formula.value-wrong)>.004)continue;
      assert.equal(s.submit(),false);assert.equal(s.trap,reply,q.text+' '+wrong);
    }
  });
});
test('Texts of the tasks fit their slips and use letters the font has',()=>{
  const texts=new Set();
  for(const book of [Own,Sums])each(book,q=>{
    glyphs([q.text,q.hint,q.why,q.unit,...q.traps.map(t=>t[1]),...q.cards.flatMap(c=>[c.name,c.unit])].join(' '));
    assert.ok(!/undefined|NaN|Infinity|  /.test(JSON.stringify(q)),q.text);
    assert.ok(q.text.length<=100,q.text);assert.ok(q.hint.length<=100,q.hint);assert.ok(q.why.length<=175,q.why.length+' '+q.why);
    for(const [,reply] of q.traps)assert.ok(reply.length<=80,reply);
    for(const {name} of q.cards)assert.ok(kit.measure(name,1,.25)<=82,name);
    texts.add(q.text);
  });
  assert.equal(texts.size,84);
});
test('The same numbers do not come twice in a row in the own tasks',()=>{
  const rand=random(5);
  for(let n=0;n<21;n++){
    let last;
    for(let i=0;i<12;i++){
      const q=Own.build(n,1,rand,last);
      if(last)assert.notEqual(JSON.stringify(q.cards),JSON.stringify(last.cards),q.text);
      last=q;
    }
  }
});
const num=s=>Number(String(s).replace(/[^\d,-]/g,'').replace(',','.'));
test('Sixty-three questions of the cases have one right option and a reply to the others',()=>{
  assert.equal(Cases.length,7);
  let longest=0,total=0;
  const titles=new Set();
  for(const level of Cases){
    assert.equal(level.length,3);
    for(const {title,line,brief,table,asks} of level){
      titles.add(title);
      glyphs([title,line,brief,table.heads.join(' '),...table.rows.flat()].join(' '));
      assert.ok(brief.length<=115,brief);assert.ok(line.length<=110&&line.endsWith('.'),line);
      for(const row of table.rows)assert.equal(row.length,table.heads.length+1,title);
      assert.equal(asks.length,3);
      for(const {text,items,why,replies} of asks){
        total++;
        assert.equal(new Set(items).size,3,text);assert.equal(replies.length,2);
        assert.ok(why&&replies.every(Boolean),text);
        glyphs([text,why,...items,...replies].join(' '));
        assert.ok(text.length<=95&&why.length<=140&&items.every(s=>s.length<=48)&&replies.every(s=>s.length<=80),text);
        if(items[0].length>Math.max(items[1].length,items[2].length))longest++;
      }
    }
  }
  assert.equal(titles.size,21);assert.equal(total,63);
  // The length of an option says nothing about it.
  assert.ok(longest<=total*.4,longest+' of '+total);
});
test('The figures of every case agree with its answers',()=>{
  const all=(level,k)=>{
    const {table,asks}=Cases[level-1][k-1],rows=table.rows.map(r=>r.slice(1).map(num));
    return {rows,right:asks.map(q=>num(q.items[0])),items:asks.map(q=>q.items.map(num)),why:asks.map(q=>q.why),asks};
  };
  const flat=text=>text.replace(/(\d)[ \u00a0](?=\d{3})/g,'$1');
  const has=(text,...parts)=>{for(const v of parts)assert.ok(flat(text).includes(flat(Formula.format(v))),text+' lacks '+v);};
  let c=all(1,1);
  has(c.why[0],c.rows[1][0]/c.rows[1][2],c.rows[0][0]/c.rows[0][2]);assert.equal(c.rows[0][2]/c.rows[0][1],1/4);
  assert.equal(c.rows[0][0]/c.rows[0][1],50);assert.equal(c.rows[1][0]/c.rows[1][1],75);
  c=all(1,2);
  has(c.why[0],c.rows[0][0]*c.rows[0][1]/c.rows[0][2],c.rows[1][0]*c.rows[1][1]/c.rows[1][2]);assert.equal(c.rows[1][1]/c.rows[0][1],4);
  c=all(1,3);
  has(c.why[0],c.rows[0][0]*c.rows[0][1]/c.rows[0][2],c.rows[1][0]*c.rows[1][1]/c.rows[1][2]);
  c=all(2,1);
  assert.deepEqual(c.rows.map(([sent,open,click])=>[open/sent,click/open]),[[.2,.15],[.3,.1]]);assert.equal(c.rows[0][1]-c.rows[1][1],100);
  c=all(2,2);
  assert.deepEqual(c.rows.map(([reach,likes])=>likes/reach),[.08,.06]);assert.equal(c.rows[0][0]/c.rows[1][0],6.25);assert.ok(c.rows[1][2]/c.rows[0][2]>4.7);
  c=all(2,3);
  assert.deepEqual(c.rows.map(([,mau,dau])=>dau/mau),[.3,.2]);assert.equal(c.rows[0][2],c.rows[1][2]);assert.equal(c.rows[1][0]/c.rows[0][0],4);
  assert.equal(c.rows[1][1]/c.rows[0][1],1.5);assert.equal(.3*30,9);assert.equal(.2*30,6);
  c=all(3,1);
  const orders=k=>c.rows.reduce((sum,r)=>sum+r[k]*r[2]/100,0),guests=k=>c.rows.reduce((sum,r)=>sum+r[k],0);
  assert.deepEqual([orders(0),orders(1),orders(0)/guests(0),orders(1)/guests(1)],[100,140,.05,.035]);
  assert.equal(c.rows[1][1]-c.rows[1][0],2000);assert.equal(c.rows[1][1]/c.rows[1][0],3);
  c=all(3,2);
  assert.deepEqual(c.rows.map(([,cart,ship,paid])=>[ship/cart,paid/ship]),[[.5,.8],[.3,.8]]);
  assert.deepEqual(c.items[2],[1000*.5*.8-240,200,400]);
  c=all(3,3);
  assert.equal(200*c.rows[0][1]/100*c.rows[0][2],90000);assert.equal(200*c.rows[1][1]/100*c.rows[1][2],2400);assert.equal(c.rows[1][0]/c.rows[0][0],15);assert.equal(3000*.01,30);
  c=all(4,1);
  const left=c.rows.map(([roas,margin,ads])=>ads*roas/100*margin/100-ads);
  assert.deepEqual(left,[-20000,50000]);assert.equal(100/c.rows[0][1]*100,500);
  assert.equal(2*.2,.4);assert.equal(1.2*.2,.24);
  c=all(4,2);
  assert.deepEqual(c.rows.map(([g,o,cr])=>o/g*100===cr),[true,true]);assert.equal(Math.round((62/50-1)*100),24);
  {
    // Two equal pages at 5.6%: how often a gap of 12 orders or more appears in a thousand visits each.
    const p=112/2000,z=12/1000/Math.sqrt(2*p*(1-p)/1000),tail=x=>{const t=1/(1+.3275911*x),e=Math.exp(-x*x);return (((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*e;};
    const chance=tail(z/Math.SQRT2);assert.ok(chance>.2&&chance<.3,String(chance));
    // The plan: enough guests to notice a rise from 5% to 6.2%, 95% confidence and 80% power.
    const size=(1.96*Math.sqrt(2*p*(1-p))+.8416*Math.sqrt(.05*.95+.062*.938))**2/.012**2;
    assert.ok(size>5700&&size<5800,String(size));
  }
  c=all(4,3);
  assert.equal(c.rows[0][1]/c.rows[0][0],.86);assert.equal((c.rows[0][1]+c.rows[1][1])/c.rows[0][0],1.08);assert.equal(c.rows[0][0]-c.rows[0][1],70000);
  c=all(5,1);
  assert.deepEqual(c.rows.map(([cost,,more])=>cost/more),[2500,1250]);assert.equal(c.rows[0][0]/c.rows[0][1],500);assert.equal(c.rows[0][1]-c.rows[0][2],80);
  c=all(5,2);
  assert.deepEqual([50000/c.rows[0][1],40000/c.rows[1][1],50000/c.rows[0][0],40000/c.rows[1][0]],[5000,1000,5,20]);assert.equal(25000/10,2500);
  c=all(5,3);
  assert.equal((200000-150000)/(700-650),1000);assert.equal(Math.round(200000/700),286);assert.equal(Math.round((150000-100000)/(650-500)),333);assert.equal(100000/500,200);
  c=all(6,1);
  const [cac,month,life,cash]=c.rows.map(r=>r[0]);
  assert.equal(life*month-cac,1000);assert.equal(cac/month,4);assert.equal(300*cac,cash);assert.equal(300*month,150000);assert.ok(cash-300*cac+300*month<300*cac);
  c=all(6,2);
  assert.deepEqual(c.rows.map(([price,cost,sold])=>(price-cost)*sold),[200000,160000]);assert.equal(200000/(800-600),1000);assert.equal(500*1.2,600);assert.equal(500000/800,625);assert.equal(1000*.7-600,100);
  c=all(6,3);
  assert.deepEqual(c.rows.map(([a,b])=>b/a),[1.2,1.1]);assert.equal(c.rows[1][0]/c.rows[0][0],2);assert.ok(c.rows.every(([a,b])=>b-a===80));
  c=all(7,1);
  for(const [price,sold,profit] of c.rows)assert.equal((price-60)*sold,profit);
  assert.equal(400000/(80-60),20000);assert.equal(10000*100/80,12500);assert.equal(340000-200000,140000);
  c=all(7,2);
  assert.deepEqual(c.rows.map(([chance,win,cost])=>chance*win/100-cost),[-500000,700000,-70000]);assert.ok(200000<250000);
  c=all(7,3);
  assert.deepEqual(c.rows.map(([cpa,share])=>Math.round(cpa/share*100)),[1250,889]);assert.equal(Math.round(1100/.9),1222);
});
test('Twenty-one skills follow the lessons, and marks come from work alone',()=>{
  const Progress=require('./progress.js');
  assert.equal(Skills.list.length,21);
  for(const {title,can,n} of Skills.list){glyphs(title+can);assert.ok(title.length<=18,title);assert.ok(can.length<=70,can);assert.equal(Skills.at(Skills.list[n].level,Skills.list[n].lesson),n);}
  assert.equal(Skills.home(companies,'PPC'),0);assert.equal(Skills.home(companies,'GDPR'),20);assert.equal(Skills.home(companies,'XX'),-1);
  const nowhere={setItem(){}},s=Progress.migrate();
  assert.equal(Skills.ready(s),0);assert.equal(Skills.station(s,0),'words');
  assert.ok(Progress.recordWords(s,0,nowhere));assert.ok(!Progress.recordWords(s,0,nowhere));
  assert.equal(Skills.mark(s,0),1);assert.equal(Skills.station(s,0),'task');assert.equal(s.lessons.ads[0],false);
  assert.ok(!Progress.recordOwn(s,1,nowhere),'an own task needs its words');
  assert.ok(Progress.recordOwn(s,0,nowhere));assert.equal(Skills.mark(s,0),2);assert.ok(s.lessons.ads[0]);
  assert.equal(Skills.lesson(s),1);assert.equal(Skills.advice(s,0),'chapter');assert.equal(Skills.advice(s,3),'locked');
  for(const n of [1,2]){Progress.recordWords(s,n,nowhere);Progress.recordOwn(s,n,nowhere);}
  assert.equal(Progress.status(s,'ads'),'interview');assert.equal(Skills.advice(s,0),'interview');
  Progress.recordWin(s,'ads',90,nowhere);Progress.recordProof(s,[0,2],1,true,nowhere);
  assert.deepEqual([0,1,2].map(n=>Skills.mark(s,n)),[3,2,3]);assert.equal(s.cases[1],2);
  Progress.recordProof(s,[],1,false,nowhere);assert.equal(s.cases[1],2);
  assert.equal(Skills.lesson(s),3);assert.equal(Skills.ready(s),Math.floor(8/4/38*100));
  assert.equal(Skills.ready(Progress.playtest()),100);
});
// Everything a lesson asks for, without the screens.
const learn=(Progress,s,n)=>{Progress.recordWords(s,n,{});Progress.recordOwn(s,n,{});};
test('Lessons skipped on the first day return one at a time on the way to the next companies',()=>{
  const Progress=require('./progress.js'),Story=require('./hiring-story.js'),s=Progress.migrate();
  learn(Progress,s,0);Progress.recordDay(s,{step:'invited'},{});
  assert.equal(Progress.status(s,'ads'),'interview');
  Progress.recordWin(s,'ads',90,{});Progress.recordProof(s,[0],0,true,{});
  const note=level=>Story.advice(s,companies,companies[level],Progress.status(s,companies[level].id));
  assert.deepEqual(Skills.debts(s,1),[1]);assert.equal(Skills.lesson(s),1);assert.equal(Skills.lesson(s,1),3);
  assert.equal(note(1).text,'До собеседования четыре урока у Мастера Ли. Начни с темы «Реклама», она не закончена.');
  glyphs(note(1).text);
  learn(Progress,s,1);
  assert.deepEqual(Skills.debts(s,1),[]);assert.equal(Skills.lesson(s),3);assert.match(note(1).text,/три урока темы «Аудитория»/);
  // The debt never closes an interview that is ready.
  for(const n of [3,4,5])learn(Progress,s,n);
  assert.equal(Progress.status(s,'social'),'interview');assert.equal(Skills.lesson(s),-1);
  Progress.recordWin(s,'social',90,{});Progress.recordProof(s,[3,5],3,true,{});
  assert.deepEqual(Skills.debts(s,2),[2]);assert.equal(Skills.lesson(s),2);
  // Nobody has to pay twice: with all lessons done the list is empty for good.
  learn(Progress,s,2);
  for(let level=2;level<7;level++)assert.deepEqual(Skills.debts(s,level),[]);
});
test('The next boss asks for skills that no boss has seen at work',()=>{
  const Progress=require('./progress.js'),s=Progress.playtest(2);
  assert.deepEqual(Skills.unproven(s,2),[]);
  for(const n of [1,2,4])s.skills[n].proven=false;
  assert.deepEqual(Skills.unproven(s,2),[1,2]);assert.deepEqual(Skills.unproven(s,1),[1,2]);assert.deepEqual(Skills.unproven(s,0),[]);
  s.skills[1].own=false;assert.deepEqual(Skills.unproven(s,2),[2,4]);
  const g=new Exam(companies,2,{random:random(3),past:Skills.unproven(s,2)});
  assert.deepEqual(g.sums,[6,7,8,2,4]);
});
