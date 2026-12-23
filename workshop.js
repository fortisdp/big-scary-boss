'use strict';

// Three practice buildings. Each is a ladder of three steps with five tasks on a step.
const Workshop=(()=>{
  const {rooms,slot,stepOpen,reached,enough}=Practice;
  const drafts=[];
  let room=0,session=null,opened=false,hint=false,invalid=false,changed=0,unlocked=false;
  const board=Board({id:'lab-',get sheet(){return session;},get color(){return rooms[room].color;},
    get invalid(){return invalid;},get plain(){return !session.step;}});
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
    }else if(board.press(id.slice(4)))invalid=false;
    else if(id==='lab-check')mark();
    else if(id.startsWith('lab-pick-'))mark(board.picked(id.slice(4)));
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
    else{const own=board.keyboard(key);id=own&&'lab-'+own;}
    if(!id)return false;
    choose(id);return true;
  }
  function description(){
    const s=session;
    if(!s)return rooms[room].title+'. Выбери ступень. '+rooms[room].steps.map(([name,about],n)=>(n+1)+'. '+name+'. '+(stepOpen(save,room,n)?about:condition(n))).join('. ');
    const q=s.task;
    if(s.finished)return 'Верно '+s.right+' из 5. Очков '+s.score+'. '+resultText();
    if(hint)return 'Подсказка. '+q.hint;
    if(s.checked)return [verdict(),board.wordy(q)&&!s.good?q.answer:'',q.why].filter(Boolean).join('. ');
    return [rooms[room].title,'Задача '+(s.index+1)+' из 5',q.text,board.facts(q),board.entry()].filter(Boolean).join('. ');
  }
  function verdict(){
    const s=session,plus='Верно! +'+(s.help?60:100);
    if(board.wordy(s.task))return s.good?plus:'Есть ответ точнее';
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
  function response(x,top,width,bottom){
    const s=session,q=s.task,note=Practice.metricNotes[s.picked];
    const own=s.good||board.wordy(q)?'':'Твой ответ: '+(s.way==='choice'||s.way==='point'?s.picked:s.say(s.picked))+'\n'+(note?note+' ':'');
    board.outcome(x,top,width,bottom,{heading:verdict(),text:own+q.why,button:['lab-next',s.index===4?'Итоги':'Дальше']});
  }
  function question(x,y,w,h){
    const s=session,c=x+w/2,top=y+38,bottom=y+h-10,start=x+11,width=w-22;
    if(hint){
      const bh=h>281?34:26;
      Learn.cup(c-86,top+21,reduced.matches?0:clock);
      Learn.title('Подсказка Ли',c+10,top+20,w-72,gold,2);
      Learn.note(start,top+43,width,bottom-top-bh-86,rooms[room].color);
      centerText(s.task.hint,c,top+46,width-22,bottom-top-bh-94,ink);
      centerText('С подсказкой можно получить 60 очков из 100.',c,bottom-bh-41,w-32,36,Learn.text,1);
      Learn.button('lab-close','К задаче',start,bottom-bh,width,bh,true);
    }else if(s.checked)response(start,top,width,bottom);
    else board.draw(start,top,width,bottom);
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
