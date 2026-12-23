'use strict';

let tapped=-1;
const cityBosses=['Мастер Ли','Усач','Кот','Мадам Воронка','Аналитик','Брокер Бык','Граф Деньгулов','Робот'];
// All platforms share the same streets. Only the camera changes with the screen.
const citySites=[
  [-3,1,0,3],[-1,3,0,5],[-6,2,0,7],[-2,-4,0,3],
  [2,0,0,-4],[1,-7,0,1],[5,-3,0,6],[3,-5,0,-4],
  [-4,4,0,3],[-5,-5,0,2]
];
// The investigation bureau stands a block north of the central park.
const bureauSite=[0,-4,0,-2];
// The streets across the river are offset by the width of the quay.
function quayLot(l,row,col){
  const u=213+112*row,v=56+112*col;
  return {px:l.bridgeX+u-v,py:round(l.bridgeY+(u+v)/2),row,col};
}
const towerHeights=[78,49,73,94,111,130,151,228,80,89,105,101,99];
function practiceShortcut(w){
  return w>=366?{x:w-181,y:6,w:82}:{x:w-93,y:36,w:87};
}
// The way to the skills, the résumé and the plan. It stands beside the districts, where no
// building ever needs the place.
const skillsShortcut=l=>({x:85,y:l.dock-30,w:104,h:25});
function cityLayout(w,h){
  const tall=h>=410,dock=h-(tall?112:68);
  const ratio=w/dock,plan=ratio>=1.62?'wide':ratio>=1.01?'square':'narrow';
  const scale=Math.max(1.52,Math.min(2.18,480/dock,1160/w));
  const viewWidth=round(w*scale),viewHeight=round(h*scale),viewBottom=round(dock*scale);
  // Keep the 2:1 street grid and the original sprite sizes. The shorter
  // outskirts leave enough space for the entire viewport at minimum zoom.
  const pitch=112,ox=7.5*pitch,oy=6*pitch,river=5;
  const width=2*ox,bottom=11.5*pitch;
  const tea=citySites[0],lake=[-5,6];
  const bridgeX=ox+pitch*3,bridgeY=oy+pitch;
  const padX=Math.max(0,round(ox-2.55*pitch-viewWidth/2)),padY=round(oy+.90*pitch-viewBottom/2);
  return {width,height:bottom+332,bottom,dock,tall,plan,ox,oy,pitch,river,scale,bridgeX,bridgeY,tea,lake,
    viewWidth,viewHeight,viewBottom,padX,padY};
}
function blocks(w,h,l=cityLayout(w,h),view={}){
  const {ox,oy,pitch,dock}=l;
  const {scale=l.scale,left:x0=l.padX,top:y0=l.padY}=view;
  const plot=([i,j,sx,sy])=>({i,j,px:ox+i*pitch+sx,py:oy+j*pitch/2+sy});
  const sites=[...citySites.map(plot),quayLot(l,1,1),quayLot(l,0,3),plot(bureauSite)];
  return sites.map((site,n)=>{
    const {px,py}=site;
    const x=round((px-x0)/scale),y=round((py-y0)/scale);
    const half=(n===1?37:n===7?56:49)/scale;
    const left=Math.max(0,Math.min(w,x-half)),right=Math.min(w,Math.max(0,x+half));
    const top=Math.max(0,Math.min(dock,(py-y0-towerHeights[n])/scale));
    const bottom=Math.min(dock,Math.max(0,(py-y0+20)/scale));
    return {...site,x,y,left,right,top,bottom,height:towerHeights[n]};
  });
}
// Skip thin slices of a cropped building. Its transparent hit box can
// otherwise change the selection when the pointer reaches a screen edge.
function mapTargetVisible(b){
  return b.right-b.left>=14&&b.bottom-b.top>=14;
}
const PracticeRules=typeof module!=='undefined'?require('./practice.js'):Practice;
const ModeRules=typeof module!=='undefined'?require('./modes.js'):Modes;
// The rooms where Li trains the player: three workshops and the bureau.
const trainingRoom=n=>n>=8&&n<=10||n===12;
function districtStatus(s,n){return n===12?ModeRules.open(s,'inquiry')?'training':'locked':n===11?'ferry':n>=8?PracticeRules.status(s,n-8):n?Progress.status(s,companies[n-1].id):'mentor';}
function mapInfo(save,n){
  if(n===11)return {title:'Речной вокзал',description:'Выбери рекламу для парома',state:'ferry',action:'К заданию'};
  if(n===12)return Bureau.info();
  if(n>=8)return PracticeRules.info(save,n-8);
  const state=districtStatus(save,n),job=companies[n-1],study=companies[Progress.ids.indexOf(save.current)];
  const title=n?job.company:'Чайная Мастера Ли';
  const best=n?save.interviews[job.id].bestAccuracy:0;
  const status={mentor:'Наставник',locked:'Закрыто',lessons:'Обучение',interview:'Открыто',passed:'Пройдено'}[state];
  const course=job||study,repeat=n||typeof Homework==='undefined'?0:Homework.waiting();
  // Letters on the computer of an office that has already hired the player.
  const mail=state==='passed'?save.work[n-1].filter(mark=>!mark).length:0;
  const skill={name:course.topic,...Progress.skill(save,course.id)};
  const description=state==='locked'?'Сначала нужна победа · '+companies[n-2].company:
    state==='lessons'?'Один урок даёт один уровень навыка':
    state==='mentor'?repeat?'Пора повторить · '+repeat:'Уроки и репетиция без таймера':
    state==='interview'?'Можно идти на собеседование':mail?'Новых писем на компьютере: '+mail:best?'Лучшая точность '+best+'%':'Пройдено в первой версии';
  const grade=job?.role||'',boss=cityBosses[n];
  const action=state==='locked'?'К офису '+(n-1):state==='mentor'?'К урокам':state==='lessons'?'К наставнику':state==='passed'?'Рабочее место':'В офис';
  return {state,title,grade,status,description,action,best,skill,boss,repeat,mail};
}
function enterCompany(job){
  const state=Progress.status(save,job.id);
  if(state==='locked'){audio.tone(240,190,.1,.1);return;}
  if(state==='lessons')openSchool(job);
  else startLevel(job);
}
function visit(n){
  selection=n;
  if(n===11){Harbour.start();return;}
  if(n===12){Bureau.enter();return;}
  if(n>=8){
    if(districtStatus(save,n)==='locked'){dirty=true;audio.tone(290,220,.16,.08);return;}
    Workshop.enter(n-8);return;
  }
  // Li opens the chapter with the next lesson on the way to the goal.
  if(!n){const k=Skills.lesson(save);openSchool(companies[k<0?Progress.ids.indexOf(save.current):Skills.list[k].level]);return;}
  // A company answers according to the way already made: the player's own desk, the
  // interview, or a note about what has to be learned first.
  const job=companies[n-1],state=Progress.status(save,job.id);
  if(state==='passed')Desk.open(job);
  else if(state==='interview')startLevel(job);
  else Guide.open(n);
}
if(typeof module!=='undefined')module.exports={blocks,mapInfo,cityLayout,towerHeights,practiceShortcut,skillsShortcut,practiceBadge,quayLot,mapTargetVisible,trainingRoom};
function miniPerson(x,y,player,stride){
  at(x,y,()=>{
    oval(0,0,5,2,'#211e3c77');
    rect(-3,-5,2,5-stride,ink);rect(1,-5,2,4+stride,ink);
    box(-4,-10,9,7,2,ink);rect(-3,-9,7,5,player?'#36817b':'#b74858');rect(0,-9,1,3,paper);
    box(-4,-17,9,9,2,ink);rect(-3,-14,7,5,'#f8ac69');rect(-2,-13,1,2,ink);rect(2,-13,1,2,ink);
    if(player){
      box(-5,-19,11,6,2,ink);rect(-4,-17,5,1,'#645786');
      for(const x of [-4,1]){rect(x,-14,4,4,ink);rect(x+1,-13,2,2,paper);rect(x+1,-12,1,1,ink);}
      rect(0,-9,1,3,'#ff8756');rect(2,-7,5,4,gold);
    }
  });
}

function cityBackground(){CityWorld.build();}
function cityArt(t){CityWorld.draw(t);}
function cityPanel(x,y,w,h,rim='#7787b3'){
  box(x+1,y+3,w,h,4,'#080b2390');
  box(x,y,w,h,5,'#101226');
  box(x+1,y+1,w-2,h-2,4,rim);
  box(x+2,y+2,w-4,h-4,3,'#212743');
  rect(x+5,y+2,w-10,1,'#ffffff36');
  rect(x+5,y+h-4,w-10,2,'#181c35');
}
let careerOpen=false;
function mapHeader(){
  const passed=companies.filter(c=>save.interviews[c.id].passed);
  const role=Career.role(save);
  const w=174;
  cityPanel(6,6,w,40,hover==='career'?gold:'#679bc2');
  const mapAvatar=Career.image(Career.rank(save));
  target('career','Карьера · '+role,6,6,w,40);
  ctx.imageSmoothingEnabled=false;
  box(10,10,33,33,2,hover==='career'?gold:ink);ctx.drawImage(mapAvatar,11,11,31,31);
  label('МАРКЕТИНГ И АНАЛИТИКА',47,11,gold,1,'left',0);
  label(role,47,22,paper,measure(role,1.5,.5)<116?1.5:1,'left',.5);
  for(let i=0;i<7;i++){
    box(47+i*18,36,17,5,1,ink);rect(48+i*18,37,15,3,i<passed.length?mint:'#4b5678');
  }
  action('home','В меню',W-93,6,53);
  soundControl(W-33,6,audio.muted);
}
function skillsButton(l){
  const {x,y,w,h}=skillsShortcut(l),c=hover==='skillMap'?gold:mint,ready=Skills.ready(save);
  cityPanel(x,y,w,h,c);
  for(let i=0;i<3;i++)rect(x+8+i*5,y+14-3*i,4,3+3*i,c);
  label('Навыки',x+27,y+8,c,1,'left',.5);label(ready+'%',x+w-8,y+8,gold,1,'right',.5);
  target('skillMap','Навыки, резюме и план. Игра пройдена на '+ready+'%',x,y,w,h);
}
// The roof label stays on the UI pixel grid while the building zooms below it.
function practiceBadge(n,b,s,w,dock){
  const text={0:'Повтор',8:'Метрики',9:'Расчёт',10:'Графики',12:'Улики'}[n];
  if(!text||b.x<8||b.x>w-8)return null;
  const width=76,h=s>2.68?17:18,roof=round(b.y-b.height/s);
  // At a wide view the bureau's sign gives way to the doorstep of the exchange behind it.
  const aside=n===12?round(b.x+88/s)-8-width:w;
  const x=Math.max(3,Math.min(w-width-3,round(b.x-width/2),aside));
  const shortcut=practiceShortcut(w);
  let ceiling=2;
  if(x<182)ceiling=49;
  if(x+width>w-96)ceiling=Math.max(ceiling,35);
  if(x<shortcut.x+shortcut.w&&x+width>shortcut.x)ceiling=Math.max(ceiling,shortcut.y+28);
  // At the widest view the metrics sign sits just below the tea garden.
  const y=roof-h-(s>2.68?3:5);
  // Half a sign under the buttons of the bottom row says nothing.
  const skills=skillsShortcut({dock});
  const ads=Cabinet.shortcut({dock});
  if(Cabinet.unlocked()&&y+h>ads.y&&x<ads.x+ads.w)return null;
  if(y<ceiling||y+h>dock-3||y+h>skills.y&&x<skills.x+skills.w)return null;
  return {text,x,y,w:width,h};
}
function trainingCap(x,y,c){
  at(x,y,()=>{
    // Mortarboard, tassel and folded satin band.
    poly(c,-5,0,0,2,5,0,5,3,0,5,-5,3);
    poly(c,-9,-2,0,-6,9,-2,0,1);
    rect(6,-2,1,6,gold);rect(6,3,2,2,gold);
    rect(-1,-3,3,1,paper);
  });
}
// Something here is new: a small round tag that nods now and then.
function newTag(x,y){
  const b=y-(reduced.matches||clock%1900>260?0:2);
  oval(x,b,6,6,ink);oval(x,b,5,5,'#e8614a');oval(x-1,b-1,3,3,'#ff8a68');
  rect(x-1,b-4,2,5,paper);rect(x-1,b+2,2,2,paper);
}
function drawPracticeBadge(b,badge,active,locked,fresh,repeat){
  const {x,y,w,h,text}=badge;
  const c=active||fresh?gold:locked?'#acb9da':'#68ffe2';
  const fill=locked?'#303652':fresh?'#4b3440':'#113847',center=Math.max(x+10,Math.min(x+w-10,b.x));
  box(x-1,y,w+2,h+2,4,ink);
  poly(ink,center-7,y+h-1,center+7,y+h-1,center,y+h+6);
  box(x,y,w,h,4,c);
  box(x+1,y+1,w-2,h-2,3,fill);
  poly(c,center-4,y+h-1,center+4,y+h-1,center,y+h+3);
  trainingCap(x+13,y+9,c);
  label(text,x+48,y+6,active?gold:locked?'#d3d9ea':'#f3fff3',1,'center',.5);
  if(repeat)Learn.count(x+w-3,y+2,repeat);
  else if(fresh)newTag(x+w-3,y+2);
}
// Extend the same button to the label, without stealing clicks on adjacent lots.
function bindPracticeBadge(button,b,badge){
  let tab=button.firstElementChild;
  if(!badge){if(tab)tab.hidden=true;return;}
  if(!tab){
    tab=document.createElement('span');tab.className='city-target';
    button.append(tab);
  }
  const {x,y,w,h}=badge,dx=100/(b.right-b.left),dy=100/(b.bottom-b.top);
  const css='position:absolute;left:'+(x-b.left)*dx+'%;top:'+(y-b.top)*dy+'%;width:'+w*dx+'%;height:'+(h+3)*dy+'%';
  if(tab.dataset.pos!==css){tab.style.cssText=css;tab.dataset.pos=css;}
  tab.hidden=false;
}
function mapMarker(n,b,{state,repeat,mail},s,badge){
  const on=n===selection,locked=state==='locked',passed=state==='passed',study=state==='lessons';
  const color=on?gold:passed||(!locked&&!study)?mint:locked?'#b3c1e3':'#ffbd70';
  const h=13,w=passed?21:14;
  const x=round(Math.max(2,b.x-(n===7?41:34)/s-w*.78)),y=round(b.y-towerHeights[n]/s-4);
  // The sign over the glowing building already carries its number.
  if(n>0&&n<8&&n!==Guide.lit){
    box(x,y+1,w,h,3,ink);box(x+1,y,w-2,h-2,2,color);box(x+2,y+1,w-4,h-4,2,on?'#583129':'#202442');
    label(String(n),x+7,y+2,paper,1,'center',.5);
    if(passed)path(mint,1.5,x+11,y+5,x+13,y+7,x+17,y+3);
    if(mail){Learn.mail(x+w+11,y+6,gold);Learn.count(x+w+23,y,mail);}
  }
  if(badge){drawPracticeBadge(b,badge,on,locked,n&&ModeRules.news(save,n),repeat);return;}
  if(on&&n!==Guide.lit){
    const cy=round(b.y-(towerHeights[n]+(n?0:7))/s)+(reduced.matches?0:round(1.7*Math.sin(clock/260)));
    poly(ink,b.x-8,cy-8,b.x+9,cy-8,b.x,cy+2);
    poly(gold,b.x-5,cy-6,b.x+6,cy-6,b.x,cy);
  }
}
// The way into the like-catching game, outside the numbered career buildings.
function arcadeSign(place){
  if(!place)return;
  const {cx,sign:{x,y,w,h}}=place,on=hover==='likes-enter',c=on?gold:'#ff9fc4';
  box(x-1,y,w+2,h+2,4,ink);poly(ink,cx-7,y+h-1,cx+7,y+h-1,cx,y+h+6);
  box(x,y,w,h,4,c);box(x+1,y+1,w-2,h-2,3,'#3c1f44');poly(c,cx-4,y+h-1,cx+4,y+h-1,cx,y+h+3);
  sprite(x+7,y+3,Pastimes.thumb,{w:c,g:c});
  label('Лайки',x+43,y+6,on?gold:'#fff0f5',1,'center',.5);
  target('likes-enter','Лента лайков · мини-игра',place.x,place.y,place.w,place.h);
}
function vacancyCard(info,layout){
  if(info.state==='ferry'){Harbour.card(layout);return;}
  if(info.inquiry){Bureau.card(layout);return;}
  if(info.practice!=null){Workshop.card(info,layout);return;}
  const {title,boss,skill,status,description,grade,state,action:cta}=info;
  const tall=layout.tall,mentor=state==='mentor',locked=state==='locked';
  const w=Math.min(W-10,476),x=round((W-w)/2),y=layout.dock+1,h=H-y-6;
  const col=locked?'#ffaf94':state==='lessons'?gold:mint;
  const picture=49,tx=x+picture+17;
  const own=state==='passed';
  const right=x+w-10,buttonW=tall?own?round(w*.58):w-18:Math.min(own?108:100,round(w*.255));
  const actionX=tall?x+9:right-buttonW,actionY=tall?y+h-32:y+27;
  cityPanel(x,y,w,h,'#8996bb');
  box(x+6,y+5,picture+4,picture+4,3,ink);
  ctx.save();ctx.imageSmoothingEnabled=false;
  if(mentor){
    box(x+8,y+7,picture,picture,2,'#34736b');
    at(x+8+picture/2,y+6+picture/2,()=>{ctx.scale(picture/129,picture/129);masterLi(0);});
  }else{
    const reaction=hover==='place'+selection||tapped===selection;
    const frame=reaction?(clock-portraitTime<320&&!reduced.matches?1:own?3:2):0;
    ctx.drawImage(portrait(companies[selection-1].art,frame),x+8,y+7,picture,picture);
  }
  ctx.restore();
  const nameWidth=(tall?right:actionX-5)-tx;
  const wide=!tall&&w>=414;
  const heading=mentor?'Мастер Ли':title;
  const bossWidth=wide&&!mentor?measure('Босс · '+boss,1,.5)+12:0;
  const size=measure(heading,1.5,.5)+bossWidth<=nameWidth?1.5:1;
  const targetJob=companies[Progress.ids.indexOf(save.current)];
  const line=(text,x,y,width,color=paper)=>label(text,x,y,color,1,'left',measure(text,1,.5)<width?.5:0);
  label(heading,tx,y+8,gold,size,'left',.5);
  let px=tx,py=y+35;
  if(wide){
    const bossText=mentor?'':'Босс · '+boss;
    const bx=tx+measure(heading,size,.5)+9;
    if(bx+measure(bossText,1,.5)<actionX-4)line(bossText,bx,y+11,nameWidth,ice);
    else line(bossText,tx+nameWidth-measure(bossText,1),y+10,0,ice);
    line(mentor?'Чайная · '+targetJob.company:'Вакансия · '+grade,tx,y+23,nameWidth);
  }else if(tall){
    line(mentor?'Чайная · '+targetJob.company:'Босс · '+boss,tx,y+22,nameWidth,ice);
    line(mentor?'Практика без таймера':'Вакансия · '+grade,tx,y+34,nameWidth);
    py=y+46;
  }else{
    line(mentor?'Чайная · '+targetJob.company:boss+' · '+grade,tx,y+23,nameWidth);
  }
  const skillTitle=(mentor?'Уроки':'Навык')+' · '+skill.name;
  const skillText=measure(skillTitle,1,.5)+72<=nameWidth?skillTitle:skill.name;
  line(skillText,px,py,nameWidth,ice);
  const xx=px+measure(skillText,1,.5)+8;
  for(let i=0;i<skill.required;i++){
    rect(xx+i*10,py,9,8,ink);
    rect(xx+i*10+1,py+1,7,6,i<skill.level?mint:'#505e85');
  }
  const level=skill.level+'/'+skill.required;
  line(!mentor&&xx+87<tx+nameWidth?'Ур. '+level:level,xx+34,py,50,mint);
  let help=description;
  if(tall&&mentor&&!info.repeat)help='Один урок даёт один уровень навыка';
  if(locked&&measure(help,1,.5)> (tall?w-20:nameWidth))help='Пройди офис '+(selection-1)+' · '+companies[selection-2].company;
  if(!tall&&measure(help,1)>nameWidth)help=locked?'Сначала пройди офис '+(selection-1):mentor?'Занимайся без таймера':'Пройди три урока';
  line(help,tall?x+10:tx,y+(tall?61:47),tall?w-20:nameWidth,locked?'#ffb194':paper);
  if(own){
    // The desk is always open. The interview can be taken again for a better result.
    // Two buttons, one size of letters.
    const left=tall?w-24-buttonW:buttonW,letters=measure(cta,1.5,.5)<buttonW-10&&measure('Повторить',1.5,.5)<left-10?1.5:1.25;
    if(tall){
      action('visit',cta,actionX,actionY,buttonW,true,cta,25,letters);
      action('rematch','Повторить',actionX+buttonW+6,actionY,left,false,'Повторить собеседование',25,letters);
      if(measure(heading,size,.5)+measure(status,1,.5)+7<right-tx)label(status,right,y+10,col,1,'right',.5);
    }else{
      action('visit',cta,actionX,y+6,buttonW,true,cta,25,letters);
      action('rematch','Повторить',actionX,y+h-31,left,false,'Повторить собеседование',25,letters);
    }
    return;
  }
  if(!tall)label(status,actionX+buttonW/2,y+11,col,1,'center',.5);
  else if(measure(heading,size,.5)+measure(status,1,.5)+7<right-tx)label(status,right,y+10,col,1,'right',.5);
  else if(locked)label(status,right,y+34,col,1,'right',.5);
  action(locked?'prerequisite':'visit',cta,actionX,actionY,buttonW,!locked);
}
function cityUI(){
  if(SkillMap.open){SkillMap.draw();return;}
  if(careerOpen){Career.card();return;}
  if(Workshop.directory){Workshop.list();return;}
  if(Atlas.open){Atlas.draw();return;}
  if(Harbour.open){Harbour.draw();return;}
  const {world:layout,view}=CityCamera;
  if(Guide.touring){Guide.ui(blocks(W,H,layout,view),layout,view);return;}
  ctx.save();ctx.beginPath();ctx.rect(0,0,W,layout.dock);ctx.clip();
  const points=blocks(W,H,layout,view);
  for(const [n,b] of points.entries()){
    if(!mapTargetVisible(b))continue;
    const info=mapInfo(save,n);
    // The tea house gets its sign only when there is something to repeat.
    const training=trainingRoom(n),badge=training||info.repeat?practiceBadge(n,b,view.scale,W,layout.dock):null;
    mapMarker(n,b,info,view.scale,badge);
    const accessible=info.state==='ferry'?[info.title,info.description]:training?['Тренажёр',info.title,info.grade,info.status,info.description]:[info.title,info.boss,info.grade,info.skill.name,info.skill.level+' из '+info.skill.required,info.status,info.description].filter(Boolean);
    target('place'+n,accessible.join('. '),b.left,b.top,b.right-b.left,b.bottom-b.top);
    if(training||!n)bindPracticeBadge(controls.get('place'+n),b,badge);
  }
  if(Guide.lit&&mapTargetVisible(points[Guide.lit]))Guide.sign(Guide.lit,points[Guide.lit],view.scale,layout.dock,points);
  ctx.restore();
  arcadeSign(Pastimes.entrance(layout,view));
  CitySecrets.controls(layout,view);
  Guide.pointer(points,layout,view);
  CityCamera.controls();
  Atlas.shortcut(layout);
  mapHeader();
  skillsButton(layout);
  Cabinet.button(layout);
  vacancyCard(mapInfo(save,selection),layout);
  Workshop.shortcut();
  if(Guide.note||Guide.leaving)used.clear();
  if(Guide.note)Guide.card();
}
