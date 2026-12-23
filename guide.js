'use strict';

// The way on. After an interview the camera leaves the office, flies to the next company
// and gives the map back. That company keeps glowing until the player is hired there, and
// a click on it says what is missing and who can help.
const Guide=(()=>{
  let trip=null,note=0,lit=0,litFrom=-Infinity;
  const cover=document.createElement('canvas');

  // ---------- Camera moves ----------
  // A shot is the centre of the visible map and its width, all in world pixels.
  const world=()=>CityCamera.world;
  function shotOf(v){
    const {viewWidth,viewBottom}=world();
    return {x:v.left+viewWidth/(2*v.zoom),y:v.top+viewBottom/(2*v.zoom),w:viewWidth/v.zoom};
  }
  const settled=s=>{
    const {viewWidth,viewBottom}=world(),zoom=viewWidth/s.w;
    return shotOf(CityCamera.project(world(),zoom,s.x-s.w/2,s.y-viewBottom/(2*zoom)));
  };
  const spot=n=>blocks(W,H,world(),CityCamera.view)[n];
  function closeUp(n){
    // The black strip and the sign take the top of the picture.
    const {viewWidth,viewBottom,scale}=world(),b=spot(n);
    const zoom=Math.min(2.3,(viewBottom-76*scale)/b.height,viewWidth/170);
    return settled({x:b.px,y:b.py-b.height/2-21*scale/zoom,w:viewWidth/zoom});
  }
  // The general plan: the company and the tea house together when both fit.
  function plan(n){
    const {viewWidth,viewBottom,scale}=world(),b=spot(n),tea=spot(0);
    const wide=Math.abs(b.px-tea.px)+190,high=Math.max(b.py,tea.py)-Math.min(b.py-b.height,tea.py-tea.height)+100*scale;
    // The map ends just above the northern towers: come closer until the sign fits over the roof.
    const fits=Math.min(viewWidth/wide,viewBottom/high),room=scale*(world().tall?101:70)/(b.py-b.height);
    const zoom=Math.max(.75,room,Math.min(1,fits));
    const w=viewWidth/zoom,h=viewBottom/zoom,s=scale/zoom;
    const mid=(lo,hi,a,b)=>lo>hi?lo+(hi-lo)*.7:Math.max(lo,Math.min(hi,(a+b)/2));
    // Keep the header, the zoom buttons and the sign above the roof clear of the company.
    // The tallest tower leaves no room for all of them, so the sign comes first.
    const y=mid(b.py+20+40*s-h/2,b.py-b.height-(world().tall?100:86)*s+h/2,b.py-b.height/2,tea.py-40);
    // A door just above the card has to stand to the left of the zoom buttons.
    const low=settled({x:b.px,y,w}).y+h/2-b.py<48*s;
    const x=mid(b.px+60+(low?96:14)*s-w/2,b.px-60-14*s+w/2,b.px,tea.px);
    return settled({x,y,w});
  }
  // Where the tour ends. With nothing left to reach, it is the whole city.
  const overview=n=>n?plan(n):settled({x:spot(0).px+180,y:spot(0).py-80,w:world().viewWidth/.75});
  // Pull back, travel, close in, with one steady perceived speed. After van Wijk and Nuij,
  // “Smooth and efficient zooming and panning”.
  function flight(a,b){
    const r=1.3,dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
    if(d<2){
      const k=Math.log(b.w/a.w);
      return {length:Math.abs(k)/r,at:u=>({x:a.x+dx*u,y:a.y+dy*u,w:a.w*Math.exp(k*u)})};
    }
    const root=(w,sign)=>{
      const q=(b.w*b.w-a.w*a.w+sign*r**4*d*d)/(2*w*r*r*d);
      return Math.log(Math.sqrt(q*q+1)-q);
    };
    const r0=root(a.w,1),r1=root(b.w,-1),length=(r1-r0)/r;
    return {length,at:u=>{
      if(u>=1)return b;
      const s=r*length*u+r0,k=a.w/(r*r*d)*(Math.cosh(r0)*Math.tanh(s)-Math.sinh(r0));
      return {x:a.x+dx*k,y:a.y+dy*k,w:a.w*Math.cosh(r0)/Math.cosh(s)};
    }};
  }
  const pace=(a,b,min=900)=>Math.max(min,Math.min(3200,700+780*flight(a,b).length));

  // ---------- The tour ----------
  const touring=()=>!!trip?.scenes;
  function light(n,delay=0){
    if(lit!==n){lit=n;litFrom=clock+delay;}
  }
  const goal=()=>{const c=HiringStory.goal(save,companies);return c?c.index+1:0;};
  function run(stops){
    let from=stops[0].view,time=0;
    const scenes=[];
    for(const stop of stops){
      const ms=stop===stops[0]?0:pace(from,stop.view);
      const path=flight(from,stop.view);
      scenes.push({...stop,path,start:time,fly:ms,end:time+ms+stop.hold});
      time+=ms+stop.hold;from=stop.view;
    }
    return scenes;
  }
  // `late` is for a company that was won some time ago, so there is no new place to announce.
  function tour(from,to,page,{late=false}={}){
    note=0;lit=0;selection=from;
    changeMode('lobby');
    cover.width=page.width;cover.height=page.height;cover.getContext('2d').drawImage(page,0,0);
    const fresh=late?undefined:Modes.unlockedBy(from);
    const last=companies[from-1],next=companies[to-1];
    const stops=[{view:closeUp(from),hold:1700,n:from,title:last.company,text:'Здесь теперь твоё рабочее место. '+(Work.waiting(from-1)?'На компьютере ждут первые письма.':'Заходи, когда захочешь.')}];
    if(fresh)stops.push({view:closeUp(fresh.place),hold:1900,n:fresh.place,title:fresh.news,text:fresh.title+'. '+fresh.hint});
    if(next)stops.push({view:closeUp(to),hold:2300,n:to,title:'Следующая цель',text:'Уровень '+to+'. '+next.company.replaceAll(' ','\u00a0')+', тема «'+next.topic+'».'},
      {view:overview(to),hold:500,n:to,title:'Что делать дальше',text:'Нажми на мигающее здание.'});
    else stops.push({view:overview(0),hold:1500,n:0,title:'Весь город за тебя',text:'Семь собеседований из семи. Рабочие места и чайная открыты всегда.'});
    trip={scenes:run(stops),to,world:world(),start:clock,index:-1};
    if(reduced.matches){end();return;}
    CityCamera.look(stops[0].view);
    dirty=true;announce();
  }
  function end(){
    const {to}=trip;
    trip=null;selection=to;tapped=-1;hover='';
    CityCamera.look(overview(to));light(to);
    if(to)portraitTime=clock;
    live.textContent=to?'Управление картой снова у тебя. Следующая цель — '+companies[to-1].company+'.':'Управление картой снова у тебя.';
    dirty=true;
  }
  // A short flight outside the tour. Any touch of the map takes the camera back.
  function fly(view,then=null){
    if(reduced.matches){CityCamera.look(view);dirty=true;then?.();return;}
    const from=shotOf(CityCamera.view);
    trip={path:flight(from,view),fly:pace(from,view,650)*.8,view,then,world:world(),start:clock};
  }
  function show(n){
    selection=n;tapped=n;portraitTime=clock;fly(plan(n));
  }
  function mentor(job){
    const [debt]=Skills.debts(save,job.index);
    note=0;selection=0;hover='';dirty=true;
    audio.tone(330,620,.5,.05);
    fly(closeUp(0),()=>openSchool(debt===undefined?job:companies[Skills.list[debt].level]));
  }
  function interrupt(){if(trip&&!trip.scenes&&!trip.then){trip=null;dirty=true;}}
  function update(){
    const n=mode==='lobby'?goal():0;
    if(mode!=='lobby'){trip=null;note=0;return;}
    if(!touring())light(n,600);
    if(!trip)return;
    // A new window size makes the planned route useless.
    if(trip.world!==world()){
      if(trip.scenes)end();
      else{const {then}=trip;trip=null;then?.();}
      return;
    }
    const age=clock-trip.start;
    if(!trip.scenes){
      const u=Math.min(1,age/trip.fly);
      CityCamera.look(trip.path.at(ease(u)));dirty=true;
      if(u>=1){const {then}=trip;trip=null;then?.();}
      return;
    }
    const i=trip.scenes.findIndex(s=>age<s.end);
    if(i<0){end();return;}
    const s=trip.scenes[i];
    if(i!==trip.index){
      trip.index=i;trip.landed=false;
      if(s.fly)audio.tone(210,560,Math.min(1.4,s.fly/1000),.055,0,'noise');
      live.textContent=s.title+'. '+s.text;
    }
    const u=s.fly?Math.min(1,(age-s.start)/s.fly):1;
    if(u>=1&&!trip.landed){
      trip.landed=true;selection=s.n;portraitTime=clock;
      if(s.n===trip.to&&trip.to){light(trip.to);audio.reward(true);}
      else if(i)audio.reward();
    }
    CityCamera.look(s.path.at(ease(u)));dirty=true;
  }

  // ---------- The glow ----------
  // 0…1 for the building that waits for the player. It fades in, then breathes.
  function beacon(n){
    if(!n||n!==lit||mode!=='lobby')return 0;
    if(reduced.matches)return .55;
    const age=clock-litFrom;
    return age<=0?0:Math.min(1,age/900)*(.5-.5*Math.cos(age/1000*Math.PI*1.35));
  }
  function sign(n,b,s,dock,points=[]){
    if(n!==lit||b.x<4||b.x>W-4)return;
    const open=Progress.status(save,companies[n-1].id)==='interview';
    const text=open?'Собеседование':'Уровень '+n,w=round(measure(text,1.5,.5))+20,h=20;
    const age=clock-litFrom,pop=reduced.matches?1:between(age,250,700);
    if(pop<=0)return;
    const hop=reduced.matches?0:2.5*Math.abs(Math.sin(age/370)),face=hover==='place'+n?'#fff0b0':gold;
    // The header keeps its corner. A tower that reaches it gets the sign at its side.
    const sky=x=>touring()?24:world().tall?63:x<184?52:36;
    const above=b.y-towerHeights[n]/s-h-13,near=round(Math.max(5,Math.min(W-w-5,b.x-w/2)));
    const low=sky(near)-above,left=round(b.x-54/s-w-14),side=low>16||low>4&&left>=5;
    let x=side?left:near,y=side?sky(left)+8:Math.max(sky(near),above);
    // Make room for the signs of the training rooms. The tip stays over the roof.
    if(!side){
      for(const [m,p] of points.entries()){
        const q=trainingRoom(m)&&mapTargetVisible(p)&&practiceBadge(m,p,s,W,dock);
        if(!q||y>q.y+q.h+5||y+h+8<q.y||x>q.x+q.w+4||x+w+4<q.x)continue;
        x=round(q.x+q.w/2>b.x?Math.max(b.x+14-w,q.x-w-4):Math.min(b.x-14,q.x+q.w+4));
      }
      y=Math.max(y,sky(x));
    }
    if(side)x=round(x-hop);else y=round(y-hop);
    if(x<2||y+h>dock-34)return;
    const mid=side?y+10:Math.max(x+12,Math.min(x+w-12,b.x));
    const arrow=(c,base,wide,tip)=>side?poly(c,x+w+base,mid-wide,x+w+base,mid+wide,x+w+tip,mid):
      poly(c,mid-wide,y+h+base,mid+wide+1,y+h+base,mid,y+h+tip);
    ctx.save();ctx.globalAlpha=pop;
    box(x-2,y-1,w+4,h+3,5,ink);arrow(ink,0,9,10);
    box(x,y,w,h,4,'#b45a2c');arrow('#b45a2c',-1,6,7);
    box(x,y,w,h-2,4,face);arrow(face,-2,side?5:6,5);rect(x+4,y+1,w-8,1,'#fff2ab');
    label(text,x+w/2,y+5,ink,1.5,'center',.5);
    ctx.restore();
  }
  // Off the screen, an arrow at its edge keeps pointing at the building.
  function pointer(points,layout,view){
    const b=points[lit];
    if(!lit||trip?.then||mapTargetVisible(b)&&b.x>12&&b.x<W-12||selection===lit)return;
    const aim=b.y-towerHeights[lit]/(2*view.scale),keep=(v,lo,hi)=>round(Math.max(lo,Math.min(hi,v)));
    const x=keep(b.x,27,W-27),y=keep(aim,layout.tall?90:74,layout.dock-56);
    const a=Math.atan2(aim-y,b.x-x),on=hover==='goal';
    const beat=reduced.matches?0:round(2*Math.sin(clock/230));
    const u=Math.cos(a),v=Math.sin(a),X=x+u*beat,Y=y+v*beat;
    poly(ink,X+u*22,Y+v*22,X+u*8-v*13,Y+v*8+u*13,X+u*8+v*13,Y+v*8-u*13);
    oval(X,Y,15,15,ink);oval(X,Y,13,13,'#b45a2c');
    poly(on?paper:gold,X+u*19,Y+v*19,X+u*8-v*10,Y+v*8+u*10,X+u*8+v*10,Y+v*8-u*10);
    oval(X,Y,12,12,on?paper:gold);
    label(String(lit),X,Y-5,ink,1.5,'center',.5);
    target('goal','Показать следующую цель · '+companies[lit-1].company,x-20,y-20,40,40);
  }

  // ---------- Words on the map ----------
  function face(n,x,y,size){
    box(x-2,y-2,size+4,size+4,3,ink);
    ctx.save();ctx.imageSmoothingEnabled=false;
    if(n>=1&&n<=7){
      const own=save.interviews[companies[n-1].id].passed;
      ctx.drawImage(portrait(companies[n-1].art,!reduced.matches&&clock-portraitTime<320?1:own?3:2),x,y,size,size);
    }
    else{
      box(x,y,size,size,2,'#34736b');
      at(x+size/2,y+size/2-1,()=>{ctx.scale(size/129,size/129);masterLi(0);});
    }
    ctx.restore();
  }
  function caption(){
    const layout=world(),age=clock-trip.start,s=trip.scenes[Math.max(0,trip.index)];
    const seen=trip.scenes.findIndex(q=>age<q.end),current=trip.scenes[seen]||s;
    // The panel names the place the camera is heading to.
    const come=between(age,350,900),y=layout.dock+1+round((1-come)*(H-layout.dock)),h=H-layout.dock-7;
    const w=Math.min(W-10,476),x=round((W-w)/2);
    rect(0,0,W,round(16*come),'#0c0d20');rect(0,round(16*come),W,1,'#5b658c');
    cityPanel(x,y,w,h,gold);
    const size=Math.min(49,h-12);
    face(current.n,x+8,y+7,size);
    const left=x+size+20,room=w-size-32;
    label(current.title,left,y+(layout.tall?14:11),gold,measure(current.title,1.5,.5)<=room?1.5:1,'left',.5);
    const fit=balanced(current.text,room,1.5).length*13<=h-30?1.5:1.25;
    balanced(current.text,room,fit).forEach((row,i)=>label(row,left,y+(layout.tall?32:27)+i*(fit*7+4),paper,fit,'left',.5));
    if(layout.tall){
      const n=trip.scenes.length;
      for(let i=0;i<n;i++)rect(left+i*16,y+h-14,13,3,i<=seen?gold:'#4b5678');
    }
  }
  function overlay(){
    const age=clock-trip.start;
    // The last page of the sketchbook lets the map through.
    if(age<620){
      ctx.save();ctx.globalAlpha=1-between(age,60,620);
      const k=1+.05*between(age,0,620);
      ctx.drawImage(cover,W/2-W*k/2,H/2-H*k/2,W*k,H*k);ctx.restore();
    }
    target('tour-skip','Вернуть управление картой',0,0,W,H);
    if(age>500)Learn.button('tour-end','Пропустить',W-91,21,83,25,false,'Пропустить и вернуть управление картой');
  }
  function ui(points,layout,view){
    if(lit&&selection===lit&&trip.landed)sign(lit,points[lit],view.scale,layout.dock);
    caption();overlay();
  }

  // The note over a company that does not receive the player yet.
  function open(n){
    note=n;selection=n;tapped=n;hover='';portraitTime=clock;interrupt();
    const {text}=advice();
    audio.tone(520,780,.12,.08);live.textContent=companies[n-1].company+'. '+text;dirty=true;
  }
  const advice=()=>{
    const job=companies[note-1];
    return HiringStory.advice(save,companies,job,Progress.status(save,job.id));
  };
  function close(){note=0;hover='';dirty=true;}
  // Letters at the previous workplace prepare for this boss too, but nobody has to read them.
  const mail=()=>note>1&&!advice().target?Work.waiting(note-2):0;
  function card(){
    const job=companies[note-1],{level,text,action:caption,target:to}=advice();
    // A lesson left from an earlier company stands first in the list.
    const lessons=to?[]:[...Skills.debts(save,job.index),...job.lessons.map((_,i)=>Skills.at(job.index,i))].map(n=>Skills.list[n]);
    const w=Math.min(W-16,348),inner=w-28,x=round((W-w)/2);
    const tw=inner-66,rows=balanced(text,tw,1.5),dy=H>=316?24:H>=262?21:17;
    const letters=mail(),list=to?0:(lessons.length+!!letters)*dy+4,head=Math.max(62,35+rows.length*14);
    const h=14+head+8+list+38,y=round((H-h)/2);
    rect(0,0,W,H,'#0b0d27a8');target('note-out','Закрыть подсказку',0,0,W,H);
    target('note-card',text,x,y,w,h);Learn.frame(x,y,w,h,gold);
    face(note,x+16,y+17,50);
    if(to)Landmarks.lock&&at(x+58,y+58,()=>{ctx.scale(.8,.8);Landmarks.lock();});
    const left=x+82;
    label(level,left,y+15,'#ffb78f',1,'left',.5);
    Learn.title(job.company,left,y+30,tw,gold,1.5,'left');
    rows.forEach((row,i)=>richLabel(row,left,y+46+i*14,paper,1.5,'left',.5));
    let v=y+14+head+8;
    const done=lessons.map(({n})=>!Skills.station(save,n));
    lessons.forEach(({level:l,lesson,title},i)=>{
      const c=done[i]?Learn.jade:i===done.indexOf(false)?gold:Learn.text,mid=v+round(dy/2)-2;
      Learn.row('note-row'+i,x+14,v,inner,dy-2,c,done[i]);
      label(l===job.index?'Урок '+(lesson+1):companies[l].topic,x+24,mid-4,c,1,'left',.5);
      Learn.title(title,x+74,mid,inner-86,done[i]?Learn.text:paper,1,'left');
      if(done[i])Learn.tick(x+w-27,mid);
      v+=dy;
    });
    if(letters){
      const mid=v+round(dy/2)-2,name=Tools.list[note-2].title,on=hover==='note-work';
      Learn.row('note-work',x+14,v,inner,dy-2,Learn.sky);
      label('Работа',x+24,mid-4,on?gold:Learn.sky,1,'left',.5);
      Learn.title(name+' · по желанию',x+74,mid,inner-86,on?gold:Learn.text,1,'left');
      Learn.mail(x+w-28,mid,gold);
      target('note-work','Письма на рабочем месте. '+name,x+14,v,inner,dy-2);
    }
    const by=y+h-37;
    Learn.button('note-go',caption,x+14,by,round(inner*.63)-6,28,true,caption,1);
    Learn.button('note-close','Закрыть',x+14+round(inner*.63),by,inner-round(inner*.63),28);
  }
  function chooseItem(id){
    if(touring()){
      if(id==='tour-end'||id==='tour-skip'&&clock-trip.start>700)end();
      return true;
    }
    if(note){
      if(id==='note-go'){
        const job=companies[note-1],{target:to}=advice();
        if(to){close();show(to);}else mentor(job);
      }else if(id==='note-work'){const past=companies[note-2];close();Work.open(past);}
      else if(id==='note-close'||id==='note-out')close();
      return true;
    }
    if(id==='goal'){show(lit);return true;}
    return false;
  }
  function keypress(key){
    if(touring()){
      if(['Escape','Enter',' '].includes(key))choose('tour-end');
      return true;
    }
    if(trip?.then)return true;
    if(!note)return false;
    if(key==='Escape')choose('note-close');
    else if(['Enter',' '].includes(key))choose('note-go');
    return true;
  }
  return {tour,update,beacon,sign,pointer,ui,card,open,mentor,show,interrupt,chooseItem,keypress,goal,
    get touring(){return touring();},get note(){return note;},get lit(){return lit;},
    // The map does not answer while the camera has somewhere to be.
    get busy(){return touring()||!!note||!!trip?.then;},
    // On the way to the tea house the buttons are only a picture.
    get leaving(){return !!trip?.then;}};
})();
