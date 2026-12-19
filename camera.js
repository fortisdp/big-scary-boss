'use strict';

// The map has its own pixel grid. Only the world moves, the header and card
// stay on the UI grid. All pointer hits use the same projection as the art.
const CityCamera=(()=>{
  const min=.75,max=2.5;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function expand(l){
    const padX=Math.max(l.plan==='narrow'?208:149,Math.ceil(l.width*.2)),padY=Math.max(120,Math.ceil(l.bottom*.2));
    return {...l,padX,padY,viewWidth:l.width,viewBottom:l.bottom,
      width:l.width+2*padX,height:l.height+2*padY+Math.ceil((l.height-l.bottom)/3),
      bottom:l.bottom+2*padY,ox:l.ox+padX,oy:l.oy+padY,
      bridgeX:l.bridgeX+padX,bridgeY:l.bridgeY+padY};
  }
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
  function prepare(layout){
    const next=expand(layout);
    if(!world||world.viewWidth!==next.viewWidth||world.viewBottom!==next.viewBottom||
       world.plan!==next.plan||world.scale!==next.scale)view=project(next);
    world=next;
    return world;
  }
  function move(factor,x=W/2,y=world.dock/2,dx=0,dy=0){
    view=around(world,view,factor,x,y,dx,dy);
    dirty=true;hover='';tapped=-1;
  }
  function reveal(n){
    const b=blocks(W,H,world,view)[n];
    if(b.x<30||b.x>W-30||b.y>world.dock-6||b.top<34){
      const middle=b.py-towerHeights[n]*.45;
      view=project(world,view.zoom,b.px-W*.5*view.scale,middle-world.dock*.54*view.scale);
      dirty=true;
    }
  }
  function command(id){
    if(id==='centerMap'){view=project(world);dirty=true;hover='';tapped=-1;}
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
    // On the square map the bridge runs along the lower right corner.
    const y=world.dock-30,x=world.plan==='square'?6:W-93;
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
  function enabled(){return mode==='lobby'&&!careerOpen&&!Volume.open;}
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
  return {expand,project,around,prepare,command,key,controls,bind,cancel,reveal,
    get world(){return world;},get view(){return view;},get moving(){return pointers.size>0;}};
})();
if(typeof module!=='undefined')module.exports=CityCamera;
