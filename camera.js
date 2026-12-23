'use strict';

// The map has its own pixel grid. Only the world moves, the header and card
// stay on the UI grid. All pointer hits use the same projection as the art.
const CityCamera=(()=>{
  const min=.75,max=2.5;
  // Training rooms carry a sign above the roof.
  const signed=n=>n>=8&&n<=10||n===12;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function project(world,zoom=1,left=world.padX,top=world.padY){
    zoom=clamp(zoom,min,max);
    return {zoom,scale:world.scale/zoom,
      left:clamp(left,0,world.width-world.viewWidth/zoom),
      top:clamp(top,0,world.bottom-world.viewBottom/zoom)};
  }
  function around(world,v,factor,x,y,dx=0,dy=0){
    const next=clamp(v.zoom*factor,min,max),s=world.scale/next;
    return project(world,next,v.left+x*(v.scale-s)-dx*s,v.top+y*(v.scale-s)-dy*s);
  }
  let world,view;
  const pointers=new Map();
  let dragging=false,blockClick=false;
  function prepare(next){
    if(!world)view=project(next);
    else if(world.viewWidth!==next.viewWidth||world.viewBottom!==next.viewBottom){
      const x=view.left+world.viewWidth/(2*view.zoom),y=view.top+world.viewBottom/(2*view.zoom);
      view=project(next,view.zoom,x-next.viewWidth/(2*view.zoom),y-next.viewBottom/(2*view.zoom));
    }
    world=next;
    return world;
  }
  // The guide flies the camera along a planned route.
  function look({x,y,w}){
    const zoom=world.viewWidth/w;
    view=project(world,zoom,x-w/2,y-world.viewBottom/(2*zoom));
  }
  function move(factor,x=W/2,y=world.dock/2,dx=0,dy=0){
    Guide.interrupt();
    view=around(world,view,factor,x,y,dx,dy);
    // Once the current building has left the frame, let a nearby location
    // take the card. Moving the camera never enters a building.
    const spots=blocks(W,H,world,view);
    if(!mapTargetVisible(spots[selection])){
      let best=Infinity;
      for(const [n,b] of spots.entries()){
        if(!mapTargetVisible(b)||b.x<20||b.x>W-20||b.bottom<53||b.top>world.dock-28)continue;
        const d=Math.hypot(b.x-W/2,(b.bottom+b.top-world.dock)/2);
        if(d<best){selection=n;best=d;}
      }
    }
    dirty=true;hover='';tapped=-1;
  }
  function framed(l,v,n,point){
    // Leave space for roof badges, the header and the bottom card at high zoom.
    // A classroom has a second click target above its roof. Keep the sign
    // below the profile and the entrance clear of the zoom controls.
    const lab=signed(n);
    const zoom=Math.min(v.zoom,lab?l.scale*(l.dock-108)/(point.height+20):l.scale*(l.dock-92)/(point.height+30));
    const s=l.scale/zoom;
    return project(l,zoom,point.px-l.viewWidth/(2*zoom),
      point.py-(point.height-19)/2-(l.dock+(lab?40:23))*s/2+(n===7&&zoom===1?49:0));
  }
  function reveal(n,always=false){
    const b=blocks(W,H,world,view)[n];
    if(always||b.left<5||b.right>W-5||b.bottom>=world.dock-32||b.top<(signed(n)?74:52)){
      view=framed(world,view,n,b);
      hover='';dirty=true;
    }
  }
  function arrive(n){
    view=project(world);
    if(n>1)reveal(n,true);
    dirty=true;
  }
  function command(id){
    if(id==='centerMap'){arrive(0);selection=0;hover='';tapped=-1;}
    else move(id==='zoomIn'?1.25:.8);
  }
  function key(key){
    const delta={w:[0,22],a:[22,0],s:[0,-22],d:[-22,0],
      ц:[0,22],ф:[22,0],ы:[0,-22],в:[-22,0]}[key.toLowerCase()];
    if(delta)move(1,W/2,world.dock/2,...delta);
    else if(['+','=','-','0'].includes(key))command(key==='0'?'centerMap':key==='-'?'zoomOut':'zoomIn');
    else return false;
    return true;
  }
  function controls(){
    const y=world.dock-30,x=W-93;
    const point=blocks(W,H,world,view)[selection];
    if(!mapTargetVisible(point)){
      const bearing=Math.atan2(point.y-point.height/(2*view.scale)-world.dock/2,point.x-W/2);
      // On a narrow screen the skills take the middle of the row.
      const a=round(W/2-43),skills=skillsShortcut(world),b=a<skills.x+skills.w+3?y-29:y;
      cityPanel(a,b,86,25,hover==='locate'?gold:'#bd9570');
      at(a+14,b+12,()=>{
        const dx=Math.cos(bearing),dy=Math.sin(bearing);
        oval(0,0,9,9,ink);
        poly(gold,8*dx,8*dy,-5*dx-4*dy,-5*dy+4*dx,-5*dx+4*dy,-5*dy-4*dx);
      });
      label('Показать',a+53,b+8,paper,1,'center',.5);
      target('locate','Показать на карте · '+mapInfo(save,selection).title,a,b,86,25);
    }
    cityPanel(x,y,87,25,'#7e92ba');
    for(const [id,name,dx,w] of [['zoomOut','Отдалить',0,25],['centerMap','Вернуть исходный вид',25,37],['zoomIn','Приблизить',62,25]]){
      const c=x+dx+round(w/2);
      const limit=id==='zoomOut'&&view.zoom<=min||id==='zoomIn'&&view.zoom>=max;
      if(hover===id)box(x+dx+2,y+3,w-4,19,2,'#405583');
      if(dx)rect(x+dx,y+5,1,15,'#4d6086');
      if(id==='centerMap')label(round(view.zoom*100)+'%',c,y+9,mint,1,'center',.5);
      else{
        rect(c-5,y+11,11,3,limit?'#66799e':paper);
        if(id==='zoomIn')rect(c-1,y+7,3,11,limit?'#66799e':paper);
      }
      target(id,name,x+dx,y,w,25);
    }
  }
  function enabled(){return mode==='lobby'&&!Guide.busy&&!careerOpen&&!Workshop.directory&&!Atlas.open&&!Harbour.open&&!Volume.open;}
  function point(e){
    const r=stage.getBoundingClientRect();
    return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height};
  }
  function gesture(){
    const [a,b]=pointers.values();
    if(!b)return {...a,d:1};
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(3,Math.hypot(a.x-b.x,a.y-b.y))};
  }
  function capture(){
    dragging=blockClick=true;
    stage.classList.add('dragging');
    for(const id of pointers.keys())stage.setPointerCapture(id);
  }
  function cancel(){
    for(const id of pointers.keys())if(stage.hasPointerCapture(id))stage.releasePointerCapture(id);
    pointers.clear();dragging=false;stage.classList.remove('dragging');
  }
  function bind(){
    stage.addEventListener('wheel',e=>{
      if(!enabled()||e.metaKey)return;
      const {x,y}=point(e);if(y>world.dock)return;
      e.preventDefault();
      const amount=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?120:1);
      move(Math.exp(-clamp(amount*(e.ctrlKey?.009:.002),-.34,.34)),x,y);
    },{passive:false});
    stage.addEventListener('pointerdown',e=>{
      if(!pointers.size)blockClick=false;
      if(!enabled()||e.button!==0||pointers.size>=2)return;
      if(e.target!==ui&&!e.target.classList.contains('city-target'))return;
      const p=point(e);
      if(p.y>=world.dock)return;
      Guide.interrupt();
      pointers.set(e.pointerId,p);
      if(pointers.size===2)capture();
    },true);
    window.addEventListener('pointermove',e=>{
      if(!pointers.has(e.pointerId)||!enabled())return;
      const before=gesture(),p=point(e);
      if(!dragging){
        const pixels=stage.getBoundingClientRect().width/W;
        if(Math.hypot(before.x-p.x,before.y-p.y)*pixels<6)return;
        capture();
      }
      pointers.set(e.pointerId,p);
      const after=gesture();
      move(after.d/before.d,before.x,before.y,after.x-before.x,after.y-before.y);
    },true);
    function release(e){
      if(!pointers.delete(e.pointerId))return;
      if(!pointers.size)cancel();
    }
    window.addEventListener('pointerup',release,true);
    window.addEventListener('pointercancel',release,true);
    window.addEventListener('blur',cancel);
    stage.addEventListener('click',e=>{
      if(blockClick&&e.detail>0){e.preventDefault();e.stopPropagation();}
    },true);
  }
  return {arrive,framed,look,project,around,prepare,command,key,controls,bind,cancel,reveal,
    get world(){return world;},get view(){return view;},get moving(){return pointers.size>0;}};
})();
if(typeof module!=='undefined')module.exports=CityCamera;
