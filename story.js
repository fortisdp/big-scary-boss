'use strict';

const arrivalStory=[
  ['nerves',2450,'Только бы не забыть английский...'],
  ['lift',1750,'Лифт едет. Пульс тоже.'],
  ['room',1650,'А где же начальник?'],
  ['dark',1760,'Вы пришли...'],
  ['hello',2300,'Рады видеть вас сегодня.'],
  ['work',2200,'Приступим сразу к делу!']
];
let storyboard=arrivalStory;
const stageColors=['#ffb449','#fe81a3','#ba98ff','#57ecdd','#ee86de','#8deff2','#f58e87'];

function sweatDrop(x,y,s=1){
  at(x,y,()=>{
    poly('#2b527d',0,-11*s,6*s,-s,6*s,3*s,3*s,7*s,-3*s,7*s,-6*s,3*s,-6*s,-s);
    poly('#69dff7',0,-8*s,4*s,0,4*s,3*s,2*s,5*s,-2*s,5*s,-4*s,2*s,-4*s,0);
    rect(-2*s,0,2*s,3*s,paper);
  });
}
function rumpledSuit(){
  // The fabric bunches up where his arms press the folder to his chest.
  both(side=>{
    const fold=side===1?3:0;
    poly(ink,0,29,-28,33,-43,42,-76,50,-91,72,-88,78,-98,85,-95,101,-101,113,-98,118,-104,159,0,159);
    poly('#253c60',0,34,-39,45,-74,53,-87,72,-84,80,-94,87,-91,100,-97,113,-94,118,-99,158,0,158);
    poly('#396485',-46,45,-73,53,-85,72,-73,68,-65,83,-84,83,-91,91,-83,96,-64,89,-58,79,-31,83);
    poly('#5794a7',-42,45,-75,53,-82,66,-73,60,-67,68,-62,56);
    path('#82bbbd',2,-74,54,-65,51,-54,50);
    poly(ink,-79,61,-67,72+fold,-63,84,-75,74+fold,-87,79,-79,70);
    poly('#4b7896',-78,66,-69,73+fold,-77,71+fold,-83,74);
    path('#172442',2,-96,91,-83,84,-73,82,-82,90);
    poly('#4e7894',-96,113,-81,92,-87,110,-79,109,-91,126);
    path(ink,2,-94,111,-83,102,-76,92);path('#18253e',2,-93,125,-79,113,-76,99);
    path('#2a4b72',3,-94,138,-81,121,-72,117);
    poly(ink,-31,34,-54,55,-47,60,-59,63,-36,95,-14,97);
    poly('#356483',-32,38,-49,54,-39,62,-53,64,-30,89,-19,87);
    poly('#548a9c',-33,39,-47,54,-40,59,-33,60,-44,53);
    path('#79b8bd',1,-44,64,-51,65,-42,74);
  });
  // The collar is open on one side and pressed into the jacket on the other.
  poly(ink,-39,38,-21,30,21,30,29,39,34,64,23,59,16,88,-36,93,-32,60,-39,65,-33,49);
  poly('#c5a7a9',-28,45,26,46,16,82,-35,88);
  poly('#fff0c7',-25,52,24,49,17,70,9,68,14,73,-31,82,-18,67,-29,71);
  poly('#b55148',-22,30,21,29,21,47,1,62,-15,49);
  poly('#ffad71',-17,34,19,32,18,45,1,59,-11,47);
  poly(paper,-35,39,-21,34,-14,48,-6,57,-23,49,-34,57,-30,48);
  poly('#c7a4a4',-30,40,-21,35,-17,45);
  poly(paper,24,35,29,57,20,52,5,60,17,47);
  poly('#d3a696',23,38,25,51,21,48);
  // Slack, off-centre knot.
  poly(ink,-26,48,-9,56,1,61,19,51,22,56,4,68,-4,73,-12,86,-27,81,-16,67,-13,63);
  poly('#b32f44',-22,52,-8,59,0,64,19,54,1,68,-6,69,-11,66);
  poly('#e64a40',-14,65,-6,68,-17,85,-24,82);
  box(-15,58,16,13,4,ink);box(-13,60,12,9,3,'#c1393f');
  poly('#fc674d',-12,64,-10,60,-6,60,-2,62,-7,67);
  rect(-10,61,5,1,'#ffbd7f');
}
function candidateFace(blink,look,breath,shake){
  // Less angular cheeks, warm rim light on the left, a trace of stubble.
  both(()=>{
    oval(-37,9,10,13,ink);oval(-37,9,7,10,'#d16152');oval(-37,8,7,8,'#ffa471');
    path('#b84d49',2,-42,8,-40,5,-37,8,-40,12);
  });
  poly(ink,-40,-21,-25,-46,26,-47,40,-22,37,15,31,27,13,42,6,44,-7,44,-16,41,-32,27,-38,13);
  poly('#cc6353',-37,-20,-24,-44,25,-44,37,-21,34,14,28,26,11,40,5,41,-6,41,-15,38,-30,25,-35,12);
  poly('#ffa370',-36,-20,-23,-43,24,-43,34,-17,32,14,25,26,9,38,3,39,-9,39,-28,26,-34,14);
  poly('#ffc184',-34,-20,-23,-39,23,-39,31,-16,31,14,22,25,8,36,-11,36,-28,24,-34,9);
  path('#ffda98',2,-34,8,-32,18,-27,25,-16,34);
  for(const [x,y] of [[-25,25],[-21,27],[-18,31],[-14,33],[-9,36],[-3,37],[5,37],[12,34],[16,31],[23,26],[25,23]])
    line(x,y,x+1,y-1,'#c66a53');
  both(side=>{
    // One eyebrow lifts while the other eye struggles to stay open.
    const worry=side>0?breath-2:2;
    poly(ink,-32,-7,-28,-11,-17,-13,-9,-18+worry,-7,-14+worry,-15,-9,-26,-8);
    poly('#ec8c68',-31,2,-26,-5,-18,-7,-10,-6,-5,-1,-5,8,-12,14,-26,12);
    path('#b8544c',1,-29,-2,-23,-6,-15,-7,-10,-6);
    poly('#df785f',-31,7,-6,7,-8,15,-14,19,-22,19,-29,15);
    poly('#a45560',-30,8,-7,9,-11,15,-17,17,-24,16,-29,13);
    path('#874354',1,-28,12,-23,14,-15,15,-10,13);
    path('#bc5b50',1,-29,16,-25,19,-21,20);
    rect(-31,12,3,1,'#ff9371');rect(-28,14,2,1,'#ffa57a');
    const lid=round((side<0?1:-1)*(1-blink)+blink*10);
    if(lid<9){
      poly(ink,-31,lid+3,-26,lid,-16,lid-2,-8,lid-1,-5,lid+3,-6,8,-11,13,-21,14,-28,11);
      poly('#fff3d3',-29,lid+4,-24,lid+2,-14,lid,-8,lid+2,-7,7,-12,11,-21,12,-27,9);
      const x=-17+round(side*look*.86);
      ctx.save();ctx.beginPath();ctx.rect(-26,lid-1,18,12-lid);ctx.clip();
      oval(x,3,4,6,ink);oval(x,6,3,3,'#663343');oval(x,3,3,4,ink);
      rect(x-2,2,2,2,paper);rect(x+1,7,1,1,'#ef975a');
      ctx.restore();
      path(ink,2,-31,lid+3,-25,lid,-15,lid-2,-8,lid-1,-6,lid+2);
    }else path(ink,2,-29,6,-23,9,-14,9,-7,6);
  });
  poly('#df7656',-2,7,0,7,0,13,4,16,-1,19,-5,17,-5,14);
  rect(-3,14,4,2,'#ffe7a6');path('#a84844',1,-4,17,-2,18,2,18);
  at(0,shake,()=>{
    // An uneven, tight lip with a glimpse of clenched teeth.
    poly(ink,-12,29,-9,25,-4,24,1,25,6,23,10,24,13,29,8,28,2,30,-5,28);
    path('#fff1c3',1,-8,26,-4,26,1,27,6,25,9,26);
    path('#cb6954',1,-4,31,1,32,6,31);
  });
}
function bedHead(){
  // Keep the silhouette spiky, with a few strands falling over the brow.
  poly(ink,-37,10,-45,-7,-60,-4,-52,-15,-65,-14,-56,-26,-48,-29,-66,-42,-45,-39,-51,-60,
    -29,-51,-20,-69,-7,-58,0,-80,7,-64,24,-77,16,-56,42,-63,37,-54,48,-55,43,-49,62,-47,55,-41,
    46,-41,59,-24,51,-24,56,-12,47,-17,41,-6,35,9,30,4,27,-12,21,-21,15,-14,17,-26,8,-32,3,-32,
    4,-21,-4,-28,-15,-21,-25,-18,-19,-26,-33,-18,-40,-11,-33,-12);
  poly('#472338',-38,1,-45,-12,-55,-8,-47,-18,-60,-18,-52,-25,-42,-28,-60,-39,-40,-35,-46,-54,-28,-46,
    -19,-63,-6,-53,0,-71,6,-58,18,-70,12,-51,37,-59,31,-50,42,-51,38,-46,56,-45,47,-43,39,-42,
    54,-27,45,-29,50,-19,45,-22,39,-14,34,-3,31,-14,21,-27,19,-22,19,-31,9,-37,0,-35,-4,-32,
    -18,-24,-13,-33,-26,-27,-40,-16,-46,-9,-38,-14);
  poly('#874039',-56,-37,-36,-33,-42,-52,-28,-42,-19,-59,-6,-49,0,-68,5,-53,14,-63,7,-48,34,-57,25,-47,
    38,-50,30,-44,42,-44,28,-41,18,-43,10,-42,-9,-38,-29,-33,-38,-27,-54,-21,-42,-31);
  poly('#b0523d',-54,-38,-33,-34,-40,-47,-27,-38,-36,-32,-46,-30);
  path('#ff9252',2,-53,-37,-39,-35,-33,-32);
  path('#dd7046',2,-41,-48,-27,-39,-19,-54,-9,-46);
  line(-4,-48,-1,-58,'#ba5d41',2);
  path('#a7523e',2,-41,-24,-28,-33,-6,-40,7,-47);
  path('#be5a41',1,-50,-15,-43,-19,-31,-22);
  path('#873b39',2,27,-41,38,-37,48,-27);
  path('#843c3b',2,28,-32,35,-25,38,-16);
  path(ink,2,5,-60,14,-75,21,-78,25,-77);
  path(ink,2,-31,-49,-42,-56,-55,-57);
}
function paperFolder(){
  // Blank card stock. Only the loose top edges of the papers are visible.
  box(-59,-1,119,100,4,ink);box(-56,1,113,95,3,'#c67341');
  poly(ink,-54,10,-54,3,31,-3,34,18);
  poly('#ffe3b1',-52,10,-52,5,29,-1,33,18);
  poly('#ad6848',-46,3,49,2,51,23,-46,23);
  poly('#fff3d4',-44,4,48,3,49,22,-44,22);
  poly(ink,-59,8,8,8,14,-5,37,-5,41,2,57,2,61,7,61,100,-59,100);
  poly('#cc783d',-56,11,10,11,16,-2,35,-2,39,5,56,5,58,8,58,98,-56,98);
  poly('#f6b654',-56,11,11,11,16,-2,35,-2,39,5,55,5,57,8,57,94,-56,94);
  path('#ffdb82',1,-55,11,11,11,16,-2,34,-2,38,5,54,5);
  rect(-56,12,2,82,'#ffce68');
}
function candidate(t){
  const shake=round(Math.sin(t/27)),breath=round(2*Math.sin(t/128));
  const blink=pulse(t,651,732,815,900)+pulse(t,1450,1500,1510,1590);
  const look=round(-3+7*between(t,388,465)-5*between(t,850,950)+2*between(t,1550,1600));
  at(240,93,()=>{
    rumpledSuit();
    at(shake,breath,()=>{
      candidateFace(blink,look,breath,shake);
      bedHead();
      sweatDrop(-44,-15+(t/71)%32,.82);sweatDrop(43,3+(t/49)%24,.62);
      sweatDrop(-67,-6+breath);sweatDrop(65,-32-breath,.75);
      for(const x of [-83,77]){
        path('#fff1a5',2,x,-27+breath,x+5,-19+breath);
        path('#ffe480',2,x-8,-16+breath,x,-13+breath);
      }
    });
    at(-shake,72+2*shake-breath,()=>{
      paperFolder();
      both(()=>{
        box(-74,10,23,50,8,ink);box(-71,13,19,46,7,'#d15d4b');
        for(let i=0;i<3;i++){
          const x=-72-i%2*3,y=10+i*11;
          box(x,y,26-i,15,6,ink);box(x+2,y+2,22-i,11,4,'#de7256');
          box(x+3,y+2,20-i,8,3,'#ffab70');box(x+13,y+3,8,5,2,'#ffde9b');
        }
      });
    });
  });
}
function elevator(t,id){
  const n=game.job.index+1,open=round(Math.max(0,Math.min(1,(t-1290)/350))*85);
  rect(-160,-280,850,880,'#323456');
  for(let x=-161;x<680;x+=26) {
    rect(x,-210,3,700,'#262645');rect(x+3,-210,1,700,'#6a6082');
  }
  rect(123,16,234,400,ink);rect(127,20,226,400,'#ad634d');
  rect(131,24,218,400,'#eeb663');rect(134,27,212,400,'#583954');
  rect(138,31,204,400,ink);
  box(203,37,74,26,3,'#50243c');box(206,39,68,21,2,'#23142f');
  poly('#fd7841',214,54,222,44,230,54);
  label('0'+Math.min(n,Math.floor(t/1160*(n+1))),249,43,red,2,'center',.5);
  rect(143,67,194,500,'#fc9857');
  for(let i=0;i<8;i++)rect(154+i*24,68,2,460,'#ce5b42');
  rect(145,72,190,32,'#ffe9ad');rect(145,104,190,4,'#783549');
  rect(155,78,170,20,paper);rect(162,85,156,4,'#fffaed');
  rect(148,163,184,7,'#693653');rect(148,164,184,3,'#ffcf68');
  for(const x of [110,355]){
    rect(x,17,10,420,ink);rect(x+2,21,6,388,'#aa645c');
    rect(x+3,21,2,390,'#ffb966');
  }
  for(const x of [83,395]){
    box(x-15,37,30,36,6,'#362746');box(x-12,40,24,29,4,'#eb975d');
    rect(x-8,43,16,21,'#ffe892');rect(x-6,45,12,17,paper);
    for(const v of [43,59])rect(x-15,v,30,3,'#9c534f');
    poly('#ffc76924',x-12,70,x+10,70,x+21,119,x-20,119);
  }
  at(240,0,()=>both(()=>{
    rect(-97,67,97-open,420,'#58577c');
    rect(-94,67,Math.max(0,90-open),420,'#a09fc1');
    rect(-91,67,Math.max(0,84-open),420,'#787fa2');
    rect(-97,67,97-open,3,'#b9b9d4');
    for(let w=0;w<78-open;w+=15)rect(-90+w,71,4,320,'#8996b7');
    if(open<62){
      poly('#ced6ef66',-94,126,-7-open,77+open*.56,-7-open,93+open*.56,-94,142);
      poly('#c7d7ee55',-94,148,-7-open,99+open*.56,-7-open,104+open*.56,-94,153);
    }
    rect(-7-open,68,6,400,ink);
    rect(-6-open,68,1,400,'#c5d2db');
  }));
  box(363,101,28,52,3,ink);box(366,104,22,46,2,'#6c6e92');
  for(let i=0;i<2;i++){oval(377,117+i*20,8,8,ink);oval(377,117+i*20,6,6,i?'#9c99ae':gold);}
  rect(377,114,1,7,ink);path(ink,1,374,117,377,114,380,117);
  rect(377,134,1,7,ink);path(ink,1,374,138,377,141,380,138);
  plant(56,183);
  box(421,100,80,48,5,ink);box(423,102,76,44,5,'#cd8055');
  box(425,104,72,40,4,'#442c48');label('HR',449,111,paper,2,'center',1);
  path(gold,2,460,133,438,133);poly(gold,441,128,431,134,441,140);
}
function introBackdrop(idx,id){
  if(idx===0){
    busInterior();
  }else if(idx!==1){
    floorArt(id);
    if(idx===2)at(245,0,()=>chair(id===1||id===2));
    if(idx===3){
      character(1000,{id});
      rect(-170,-255,840,850,'#08081cea');
      // The only lights left are in the chair.
      box(189,45,111,98,25,'#08091a');
    }
  }
}
function introScene(idx,id,t) {
  if(idx===0){busMotion(t);candidate(t);}
  if(idx===1)elevator(t,id);
  if(idx===2)floorDetail(id,t);
  if(idx===3){
    at(245,99,()=>both(()=>{
      const size=round(Math.min(1,t/420)*7);
      if(size){
        oval(-20,0,24,size+9,'#ec093023');
        oval(-20,0,19,size+5,'#ff112633');
        poly('#ff1739',-38,-size-4,-7,0,-10,size,-25,size+1);
        rect(-25,-1,12,3,'#ff8261');rect(-20,-3,3,7,'#fff4be');
        rect(-36,-1,31,1,'#ff2536');
      }
    }));
  }
  if(idx>=4){
    floorDetail(id,t);
    character(t,{id,talking:audio.muted?t<1530&&t%224<122:audio.speaking()});
  }
}

function storyMatte(w,h,top,bottom,id){
  // On tall displays keep the illustration between two strips of film.
  const tint=stageColors[id],mid=round(w/2);
  const upper=top-12,lower=bottom+17;
  rect(0,0,w,upper,'#181733');
  rect(0,lower,w,h-lower,'#181733');
  for(const y of [upper-12,lower]){
    rect(0,y,w,12,'#0e1026');
    rect(0,y+5,w,1,'#313353');
    for(let x=3;x<w;x+=16)box(x,y+3,9,6,1,'#505579');
  }
  rect(0,upper,w,2,tint);rect(0,lower-2,w,2,tint);
  if(upper>=119)logo(mid,round(upper*.44),3);
  if(upper>=78)label('ОФИС 0'+(game.job.index+1)+'  /  '+game.job.topic,mid,upper-35,tint,1.5,'center',.5);
  if(h-bottom>110){
    const y=round((h+bottom+60)/2);
    label('Нажми на экран, чтобы продолжить',mid,y,ice,1,'center',.5);
    spark(mid-110,y+4,tint,2);spark(mid+110,y+4,tint,2);
  }
}
function storyCaption(W,H,idx,elapsed){
  const mid=round(W/2),w=Math.min(420,W-20);
  const bottom=Math.min(H-77,storyTop()+223);
  if(H>=410)storyMatte(W,H,storyTop(),bottom,game.id);
  panel(mid-w/2,bottom,w,65,true);
  const who=storyboard[idx][3]||(idx<3?'КАНДИДАТ':bossName);
  label(who,mid-w/2+13,bottom+10,idx<3?gold:'#ff8872',1,'left',.5);
  if(storyboard===arrivalStory&&idx===5)label('Ответы на английском',mid+w/2-13,bottom+10,ice,1,'right',.5);
  const subtitle=storyboard[idx][2];
  centerText(subtitle,mid,bottom+21,w-20,26);
  for(let i=0;i<storyboard.length;i++){
    const x=mid-w/2+14+i*13;
    rect(x,bottom+51,10,3,i<idx?gold:'#525978');
    if(i===idx)rect(x,bottom+51,10*elapsed/storyboard[i][1],3,paper);
  }
  label('ДАЛЬШЕ',mid+w/2-26,bottom+49,gold,1,'right',.5);
  poly(gold,mid+w/2-20,bottom+47,mid+w/2-14,bottom+52,mid+w/2-20,bottom+57);
  target('forward','Дальше',0,39,W,H-39);
  action('skip','Пропустить',W-118,9,108);
}

// Career scenes use the same timed frames, caption and skip controls as the bus ride.
function careerStory(job,all){
  const next=all[job.index+1];
  const gifts=[
    'Вместо ручки мне вручили ракетку.',
    'Кот подарил коробку. Свою лучшую!',
    'Шар предсказал мой первый оклад.',
    'Мой первый отчёт уже на столе.',
    'Колокол звенит в мою честь!',
    'Пропуск выдали при свечах.',
    'Доступ к серверной разрешён.'
  ];
  const frames=[
    ['shake',2400,job.company+'. Вы приняты!',job.name],
    ['badge',2550,'Моя новая должность — '+job.role+'.','СОТРУДНИК'],
    ['desk',2500,gifts[job.index],'СОТРУДНИК'],
    ['salary',2400,'Первая зарплата! Угощаю чаем.','СОТРУДНИК']
  ];
  if(next)frames.push(
    ['vacancy',2900,next.company+' ищет '+next.role+'!','НОВАЯ ВАКАНСИЯ'],
    ['call',2600,'Ставлю чайник. Приходи, разберёмся.','МАСТЕР ЛИ']
  );
  else frames.push(
    ['teacher',4200,'Теперь ты учитель.','МАСТЕР ЛИ'],
    ['credits',4900,'Спасибо за игру!','BIG SCARY BOSS']
  );
  return frames;
}
function employed(t){
  rumpledSuit();
  at(0,round(Math.sin(t/230)),()=>{
    candidateFace(t%2200<120?1:0,2,0,0);bedHead();
    rect(-13,22,27,10,'#ffc184');
    path(ink,2,-12,23,-7,28,3,29,10,25,12,22);
    path('#fff6c6',1,-7,26,1,27,8,25);
  });
}
function careerRoom(kind,job){
  if(kind==='call'){
    at(240,103,teaHouse);
  }else if(['vacancy','teacher','credits'].includes(kind)){
    rect(-200,-300,900,800,'#201938');
    at(0,10,()=>highRises(123));
    for(let x=-62;x<650;x+=106){
      rect(x,-260,7,447,ink);rect(x+6,-260,2,447,'#664262');
    }
    rect(-180,163,860,300,'#613552');rect(-160,164,830,4,'#e7985e');
  }else floorArt(job.art);
}
function employeeSprite(t,scale){
  const art=document.createElement('canvas'),previous=ctx;
  art.width=200;art.height=240;ctx=art.getContext('2d');
  at(100,80,()=>employed(t));
  ctx=previous;ctx.imageSmoothingEnabled=false;
  ctx.drawImage(art,round(-100*scale),round(-80*scale),round(200*scale),round(240*scale));
}
function badge(job,t){
  const x=240,y=111+round(3*Math.sin(t/340));
  at(x,y,()=>{
    both(()=>{
      path(ink,14,-74,-140,-13,-47);path('#a8304b',10,-72,-140,-11,-47);
      path('#f35a4b',3,-69,-140,-9,-47);
    });
    box(-116,-58,232,135,12,'#19162a99');
    box(-116,-62,232,132,11,ink);box(-112,-58,224,124,8,paper);
    rect(-112,-41,224,24,stageColors[job.art]);rect(-112,-17,224,2,ink);
    box(-18,-55,36,8,3,ink);rect(-8,-69,16,19,'#656181');rect(-6,-68,8,17,ice);
    label(job.company,0,-35,ink,1.5,'center',.5);
    box(-104,-9,70,68,5,ink);box(-101,-6,64,62,3,'#5984a4');
    ctx.save();ctx.beginPath();ctx.rect(-101,-6,64,62);ctx.clip();
    at(-69,25,()=>employeeSprite(t,.37));
    ctx.restore();
    label('СОТРУДНИК',36,-2,'#84404d',1,'center',.5);
    centerText(job.role,36,10,129,26,ink);
    for(let i=0;i<31;i++)rect(-24+4*i,42,1+i%3,12,ink);
    spark(108,-53,paper,6);spark(-108,52,gold,5);
    if(job.art===6){candlestick(-132,64,t);candlestick(132,64,t);}
  });
}
function careerArt(kind,job,t){
  const id=job.art,ts=Math.sin(t/190);
  if(kind==='badge'){rect(-160,-260,850,820,'#1c103b80');badge(job,t);return;}
  if(kind==='shake'){
    at(315,91,()=>{jacket(id===1);bossHead(id,3,false,false,true,t%380<180,t);});
    at(161,102,()=>employeeSprite(t,.75));
    rect(-160,164,840,51,'#5c3748');rect(-160,163,840,4,'#efae6c');
    const y=round(150+6*ts);
    at(240,y,()=>{
      both(side=>{
        path(ink,30,-98,1,-52,-17,-15,-11);
        path(side<0?'#326488':suits[id][1],24,-94,4,-50,-14,-16,-8);
        rect(-39,-15,10,22,side<0?'#77b6c2':paper);
      });
      poly(ink,-34,-17,-16,-17,-8,-22,12,-17,34,-17,34,11,24,14,12,25,-1,22,-19,12,-34,10);
      poly('#ffac72',-31,-14,-12,-14,18,6,7,21,-14,11,-31,7);
      const [,skin,shade]=materials[id];
      poly(shade,-22,-5,-8,-18,8,-16,29,-13,29,9,19,10,9,17,-6,3,-14,5);
      poly(skin,-18,-6,-7,-16,10,-12,30,-12,29,4,17,6,2,-5,-11,1);
      path(ink,2,-19,-4,-12,2,-2,-2,14,12);
      for(let j=0;j<3;j++){
        const x=-19+j*7,v=6+j*4;box(x,v,11,9,3,ink);box(x+2,v+1,7,6,2,skin);
      }
      for(let i=0;i<3;i++)line(0+9*i,-28,(-1+i)*16+6,-42,paper,2);
    });
    return;
  }
  if(kind==='salary'){
    rect(-180,-240,830,800,'#180e2bb8');
    at(240,129,()=>{
      const lift=round(43*between(t,50,670));
      poly(ink,-86,-19,0,-78,86,-19,86,60,-86,60);
      poly('#e49348',-82,-17,0,-74,82,-17,82,56,-82,56);
      box(-65,-31-lift,130,76,4,ink);box(-62,-28-lift,124,70,3,mint);
      box(-56,-22-lift,112,56,5,'#27906c');oval(0,6-lift,24,24,mint);label('$',0,-6-lift,ink,3,'center',1);
      poly(ink,-86,-20,0,13,86,-20,86,64,-86,64);
      poly(gold,-82,-14,0,18,82,-14,82,59,-82,59);
      path('#d56836',3,-79,55,-24,13,0,22,24,13,79,55);
      oval(0,25,12,12,'#bc3a37');oval(0,23,10,10,red);spark(0,22,gold,6);
      for(let j=0;j<10;j++)spark((j%2?1:-1)*(93+12*(j%3)),-55+j*10,paper,3+round(2*Math.sin(t/140+j)));
    });return;
  }
  if(kind==='call'){
    at(226,102,()=>masterLi(t,false,false,true));
    at(266,122,()=>{ctx.scale(.85,.85);teaPot(t);});
    phone(124,166);return;
  }
  if(kind==='credits'){
    rect(-170,-245,850,850,'#1613309e');
    logo(240,54,3);label('HEAD OF MARKETING',240,104,gold,2,'center',.5);
    label('7 компаний  ·  21 урок  ·  105 терминов',240,134,paper,1,'center',.5);
    label('Наставник   Мастер Ли',240,157,mint,1,'center',.5);
    label('Главная роль   Ты',240,175,paper,1.5,'center',.5);
    return;
  }
  const evening=kind==='vacancy',final=kind==='teacher';
  if(!evening&&!final)floorDetail(id,t);
  at(final?173:evening?164:239,102,()=>employeeSprite(t,.78));
  if(final)at(314,100,()=>masterLi(t+740));
  rect(-160,165,840,66,'#743f4b');rect(-160,165,840,4,'#e7985e');
  if(final){
    at(248,172,()=>{ctx.scale(.6,.6);teaPot(t);});
    box(117,174,172,25,3,ink);label(job.role,203,181,gold,1.5,'center',.5);
  }else{
    const x=evening?212:164,y=evening?128:140;
    box(x,y,159,62,5,ink);rect(x+5,y+5,149,50,'#334875');box(x-9,y+59,177,8,2,ink);rect(x-7,y+60,173,3,ice);
    if(evening){
      label('ВАКАНСИЯ',x+79,y+11,mint,1,'center',.5);
      centerText(companies[job.index+1].company,x+79,y+22,141,26,paper,1);
      mug(140,180,false);vapor(141,151,t);
    }else{
      label(job.topic.toUpperCase(),x+80,y+18,paper,1.5,'center',.5);
      for(let i=0;i<14;i++)rect(x+13+i*10,y+38,7,5,mint);
      if(id===1){
        box(341,143,46,39,3,ink);rect(344,146,40,33,'#e68c4d');rect(359,146,9,29,gold);
        poly('#ffbc75',341,143,355,132,391,132,387,144);label('MEOW',364,158,ink,1,'center',.5);
      }
      if(id===0){line(135,164,160,191,ink,8);oval(134,161,21,21,ink);oval(134,161,18,18,red);oval(118,141,7,7,paper);}
      if(id===5)spark(359,123,gold,6);
      if(id===6)candlestick(356,187,t);
    }
  }
}
if(typeof module!=='undefined')module.exports={careerStory};
