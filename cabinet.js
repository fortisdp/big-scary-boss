'use strict';

// The advertising account on the screen. The player picks key phrases, types negative words
// and the ad, sets a bid, starts a week and mends the campaign by its own report.
const Cabinet=(()=>{
  const {clients,money}=Campaign,{field,touch}=Page;
  const steps=['keys','minus','ad','bid'],names={keys:'Ключи',minus:'Минус-слова',ad:'Объявление',bid:'Ставка'};
  let page='clients',n=0,tip='',since=0,copied=-9e9,record=null;
  const drafts=clients.map(c=>({...Campaign.blank(c),weeks:[],step:0}));
  const client=()=>clients[n],set=()=>drafts[n],last=()=>set().weeks.at(-1),job=()=>companies[client().after-1];
  const color=()=>LiCourse.colors[job().index];
  const passed=k=>Progress.ids.slice(clients[k].after-1).some(id=>save.interviews[id].passed);
  const available=k=>!!save.ads[k]||passed(k)&&(!k||!!save.ads[k-1]||Progress.complete(save));
  const unlocked=()=>available(0),fresh=()=>clients.some((_,k)=>available(k)&&!save.ads[k]);
  const queries=()=>{
    const list=Campaign.forecast(client(),set().keys,set().weeks.length>0),paid=text=>last()?.rows.find(r=>r.text===text)?.cost||0;
    return list.sort((a,b)=>paid(b.text)-paid(a.text)||b.n-a.n);
  };
  const review=()=>Campaign.review(client(),set());
  function turn(to){
    page=to;since=clock;hover='';tip='';dirty=true;field.blur();
    if(to==='minus'||to==='ad'){
      field.value=to==='ad'?set().ad:set().words;
      field.placeholder=to==='ad'?'Заголовок в первой строке\nТекст со второй':'слово, слово, слово';
      field.setAttribute('aria-label',to==='ad'?'Объявление: заголовок и текст':'Минус-слова через запятую');
    }
    if(mode!=='ads')changeMode('ads');else{makeRoom();announce();}
    if((to==='minus'||to==='ad')&&!touch()){draw();Page.settle();dirty=true;field.focus({preventScroll:true});}
  }
  function enter(){
    if(!unlocked())return;
    const k=clients.findIndex((_,k)=>available(k)&&!save.ads[k]);n=Math.max(0,k);
    audio.stopVoice();audio.tone(330,440,.09,.07);turn('clients');
  }
  function say(text){tip=text;since=clock;dirty=true;live.textContent=text;}
  const flaw=()=>!set().keys.length?['keys','Сначала выбери хотя бы один ключ.']:review().stop?['ad',review().stop]:!set().bid?['bid','Выбери ставку. Подсказка покажет, как её посчитать.']:null;
  function launch(){
    const bad=flaw();
    if(bad){if(page!==bad[0])turn(bad[0]);say(bad[1]);audio.tone(250,190,.14,.08);return;}
    const own=set(),got=Campaign.week(client(),own);own.weeks.push(got);turn('report');
    const pair=w=>[w.total.sales,w.total.cost];
    if(got.total.good){
      const {title,text}=review();
      record={weeks:own.weeks.length,first:pair(own.weeks[0]),last:pair(got),title,text};
      StudyFX.earn(Progress.recordAds(save,n,record));audio.reward(true);
    }else audio.tone(523,392,.2,.09,0,'triangle');
  }
  const hints={
    keys:()=>'Представь человека за фразой: он хочет купить или просто смотрит?',
    minus:()=>'Найди в списке тех, кто не купит, и впиши одно лишнее слово из запроса. Форма слова не важна.',
    ad:()=>'Факты для объявления: '+client().factsName+'. И попроси сделать шаг: закажите, запишитесь.',
    bid:()=>'Из 100 кликов '+client().did+' '+client().buyers+'. Умножь: '+money(client().goal.cpa)+' × '+client().buyers+'%. Дороже этого клик не окупится.'
  };
  function forward(){
    if(page==='brief')turn('keys');
    else if(page==='keys'&&!set().keys.length){say('Выбери хотя бы один ключ.');audio.tone(250,190,.14,.08);}
    else if(page==='ad'&&review().stop){say(review().stop);audio.tone(250,190,.14,.08);}
    else if(set().weeks.length)launch();
    else if(page==='bid')launch();
    else{set().step=Math.max(set().step,steps.indexOf(page)+1);turn(steps[steps.indexOf(page)+1]);}
  }
  async function copy(){
    const text=Campaign.story(client(),save.ads[n]).join('\n');let ok=false;
    try{await navigator.clipboard.writeText(text);ok=true;}
    catch{
      const area=Object.assign(document.createElement('textarea'),{value:text});
      document.body.append(area);area.select();try{ok=document.execCommand('copy');}catch{}
      area.remove();
    }
    if(ok){copied=clock;audio.reward();}else audio.tone(240,190,.1,.1);
    live.textContent=ok?'Кейс скопирован':'Не получилось скопировать';dirty=true;
  }
  function back(){
    audio.tone(420,330,.1,.07);
    if(page==='clients'){changeMode('lobby');return;}
    if(page==='brief'||page==='report'||page==='case')turn('clients');
    else if(set().weeks.length)turn('report');
    else turn(page==='keys'?'brief':steps[steps.indexOf(page)-1]);
  }
  function chooseItem(id){
    if(id==='ads-enter'){enter();return;}
    if(mode!=='ads')return;
    const own=id.slice(4),[kind,k]=own.split('-');
    if(own==='back')back();
    else if(own==='map')changeMode('lobby');
    else if(own==='list')turn('clients');
    else if(kind==='client'){
      if(!available(Number(k))){audio.tone(290,220,.16,.08);return;}
      n=Number(k);audio.tone(900,1500,.07,.07,0,'noise');
      turn(set().weeks.length?'report':set().keys.length?steps[Math.min(3,set().step)]:'brief');
    }
    else if(kind==='key'){
      const {phrases}=client(),text=phrases[k],{keys}=set();
      set().keys=keys.includes(text)?keys.filter(v=>v!==text):[...keys,text];tip='';audio.key();
      live.textContent=text+(keys.includes(text)?'. Снят':'. Выбран');
    }
    else if(kind==='bid'){set().bid=client().bids[k];tip='';audio.key();live.textContent='Ставка '+money(set().bid);}
    else if(kind==='fix')turn(k);
    else if(own==='help'){audio.mentor(4);say(hints[page]());}
    else if(own==='next')forward();
    else if(own==='start')launch();
    else if(own==='case')turn('case');
    else if(own==='copy')copy();
    else if(own==='again'){drafts[n]={...Campaign.blank(client()),weeks:[],step:0};turn('brief');}
    dirty=true;
  }
  function keypress(key){
    if(key==='Escape'){choose('ads-back');return true;}
    const k=Number(key)-1;
    if(k>=0&&(page==='clients'&&k<3||page==='keys'&&k<8||page==='bid'&&k<4)){choose('ads-'+(page==='clients'?'client':page==='keys'?'key':'bid')+'-'+k);return true;}
    if(!['Enter',' '].includes(key))return false;
    choose(page==='clients'?'ads-client-'+n:page==='report'?(last().total.good?'ads-case':'ads-fix-'+Campaign.advice(client(),set(),last())[1]):page==='case'?'ads-list':'ads-next');return true;
  }
  field.addEventListener('keydown',e=>{
    if(mode!=='ads'||e.isComposing)return;
    if(e.key==='Escape'){e.preventDefault();choose('ads-back');}
    else if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();choose('ads-next');}
  });
  field.addEventListener('input',()=>{
    if(mode!=='ads')return;
    if(page==='ad')set().ad=field.value;else{set().words=field.value;set().minus=Campaign.negatives(field.value);}
    tip='';dirty=true;
  });
  function description(){
    const c=client(),w=last();
    if(page==='clients')return 'Рекламный кабинет. Клиентов с выполненной целью: '+save.ads.filter(Boolean).length+' из 3.';
    if(page==='brief')return [c.name,c.brief,'Цель: '+c.goal.count+' '+c.unit[2]+' в неделю, не дороже '+money(c.goal.cpa)].join('. ');
    if(page==='report')return 'Неделя '+set().weeks.length+'. Расход '+money(w.total.cost)+'. '+c.result+': '+w.total.sales+'. CPA '+money(w.total.cpa)+'. '+(w.total.good?'Цель выполнена.':Campaign.advice(c,set(),w)[0])+' '+w.rows.map(r=>r.text+': клики '+r.clicks+', расход '+r.cost+', '+c.result.toLowerCase()+' '+r.sales).join('. ');
    if(page==='case')return Campaign.story(c,save.ads[n]).join(' ');
    return names[page]+'. '+(page==='minus'?'Запросы: '+queries().map(q=>q.text).join(', '):page==='ad'?'До 56 знаков в заголовке, до 81 в тексте. Факты: '+c.factsName:page==='bid'?hints.bid():'Выбери фразы, по которым покажут рекламу.');
  }

  // ---------- Pictures ----------
  function layout(){
    const tall=H>W*1.24&&H>=400,w=tall?Math.min(W-14,440):Math.min(W-10,600),h=tall?Math.min(412,H-(['clients','case'].includes(page)?104:45)):Math.min(H-10,376);
    const x=round((W-w)/2),y=tall?H-h-7:round((H-h)/2);
    return {tall,x,y,w,h,a:x+11,u:w-22,top:y+37,bottom:y+h-9,wide:w-22>=430};
  }
  function art(t){
    const {tall,y}=layout(),space=tall?y+3:H,scale=Math.max(tall?Math.min(W/226,Math.max(space/184,.8)):W/560,tall?0:H/270);
    Desk.paint(job(),t,round(W/2-320*scale),tall?Math.min(0,round(space-184*scale)):round((H-270*scale)/2),scale,{thinking:page!=='clients'});
    if(!tall)rect(0,0,W,H,'#0d0b2e9c');else StudyFX.draw(round(W/2),round(y*.62),Math.min(1,y/190));
  }
  const bh=h=>h>=290?32:26;
  function header({x,y,w}){
    const step=steps.indexOf(page),name=page==='clients'?'Рекламный кабинет':page==='report'?'Неделя '+set().weeks.length:page==='case'?'Готовый кейс':page==='brief'?client().title:names[page];
    Learn.button('ads-back','',x+8,y+7,26,25,false,page==='clients'?'На карту':'Назад',-1);
    Learn.title(name,x+43,y+19,w-(step<0?62:112),color(),2,'left');
    if(step>=0)for(let i=0;i<4;i++)box(x+w-62+i*13,y+16,10,6,2,i===step?gold:i<step||set().weeks.length?Learn.jade:'#554c71');
  }
  // The advice of Li or the state of the page.
  function strip(text,x,y,w,h,slip=false){
    const c=slip?Learn.coral:tip?gold:'#5b6192';
    box(x,y,w,h,4,c);box(x+1,y+1,w-2,h-2,3,'#29273c');
    centerText(text,x+w/2,y+2,w-12,h-5,slip?'#ffd2c4':tip?'#ffe9b0':paper,1.25,.25);
  }
  // A long query loses its beginning: the word that gives the person away stands at the end.
  const fit=(text,w,size=1)=>{let s=text;while(measure(s,size,.5)>w&&s.length>3)s='…'+s.slice(2).trimStart();return s;};
  const strike=(x,y,w)=>rect(x,y,w,1,Learn.coral);
  function foot({a,u,top,bottom},next){
    const h=bh(bottom-top),y=bottom-h,s=Math.min(92,Math.floor(u*.32));
    Learn.button('ads-help','Подсказка',a,y,s,h);Learn.button('ads-next',next,a+s+6,y,u-s-6,h,true,undefined,1);
    return y;
  }
  const onward=()=>set().weeks.length?'Неделя '+(set().weeks.length+1):page==='bid'?'Запустить':'Дальше';
  function list({a,u,top,bottom,wide}){
    const h=bottom-top,cover=wide?h:Math.min(92,round(h*.32)),w=wide?round(u*.4):u,x=wide?a+w+8:a,y=wide?top:top+cover+5,z=wide?u-w-8:u,dy=((wide?h:h-cover-5)+4)/3;
    Learn.note(a,top,w,cover,gold);
    centerText(save.ads.every(Boolean)?'Все три клиента довольны. Можно пройти заново и сделать лучше.':'Настоящая работа маркетолога: ключи, объявление, ставка и отчёт. Деньги клиента, решения твои.',a+w/2,top+4,w-22,cover-14,ink,1.5,.25);
    clients.forEach((c,i)=>{
      const v=round(y+i*dy),t=Math.floor(dy)-4,open=available(i),done=save.ads[i],k=done?Learn.jade:open?LiCourse.colors[c.after-1]:'#5f567d',id='ads-client-'+i,big=t>=48,cy=v+round(t/2);
      if(open)Learn.row(id,x,v,z,t,k,i===n);else{box(x,v,z,t-1,4,'#2b2541');rect(x+1,v+5,2,t-12,k);}
      Learn.title(c.title,x+14,cy-(big?14:8),z-44,open?hover===id?gold:paper:'#8b80a8',1.5,'left');
      const about=done?Campaign.count(done.last[0],c.unit)+' по '+money(done.last[0]?done.last[1]/done.last[0]:0)+' · неделя '+done.weeks:open?c.name:passed(i)?'После клиента «'+clients[i-1].title+'»':'После победы · '+companies[c.after-1].company;
      if(big){Learn.title(open?'Цель: '+Campaign.count(c.goal.count,c.unit)+' до '+money(c.goal.cpa):c.name,x+14,cy+2,z-44,open?Learn.text:'#8b80a8',1,'left');Learn.title(about,x+14,cy+15,z-44,done?Learn.jade:open?Learn.text:Learn.coral,1,'left');}
      else Learn.title(about,x+14,cy+7,z-44,done?Learn.jade:open?Learn.text:Learn.coral,1,'left');
      if(done)(done.weeks<3?Learn.star:Learn.tick)(x+z-17,cy);else if(open)Learn.arrow(x+z-14,cy,k);
      target(id,[c.title,c.name,about].join('. '),x,v,z,t);
    });
  }
  function tiles(items,x,y,w,h,cols=items.length){
    const rows=Math.ceil(items.length/cols),tw=(w+4)/cols,th=(h+4)/rows;
    items.forEach(([name,value,c=paper],i)=>{
      const u=round(x+i%cols*tw),v=round(y+Math.floor(i/cols)*th),z=Math.floor(tw)-4,t=Math.floor(th)-4;
      box(u,v,z,t,3,'#453b63');box(u+1,v+1,z-2,t-2,2,'#2b2541');
      Learn.title(name,u+z/2,v+7,z-6,Learn.text,1);Learn.title(value,u+z/2,v+t-9,z-6,c,1.5);
    });
  }
  function brief({a,u,top,bottom}){
    const c=client(),h=bottom-top,b=bh(h),y=bottom-b,t=34,paperH=h-b-t-12;
    Learn.note(a,top,u,paperH,color());Learn.title(c.name,a+u/2,top+13,u-24,Learn.berry,1.5);
    centerText(c.brief,a+u/2,top+22,u-26,paperH-32,ink,2,.25);
    tiles([['Бюджет в неделю',money(c.budget)],['Нужно '+c.unit[2],String(c.goal.count),Learn.jade],['CPA не выше',money(c.goal.cpa),gold]],a,top+paperH+6,u,t);
    Learn.button('ads-next','Собрать кампанию',a,y,u,b,true,undefined,1);
  }
  function keysPage(l){
    const {a,u,top,wide}=l,c=client(),y=foot(l,onward()),say=30,cols=wide?2:1,from=top+say+18,rows=c.phrases.length/cols,dy=(y-from-2)/rows,w=(u+6)/cols-6;
    strip(tip||'По каким запросам показать рекламу? Выбрано: '+set().keys.length+'.',a,top,u,say);
    Learn.title('Запросов в неделю',a+u-4,from-7,u-20,Learn.text,1,'right');
    c.phrases.forEach((text,i)=>{
      const x=round(a+Math.floor(i/rows)*(w+6)),v=round(from+i%rows*dy),t=Math.floor(dy)-2,on=set().keys.includes(text),cy=v+round(t/2)-1,id='ads-key-'+i,count=String(Campaign.demand(c,text));
      Learn.row(id,x,v,w,t,on?Learn.jade:'#6b6190',on);
      box(x+9,cy-5,11,11,2,on?Learn.jade:'#8b80a8');if(on)Learn.tick(x+15,cy+1,'#173c39');else box(x+10,cy-4,9,9,1,Learn.base);
      Learn.title(text,x+27,cy,w-70,on?paper:Learn.text,1.25,'left');Learn.title(count,x+w-9,cy,34,on?gold:Learn.text,1.25,'right');
      target(id,text+'. '+count+' запросов в неделю'+(on?'. Выбран':''),x,v,w,t);
    });
  }
  function minusPage(l){
    const {a,u,top,wide}=l,y=foot(l,onward()),{list:all,why,slip}=Campaign.sift(client(),set(),queries()),w=wide?round(u*.54):u,h=y-top-6;
    const say=wide?52:34,edit=wide?0:Math.max(40,round(h*.23)),room=wide?h:h-say-edit-10,shown=Math.min(all.length,Math.floor((room-22)/11)),step=Math.min(17,(room-22)/Math.max(1,shown));
    Learn.note(a,top,w,Math.min(room,24+step*shown),color(),false);
    Learn.title(set().weeks.length?'Запросы из отчёта':'Что ищут люди',a+8,top+8,w-60,Learn.berry,1,'left');
    Learn.title('в неделю',a+w-8,top+8,50,Learn.berry,1,'right');
    const size=step>=13&&all.every(q=>measure(q.text,1.25,.5)<w-54)?1.25:1;
    all.slice(0,shown).forEach((q,i)=>{
      const v=top+16+i*step+step/2,more=i===shown-1&&all.length>shown,text=more?'и ещё '+(all.length-shown+1):fit(q.text,w-52,size);
      Learn.title(text,a+8,v,w-52,q.off&&!more?'#a88f86':ink,size,'left');
      if(more)return;
      Learn.title(String(q.n),a+w-8,v,36,q.off?'#a88f86':'#2b5d93',size,'right');
      if(q.off)strike(a+7,round(v),Math.min(w-50,round(measure(text,size,.5))+3));
    });
    const x=wide?a+w+8:a,z=wide?u-w-8:u,s=wide?top:top+room+5;
    strip(tip||why,x,s,z,say,!tip&&slip);Page.place(x,s+say+5,z,wide?h-say-5:edit);
  }
  function adPage(l){
    const {a,u,top,wide}=l,y=foot(l,onward()),h=y-top-6,r=review(),w=wide?round(u*.52):u,x=wide?a+w+8:a,z=wide?u-w-8:u;
    const say=wide?52:32,signH=wide?56:30,view=wide?h-signH-5:Math.max(58,Math.min(92,round(h*.3)));
    // The ad the way a person sees it above the search results.
    Learn.note(a,top,w,view,color(),false);
    Learn.title('Реклама',a+w-9,top+9,50,Learn.berry,1,'right');Learn.title('Так увидят в поиске',a+9,top+9,w-70,'#8a6a58',1,'left');
    const cut=(s,n)=>(s.length>n?s.slice(0,n)+'…':s).replace(/\S{18}(?=\S)/g,'$& ');
    const head=wrap(cut(r.title||'Заголовок',70),w-20,1.25,.5).slice(0,2);
    head.forEach((s,i)=>label(s,a+9,top+18+i*12,'#1f52a8',1.25,'left',.5));
    wrap(cut(r.text||'Текст объявления',110),w-20,1,.25).slice(0,Math.max(1,Math.floor((view-24-head.length*12)/10))).forEach((s,i)=>label(s,a+9,top+20+head.length*12+i*10,ink,1,'left',.25));
    const sy=top+view+4,cols=wide?2:3,sw=w/cols;
    Campaign.signs.forEach((name,i)=>{
      const v=sy+Math.floor(i/cols)*(wide?17:14)+7,p=round(a+i%cols*sw);
      if(r.marks[i])Learn.tick(p+6,v,Learn.jade);else box(p+2,v-4,8,8,2,'#554c71');
      Learn.title(name,p+14,v,sw-16,r.marks[i]?Learn.jade:Learn.text,1,'left');
    });
    const s=wide?top:sy+signH,count=(name,v,max)=>name+' '+v+' из '+max;
    strip(tip||(field.value&&r.stop?r.stop:'Факты: '+client().factsName+'.'),x,s,z,say,!tip&&!!field.value&&!!r.stop);
    const e=s+say+17,over=[r.title.length>Campaign.limits.title,r.text.length>Campaign.limits.text];
    Learn.title(count('Заголовок',r.title.length,56),x+3,e-8,z/2-4,over[0]?Learn.coral:Learn.text,1,'left');
    Learn.title(count('Текст',r.text.length,81),x+z-3,e-8,z/2-4,over[1]?Learn.coral:Learn.text,1,'right');
    Page.place(x,e,z,y-6-e);
  }
  function bidPage(l){
    const {a,u,top}=l,c=client(),y=foot(l,onward()),h=y-top-6,say=h>200?46:34,t=34,left=h-say-t-10,note=round(left*.42),d=left-note-4;
    Learn.note(a,top,u,note,color(),false);
    centerText('Сколько готов платить за один клик? Из 100 кликов обычно '+c.did+' '+c.buyers+'. Посчитай, какой клик ещё окупается.',a+u/2,top+3,u-20,note-9,ink,1.5,.25);
    tiles([['Бюджет в неделю',money(c.budget)],['Нужно '+c.unit[2],String(c.goal.count),Learn.jade],['CPA не выше',money(c.goal.cpa),gold]],a,top+note+4,u,t);
    const from=top+note+t+9,bw=(u+6)/4-6,b=Math.min(58,d-5);
    c.bids.forEach((v,i)=>{
      const x=round(a+i*(bw+6)),id='ads-bid-'+i,on=set().bid===v,by=from+round((d-5-b)/2);
      Learn.row(id,x,by,Math.floor(bw),b,on?gold:'#6b6190',on);Learn.title(money(v),x+bw/2,by+round(b/2)-1,bw-8,on?gold:paper,2);
      target(id,'Ставка '+money(v)+(on?'. Выбрана':''),x,by,Math.floor(bw),b);
    });
    strip(tip||(last()?'На прошлой неделе клик стоил в среднем '+money(last().total.cpc)+' при ставке '+money(last().bid)+'.':'Высокая ставка даёт больше показов, но бюджет кончится раньше.'),a,y-say-6,u,say);
  }
  function report(l){
    const {a,u,top,bottom,wide}=l,c=client(),w=last(),{total:t}=w,h=bottom-top,b=bh(h),y=bottom-b,good=t.good,p=reduced.matches?1:Math.min(1,(clock-since)/900),num=v=>v*p;
    const fix=b-4,area=y-(good?0:fix+4)-top-5,tw=wide?round(u*.42):u,tilesH=wide?area-67:Math.min(76,round(area*.36)),say=wide?62:40,x=wide?a+tw+8:a,z=wide?u-tw-8:u;
    tiles([['Расход',money(num(t.cost)),t.days<7?Learn.coral:paper],['CTR',Formula.format(Number(num(t.ctr).toFixed(1)))+'%'],['Цена клика',money(num(t.cpc))],
      ['Показы',String(round(num(t.shows)))],[c.result+' из '+c.goal.count,String(round(num(t.sales))),t.sales>=c.goal.count?Learn.jade:Learn.coral],['CPA до '+c.goal.cpa,t.sales?money(num(t.cpa)):'нет',t.sales&&t.cpa<=c.goal.cpa?Learn.jade:Learn.coral]],a,top,tw,tilesH,wide?2:3);
    const [text]=Campaign.advice(c,set(),w),sy=top+tilesH+5;
    strip(good?'Цель выполнена! '+Campaign.count(t.sales,c.unit)+' по '+money(t.cpa)+'.':text,a,sy,tw,say,!good);
    const v=wide?top:sy+say+5,room=wide?area:area-tilesH-say-10,shown=Math.min(w.rows.length,Math.floor((room-20)/11)),step=Math.min(17,(room-20)/Math.max(1,shown));
    const cols=c.leads?[['клики','clicks',112],['₽','cost',77],['заявки','leads',30],['опл.','sales',6]]:[['клики','clicks',86],['₽','cost',50],[c.result.toLowerCase(),'sales',6]];
    Learn.note(x,v,z,Math.min(room,22+step*shown),good?Learn.jade:color(),false);
    Learn.title('Запрос',x+8,v+8,60,Learn.berry,1,'left');cols.forEach(([name,,d])=>Learn.title(name,x+z-d,v+8,42,Learn.berry,1,'right'));
    w.rows.slice(0,shown).forEach((r,i)=>{
      const cy=v+15+i*step+step/2,rest=w.rows.slice(shown-1),more=i===shown-1&&rest.length>1,q=more?{clicks:rest.reduce((s,r)=>s+r.clicks,0),cost:rest.reduce((s,r)=>s+r.cost,0),leads:rest.reduce((s,r)=>s+r.leads,0),sales:rest.reduce((s,r)=>s+r.sales,0)}:r;
      const width=z-cols[0][2]-36,name=more?'и ещё '+rest.length:r.text;
      if(i%2)rect(x+4,round(cy-step/2),z-8,Math.floor(step),'#f8dfb5');
      Learn.title(fit(name,width),x+8,cy,width+4,ink,1,'left');
      cols.forEach(([,key,d])=>Learn.title(String(q[key]),x+z-d,cy,34,key==='sales'?q.sales?'#1f6156':'#b0483c':'#2b5d93',1,'right'));
    });
    if(good){
      const half=round(u*.4);Learn.button('ads-list','К клиентам',a,y,half,b);Learn.button('ads-case','Кейс',a+half+6,y,u-half-6,b,true,undefined,1);
      StudyFX.sweep(a,top,tw,tilesH);return;
    }
    const advised=Campaign.advice(c,set(),w)[1],bw=(u+5)/4-5;
    steps.forEach((id,i)=>{const x=round(a+i*(bw+5));Learn.button('ads-fix-'+id,id==='minus'?'Минусы':id==='ad'?'Текст':names[id],x,y-fix-4,Math.floor(bw),fix,false,names[id]);if(id===advised)rect(x+5,y-9,Math.floor(bw)-10,2,gold);});
    Learn.button('ads-start','Запустить неделю '+(set().weeks.length+1),a,y,u,b,true,undefined,1);
  }
  function casePage({a,u,top,bottom}){
    const h=bottom-top,b=bh(h),y=bottom-b,lines=Campaign.story(client(),save.ads[n]),room=h-b-7,half=round(u*.32);
    Learn.note(a,top,u,room,Learn.jade);
    const head=lines[0],body=lines.slice(1).join(' ');
    Learn.title(head,a+u/2,top+13,u-24,Learn.berry,1.5);centerText(body,a+u/2,top+21,u-24,room-31,ink,1.5,.25);
    Learn.button('ads-again','Заново',a,y,half,b);Learn.button('ads-copy',clock-copied<2200?'Скопировано':'Скопировать кейс',a+half+6,y,u-half-6,b,true);
  }
  function draw(){
    const l=layout();
    Learn.frame(l.x,l.y,l.w,l.h,color());header(l);
    if(l.tall)soundControl(W-34,6,audio.muted);
    ({clients:list,brief,keys:keysPage,minus:minusPage,ad:adPage,bid:bidPage,report,case:casePage})[page](l);
  }
  // The way in from the map, over the districts.
  const shortcut=l=>({x:6,y:l.dock-59,w:76,h:25});
  function button(l){
    if(!unlocked())return;
    const {x,y,w,h}=shortcut(l),c=hover==='ads-enter'?gold:'#ffb27c';
    cityPanel(x,y,w,h,c);
    // A loudspeaker.
    poly(c,x+8,y+10,x+12,y+10,x+18,y+6,x+18,y+19,x+12,y+15,x+8,y+15);rect(x+10,y+15,3,4,c);rect(x+20,y+11,2,3,c);
    label('Реклама',x+27,y+8,c,1,'left',.5);
    if(fresh())newTag(x+w-3,y+3);
    target('ads-enter','Рекламный кабинет. '+(fresh()?'Ждёт клиент':'Все кампании выполнены'),x,y,w,h);
  }
  return {enter,chooseItem,keypress,description,art,draw,button,shortcut,unlocked,available,fresh,get page(){return page;},get state(){return set();}};
})();
