'use strict';
// The harder steps of the three rooms. Every answer is worked out here a second time.
const test=require('node:test'),assert=require('node:assert/strict');
const Practice=require('./practice.js'),Formula=require('./formula.js'),Trends=require('./trends.js');
const {Session}=Practice;
const font=require('node:vm').runInNewContext(require('node:fs').readFileSync(require.resolve('./pixels.js'),'utf8')+'\n({font,measure})');
const close=(a,b,msg)=>assert.ok(Math.abs(a-b)<=1e-6*Math.max(1,Math.abs(b)),msg+' '+a+' '+b);
const num=s=>Number(String(s).replace(/[^\d,-]/g,'').replace(',','.'));
// Enough random starts to meet every set of numbers behind a task.
function sweep(kind,step,check){
  let seed=11;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let round=0;round<60;round++)for(let runs=0;runs<3;runs++){
    const s=new Session(kind,runs,rand,step);
    s.tasks.forEach((q,i)=>check(q,i,(i+runs)%3,s));
  }
}
test('Every task has a text, a hint, a reason and glyphs for all its letters',()=>{
  for(let kind=0;kind<3;kind++)for(const step of [1,2]){
    const seen=new Set();
    sweep(kind,step,q=>{
      seen.add(q.text);
      assert.ok(q.text&&q.hint&&q.why,q.text);
      assert.ok(!/undefined|NaN|Infinity/.test(JSON.stringify(q)),q.text);
      for(const ch of JSON.stringify(q).replace(/["{}\[\]_]/g,''))assert.ok(font.font[ch],ch+' in '+q.text);
      if(q.items){assert.equal(new Set(q.items).size,3);assert.ok(q.items.includes(q.answer));}
    });
    assert.ok(seen.size>=15,kind+' '+step);
  }
});
test('Each budget task is solved on the calculator with its own cards',()=>{
  // Letters are the data cards, y and z the two drafts that the equals key fills.
  const ways=[[
    ['a÷b×M×c×d','a÷b×c','a÷b×M÷c'],
    ['a÷c×b','a÷c×b','a÷c÷b×d'],
    ['a×b','a×b','1÷a'],
    ['a÷b×c','a-b=÷c','a÷c-a÷b'],
    ['a×b-c-d','b-c=Ca÷y','a-b=Ca-a×c-b=Cy÷z']
  ],[
    ['a×b÷c','a×b×c×d','a×b×c'],
    ['a÷b÷c','a×b×c','a+b=÷c=Cd÷z'],
    ['a-b=Cc÷y','a-b=×c-d','b÷a'],
    ['a×b+c×d','a+c=Cb+d=Cy÷z','a×b+c×d=Ca+c=Cy÷z'],
    ['a×b×b×b','a-b+c=÷a','a×c×d']
  ]];
  for(const step of [1,2])sweep(1,step,(q,i,v)=>{
    const s=new Session(1,0,()=>0,step);s.tasks[0]=q;
    assert.ok(q.cards.length>=1&&q.cards.length<=4);
    for(const c of ways[step-1][i][v]){
      if('abcd'.includes(c))assert.ok(s.insert('abcd'.indexOf(c)),q.text);
      else if('yz'.includes(c))assert.ok(s.insert(q.cards.length+'yz'.indexOf(c)),q.text);
      else for(const key of c==='M'?['1','000']:[c])assert.ok(s.press(key),q.text+' '+s.formula.text+' '+key);
    }
    assert.equal(s.submit(),true,q.text+' '+s.formula.text+' = '+s.formula.value+', not '+q.answer);
    // Round answers only, the explanation ends in the same number.
    assert.ok(Math.abs(q.answer*100-Math.round(q.answer*100))<1e-6,q.text+' '+q.answer);
    assert.ok(q.why.includes(Formula.format(q.answer)),q.why);
    for(const {name} of q.cards)assert.ok(font.measure(name,1,.25)<=82,name);
  });
});
test('A formula stays editable, an unfinished one is not checked and a wrong one is',()=>{
  const s=new Session(1,0,()=>0,1),q=s.task;
  assert.equal(s.way,'formula');
  s.insert(0);s.press('÷');assert.equal(s.submit(),undefined);
  s.insert(1);assert.ok(s.press('='));assert.equal(s.drafts.length,1);
  s.press('C');assert.equal(s.submit(),undefined);
  assert.equal(s.insert(9),false);
  s.insert(q.cards.length);assert.equal(s.submit(),false);
  assert.equal(s.press('1'),false);assert.equal(s.insert(0),false);
  s.advance();assert.ok(s.formula.empty&&!s.drafts.length);
  // The two drafts take turns, so the older one gives way.
  for(const n of ['1','2','3']){s.press('C');s.press(n);s.press('+');s.press('1');s.press('=');}
  assert.deepEqual(s.drafts,[4,3]);
});
test('A share is accepted as 0,8 and as 80%',()=>{
  const share=new Session(1,0,()=>0,2).tasks[2];
  assert.equal(share.unit,'%');assert.equal(share.answer,80);
  const typed=keys=>{const s=new Session(1,0,()=>0,2);s.tasks[0]=share;for(const k of keys)s.press(k);return s.submit();};
  assert.equal(typed(['8','0']),true);assert.equal(typed(['0',',','8']),true);assert.equal(typed(['8','0','%']),true);
  assert.equal(typed(['8']),false);assert.equal(typed(['8','0','0']),false);
});
test('In every contest the named row really is the better way to the goal',()=>{
  // What one ruble, one click or one day brings, written apart from the task itself.
  const better=[
    [([cpl,sale])=>sale/cpl,([cpc,cr])=>cr/cpc,([cpm,ctr])=>ctr/cpm],
    [([roas,m])=>roas*m,([p,cr])=>p*cr,([o,p,ads])=>o*p-ads],
    [([all,keep])=>all*keep,([all,churn])=>all/churn,([or,ctor])=>or*ctor],
    [([cac,p])=>p/cac,([,days])=>-days,([cac,ltv])=>ltv-cac]
  ];
  let other=new Set();
  sweep(0,1,(q,i,v)=>{
    if(i>3||!q.table)return;
    const [x,y]=q.table.rows.map(([name,...r])=>[name,better[i][v](r.map(num))]);
    assert.ok(Math.abs(x[1]-y[1])>1e-9,q.text);
    assert.equal(q.answer,x[1]>y[1]?x[0]:y[0],q.text);
    other.add(i+' '+v+' '+(q.answer===x[0]));
  });
  // Neither row wins every time, so the place on the screen gives nothing away.
  assert.equal(other.size,24);
});
test('The conditions of a contest separate its two rows',()=>{
  sweep(0,1,(q,i,v)=>{
    if(i===1&&v===0){
      const back=q.table.rows.map(r=>num(r[1])*num(r[2])/100);
      assert.ok(Math.min(...back)<100&&Math.max(...back)>=100,JSON.stringify(q.table));
    }
    // Money for six months, then a holiday in two weeks.
    if(i===3&&v===0)assert.equal(q.table.rows.filter(r=>num(r[1])/num(r[2])<=6).length,1);
    if(i===3&&v===1){
      const [fast,slow]=q.table.rows.map(r=>r.slice(1).map(num)).sort((a,b)=>a[1]-b[1]);
      assert.ok(fast[1]<14&&slow[1]>14&&slow[0]<fast[0]);
    }
  });
});
test('The traps of a report hold in figures',()=>{
  const cell=(q,name,k=0)=>num(q.table.rows.find(r=>r[0]===name)[k+1]);
  sweep(0,2,(q,i,v)=>{
    const id=i+''+v;
    if(id==='02'){close((5*3+2)/4,4.25,'one bad mark');assert.ok(Math.abs((4.7*900+2)/901-4.7)<.01);}
    if(id==='10'){const list=[...Array(9).fill(500),15500];assert.equal(list.reduce((a,b)=>a+b)/10,2000);}
    if(id==='11'){
      const [a,b]=q.table.rows.map(r=>r.slice(1).map(num));
      assert.equal(a[1]+b[1],100);close(num(q.answer),(a[0]*a[1]+b[0]*b[1])/100,q.text);
    }
    if(id==='12'){
      const all=k=>{const [a,b]=['Центр','Порт'].map(p=>[cell(q,p+': визиты',k),cell(q,p+': CR, %',k)]);
        return (a[0]*a[1]+b[0]*b[1])/(a[0]+b[0]);};
      assert.equal(all(0),6);assert.equal(all(1).toFixed(1),'4.1');
    }
    if(id==='31')assert.ok(cell(q,'Сейчас',1)/cell(q,'Сейчас')>cell(q,'Год назад',1)/cell(q,'Год назад'));
    if(id==='40'){
      const left=cell(q,'LTV, ₽')*cell(q,'Маржа, %')/100-cell(q,'CAC, ₽');
      assert.equal(q.answer.startsWith('Теряем'),left<0);close(num(q.answer),Math.abs(left),q.text);
    }
    if(id==='41')close(num(q.answer),cell(q,'Реклама, ₽')/(cell(q,'Новых клиентов')-cell(q,'Из них от друзей')),q.text);
    if(id==='42'){
      const more=num(q.text.match(/на (\d+)%/)[1]),total=(100+more)*cell(q,'Прибыль, заказ, ₽',1)/cell(q,'Прибыль, заказ, ₽')-100;
      close(num(q.answer),Math.abs(total),q.text);assert.equal(q.answer.startsWith('Упала'),total<0);
    }
  });
});
test('Two series on one chart lead to the marked point or statement',()=>{
  const share=(a,b)=>a.map((v,i)=>v/b[i]),top=a=>a.indexOf(Math.max(...a)),low=a=>a.indexOf(Math.min(...a));
  const steps=a=>a.map((v,i)=>i?v-a[i-1]:v),kept=a=>a.map((v,i)=>i?v/a[i-1]:1);
  const spots=new Set();
  sweep(2,1,(q,i,v)=>{
    const [a,b]=q.series.map(s=>s.values),place=q.labels.indexOf(q.answer);
    for(const s of q.series)assert.equal(s.values.length,q.labels.length);
    const right=[
      [()=>a.findIndex((n,k)=>n<b[k]),()=>top(b.map((n,k)=>n-a[k])),()=>a.findIndex((n,k)=>n>b[k])],
      [()=>top(share(a,b)),()=>low(share(a,b)),()=>top(share(b,a))],
      [()=>low(kept(a)),()=>low(steps(a)),()=>low(kept(b).map((n,k)=>n/kept(a)[k]))],
      [()=>low(steps(a)),()=>top(steps(a)),()=>a.findIndex((n,k)=>n<b[k])]
    ][i];
    if(right){
      assert.equal(place,right[v](),q.text+' '+JSON.stringify(q.series));
      spots.add(i+' '+v+' '+place);
      // The tallest or the lowest bar is not the answer to a question about shares.
      if(i===1)assert.notEqual(place,v===0?top(a):v===1?top(b):top(b));
      return;
    }
    if(v===0)assert.equal(q.answer,a[4]/b[4]>a[0]/b[0]?'Заказ дорожает':'Заказ дешевеет');
    if(v===1)assert.equal(q.answer,a[4]/b[4]>a[0]/b[0]?'AOV вырос':'AOV упал');
    if(v===2)assert.ok(a[4]/a[0]>b[4]/b[0]&&b[4]/b[0]>1.8&&b[4]/a[4]===.03&&b[0]/a[0]===.05);
  });
  assert.ok(spots.size>=30,String(spots.size));
});
test('The published series support every statement made about them',()=>{
  const {netflix:n,spotify:s,duolingo:d,apron:b,ozon:o}=Trends.real,near=(a,b,by=.006)=>assert.ok(Math.abs(a-b)<=by*Math.abs(b),a+' '+b);
  near(1-n.members[2]/n.members[0],.0053,.02);near(n.revenue[0]/n.members[0],34.8);near(n.revenue[2]/n.members[2],36.1);
  near(n.members[4]-n.members[3],7.7,.01);near(n.members[4]-n.members[0],8.9,.01);
  near(s.premium[0]*s.arpu[0],192);near(s.premium[2]*s.arpu[2],378);near(100/s.churn[2],18,.02);near(100/s.churn[0],13);
  near(s.premium[2]/s.mau[2],.45,.01);near(s.premium[0]/s.mau[0],.31,.01);
  near(d.dau[0]/d.mau[0],.27,.01);near(d.dau[4]/d.mau[4],.30,.02);near(d.mau[1]-d.mau[0],11.9);near(d.mau[4]-d.mau[3],5.3);near(d.paid[4]/d.mau[4],.075);
  near(1-b.customers[3]/b.customers[0],.28);near(b.marketing[0]/b.revenue[0],.25,.02);near(b.marketing[3]/b.revenue[3],.13,.04);
  assert.ok(Math.max(...b.each)/Math.min(...b.each)<1.07);assert.ok(b.revenue[3]/b.revenue[0]<.78&&b.revenue[3]/b.revenue[0]>.75);
  [2671,2007,1788].forEach((v,k)=>near(o.gmv[k]*1000/o.orders[k],v,.001));
  near(o.often[2]/o.often[1],1.52);near(o.buyers[2]/o.buyers[1],1.38,.01);near(o.loss[0]*1000/o.orders[0],158);near(o.loss[1]*1000/o.orders[1],184,.01);
  near(o.loss[1]*o.orders[0]/o.orders[1]/o.loss[0],1.16,.01);near(o.loss[1]/o.loss[0],3.5,.01);near(o.orders[2]/o.orders[0],6.3);near(o.gmv[2]/o.gmv[0],4.2);
  sweep(2,2,q=>assert.ok(q.source&&q.source.length<44,q.text));
});
