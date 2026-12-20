'use strict';

const greetings=[
  'Доброе утро. Присаживайтесь!',
  'Мур-р. Кресло свободно. Пока.',
  'А я вас уже видела... в хрустальном шаре.',
  'Вы вовремя. С точностью до секунды.',
  'Доброе утро! До открытия торгов ещё успеем.',
  'Присаживайтесь. За стул процентов не беру.',
  'Кандидат обнаружен. Добро пожаловать!'
];
const liftThoughts=['Только бы ничего не забыть...','Всё будет хорошо.','Всё будет хорошо.'];
function liftCue(t){return t<1250?0:t<2330?1:t<3260?2:3;}
function arrivalStory(job){
  return [
    ['nerves',2540,'Это автобус трясёт. Точно автобус.','КАНДИДАТ'],
    ['building',1850,job.company],
    ['lift',3640,liftThoughts.join(' '),'КАНДИДАТ'],
    ['room',1770,'А где же босс?','КАНДИДАТ'],
    ['dark',1320,'В темноте загораются красные глаза.'],
    ['hello',2380,greetings[job.index],job.name],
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
  const [kind,,subtitle,who]=storyboard[idx];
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
  const cue=kind==='lift'&&!reduced.matches?liftCue(elapsed):-1;
  const line=cue<0?subtitle:cue===0?liftThoughts[0]:liftThoughts.slice(1,cue+1).join(' ');
  centerText(line,mid,bottom+18,w-20,30);
  for(let i=0;i<storyboard.length;i++){
    const x=mid-w/2+14+i*13;
    rect(x,bottom+51,10,3,i<idx?gold:'#525978');
    if(i===idx)rect(x,bottom+51,10*elapsed/storyboard[i][1],3,paper);
  }
  label('ДАЛЬШЕ',mid+w/2-26,bottom+49,gold,1,'right',.5);
  poly(gold,mid+w/2-20,bottom+47,mid+w/2-14,bottom+52,mid+w/2-20,bottom+57);
}

if(typeof module!=='undefined')module.exports={arrivalStory};
