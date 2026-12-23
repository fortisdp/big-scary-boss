'use strict';

const stage=document.querySelector('#game');
const scene=document.querySelector('#scene'), ui=document.querySelector('#ui');
const room=document.createElement('canvas');
const keys=document.querySelector('#keys'), live=document.querySelector('#live');
const audio=new OfficeAudio();
const query=new URLSearchParams(window.location.search);
// ?hired=1…7 opens the city right after that many successful interviews, unsaved.
const preview=/^[1-7]$/.test(query.get('hired'))?Number(query.get('hired')):0;
const save=query.get('intro')==='1'?{...Progress.migrate(),playtest:true,preview:true}:
  preview?Progress.playtest(preview):query.get('test')==='1'?Progress.playtest():Progress.read();
if(save.playtest)Review.sample(save,companies,Review.today());
else if(Review.adopt(save,companies,Review.today()))Progress.write(save);
if(save.playtest)document.title=(save.preview?'Первый день · ':preview?'После собеседования '+preview+' · ':'Тест 100% · ')+document.title;
const controls=new Map();
const used=new Set();
const systemMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
const reduced={get matches(){return this.manual??systemMotion.matches;}};
TitleScreen.restore();
let mode='title', slide=0, slideTime=0, selection=0, portraitTime=0;
const bestScores=Array(7).fill(0);
if(!save.playtest)try{
  const stored=JSON.parse(localStorage.getItem('boss-scores-v3'))?.bestScores;
  bestScores.forEach((_,i)=>{if(Number.isSafeInteger(stored?.[i]))bestScores[i]=stored[i];});
}catch{}
function saveScore(){
  bestScores[game.id]=Math.max(bestScores[game.id],game.score);
  if(save.playtest)return;
  try{localStorage.setItem('boss-scores-v3',JSON.stringify({bestScores}));}catch{}
}
let game=new Interview(), paused=false, hover='', clock=1000, eventTime=0;
let cheerUntil=0, keyUntil=0, pressedKey='', touchKeys=false;
let eventName='', W,H,topY,answerY, pointer=0, prevTime=performance.now();
let gesture='',gestureTime=0,timerStart=0;
const dialogue=lines.map((_,id)=>new Dialogue(id));
let reply='',replyUntil=0,replyKind='';
let dirty=true, prevArt=-100, prevUI='';

function target(id,caption,x,y,w,h) {
  used.add(id);
  if(!controls.has(id)){
    const el=document.createElement('button');
    el.type='button';
    el.dataset.action=id;
    if(id.startsWith('place')||id.startsWith('secret-')||id==='likes-enter')el.className='city-target';
    el.addEventListener('click',event=>{
      if(mode==='lobby'&&id.startsWith('place')&&event.pointerType==='touch'&&tapped!==Number(id.slice(5))&&Guide.lit!==Number(id.slice(5))){
        tapped=selection=Number(id.slice(5));CityCamera.reveal(selection);dirty=true;return;
      }
      choose(id);
    });
    const focus=()=>{
      if(mode==='lobby'&&CityCamera.moving)return;
      if(id.startsWith('place')){
        if(hover!==id)portraitTime=clock;
        selection=Number(id.slice(5));
        if(mode==='lobby')live.textContent=el.getAttribute('aria-label');
      }
      hover=id;
      dirty=true;
    };
    // A new screen can appear under a stationary cursor. Preserve the saved
    // destination until the player actually moves over a different office.
    if(id.startsWith('place'))el.addEventListener('pointermove',e=>{
      if(e.pointerType!=='touch'&&hover!==id)focus();
    });
    else el.addEventListener('pointerenter',focus);
    el.addEventListener('pointerleave',()=>{if(hover===id){hover='';dirty=true;}});
    el.addEventListener('focus',focus);
    el.addEventListener('blur',()=>{hover='';dirty=true;});
    controls.set(id,el);stage.append(el);
  }
  const btn=controls.get(id);
  const style='left:'+x/W*100+'%;top:'+y/H*100+'%;width:'+w/W*100+'%;height:'+h/H*100+'%';
  if(btn.dataset.pos!==style){btn.style.cssText=style;btn.dataset.pos=style;}
  if(btn.getAttribute('aria-label')!==caption){
    btn.setAttribute('aria-label',caption);
  }
  btn.hidden=false;
}

function storyTop(){return round((H-270)*.53);}
const teaPages={course:LiCourse,path:Path,task:Homework};
function inTeaRoom(){return mode==='school'||mode==='lesson'||mode in teaPages;}
function makeRoom(){
  // The city uses a denser pixel grid than the close-up interview scenes.
  const city=mode==='lobby';
  stage.classList.toggle('map',city);stage.classList.toggle('catching',mode==='likes');
  const viewport=city?cityLayout(W,H):mode==='likes'?LikeStage.view():{width:W,height:H};
  if(city){
    CityCamera.prepare(viewport);
    cityBackground();
    return;
  }
  Object.assign(scene.style,{width:'',height:'',imageRendering:''});
  const {width,height}=viewport;
  if(room.width!==width||room.height!==height){
    room.width=width;room.height=height;
  }
  if(scene.width!==viewport.width||scene.height!==viewport.height){
    scene.width=viewport.width;scene.height=viewport.height;
  }
  ctx=room.getContext('2d');
  ctx.setTransform(1,0,0,1,0,0);
  rect(0,0,width,height,ink);
  if(mode==='title')TitleScreen.skyline();
  else if(mode==='prologue')DayComic.backdrop();
  else if(mode==='practice')Workshop.backdrop();
  else if(mode==='inquiry')Bureau.backdrop();
  else if(mode==='hired')Hiring.backdrop();
  else if(mode==='desk')Desk.backdrop();
  else if(mode==='work')Work.backdrop();
  else if(mode==='solo'||mode==='ads')Work.backdrop();
  else if(mode==='likes')LikeStage.backdrop();
  else if(inTeaRoom()){
    const {sx=W/2,cy}=studyLayout();
    at(sx,cy,TeaRoom.backdrop);
  }
  else if(mode==='intro')at(W/2-240,storyTop(),()=>storyBackdrop(storyboard[slide][0],game.job));
  else{
    const {x,y}=ExamRoom.view();
    at(x,y,()=>floorArt(game.id));
  }
}
// One pixel of the scene is one pixel of the world at any zoom. The browser scales the
// finished picture once, so thin outlines stay whole when the map is zoomed out.
function cityScene(){
  const {world:l,view:{zoom}}=CityCamera,seen=[l.viewWidth/zoom,l.viewHeight/zoom],[w,h]=seen.map(Math.ceil);
  if(scene.width!==w||scene.height!==h){scene.width=w;scene.height=h;}
  const sharp=stage.clientWidth*devicePixelRatio>=seen[0];
  Object.assign(scene.style,{width:w/seen[0]*100+'%',height:h/seen[1]*100+'%',imageRendering:sharp?'':'auto'});
}
function resize(){
  const vw=window.visualViewport?.width||innerWidth, vh=window.visualViewport?.height||innerHeight;
  const aspect=Math.max(.44,Math.min(2.42,vw/vh));
  W=aspect<1.17?Math.max(310,round(336*aspect)):Math.max(410,round(Math.min(480,315*aspect)),round(270*aspect));
  H=round(W/aspect);
  const scale=Math.min(vw/W,vh/H);
  stage.style.width=round(W*scale)+'px';stage.style.height=round(H*scale)+'px';
  stage.style.position='fixed';stage.style.left=round((vw-W*scale)/2)+'px';
  // A phone moves the window up when its keyboard opens over a page typed by hand.
  stage.style.top=round((vh-H*scale)/2+(['solo','ads'].includes(mode)&&window.visualViewport?.offsetTop||0))+'px';
  topY=round((H-270)*(W<407?.60:.52));
  if(W<407)topY=Math.max(71,topY);
  answerY=Math.min(H-77,topY+195+round((H-270)*.18));
  touchKeys=H>=480;
  if(touchKeys){
    topY=80+round((H-480)*.39);
    answerY=topY+192+round((H-480)*.13);
  }
  // Very dense screens draw at half density and let the browser double it exactly.
  const dense=devicePixelRatio||1,cut=Math.ceil(scale*dense/6);
  ui.width=round(round(W*scale)*dense/cut);ui.height=round(round(H*scale)*dense/cut);
  if(mode==='likes')LikeStage.resized();
  makeRoom();dirty=true;
}
function announce(){
  keys.lang='en';
  if(mode==='title')live.textContent=TitleScreen.menu==='main'?'BIG SCARY BOSS. Главное меню.':TitleScreen.menu==='about'?'Об игре. Изучайте термины у Мастера Ли и проходите собеседования в семи компаниях.':TitleScreen.menu==='restore'?'Заменить нынешний прогресс прогрессом из файла?':'Настройки музыки, эффектов, анимации и сохранение в файл.';
  else if(mode==='prologue')live.textContent=DayComic.description();
  else if(mode==='practice')live.textContent=Workshop.description();
  else if(mode==='inquiry')live.textContent=Bureau.description();
  else if(mode==='hired')live.textContent=Hiring.description();
  else if(mode==='desk')live.textContent=Desk.description();
  else if(mode==='work')live.textContent=Work.description();
  else if(mode==='solo')live.textContent=Solo.description();
  else if(mode==='ads')live.textContent=Cabinet.description();
  else if(mode==='likes')live.textContent=LikeStage.description();
  else if(inTeaRoom())live.textContent=mode==='course'?LiCourse.title():teaPages[mode]?teaPages[mode].description():studyAnnouncement();
  else if(mode==='lobby')live.textContent='Маркетинг и аналитика. Карта города. Клавиша M открывает обзор районов. Выберите чайную, практику или компанию от 1 до 7.';
  else if(mode==='intro')live.textContent=storyboard[slide][2];
  else if(paused)live.textContent='Пауза. Продолжить или вернуться на карту.';
  else if(ExamRoom.open())live.textContent=ExamRoom.description();
  else if(game.phase==='fired'||game.phase==='hired')
    live.textContent=(game.phase==='fired'?'Убирайся отсюда! '+(game.solution||Skills.all[game.skill].title):game.promoted?'Вы приняты! Новая должность — '+Career.role(save)+'.':'Вы приняты!')+' Очки '+game.score+'. Лучшая серия '+game.bestChain;
  else {
    const {code,clue,words}=game.question;
    live.textContent=game.phase==='correct'?reply+' Плюс '+game.award.points+' очков.':code+'. '+clue+' Букв по словам '+words.join(', ')+'. Введите ответ по-английски. Время '+game.seconds+' секунд.';
  }
}
function changeMode(next){
  CityCamera.cancel();
  mode=next;paused=false;tapped=-1;hover='';dirty=true;keys.blur();
  if(!inTeaRoom()&&mode!=='inquiry'&&!(mode==='prologue'&&DayComic.quiz()))TeaCat.leave();
  makeRoom();
  if(next==='lobby')CityCamera.reveal(selection);
  announce();
}
function showSlide(i){
  if(i>=storyboard.length){
    timerStart=performance.now();
    changeMode('playing');audio.play('next',game.id);
    return;
  }
  const kind=storyboard[i][0];
  StoryFilm.cut(i>0&&!reduced.matches&&kind!=='dark'&&kind!=='work');
  slide=i;slideTime=clock;
  changeMode('intro');
  storySound(kind,game.id);
}
function startLevel(job,retry=false,fromFilm=false) {
  storyboard=arrivalStory(job);
  if(retry)game.retry();
  else game=new Exam(companies,job.index,{touch:matchMedia('(pointer: coarse)').matches,seen:save.cases,past:Skills.unproven(save,job.index),
    // The invitation of the first day comes after a single lesson.
    early:job.id==='ads'&&DayStory.invited(save.firstDay)&&save.lessons.ads.includes(false)});
  ExamRoom.reset();
  selection=job.index+1;pointer=0;eventName=gesture='';eventTime=0;cheerUntil=keyUntil=0;
  reply='';replyUntil=0;
  showSlide(fromFilm?storyboard.length:0);
}
function pause(){
  if(!paused)updateTimer(performance.now());
  paused=!paused;dirty=true;
  if(paused){keys.blur();audio.stopVoice();}
  else timerStart=performance.now();
  announce();
}
function choose(id) {
  audio.start();
  if(Volume.handle(id))return;
  if(id==='petCat'&&used.has(id))TeaCat.pet();
  else if(mode==='hired')Hiring.chooseItem(id);
  else if(mode==='desk')Desk.chooseItem(id);
  else if(mode==='work')Work.chooseItem(id);
  else if(mode==='solo')Solo.chooseItem(id);
  else if(mode==='ads'||mode==='lobby'&&id==='ads-enter')Cabinet.chooseItem(id);
  else if(mode==='lobby'&&Guide.chooseItem(id))hover='';
  else if(mode==='lobby'&&SkillMap.open)SkillMap.chooseItem(id);
  else if(mode==='lobby'&&(Atlas.open||id==='atlas'))Atlas.chooseItem(id);
  else if(mode==='lobby'&&id==='locate')CityCamera.reveal(selection,true);
  else if(mode==='lobby'&&(Harbour.open||id.startsWith('port-')))Harbour.chooseItem(id);
  else if(mode==='inquiry'||mode==='lobby'&&id.startsWith('inq-'))Bureau.chooseItem(id);
  else if(mode==='likes'||mode==='lobby'&&id==='likes-enter')LikeStage.chooseItem(id);
  else if(mode==='practice'||mode==='lobby'&&(Workshop.directory||id.startsWith('lab-')))Workshop.chooseItem(id);
  else if(mode==='title')TitleScreen.chooseItem(id);
  else if(mode==='prologue')DayComic.chooseItem(id);
  else if(mode==='lobby'&&['zoomIn','zoomOut','centerMap'].includes(id))CityCamera.command(id);
  else if(mode==='lobby'&&id.startsWith('secret-'))CitySecrets.activate(id);
  else if(mode==='lobby'&&id==='home')TitleScreen.enter();
  else if(mode==='lobby'&&careerOpen&&id==='keepFile'){Keep.download();audio.tone(590,716,.13,.14,0,'triangle');}
  else if(mode==='lobby'&&(id==='career'||id==='closeCareer')){
    Keep.clear();
    careerOpen=id==='career';audio.tone(390,careerOpen?600:290,.14,.12);
    live.textContent=careerOpen?'Карьера. '+Career.role(save):'Карта города.';
  }
  else if(mode==='lobby'&&(id==='skillMap'||careerOpen&&id==='resume'))SkillMap.show(id==='resume'?id:'map');
  else if(id==='menu'){
    const lessons=inTeaRoom(),hired=mode==='playing'&&game.phase==='hired';
    if(lessons&&save.firstDay?.step==='study')Progress.recordDay(save,{step:'city'});
    audio.stopVoice();
    if(hired&&Hiring.due(game))Hiring.start(companies[game.job.index],{old:!game.promoted});
    else{
      changeMode('lobby');
      if(hired)CityCamera.reveal(selection);
      // After a lesson the map points at the company it was for.
      if(lessons&&Guide.goal())Guide.show(Guide.goal());
    }
  }
  else if(id==='teaReview'&&inTeaRoom())Homework.openReview();
  else if(id==='teaCourse'&&inTeaRoom()&&mode!=='course')LiCourse.open();
  else if(teaPages[mode])teaPages[mode].chooseItem(id);
  else if(mode==='school'){
    if(id==='chooseTopic'){topicPicker=!topicPicker;hover='';announce();}
    if(id.startsWith('topic'))openSchool(companies[Number(id.at(-1))]);
    if(id==='studyStart')Path.go(Skills.at(studyJob.index,Math.max(0,lessonNow())));
    else if(id.startsWith('study'))Path.open(Skills.at(studyJob.index,Number(id.at(-1))));
    if(id.startsWith('term-')){
      const [,number,index]=id.split('-');
      startLesson(Number(number),Number(index));
    }
    if(id==='office')enterCompany(studyJob);
    if(id==='previousJob'||id==='nextJob'){
      const jobs=companies;
      openSchool(jobs[(jobs.indexOf(studyJob)+(id==='previousJob'?-1:1)+jobs.length)%jobs.length]);
    }
  }else if(mode==='lesson'){
    if(id==='catalogue'){if(lesson.review)openSchool(studyJob);else Path.open(lessonSkill());}
    if(id==='backCard')studyBack();
    if(id==='forward')studyNext();
    if(id.startsWith('key-'))studyKey(id.slice(4));
    if(id==='type')keys.focus({preventScroll:true});
  }else if(mode==='lobby'&&id==='prerequisite'){
    if(districtStatus(save,selection)==='locked'){
      selection--;
      tapped=selection;portraitTime=clock;
      CityCamera.reveal(selection);
      live.textContent=mapInfo(save,selection).title;
    }
  }else if(mode==='lobby'&&id==='rematch')startLevel(companies[selection-1]);
  else if(mode==='lobby'&&(id.startsWith('place')||id==='visit')){
    if(id==='visit'&&districtStatus(save,selection)==='lessons')Guide.mentor(companies[selection-1]);
    else visit(id==='visit'?selection:Number(id.slice(5)));
  }else if(mode==='intro'){
    if(id==='skip')showSlide(storyboard.length);
    else if(id==='forward')showSlide(slide+1);
  }else if(mode==='playing'){
    if(id.startsWith('key-'))type(id.slice(4));
    if(id==='pause'||id==='resume')pause();
    if(id.startsWith('exam-')&&ExamRoom.open()&&!paused)ExamRoom.chooseItem(id);
    if(id==='retry')startLevel(game.job);
    if(id==='review'){
      // Back to the very word, to a sum of the same kind, to the case with Li or to the computer.
      const {part,skill}=game,code=part?'':game.question.code,n=part?skill:Skills.home(companies,code),{level,lesson:k,tool}=Skills.all[n];
      studyJob=companies[level];audio.stopVoice();
      if(tool)Work.open(studyJob);
      else if(!part)startLesson(k,studyJob.lessons[k].indexOf(code));
      else if(part===1&&save.skills[n].words)Homework.open(n);
      else Path.open(n);
    }
    if(id==='again'&&game.phase==='fired')startLevel(game.job,true);
    if(id==='type')keys.focus({preventScroll:true});
  }
  if(document.activeElement instanceof HTMLButtonElement&&
     !(mode==='title'&&TitleScreen.menu==='settings'&&id!=='settings'))document.activeElement.blur();
  dirty=true;
}
function nextQuestion(){
  game.advance();
  if(game.phase==='brief'){keys.blur();ExamRoom.welcome();}
  audio.play('next',game.id);eventName=gesture=reply='';replyUntil=0;
  timerStart=performance.now();announce();dirty=true;
}
function updateTimer(now){
  if(Volume.open||mode!=='playing'||paused||game.phase!=='typing')return;
  const before=game.seconds;
  const result=game.tick(Math.max(0,now-timerStart));
  timerStart=Math.max(now,timerStart);
  if(result)react(result);
  else if(game.seconds<=4&&before!==game.seconds)audio.play('tick',game.id);
}
function type(key) {
  if(Volume.open)return;
  if(mode==='lesson'){studyKey(key);return;}
  if(mode!=='playing'||paused||key.length!==1||key===' '||key==='-')return;
  if(game.phase!=='typing')return;
  updateTimer(performance.now());
  const result=game.type(key);
  if(!result)return;
  pressedKey=letterFor(key);keyUntil=clock+108;
  react(result);
}
function react(result){
  // A solved sheet sounds and looks like a finished word.
  if(result==='solved')result='correct';
  audio.start();audio.play(result,game.id,game.clean&&!!game.award);
  const timeout=result==='timeout';
  if(timeout)result='miss';
  eventName=result;eventTime=clock;dirty=true;
  if(result!=='hit'){
    gesture=result;gestureTime=clock;
    replyKind=result==='miss'&&game.mood===1-limit?'warning':result;
    if(timeout)reply='Время вышло! Ещё 5 секунд.';
    else reply=['miss','warning','correct','bonus'].includes(replyKind)?dialogue[game.id].next(replyKind):'';
    replyUntil=game.part?0:clock+(result==='bonus'?1050:1500);
  }
  if(result==='bonus')cheerUntil=clock+490;
  if(result==='miss'||result==='fired'){cheerUntil=0;saveScore();}
  // A word recalled for a boss without a slip is a repetition too.
  if(result==='correct'&&!game.part&&game.clean){Review.answer(save,game.question.code,true,Review.today());Progress.write(save);}
  if(result==='correct'||result==='hired'){
    if(result==='hired'){
      const before=save.current;
      game.promoted=!save.interviews[game.job.id].passed;
      Progress.recordWin(save,game.job.id,game.accuracy);
      Progress.recordProof(save,game.proof,game.studyNumber,game.right[2]===3);
      Review.prove(save,game.proof,Review.today());Progress.write(save);
      if(save.current!==before)selection=Progress.ids.indexOf(save.current)+1;
    }
    saveScore();
  }
  if(result==='hired'||result==='fired')keys.blur();
  if(game.part)return;
  if(game.phase!=='typing')announce();
  else live.textContent=(result==='miss'||result==='bonus'?reply+' ':'')+game.revealed+'. Букв '+game.pos+' из '+game.length;
}
document.addEventListener('keydown',e=>{
  // The page typed by hand has keys of its own, see solo.js.
  if(e.target instanceof HTMLTextAreaElement)return;
  if(e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return;
  const key=e.key;
  if(Volume.open){
    if(key==='Escape'){e.preventDefault();choose('closeVolume');}
    return;
  }
  if(e.target.type==='range'&&key!=='Escape')return;
  if(e.target instanceof HTMLButtonElement && (key===' '||key==='Enter')&&
     !(mode==='lobby'&&e.target.dataset.action.startsWith('place')))return;
  if(mode==='lobby'&&(SkillMap.open||Atlas.open||Harbour.open)){
    if((SkillMap.open?SkillMap:Atlas.open?Atlas:Harbour).keypress(key))e.preventDefault();
    return;
  }
  if(mode==='lobby'&&Guide.keypress(key)){e.preventDefault();return;}
  if(mode==='lobby'&&!careerOpen&&!Workshop.directory&&CityCamera.key(key)){e.preventDefault();return;}
  if(e.repeat){if(key===' ')e.preventDefault();return;}
  if(mode==='prologue'){
    if(DayComic.keypress(key))e.preventDefault();
    return;
  }
  if(mode==='title'){
    if(TitleScreen.keypress(key))e.preventDefault();
    return;
  }
  if(mode==='practice'||mode==='lobby'&&Workshop.directory){
    if(Workshop.keypress(key))e.preventDefault();
    return;
  }
  if(mode==='inquiry'){
    if(Bureau.keypress(key))e.preventDefault();
    return;
  }
  if(['hired','desk','work','solo','ads'].includes(mode)){
    if((mode==='desk'?Desk:mode==='work'?Work:mode==='solo'?Solo:mode==='ads'?Cabinet:Hiring).keypress(key))e.preventDefault();
    return;
  }
  if(mode==='likes'){
    if(LikeStage.keypress(key))e.preventDefault();
    return;
  }
  if(teaPages[mode]){
    if(teaPages[mode].keypress(key))e.preventDefault();
    return;
  }
  if(mode==='school'||mode==='lesson'){
    if(mode==='school'&&topicPicker){
      if(key==='Escape')choose('chooseTopic');
      else if(/^[1-7]$/.test(key))choose('topic'+(Number(key)-1));
      else if(key.startsWith('Arrow')){
        const i=hover.startsWith('topic')?Number(hover.slice(5)):studyJob.index;
        controls.get('topic'+((i+(key==='ArrowUp'||key==='ArrowLeft'?-1:1)+7)%7))?.focus();
      }else if(key==='Enter'||key===' ')choose('topic'+studyJob.index);
      else return;
      e.preventDefault();return;
    }
    if(key==='Escape')choose('menu');
    else if(mode==='school'){
      if(key===' '||key==='Enter'){
        e.preventDefault();
        choose(lessonNow()<0?'office':'studyStart');
      }
      if(/^[1-3]$/.test(key))choose('study'+(Number(key)-1));
      if(key==='ArrowLeft'||key==='ArrowRight')choose(key==='ArrowLeft'?'previousJob':'nextJob');
    }else if((key==='ArrowLeft'||key==='Backspace')&&(lesson.step==='explain'||lesson.canReview)){
      e.preventDefault();choose('backCard');
    }else if(key==='Enter'||key===' '||key==='ArrowRight'){
      e.preventDefault();choose('forward');
    }else if(key.length===1){e.preventDefault();studyKey(key);}
    return;
  }
  if(mode==='lobby'){
    if(careerOpen){
      if(['Enter',' ','Escape'].includes(key)){e.preventDefault();choose('closeCareer');}
      return;
    }
    if(key==='Escape'){choose('home');return;}
    if(['m','ь'].includes(key.toLowerCase())){choose('atlas');return;}
    if(key.toLowerCase()==='p'||key.toLowerCase()==='з'){choose('lab-list');return;}
    if(/^[1-7]$/.test(key)){
      CityCamera.reveal(Number(key));draw();
      controls.get('place'+key)?.focus({preventScroll:true});
      choose('place'+key);
    }
    if(key==='Enter'||key===' '){e.preventDefault();choose('place'+selection);}
    if(key.startsWith('Arrow')){
      e.preventDefault();
      const jump=key==='ArrowLeft'||key==='ArrowUp'?-1:1;
      selection=(selection+jump+towerHeights.length)%towerHeights.length;
      CityCamera.reveal(selection);dirty=true;draw();
      controls.get('place'+selection)?.focus({preventScroll:true});dirty=true;
    }
    return;
  }
  if(mode==='intro'){
    if(key==='Escape')choose('skip');
    if(key===' '||key==='Enter'){e.preventDefault();choose('forward');}
    return;
  }
  if(key==='Escape'){
    e.preventDefault();choose(!paused&&['fired','hired'].includes(game.phase)?'menu':'pause');return;
  }
  if(ExamRoom.open()&&!paused){
    if(ExamRoom.keypress(key))e.preventDefault();
    return;
  }
  if(key==='Enter'){
    if(paused)choose('resume');
    else if(game.phase==='correct'&&clock-eventTime>450)nextQuestion();
    else if(game.phase==='hired')choose('menu');
    else if(game.phase==='fired')choose('again');
    return;
  }
  if(key.length!==1||paused)return;
  e.preventDefault();type(key);
});
keys.addEventListener('input',e=>{
  if(!e.isComposing){
    if(e.inputType==='insertText'&&e.data?.length===1)type(e.data);
    keys.value='';
  }
});
keys.addEventListener('paste',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&mode==='playing'&&!paused&&['typing','correct'].includes(game.phase))pause();
  if(audio.ctx){
    if(document.hidden)audio.ctx.suspend().catch(()=>{});
    else audio.start();
  }
  prevTime=performance.now();
});
systemMotion.addEventListener('change',()=>{dirty=true;});
window.addEventListener('resize',resize);
window.visualViewport?.addEventListener('resize',resize);
window.visualViewport?.addEventListener('scroll',()=>{if(mode==='solo'||mode==='ads')resize();});
function ending(age,won) {
  if(reduced.matches||age>2300)return;
  const random=rng(724);
  if(!won&&age<170)rect(0,0,W,H,'#ff241d52');
  for(let i=0;i<(won?84:12);i++) {
    const t=(age-random()*(won?900:460))/1000;
    const x=won?random()*W+Math.sin(t*5+i)*14:W/2+(i%2?1:-1)*(60+random()*45+t*random()*137);
    const y=won?(t*194*(random()+.55)-14):topY+176-t*(220+random()*190)+t*t*340;
    if(t<=0)continue;
    if(won) rect(x,y,2+Math.sin(t*12+i),3,['#ffa04c',mint,'#fff5b5','#ff5068','#76dbff'][i%5]);
    else at(x,y,()=>{
      ctx.rotate(t*7+i);
      rect(-9,-12,18,24,ink);rect(-8,-11,16,22,paper);
      for(let row=0;row<4;row++)rect(-5,-7+row*3,10,1,'#c79179');
    });
  }
}
function finishUI(){
  Volume.finish();Page.settle();
  for(const [id,el] of controls)if(!used.has(id))el.hidden=true;
  dirty=false;
}
function draw() {
  if(Volume.open&&!dirty)return;
  if(mode==='likes'){LikeStage.draw();return;}
  if(mode!=='playing'){
    const intro=mode==='intro',age=clock-slideTime;
    if(!dirty&&reduced.matches&&(['title','hired','desk','work','solo','ads'].includes(mode)||mode==='prologue'&&!TeaCat.active()||mode==='lobby'&&!CitySecrets.active()))return;
    if(!dirty&&clock-prevArt<(['title','prologue','hired'].includes(mode)||StudyFX.active()||TeaCat.active()?33:intro||['inquiry','lobby','desk'].includes(mode)||mode==='lesson'&&lesson.step==='check'?50:90))return;
    prevArt=clock;used.clear();
    if(mode==='lobby')cityScene();
    ctx=scene.getContext('2d');ctx.clearRect(0,0,scene.width,scene.height);
    if(mode==='lobby')cityArt(reduced.matches?0:clock);
    else ctx.drawImage(room,0,0);
    const study=inTeaRoom();
    if(mode==='title')TitleScreen.draw(reduced.matches?2400:clock);
    if(mode==='prologue')DayComic.art();
    if(mode==='practice')Workshop.art(reduced.matches?800:clock);
    if(mode==='inquiry')Bureau.art(reduced.matches?800:clock);
    if(mode==='hired')Hiring.art();
    if(mode==='desk')Desk.art(reduced.matches?1300:clock);
    if(mode==='work')Work.art(reduced.matches?1300:clock);
    if(mode==='solo')Solo.art(reduced.matches?1300:clock);
    if(mode==='ads')Cabinet.art(reduced.matches?1300:clock);
    if(study){
      studyArt(reduced.matches?600:clock);
      TeaCat.draw(TeaCat.spot(TeaRoom.layout()));
      const {sx=W/2,cy,scale}=studyLayout();
      StudyFX.draw(sx,cy,scale);
    }
    if(intro)at(W/2-240,storyTop(),()=>{
      const kind=storyboard[slide][0];
      const t=reduced.matches?stillFrame(kind):age;
      storyFrame(kind,game.job,t);
    });
    if(intro&&!reduced.matches)StoryFilm.transition(age,storyboard[slide][0]);
    ctx=sharpen(ui,W,H);
    if(mode==='title')TitleScreen.ui(clock);
    else if(mode==='prologue')DayComic.ui();
    else if(mode==='practice')Workshop.draw();
    else if(mode==='inquiry')Bureau.draw();
    else if(mode==='hired')Hiring.ui();
    else if(mode==='desk')Desk.ui();
    else if(mode==='work')Work.draw();
    else if(mode==='solo')Solo.draw();
    else if(mode==='ads')Cabinet.draw();
    else if(teaPages[mode])teaPages[mode].draw();
    else if(study)DayComic.reveal(studyUI);
    else if(intro){
      storyCaption(W,H,slide,age);
      if(storyboard[slide][0]!=='dark')soundControl(10,9,audio.muted);
    }else cityUI();
    finishUI();return;
  }
  const age=clock-eventTime, fired=game.phase==='fired',hired=game.phase==='hired';
  const end=fired||hired, correct=game.phase==='correct';
  const miss=eventName==='miss'&&age<385, bonus=clock<cheerUntil&&game.phase==='typing';
  const gestureAge=clock-gestureTime;
  const artTime=reduced.matches?620:clock;
  const desk=ExamRoom.open(),travel=ExamRoom.moving();
  const active=(miss||bonus||correct||travel||gesture&&gestureAge<1150||end&&age<2350)&&!reduced.matches;
  const shake=!reduced.matches&&((fired&&age<580)||(gesture==='miss'&&gestureAge<290))?round(2*Math.sin(gestureAge*.08)):0;
  if(dirty||(!paused&&clock-prevArt>=(active?32:80))) {
    prevArt=clock;
    if(travel)makeRoom();
    const {x:left,y:top}=ExamRoom.view(),aside=left-round(W/2)+240;
    ctx=scene.getContext('2d');
    ctx.drawImage(room,0,0);
    const fx=gesture==='miss'||fired?'bad':(correct||hired)&&game.clean?'perfect':bonus?'bonus':'';
    if(fx)at(aside,0,()=>reactionArt(W,H,top,fx,gestureAge,game.chain,false,reduced.matches));
    // Flying paperwork passes behind the boss so the pointing hand stays visible.
    if(fired)ending(age-175,false);
    at(left,top,()=>{
      floorDetail(game.id,artTime,miss||fired?-3:game.mood);
      at(shake,0,()=>character(artTime,{id:game.id,mood:game.mood,fired,hired,miss,bonus,correct,age,gesture,gestureAge,still:reduced.matches,talking:!paused&&audio.speaking()}));
    });
    if(fx)at(aside,0,()=>reactionArt(W,H,top,fx,gestureAge,game.chain,true,reduced.matches));
    if(hired)ending(age,true);
    if(fired)exitSign(W,topY,reduced.matches?1000:age);
  }
  const showResult=fired||hired&&age>=1350;
  const aside=clock<replyUntil&&game.phase==='typing'?reply:'';
  const uiKey=[aside,desk&&travel?clock:'',game.phase,showResult,miss,bonus,round(10*pointer),paused,audio.muted,clock<keyUntil,game.seconds,game.speed,Math.floor(game.fraction*380)].join();
  if(!dirty&&uiKey===prevUI&&(!active||paused))return;
  prevUI=uiKey;
  used.clear();
  ctx=sharpen(ui,W,H);
  if(desk)ExamRoom.draw();
  else speech(W,topY,game,miss,reduced.matches?2000:age,touchKeys,reply);
  if(showResult) resultCard(W,Math.min(H-81,answerY-6),game);
  else if(!game.part){
    typingPanel(W,answerY,game,miss,bonus,reduced.matches?0:age,aside,replyKind);
    if(!hired){
      if(touchKeys)keypad(W,H,answerY,game,clock<keyUntil?pressedKey:'',miss);
      else target('type','Печатать ответ',(W-Math.min(360,W-20))/2,answerY,Math.min(360,W-20),63);
    }
  }
  if(paused) {
    used.clear();
    pauseCard(W,H,game);
  }
  toolbar(W,game,audio.muted,paused,pointer,bonus,reduced.matches?1000:age);
  finishUI();
}
function frame(now) {
  const dt=Math.max(0,Math.min(now-prevTime,100));
  prevTime=now;
  if(!paused&&!document.hidden&&!Volume.open) {
    clock+=dt;
    updateTimer(now);
    if(mode==='prologue')DayComic.update();
    if(mode==='hired')Hiring.update();
    Guide.update();
    if(mode==='likes')LikeStage.tick(dt);
    if(mode==='intro')entryAudio(storyboard[slide],clock-slideTime);
    if(mode==='lesson'&&lesson.step==='check'){
      const age=clock-studyTime;
      if(age>=610&&age-dt<610){
        audio.tone(784,784,.39,.091);
        audio.tone(1175,1175,.45,.049,.07);
      }
      if(age>=checkDuration)studyNext();
    }
    if(mode==='lesson'&&lesson.phase==='correct'&&clock-studyTime>1100)studyNext();
    if(mode==='intro'&&clock-slideTime>=storyboard[slide][1])showSlide(slide+1);
    const diff=game.mood-pointer;
    pointer=(reduced.matches||Math.abs(diff)<.01)?game.mood:pointer+diff*(1-Math.exp(-dt/69));
    if(mode==='playing'&&game.phase==='correct'&&clock-eventTime>1750) {
      nextQuestion();
    }
  }
  TitleScreen.update();
  const day=mode==='prologue';
  audio.cityMusic(!document.hidden&&mode==='lobby');
  audio.practiceMusic(document.hidden?-1:mode==='practice'?Workshop.kind:mode==='inquiry'?3:-1);
  LikeStage.music(!document.hidden&&mode==='likes');
  audio.rain(!document.hidden&&mode==='inquiry');
  audio.studyMusic(!document.hidden&&(inTeaRoom()||['hired','desk','work','solo','ads'].includes(mode)||day&&DayComic.tea()),
    mode==='lesson'&&['check','drill','mock'].includes(lesson.step));
  audio.sequence(!paused&&!document.hidden&&mode==='playing'&&!['fired','hired'].includes(game.phase)?game.id:-1,game.chain,game.phase==='typing'&&game.seconds<=4);
  draw();
  requestAnimationFrame(frame);
}
// Swipes start on empty paper, not on controls or the map.
function bindPages(){
  let origin;
  const reading=()=>!Volume.open&&(mode==='lesson'&&lesson.step==='explain'||mode==='course'&&LiCourse.canSwipe());
  stage.addEventListener('pointerdown',e=>{
    origin=reading()&&e.isPrimary&&e.button===0&&e.target instanceof HTMLCanvasElement?
      {id:e.pointerId,x:e.clientX,y:e.clientY,screen:mode}:null;
  });
  stage.addEventListener('pointercancel',()=>{origin=null;});
  stage.addEventListener('pointerup',e=>{
    const from=origin;origin=null;
    if(!from||from.id!==e.pointerId||mode!==from.screen||!reading())return;
    const dx=e.clientX-from.x,dy=e.clientY-from.y;
    if(Math.abs(dx)<Math.max(38,Math.abs(dy)*1.6))return;
    if(mode==='course')choose(dx<0?'teaNext':'teaBack');
    else choose(dx<0?'forward':'backCard');
  });
}
bindPages();CityCamera.bind();LikeStage.bind();resize();announce();TitleScreen.boot();
if(preview)Hiring.start(companies[preview-1]);
if(query.get('likes')==='1')LikeStage.enter();
draw();
requestAnimationFrame(frame);
