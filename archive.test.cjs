'use strict';
// The archive tells true stories, so every figure on its pages is checked twice: the
// folders against the published reports, the conclusions against the folders.
const test=require('node:test'),assert=require('node:assert/strict');
const cases=require('./archive.js'),{real}=require('./trends.js'),{Session,available,count}=require('./inquiry.js');
const Progress=require('./progress.js');
const num=s=>Number(s.replaceAll(/[ %+]/g,'').replace(',','.'));
const [ozon,duolingo,apron,spotify,groupon,ebay]=cases;
const row=(c,folder,name)=>{
  const f=c.folders.find(f=>f.name===folder),r=f?.rows.find(r=>r[0]===name);
  assert.ok(r,folder+' '+name);
  return r.slice(1).map(num);
};
const near=(a,b,step)=>assert.ok(Math.abs(a-b)<=step/2+1e-9,a+' is not '+b);
// A figure is quoted in the text with the rounding of its own last digit.
const said=(text,value,digits=0)=>{
  const s=value.toFixed(digits).replace('.',',').replace(/\B(?=(\d{3})+(,|$))/g,' ');
  assert.ok(text.includes(s),s+' is not in: '+text);
};
test('Ozon: turnover is people times frequency times the average order',()=>{
  // Millions of roubles, millions of orders and people, from the reports for 2021 and 2022.
  const gmv=[197414,448260,832240],orders=[73.9,223.3,465.4],delivery=[30676,76240,122518],ebitda=[11716,41156,3215];
  row(ozon,'Оборот','Оборот, млрд ₽').forEach((v,i)=>near(v,gmv[i]/1000,.1));
  assert.deepEqual(row(ozon,'Заказы','Заказы, млн'),orders.slice(0,2));
  row(ozon,'Заказы','Средний заказ, ₽').forEach((v,i)=>near(v,gmv[i]/orders[i],1));
  row(ozon,'Доставка','Расходы, млрд ₽').forEach((v,i)=>near(v,delivery[i]/1000,.1));
  row(ozon,'Доставка','На заказ, ₽').forEach((v,i)=>near(v,delivery[i]/orders[i],1));
  row(ozon,'Оборот','Заказов в день, тыс.').forEach((v,i)=>near(v,orders[i]*1000/(366-i),1));
  const people=row(ozon,'Покупатели','Активные, млн'),often=row(ozon,'Покупатели','Заказов у каждого');
  // The company counts frequency over the year, so the product is close, not exact.
  people.forEach((v,i)=>assert.ok(Math.abs(v*often[i]/orders[i]-1)<.02));
  said(ozon.brief,gmv[1]/gmv[0],1);
  said(ozon.truth,people[1]/people[0],1);said(ozon.truth,often[1]/often[0],1);
  near(orders[1]/orders[0],3,.1);
  said(ozon.reason,delivery[0]/gmv[0]*100,1);said(ozon.reason,delivery[1]/gmv[1]*100);
  said(ozon.after,delivery[2]/gmv[2]*100,1);near(orders[2]/orders[1],2,.2);
  said(ozon.after,ebitda[1]/1000,1);said(ozon.after,ebitda[2]/1000,1);
  assert.equal(row(ozon,'Убыток','За год, млрд ₽').map(v=>v.toFixed(1)).join(),'22.3,56.8');
  assert.deepEqual(real.ozon.orders,orders);assert.deepEqual(real.ozon.buyers.slice(0,2),people);
});
test('Duolingo: the same marketing, more people who come back every day',()=>{
  const dau=row(duolingo,'Аудитория','DAU, млн'),mau=row(duolingo,'Аудитория','MAU, млн'),paid=row(duolingo,'Платящие','Платят, млн');
  const spent=row(duolingo,'Маркетинг','За квартал, млн $'),got=row(duolingo,'Подписка','Оплаты, млн $'),{labels}=real.duolingo;
  assert.deepEqual(spent,[19,19.1]);assert.deepEqual(got,[100.3,157.8]);
  for(const [k,list] of [['dau',dau],['mau',mau],['paid',paid]])
    assert.deepEqual(list,[real.duolingo[k][0],real.duolingo[k].at(-1)]);
  const quarters=duolingo.folders.find(f=>f.name==='По кварталам');
  quarters.heads.forEach((q,i)=>{
    const k=labels.indexOf(q);
    assert.equal(row(duolingo,'По кварталам','DAU, млн')[i],real.duolingo.dau[k]);
    assert.equal(row(duolingo,'По кварталам','Платят, млн')[i],real.duolingo.paid[k]);
  });
  [0,1].forEach(i=>{
    near(row(duolingo,'Маркетинг','На платящего, $')[i],spent[i]/paid[i],.1);
    near(row(duolingo,'Подписка','На платящего, $')[i],got[i]/paid[i],.1);
    near(row(duolingo,'Платящие','Из 100 активных')[i],paid[i]/mau[i]*100,.1);
    said(duolingo.truth,dau[i]/mau[i]*100);
  });
  said(duolingo.brief,paid[1]/paid[0],1);
});
test('Blue Apron: customers follow marketing while their habits stay',()=>{
  const people=row(apron,'По кварталам','Клиенты, тыс.'),ads=row(apron,'По кварталам','Реклама, млн $');
  assert.deepEqual(people,real.apron.customers);assert.deepEqual(ads,real.apron.marketing);
  const orders=row(apron,'Все заказы','Заказы, тыс.'),income=[244.8,238.1,210.6,187.7];
  row(apron,'Привычки','Заказов у клиента').forEach((v,i)=>near(v,orders[i]/people[i],.1));
  // Revenue divided by orders gives the average order the company reports.
  row(apron,'Привычки','AOV, $').forEach((v,i)=>assert.ok(Math.abs(income[i]*1000/orders[i]/v-1)<.01));
  assert.deepEqual(row(apron,'Выручка','Вся, млн $'),[income[0],income[3]]);
  row(apron,'Выручка','На клиента, $').forEach((v,i)=>assert.ok(Math.abs(income[i*3]*1000/people[i*3]/v-1)<.02));
  row(apron,'Убыток','Реклама, % выручки').forEach((v,i)=>near(v,ads[i*3]/income[i*3]*100,1));
  said(apron.brief,(1-people[3]/people[0])*100);said(apron.after,(1-557/people[3])*100);
});
test('Spotify: a smaller fee over a longer stay brings more',()=>{
  const fee=row(spotify,'Плата','ARPU, €'),churn=row(spotify,'Отток','За месяц, %'),paid=row(spotify,'Подписчики','Платят, млн'),all=row(spotify,'Подписчики','Все, млн');
  assert.deepEqual(fee,real.spotify.arpu);assert.deepEqual(churn,real.spotify.churn);
  assert.deepEqual(paid,[real.spotify.premium[0],real.spotify.premium[2]]);assert.deepEqual(all,[real.spotify.mau[0],real.spotify.mau[2]]);
  for(const i of [0,2]){said(spotify.truth,100/churn[i]);said(spotify.truth,fee[i]/churn[i]*100);said(spotify.causes[2][1],fee[i]/churn[i]*100);}
  // Gross profit and revenue, millions of euros.
  row(spotify,'Маржа','% выручки').forEach((v,i)=>near(v,[226/1940,849/4090][i]*100,.15));
});
test('Groupon: the two versions differ by the money of the partners',()=>{
  const early=[713365,433411,263202],late=[312941,42896,290569];
  const pair=(folder,name)=>row(groupon,folder,name);
  [0,1].forEach(i=>{
    const [income,cost,ads]=[early,late][i];
    near(pair('Две версии','Выручка, млн $')[i],income/1000,1);near(pair('Две версии','Себестоимость, млн $')[i],cost/1000,1);
    near(pair('Валовая прибыль','За 2010, млн $')[i],(income-cost)/1000,1);
    near(pair('Маркетинг','За 2010, млн $')[i],ads/1000,1);near(pair('Маркетинг','% выручки')[i],ads/income*100,1);
    said(groupon.reason,ads/income*100);
  });
  near(pair('Купоны','Заплатили люди, млн $')[0],745.348,1);
  assert.equal(pair('Купоны','Осталось Groupon, млн $')[0],pair('Две версии','Выручка, млн $')[1]);
  near((early[0]-late[0])/1000,400,1);
});
test('eBay: the experiment turns the return upside down',()=>{
  const [usual,better,trial]=ebay.folders[0].rows.map(r=>num(r[1]));
  assert.deepEqual([usual,better,trial],[4173,1632,-63]);
  near(usual/100,40,4);
  assert.equal(row(ebay,'Поиск по имени','Всё равно пришли')[0],99.5);said(ebay.truth,99.5,1);
  assert.equal(row(ebay,'Продажи','От рекламы')[0],.66);
});
test('Each story ends with what came next and a link to the published report',()=>{
  assert.equal(new Set(cases.map(c=>c.source.url)).size,6);
  for(const c of cases){
    assert.match(c.source.url,/^https:\/\/((www\.)?sec\.gov|www\.nber\.org)\//);
    assert.ok(c.after.length<=140&&c.source.title.length<=40,c.title);
    assert.match(c.place,/^\S.*, 20\d\d$/);
  }
});
test('The archive keeps its own seals and opens case by case',()=>{
  const save=Progress.read({getItem:()=>null,setItem(){}}),db={setItem(){}};
  assert.ok(available(save,'archive',0)&&!available(save,'archive',1));
  assert.equal(Progress.recordCase(save,'archive',0,true,db),true);
  assert.ok(available(save,'archive',1)&&!available(save,'inquiry',1));
  assert.equal(count(save,'archive','solved'),1);assert.equal(count(save,'inquiry'),0);
  const s=new Session(3,()=>.4,cases);
  assert.equal(s.file,spotify);assert.ok(s.open(1));assert.ok(s.accuse());
  assert.equal(s.pick(s.orders[0].indexOf(0)),true);s.advance();
  assert.equal(s.pick(s.orders[1].indexOf(0)),true);assert.ok(s.solved);
});
