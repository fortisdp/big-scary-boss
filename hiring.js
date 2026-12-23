'use strict';

// The boss said yes. Five pages of a sketchbook follow: the handshake, the desk, the agency,
// the first task and an evening some time later. Then the camera shows the way on (guide.js).
const Hiring=(()=>{
  const slate='#46406b',wood=['#4a2b3a','#33213a','#231a33'];
  let job,next,index=0,entered=0,replay=false,late=false,back=null,shots=[],seen=null;
  const pages=new Map(),snapshot=document.createElement('canvas');
  const elapsed=()=>clock-entered,last=()=>index===shots.length-1;
  const shot=()=>shots[index];
  // Drawing takes the first two seconds of a page.
  const pencil=820,brush=[640,1900];
  function progress(){
    if(reduced.matches)return 2;
    const t=elapsed();
    return t<brush[0]?Math.min(1,t/pencil):t<pencil?t/pencil:1+between(t,...brush);
  }
  // The pages open by themselves once per company. Those who were hired before the pages
  // existed see them after their next successful interview there.
  const store='boss-album-v1';
  function albums(){
    if(!seen){
      let data=null;
      if(!save.playtest)try{data=JSON.parse(localStorage.getItem(store));}catch{}
      seen=new Set(Array.isArray(data)?data:[]);
    }
    return seen;
  }
  function remember(id){
    if(albums().has(id))return;
    seen.add(id);
    if(!save.playtest)try{localStorage.setItem(store,JSON.stringify([...seen]));}catch{}
  }
  const due=({promoted,job:{id}})=>promoted||!albums().has(id);
  function description(){
    return 'Тебя взяли на работу. Рисунок '+(index+1)+' из '+shots.length+'. '+shot().title+'. '+shot().text;
  }
  function open(i){
    index=i;entered=clock;hover='';
    changeMode('hired');
    if(i===0&&!replay)audio.reward(true);
    if(i===0)audio.mumble(job.art,5,1,.5);
  }
  // `onEnd` runs instead of the map when the pages are opened again from the desk.
  // `old` marks a company that was won some time ago: its victory opens nothing new.
  function start(company,{again=false,onEnd=null,old=false}={}){
    job=company;replay=again;back=onEnd;late=old;pages.clear();remember(job.id);
    const goal=HiringStory.goal(save,companies);
    next=again?companies[job.index+1]:goal;
    shots=HiringStory.shots(job,next);
    open(0);
  }
  function finish(){
    audio.stopVoice();
    if(back){back();return;}
    // The page stays for a moment over the map, while the camera leaves the office.
    const page=document.querySelector('#scene'),text=document.querySelector('#ui');
    snapshot.width=text.width;snapshot.height=text.height;
    const c=snapshot.getContext('2d');c.imageSmoothingEnabled=false;
    c.drawImage(page,0,0,snapshot.width,snapshot.height);c.drawImage(text,0,0);
    Guide.tour(job.index+1,next?next.index+1:0,snapshot,{late});
  }
  function forward(){if(last())finish();else open(index+1);}
  function chooseItem(id){
    if(id==='hired-skip')finish();
    else if(id==='hired-prev'&&index>0)open(index-1);
    else if(id==='hired-next'||id==='hired-page'){
      // The first tap completes the drawing, the second one turns the page.
      if(id==='hired-page'&&progress()<2){entered=clock-brush[1];dirty=true;}
      else forward();
    }
  }
  function keypress(key){
    if(key==='Escape')choose('hired-skip');
    else if(['ArrowRight','Enter',' '].includes(key))choose('hired-next');
    else if(['ArrowLeft','Backspace'].includes(key))choose('hired-prev');
    else return false;
    return true;
  }
  let heard=0;
  function update(){
    const t=elapsed(),was=heard;heard=t;
    // Quick pencil strokes, then a softer brush.
    const each=t<pencil?92:t<brush[1]?168:0;
    if(each&&Math.floor(was/each)!==Math.floor(t/each)){
      if(t<pencil)audio.tone(2300+900*Math.random(),1500,.07,.045,0,'noise');
      else audio.tone(620+260*Math.random(),420,.15,.05,0,'noise');
    }
    if(t>brush[1]+500&&!last()&&!pages.has(key(index+1)))page(index+1);
    if(!reduced.matches&&t>=shot().duration)forward();
  }

  // ---------- The page ----------
  function layout(){
    const tall=H>W*1.24,w=Math.min(W-(tall?12:14),tall?440:566),x=round((W-w)/2);
    const tw=tall?w-26:w-84,size=1.5,lineH=14;
    const rows=Math.max(...shots.map(s=>wrap(s.text,tw,size).length));
    const words=(tall?24:19)+rows*lineH,header=tall?38:4,footer=tall?42:4;
    const ph=Math.min(252,H-header-footer-words-24),h=ph+words+24;
    const free=H-header-footer-h,badge=tall&&free>=96;
    const y=badge?header+78+round((free-78)*.42):header+round(free*(tall?.4:.5));
    return {tall,w,x,y,h,ph,pw:w-20,px:x+10,py:y+14,words,tw,size,lineH,badge,header};
  }
  function key(i){const {pw,ph}=layout();return [i,pw,ph].join();}
  function page(i){
    const id=key(i);
    if(!pages.has(id)){
      const {pw,ph}=layout(),kind=shots[i].kind;
      const base=kind==='work'?HiringWork.top(job):kind==='later'?18:26,top=Math.max(0,Math.min(270-ph,round(base-(ph-196)*.36)));
      pages.set(id,HiringArt.sketch(kind,job,next&&next.index+1,240-round(pw/2),top,pw,ph));
    }
    return pages.get(id);
  }
  function backdrop(){
    const g=ctx.createLinearGradient(0,0,0,H);
    wood.forEach((c,i)=>g.addColorStop(i/2,c));rect(0,0,W,H,g);
    const rand=rng(311);
    for(let y=-6;y<H;y+=34){
      rect(0,y,W,2,'#1c152b');rect(0,y+2,W,1,'#6b4150');
      for(let i=0;i<W/17;i++)rect(rand()*W,y+6+rand()*25,8+rand()*42,1,rand()<.6?'#2b1c33':'#583545');
    }
    CityPaint.halo(W*.5,H*.36,Math.max(W,H)*.62,'#ffb066',.5);
    const {x,y,w,h,pw,ph,px,py}=layout();
    // The pad: a few sheets, the top one is in use.
    box(x+3,y+7,w,h,5,'#0f0b1fa8');
    for(const [d,c] of [[5,'#a98b72'],[3,'#d3b793'],[1,'#e7d2ab']]){box(x,y+d,w,h,4,'#4b3346');box(x+1,y+d,w-2,h-1,4,c);}
    box(x,y,w,h,4,'#4b3346');box(x+1,y+1,w-2,h-2,3,'#f6e8c9');
    for(let i=0;i<w*h/240;i++)rect(x+3+rand()*(w-7),y+3+rand()*(h-6),2,1,rand()<.5?'#fbf1d8':'#eddcb8');
    for(let u=x+12;u<x+w-9;u+=11){
      rect(u-1,y+4,4,4,'#4b3346');
      rect(u,y-4,2,10,'#17142c');rect(u,y-4,1,9,'#c9c3d8');rect(u+1,y-3,1,2,'#fffdf0');
    }
    // A pencil frame, drawn by hand: the lines overshoot at the corners.
    for(const [a,b,c,d] of [[-5,-3,pw+4,-3],[-3,-1,pw+2,-1],[-3,-6,-3,ph+5],[-1,-2,-1,ph+2],[-6,ph+2,pw+5,ph+2],[-2,ph,pw+1,ph],[pw+2,-5,pw+2,ph+6],[pw,-1,pw,ph+1]])
      line(px+a,py+b,px+c,py+d,a+b<-6?'#8a7d93':'#cdbda4');
  }
  function art(){
    const {px,py}=layout();
    ctx.drawImage(page(index).at(progress()),px,py);
  }
  // The employee pass lies above the pad on a tall phone.
  function pass(){
    const {y,header}=layout(),w=Math.min(W-40,250),h=62,x=round((W-w)/2),top=round((header+y-6-h)/2)+2;
    rect(x+w/2-13,top-22,26,26,'#17142c');rect(x+w/2-10,top-24,20,27,'#c9503f');rect(x+w/2-4,top-24,3,27,'#ff8d63');
    box(x+2,top+4,w,h,6,'#0f0b1f90');box(x,top,w,h,6,'#17142c');box(x+2,top+2,w-4,h-4,5,'#f3efe2');
    box(x+2,top+2,w-4,15,5,'#2f7784');rect(x+2,top+11,w-4,6,'#2f7784');box(x+w/2-12,top+4,24,5,2,'#17142c');
    box(x+9,top+21,34,34,3,'#17142c');ctx.imageSmoothingEnabled=false;ctx.drawImage(Career.image(job.index+1),x+11,top+23,30,30);
    label('ПРОПУСК СОТРУДНИКА',x+51,top+22,'#7a6f86',1,'left',.5);
    const fit=(text,y,c)=>label(text,x+51,y,c,measure(text,1.5,.5)<=w-60?1.5:1,'left',.5);
    fit(job.company,top+33,slate);fit(job.role,top+46,'#b03f35');
  }
  function ui(){
    const L=layout(),{tall,x,y,w,h,px,py,pw,ph,tw,size,lineH}=L,{title,text,duration}=shot();
    target('hired-page',last()?'Закрыть альбом':'Следующий рисунок',px,py,pw,ph);
    if(L.badge)pass();
    // Words are written under the picture. They appear together with the colours.
    const cx=round(W/2),age=reduced.matches?1e4:elapsed(),top=py+ph+(tall?9:7);
    label(title,cx,top,'#b03f35',1,'center',.5);
    ctx.save();ctx.globalAlpha=between(age,240,760);
    const rows=balanced(text,tw,size),space=y+h-9-(top+10);
    const start=top+11+Math.max(0,round((space-rows.length*lineH)/2));
    rows.forEach((row,i)=>richLabel(row,cx,start+i*lineH,ink,size,'center',.5));
    ctx.restore();
    const n=shots.length,unit=Math.min(26,round((w-40)/n)),from=round(cx-unit*n/2);
    for(let i=0;i<n;i++){
      rect(from+i*unit+2,y+h-7,unit-4,2,i<index?'#d9623f':'#d8c39c');
      if(i===index)rect(from+i*unit+2,y+h-7,(unit-4)*(reduced.matches?1:Math.min(1,elapsed()/duration)),2,'#d9623f');
    }
    const caption=last()?back?'Готово':'На карту':'Дальше';
    if(tall){
      const by=Math.min(H-36,y+h+12);
      if(index)Learn.button('hired-prev','Назад',x+4,by,88,29,false,'Предыдущий рисунок',-1);
      Learn.button('hired-next',caption,x+w-116,by,112,29,true,caption,1);
    }else{
      const by=py+ph+round((y+h-py-ph)/2)-15;
      if(index)Learn.button('hired-prev','',x+8,by,24,29,false,'Предыдущий рисунок',-1);
      Learn.button('hired-next','',x+w-37,by,29,30,true,caption,1);
    }
    Learn.button('hired-skip','Пропустить',W-121,7,83,25,false,'Пропустить рисунки');
    soundControl(W-33,7,audio.muted);
  }
  return {start,due,description,backdrop,art,ui,update,chooseItem,keypress,get job(){return job;}};
})();
