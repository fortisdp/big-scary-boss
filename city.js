'use strict';

let tapped=-1;
const cityBosses=['Мастер Ли','Усач','Кот','Мадам Воронка','Аналитик','Брокер Бык','Граф Деньгулов','Робот'];
// Centre of each plot on the street lattice, then offset within its square.
const citySites={
  // Tea house, seven employers, then the three practice rooms.
  wide:[[-4,2,0,3],[-2,2,0,5],[2,-2,0,7],[-3,-1,0,3],
        [1,3,0,5],[-1,1,0,1],[4,0,0,9],[0,0,0,-4],
        [-3,3,0,4],[1,-1,0,3],[3,1,0,-3]],
  square:[[-3,3,0,5],[-1,3,0,4],[2,-2,0,6],[-3,-1,0,6],
          [1,3,0,5],[-1,1,0,5],[3,1,0,-2],[0,0,0,-5],
          [-2,2,0,7],[1,-1,0,2],[2,2,0,4]],
  narrow:[[-1,5,0,3],[1,5,0,2],[-1,-3,0,8],[-2,2,0,6],
          [2,2,0,7],[-2,-2,0,8],[2,-2,0,6],[0,0,0,-6],
          [0,4,0,2],[1,1,0,-4],[-1,1,0,12]]
};
// Roof and entry bounds, in the same units as the painted street grid.
const towerHeights=[78,49,73,94,111,130,151,196,80,89,105];
function practiceShortcut(w){
  return w>=366?{x:w-181,y:6,w:82}:{x:w-93,y:36,w:87};
}
function cityLayout(w,h){
  const tall=h>=410,dock=h-(tall?112:68);
  const ratio=w/dock,plan=ratio>=1.62?'wide':ratio>=1.01?'square':'narrow';
  const [mw,mh]=plan==='wide'?[1160,610]:plan==='square'?[875,692]:[610,930];
  const scale=Math.max(mw/w,mh/dock);
  const width=round(w*scale),height=round(h*scale),bottom=round(dock*scale);
  const pitch=112;
  const ox=round(width/2),oy=round(bottom*.5)+(plan==='narrow'?22:plan==='wide'?42:28);
  const river=plan==='narrow'?7:5;
  const lane=plan==='narrow'?5:-1;
  const bridgeX=ox+(river-lane)*pitch/2,bridgeY=oy+(river+lane)*pitch/4;
  return {width,height,bottom,dock,tall,plan,ox,oy,pitch,river,scale,bridgeX,bridgeY};
}
function blocks(w,h,l=cityLayout(w,h),view={}){
  const {ox,oy,pitch,plan,dock}=l;
  const {scale=l.scale,left:x0=0,top:y0=0}=view;
  return citySites[plan].map(([i,j,sx,sy],n)=>{
    const px=ox+i*pitch+sx,py=oy+j*pitch/2+sy;
    const x=round((px-x0)/scale),y=round((py-y0)/scale);
    const half=(n===1?35:n===7?52:47)/scale;
    const left=Math.max(0,x-(n>=8?half:Math.max(half,Math.min(60/scale,32/scale+12)))),right=Math.min(w,x+half);
    const top=Math.max(0,(py-y0-towerHeights[n])/scale),bottom=Math.min(dock,(py-y0+18)/scale);
    return {i,j,x,y,px,py,left,right,top,bottom};
  });
}
const PracticeRules=typeof module!=='undefined'?require('./practice.js'):Practice;
function districtStatus(s,n){return n>=8?PracticeRules.status(s,n-8):n?Progress.status(s,companies[n-1].id):'mentor';}
function mapInfo(save,n){
  if(n>=8)return PracticeRules.info(save,n-8);
  const state=districtStatus(save,n),job=companies[n-1],study=companies[Progress.ids.indexOf(save.current)];
  const title=n?job.company:'Чайная Мастера Ли';
  const best=n?save.interviews[job.id].bestAccuracy:0;
  const status={mentor:'Наставник',locked:'Закрыто',lessons:'Обучение',interview:'Открыто',passed:'Пройдено'}[state];
  const course=job||study;
  const skill={name:course.topic,...Progress.skill(save,course.id)};
  const description=state==='locked'?'Сначала нужна победа · '+companies[n-2].company:
    state==='lessons'?'Один урок даёт один уровень навыка':
    state==='mentor'?'Уроки и репетиция без таймера':
    state==='interview'?'Можно идти на собеседование':best?'Лучшая точность '+best+'%':'Пройдено в первой версии';
  const grade=job?.role||'',boss=cityBosses[n];
  const action=state==='locked'?'К офису '+(n-1):state==='mentor'||state==='lessons'?'К урокам':state==='passed'?'Повторить':'В офис';
  return {state,title,grade,status,description,action,best,skill,boss};
}
function enterCompany(job){
  const state=Progress.status(save,job.id);
  if(state==='locked'){audio.tone(240,190,.1,.1);return;}
  if(state==='lessons')openSchool(job);
  else startLevel(job);
}
function visit(n){
  selection=n;
  if(n>=8){
    if(districtStatus(save,n)==='locked'){dirty=true;audio.tone(290,220,.16,.08);return;}
    Workshop.enter(n-8);return;
  }
  if(n)enterCompany(companies[n-1]);
  else openSchool(companies[Progress.ids.indexOf(save.current)]);
}
if(typeof module!=='undefined')module.exports={blocks,mapInfo,cityLayout,towerHeights,practiceShortcut};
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
function mapMarker(n,b,state,s){
  const on=n===selection,locked=state==='locked',passed=state==='passed',study=state==='lessons';
  const color=on?gold:passed||(!locked&&!study)?mint:locked?'#b3c1e3':'#ffbd70';
  const h=13,w=passed?21:14;
  const x=round(Math.max(2,b.x-(n===7?41:34)/s-w*.78)),y=round(b.y-towerHeights[n]/s-4);
  if(n>0&&n<8){
    box(x,y+1,w,h,3,ink);box(x+1,y,w-2,h-2,2,color);box(x+2,y+1,w-4,h-4,2,on?'#583129':'#202442');
    label(String(n),x+7,y+2,paper,1,'center',.5);
    if(passed)path(mint,1.5,x+11,y+5,x+13,y+7,x+17,y+3);
  }
  if(on){
    const cy=round(b.y-(towerHeights[n]+(n?0:7))/s)+(reduced.matches?0:round(1.7*Math.sin(clock/260)));
    poly(ink,b.x-8,cy-8,b.x+9,cy-8,b.x,cy+2);
    poly(gold,b.x-5,cy-6,b.x+6,cy-6,b.x,cy);
  }
}
function vacancyCard(info,layout){
  if(info.practice!=null){Workshop.card(info,layout);return;}
  const {title,boss,skill,status,description,grade,state,action:cta}=info;
  const tall=layout.tall,mentor=state==='mentor',locked=state==='locked';
  const w=Math.min(W-10,476),x=round((W-w)/2),y=layout.dock+1,h=H-y-6;
  const col=locked?'#ffaf94':state==='lessons'?gold:mint;
  const picture=49,tx=x+picture+17;
  const right=x+w-10,buttonW=tall?w-18:Math.min(100,round(w*.235));
  const actionX=tall?x+9:right-buttonW,actionY=tall?y+h-32:y+27;
  cityPanel(x,y,w,h,'#8996bb');
  box(x+6,y+5,picture+4,picture+4,3,ink);
  ctx.save();ctx.imageSmoothingEnabled=false;
  if(mentor){
    box(x+8,y+7,picture,picture,2,'#34736b');
    at(x+8+picture/2,y+6+picture/2,()=>{ctx.scale(picture/129,picture/129);masterLi(0);});
  }else{
    const reaction=hover==='place'+selection||tapped===selection;
    const frame=reaction?(clock-portraitTime<320&&!reduced.matches?1:2):0;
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
  if(tall&&mentor)help='Один урок даёт один уровень навыка';
  if(locked&&measure(help,1,.5)> (tall?w-20:nameWidth))help='Пройди офис '+(selection-1)+' · '+companies[selection-2].company;
  if(!tall&&measure(help,1)>nameWidth)help=locked?'Сначала пройди офис '+(selection-1):mentor?'Занимайся без таймера':'Пройди три урока';
  line(help,tall?x+10:tx,y+(tall?61:47),tall?w-20:nameWidth,locked?'#ffb194':paper);
  if(!tall)label(status,actionX+buttonW/2,y+11,col,1,'center',.5);
  else if(measure(heading,size,.5)+measure(status,1,.5)+7<right-tx)label(status,right,y+10,col,1,'right',.5);
  else if(locked)label(status,right,y+34,col,1,'right',.5);
  action(locked?'prerequisite':'visit',cta,actionX,actionY,buttonW,!locked);
}
function cityUI(){
  if(careerOpen){Career.card();return;}
  if(Workshop.directory){Workshop.list();return;}
  const {world:layout,view}=CityCamera;
  ctx.save();ctx.beginPath();ctx.rect(0,0,W,layout.dock);ctx.clip();
  for(const [n,b] of blocks(W,H,layout,view).entries()){
    if(b.left>=b.right||b.top>=b.bottom)continue;
    const info=mapInfo(save,n);
    mapMarker(n,b,info.state,view.scale);
    const accessible=info.practice!=null?[info.title,info.grade,info.status,info.description]:[info.title,info.boss,info.grade,info.skill.name,info.skill.level+' из '+info.skill.required,info.status,info.description].filter(Boolean);
    target('place'+n,accessible.join('. '),b.left,b.top,b.right-b.left,b.bottom-b.top);
  }
  ctx.restore();
  CitySecrets.controls(layout,view);
  CityCamera.controls();
  mapHeader();
  vacancyCard(mapInfo(save,selection),layout);
  Workshop.shortcut();
}
