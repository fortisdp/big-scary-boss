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
  if(kind===journeys[job.id].ride)Ride.paint(kind);
  else if(Entrances[kind])Entrances[kind].paint();
  else if(kind==='building')Commute.facade(job);
  else if(kind==='dark')rect(-180,-400,880,910,'#000');
  else floorArt(job.art);
}
function stillFrame(kind){
  return Entrances[kind]?.still??({building:845,dark:808,work:740})[kind]??610;
}

// Cue props from the same clock as the dialogue. No delayed footsteps or
// bell strikes can be left in the queue after skipping the film.
let lastVoice=-1,lastSound=-1;
function storySound(kind,id){
  audio.stopVoice();
  if(kind==='building'){
    const f=[523,587,659,740,494,440,392][id];
    audio.tone(f,f,.36,.09);audio.tone(1.5*f,1.5*f,.55,.075,.14);
  }else if(Entrances[kind]){
    lastVoice=lastSound=-1;
  }else if(kind==='room')audio.mumble(8,4,0,.26);
  else if(kind===journeys[game.job.id].ride)audio.play('nerves',id);
  else audio.play(kind,id);
}
function entryAudio([kind,,,,beats],t){
  if(!beats)return;
  const cue=thoughtIndex(beats,t);
  if(cue>lastVoice){
    lastVoice=cue;
    audio.mumble(8,Math.min(8,Math.ceil(beats[cue][1].length/4)),0,.06);
  }
  const s=Entrances[kind].sounds.findLastIndex(start=>t>=start);
  if(s<=lastSound)return;
  lastSound=s;
  switch(kind){
    case 'foyer':audio.tone(830+s*49,405,.085,.14);audio.tone(1970,611,.06,.05,0,'noise');break;
    case 'coatroom':audio.tone(520,850,.12,.08,.02,'triangle');audio.tone(810,515,.24,.1,.115,'triangle');break;
    case 'curtain':[659,988,1319].forEach((f,i)=>audio.tone(f,f,.58,.083,i*.085));break;
    case 'skybridge':audio.tone(156,53,.1,.12,0,'triangle');audio.tone(540,241,.08,.047,0,'noise');break;
    case 'exchange':[524,1047,1510].forEach(f=>audio.tone(f,f,1,.12));break;
    case 'vault':
      if(s===3){audio.tone(84,38,.88,.19,0,'triangle');audio.tone(360,92,.86,.09,0,'noise');}
      else audio.clip('switch',.39,s===2?.42:.69);
      break;
    case 'lift':
      if(s===0)audio.tone(87,257,.9,.061,0,'sine');
      else audio.tone(988,988,.44,.1);
  }
}

function storyFrame(kind,job,t){
  const id=job.art;
  const talking=!reduced.matches&&(audio.muted||!audio.effectVolume?t%187<97&&t<(Entrances[kind]?3090:1560):audio.speaking());
  if(kind===journeys[job.id].ride){Ride.draw(kind,job,t);return;}
  if(Entrances[kind]){Entrances[kind].draw(t,job,talking);return;}
  switch(kind){
    case 'building':Commute.doors(t,job);break;
    case 'room':
      floorDetail(id,t);
      at(245,0,()=>chair(id===1||id===2));
      break;
    case 'dark':redEyes(t,id);break;
    case 'hello':case 'work':{
      const offset=officeHabits[id].start;
      const time=kind==='work'?offset+t:offset*(t/2380);
      floorDetail(id,t+(kind==='work'?2380:0));
      character(time,{id,talking});
      break;
    }
  }
}

function redEyes(t,id){
  const open=between(t,203,511);
  const h=round(9*open);
  if(!h)return;
  at(245,103,()=>both(side=>{
    const y=round(h*(1-.9*pulse(t,774,860,879,996)));
    CityPaint.halo(-23,1,42,'#ff001b',open*.55,.5);
    if(id===1||id===4){
      oval(-22,0,13,y,'#ff2633');
      rect(-24,-y,4,2*y,'#31061a');
      if(y>5)rect(-29,-4,4,3,'#ffbec1');
      if(id===4)line(-40,-6,-31,0,'#ff3546',2);
    }else if(id===3){
      for(let i=-y;i<=y;i+=3)rect(-32,i,18,2,'#ff193a');
    }else{
      const wide=id===5?6:0;
      poly('#ed092b',-43-wide,-h-3,-10,1,-13,h-1,-21,h+1,-32-wide,h-1);
      poly('#ff4e45',-40-wide,1-h,-11,2,-31,3);
      if(h>4){
        rect(-27,0,9,2,'#ffb77a');rect(-23,-2,2,6,'#ffdb9d');
        if(id===6&&side===1)oval(-16,-4,3,3,'#ff8b7e');
        if(id===2)path('#ff3554',1,-43,-h-3,-50,-h-7,-43,2,-37,6);
      }
    }
  }));
}
