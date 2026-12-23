'use strict';

// The desk stays the player's own after the sketches: one per company, reached from the
// map or from the desk next door. The interview and the sketches can be opened again.
const Desk=(()=>{
  let job;
  const view=document.createElement('canvas');view.width=640;view.height=270;
  const mine=()=>companies.filter(c=>save.interviews[c.id].passed);
  const accuracy=()=>save.interviews[job.id].bestAccuracy;
  function open(company){
    job=company;selection=job.index+1;audio.stopVoice();changeMode('desk');
    audio.tone(392,523,.22,.08);audio.tone(659,659,.3,.05,.1);
  }
  const mail=()=>Work.waiting(job.index),alone=()=>!mail()&&Solo.left(job.index)>0;
  function description(){
    return 'Рабочее место. '+job.company+'. '+job.role+'.'+(accuracy()?' Лучшая точность собеседования '+accuracy()+'%.':'')+(mail()?' Новых писем: '+mail()+'.':'');
  }
  function step(by){
    const list=mine(),i=list.indexOf(job);
    if(list.length>1)open(list[(i+by+list.length)%list.length]);
  }
  function chooseItem(id){
    if(id==='desk-map')changeMode('lobby');
    else if(id==='desk-next'){changeMode('lobby');Guide.show(Guide.goal());}
    else if(id==='desk-work'||id==='desk-laptop')Work.open(job);
    else if(id==='desk-again')startLevel(job);
    else if(id==='desk-story'){const own=job;Hiring.start(own,{again:true,onEnd:()=>open(own)});}
    else if(id==='desk-left')step(-1);
    else if(id==='desk-right')step(1);
  }
  function keypress(key){
    if(key==='Escape')choose('desk-map');
    else if(key==='ArrowLeft')choose('desk-left');
    else if(key==='ArrowRight')choose('desk-right');
    else if(['Enter',' '].includes(key))choose(mail()||alone()?'desk-work':Guide.goal()?'desk-next':'desk-map');
    else return false;
    return true;
  }
  // The picture fills the window. On a tall phone it keeps the desk and the hero whole.
  // A narrow window has no place for all the buttons in two rows.
  function layout(){
    const tall=H>W*1.24||W<400,h=tall?106:64,w=Math.min(W-10,tall?440:500),x=round((W-w)/2),y=H-h-5;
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
  // The room of a company at any size. The screen of its computer stands over the same room.
  function paint(company,t,left,top,scale,look){
    const previous=ctx;
    ctx=view.getContext('2d');ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(Workplaces.margin,0);
    Workplaces.draw(company.art,t,{rank:company.index+1,...look});ctx.restore();ctx=previous;
    ctx.imageSmoothingEnabled=false;ctx.drawImage(view,left,top,round(640*scale),round(270*scale));
  }
  function art(t){const {left,top,scale}=layout();paint(job,t,left,top,scale);}
  function ui(){
    const {tall,x,y,w,h,top,left,scale}=layout(),next=Guide.goal(),best=accuracy(),letters=mail();
    const role='Рабочее место · '+job.role,result=best?'Лучшая точность '+best+'%':'Собеседование пройдено';
    const plate=round(Math.max(measure(job.company,1.5,.5),measure(role,1,.5),measure(result,1,.5)))+24;
    const py=tall&&top>62?Math.min(top-56,round(top*.5)-16):7;
    cityPanel(7,py,plate,49,stageColors[job.art]);
    label(job.company,19,py+8,gold,1.5,'left',.5);label(role,19,py+23,paper,1,'left',.5);label(result,19,py+35,mint,1,'left',.5);
    soundControl(W-33,py,audio.muted);
    if(mine().length>1){
      const v=tall?round(H*.36):round(H*.42);
      Learn.button('desk-left','',7,v,25,34,false,'Предыдущее рабочее место',-1);
      Learn.button('desk-right','',W-32,v,25,34,false,'Следующее рабочее место',1);
    }
    cityPanel(x,y,w,h,'#8996bb');
    const buttons=[['desk-again','Ещё раз к боссу'],['desk-story','Как меня взяли'],['desk-map','На карту'],next?['desk-next','К уровню '+next]:null].filter(Boolean);
    const cols=2,gx=tall?x+9:x+w-9-264,gw=tall?w-18:264,gy=tall?y+45:y+7,bw=(gw-6)/cols;
    const size=buttons.every(([,caption])=>measure(caption,1.5,.5)<bw-10)?1.5:1.25;
    buttons.forEach(([id,caption],i)=>{
      const wide=i===buttons.length-1&&buttons.length%2===1;
      action(id,caption,round(gx+(i%2)*(bw+6)),gy+(i>>1)*(tall?29:26),round(wide?gw:bw),!letters&&!alone()&&id===(next?'desk-next':'desk-map'),caption,25,size);
    });
    // The computer is the main thing here while it has something new.
    const cw=tall?w-18:w-264-26,ch=tall?33:51;
    Learn.button('desk-work','За компьютер',x+9,y+7,cw,ch,letters>0||alone(),'За компьютер'+(letters?'. Новых писем: '+letters:''),1);
    if(letters)Learn.count(x+cw+5,y+9,letters);
    const lx=left+(209+Workplaces.margin)*scale,ly=top+139*scale;
    target('desk-laptop','Сесть за компьютер',round(lx),round(ly),round(62*scale),round(Math.min(36*scale,y-ly-2)));
    // The letter hangs at the corner of the screen and keeps off the face.
    if(letters)Learn.mail(round(lx+64*scale),round(ly-(reduced.matches?0:2.5*Math.abs(Math.sin(clock/370)))),hover==='desk-laptop'?paper:gold);
  }
  return {open,description,backdrop,art,paint,ui,chooseItem,keypress,get job(){return job;}};
})();
