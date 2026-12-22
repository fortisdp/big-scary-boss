'use strict';

// The desk stays the player's own after the sketches: one per company, reached from the
// map or from the desk next door. The interview and the four pages can be opened again.
const Desk=(()=>{
  let job;
  const view=document.createElement('canvas');view.width=640;view.height=270;
  const mine=()=>companies.filter(c=>save.interviews[c.id].passed);
  const accuracy=()=>save.interviews[job.id].bestAccuracy;
  function open(company){
    job=company;selection=job.index+1;audio.stopVoice();changeMode('desk');
    audio.tone(392,523,.22,.08);audio.tone(659,659,.3,.05,.1);
  }
  function description(){
    return 'Рабочее место. '+job.company+'. '+job.role+'.'+(accuracy()?' Лучшая точность собеседования '+accuracy()+'%.':'');
  }
  function leave(){changeMode('lobby');CityCamera.reveal(selection);}
  function step(by){
    const list=mine(),i=list.indexOf(job);
    if(list.length>1)open(list[(i+by+list.length)%list.length]);
  }
  function chooseItem(id){
    if(id==='desk-map')leave();
    else if(id==='desk-next'){changeMode('lobby');Guide.show(Guide.goal());}
    else if(id==='desk-again')startLevel(job);
    else if(id==='desk-story'){const own=job;Hiring.start(own,{again:true,onEnd:()=>open(own)});}
    else if(id==='desk-left')step(-1);
    else if(id==='desk-right')step(1);
  }
  function keypress(key){
    if(key==='Escape')choose('desk-map');
    else if(key==='ArrowLeft')choose('desk-left');
    else if(key==='ArrowRight')choose('desk-right');
    else if(['Enter',' '].includes(key))choose(Guide.goal()?'desk-next':'desk-map');
    else return false;
    return true;
  }
  // The picture fills the window. On a tall phone it keeps the desk and the hero whole.
  function layout(){
    const tall=H>W*1.24,h=tall?106:64,w=Math.min(W-10,tall?440:500),x=round((W-w)/2),y=H-h-5;
    const space=tall?y-4:H,scale=Math.min(Math.max(W/640,space/270),W/246);
    const left=round(W/2-320*scale),ph=round(270*scale);
    const top=tall?Math.max(0,round((space-ph)*.5)):-round(Math.min(18*scale,ph-H+14*scale));
    return {tall,x,y,w,h,scale,left,top,ph};
  }
  function backdrop(){
    const {top,ph}=layout(),tint=stageColors[job.art];
    const g=ctx.createLinearGradient(0,0,0,H);
    g.addColorStop(0,'#14132c');g.addColorStop(.5,'#2b2549');g.addColorStop(1,'#14132c');rect(0,0,W,H,g);
    if(top>0){rect(0,top-2,W,2,tint);rect(0,top+ph,W,2,tint);}
  }
  function art(t){
    const {left,top,scale,ph}=layout(),previous=ctx;
    ctx=view.getContext('2d');ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(Workplaces.margin,0);
    Workplaces.draw(job.art,t,{rank:job.index+1});ctx.restore();ctx=previous;
    ctx.imageSmoothingEnabled=false;ctx.drawImage(view,left,top,round(640*scale),ph);
  }
  function ui(){
    const {tall,x,y,w,h,top}=layout(),next=Guide.goal(),best=accuracy();
    const role='Рабочее место · '+job.role,plate=round(Math.max(measure(job.company,1.5,.5),measure(role,1,.5)))+24;
    const py=tall&&top>50?Math.min(top-44,round(top*.5)-10):7;
    cityPanel(7,py,plate,37,stageColors[job.art]);
    label(job.company,19,py+8,gold,1.5,'left',.5);label(role,19,py+23,paper,1,'left',.5);
    soundControl(W-33,py,audio.muted);
    if(mine().length>1){
      const v=tall?round(H*.36):round(H*.42);
      Learn.button('desk-left','',7,v,25,34,false,'Предыдущее рабочее место',-1);
      Learn.button('desk-right','',W-32,v,25,34,false,'Следующее рабочее место',1);
    }
    cityPanel(x,y,w,h,'#8996bb');
    const buttons=[['desk-again','Ещё раз к боссу'],['desk-story','Как меня взяли'],['desk-map','На карту'],next?['desk-next','К уровню '+next]:null].filter(Boolean);
    const cols=2,gx=tall?x+9:x+w-9-264,gw=tall?w-18:264,gy=tall?y+42:y+7,bw=(gw-6)/cols;
    const letters=buttons.every(([,caption])=>measure(caption,1.5,.5)<bw-10)?1.5:1.25;
    buttons.forEach(([id,caption],i)=>{
      const wide=i===buttons.length-1&&buttons.length%2===1;
      action(id,caption,round(gx+(i%2)*(bw+6)),gy+(i>>1)*(tall?29:26),round(wide?gw:bw),id===(next?'desk-next':'desk-map'),caption,25,letters);
    });
    const room=tall?w-20:w-264-30,tx=x+11;
    const line=(text,y,c)=>label(text,tx,y,c,1,'left',measure(text,1,.5)<=room?.5:0);
    line(best?'Лучшая точность '+best+'%':'Собеседование пройдено',y+(tall?10:13),mint);
    line(next?'Дальше · '+companies[next-1].company:'Пройдены все семь компаний',y+(tall?24:29),ice);
    if(!tall)line('Навык · '+job.topic,y+45,paper);
  }
  return {open,description,backdrop,art,ui,chooseItem,keypress,get job(){return job;}};
})();
