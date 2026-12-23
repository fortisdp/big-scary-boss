'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const C=require('./campaign.js'),Progress=require('./progress.js'),Skills=require('./skills.js');
const font=vm.runInNewContext(fs.readFileSync(require.resolve('./pixels.js'),'utf8')+'\nfont');
const best=c=>({keys:c.phrases.slice(0,4),minus:C.negatives(c.minus),ad:c.example});
const run=(c,set)=>c.bids.map(bid=>C.week(c,{...set,bid}));

test('A phrase finds its words in any form and order, a negative word cuts them',()=>{
  assert.ok(C.fits('детский торт','заказать торты для детских праздников'));
  assert.ok(!C.fits('торт на заказ','торт рецепт'));
  for(const [a,b] of [['рецепты','рецепт'],['вакансий','вакансия'],['ребёнка','ребенок'],['детей','дети'],['видео','видео'],['купить','купи'],['электровелосипед','электровелосипедов']])assert.equal(C.stem(a),C.stem(b),a);
  for(const [a,b] of [['рецепт','ремонт'],['фото','торт'],['работа','ребёнок'],['детский','детектив']])assert.notEqual(C.stem(a),C.stem(b),a);
  assert.deepEqual(C.negatives(' -Рецепт, фото;своими  руками\nвакансии,, !бесплатно, на'),['рецепт','фото','своими руками','вакансии','бесплатно']);
  assert.deepEqual(C.negatives('-рецепт -фото'),['рецепт','фото']);
  // All words of a negative phrase must be in the query.
  assert.ok(!C.cuts('рецепт фото','торт','торт рецепт'));assert.ok(C.cuts('рецепт','торт','торт рецепт'));
  // A negative phrase that is a part of the key phrase does not work.
  assert.ok(!C.cuts('торт','торт на заказ','торт на заказ цена'));
});
test('Three clients are different, their texts fit the game font and the limits of an ad',()=>{
  assert.equal(C.clients.length,3);
  for(const c of C.clients){
    assert.equal(c.phrases.length,8);assert.equal(c.bids.length,4);assert.equal(new Set(c.queries.map(q=>q.text)).size,c.queries.length);
    assert.ok(c.phrases.every(p=>C.demand(c,p)>0));assert.ok(c.queries.some(q=>q.hidden));
    const {title,text,stop,score}=C.review(c,best(c));
    assert.equal(stop,undefined,c.title);assert.equal(score,5);assert.ok(title.length<=56&&text.length<=81);
    const all=[c.name,c.brief,c.factsName,c.example,...c.phrases,...c.queries.map(q=>q.text),...c.lies.map(l=>l[1]),...C.signs].join('').replace(/\s/g,'');
    for(const ch of new Set(all))assert.ok(font[ch],ch);
    // The bid that pays off can be counted from the brief.
    const limit=c.goal.cpa*c.buyers/100,right=c.bids.filter(b=>b<=limit).at(-1);
    assert.ok(C.week(c,{...best(c),bid:right}).total.good,c.title);
  }
});
test('Careful work reaches the goal, and every single mistake fails at any bid',()=>{
  for(const c of C.clients){
    const set=best(c),lost=(change,why)=>{for(const w of run(c,{...set,...change}))assert.ok(!w.total.good,c.title+' · '+why+' · '+w.bid);};
    assert.ok(run(c,set).some(w=>w.total.good),c.title);
    assert.ok(!C.week(c,{...set,bid:c.bids[0]}).total.good);assert.ok(!C.week(c,{...set,bid:c.bids[3]}).total.good);
    lost({minus:[]},'no negative words');lost({keys:c.phrases,minus:[]},'all phrases');lost({keys:c.phrases},'junk phrases');
    lost({ad:c.title+'\nХорошо'},'a poor ad');lost({keys:c.phrases.slice(4)},'the wrong half');
  }
});
test('A week adds up and never spends more than the budget',()=>{
  for(const c of C.clients)for(const keys of [c.phrases,c.phrases.slice(0,2),c.phrases.slice(5)])for(const w of run(c,{...best(c),keys,minus:[]})){
    const {total,rows,bid}=w;
    assert.ok(total.cost<=c.budget+50,c.title+' '+total.cost);assert.ok(total.days>=1&&total.days<=7);
    for(const key of ['shows','clicks','cost','leads','sales'])assert.equal(total[key],rows.reduce((s,r)=>s+r[key],0));
    for(const r of rows){assert.ok(r.clicks<=r.shows&&r.sales<=r.leads&&r.leads<=r.clicks,r.text);assert.ok(r.cost<=r.clicks*bid+1);}
  }
  const none=C.week(C.clients[0],{keys:[],minus:[],ad:'',bid:45});assert.equal(none.total.clicks,0);assert.ok(!none.total.good);
});
test('Following the advice wins every campaign',()=>{
  for(const c of C.clients){
    const good=best(c),set={keys:[...c.phrases],minus:[],ad:c.title+'\nХорошо',bid:c.bids[3]};
    let weeks=0,w=C.week(c,set);
    while(!w.total.good&&weeks++<30){
      const [text,page]=C.advice(c,set,w);assert.ok(text.length<=140,text);
      const worst=w.rows.find(r=>r.empty);
      if(page==='keys'&&worst)set.keys=set.keys.filter(k=>k!==worst.key);
      else if(page==='keys')set.keys=good.keys;
      else if(page==='minus'){const m=good.minus.find(m=>C.fits(m,worst.text));assert.ok(m,worst.text);set.minus.push(m);}
      else if(page==='ad')set.ad=good.ad;
      else{const i=c.bids.indexOf(set.bid)+(/выше/.test(text)?1:-1);assert.ok(c.bids[i],text);set.bid=c.bids[i];}
      w=C.week(c,set);
    }
    assert.ok(w.total.good,c.title+' after '+weeks);
  }
});
test('The moderator returns what the real one would return, and a promise must be true',()=>{
  const c=C.clients[0],stop=ad=>C.review(c,{keys:['торт на заказ'],ad}).stop;
  for(const [ad,why] of [['',/заголовок/],['Торт на заказ',/текст/],['Торт '.repeat(13)+'\nтекст',/длиннее 56/],['Торт\n'+'текст '.repeat(15),/длиннее 81/],['ТОРТЫ на заказ\nтекст',/заглавными/],['Торт\nЗакажи!!',/одного знака/],
    ['Торт\nЗвони 8 900 123-45-67',/Телефон/],['Лучший торт\nтекст',/доказать/],['Торт\nСкидка всем',/Скидок/],['Торт\nПривезём сегодня',/два дня/]])assert.match(stop(ad)||'',why,ad);
});
test('A slip in the negative words gets its own warning',()=>{
  const c=C.clients[0],why=text=>{const set={keys:['торт на заказ','торт'],minus:C.negatives(text)};return C.sift(c,set,C.forecast(c,set.keys));};
  assert.match(why('рецепт фото').why,/одна фраза/);assert.match(why('торт').why,/в твоём ключе/);assert.match(why('цена').why,/покупателя/);
  assert.ok(!why('рецепт').slip);assert.match(why('рецепт').why,/Отсечен/);
});
test('A finished campaign is kept, counts in the progress and becomes an honest case',()=>{
  const save=Progress.migrate(),nowhere={setItem(){}},row={weeks:3,first:[10,6780],last:[16,6438],title:'Торт на заказ',text:'Текст'},before=Skills.ready({...save,ads:[row,row,row]});
  assert.ok(before>Skills.ready(save));
  assert.ok(Progress.recordAds(save,0,row,nowhere));assert.ok(!Progress.recordAds(save,0,{...row,weeks:5},nowhere));assert.equal(save.ads[0].weeks,3);
  assert.ok(!Progress.recordAds(save,3,row,nowhere));
  assert.deepEqual(Progress.restore(JSON.parse(JSON.stringify(save))).ads,[row,null,null]);
  assert.deepEqual(Progress.restore({ads:[{weeks:-1},{weeks:2,title:5,first:'x'},'?']}).ads,[null,{weeks:2,first:[0,0],last:[0,0],title:'',text:''},null]);
  const text=C.story(C.clients[0],row).join('\n');
  assert.match(text,/10 заказов по 678 ₽/);assert.match(text,/16 заказов по 402 ₽/);assert.match(text,/вымышленный/);
});
