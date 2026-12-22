'use strict';

const Workshop=(()=>{
  let session,opened=false,hint=false,invalid=false,changed=0,unlocked=false;
  const rooms=Practice.rooms;
  const buttonKeys=['1','2','3','4','5','6','7','8','9','-', '0',',','Backspace'];
  function layout(){
    const side=W>=407;
    const w=side?Math.min(405,round(W*.665)):W-14,h=side?Math.min(308,H-43):Math.min(357,Math.max(225,H-119));
    const x=W-w-7,y=side?round((H+29-h)/2):H-h-7;
    const cx=round(side?x/2:W/2);
    const scale=side?Math.min((x-5)/143,(H-38)/175):Math.min(1.83,(y-31)/129,W/163);
    const cy=side?round(H*.55):round(y-61*scale-2);
    return {x,y,w,h,cx,cy,scale};
  }
  function backdrop(){WorkshopArt.backdrop(session.kind,layout());}
  function art(t){
    const age=reduced.matches?2400:clock-changed,s=session;
    WorkshopArt.animate(s.kind,t,layout(),{
      age,arrival:age,bright:s.checked&&s.good,success:s.checked&&s.good&&!reduced.matches?age:-1,
      talking:!reduced.matches&&audio.effectVolume>0&&audio.speaking()
    });
  }
  function shortcut(){
    const {x,y,w}=practiceShortcut(W);
    const id='lab-list',c=hover===id?gold:'#68ffe2';
    cityPanel(x,y,w,25,c);
    trainingCap(x+14,y+12,c);
    label('Практика',x+round((w+21)/2),y+9,c,1,'center',.5);
    target(id,'Практика с мастером Ли. Четыре здания',x,y,w,25);
  }
  function card(info,l){
    const k=info.practice,w=Math.min(W-10,476),x=round((W-w)/2),y=l.dock+1,h=H-y-6;
    const locked=info.state==='locked',c=locked?ice:rooms[k].color;
    cityPanel(x,y,w,h,c);
    const tx=x+59,end=x+w-(l.tall?11:89);
    box(x+7,y+7,45,45,4,ink);WorkshopArt.emblem(k,x+29,y+30);
    label(info.title,tx,y+8,c,1.5,'left',.5);
    const sub=info.grade+' · Мастер Ли';
    label(measure(sub,1,.5)<end-tx?sub:info.grade,tx,y+24,paper,1,'left',.5);
    if(l.tall||w>=406){
      trainingCap(x+w-49,y+10,locked?ice:'#68ffe2');
      label('Тренажёр',x+w-49,y+18,locked?ice:'#68ffe2',1,'center',.5);
    }
    const help=locked?info.description:save.practice[k].runs?'Рекорд '+save.practice[k].best+'/5 · '+save.practice[k].score+' очков':info.description;
    const lines=wrap(help,end-tx,1);
    lines.forEach((s,i)=>label(s,tx,y+36+i*11,locked?'#ffb79e':ice,1,'left',.5));
    action(locked?'lab-list':'lab-go-'+k,locked?'Условия':'Начать',
      l.tall?x+9:x+w-83,l.tall?y+h-33:y+(w>=406?30:18),l.tall?w-18:75,!locked);
  }
  function list(){
    const w=Math.min(380,W-14),h=Math.min(320,H-12),x=round((W-w)/2),y=round((H-h)/2);
    const {frame,note,title,button,bar}=Learn;
    rect(0,0,W,H,'#0b0f29bd');frame(x,y,w,h,Learn.jade);
    note(x+10,y+9,w-20,45);
    Learn.hills(x+w-118,y+10,104,40,reduced.matches?0:clock);
    title('Практика',x+21,y+23,w-130,ink,2,'left');
    title('Без таймера',x+21,y+40,w-126,Learn.berry,1,'left');
    const bh=h>=300?34:26,step=(h-72-bh)/4,roomy=step>=48;
    rooms.forEach((room,k)=>{
      const info=Practice.info(save,k),lock=info.state==='locked',c=lock?Learn.text:room.color;
      const id='lab-go-'+k,v=y+59+step*k,a=x+58,hot=id===hover;
      Learn.row(id,x+10,v,w-20,step-4,c);
      at(x+34,v+step/2-3,()=>{if(lock)ctx.globalAlpha=.55;WorkshopArt.emblem(k,0,0);});
      title(room.title,a,v+(roomy?11:10),w-97,c,1.5,'left');
      if(roomy)title(room.task,a,v+24,w-92,paper,1,'left');
      const r=save.practice[k];
      const text=lock?info.description:r.runs?'Рекорд '+r.best+'/5 · '+r.score+' очков':'Начать тренировку';
      if(!lock&&r.runs){
        bar(a,v+step-(roomy?14:17),48,r.best,5,c);
        title(text,a+56,v+step-(roomy?12:15),w-137,c,1,'left');
      }else title(text,a,v+step-(roomy?12:15),w-77,lock?Learn.coral:c,1,'left');
      if(!lock)Learn.arrow(x+w-26,v+17,hot?gold:c);
      else at(x+w-28,v+15,()=>{ctx.scale(.5,.5);Landmarks.lock();});
      target(id,[room.title,room.task,info.status,text,lock?'Показать на карте':'Начать'].join('. '),x+10,v,w-20,step-4);
    });
    const {title:name,description:about}=Bureau.info(),v=y+59+step*3,a=x+58,hot=hover==='inq-enter',c='#ffbe65';
    Learn.row('inq-enter',x+10,v,w-20,step-4,c);
    at(x+34,v+step/2-3,()=>BureauArt.emblem(0,0));
    title(name,a,v+(roomy?11:10),w-97,c,1.5,'left');
    if(roomy)title('Шесть дел: улики, причина, шаг',a,v+24,w-92,paper,1,'left');
    title(about,a,v+step-(roomy?12:15),w-77,c,1,'left');
    Learn.arrow(x+w-26,v+17,hot?gold:c);
    target('inq-enter',[name,about,'Начать'].join('. '),x+10,v,w-20,step-4);
    button('lab-map','Карта',x+11,y+h-bh-8,w-22,bh);
  }
  function enter(k){
    session=new Practice.Session(k,save.practice[k].runs);
    hint=opened=invalid=unlocked=false;changed=clock;
    changeMode('practice');audio.mentor(4);
  }
  function showMap(list){
    opened=list;audio.stopVoice();
    if(mode!=='lobby'){changeMode('lobby');CityCamera.reveal(selection);}
    hover='';dirty=true;
    live.textContent=list?'Практика. Выбери здание. Цифры от 1 до 4.':mapInfo(save,selection).title;
  }
  function mark(answer){
    const s=session;
    if(s.checked||s.finished)return;
    if(s.submit(answer)===undefined){invalid=true;audio.tone(200,150,.12,.07);return;}
    changed=clock;
    if(s.index===4){
      const locked=s.kind<2&&Practice.status(save,s.kind+1)==='locked';
      Progress.recordPractice(save,s.kind,s.right,s.score);
      unlocked=locked&&Practice.status(save,s.kind+1)!=='locked';
    }
    audio.mentor(s.good?3:2,s.good);
    if(s.good){
      StudyFX.earn();
    }else audio.tone(360,262,.25,.1,0,'triangle');
  }
  function chooseItem(id){
    if(id==='lab-list'||id==='lab-map'||id==='lab-exit'){showMap(id==='lab-list');return;}
    if(id.startsWith('lab-go-')){
      const k=Number(id.slice(7));if(!rooms[k])return;
      opened=false;selection=k+8;
      if(mode==='lobby')CityCamera.reveal(selection);
      if(Practice.status(save,k)==='locked'){
        showMap(false);live.textContent=Practice.info(save,k).description;
      }else enter(k);
      return;
    }
    if(mode!=='practice')return;
    const s=session;
    if(id==='lab-close'){hint=false;changed=clock;}
    else if(hint)return;
    else if(id==='lab-help'&&!s.checked){
      hint=s.help=true;changed=clock;audio.mentor(4);
    }else if(id.startsWith('lab-key-')){
      const key=id.slice(8);
      s.digit(key);invalid=false;audio.key();
      pressedKey=key==='.'?',':key;keyUntil=clock+125;
    }else if(id==='lab-check')mark();
    else if(id.startsWith('lab-pick-'))mark((s.task.items||Practice.days)[Number(id.slice(9))]);
    else if(id==='lab-next'&&s.checked&&!s.finished){
      s.advance();changed=clock;invalid=false;
      if(s.finished&&s.right>=3)StudyFX.earn(true);else audio.mentor(3);
    }
    announce();
  }
  function keypress(key){
    const s=session;
    let id;
    if(key==='Escape')id=hint?'lab-close':'lab-map';
    else if(opened){
      if(/^[1-3]$/.test(key))id='lab-go-'+(Number(key)-1);
      if(key==='4')id='inq-enter';
    }else if(hint||s.checked){
      if(['Enter',' ','ArrowRight'].includes(key))id=hint?'lab-close':s.finished?'lab-list':'lab-next';
    }else if(['?','h','р'].includes(key.toLowerCase()))id='lab-help';
    else if(s.kind===1){
      if(buttonKeys.includes(key)||key==='.')id='lab-key-'+key;
      if(key==='Enter')id='lab-check';
    }else if(/^[1-5]$/.test(key)&&Number(key)<=(s.task.items||Practice.days).length)id='lab-pick-'+(Number(key)-1);
    if(!id)return false;
    choose(id);return true;
  }
  function description(){
    const s=session,q=s.task;
    if(s.finished)return 'Верно '+s.right+' из 5. Очков '+s.score+'. '+resultText();
    if(hint)return 'Подсказка. '+q.hint;
    if(s.checked)return verdict()+'. '+q.why;
    const data=q.values?q.unit+' '+q.values.map((n,i)=>Practice.days[i]+' '+n).join(', '):'';
    return [rooms[s.kind].title,'Задача '+(s.index+1)+' из 5',q.text,data,s.kind===1?(invalid?'Введите число':s.input+' '+q.unit):''].join('. ');
  }
  function verdict(){
    const s=session,q=s.task;
    const answer=q.answer+(s.kind===1?' '+q.unit:s.kind===2&&s.index===3?' п. п.':'');
    return s.good?answer+' · Верно! +'+(s.help?60:100):'Ответ Ли · '+answer;
  }
  function resultText(){
    const s=session;
    if(unlocked)return 'Открыто новое здание — '+rooms[s.kind+1].title+'!';
    if(s.kind<2&&Practice.status(save,s.kind+1)==='locked')return 'Реши 3 задачи из 5, чтобы открыть следующее здание.';
    return s.right===5?'Отличная работа! Все пять ответов верны.':s.right>=3?'Хорошая работа! Попробуй другую тренировку.':'Ещё один подход? Теперь ты знаешь, на что смотреть.';
  }
  function results(x,y,w,h){
    const s=session,c=x+w/2,pass=s.right>=3,large=h>286,bh=large?34:26;
    const bottom=y+h-10-bh,next=bottom-bh-5;
    const {title,button,note,jade}=Learn;
    const heading=unlocked?'Новое здание!':s.right===5?'Без ошибок!':pass?'Отличная работа!':'Итоги тренировки';
    const pageH=round((next-y)*.55);
    note(x+10,y+10,w-20,pageH,pass?jade:gold);
    title(heading,c,y+26,w-64,ink,2);
    const cy=y+round(pageH*.63)+8;
    if(pass){
      Learn.star(c-71,cy-2);Learn.star(c+71,cy-2);
    }
    title(s.right+' / 5',c,cy,w-50,Learn.berry,3);
    if(pass)StudyFX.sweep(x+10,y+10,w-20,pageH);
    coin(c-41,y+pageH+23);
    title(s.score+' очков',c+8,y+pageH+23,150,gold);
    centerText(resultText(),c,y+pageH+33,w-29,next-y-pageH-35,paper);
    const more=s.kind<2&&Practice.status(save,s.kind+1)!=='locked';
    button(more?'lab-go-'+(s.kind+1):'lab-list',more?'Дальше · '+rooms[s.kind+1].title:'Все тренировки',x+10,next,w-20,bh,true,undefined,1);
    const half=round((w-26)/2);
    button('lab-go-'+s.kind,'Ещё раз',x+10,bottom,half,bh);
    button(more?'lab-list':'lab-exit',more?'Практика':'Карта',x+16+half,bottom,half,bh);
  }
  function header(x,y,w,k){
    const s=session,c=rooms[k].color;
    label((s.index+1)+' / 5',x+11,y+15,paper,1,'left',.5);
    for(let i=0;i<5;i++){
      const a=x+53+i*12;
      if(i<s.index||s.checked&&i===s.index){
        if(s.tasks[i].correct)Learn.tick(a,y+18);
        else{line(a-3,y+15,a+2,y+20,Learn.coral,2);line(a-3,y+20,a+2,y+15,Learn.coral,2);}
      }else{
        box(a-4,y+14,9,9,2,i===s.index?c:'#554c71');
        if(i===s.index)rect(a-1,y+17,3,3,ink);
      }
    }
    coin(x+123,y+19);
    Learn.title(s.score+' очков',x+134,y+19,w-231,gold,1,'left');
    if(!s.checked&&!hint)Learn.button('lab-help','Подсказка',x+w-90,y+7,81,25);
    else Learn.title('Мастер Ли',x+w-12,y+18,81,Learn.text,1,'right');
  }
  function option(id,value,x,y,w,h,c,index){
    Learn.row(id,x,y,w,h,c);
    const cy=y+round(h/2)-1,on=hover===id;
    if(w>=143){
      const r=Math.min(10,Math.floor((h-5)/2));
      box(x+16-r,cy-r,2*r,2*r,3,on?gold:Learn.edge);
      Learn.title(String(index+1),x+16,cy,15,on?ink:c,1);
      Learn.arrow(x+w-15,cy,on?gold:c);
    }
    const max=h>=36?2:1.5;
    Learn.title(value,x+w/2,cy,w-(w>=143?60:8),on?gold:paper,max);
    target(id,value,x,y,w,h);
  }
  function pad(x,y,w,h){
    const s=session,q=s.task;
    const field=w-110,bh=h>=152?34:27;
    box(x,y,field,bh-1,4,invalid?Learn.coral:'#708080');
    box(x+1,y+1,field-2,bh-3,3,'#172737');
    const size=(field>=155&&bh>30)?2:1.5;
    const str=invalid?'Число?':s.input||'Ответ';
    Learn.title(str,x+10,y+bh/2-1,field-58,invalid?Learn.coral:s.input?Learn.jade:Learn.text,size,'left');
    Learn.title(q.unit,x+field-9,y+bh/2-1,43,gold,1.5,'right');
    Learn.button('lab-check','Проверить',x+field+6,y,104,bh,true);
    const dy=(h-bh-5)/4;
    buttonKeys.forEach((key,i)=>{
      const row=Math.min(3,Math.floor(i/3)),step=(w+4)/(i<9?3:4);
      const a=x+round((i<9?i%3:i-9)*step),v=y+bh+5+round(row*dy);
      Learn.keyCap('lab-key-'+key,key,a,v,Math.floor(step)-4,Math.floor(dy)-2,
        clock<keyUntil&&pressedKey===key,false,key==='Backspace'||key==='-'||key===',');
    });
  }
  function plot(x,y,w,h,answering){
    const s=session,q=s.task,step=w/5,bottom=y+h-18,high=Math.max(...q.values);
    const rise=Math.max(13,h-(h>112?56:52));
    box(x,y,w,h,5,'#141830');
    Learn.title(q.unit,x+9,y+10,w-16,Learn.text,1,'left');
    for(let j=0;j<4;j++){
      const v=bottom-rise*j/3;
      if(!j)rect(x+7,v,w-14,1,'#766484');
      else for(let a=x+8;a<x+w-8;a+=6)rect(a,v,3,1,'#373350');
    }
    const points=q.values.map((value,i)=>{
      const day=Practice.days[i],a=x+step*(i+.5),b=bottom-round(rise*value/high);
      const id='lab-pick-'+i,on=answering&&hover===id;
      const picked=s.checked&&q.point&&day===q.answer;
      const color=picked?Learn.jade:s.checked&&q.point&&day===s.picked?Learn.coral:on?gold:Learn.sky;
      if(on||picked)box(a-step*.5+4,y+15,step-8,h-17,3,color+'20');
      if(answering)target(id,day+' · '+value,x+step*i,y+9,step,h-9);
      return {value,a,b,day,color,on,picked};
    });
    if(!q.bars)points.slice(1).forEach(({a,b,color},i)=>{
      const prev=points[i];
      line(prev.a,prev.b,a,b,color,2);
    });
    for(const {value,a,b,day,color,on,picked} of points){
      if(q.bars){
        const r=round(step*.25);
        box(a-r,b,2*r,bottom-b,2,color);
        if(bottom-b>4){
          rect(a-r+2,b+3,r*2-4,bottom-b-3,'#19154b44');
          rect(a+r-4,b+2,3,bottom-b-2,'#19154b44');rect(a-r+3,b,2*r-6,1,paper);
        }
      }else{
        oval(a,b,5,5,'#141830');oval(a,b,4,4,color);rect(a-1,b-1,3,3,paper);
      }
      const big=h>112,top=b-(q.bars?9:12)-(big?3:0);
      box(a-12,top-(big?7:5),25,big?15:11,2,'#141830');
      Learn.title(String(value),a,top,23,on||picked?color:paper,big?1.5:1);
      if(answering||picked){
        box(a-15,bottom+3,31,13,3,on||picked?color:Learn.slate);
      }
      Learn.title(day,a,bottom+9,26,on||picked?ink:color,1);
    }
  }
  function response(x,y,w,h){
    const s=session,q=s.task,c=x+w/2,bh=h>281?34:26,foot=y+h-bh-9;
    const tint=s.good?Learn.jade:Learn.coral;
    const top=y+38;
    Learn.title(verdict(),c,top+9,w-24,tint,h>267?2:1.5);
    const room=foot-top-28;
    const split=s.kind===2?Math.min(135,Math.max(68,round(room*.53))):round(room*.39);
    const middle=top+21;
    if(s.kind===2)plot(x+11,middle,w-22,split,false);
    else{
      box(x+11,middle,w-22,split,4,Learn.edge);
      centerText(q.text,c,middle,w-36,split-4,Learn.text,1.25);
    }
    const why=s.good?q.why:'Твой ответ — '+s.picked+(s.kind===1?' '+q.unit:s.kind===2&&s.index===3?' п. п.':'')+'\n'+(s.kind===0?Practice.metricNotes[s.picked]+' ':'')+q.why;
    const start=middle+split+5,height=foot-start-6;
    Learn.note(x+11,start,w-22,height,tint);
    centerText(why,c,start+2,w-42,height-8,ink,1.5,.25);
    if(s.good)StudyFX.sweep(x+11,start,w-22,height);
    Learn.button('lab-next',s.index===4?'Итоги':'Дальше',x+11,foot,w-22,bh,true,undefined,1);
  }
  function question(x,y,w,h){
    const s=session,q=s.task,room=rooms[s.kind],c=x+w/2;
    const top=y+38,bottom=y+h-10,start=x+11,width=w-22;
    const {note,button,title}=Learn;
    if(hint){
      const bh=h>281?34:26;
      Learn.cup(c-86,top+21,reduced.matches?0:clock);
      title('Подсказка Ли',c+10,top+20,w-72,gold,2);
      note(start,top+43,width,bottom-top-bh-86,room.color);
      centerText(q.hint,c,top+46,width-22,bottom-top-bh-94,ink);
      centerText('С подсказкой можно получить 60 очков из 100.',c,bottom-bh-41,w-32,36,Learn.text,1);
      button('lab-close','К задаче',start,bottom-bh,width,bh,true);
      return;
    }
    if(s.checked){response(x,y,w,h);return;}
    function ask(height){
      note(start,top,width,height,room.color);
      centerText(q.text,c,top+2,width-18,height-7,ink,1.5,.25);
    }
    if(s.kind===0){
      const dy=Math.min(54,round(h*.15)),a=bottom-3*dy;
      ask(a-top-25);
      title('Выбери показатель',c,a-12,w-32,room.color,1);
      q.items.forEach((v,i)=>option('lab-pick-'+i,v,start,a+i*dy,width,dy-4,room.color,i));
    }else if(s.kind===1){
      const area=Math.min(196,round(h*.555));
      ask(bottom-area-top-6);
      pad(start,bottom-area,width,area);
    }else{
      const rows=q.point?0:s.index===4?3:1;
      const dy=rows===3?Math.min(42,round(.112*h)):35;
      const base=bottom-dy*rows;
      const gap=Math.min(round(h*.276),base-top-72);
      ask(gap-5);
      plot(start,top+gap,width,base-top-gap-4,q.point);
      q.items?.forEach((v,i)=>{
        const step=rows===3?width+5:(width+5)/3;
        option('lab-pick-'+i,v,start+(rows===3?0:i*step),base+(rows===3?i*dy:0),step-5,dy-3,room.color,i);
      });
    }
  }
  function draw(){
    const {x,y,w,h,cx,cy,scale}=layout(),s=session,k=s.kind,c=rooms[k].color;
    StudyFX.draw(cx,cy,scale);
    Learn.button('lab-map','Карта',6,6,61);soundControl(W-33,6,audio.muted);
    const title=rooms[k].title;
    const size=measure(title,1.5,.5)<W-158?1.5:1;
    const tw=measure(title,size,.5)+27;
    Learn.frame(round((W-tw)/2),6,tw,27,c);
    Learn.title(title,W/2,18,tw-14,c,size);
    Learn.frame(x,y,w,h,c);
    if(s.finished)results(x,y,w,h);
    else{header(x,y,w,k);question(x,y,w,h);}
  }
  return {closeList(){opened=false;},draw,backdrop,art,enter,card,list,shortcut,chooseItem,keypress,description,
    get directory(){return opened;},get kind(){return session?.kind??-1;}};
})();
