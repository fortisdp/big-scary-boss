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
    const id='lab-list',c=hover===id?gold:mint;
    cityPanel(x,y,w,25,c);
    box(x+5,y+5,14,15,2,'#141a36');
    for(let i=0;i<3;i++)rect(x+7+i*4,y+14-i*3,3,4+i*3,[mint,gold,'#6defff'][i]);
    label('Практика',x+round((w+21)/2),y+9,c,1,'center',.5);
    target(id,'Практика с мастером Ли. Три здания',x,y,w,25);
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
    const help=locked?info.description:save.practice[k].runs?'Рекорд '+save.practice[k].best+'/5 · '+save.practice[k].score+' очков':info.description;
    const lines=wrap(help,end-tx,1);
    lines.forEach((s,i)=>label(s,tx,y+36+i*11,locked?'#ffb79e':ice,1,'left',.5));
    action(locked?'lab-list':'lab-go-'+k,locked?'Условия':'Начать',
      l.tall?x+9:x+w-83,l.tall?y+h-33:y+18,l.tall?w-18:75,!locked);
  }
  function list(){
    const w=Math.min(397,W-14),h=Math.min(301,H-10),x=round((W-w)/2),y=round((H-h)/2);
    rect(0,0,W,H,'#0b0f29bd');cityPanel(x,y,w,h,'#98b7d1');
    label('ПРАКТИКА',W/2,y+11,gold,2,'center',1);
    label('Мастер Ли · 5 задач без таймера',W/2,y+33,ice,1,'center',.5);
    const step=Math.floor((h-87)/3);
    rooms.forEach((room,k)=>{
      const info=Practice.info(save,k),lock=info.state==='locked',c=lock?ice:room.color;
      const id='lab-go-'+k,v=y+50+step*k,a=x+57;
      box(x+10,v,w-20,step-4,4,hover===id?gold:lock?'#484f71':c);
      box(x+11,v+1,w-22,step-6,3,hover===id?'#454d78':lock?'#222640':'#303958');
      at(x+34,v+step/2-2,()=>{if(lock)ctx.globalAlpha=.45;WorkshopArt.emblem(k,0,0);});
      label(room.title,a,v+7,c,1.5,'left',.5);
      label(room.task,a,v+23,paper,1,'left',.5);
      const r=save.practice[k];
      const text=lock?info.description:r.runs?'Рекорд '+r.best+'/5 · '+r.score+' очков':'Начать тренировку';
      const rows=wrap(text,w-74,1,.25);
      rows.forEach((row,i)=>label(row,a,v+step-11-(rows.length-i)*11,lock?'#ffb490':c,1,'left',.25));
      if(!lock)poly(c,x+w-29,v+13,x+w-22,v+19,x+w-29,v+25);
      else at(x+w-28,v+15,()=>{ctx.scale(.52,.52);Landmarks.lock();});
      target(id,[room.title,room.task,info.status,text,lock?'Показать на карте':'Начать'].join('. '),x+10,v,w-20,step-4);
    });
    action('lab-map','Карта',x+11,y+h-34,w-22);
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
    live.textContent=list?'Практика. Выбери здание. Цифры от 1 до 3.':mapInfo(save,selection).title;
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
      for(const [i,n] of [523,659,784].entries())audio.tone(n,n,.17,.092,.082*i,'triangle');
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
      s.digit(id.slice(8));invalid=false;audio.key();
    }else if(id==='lab-check')mark();
    else if(id.startsWith('lab-pick-'))mark((s.task.items||Practice.days)[Number(id.slice(9))]);
    else if(id==='lab-next'&&s.checked&&!s.finished){
      s.advance();changed=clock;invalid=false;
      if(s.finished&&s.right>=3)audio.flourish();else audio.mentor(3);
    }
    announce();
  }
  function keypress(key){
    const s=session;
    let id;
    if(key==='Escape')id=hint?'lab-close':'lab-map';
    else if(opened){
      if(/^[1-3]$/.test(key))id='lab-go-'+(Number(key)-1);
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
    const s=session,c=x+w/2;
    label('ТРЕНИРОВКА ЗАВЕРШЕНА',c,y+14,ice,1.5,'center',.5);
    label(s.right+' / 5',c,y+round(h*.24),rooms[s.kind].color,3,'center',1);
    label(s.score+' очков',c,y+round(h*.24)+31,gold,1.5,'center',.5);
    centerText(resultText(),c,y+round(h*.24)+47,w-34,h-round(h*.24)-122,paper);
    const more=s.kind<2&&Practice.status(save,s.kind+1)!=='locked';
    action(more?'lab-go-'+(s.kind+1):'lab-list',more?'Дальше · '+rooms[s.kind+1].title:'Все тренировки',x+10,y+h-65,w-20,true);
    const half=round((w-26)/2);
    action('lab-go-'+s.kind,'Ещё раз',x+10,y+h-34,half);
    action(more?'lab-list':'lab-exit',more?'Практика':'Карта',x+16+half,y+h-34,half);
  }
  function header(x,y,w,k){
    const s=session,c=rooms[k].color;
    label((s.index+1)+' / 5',x+11,y+14,c,1,'left',.5);
    for(let i=0;i<5;i++)box(x+49+i*10,y+14,8,7,1,i<s.index||s.checked&&i===s.index?s.tasks[i].correct?mint:'#ff8970':i===s.index?c:'#50577c');
    label(s.score+' очков',x+108,y+14,gold,1,'left',.5);
    if(!s.checked&&!hint)action('lab-help',s.help?'Подсказка':'Помощь',x+w-89,y+6,81);
    else label('МАСТЕР ЛИ',x+w-12,y+14,ice,1,'right',.5);
    rect(x+11,y+35,w-22,1,'#495274');
  }
  function option(id,value,x,y,w,h,c,aria){
    const on=id===hover;
    box(x,y+2,w,h,3,ink);box(x,y,w,h,3,on?gold:'#63769e');
    box(x+1,y+1,w-2,h-3,2,on?'#4c5883':'#303a61');
    centerText(value,x+w/2,y,w-8,h,on?gold:c,h>=32?2:1.5);
    target(id,aria||value,x,y,w,h);
  }
  function pad(x,y,w,h){
    const s=session,q=s.task;
    const field=w-105;
    box(x,y,field,26,3,ink);
    label(invalid?'Число?':s.input||'Ответ',x+9,y+7,invalid?'#ff937d':s.input?paper:ice,1.5,'left',.5);
    label(q.unit,x+field-10,y+7,gold,1.5,'right',.5);
    action('lab-check','Проверить',x+field+6,y+1,99,true);
    const dy=(h-29)/4;
    buttonKeys.forEach((key,i)=>{
      const erase=key==='Backspace',step=(w+5)/(i<9?3:4);
      option('lab-key-'+key,erase?'<':key,x+(i<9?i%3:i-9)*step,y+32+Math.min(3,Math.floor(i/3))*dy,step-5,dy-4,erase?gold:paper,erase?'Стереть цифру':key==='-'?'Сменить знак':key);
    });
  }
  function plot(x,y,w,h,answering){
    const s=session,q=s.task,step=w/5,bottom=y+h-19,high=Math.max(...q.values);
    box(x,y,w,h,3,'#151e38');
    label(q.unit,x+8,y+5,ice,1,'left',.5);
    for(let j=0;j<=3;j++)rect(x+7,bottom-(h-45)*j/3,w-14,1,'#323d62');
    const plots=q.values.map((value,i)=>{
      const day=Practice.days[i],a=x+step*(i+.5),b=bottom-round((h-46)*value/high);
      const id='lab-pick-'+i,on=answering&&hover===id;
      const color=s.checked&&q.point&&day===q.answer?mint:s.checked&&q.point&&day===s.picked?'#ff8970':on?gold:'#73dfff';
      if(on)box(a-step*.5+3,y+15,step-6,h-17,2,'#ffffff17');
      if(answering)target(id,day+' · '+value,x+step*i,y+13,step,h-13);
      return {value,a,b,day,color};
    });
    if(!q.bars)plots.slice(1).forEach(({a,b},i)=>{
      const prev=plots[i];
      line(prev.a,prev.b,a,b,s.checked&&q.point&&q.answer===Practice.days[i+1]?mint:'#66b5f1',2);
    });
    for(const {value,a,b,day,color} of plots){
      if(q.bars){
        const r=round(step*.26);
        rect(a-r,b,r*2,bottom-b,color);rect(a-r+2,b+3,r*2-4,bottom-b-3,'#29406b66');
        rect(a-r+2,b,r*2-4,1,paper);
      }else{
        oval(a,b,4,4,'#151e38');oval(a,b,3,3,color);rect(a-1,b-1,3,3,paper);
      }
      const top=b-(q.bars?11:14);
      box(a-10,top-1,21,10,1,'#151e38');
      label(String(value),a,top,paper,1,'center',.5);
      label(day,a,bottom+6,color,1,'center',.5);
    }
  }
  function response(x,y,w,h){
    const s=session,q=s.task,c=x+w/2,button=y+h-34;
    centerText(verdict(),c,y+37,w-12,24,s.good?mint:'#ffab83');
    const split=s.kind===2?Math.min(119,h-144):Math.round((h-113)*.47);
    if(s.kind===2)plot(x+11,y+62,w-22,split,false);
    else{
      box(x+11,y+62,w-22,split,3,'#171e36');
      centerText(q.text,c,y+62,w-38,split,ice,1);
    }
    const why=s.good?q.why:'Твой ответ — '+s.picked+'. '+(s.kind===0?Practice.metricNotes[s.picked]+' ':'')+q.why;
    centerText(why,c,y+64+split,w-26,button-y-66-split,paper,1.5,.25);
    action('lab-next',s.index===4?'Итоги':'Дальше',x+11,button,w-22,true);
  }
  function question(x,y,w,h){
    const s=session,q=s.task,room=rooms[s.kind],c=x+w/2;
    const top=y+39,bottom=y+h-10;
    if(hint){
      centerText('Подсказка Ли',c,top,w-28,37,gold,2);
      centerText(q.hint,c,top+37,w-32,h-158,paper);
      centerText('За верный ответ с подсказкой +60 очков вместо +100.',c,bottom-67,w-30,34,ice,1);
      action('lab-close','К задаче',x+11,bottom-24,w-22,true);
      return;
    }
    if(s.checked){response(x,y,w,h);return;}
    const start=x+11,width=w-22;
    if(s.kind===0){
      const dy=Math.min(48,round(h*.16)),a=bottom-3*dy;
      centerText(q.text,c,top,w-27,a-top-23,paper);
      centerText('Выбери показатель',c,a-25,w-24,20,room.color,1);
      q.items.forEach((v,i)=>option('lab-pick-'+i,v,start,a+i*dy,width,dy-5,paper));
    }else if(s.kind===1){
      const area=Math.min(186,round(h*.58));
      centerText(q.text,c,top,w-24,bottom-area-top-2,paper);
      pad(start,bottom-area,width,area);
    }else{
      const rows=q.point?0:s.index===4?3:1;
      const dy=rows===3?Math.min(36,round(.099*h)):33;
      const base=bottom-dy*rows;
      const gap=Math.min(round(h*.245),base-top-76);
      centerText(q.text,c,top,w-23,gap-2,paper);
      plot(start,top+gap,width,base-top-gap-3,q.point);
      q.items?.forEach((v,i)=>{
        const step=rows===3?width+5:(width+5)/3;
        option('lab-pick-'+i,v,start+(rows===3?0:i*step),base+(rows===3?i*dy:0),step-5,dy-4,paper);
      });
    }
  }
  function draw(){
    const {x,y,w,h}=layout(),s=session,k=s.kind,c=rooms[k].color;
    action('lab-map','Карта',6,6,61);soundControl(W-33,6,audio.muted);
    const title=rooms[k].title;
    const size=measure(title,1.5,.5)<W-158?1.5:1;
    const tw=measure(title,size,.5)+24;
    cityPanel(round((W-tw)/2),6,tw,24,'#5f728c');
    label(title,W/2,size===1?14:12,c,size,'center',.5);
    cityPanel(x,y,w,h,c);
    if(s.finished)results(x,y,w,h);
    else{header(x,y,w,k);question(x,y,w,h);}
  }
  return {draw,backdrop,art,enter,card,list,shortcut,chooseItem,keypress,description,
    get directory(){return opened;},get kind(){return session?.kind??-1;}};
})();
