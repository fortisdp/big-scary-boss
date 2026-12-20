'use strict';

// Dissolve only the illustration. Controls and subtitles remain crisp.
const StoryFilm=(()=>{
  let last,portrait,blend=false;
  function cut(copy){
    blend=copy;
    if(!copy)return;
    if(!last)last=document.createElement('canvas');
    if(last.width!==scene.width||last.height!==scene.height){
      last.width=scene.width;last.height=scene.height;
    }
    last.getContext('2d').drawImage(scene,0,0);
  }
  function transition(age,kind){
    const memory=kind==='memory'||kind==='dark';
    const p=between(age,0,memory?420:230);
    if(p>=1)return;
    ctx.save();
    ctx.globalAlpha=1-p;
    if(blend&&last.width===W&&last.height===H)ctx.drawImage(last,0,0);
    else rect(0,0,W,H,ink);
    if(memory){
      ctx.globalAlpha=.31*Math.sin(p*Math.PI);
      rect(0,0,W,H,'#ffda91');
    }
    ctx.restore();
  }
  // Rasterize at native resolution before scaling the pixel outlines.
  function actor(x,y,scale,draw){
    if(!portrait){
      portrait=document.createElement('canvas');
      portrait.width=228;portrait.height=264;
    }
    const prev=ctx;
    ctx=portrait.getContext('2d');ctx.clearRect(0,0,228,264);
    at(114,90,draw);
    ctx=prev;ctx.imageSmoothingEnabled=false;
    ctx.drawImage(portrait,round(x-114*scale),round(y-90*scale),round(228*scale),round(264*scale));
  }
  return {cut,transition,actor};
})();

function storyBackdrop(kind,job){
  switch(kind){
    case 'nerves':busInterior();break;
    case 'walk':case 'firstDay':Commute.facade(job,kind==='firstDay');break;
    case 'lift':break; // Doors move in front of the passenger.
    case 'memory':case 'teacher':case 'call':at(240,103,TeaRoom.backdrop);break;
    case 'vacancy':case 'credits':eveningOffice();break;
    default:floorArt(job.art);
  }
}
function stillFrame(kind){
  return ({nerves:520,lift:1690,walk:1220,memory:1160,dark:1520,firstDay:1260,desk:1820,work:740})[kind]??1090;
}
function storySound(kind,id){
  audio.stopVoice();
  switch(kind){
    case 'memory':
      [523,659,784].forEach((f,i)=>audio.tone(f,f,.68,.073,i*.08));
      audio.mentor(12,true);break;
    case 'call':audio.tone(730,730,.18,.08);audio.tone(918,918,.18,.08,.09);audio.mentor(8,true);break;
    case 'teacher':audio.mentor(10,true);break;
    case 'shake':audio.mumble(id,6,1,.07);break;
    case 'badge':audio.clip('switch',.34,1.46);audio.tone(880,880,.27,.12,.13);break;
    case 'walk':case 'firstDay':case 'desk':break;
    case 'salary':case 'credits':audio.flourish();break;
    case 'vacancy':audio.tone(660,660,.25,.12);audio.tone(988,988,.48,.13,.13);break;
    default:audio.play(kind,id);
  }
}
// Short cues follow the action even when the volume panel pauses the film.
let lastCue=-1;
function storyCue(kind,t){
  if(reduced.matches)return;
  if(kind==='walk'||kind==='firstDay'){
    const step=Math.floor(t/(kind==='walk'?270:310));
    if(step!==lastCue){
      audio.tone(step%2?133:162,54,.084,.13,0,'triangle');
      audio.tone(900,415,.061,.044,0,'noise');
      if(lastCue<6&&step===6)audio.tone(1047,1047,.25,.09);
      lastCue=step;
    }
  }else if(kind==='desk'){
    const key=Math.floor(t/195);
    if(key!==lastCue&&key<10){audio.clip('key',.19,1.05+.09*(key%3));lastCue=key;}
  }
}
function storyFrame(kind,job,t){
  const id=job.art;
  const talking=!reduced.matches&&(audio.muted||!audio.effectVolume?t<1410&&t%224<122:audio.speaking());
  storyCue(kind,t);
  switch(kind){
    case 'nerves':
      busMotion(t);
      at(240+3*Math.sin(t/260),96+2*Math.cos(t/207),()=>candidate(t,job.index));
      CityPaint.halo(143,95,106,'#ffb562',.21);
      break;
    case 'walk':case 'firstDay':Commute.cross(t,job,kind==='firstDay');break;
    case 'lift':elevator(t,job);break;
    case 'memory':case 'call':case 'teacher':teaScene(kind,job,t,talking);break;
    case 'dark':lightsOut(id,t);break;
    case 'hello':case 'work':{
      const offset=officeHabits[id].start;
      const time=kind==='work'?offset+t:offset*(t/2210);
      floorDetail(id,t+(kind==='work'?2210:0));
      character(time,{id,talking});
      break;
    }
    default:careerArt(kind,job,t,talking);
  }
}

function teaScene(kind,job,t,talking){
  const memory=kind==='memory',final=kind==='teacher';
  at(240,103,()=>TeaRoom.animate(t));
  if(final){
    ctx.save();ctx.beginPath();ctx.rect(95,20,155,138);ctx.clip();
    StoryFilm.actor(170,97,.68,()=>employed(t,job));
    ctx.restore();
  }
  at(final?305:240,103,()=>masterLi(t,{
    explain:memory,bright:!memory,age:t,talking,success:memory?-1:t-260
  }));
  if(kind==='call'){
    const ring=pulse(t,0,90,440,620);
    phone(125+ring*2*Math.sin(t/33),166);
    if(ring){
      path(gold,2,94,102,86,96,90,91);
      path(gold,2,154,99,163,92,162,86);
    }
  }
  if(final){
    // Two cups sit side by side on the same low tea table.
    oval(164,169,43,6,'#25172aa1');
    for(const x of [148,181]){
      box(x-11,155,22,15,5,ink);box(x-9,156,18,11,4,'#e59762');
      rect(x-7,158,14,6,paper);rect(x-7,163,14,2,'#438070');
      oval(x,155,11,4,ink);oval(x,155,9,3,paper);oval(x,155,7,2,'#a85536');
      TeaRoom.vapor(x,150,t+x*8);
    }
    return;
  }
  if(!memory)return;
  const glow=ctx.createRadialGradient(240,102,61,240,102,202);
  glow.addColorStop(0,'#ffc3650d');glow.addColorStop(.67,'#ffa3513b');glow.addColorStop(1,'#491d43be');
  rect(-170,-290,880,790,glow);
  for(let i=0;i<28;i++){
    const x=240+(i%2?1:-1)*(74+i*49%113)+7*Math.cos(i+t/650),y=201-(i*39+t/28)%218;
    const s=round(1.3+1.1*Math.sin(i+t/301));
    if(i%3===0&&s)spark(x,y,'#ffe09b',s+1);
    else rect(x,y,s,s,'#ffd679b0');
  }
  at(240,0,()=>both(()=>{
    path('#ffdc89bb',1,-141,164,-141,182,-117,182);
    path('#ffdc89bb',1,-141,60,-141,42,-117,42);
    for(const y of [47,177])spark(-136,y,'#ffdb84',3);
  }));
}
function lightsOut(id,t){
  if(t<740){
    floorDetail(id,t);
    at(245,0,()=>chair(id===1||id===2));
  }else character(900,{id});
  const a=between(t,420,740);
  ctx.save();ctx.globalAlpha=a*(1-.058*between(t,740,915));
  rect(-170,-255,840,850,'#08081c');
  ctx.restore();
  if(t<740)return;
  box(189,45,111,98,25,'#08091a');
  at(245,99,()=>both(()=>{
    const size=round(between(t,780,1070)*7);
    if(!size)return;
    CityPaint.halo(-20,0,38,'#ff1631',.18+.14*size/7,.61);
    poly('#ff1739',-38,-size-4,-7,0,-10,size,-25,size+1);
    rect(-25,-1,12,3,'#ff8261');rect(-20,-3,3,7,'#fff4be');
    rect(-36,-1,31,1,'#ff2536');
    const w=round(74*pulse(t,1020,1170,1200,1540));
    if(w)rect(-27-w,-1,w,1,'#ff344cb3');
  }));
}
