'use strict';

const DayComic=(()=>{
  let day,replay,entered,auto,moved=true,feedback='',unveil=-Infinity,leaving=null;
  const caption=document.createElement('canvas');
  const quiz=()=>day.step==='quiz';
  const shot=()=>DayStory.shots[day.index];
  const task=()=>DayStory.quiz[day.index];
  const answer=()=>feedback==='right'?task().success:feedback==='wrong'?task().hint:task().question;
  const tea=()=>quiz()||day.index>=16;
  const elapsed=()=>clock-entered;
  const count=()=>DayStory.shots.length;
  const last=()=>day.index===count()-1;
  const stepLabel=()=>String(day.index+1).padStart(2,'0')+' / '+count();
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
    Progress.recordDay(save,{step:'study'});
    studyJob=companies[0];
    if(last()&&!reduced.matches){
      // Keep the caption as it was, so it can leave while the lesson arrives.
      const shown=document.querySelector('#ui');
      caption.width=shown.width;caption.height=shown.height;caption.getContext('2d').drawImage(shown,0,0);
      const {scale,left,sy,top,space}=framing();
      leaving={scale,left,sy,top,space,W,H};unveil=clock;
    }
    startLesson(0);
  }
  // The office is waiting: the exercise ends with the real interview.
  function invite(){
    DayAudio.stop();
    if(replay){TitleScreen.enter();return;}
    // The two questions about the ads stand for the own task of the first lesson.
    if(Progress.recordOwn(save,0))Review.start(save,0,Review.today());
    Progress.recordDay(save,{step:'invited'});
    startLevel(companies[0],false,true);
  }
  // From film to lesson without a cut. The camera settles on the place where Li
  // stands in the lesson, the caption fades and the lesson panel slides in.
  function reveal(draw){
    const age=clock-unveil,from=leaving;
    if(age>=1250||reduced.matches||!from||from.W!==W||from.H!==H||mode!=='lesson'){leaving=null;draw();return;}
    const move=between(age,0,760),fade=1-between(age,560,1060),target=studyLayout();
    const mix=(a,b)=>a+(b-a)*move,scale=mix(from.scale,target.scale);
    const left=mix(from.left,W/2-240*target.scale),sy=mix(from.sy,target.cy-111*target.scale);
    if(fade>0){
      ctx.save();ctx.globalAlpha=fade;
      const top=mix(from.top,0),bottom=mix(from.top+from.space,H);
      ctx.save();ctx.globalAlpha=fade*(1-move);backdrop();ctx.restore();
      ctx.beginPath();ctx.rect(0,top,W,bottom-top);ctx.clip();
      project(DayFilm.render(21,DayStory.shots[21].duration+age),left,sy,scale);
      ctx.restore();
    }
    const gone=1-between(age,0,330);
    if(gone>0){ctx.save();ctx.globalAlpha=gone;ctx.drawImage(caption,0,0,W,H);ctx.restore();}
    const come=between(age,620,1200);
    ctx.save();ctx.globalAlpha=come;ctx.translate(0,round((1-come)*46));draw();ctx.restore();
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
        else invite();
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
    else if(id==='day-prev'&&day.index>0)enter(day.step,day.index-1);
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
  const stills={2:1900,3:935,5:1300,6:2100,7:1300,8:1500,10:2300,11:3000,12:1500,16:2700,17:2400,18:5400,20:3000,21:1200};
  // Position of the 480 × 270 picture inside the window.
  function framing(){
    const {top,y,tall}=layout(),exercise=quiz(),space=y-top+(tall?-6:3);
    const scale=exercise?Math.min(space/183,W/250):Math.min(Math.max(W/480,space/270),space/228,W/246);
    const left=round((W-round(480*scale))/2),sy=round(top+Math.min(0,(space-270*scale)/2+(exercise?17:13)*scale));
    return {scale,left,sy,top,space,y,tall};
  }
  // On wide windows the scenery continues past the 16:9 picture and darkens
  // gradually. Beyond the painted margin it repeats as a reflection.
  function project(source,left,sy,scale){
    const w=source.width*scale,h=270*scale,x=round(left-DayFilm.margin*scale),right=round(x+w);
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(source,x,round(sy),right-x,round(h));
    if(left<=0)return;
    const strip=Math.min(240,Math.ceil(x/scale)),span=round(strip*scale);
    for(const side of [-1,1]){
      if(x>0){
        ctx.save();ctx.translate(side<0?x:right,round(sy));ctx.scale(-1,1);
        ctx.drawImage(source,side<0?0:source.width-strip,0,strip,270,side<0?0:-span,0,span,round(h));
        ctx.restore();
      }
      const far=side<0?0:W,near=side<0?left:W-left,g=ctx.createLinearGradient(near,0,far,0);
      g.addColorStop(0,'#13112900');g.addColorStop(1,left>90?'#131129e8':'#13112980');
      ctx.fillStyle=g;ctx.fillRect(Math.min(near,far),round(sy),Math.abs(far-near),round(h));
    }
  }
  function art(){
    const {scale,left,sy,top,space,y,tall}=framing();
    const still=reduced.matches,exercise=quiz();
    const age=exercise?clock:still?stills[day.index]??shot().action*.71:Math.min(elapsed(),shot().duration);
    const index=exercise?19:day.index;
    const source=DayFilm.render(index,exercise?(still?1110:1100+age%2000):age);
    ctx.save();ctx.beginPath();ctx.rect(0,top,W,space);ctx.clip();
    project(source,left,sy,scale);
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
    const color=[gold,'#ffa080',Learn.sky,Learn.jade][act],header=tall?top-37:7;
    const name=DayStory.acts[act],nw=measure(name,1,.5);
    const full=nw+73<W-167;
    box(7,header,full?nw+69:55,23,4,'#15142deb');
    label(stepLabel(),14,header+8,color,1,'left',.5);
    if(full)label(name,67,header+8,paper,1,'left',.5);
    const skip=replay?'В меню':'Пропустить';
    Learn.button('day-skip',skip,W-153,header,83,25,false,replay?'Завершить просмотр':'Пропустить и начать урок');
    panel(W-64,header,25,25);
    const c=hover==='day-auto'?gold:paper;
    if(auto){rect(W-57,header+7,3,11,c);rect(W-50,header+7,3,11,c);}
    else poly(c,W-55,header+6,W-55,header+19,W-45,header+12);
    target('day-auto',auto?'Остановить автопоказ':'Включить автопоказ',W-64,header,25,25);
    soundControl(W-33,header,audio.muted);
    target('day-picture','Следующий кадр',0,header+28,W,y-header-28);
    const prev=day.index>0;
    const next=last()?replay?'В меню':'К уроку':'Дальше';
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
      rect(u,y+h-7,unit-2,2,i<day.index?color:'#70607f');
      if(i===day.index)rect(u,y+h-7,(unit-2)*(auto&&!reduced.matches?Math.min(1,elapsed()/duration):1),2,paper);
    }
  }
  return {start,exercise,quiz,tea,description,backdrop,art,ui,update,reveal,chooseItem,keypress,medal:DayFilm.medal};
})();
