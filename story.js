'use strict';

const storyboard=[
  ['nerves',1750,'Только бы не забыть английский...'],
  ['lift',1750,'Лифт едет. Пульс тоже.'],
  ['room',1650,'А где же начальник?'],
  ['dark',1760,'Вы пришли...'],
  ['hello',2300,'Рады видеть вас сегодня.'],
  ['work',2200,'Приступим сразу к делу!']
];
const stageColors=['#ffb449','#fe81a3','#ba98ff','#57ecdd'];

function candidate(t){
  const sweat=round(t/65)%27;
  const tremble=round(Math.sin(t/38));
  at(242+tremble,112,()=>{
    // Crumpled lapels, loose tie, nervous eyes.
    both(()=>{
      poly(ink,0,28,-63,45,-83,75,-94,146,0,146);
      poly('#376c91',0,32,-59,48,-78,76,-87,135,0,135);
      poly('#5497b0',-34,42,-61,56,-74,82,-52,62,-38,79);
      poly(ink,-34,34,-47,59,-29,58,-42,72,0,119,0,42);
      poly('#283f66',-32,38,-43,56,-22,55,-38,72,-6,104);
      poly(paper,0,51,-25,41,-14,72,0,61);
    });
    poly('#ea624f',-9,62,7,61,3,76,8,118,-14,117,-5,76);
    box(-47,-47,95,103,31,ink);box(-44,-43,89,96,28,'#c96654');
    box(-42,-44,80,91,27,'#ffae69');box(-40,-36,74,50,15,'#ffcc8c');
    both(side=>{
      oval(-45,11,10,14,ink);oval(-45,11,7,10,'#ff9d70');rect(-50,8,6,4,'#ce6f54');
      oval(-20,5,18,22,ink);oval(-20,5,16,20,'#fff7e1');
      if(t%1420<104)rect(-30,4,23,3,ink);
      else{oval(-17+tremble,5,5,8,ink);rect(-19,0,3,4,paper);}
      path(ink,3,-35,-18,-22,-20,-13,-26);
      path('#ce6251',2,-34,24,-27,28,-18,28);
      if(side<0){
        poly('#6ce6f9',-59,-10+sweat,-53,1+sweat,-59,5+sweat,-64,1+sweat);
        rect(-60,-3+sweat,2,5,paper);
        path('#ffdf81',3,-79,-29,-67,-18);path('#ffdf81',3,-63,-42,-60,-26);
      }
    });
    poly(ink,-45,0,-55,-18,-48,-40,-58,-53,-31,-51,-44,-69,-8,-62,16,-75,13,-64,35,-62,54,-47,56,-28,44,0,34,-22,22,-37,3,-23,-12,-21,-4,-34,-29,-25);
    poly('#563045',-44,-9,-51,-18,-44,-39,-52,-49,-23,-47,-35,-63,-9,-57,10,-69,6,-60,34,-58,50,-44,52,-30,44,-10,38,-27,21,-41,-5,-26,3,-40,-30,-29);
    poly('#a05b50',-39,-41,-19,-46,-22,-55,-6,-51,6,-61,2,-55,27,-53,39,-46,19,-48,1,-46,-23,-39);
    path('#c96654',2,-2,13,-6,20,1,21);
    path(ink,2,-13,38,-8,34,-1,36,5,33,12,37);
    // Résumé held in both hands.
    at(0,tremble*2-27,()=>{
      box(-57,74,114,88,3,ink);rect(-54,77,108,80,'#ffe6b4');
      label('CV',0,84,ink,2,'center',1);rect(-39,103,78,3,'#d2936b');
      both(()=>{for(let i=0;i<3;i++){box(-67,82+i*10,24,13,4,ink);box(-64,84+i*10,20,8,3,'#ffa862');}});
    });
  });
}
function elevator(t,id){
  const n=id+1,open=round(Math.max(0,Math.min(1,(t-1290)/350))*85);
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
  rect(143,67,194,500,'#ffdea6');
  at(240,0,()=>both(()=>{
    rect(-97,67,97-open,420,'#58577c');
    rect(-94,67,90-open,420,'#a09fc1');
    rect(-91,67,84-open,420,'#787fa2');
    rect(-97,67,97-open,3,'#b9b9d4');
    for(let w=0;w<78-open;w+=15)rect(-90+w,71,4,320,'#8996b7');
    rect(-7-open,68,6,400,ink);
    rect(-6-open,68,1,400,'#c5d2db');
  }));
  box(363,101,28,52,3,ink);box(366,104,22,46,2,'#6c6e92');
  for(let i=0;i<2;i++){oval(377,117+i*20,8,8,ink);oval(377,117+i*20,6,6,i?'#9c99ae':gold);}
  rect(377,114,1,7,ink);path(ink,1,374,117,377,114,380,117);
  rect(377,134,1,7,ink);path(ink,1,374,138,377,141,380,138);
  plant(80,216);
}
function introBackdrop(idx,id){
  if(idx===0){
    highRises(368);
    rect(-170,158,840,240,'#222039');
    for(let n=-140;n<650;n+=100) {
      rect(n,22,9,173,ink);rect(n,22,3,154,'#74638c');
      box(n-7,13,24,29,5,ink);box(n-4,16,18,22,5,'#ffa556');
      box(n-2,17,14,18,4,'#ffefad');
      rect(n-9,41,28,2,ink);rect(n+1,3,6,13,ink);
    }
    rect(-170,144,840,14,ink);rect(-170,145,840,3,'#cb8567');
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
  if(idx===0)candidate(t);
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
    character(t,{id,talking:t<1530});
  }
}

function storyCaption(W,H,idx,elapsed){
  const mid=round(W/2),w=Math.min(420,W-20);
  const bottom=H-77;
  panel(mid-w/2,bottom,w,65,true);
  const who=idx<3?'КАНДИДАТ':bossName;
  label(who,mid-w/2+13,bottom+10,idx<3?gold:'#ff8872',1,'left',.5);
  if(idx===5)label('Ответы на английском',mid+w/2-13,bottom+10,ice,1,'right',.5);
  const subtitle=storyboard[idx][2];
  label(subtitle,mid,bottom+26,paper,measure(subtitle,1.5,.5)>w-16?1:1.5,'center',.5);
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
