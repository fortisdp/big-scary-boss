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
    // The blackout is a hard cut. Keep the boss on screen between his lines.
    if(kind==='dark'||kind==='work')return;
    const p=between(age,0,kind==='hello'?128:210);
    if(p>=1)return;
    ctx.save();ctx.globalAlpha=1-p;
    if(blend&&last.width===W&&last.height===H)ctx.drawImage(last,0,0);
    else rect(0,0,W,H,ink);
    ctx.restore();
  }
  // Rasterize at native resolution before scaling the pixel outlines.
  function actor(x,y,scale,draw){
    if(!portrait){
      portrait=document.createElement('canvas');
      portrait.width=228;portrait.height=334;
    }
    const prev=ctx;
    ctx=portrait.getContext('2d');ctx.clearRect(0,0,228,334);
    at(114,90,draw);
    ctx=prev;ctx.imageSmoothingEnabled=false;
    ctx.drawImage(portrait,round(x-114*scale),round(y-90*scale),round(228*scale),round(334*scale));
  }
  return {cut,transition,actor};
})();

function storyBackdrop(kind,job){
  switch(kind){
    case 'nerves':busInterior();break;
    case 'building':Commute.facade(job);break;
    case 'lift':liftInterior();break;
    case 'dark':rect(-180,-400,880,910,'#000');break;
    default:floorArt(job.art);
  }
}

function stillFrame(kind){
  return ({nerves:555,building:845,lift:1470,dark:808,work:740})[kind]??1050;
}
function storySound(kind,id){
  audio.stopVoice();
  if(kind==='building'){
    audio.tone(523,523,.36,.09);
    audio.tone(784,784,.55,.075,.14);
  }else if(kind==='lift'){
    lastLiftCue=0;
    audio.clip('switch',.23,1.1);
    audio.mumble(8,5,0,.29);
  }else if(kind==='room')audio.mumble(8,4,0,.26);
  else audio.play(kind,id);
}

let lastLiftCue=-1;
function liftVoice(t){
  // Cue the two repetitions against the picture, so skipping cancels them.
  const cue=liftCue(t);
  if(cue===lastLiftCue)return;
  lastLiftCue=cue;
  if(cue===1||cue===2)audio.mumble(8,5,0);
  if(cue===3)audio.tone(988,988,.45,.11);
}

function storyFrame(kind,job,t){
  const id=job.art;
  const talking=!reduced.matches&&(audio.muted||!audio.effectVolume?t%187<98&&t<(kind==='lift'?3180:1560):audio.speaking());
  switch(kind){
    case 'nerves':{
      busMotion(t);
      const bump=pulse(t,1510,1620,1640,1820);
      at(240+3*Math.sin(t/247),97+2*Math.cos(t/185)-5*bump,()=>Applicant.draw(job.index,t));
      CityPaint.halo(147,96,106,'#ffb562',.21);
      break;
    }
    case 'building':Commute.doors(t);break;
    case 'lift':enterLift(t,job.index,talking);break;
    case 'room':
      floorDetail(id,t);
      at(245,0,()=>chair(id===1||id===2));
      break;
    case 'dark':redEyes(t);break;
    case 'hello':case 'work':{
      const offset=officeHabits[id].start;
      const time=kind==='work'?offset+t:offset*(t/2380);
      floorDetail(id,t+(kind==='work'?2380:0));
      character(time,{id,talking});
      break;
    }
  }
}

function liftInterior(){
  // Camera inside the lift facing the landing. The candidate approaches
  // from the hall, with the doors moving behind his shoulders.
  rect(-170,-350,860,900,'#302640');
  at(240,0,()=>{
    both(()=>{
      rect(-340,-142,229,470,'#413659');
      for(let x=-324;x<-117;x+=32){
        rect(x,-135,3,454,'#352947');rect(x+3,-135,1,454,'#806073');
      }
      rect(-185,-100,26,380,ink);
      rect(-182,-95,20,370,'#aa5851');rect(-177,-95,10,370,'#ffb557');
      rect(-175,-95,5,370,paper);
      rect(-161,103,44,60,'#191933');rect(-159,105,40,56,'#5d4a66');
      rect(-144,151,22,3,ink);
      for(let i=0;i<3;i++){
        oval(-135,116+i*13,5,5,ink);oval(-135,116+i*13,3,3,i?'#b0867b':gold);
      }
      rect(-118,-106,23,506,ink);rect(-115,-108,17,505,'#92566a');
      rect(-112,-110,9,506,'#d7805f');rect(-112,-110,3,506,'#ffd478');
      rect(-108,-102,2,506,'#eeb572');
      CityPaint.halo(-174,90,55,'#ffa455',.48,3);
    });
    rect(-96,29,192,249,'#df7e59');
    rect(-92,35,184,204,'#ffc778');
    for(const x of [-87,-71,60,76])rect(x,36,9,199,'#c67659');
    rect(-53,65,106,141,ink);rect(-49,69,98,125,'#74415a');rect(-42,72,84,113,'#aa5a59');
    rect(-90,164,180,3,'#81365a');rect(-94,170,188,153,'#955362');
    box(-108,3,216,35,4,ink);box(-104,6,208,27,3,'#7a465b');
    rect(-102,30,204,3,'#f9bb6d');rect(-102,7,204,2,'#d09370');
    box(-37,10,74,18,3,ink);
    rect(-89,12,40,6,'#ffc75f');rect(49,12,40,6,'#ffc75f');
    rect(-89,13,40,3,paper);rect(49,13,40,3,paper);
  });
}
function enterLift(t,rank,talking){
  const approach=between(t,0,1240),close=between(t,810,1530);
  const steps=Math.sin(t/94)*(1-approach);
  at(240,0,()=>{
    both(()=>{
      const w=round(6+90*close),x=-96;
      rect(x,38,w,410,ink);
      rect(x+2,38,w-5,405,'#686787');
      if(w<12)return;
      ctx.save();ctx.beginPath();ctx.rect(x+2,38,w-5,410);ctx.clip();
      at(x+w-2,38,()=>{
        rect(-90,0,85,241,'#504969');
        rect(-90,0,84,59,'#665d7b');rect(-87,0,1,286,'#90899f');
        poly('#93819d',-91,47,-3,2,-3,16,-91,61);
        poly('#7f758e',-91,67,-3,22,-3,25,-91,70);
        rect(-85,138,79,3,'#be7981');rect(-85,141,79,2,'#332f51');
      });
      ctx.restore();
    });
    const up=t>1470;
    poly(up?gold:'#996356',-25,22,-19,15,-13,22);
    const floor=round((rank+1)*between(t,1430,3180));
    label('0'+floor,9,13,up?gold:'#db9161',1.5,'center',.5);
    CityPaint.halo(0,43,104,'#ffc376',.35,.57);
  });
  const sway=round(5*steps);
  StoryFilm.actor(240+sway,109+4*Math.abs(steps)+2*Math.sin(t/184),.52+.41*approach,
    ()=>Applicant.draw(rank,t,true,talking));
}

function redEyes(t){
  const open=between(t,203,511);
  if(!open)return;
  const h=round(9*open);
  if(!h)return;
  at(245,103,()=>both(()=>{
    CityPaint.halo(-23,1,42,'#ff001b',open*.55,.5);
    poly('#ed092b',-43,-h-3,-10,1,-13,h-1,-21,h+1,-32,h-1);
    poly('#ff4e45',-40,1-h,-11,2,-31,3);
    if(h>4){
      rect(-27,0,9,2,'#ffb77a');rect(-23,-2,2,6,'#ffdb9d');
    }
  }));
}
