'use strict';

// The investigation room: a shelf of six cases, then folders, a cause and a next step.
const Bureau=(()=>{
  const {cases,Session,available,count}=Inquiry;
  const accent='#ffbe65',closed='#c98f58';
  const drafts=[];
  let session=null,folder=-1,changed=0,fresh=false,lit=true;
  function layout(){
    const side=W>=407;
    const w=side?Math.min(430,round(W*.67)):W-14,h=side?Math.min(330,H-43):Math.min(404,Math.max(236,H-100));
    const x=W-w-7,y=side?round((H+29-h)/2):H-h-7;
    const cx=round(side?x/2:W/2);
    const scale=side?Math.min((x-5)/143,(H-38)/175):Math.min(1.83,(y-31)/129,W/163);
    const cy=side?round(H*.5):round(y-61*scale-2);
    return {x,y,w,h,cx,cy,scale,side};
  }
  const backdrop=()=>BureauArt.backdrop(layout());
  function art(t){
    const age=reduced.matches?2400:clock-changed;
    const good=session?.phase==='named'&&session.cause===0||session?.phase==='stepped'&&session.step===0;
    BureauArt.animate(t,layout(),{on:lit,age,arrival:age,bright:good,success:good&&!reduced.matches?age:-1,
      talking:!reduced.matches&&audio.effectVolume>0&&audio.speaking()});
  }
  function info(){
    const n=count(save),solved=count(save,'solved');
    return {inquiry:true,state:'training',title:'Расследование',grade:'Аналитика',status:'Открыто',
      description:n?'Разобрано '+n+' из 6 · раскрыто '+solved:'Шесть дел. Найди причину по уликам'};
  }
  function card(l){
    const {title,grade,description}=info(),w=Math.min(W-10,476),x=round((W-w)/2),y=l.dock+1,h=H-y-6;
    cityPanel(x,y,w,h,accent);
    const tx=x+59,end=x+w-(l.tall?11:89);
    box(x+7,y+7,45,45,4,ink);BureauArt.emblem(x+29,y+31);
    label(title,tx,y+8,accent,1.5,'left',.5);
    label(grade+' · Мастер Ли',tx,y+24,paper,1,'left',.5);
    if(l.tall||w>=406){trainingCap(x+w-49,y+10,'#68ffe2');label('Тренажёр',x+w-49,y+18,'#68ffe2',1,'center',.5);}
    wrap(description,end-tx,1).forEach((s,i)=>label(s,tx,y+36+i*11,ice,1,'left',.5));
    action('inq-enter','К делам',l.tall?x+9:x+w-83,l.tall?y+h-33:y+(w>=406?30:18),l.tall?w-18:75,true);
  }
  function enter(){
    selection=12;session=null;folder=-1;changed=clock;
    changeMode('inquiry');audio.mentor(4);
  }
  function show(next){
    folder=-1;session=next;changed=clock;hover='';
  }
  function rustle(up=true){
    audio.tone(up?900:1500,up?2100:800,.11,.13,0,'noise');audio.tone(up?1500:900,up?900:600,.09,.08,.07,'noise');
  }
  function react(good){
    audio.mentor(good?3:2,good);
    if(good)StudyFX.earn();
    else audio.tone(360,262,.25,.1,0,'triangle');
  }
  function pick(k){
    const s=session,good=s.pick(k);
    if(good===undefined)return;
    changed=clock;
    // The attempt is spent as soon as an answer has been shown.
    if(s.phase==='stepped'||!good){
      if(Progress.recordInquiry(save,s.index,s.phase==='stepped'&&s.solved))fresh=true;
    }
    react(good);
  }
  function chooseItem(id){
    if(id==='inq-enter'){Workshop.closeList();enter();return;}
    if(id==='inq-lamp'){
      lit=!lit;audio.tone(lit?700:480,lit?980:330,.05,.16,0,'triangle');
      live.textContent=lit?'Лампа зажжена.':'Лампа приглушена. Слышно дождь.';
      return;
    }
    if(mode!=='inquiry')return;
    const s=session;
    if(id==='inq-map'){
      audio.stopVoice();changeMode('lobby');CityCamera.reveal(selection);
      live.textContent=info().title;return;
    }
    if(id==='inq-list'||id==='inq-shelf'){show(null);audio.stopVoice();}
    else if(id.startsWith('inq-case-')){
      const k=Number(id.slice(9));
      if(!cases[k]||!available(save,k)){audio.tone(290,220,.16,.08);return;}
      // An unfinished case keeps its folders, so leaving does not give new ones.
      if(!drafts[k]||drafts[k].phase==='done'){drafts[k]=new Session(k);fresh=false;}
      show(drafts[k]);audio.mentor(4);
    }else if(!s)return;
    else if(id.startsWith('inq-folder-')){
      const k=Number(id.slice(11));
      if(s.phase!=='desk')return;
      if(!s.open(k)){
        audio.tone(290,220,.16,.08);
        live.textContent='Три папки уже открыты. Назови причину или возьми ещё одну без печати.';
        return;
      }
      folder=k;changed=clock;rustle();
    }else if(id==='inq-close'){folder=-1;rustle(false);}
    else if(id==='inq-more'){if(s.ask())rustle();}
    else if(id==='inq-accuse'){if(s.accuse()){folder=-1;changed=clock;audio.mentor(3);}}
    else if(id==='inq-desk'){s.back();rustle(false);}
    else if(id.startsWith('inq-pick-'))pick(Number(id.slice(9)));
    else if(id==='inq-next'&&s.advance()){
      changed=clock;
      if(s.phase==='done'&&s.solved)StudyFX.earn(true);else audio.mentor(3);
    }
    hover='';announce();
  }
  function keypress(key){
    const s=session,go=['Enter',' ','ArrowRight'].includes(key),n=/^[1-6]$/.test(key)?Number(key)-1:-1;
    let id;
    if(key==='Escape')id=!s?'inq-map':folder>=0?'inq-close':s.phase==='cause'?'inq-desk':'inq-list';
    else if(!s){
      if(n>=0)id='inq-case-'+n;
      else if(go)id='inq-case-'+Math.max(0,save.inquiry.indexOf(0));
    }else if(folder>=0){if(go)id='inq-close';}
    else if(s.phase==='desk'){
      if(n>=0)id='inq-folder-'+n;
      else if(go&&s.opened.length)id='inq-accuse';
    }else if(s.phase==='cause'||s.phase==='step'){if(n>=0&&n<3)id='inq-pick-'+n;}
    else if(go)id=s.phase==='done'?(s.index<5?'inq-case-'+(s.index+1):'inq-list'):'inq-next';
    if(!id)return false;
    choose(id);return true;
  }
  const table=f=>f.rows.map(([name,...v])=>name+': '+v.map((n,i)=>(f.heads[i]+' '+n)).join(', ')).join('. ');
  function verdict(){
    const s=session,f=s.file,step=s.phase==='stepped',k=step?s.step:s.cause;
    const good=k===0,names=f.proof.map(i=>'«'+f.folders[i].name+'»');
    const why=(step?f.steps:f.causes)[k][1];
    const proof=step?'':s.proved?'Улика: папка '+names[f.proof.findIndex(i=>s.opened.includes(i))]:
      'Улика осталась в папке '+names[0];
    return {good,proof,title:step?(good?'Верный шаг':'Есть шаг лучше'):good?'Причина найдена':'Ложный след',
      text:good?(step?f.reason:f.truth):why+'\n'+(step?f.steps[0][0]+'. '+f.reason:f.truth)};
  }
  function summary(){
    const s=session;
    return {'':'Причина, улика и шаг верны.',
      cause:'Первая версия увела в сторону. Теперь этот приём с тобой.',
      proof:'Ответ верный, но нужная папка осталась закрытой. Версии нужна улика.',
      step:'Причина найдена, а шаг не попал в неё. Проверяй, что именно он исправит.',
      extra:'Ответ верный. Для печати нужно уложиться в три папки.'}[s.slip];
  }
  function description(){
    const s=session;
    if(!s)return 'Расследование. Выбери дело. '+info().description;
    const f=s.file;
    if(folder>=0)return 'Папка '+f.folders[folder].name+'. '+table(f.folders[folder])+'. '+f.folders[folder].note;
    if(s.phase==='desk')return f.title+'. '+f.brief+' Можно открыть папок: '+s.left;
    if(s.phase==='done')return (s.solved?'Дело раскрыто. ':'Дело разобрано. ')+summary()+' Приём: '+f.habit;
    if(s.phase==='cause')return 'В чём причина? '+s.options().join('. ');
    if(s.phase==='step')return 'Что делать дальше? '+s.options().join('. ');
    const v=verdict();
    return [v.title,v.text,v.proof].filter(Boolean).join('. ');
  }
  // A round wax seal for a solved case and a plain tick for a studied one.
  function seal(x,y,r,solved){
    if(!solved){oval(x,y,r,r,Learn.edge);oval(x,y,r-1,r-1,'#6e7da0');Learn.tick(x,y,paper);return;}
    for(let i=0;i<8;i++)oval(x+round(Math.cos(i*.785)*r*.72),y+round(Math.sin(i*.785)*r*.72),round(r*.42),round(r*.42),'#8f2c3e');
    oval(x,y,r-1,r-1,'#cf4a4f');oval(x,y,r-3,r-3,'#a93445');
    Learn.star(x,y,gold);
  }
  function list(x,y,w,h){
    const {title,row,text}=Learn,n=count(save,'solved');
    title('Дела на столе',x+12,y+18,w*.5,paper,1.5,'left');
    title('Раскрыто '+n+' из 6',x+w-12,y+18,w*.42,n?gold:text,1,'right');
    const top=y+34,dx=(w-22+6)/2,dy=(h-44)/3;
    cases.forEach((c,k)=>{
      const open=available(save,k),state=save.inquiry[k],id='inq-case-'+k;
      const a=round(x+11+k%2*dx),b=round(top+Math.floor(k/2)*dy),u=Math.floor(dx-6),v=Math.floor(dy-5);
      row(id,a,b,u,v,open?accent:text,state===0&&open);
      const tone=open?hover===id?gold:paper:'#8d86a8',mid=b+round(v/2)-1;
      if(state)seal(a+17,mid,11,state===2);
      else{box(a+7,mid-9,20,18,3,Learn.edge);title(String(k+1),a+17,mid,18,open?accent:'#8d86a8',1.5);}
      centerText(c.title,a+31+(u-36)/2,mid-(v>=58?26:21),u-37,v>=58?34:29,tone,1.5);
      title(state===2?'Раскрыто':state?'Разобрано':open?c.level:'После дела '+k,a+31+(u-36)/2,mid+(v>=58?19:16),u-37,
        state===2?gold:open?Learn.jade:'#8d86a8',1);
      target(id,['Дело '+(k+1),c.title,c.place,state===2?'Раскрыто':state?'Разобрано':open?'Новое':'Откроется после дела '+k].join('. '),a,b,u,v);
    });
  }
  function header(x,y,w){
    const s=session,step={desk:0,cause:1,named:1,step:2,stepped:2,done:3}[s.phase];
    Learn.title('Дело '+(s.index+1)+' · '+s.file.place,x+12,y+18,w-120,paper,1.5,'left');
    ['Улики','Причина','Шаг'].forEach((_,i)=>{
      const a=x+w-62+i*22;
      if(i)rect(a-15,y+17,8,2,i<=step?accent:'#554c71');
      box(a-5,y+12,12,12,3,i<step?Learn.jade:i===step?accent:'#554c71');
      if(i<step)Learn.tick(a+1,y+18,ink);else label(String(i+1),a+1,y+15,i===step?ink:Learn.text,1,'center',.5);
    });
  }
  function tile(k,x,y,w,h){
    const s=session,f=s.file.folders[k],open=s.opened.includes(k),spent=!open&&!s.left;
    const id='inq-folder-'+k,on=hover===id,lift=on&&!spent?1:0;
    const c=spent?'#6b5a6c':open?'#f3cf8d':on?'#e9b16c':closed;
    BureauArt.folder(x+1,y+5-lift,w-2,h-7,c,open);
    centerText(f.name,x+w/2,y+9-lift,w-10,h-14,spent?'#b8a9b6':ink,1.25);
    target(id,'Папка '+f.name+(open?'. Открыта':spent?'. Закрыта, три папки уже выбраны':''),x,y,w,h);
  }
  function desk(x,y,w,h){
    const s=session,bottom=y+h-10,bh=h>286?32:26,top=y+34;
    const area=bottom-top-bh-6,grid=Math.min(round(area*.52),124),caption=17;
    const brief=area-grid-caption;
    Learn.note(x+11,top,w-22,brief,accent);
    centerText(s.file.brief,x+w/2,top+1,w-42,brief-7,ink,1.5,.25);
    const cy=top+brief+round(caption/2)+1,n=s.left;
    Learn.title(n?s.extra?'Можно открыть ещё одну папку':'Открой три папки из шести · осталось '+n:'Папки выбраны. Их можно перечитать',x+w/2,cy,w-26,n?accent:Learn.text,1);
    const dx=(w-22+5)/3,dy=grid/2,g=top+brief+caption;
    for(let k=0;k<6;k++)tile(k,round(x+11+k%3*dx),round(g+Math.floor(k/3)*dy),Math.floor(dx-5),Math.floor(dy-3));
    const b=bottom-bh+2;
    if(!s.opened.length){centerText('Подумай, какая папка быстрее всего проверит твою версию.',x+w/2,b,w-30,bh-2,Learn.text,1);return;}
    const more=!n&&s.opened.length<6,mw=more?Math.min(104,round(w*.36)):0;
    if(more)Learn.button('inq-more','Ещё папка',x+11,b,mw,bh,false,'Открыть ещё одну папку. Дело останется без печати');
    Learn.button('inq-accuse','Назвать причину',x+11+(more?mw+5:0),b,w-22-(more?mw+5:0),bh,!n,undefined,1);
  }
  function reading(x,y,w,h){
    const f=session.file.folders[folder],bottom=y+h-10,bh=h>286?32:26,top=y+36;
    const page=bottom-bh-6-top,left=x+23,right=x+w-23,n=f.heads.length;
    Learn.note(x+11,top,w-22,page,accent);
    Learn.title(f.name,left,top+13,w-60,Learn.berry,2,'left');
    const dy=Math.min(23,Math.floor((page-26-13-32)/f.rows.length)),size=dy>=17?1.5:1;
    const wide=Math.max(...f.rows.flatMap(r=>r.slice(1)).concat(f.heads).map(s=>measure(s,size,.5)))+11;
    const column=i=>right-(n-1-i)*wide,head=top+30;
    f.heads.forEach((s,i)=>label(s,column(i),head-3,'#87606a',1,'right',.5));
    f.rows.forEach((r,j)=>{
      const v=head+7+j*dy;
      if(j%2===0)box(left-5,v,right-left+10,dy-1,2,'#f3d9a866');
      const room=column(0)-wide-left+8,t=measure(r[0],size,.25)<=room?size:1;
      label(r[0],left,v+round((dy-7*t)/2),ink,t,'left',.25);
      r.slice(1).forEach((s,i)=>label(s,column(i),v+round((dy-7*size)/2),'#2c5a9c',size,'right',.5));
    });
    const end=head+7+dy*f.rows.length;
    centerText(f.note,x+w/2,end+3,w-54,Math.min(46,top+page-end-9),ink,1.25,.25);
    Learn.button('inq-close','К папкам',x+11,bottom-bh+2,w-22,bh,true,undefined,-1);
  }
  function question(x,y,w,h){
    const s=session,cause=s.phase==='cause',bottom=y+h-10,bh=h>286?30:25,c=x+w/2;
    let top=y+34;const end=cause?bottom-bh-4:bottom+2;
    const dy=Math.min(cause?56:58,Math.floor((end-top-18)/3)),spare=end-top-18-3*dy;
    if(spare>58){
      Learn.note(x+11,top,w-22,spare-5,accent);
      centerText(cause?s.file.brief:s.file.truth,c,top+1,w-42,spare-13,ink,1.5,.25);top+=spare;
    }else top+=Math.floor(spare/2);
    Learn.title(cause?'В чём причина?':'Что делать дальше?',c,top+7,w-30,accent,1.5);
    s.options().forEach((text,k)=>{
      const id='inq-pick-'+k,v=top+18+k*dy,u=dy-4,on=hover===id;
      Learn.row(id,x+11,v,w-22,u,accent);
      box(x+19,v+round(u/2)-10,18,18,3,on?gold:Learn.edge);
      Learn.title(String(k+1),x+28,v+round(u/2)-1,15,on?ink:accent,1);
      centerText(text,x+42+(w-60)/2,v+1,w-66,u-4,on?gold:paper,1.5);
      target(id,text,x+11,v,w-22,u);
    });
    if(cause)Learn.button('inq-desk','Перечитать папки',x+11,bottom-bh+2,w-22,bh,false,undefined,-1);
  }
  function response(x,y,w,h){
    const v=verdict(),bottom=y+h-10,bh=h>286?32:26,c=x+w/2,tint=v.good?Learn.jade:Learn.coral;
    Learn.title(v.title,c,y+43,w-30,tint,h>267?2:1.5);
    const top=y+56,foot=v.proof?17:3,page=bottom-bh-top-foot;
    Learn.note(x+11,top,w-22,page,tint);
    centerText(v.text,c,top+1,w-42,page-7,ink,1.5,.25);
    if(v.good)StudyFX.sweep(x+11,top,w-22,page);
    if(v.proof)Learn.title(v.proof,c,top+page+9,w-26,session.proved?gold:Learn.coral,1);
    Learn.button('inq-next',session.phase==='named'?'Дальше':'Итог дела',x+11,bottom-bh+2,w-22,bh,true,undefined,1);
  }
  function results(x,y,w,h){
    const s=session,bottom=y+h-10,bh=h>286?32:26,c=x+w/2,solved=s.solved;
    const b=bottom-bh+2,top=y+34,area=b-top-5,last=s.index===5;
    const r=area>190?19:13,first=r*2+6;
    seal(c,top+r,r,solved);
    Learn.title(solved?'Дело раскрыто!':'Дело разобрано',c,top+first+7,w-30,solved?gold:paper,area>190?2:1.5);
    const page=Math.min(92,round(area*.36)),p=b-page-6;
    const note=fresh?summary():summary()+' Печать даёт только первая попытка.';
    centerText(note,c,top+first+16,w-34,p-top-first-17,Learn.text,1.25);
    Learn.note(x+11,p,w-22,page,solved?gold:Learn.jade);
    Learn.title('Приём сыщика',c,p+11,w-50,Learn.berry,1);
    centerText(s.file.habit,c,p+17,w-44,page-26,ink,1.5,.5);
    const half=round((w-27)*.4);
    Learn.button('inq-shelf','Все дела',x+11,b,last?w-22:half,bh,last);
    if(!last)Learn.button('inq-case-'+(s.index+1),'Дело '+(s.index+2),x+16+half,b,w-27-half,bh,true,undefined,1);
  }
  function draw(){
    const {x,y,w,h,cx,cy,scale}=layout(),s=session;
    StudyFX.draw(cx,cy,scale);
    if(s)Learn.button('inq-list','Дела',6,6,61);else Learn.button('inq-map','Карта',6,6,61);
    soundControl(W-33,6,audio.muted);
    const name=s?s.file.title:'Расследование',size=measure(name,1.5,.5)<W-158?1.5:1,tw=measure(name,size,.5)+27;
    Learn.frame(round((W-tw)/2),6,tw,27,accent);
    Learn.title(name,W/2,18,tw-14,accent,size);
    Learn.frame(x,y,w,h,accent);
    if(!s){list(x,y,w,h);return;}
    header(x,y,w);
    if(folder>=0)reading(x,y,w,h);
    else if(s.phase==='desk')desk(x,y,w,h);
    else if(s.phase==='cause'||s.phase==='step')question(x,y,w,h);
    else if(s.phase==='done')results(x,y,w,h);
    else response(x,y,w,h);
  }
  return {info,card,enter,layout,backdrop,art,draw,chooseItem,keypress,description,get session(){return session;}};
})();
