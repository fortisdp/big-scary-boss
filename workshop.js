'use strict';

// Three practice buildings. Each is a ladder of three steps with five tasks on a step.
const Workshop=(()=>{
  const {rooms,slot,stepOpen,reached,enough}=Practice;
  const keypad=['1','2','3','4','5','6','7','8','9','-','0',',','Backspace'];
  const pad=['1','2','3','÷','Backspace','4','5','6','×','C','7','8','9','-','%','0','000',',','+','='];
  const strip=['1','2','3','4','5','6','7','8','9','0','000',',','%','÷','×','-','+','=','C','Backspace'];
  const typed={'/':'÷',':':'÷','*':'×','.':',',Delete:'C'};
  // The second series of a chart keeps off the verdict colours.
  const lilac='#d9b3ff';
  const drafts=[];
  let room=0,session=null,opened=false,hint=false,invalid=false,changed=0,unlocked=false;
  function layout(){
    const side=W>=407;
    const w=side?Math.min(405,round(W*.665)):W-14,h=side?Math.min(308,H-43):Math.min(404,Math.max(225,H-119));
    const x=W-w-7,y=side?round((H+29-h)/2):H-h-7;
    const cx=round(side?x/2:W/2);
    const scale=side?Math.min((x-5)/143,(H-38)/175):Math.min(1.83,(y-31)/129,W/163);
    const cy=side?round(H*.55):round(y-61*scale-2);
    return {x,y,w,h,cx,cy,scale};
  }
  function backdrop(){WorkshopArt.backdrop(room,layout());}
  function art(t){
    const age=reduced.matches?2400:clock-changed,good=!!session?.checked&&session.good;
    WorkshopArt.animate(room,t,layout(),{
      age,arrival:age,bright:good,success:good&&!reduced.matches?age:-1,
      talking:!reduced.matches&&audio.effectVolume>0&&audio.speaking()
    });
  }
  function shortcut(){
    const {x,y,w}=practiceShortcut(W);
    const id='lab-list',c=hover===id?gold:'#68ffe2';
    cityPanel(x,y,w,25,c);
    trainingCap(x+14,y+12,c);
    label('Практика',x+round((w+21)/2),y+9,c,1,'center',.5);
    const news=Object.keys(Modes.list).some(mode=>Modes.fresh(save,mode));
    if(news)newTag(x+w-3,y+3);
    target(id,'Практика с мастером Ли. Четыре здания'+(news?'. Есть новое':''),x,y,w,25);
  }
  // Three ascending bars: the steps of a room the player can take.
  function stairs(x,y,n,c){
    for(let i=0;i<3;i++){
      const h=4+4*i;
      rect(x+i*7,y-h,6,h,ink);rect(x+i*7+1,y-h+1,4,h-2,i<n?c:'#5b5475');
    }
  }
  const stepsOpen=k=>[0,1,2].filter(n=>stepOpen(save,k,n)).length;
  function card(info,l){
    const k=info.practice,w=Math.min(W-10,476),x=round((W-w)/2),y=l.dock+1,h=H-y-6;
    const locked=info.state==='locked',c=locked?ice:rooms[k].color;
    cityPanel(x,y,w,h,c);
    const tx=x+59,end=x+w-(l.tall?11:89);
    box(x+7,y+7,45,45,4,ink);WorkshopArt.emblem(k,x+29,y+30);
    label(info.title,tx,y+8,c,1.5,'left',.5);
    const sub=info.grade+' · Мастер Ли';
    label(measure(sub,1,.5)<Math.min(end,x+w-77)-tx?sub:info.grade,tx,y+24,paper,1,'left',.5);
    if(l.tall||w>=406){
      trainingCap(x+w-49,y+10,locked?ice:'#68ffe2');
      label('Тренажёр',x+w-49,y+18,locked?ice:'#68ffe2',1,'center',.5);
    }
    const shift=locked?0:27;
    if(!locked)stairs(tx,y+47,stepsOpen(k),c);
    wrap(info.description,end-tx-shift,1).forEach((s,i)=>label(s,tx+shift,y+(locked?36:37)+i*11,locked?'#ffb79e':ice,1,'left',.5));
    action(locked?'lab-list':'lab-go-'+k,locked?'Условия':'Начать',
      l.tall?x+9:x+w-83,l.tall?y+h-33:y+(w>=406?30:18),l.tall?w-18:75,!locked);
  }
  function list(){
    const w=Math.min(380,W-14),h=Math.min(320,H-12),x=round((W-w)/2),y=round((H-h)/2);
    const {frame,note,title,button}=Learn;
    rect(0,0,W,H,'#0b0f29bd');frame(x,y,w,h,Learn.jade);
    note(x+10,y+9,w-20,45);
    Learn.hills(x+w-118,y+10,104,40,reduced.matches?0:clock);
    title('Практика',x+21,y+23,w-130,ink,2,'left');
    title('Без таймера',x+21,y+40,w-126,Learn.berry,1,'left');
    const bh=h>=300?34:26,step=(h-72-bh)/4,roomy=step>=48;
    // One line per building, a closed one says which company opens it.
    function line(i,id,{state,title:name,description:about},task,c,emblem){
      const lock=state==='locked',fresh=Modes.news(save,i<3?i+8:12),v=y+59+step*i,a=x+58,tone=lock?Learn.text:c;
      Learn.row(id,x+10,v,w-20,step-4,tone,fresh);
      at(x+34,v+step/2-3,()=>{if(lock)ctx.globalAlpha=.55;emblem();});
      title(name,a,v+(roomy?11:10),w-97,tone,1.5,'left');
      if(roomy)title(task,a,v+24,w-92,paper,1,'left');
      const low=v+step-(roomy?12:15);
      if(i<3&&!lock)stairs(a,low+4,stepsOpen(i),c);
      title(about,i<3&&!lock?a+27:a,low,w-(i<3&&!lock?104:77),lock?Learn.coral:c,1,'left');
      if(fresh)Learn.pill('Новое',x+w-61,v+5,gold);
      else if(!lock)Learn.arrow(x+w-26,v+17,hover===id?gold:c);
      else at(x+w-28,v+15,()=>{ctx.scale(.5,.5);Landmarks.lock();});
      target(id,[name,task,about,lock?'Показать на карте':'Начать'].join('. '),x+10,v,w-20,step-4);
    }
    rooms.forEach((r,k)=>line(k,'lab-go-'+k,Practice.info(save,k),r.task,r.color,()=>WorkshopArt.emblem(k,0,0)));
    line(3,'inq-enter',Bureau.info(),'Улики, причина и следующий шаг','#ffbe65',()=>BureauArt.emblem(0,0));
    button('lab-map','Карта',x+11,y+h-bh-8,w-22,bh);
  }
  function enter(k){
    room=k;session=null;
    hint=opened=invalid=unlocked=false;changed=clock;
    changeMode('practice');audio.mentor(4);
  }
  function startStep(n){
    if(!stepOpen(save,room,n)){
      audio.tone(290,220,.16,.08);
      live.textContent='Ступень закрыта. '+condition(n);return false;
    }
    // An unfinished row of tasks waits for the player on its step.
    const k=slot(room,n);
    session=drafts[k]||=new Practice.Session(room,save.practice[k].runs,Math.random,n);
    hint=invalid=unlocked=false;changed=clock;audio.mentor(4);return true;
  }
  const condition=n=>enough+' из 5 на ступени '+n+' откроют эту';
  function showMap(list){
    opened=list;audio.stopVoice();
    if(mode!=='lobby'){changeMode('lobby');CityCamera.reveal(selection);}
    hover='';dirty=true;
    live.textContent=list?'Практика. Выбери здание. Цифры от 1 до 4.':mapInfo(save,selection).title;
  }
  function mark(answer){
    const s=session;
    if(!s.waiting)return;
    if(s.submit(answer)===undefined){invalid=true;audio.tone(200,150,.12,.07);return;}
    changed=clock;
    if(s.index===4){
      const next=s.step+1,shut=next<3&&!stepOpen(save,room,next);
      Progress.recordPractice(save,slot(room,s.step),s.right,s.score);
      delete drafts[slot(room,s.step)];
      unlocked=shut&&stepOpen(save,room,next);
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
    if(id==='lab-steps'||id==='lab-menu'){session=null;hint=false;changed=clock;audio.stopVoice();}
    else if(id.startsWith('lab-step-')){if(!startStep(Number(id.slice(9))))return;}
    else if(!s)return;
    else if(id==='lab-close'){hint=false;changed=clock;}
    else if(hint)return;
    else if(id==='lab-help'&&!s.checked){
      hint=s.help=true;changed=clock;audio.mentor(4);
    }else if(id.startsWith('lab-key-')){
      const key=id.slice(8);
      if(s.way==='formula')s.press(key);else s.digit(key);
      invalid=false;audio.key();
      pressedKey=key==='.'?',':key;keyUntil=clock+125;
    }else if(id.startsWith('lab-card-')){
      if(s.insert(Number(id.slice(9)))){invalid=false;audio.tone(900,1500,.07,.09,0,'noise');audio.key();}
    }else if(id==='lab-check')mark();
    else if(id.startsWith('lab-pick-'))mark((s.task.items||s.task.labels)[Number(id.slice(9))]);
    else if(id==='lab-next'&&s.checked&&!s.finished){
      s.advance();changed=clock;invalid=false;
      if(s.finished&&s.right>=3)StudyFX.earn(true);else audio.mentor(3);
    }
    hover='';announce();
  }
  function keypress(key){
    const s=session,n=/^[1-5]$/.test(key)?Number(key)-1:-1,go=['Enter',' ','ArrowRight'].includes(key);
    let id;
    if(key==='Escape')id=hint?'lab-close':s?'lab-steps':'lab-map';
    else if(opened){
      if(n>=0&&n<3)id='lab-go-'+n;
      if(n===3)id='inq-enter';
    }else if(!s){
      if(n>=0&&n<3)id='lab-step-'+n;
      else if(go)id='lab-step-'+reached(save,room);
    }else if(hint||s.checked){
      if(go)id=hint?'lab-close':s.finished?forward()[0]:'lab-next';
    }else if(['?','h','р'].includes(key.toLowerCase()))id='lab-help';
    else if(s.way==='number'){
      if(keypad.includes(key)||key==='.')id='lab-key-'+key;
      if(key==='Enter')id='lab-check';
    }else if(s.way==='formula'){
      const k=typed[key]||key;
      if(pad.includes(k))id='lab-key-'+k;
      if(key==='Enter')id='lab-check';
    }else if(n>=0&&n<(s.task.items||s.task.labels).length)id='lab-pick-'+n;
    if(!id)return false;
    choose(id);return true;
  }
  const figure=(v,series)=>v.toFixed(series.values.every(Number.isInteger)?0:series.digits).replace('.',',').replace(/\B(?=(\d{3})+(,|$))/g,'\u00a0');
  function facts(q){
    if(q.series)return q.series.map(s=>s.name+': '+s.values.map((v,i)=>q.labels[i]+' '+figure(v,s)).join(', ')).join('. ');
    if(q.table)return q.table.rows.map(([name,...v])=>name+': '+v.map((n,i)=>q.table.heads[i]+' '+n).join(', ')).join('. ');
    return q.cards?q.cards.map(c=>c.name+' '+Formula.format(c.value)+' '+c.unit).join(', '):'';
  }
  function description(){
    const s=session;
    if(!s)return rooms[room].title+'. Выбери ступень. '+rooms[room].steps.map(([name,about],n)=>(n+1)+'. '+name+'. '+(stepOpen(save,room,n)?about:condition(n))).join('. ');
    const q=s.task;
    if(s.finished)return 'Верно '+s.right+' из 5. Очков '+s.score+'. '+resultText();
    if(hint)return 'Подсказка. '+q.hint;
    if(s.checked)return [verdict(),wordy(q)&&!s.good?q.answer:'',q.why].filter(Boolean).join('. ');
    const entry=s.way==='number'?s.input+' '+q.unit:s.way==='formula'?s.formula.text+' '+q.unit:q.items?q.items.join('. '):'';
    return [rooms[room].title,'Задача '+(s.index+1)+' из 5',q.text,facts(q),invalid?'Введите число':entry].filter(Boolean).join('. ');
  }
  // A sentence is too long for the verdict line and gets a line of its own.
  const wordy=q=>!!q.items&&measure(q.answer,1.5,.5)>104;
  function verdict(){
    const s=session,plus='Верно! +'+(s.help?60:100);
    if(wordy(s.task))return s.good?plus:'Есть ответ точнее';
    return s.good?s.say()+' · '+plus:'Ответ Ли · '+s.say();
  }
  const names=()=>rooms[room].steps.map(([name])=>name);
  function resultText(){
    const s=session,next=names()[s.step+1];
    if(unlocked)return 'Открыта ступень '+(s.step+2)+' · '+next+'. Задачи там сложнее.';
    if(next&&!stepOpen(save,room,s.step+1))return 'Реши '+enough+' задачи из 5, чтобы открыть ступень «'+next+'».';
    return s.right===5?'Все пять ответов верны. При повторе задачи будут другими.':s.right>=3?'При повторе задачи будут другими.':'Ещё один подход? Теперь ты знаешь, на что смотреть.';
  }
  // What the gold button of the results leads to.
  function forward(){
    const s=session,next=s.step+1;
    if(next<3&&stepOpen(save,room,next))return ['lab-step-'+next,'Дальше · '+names()[next]];
    return s.right>=enough?['lab-list','Все тренировки']:['lab-step-'+s.step,'Ещё раз'];
  }
  function results(x,y,w,h){
    const s=session,c=x+w/2,pass=s.right>=3,large=h>286,bh=large?34:26;
    const bottom=y+h-10-bh,next=bottom-bh-5;
    const {title,button,note,jade}=Learn;
    const heading=unlocked?'Новая ступень!':s.right===5?'Без ошибок!':s.right===4?'Отличная работа!':pass?'Хорошая работа!':'Итоги тренировки';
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
    const [id,caption]=forward(),half=round((w-26)/2),again=id==='lab-step-'+s.step;
    button(id,caption,x+10,next,w-20,bh,true,undefined,1);
    button(again?'lab-menu':'lab-step-'+s.step,again?'Ступени':'Ещё раз',x+10,bottom,half,bh);
    button(again?'lab-exit':'lab-menu',again?'Карта':'Ступени',x+16+half,bottom,half,bh);
  }
  // The ladder of a room: what each step teaches, the best result or the way to open it.
  function menu(x,y,w,h){
    const {steps,color,task}=rooms[room],{title,row,text}=Learn,now=reached(save,room);
    title('Выбери ступень',x+12,y+18,w*.55,paper,1.5,'left');
    title(task,x+w-12,y+18,w*.42,text,1,'right');
    const dy=(h-44)/3,u=w-22;
    steps.forEach(([name,about],n)=>{
      const open=stepOpen(save,room,n),k=slot(room,n),{runs,best,score}=save.practice[k],kept=drafts[k];
      const id='lab-step-'+n,a=x+11,b=round(y+34+n*dy),v=Math.floor(dy-5),big=v>=74,tone=open?color:text;
      row(id,a,b,u,v,tone,open&&n===now&&!runs);
      const left=a+45,mid=b+round(v/2)-1,wide=u-(v>=52?62:58);
      box(a+8,mid-14,29,28,4,Learn.edge);
      if(open)title(String(n+1),a+23,mid,20,hover===id?gold:color,2);
      else at(a+23,mid,()=>{ctx.scale(.72,.72);Landmarks.lock();});
      const top=mid-(big?26:19);
      title(name,left,top+3,wide,hover===id?gold:open?paper:'#a7a1c0',big?2:1.5,'left');
      title(about,left,top+(big?23:17),wide,open?text:'#918bab',big?1.25:1,'left');
      const low=top+(big?42:32);
      if(!open)title(condition(n),left,low,wide,Learn.coral,1,'left');
      else if(kept)title('Продолжить · задача '+(kept.index+1)+' из 5',left,low,wide,gold,1,'left');
      else if(runs){
        for(let i=0;i<5;i++)box(left+i*9,low-4,7,7,1,i<best?Learn.jade:'#554c71');
        title('Лучший результат '+best+' из 5'+(u>300?' · '+score+' очков':''),left+51,low,wide-51,Learn.jade,1,'left');
      }else title('Пять задач без таймера',left,low,wide,color,1,'left');
      if(open)Learn.arrow(a+u-12,mid,hover===id?gold:color);
      target(id,['Ступень '+(n+1),name,about,!open?condition(n):runs?'Лучший результат '+best+' из 5':'Начать'].join('. '),a,b,u,v);
    });
  }
  function header(x,y,w){
    const s=session,c=rooms[room].color;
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
  function numberPad(x,y,w,h){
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
    keypad.forEach((key,i)=>{
      const row=Math.min(3,Math.floor(i/3)),step=(w+4)/(i<9?3:4);
      const a=x+round((i<9?i%3:i-9)*step),v=y+bh+5+round(row*dy);
      Learn.keyCap('lab-key-'+key,key,a,v,Math.floor(step)-4,Math.floor(dy)-2,
        clock<keyUntil&&pressedKey===key,false,key==='Backspace'||key==='-'||key===',');
    });
  }
  // The end of a long formula stays in view.
  function fit(text,width,size){
    if(measure(text,size,.5)<=width)return text;
    let k=1;
    while(k<text.length&&measure('…'+text.slice(k),size,.5)>width)k++;
    return '…'+text.slice(k);
  }
  function screen(x,y,w,h){
    const s=session,{formula:f}=s,{unit}=s.task,two=h>=34,value=f.value;
    box(x,y,w,h-1,4,invalid?Learn.coral:'#708080');box(x+1,y+1,w-2,h-3,3,'#172737');
    let total=value===undefined?'':'= '+Formula.format(value)+(unit==='%'?'':' '+unit);
    if(measure(total,1,.5)>w-18)total='= очень много';
    const size=measure(f.text,1.5,.5)<=w-(two?18:30+measure(total,1.5,.5))?1.5:1,line=y+(two?round(h*.3):round(h/2)-1);
    const space=w-18-(two||!total?0:measure(total,1.25,.5)+9);
    const say=invalid?'Закончи формулу':f.empty?'Собери формулу':fit(f.text,space,size);
    Learn.title(say,x+9,line,space,invalid?Learn.coral:f.empty?Learn.text:Learn.jade,f.empty||invalid?1.5:size,'left');
    const caption='Ответ · '+unit,room=w-26-measure(caption,1,.5),alone=measure(total,1,.5)>room;
    if(two&&!alone)Learn.title(caption,x+9,y+round(h*.71),64,Learn.text,1,'left');
    if(total&&!(invalid&&!two))Learn.title(total,x+w-9,two?y+round(h*.69):line,two?alone?w-18:room:w-60,gold,two?1.5:1.25,'right');
  }
  // A data card is a slip of paper, an empty draft is only its outline.
  function slip(place,x,y,w,h){
    const s=session,{cards}=s.task,card=cards[place],draft=card?undefined:s.drafts[place-cards.length],id='lab-card-'+place;
    if(!card&&draft===undefined){
      for(let a=x+2;a<x+w-3;a+=6){rect(a,y,3,1,'#6d6288');rect(a,y+h-2,3,1,'#6d6288');}
      for(let b=y+2;b<y+h-4;b+=6){rect(x,b,1,3,'#6d6288');rect(x+w-1,b,1,3,'#6d6288');}
      Learn.title('Черновик',x+w/2,y+round(h/2)-1,w-8,'#a79fc2',1);
      return;
    }
    const lift=hover===id?1:0,face=card?Learn.page:'#dcf3df',value=Formula.format(card?card.value:draft)+(card?.unit?(card.unit==='%'?'':' ')+card.unit:'');
    box(x,y+2,w,h-2,3,Learn.edge);box(x,y-lift,w,h-2,3,lift?gold:card?'#de996a':'#7fb894');box(x+1,y+1-lift,w-2,h-5,2,face);
    rect(x+1,y+3-lift,2,h-9,card?rooms[room].color:Learn.jade);
    const name=card?card.name:'Черновик',narrow=measure(name,1,.25)+measure(value,1,.5)>w-15;
    if(h>=24||h>=21&&narrow){
      const low=h<24;
      label(name,x+w/2,y+(low?2:4)-lift,'#87606a',1,'center',measure(name,1,.25)<=w-8?.25:0);
      Learn.title(value,x+w/2,y+round(h/2)+4-lift,w-10,'#1b5f96',low?1:1.5);
    }else{
      // The colour already tells a draft from the data, so its name gives way first.
      const cy=y+round(h/2)-5-lift,brief=!card&&narrow;
      if(!brief)label(name,x+6,cy,'#87606a',1,'left',.25);
      label(value,brief?x+w/2:x+w-5,cy,'#1b5f96',1,brief?'center':'right',.5);
    }
    target(id,name+' · '+value,x,y,w,h);
  }
  function deck(x,y,w,h,wide){
    const n=session.task.cards.length;
    // Rows of slips: the data first, the two drafts last.
    const rows=wide?[...Array.from({length:n},(_,i)=>[i]),[n,n+1]]:n===1?[[0,1,2]]:n===2?[[0,1],[2,3]]:n===3?[[0,1,2],[3,4]]:[[0,1,2],[3,4,5]];
    const dy=wide?h/5:Math.min(h/rows.length,34),top=y+h-dy*rows.length;
    rows.forEach((row,j)=>{
      const dx=(w+4)/row.length;
      row.forEach((place,i)=>slip(place,x+round(i*dx),round(top+j*dy),Math.floor(dx)-4,Math.floor(dy)-3));
    });
    return top;
  }
  function keyRows(keys,columns,x,y,w,h){
    const dx=(w+3)/columns,dy=(h+2)/(keys.length/columns);
    keys.forEach((key,i)=>Learn.keyCap('lab-key-'+key,key,x+round(i%columns*dx),y+round(Math.floor(i/columns)*dy),
      Math.floor(dx)-3,Math.floor(dy)-2,clock<keyUntil&&pressedKey===key,false,!/^\d+$/.test(key)));
  }
  // The question, the data and a calculator. A low wide panel puts them side by side,
  // the smallest one has its keys in two long rows.
  function formulaPad(x,y,w,h,ask){
    const check=(a,b,u,v)=>Learn.button('lab-check','Проверить',a,b,u,v,true);
    if(h<235&&w>=280){
      const right=Math.min(180,round(w*.45)),left=w-right-7,deckH=round(h*.52),a=x+left+7,kh=h-34-32;
      ask(x,y,left,deck(x,y+h-deckH,left,deckH,true)-y-4);
      screen(a,y,right,34);keyRows(pad,5,a,y+38,right,kh-2);check(a,y+h-28,right,28);
      return;
    }
    const low=h<235,side=h<285,kh=low?55:Math.min(144,round(h*.41)),bar=side?30:36,foot=side?0:35;
    let v=y+h-foot-kh;
    keyRows(low?strip:pad,low?10:5,x,v,w,kh);
    if(!side)check(x,y+h-31,w,31);
    v-=bar+2;screen(x,v,side?w-101:w,bar);
    if(side)check(x+w-96,v,96,bar-1);
    const deckH=Math.min(66,Math.max(50,round(h*.2)));
    ask(x,y,w,deck(x,v-deckH-1,w,deckH,false)-y-4);
  }
  function plot(x,y,w,h,answering){
    const s=session,q=s.task,{labels,series,from=0,same}=q,pair=series.length>1,n=labels.length;
    const gutter=from?24:0,step=(w-gutter)/n,centre=i=>x+gutter+step*(i+.5);
    const fits=q.source&&measure(q.source,1,.5)<=w-12,origin=fits?q.source:'Отчёт '+q.company;
    const credit=q.source&&h>=(pair?112:100)?11:0,bottom=y+h-18-(pair?22:0)-credit;
    const scale='Шкала с '+from,wide=measure(series.map(a=>a.name).join(''),1,.5)+(from?measure(scale,1,.5)-22:0)>w-52;
    const head=(pair||from)&&wide?29:18;
    const big=h>112,rise=Math.max(13,bottom-y-head-(pair?6:big?21:16));
    // Two series squeezed flat say less than their figures, which stay under the axis.
    const flat=pair&&rise<20;
    const top=a=>Math.max(...(same?series:[a]).flatMap(b=>b.values)),height=(v,a)=>round(rise*(v-from)/(top(a)-from));
    box(x,y,w,h,5,'#141830');
    let from0=x+9;
    series.forEach((a,i)=>{
      const c=i?lilac:Learn.sky,row=i&&head>18?11:0,at=i&&head===18?from0:x+9;
      if(pair){if(a.line){rect(at,y+9+row,10,2,c);rect(at+3,y+7+row,5,5,c);}else rect(at+2,y+6+row,7,8,c);}
      Learn.title(a.name,at+(pair?15:0),y+10+row,w-(from?92:16),pair?c:Learn.text,1,'left');
      from0=at+15+measure(a.name,1,.5)+11;
    });
    if(from){
      label(String(from),x+21,bottom-7,Learn.text,1,'right',.5);
      label(String(Math.ceil(top(series[0]))),x+21,bottom-rise-1,Learn.text,1,'right',.5);
      Learn.title(scale,head>18?x+9:x+w-9,y+(head>18?21:10),74,gold,1,head>18?'left':'right');
    }
    if(!flat)for(let j=0;j<4;j++){
      const v=bottom-rise*j/3;
      if(!j)rect(x+gutter+(gutter?2:7),v,w-gutter-(gutter?9:14),1,'#766484');
      else for(let a=x+gutter+8;a<x+w-8;a+=6)rect(a,v,3,1,'#373350');
    }
    const spots=labels.map((name,i)=>{
      const id='lab-pick-'+i,on=answering&&hover===id,right=s.checked&&q.point&&name===q.answer,wrong=s.checked&&q.point&&!right&&name===s.picked;
      const mark=right?Learn.jade:wrong?Learn.coral:on?gold:'';
      if(on||right)box(centre(i)-step/2+3,y+head-2,step-6,bottom-y-head+(pair?38:17),3,mark+'20');
      if(answering)target(id,name+' · '+series.map(a=>figure(a.values[i],a)).join(' · '),x+gutter+step*i,y+9,step,h-9-credit);
      return {name,mark,right,on};
    });
    for(const [k,a] of series.entries()){
      const c=k?lilac:Learn.sky,at=a.values.map((v,i)=>bottom-height(v,a));
      if(a.line&&!flat)at.slice(1).forEach((b,i)=>line(centre(i),at[i],centre(i+1),b,c,2));
      at.forEach((b,i)=>{
        if(flat)return;
        const {mark}=spots[i],tone=mark||c,m=round(centre(i));
        if(a.line){
          oval(m,b,5,5,'#141830');oval(m,b,4,4,k?c:tone);rect(m-1,b-1,3,3,paper);
          return;
        }
        const r=round(Math.min(step*.25,23));
        box(m-r,b,2*r,Math.max(1,bottom-b),2,tone);
        if(bottom-b>4){
          rect(m-r+2,b+3,r*2-4,bottom-b-3,'#19154b44');
          rect(m+r-4,b+2,3,bottom-b-2,'#19154b44');rect(m-r+3,b,2*r-6,1,paper);
        }
      });
      // One series carries its figures on the marks, two of them share rows under the axis.
      const size=big?1.5:1,figures=a.values.map(v=>figure(v,a)),above=i=>at[i]-(a.line?12:9)-(big?3:0);
      if(!pair)figures.forEach((text,i)=>{
        const u=Math.max(25,measure(text,size,.5)+5);
        box(centre(i)-u/2,above(i)-(big?7:5),u,big?15:11,2,'#141830');
      });
      figures.forEach((text,i)=>{
        if(pair)Learn.title(text,centre(i),bottom+20+k*11,step-3,c,1);
        else Learn.title(text,centre(i),above(i),step-2,spots[i].mark||paper,size);
      });
    }
    // Narrow columns keep the quarter and leave out its year.
    const brief=labels.some(name=>measure(name,1,.5)>step-3);
    spots.forEach(({name,mark,right,on},i)=>{
      const m=centre(i),u=Math.max(31,measure(name,1,.5)+9);
      if(answering||right)box(m-u/2,bottom+3,u,pair?12:13,3,on||right?mark:Learn.slate);
      Learn.title(brief?name.split(' ')[0]:name,m,bottom+9,step-3,on||right?ink:mark||Learn.text,1);
    });
    if(credit)Learn.title(origin,x+w/2,y+h-7,w-12,'#8f88ad',1);
  }
  function response(x,y,w,h){
    const s=session,q=s.task,c=x+w/2,bh=h>281?34:26,foot=y+h-bh-9;
    const tint=s.good?Learn.jade:Learn.coral,long=wordy(q);
    const top=y+38;
    Learn.title(verdict(),c,top+9,w-24,tint,h>267?2:1.5);
    const area=foot-top-28,middle=top+21,tableH=q.table?26+15*q.table.rows.length:0;
    // The smallest screen has no room for both the chart and a long answer.
    const table=q.table&&tableH<area*.5,chart=q.series&&(!long||area>=130);
    const split=chart?Math.min(150,Math.max(68,round(area*(q.series.length>1?.6:.53)))):table?tableH:round(area*(long?.32:.39));
    if(chart)plot(x+11,middle,w-22,split,false);
    else if(table){Learn.note(x+11,middle,w-22,split,rooms[room].color);Learn.sheet(q.table,x+23,x+w-23,middle+7,15);}
    else{
      box(x+11,middle,w-22,split,4,Learn.edge);
      centerText(q.text,c,middle,w-36,split-4,Learn.text,1.25);
    }
    const own=s.good||long?'':'Твой ответ — '+(s.way==='choice'||s.way==='point'?s.picked:s.say(s.picked))+'\n'+(Practice.metricNotes[s.picked]?Practice.metricNotes[s.picked]+' ':'');
    const start=middle+split+5,height=foot-start-6;
    Learn.note(x+11,start,w-22,height,tint);
    // A long right answer heads the explanation.
    const rows=long?wrap(q.answer,w-62,height>84?1.5:1,.5):[],size=height>84?1.5:1,used=rows.length*(size*7+3)+(rows.length?3:0);
    rows.forEach((r,i)=>label(r,c,start+6+i*(size*7+3),'#1f6156',size,'center',.5));
    centerText(own+q.why,c,start+2+used,w-42,height-8-used,ink,1.5,.25);
    if(s.good)StudyFX.sweep(x+11,start,w-22,height);
    Learn.button('lab-next',s.index===4?'Итоги':'Дальше',x+11,foot,w-22,bh,true,undefined,1);
  }
  function question(x,y,w,h){
    const s=session,q=s.task,color=rooms[room].color,c=x+w/2;
    const top=y+38,bottom=y+h-10,start=x+11,width=w-22;
    const {note,button,title}=Learn;
    if(hint){
      const bh=h>281?34:26;
      Learn.cup(c-86,top+21,reduced.matches?0:clock);
      title('Подсказка Ли',c+10,top+20,w-72,gold,2);
      note(start,top+43,width,bottom-top-bh-86,color);
      centerText(q.hint,c,top+46,width-22,bottom-top-bh-94,ink);
      centerText('С подсказкой можно получить 60 очков из 100.',c,bottom-bh-41,w-32,36,Learn.text,1);
      button('lab-close','К задаче',start,bottom-bh,width,bh,true);
      return;
    }
    if(s.checked){response(x,y,w,h);return;}
    function ask(a,b,u,v){
      note(a,b,u,v,color);
      centerText(q.text,a+u/2,b+2,u-18,v-7,ink,1.5,.25);
    }
    const options=(a,b,u,dy)=>q.items.forEach((v,i)=>
      Learn.choice('lab-pick-'+i,i,v,a,round(b+i*dy),u,Math.floor(dy)-4,color));
    if(s.way==='number'){
      const area=Math.min(196,round(h*.555));
      ask(start,top,width,bottom-area-top-6);
      numberPad(start,bottom-area,width,area);
    }else if(s.way==='formula')formulaPad(start,top,width,bottom-top,ask);
    else if(!q.series){
      const plain=!s.step,dy=plain?Math.min(54,round(h*.15)):Math.min(48,Math.max(26,(bottom-top)*.15)),a=bottom-3*dy+(plain?0:4);
      if(plain){
        ask(start,top,width,a-top-25);
        title('Выбери показатель',c,a-12,w-32,color,1);
        q.items.forEach((v,i)=>option('lab-pick-'+i,v,start,a+i*dy,width,dy-4,color,i));
        return;
      }
      const page=a-top-6;
      if(!q.table)ask(start,top,width,page);
      else{
        const rows=q.table.rows.length,row=Math.max(12,Math.min(22,Math.floor((page-50)/rows))),used=17+row*rows;
        note(start,top,width,page,color);
        centerText(q.text,c,top+2,width-18,page-used-8,ink,1.5,.25);
        Learn.sheet(q.table,start+12,start+width-12,top+page-used-2,row);
      }
      options(start,a,width,dy);
    }else if(q.point||h>=290||w<300){
      const small=q.items&&!s.step&&s.index===3,rows=q.point?0:small?1:3;
      const dy=rows===3?Math.min(42,round(.112*h)):35;
      const base=bottom-dy*rows;
      const gap=Math.min(round(h*.276),base-top-72,q.point?999:round((base-top)*.42));
      ask(start,top,width,gap-5);
      plot(start,top+gap,width,base-top-gap-4,q.point);
      if(small)q.items.forEach((v,i)=>{
        const u=(width+5)/3;
        option('lab-pick-'+i,v,start+i*u,base,u-5,dy-3,color,i);
      });
      else if(rows)options(start,base,width,dy+(4/3));
    }else{
      // A low wide panel keeps the chart tall and the answers beside it.
      const gap=Math.min(round(h*.24),52),area=bottom-top-gap;
      const side=round(width*(q.items.every(s=>s.length<23)?.36:.42));
      ask(start,top,width,gap-5);
      plot(start,top+gap,width-side-6,area,false);
      options(start+width-side,top+gap,side,(area+4)/3);
    }
  }
  function draw(){
    const {x,y,w,h,cx,cy,scale}=layout(),s=session,c=rooms[room].color;
    StudyFX.draw(cx,cy,scale);
    if(s)Learn.button('lab-steps','Ступени',6,6,61);else Learn.button('lab-map','Карта',6,6,61);
    soundControl(W-33,6,audio.muted);
    const title=s?names()[s.step]:rooms[room].title;
    const size=measure(title,1.5,.5)<W-158?1.5:1;
    const tw=measure(title,size,.5)+27;
    Learn.frame(round((W-tw)/2),6,tw,27,c);
    Learn.title(title,W/2,18,tw-14,c,size);
    Learn.frame(x,y,w,h,c);
    if(!s)menu(x,y,w,h);
    else if(s.finished)results(x,y,w,h);
    else{header(x,y,w);question(x,y,w,h);}
  }
  return {closeList(){opened=false;},draw,backdrop,art,enter,card,list,shortcut,chooseItem,keypress,description,
    get directory(){return opened;},get kind(){return room;},get session(){return session;}};
})();
