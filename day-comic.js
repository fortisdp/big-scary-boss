'use strict';

const DayComic=(()=>{
  let day,replay,entered,auto,moved=true,feedback='',unveil=-Infinity;
  const quiz=()=>day.step==='quiz';
  const shot=()=>DayStory.shots[day.index];
  const task=()=>DayStory.quiz[day.index];
  const answer=()=>feedback==='right'?task().success:feedback==='wrong'?task().hint:task().question;
  const tea=()=>quiz()||day.index>=16&&day.index<=22;
  const elapsed=()=>clock-entered;
  const returning=()=>day.step==='return';
  const last=()=>day.index===(returning()?24:21);
  const position=()=>day.index-(returning()?22:0);
  const count=()=>returning()?3:22;
  const stepLabel=()=>String(position()+1).padStart(2,'0')+' / '+count();
  function description(){
    if(quiz())return 'Мастер Ли. '+answer();
    return DayStory.acts[shot().act]+'. Кадр '+stepLabel()+'. '+shot().speaker+' '+shot().text;
  }
  function enter(step,index){
    moved=!day||quiz()||step==='quiz'||DayFilm.place(day.index+1)!==DayFilm.place(index+1);
    day={step,index};entered=clock;feedback='';
    DayAudio.stop(quiz()?0:index+1);
    if(!replay)Progress.recordDay(save,day);
    changeMode('prologue');
    if(quiz())audio.mentor(3,true);
  }
  function start(repeat){
    replay=repeat;auto=!reduced.matches;
    const saved=!repeat&&save.firstDay;
    if(saved?.step==='study'){
      if(save.lessons.ads[0]){exercise();return;}
      studyJob=companies[0];LessonMark.resume(studyJob);return;
    }
    if(DayStory.pending(saved))enter(saved.step,saved.index);
    else enter('film',0);
  }
  function exercise(){
    if(!save.lessons.ads[0])return;
    auto=!reduced.matches;replay=false;
    enter('quiz',save.firstDay?.step==='quiz'?save.firstDay.index:0);
  }
  function finish(){
    DayAudio.stop();
    if(replay){TitleScreen.enter();return;}
    if(returning()){
      Progress.recordDay(save,{step:'invited'});
      startLevel(companies[0],false,true);
    }else{
      Progress.recordDay(save,{step:'study'});
      studyJob=companies[0];
      if(last()&&!reduced.matches)unveil=clock;
      startLesson(0);
    }
  }
  function reveal(){
    const age=clock-unveil;
    if(age>=550||reduced.matches)return;
    ctx.save();ctx.globalAlpha=1-between(age,20,550);rect(0,0,W,H,paper);ctx.restore();
  }
  function next(){
    if(last())finish();
    else enter(day.step,day.index+1);
  }
  function chooseItem(id){
    if(quiz()){
      if(id==='day-retry'&&feedback==='wrong'){
        feedback='';dirty=true;announce();return;
      }
      if(id==='day-next'&&feedback==='right'){
        if(day.index+1<DayStory.quiz.length)enter('quiz',day.index+1);
        else enter('return',22);
        return;
      }
      if(!feedback&&/^day-choice-[0-2]$/.test(id)){
        feedback=Number(id.at(-1))===task().answer?'right':'wrong';
        audio.stopVoice();
        if(feedback==='right'){audio.reward();audio.mentor(3,true);}
        else audio.mentor(2);
        dirty=true;announce();
      }
      return;
    }
    if(id==='day-skip')finish();
    else if(id==='day-next'||id==='day-picture')next();
    else if(id==='day-prev'&&position()>0)enter(day.step,day.index-1);
    else if(id==='day-auto'){
      auto=!auto;dirty=true;
      if(auto&&elapsed()>=shot().duration)next();
      else live.textContent=auto?'Автопоказ включён':'Листай вручную';
    }
  }
  function keypress(key){
    const forward=['ArrowRight','Enter',' '].includes(key);
    if(quiz()){
      if(feedback&&forward)choose(feedback==='right'?'day-next':'day-retry');
      else if(!feedback&&/^[1-3]$/.test(key))choose('day-choice-'+(Number(key)-1));
      else if(!feedback&&key.startsWith('Arrow')){
        const i=hover.startsWith('day-choice-')?Number(hover.at(-1)):-1;
        const left=key==='ArrowLeft'||key==='ArrowUp';
        controls.get('day-choice-'+(i<0?left?2:0:(i+(left?2:1))%3))?.focus();
      }else return false;
      return true;
    }
    if(key==='Escape')choose('day-skip');
    else if(forward)choose('day-next');
    else if(key==='ArrowLeft'||key==='Backspace')choose('day-prev');
    else if(key.toLowerCase()==='p'||key.toLowerCase()==='з')choose('day-auto');
    else return false;
    return true;
  }
  function update(){
    if(quiz())return;
    const age=elapsed();
    DayAudio.update(day.index+1,Math.min(age,shot().duration));
    if(auto&&age>=shot().duration)next();
  }
  function layout(){
    const tall=H>W*1.24;
    const w=Math.min(W-16,468),x=round((W-w)/2);
    const rows=quiz()?0:wrap(shot().text,w-(tall?26:73),1.5,.5).length;
    const h=quiz()?Math.min(168,round(H*.49)):
      tall?Math.max(117,65+15*rows):Math.max(H>=318?81:65,30+15*rows);
    const imageH=Math.min(H-h-(tall?66:0),round(W*1.1));
    const y=tall?round(H*.51+(imageH-h)*.5):H-h-6;
    const top=tall?Math.max(42,y-imageH-7):0;
    return {tall,w,x,h,y,top};
  }
  function backdrop(){
    const c=tea()?'#4e3143':'#28244b';
    const g=ctx.createLinearGradient(0,0,0,H);
    g.addColorStop(0,'#14132c');g.addColorStop(.5,c);g.addColorStop(1,'#14132c');rect(0,0,W,H,g);
    const rand=rng(77);
    for(let i=0;i<84;i++)rect(rand()*W,rand()*H,1,1,'#ffe7c453');
  }
  const stills={2:1900,3:935,5:1300,6:2100,10:1690,12:1500,13:1500,16:2700,17:2400,18:5400,20:3000,21:2000,22:2000,23:2600};
  function art(){
    const {top,y,tall}=layout();
    const still=reduced.matches,exercise=quiz();
    const age=exercise?clock:still?stills[day.index]??shot().action*.71:Math.min(elapsed(),shot().duration);
    const index=exercise?19:day.index;
    const t=exercise?(still?1110:1100+age%2000):!auto&&index===21?Math.min(age,DayStory.shots[21].duration-1150):age;
    const source=DayFilm.render(index,t);
    const space=y-top+(tall?-6:3);
    const scale=exercise?Math.min(space/183,W/250):Math.min(Math.max(W/480,space/270),space/228,W/246);
    const w=round(480*scale),h=round(270*scale),left=round((W-w)/2);
    const sy=round(top+Math.min(0,(space-h)/2+(exercise?17:13)*scale));
    ctx.imageSmoothingEnabled=false;
    ctx.save();ctx.beginPath();ctx.rect(0,top,W,space);ctx.clip();
    if(left>0){
      // Extend the edge colours into dim wings on ultrawide screens.
      ctx.drawImage(source,0,0,16,270,0,sy,left,h);
      ctx.drawImage(source,464,0,16,270,W-left-1,sy,left+1,h);
      rect(0,top,W,space,'#131129aa');
    }
    ctx.drawImage(source,left,sy,w,h);
    if(!still&&!exercise&&moved&&age<145){
      ctx.globalAlpha=1-between(age,0,145);rect(0,top,W,space,ink);
    }
    ctx.restore();
    if(exercise)TeaCat.draw({x:Math.max(39,round(W/2-135*scale)),y:y-14,size:.94});
    if(tall){
      rect(0,top-2,W,2,'#867797');rect(0,top+space,W,2,'#867797');
    }
  }
  function exerciseUI(){
    const {x,y,w,h}=layout(),cx=W/2;
    Learn.frame(x,y,w,h,Learn.jade);
    const good=feedback==='right',btnH=h>142?35:29,foot=y+h-btnH-9;
    const title=good?'Верно!':feedback?'Подсказка':'Задача Ли  '+(day.index+1)+' / '+DayStory.quiz.length;
    Learn.pill(title,x+12,y+9,good?Learn.jade:gold);
    centerText(answer(),cx,y+29,w-30,foot-y-34,paper,1.5);
    if(feedback)Learn.button(good?'day-next':'day-retry',good?day.index?'К боссу':'Дальше':'Попробовать ещё',x+11,foot,w-22,btnH,true);
    else{
      const width=(w-34)/3;
      task().choices.forEach((v,i)=>Learn.button('day-choice-'+i,v,x+11+i*(width+6),foot,width,btnH));
    }
    soundControl(W-33,7,audio.muted);
  }
  function ui(){
    if(quiz()){exerciseUI();return;}
    const {x,y,w,h,tall,top}=layout(),{act,speaker,text,duration}=shot();
    const color=[gold,'#ffa080',Learn.sky,Learn.jade,gold][act],header=tall?top-37:7;
    const name=DayStory.acts[act],nw=measure(name,1,.5);
    const full=nw+73<W-167;
    box(7,header,full?nw+69:55,23,4,'#15142deb');
    label(stepLabel(),14,header+8,color,1,'left',.5);
    if(full)label(name,67,header+8,paper,1,'left',.5);
    const skip=replay?'В меню':returning()?'К боссу':'Пропустить';
    Learn.button('day-skip',skip,W-153,header,83,25,false,replay?'Завершить просмотр':returning()?'Начать собеседование':'Пропустить и начать урок');
    panel(W-64,header,25,25);
    const c=hover==='day-auto'?gold:paper;
    if(auto){rect(W-57,header+7,3,11,c);rect(W-50,header+7,3,11,c);}
    else poly(c,W-55,header+6,W-55,header+19,W-45,header+12);
    target('day-auto',auto?'Остановить автопоказ':'Включить автопоказ',W-64,header,25,25);
    soundControl(W-33,header,audio.muted);
    target('day-picture','Следующий кадр',0,header+28,W,y-header-28);
    const prev=position()>0;
    const next=last()?replay?'В меню':returning()?'Начать':'К уроку':'Далее';
    const base=y+h-38;
    if(text){
      Learn.frame(x,y,w,h,color);
      const left=tall?x+13:x+34,right=tall?x+w-13:x+w-39;
      const tw=right-left;
      if(speaker)label(speaker,left,y+9,color,1,'left',.5);
      const start=y+(speaker?21:7),bottom=tall?base-5:y+h-9;
      centerText(text,(left+right)/2,start,tw,bottom-start,paper,tall||!speaker?2:1.5);
    }
    if(tall){
      if(prev)Learn.button('day-prev','Назад',x+9,base,86,28,false,'Предыдущий кадр',-1);
      Learn.button('day-next',next,x+w-113,base,104,28,true,next,1);
    }else{
      const by=y+round(h/2)-16;
      if(prev)Learn.button('day-prev','',x+5,by,23,30,false,'Предыдущий кадр',-1);
      Learn.button('day-next','',x+w-33,by,28,30,true,next,1);
    }
    const unit=(w-20)/count();
    for(let i=0;i<count();i++){
      const u=x+10+unit*i;
      rect(u,y+h-7,unit-2,2,i<position()?color:'#70607f');
      if(i===position())rect(u,y+h-7,(unit-2)*(auto&&!reduced.matches?Math.min(1,elapsed()/duration):1),2,paper);
    }
  }
  return {start,exercise,quiz,tea,description,backdrop,art,ui,update,reveal,chooseItem,keypress,medal:DayFilm.medal};
})();
