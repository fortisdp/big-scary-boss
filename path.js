'use strict';

// The way through one lesson: its words, a case with Li and the player's own task.
// The page opens from the list of lessons and again after every finished part.
const Path=(()=>{
  let n=0,news='';
  const unit=()=>Skills.list[n],job=()=>companies[unit().level];
  const locked=()=>Progress.status(save,job().id)==='locked';
  // On the first day the exercise with Li stands for the own task.
  const firstDay=k=>!k&&DayStory.ready(save,companies[0]);
  // What to do next in a lesson: 'words', 'case', 'task', 'day' or nothing.
  function next(k){
    const {words,own}=save.skills[k];
    if(!words)return 'words';
    if(firstDay(k))return 'day';
    return own?'':LiCourse.seen(k)?'task':'case';
  }
  function open(k,fresh=''){
    n=k;news=fresh;studyJob=job();audio.stopVoice();cardTime=clock;changeMode('path');
    if(fresh){StudyFX.earn(fresh!=='case');audio.mentor(4,true);}
    else audio.tone(490,620,.12,.09,0,'triangle');
  }
  function go(k,part=next(k)){
    const {level,lesson:number}=Skills.list[k];
    studyJob=companies[level];n=k;
    if(part==='words'){
      const mark=LessonMark.get(studyJob);
      if(mark?.number===number)startLesson(number,mark.index,mark.card);else startLesson(number);
    }else if(part==='case')LiCourse.open(k);
    else if(part==='task')Homework.open(k);
    else if(part==='day')DayComic.exercise();
  }
  // After a finished lesson: the next one of its chapter or the interview. A lesson left
  // from a company that is already passed leads back to the way ahead.
  function follow(){
    const passed=Progress.status(save,job().id)==='passed',k=passed?Skills.lesson(save):Skills.lesson(save,unit().level);
    const goal=passed?companies[Progress.ids.indexOf(save.current)]:job();
    return k>=0?{k}:Progress.status(save,goal.id)==='interview'?{goal}:{};
  }
  const ahead=()=>{
    const part=next(n);
    if(part)return {words:save.skills[n].words?'':'Учить слова',case:'Разбор с Ли',task:'Своя задача',day:'Задача Ли'}[part];
    const {k,goal}=follow();
    if(goal)return 'На собеседование';
    if(k===undefined)return 'К урокам';
    const {level,lesson,title}=Skills.list[k];
    return level===unit().level?'Урок '+(lesson+1)+' · '+title:companies[level].topic+' · урок '+(lesson+1);
  };
  function forward(){
    const part=next(n);
    if(part){go(n,part);return;}
    const {k,goal}=follow();
    if(goal)enterCompany(goal);
    else if(k===undefined)openSchool(job());
    else open(k);
  }
  function chooseItem(id){
    if(id==='pathBack')openSchool(job());
    else if(id==='pathNext')forward();
    else if(id.startsWith('path-')){
      const part=id.slice(5);
      if(part==='task'&&(locked()||!save.skills[n].words)){audio.tone(240,190,.1,.1);return;}
      go(n,part==='task'&&firstDay(n)?'day':part);
    }
  }
  function keypress(key){
    if(key==='Escape'||key==='ArrowLeft'||key==='Backspace')choose('pathBack');
    else if(['Enter',' ','ArrowRight'].includes(key))choose('pathNext');
    else if(/^[1-3]$/.test(key))choose('path-'+['words','case','task'][Number(key)-1]);
    else return false;
    return true;
  }
  // The sentence on the paper: a promise, a small success or the result.
  function message(){
    const {can}=unit(),mark=Skills.mark(save,n);
    if(news==='words')return ['Слова выучены!',firstDay(n)?'Теперь короткая задача от Ли, и пора к боссу.':'Теперь посмотрим, как они работают в живом деле.'];
    if(news==='case')return ['Разбор пройден!',save.skills[n].words?'Осталась своя задача. Начнём её вместе.':'Теперь выучи слова этого урока.'];
    if(news==='task')return ['Урок пройден!','Теперь ты умеешь '+can+'.'];
    if(locked())return ['Можно заглянуть вперёд','Читать можно всё. Задача откроется, когда тебя возьмут в «'+companies[unit().level-1].company+'».'];
    return [mark>1?'Ты умеешь':'После урока ты сможешь',can+'.'];
  }
  function description(){
    const [head,text]=message();
    return 'Урок '+(unit().lesson+1)+'. '+unit().title+'. '+head+' '+text+' Дальше: '+ahead()+'.';
  }
  const pose=()=>({bright:!!news,arrival:reduced.matches?2000:clock-cardTime,success:news&&!reduced.matches?clock-cardTime:-1});
  function draw(){
    const {top:y,side,height:h,width:w}=studyLayout(),x=side?W-w-7:round((W-w)/2),a=x+10,u=w-20,cx=x+w/2;
    const {frame,note,title,button,tick,arrow,jade,text,edge,berry}=Learn,tone=LiCourse.colors[unit().level],tall=h>=280;
    const row=save.skills[n],closed=locked(),part=next(n),mark=Skills.mark(save,n);
    button('pathBack','Уроки',7,7,58);soundControl(W-34,6,audio.muted);
    LiCourse.heading('Урок '+(unit().lesson+1)+' · '+unit().title);
    frame(x,y,w,h,tone);
    LiCourse.emblem(unit().level,a+12,y+20,1.5);
    title(job().topic,a+30,y+14,u-116,paper,1.5,'left');
    title(job().company,a+30,y+28,u-116,text,1,'left');
    // The mark this skill has earned so far.
    const name=closed?'Обзор':Skills.marks[mark],pw=round(measure(name,1,.5))+14;
    Learn.pill(name,a+u-pw,y+12,mark>1?jade:mark?gold:text);
    const bh=tall?34:27,foot=y+h-bh-9,page=tall?82:55,start=y+38,[head,body]=message();
    note(a,start,u,page,news?jade:tone);
    if(news){Learn.star(a+20,start+round(page/2)-4);Learn.star(a+u-24,start+round(page/2)-4);}
    title(head,cx,start+(tall?17:12),u-76,news?'#1f6156':berry,1.5);
    centerText(body,cx,start+(tall?27:19),u-(news?82:26),page-(tall?35:24),ink,1.5,.25);
    if(news)StudyFX.sweep(a,start,u,page);
    const from=start+page+5,dy=(foot-5-from)/3,lesson=job().lessons[unit().lesson];
    [['words','Слова',lesson.join(' · '),row.words],
     ['case','Разбор с Ли',TeaCases[unit().level].units[unit().lesson].title,LiCourse.seen(n)],
     ['task',firstDay(n)?'Задача Ли':'Своя задача',closed||!row.words?'Сначала слова':firstDay(n)?'Два вопроса про рекламу чайной':'С калькулятором: вместе с Ли и сам',row.own]
    ].forEach(([id,name,about,done],i)=>{
      const v=round(from+i*dy),d=round(from+(i+1)*dy)-v-3,cy=v+round(d/2)-1,on=part===id||part==='day'&&id==='task',shut=id==='task'&&(closed||!row.words);
      const c=done?jade:on?gold:shut?'#8b80a8':tone,r=Math.min(11,round(d*.3));
      Learn.row('path-'+id,a,v,u,d,c,done);
      if(on){const k=reduced.matches?.5:.5-.5*Math.cos(clock/420);ctx.save();ctx.globalAlpha=.25+.55*k;rect(a+4,v,u-8,1,gold);rect(a+4,v+d-3,u-8,1,gold);ctx.restore();}
      box(a+17-r,cy-r,2*r,2*r,4,c);
      if(done)tick(a+17,cy,ink);else label(String(i+1),a+17,cy-5,edge,1.5,'center',.5);
      title(name,a+36,cy-(d>=26?6:0),u-60,shut?text:paper,1.5,'left');
      if(d>=26)title(about,a+36,cy+8,u-62,text,1,'left');
      arrow(a+u-13,cy,shut?'#6d6288':hover==='path-'+id?gold:c);
      target('path-'+id,name+'. '+about+(done?'. Пройдено':''),a,v,u,d);
    });
    button('pathNext',ahead(),a,foot,u,bh,true,undefined,1);
  }
  return {open,go,next,chooseItem,keypress,draw,pose,description,get skill(){return n;}};
})();
