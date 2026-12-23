'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const Inquiry=require('./inquiry.js'),Archive=require('./archive.js'),Progress=require('./progress.js');
const {cases,Session}=Inquiry;
const num=s=>Number(s.replaceAll(' ','').replace(',','.'));
// Figures of one table row, found by the folder and the row name.
const row=(c,folder,name)=>{
  const f=c.folders.find(f=>f.name===folder),r=f?.rows.find(r=>r[0]===name);
  assert.ok(r,folder+' '+name);
  return r.slice(1).map(num);
};
function memory(){
  const data=new Map();
  return {getItem:key=>data.get(key),setItem:(key,v)=>data.set(key,v)};
}
test('Each case has six folders, two questions and a reply to every wrong answer',()=>{
  assert.deepEqual([cases.length,Archive.length],[6,6]);
  for(const c of [...cases,...Archive]){
    assert.equal(c.folders.length,6);
    assert.equal(new Set(c.folders.map(f=>f.name)).size,6);
    for(const f of c.folders)for(const r of f.rows)assert.equal(r.length,f.heads.length+1,f.name);
    assert.ok(c.proof.length&&c.proof.every(k=>c.folders[k]));
    for(const list of [c.causes,c.steps]){
      assert.equal(list.length,3);
      assert.ok(!list[0][1]&&list[1][1]&&list[2][1]);
      // The length of an option must not give the answer away.
      const [right,...wrong]=list.map(o=>o[0].length);
      assert.ok(right<=Math.max(...wrong)+8,list[0][0]);
      assert.ok(right>=Math.min(...wrong)-12,list[0][0]);
    }
  }
  assert.equal(new Set([...cases,...Archive].map(c=>c.habit)).size,12);
});
test('The right answer is not the longest one more often than by chance',()=>{
  for(const shelf of [cases,Archive])for(const part of ['causes','steps']){
    const long=shelf.filter(c=>c[part][0][0].length>Math.max(c[part][1][0].length,c[part][2][0].length)).length;
    assert.ok(long<=3,part+' '+long+' of '+shelf.length);
  }
});
test('All case text has glyphs in the game font',()=>{
  const font=require('node:vm').runInNewContext(require('node:fs').readFileSync(require.resolve('./pixels.js'),'utf8')+'\nfont');
  for(const ch of new Set(JSON.stringify([cases,Archive]).replace(/["{}\[\]]/g,'')))assert.ok(font[ch],ch);
});
test('The pizzeria loses exactly its card payments',()=>{
  const c=cases[0],card=row(c,'Чем платят','Картой'),cash=row(c,'Чем платят','Наличными'),paid=row(c,'Путь заказа','Оплата');
  assert.deepEqual(paid,[card[0]+cash[0],card[1]+cash[1]]);
  assert.deepEqual(paid,[300,180]);assert.equal(paid[0]-paid[1],120);
});
test('The bookshop sells to every group as before while the average falls',()=>{
  const c=cases[1],visits=row(c,'Итоги','Визиты'),orders=row(c,'Итоги','Заказы');
  const [pv,po,mv,mo]=['Компьютер: визиты','Компьютер: заказы','Телефон: визиты','Телефон: заказы'].map(n=>row(c,'Устройства',n));
  const from=['Поиск','Подписчики','Новая реклама'].map(n=>row(c,'Источники',n));
  for(const i of [0,1]){
    assert.equal(pv[i]+mv[i],visits[i]);assert.equal(po[i]+mo[i],orders[i]);
    assert.equal(from.reduce((s,r)=>s+r[i],0),visits[i]);
    assert.equal(po[i]/pv[i],.08);assert.equal(mo[i]/mv[i],.02);
  }
  assert.deepEqual(orders.map((n,i)=>n/visits[i]),[.05,.035]);
  assert.equal(orders[1]-orders[0],40);
});
test('Both groups of the sailing school bought equally in their first week',()=>{
  const c=cases[2],weeks=c.folders[1].rows.map(r=>num(r[1]));
  assert.equal(weeks.reduce((a,b)=>a+b),30);
  assert.equal(weeks[0],row(c,'Новые заявки','Купили')[0]);
  assert.equal(row(c,'Новые заявки','Прошло дней')[0],7);
});
test('The flower ads replace free orders, so profit falls by their cost',()=>{
  const c=cases[3],[,spent]=row(c,'Отчёт рекламы','Потрачено, ₽'),[,ads]=row(c,'Отчёт рекламы','Заказы');
  const all=c.folders[2].rows.map(r=>r.slice(1).map(num));
  const total=[0,1].map(i=>all.reduce((s,r)=>s+r[i],0));
  assert.deepEqual(total,[400,400]);assert.equal(all[1][1],ads);assert.equal(spent/ads,100);
  assert.deepEqual(total.map((n,i)=>n*500-(i?spent:0)),[200000,180000]);
  assert.equal(row(c,'Что искали','Название лавки')[0]+row(c,'Что искали','«Купить цветы»')[0],ads);
});
test('A full cinema at the discount still earns less than before it',()=>{
  const c=cases[4],tickets=row(c,'Касса','Билеты'),price=row(c,'Один билет','Цена, ₽'),cost=row(c,'Один билет','Расходы, ₽'),snack=row(c,'Попкорн','С гостя, ₽');
  assert.deepEqual(tickets.map((n,i)=>n*price[i]),row(c,'Касса','Выручка, ₽'));
  const profit=tickets.map((n,i)=>n*(price[i]-cost[i]+snack[i]));
  assert.deepEqual(profit,[170000,133000]);
  const seats=row(c,'Площадка','Мест в неделю')[0],each=row(c,'Площадка','С гостя сейчас, ₽')[0];
  assert.equal(each,price[1]-cost[1]+snack[1]);
  assert.equal(seats*each,152000);assert.ok(seats*each<profit[0]);
  const [first,known]=['Впервые','Постоянные'].map(n=>row(c,'Кто пришёл',n));
  assert.deepEqual(first.map((n,i)=>n+known[i]),tickets);
});
test('The button experiment is too small to tell a gain from chance',()=>{
  const c=cases[5],n=row(c,'Кто видел','Гости')[0],[a,b]=row(c,'Кто видел','Покупки');
  const z=(a,b,n)=>{const p=(a+b)/(2*n);return (b-a)/n/Math.sqrt(2*p*(1-p)/n);};
  assert.ok(z(a,b,n)<1.96);
  const [x,y]=row(c,'Близнецы','Покупки');
  assert.ok(y-x>b-a&&z(x,y,n)<1.96);
  // Two-sided 5% level and 80% power for a rise from 5% to 6%.
  const need=(1.96+.8416)**2*(.05*.95+.06*.94)/.01**2;
  assert.ok(Math.abs(need/row(c,'План','Нужно гостей')[0]-1)<.03,String(need));
});
test('Only three folders open, a fourth costs the seal and a lucky guess is not proof',()=>{
  const play=(list,k,folders,cause,step,ask)=>{
    const s=new Session(k,()=>.4,list);
    assert.equal(s.accuse(),false);
    for(const f of folders.slice(0,3))assert.ok(s.open(f));
    if(ask){
      assert.equal(s.open(folders[3]),false);assert.ok(s.ask());assert.equal(s.ask(),false);assert.ok(s.open(folders[3]));
    }
    assert.ok(s.open(folders[0]));assert.ok(s.accuse());
    assert.equal(s.options().length,3);
    assert.equal(s.pick(s.orders[0].indexOf(cause)),cause===0);
    assert.equal(s.pick(0),undefined);assert.equal(s.open(5)&&!folders.includes(5),false);
    assert.ok(s.advance());
    assert.equal(s.pick(s.orders[1].indexOf(step)),step===0);
    assert.ok(s.advance());assert.equal(s.phase,'done');assert.equal(s.advance(),false);
    return s;
  };
  for(const list of [cases,Archive])list.forEach((c,k)=>{
    const other=[0,1,2,3,4,5].filter(i=>!c.proof.includes(i)),p=c.proof[0];
    assert.ok(play(list,k,[p,other[0],other[1]],0,0).solved);
    assert.equal(play(list,k,other.slice(0,3),0,0).slip,'proof');
    assert.equal(play(list,k,[other[0],other[1],other[2],p],0,0,true).slip,'extra');
    assert.equal(play(list,k,[p],1,0).slip,'cause');
    assert.equal(play(list,k,[p],0,2).slip,'step');
  });
});
test('Cases open in order, only the first attempt counts and old saves keep their progress',()=>{
  const db=memory(),old=Progress.migrate();
  Progress.recordLesson(old,'ads',0,db);
  const raw=JSON.parse(db.getItem('big-scary-boss-v2'));delete raw.inquiry;delete raw.archive;
  db.setItem('big-scary-boss-v2',JSON.stringify(raw));
  const s=Progress.read(db),{available,count}=Inquiry;
  assert.ok(s.lessons.ads[0]);
  for(const shelf of ['inquiry','archive']){
    assert.deepEqual(s[shelf],Array(6).fill(0));
    assert.ok(available(s,shelf,0)&&!available(s,shelf,1));
    assert.equal(Progress.recordCase(s,shelf,1,true,db),false);
    assert.equal(Progress.recordCase(s,shelf,0,false,db),true);
    assert.equal(Progress.recordCase(s,shelf,0,true,db),false);
    assert.equal(Progress.recordCase(s,shelf,1,true,db),true);
    const read=Progress.read(db);
    assert.deepEqual(read[shelf],[1,2,0,0,0,0]);
    assert.equal(count(read,shelf),2);assert.equal(count(read,shelf,'solved'),1);
    assert.ok(available(read,shelf,2)&&!available(read,shelf,3));
  }
});
