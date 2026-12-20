'use strict';

// The ride and the entrance are tied to the company, not the floor number.
// Each beat starts the corresponding subtitle and the applicant's voice.
const journeys={
  ads:{
    ride:'bus',entry:'foyer',start:'Это автобус трясёт. Точно автобус.',
    thoughts:[[0,'Только бы ничего не забыть...'],[1250,'Всё будет хорошо.'],[2330,'Всё будет хорошо.']],
    room:'А где же босс?',hello:'Доброе утро. Присаживайтесь!'
  },
  social:{
    ride:'tram',entry:'coatroom',start:'Убрал шерсть с пиджака. Дважды.',
    thoughts:[[0,'Так, пальто сюда...'],[1550,'А вы тоже на собеседование?']],
    room:'Кис-кис... То есть, здравствуйте?',hello:'Мур-р. Кресло свободно. Пока.'
  },
  funnel:{
    ride:'taxi',entry:'curtain',start:'Она уже знает, как я отвечу?',
    thoughts:[[0,'За этой шторой?'],[1590,'Шар говорит, что да.']],
    room:'Здесь кто-нибудь есть?',hello:'А я вас уже видела... в хрустальном шаре.'
  },
  analytics:{
    ride:'rail',entry:'skybridge',start:'Четыре остановки. Три пересадки. Успел.',
    thoughts:[[0,'Из башни А в башню Б.'],[1700,'Главное, не смотреть вниз.']],
    room:'По расписанию мы оба здесь...',hello:'Вы вовремя. С точностью до секунды.'
  },
  traffic:{
    ride:'metro',entry:'exchange',start:'До открытия торгов две минуты.',
    thoughts:[[0,'Пульс растёт...'],[1540,'Быстрее, чем ставки!']],
    room:'А кто открыл торги?',hello:'Успели к звонку! Садитесь.'
  },
  finance:{
    ride:'nightCab',entry:'vault',start:'Банк работает только после заката?',
    thoughts:[[0,'Какая тяжёлая дверь...'],[1730,'Это точно отдел кадров?']],
    room:'Свечи горят. А сам граф где?',hello:'Присаживайтесь. За стул процентов не беру.'
  },
  strategy:{
    ride:'shuttle',entry:'lift',start:'Надеюсь, здесь ловит связь.',
    thoughts:[[0,'Скоростной лифт...'],[1610,'Мы уже выше облаков?!']],
    room:'Алло? Меня слышно?',hello:'Кандидат обнаружен. Добро пожаловать!'
  }
};
function thoughtIndex(beats,t){
  return beats.findLastIndex(([start])=>t>=start);
}
function arrivalStory(job){
  const j=journeys[job.id];
  return [
    [j.ride,2540,j.start,'КАНДИДАТ'],
    ['building',1910,job.company],
    [j.entry,3640,j.thoughts.map(b=>b[1]).join(' '),'КАНДИДАТ',j.thoughts],
    ['room',1770,j.room,'КАНДИДАТ'],
    ['dark',1320,'В темноте загораются красные глаза.'],
    ['hello',2380,j.hello,job.name],
    ['work',1840,'Приступаем сразу к делу.',job.name]
  ];
}
let storyboard=[];
const stageColors=['#ffb449','#fe81a3','#ba98ff','#57ecdd','#ee86de','#8deff2','#f58e87'];

// Keep the same framing on wide screens and on phones in portrait mode.
function storyMatte(w,h,top,bottom,id){
  const tint=stageColors[id],upper=top-10,lower=bottom+14;
  const matte=ctx.createLinearGradient(0,0,0,h);
  matte.addColorStop(0,'#101125');matte.addColorStop(.48,'#34305b');matte.addColorStop(1,'#101125');
  rect(0,0,w,upper,matte);rect(0,lower,w,h-lower,matte);
  rect(0,upper,w,1,tint);rect(0,lower-1,w,1,tint);
}
function storyCaption(W,H,idx,elapsed){
  const mid=round(W/2),w=Math.min(420,W-20);
  const bottom=Math.min(H-77,storyTop()+223);
  const [kind,,subtitle,who,beats]=storyboard[idx];
  target('forward','Дальше',0,39,W,H-39);
  if(kind==='dark'){
    target('skip','Пропустить',W-118,9,108,26);
    return;
  }
  if(H>=410)storyMatte(W,H,storyTop(),bottom,game.id);
  action('skip','Пропустить',W-118,9,108);
  if(!who)return;
  panel(mid-w/2,bottom,w,65,true);
  label(who,mid-w/2+13,bottom+9,who===game.job.name?'#ff8872':gold,1,'left',.5);
  if(kind==='work')label('Ответы на английском',mid+w/2-13,bottom+9,ice,1,'right',.5);
  const cue=beats&&!reduced.matches?thoughtIndex(beats,elapsed):-1;
  const line=cue<0?subtitle:beats[cue][1];
  const echo=cue>0&&line===beats[cue-1][1];
  centerText(echo?line+' '+line:line,mid,bottom+18,w-20,30);
  for(let i=0;i<storyboard.length;i++){
    const x=mid-w/2+14+i*13;
    rect(x,bottom+51,10,3,i<idx?gold:'#525978');
    if(i===idx)rect(x,bottom+51,10*elapsed/storyboard[i][1],3,paper);
  }
  label('ДАЛЬШЕ',mid+w/2-26,bottom+49,gold,1,'right',.5);
  poly(gold,mid+w/2-20,bottom+47,mid+w/2-14,bottom+52,mid+w/2-20,bottom+57);
}

if(typeof module!=='undefined')module.exports={arrivalStory};
