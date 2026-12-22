'use strict';

// A detective's study on a rainy evening: window, desk lamp, case files and the cat.
const BureauArt=(()=>{
  const {halo}=CityPaint;
  const edge='#14132a',brass='#ffbe65';
  let sprite;
  // The wall window, the far edge of the desk and the places of things on it.
  function plan({x,y,cx,cy,scale,side}){
    const width=side?x+8:W,desk=round(cy+55*scale)-13,floor=side?H:y+12;
    const half=Math.min(round(width/2)-9,side?150:148);
    const base=side?Math.min(floor-10,desk+round((floor-desk)*.62)):y-5;
    const size=side?Math.min(1.05,width/165):Math.max(.62,Math.min(1.05,(y-31)/88));
    return {width,desk,floor,half,top:side?39:35,sill:desk-9,base,size,cx};
  }
  function folder(x,y,w,h,c,papers=false){
    if(papers){box(x+4,y-4,w-9,h,1,edge);rect(x+5,y-3,w-11,h-2,'#fff3d4');rect(x+8,y-1,w-20,1,'#c79a86');}
    box(x-1,y-1,w+2,h+2,2,edge);rect(x,y+2,w,h-2,c);rect(x,y,round(w*.42),3,c);
    rect(x,y+3,w,1,'#fff2c066');rect(x,y+h-2,w,2,'#00000026');
  }
  function backdrop(view){
    const p=plan(view),{cx,half,top,sill,desk,width}=p,r=rng(7407);
    rect(0,0,W,H,'#2c2743');
    for(let a=0;a<W;a+=16){rect(a,0,1,desk,'#231f38');rect(a+1,0,1,desk,'#373052');}
    rect(0,desk-34,W,3,'#3d3457');rect(0,desk-31,W,34,'#262039');
    // Night street behind the glass.
    box(cx-half-5,top-5,2*half+10,sill-top+10,2,edge);
    box(cx-half-4,top-4,2*half+8,sill-top+8,2,'#6d4552');
    const h=sill-top;
    ['#172043','#1f2b52','#2a3862','#3a4670','#51537c'].forEach((c,i)=>rect(cx-half,top+round(h*i/5),2*half,Math.ceil(h/5),c));
    ctx.save();ctx.beginPath();ctx.rect(cx-half,top,2*half,h);ctx.clip();
    for(let j=0;j<2;j++)for(let a=cx-half;a<cx+half;){
      const w=round(12+r()*17),d=round(h*(.2+r()*.34)*(j?.75:1.15)),c=j?'#1b2142':'#273058';
      rect(a,sill-d,w,d,c);rect(a,sill-d,1,d,'#48548066');
      if(r()<.3)rect(a+round(w/2),sill-d-7,1,7,c);
      for(let v=4;v<d-3;v+=6)for(let u=3;u<w-3;u+=5)if(r()>.56)rect(a+u,sill-d+v,2,3,r()>.35?'#ffc978':'#8fb6d8');
      a+=w+1;
    }
    for(const s of [-1,1]){halo(cx+s*half*.6,sill-6,27,'#ff9f5c',.38);rect(cx+s*half*.6,sill-15,1,15,edge);rect(cx+s*half*.6-2,sill-18,5,4,'#ffd48c');}
    ctx.restore();
    // The desk with a reading mat.
    rect(0,desk,W,H-desk,'#4d2c3c');rect(0,desk,W,2,'#c47758');rect(0,desk+2,W,2,'#7f4650');
    for(let i=0;i<50;i++)rect(r()*width,desk+6+r()*(H-desk),10+r()*32,1,i%3?'#432536':'#613747');
    // Files wait in front of the lamp where the desk is deep enough.
    if(view.side&&H-p.base>58)for(const [i,c] of ['#4f7468','#a85f58','#bd8850'].entries())
      folder(round(width*.24)+i*4,p.base+22+i*5,round(width*.44),21,c,i===2);
  }
  // Curtains and bars are painted again in front of the rain.
  function frame({cx,half,top,sill}){
    for(const a of [cx-round(half/3),cx+round(half/3)]){rect(a-1,top,4,sill-top,edge);rect(a,top,2,sill-top,'#80505a');}
    const v=top+round((sill-top)*.34);
    rect(cx-half,v-1,2*half,4,edge);rect(cx-half,v,2*half,2,'#80505a');
    for(const s of [-1,1])at(cx+s*half,top-3,()=>{
      for(let k=0;k<4;k++){
        const h=sill-top+3-k*k*2;
        rect(-4+k*4,0,4,h,['#9c4350','#7f3547','#a94c55','#742f42'][k]);
        rect(-4+k*4,h-2,4,2,'#d98a62');
      }
    },s>0);
    box(cx-half-9,top-8,2*half+18,5,2,edge);rect(cx-half-7,top-7,2*half+14,2,'#cf8559');
    box(cx-half-7,sill,2*half+14,6,1,edge);rect(cx-half-6,sill+1,2*half+12,3,'#a4615a');
  }
  function rain({cx,half,top,sill},t){
    const w=2*half,h=sill-top;
    ctx.save();ctx.beginPath();ctx.rect(cx-half,top,w,h);ctx.clip();
    for(let i=0;i<Math.round(w/3.4);i++){
      const f=(t*(.13+i%5*.016)+i*61.7)%(h+14),a=((Math.sin(i*12.9898)*43758.5453%1+1)*w+f*.16)%w;
      rect(cx-half+a,top+f-10,1,4+i%3*2,i%3?'#8ba9d755':'#c2d9f377');
    }
    // Slow drops slide down the glass.
    for(let i=0;i<13;i++){
      const f=(t*(.0045+i%4*.002)+i*37)%h,a=((Math.sin(i*78.233)*24634.6345%1+1)*w)%w,u=round(1.4*Math.sin(f/7+i));
      rect(cx-half+a+u,top+f-7,1,7,'#a8c7ee40');rect(cx-half+a+u,top+f,2,2,'#d5e8ffaa');
    }
    ctx.restore();
  }
  function lampSpot(view){
    const p=plan(view);
    return {x:view.side?round(p.width*.2):Math.max(25,round(W*.12)),y:p.base-2,size:p.size};
  }
  function lamp(view,on){
    const {x,y,size}=lampSpot(view),h=round(43*size);
    if(on){halo(x+7,y-h+12,round(84*size),'#ffb357',.62);halo(x+8,y-1,round(44*size),'#ffd48a',.5,.32);}
    oval(x,y,11,4,edge);oval(x,y-1,9,3,'#c0804c');
    path(edge,4,x,y-2,x-5,y-round(h*.5),x+3,y-h+4);path('#e0a45d',2,x,y-2,x-5,y-round(h*.5),x+3,y-h+4);
    poly(edge,x-2,y-h-3,x+11,y-h-3,x+21,y-h+12,x-10,y-h+12);
    poly('#347a72',x-1,y-h-1,x+10,y-h-1,x+18,y-h+10,x-7,y-h+10);
    poly('#5fb39b',x,y-h-1,x+4,y-h-1,x+2,y-h+10,x-7,y-h+10);
    rect(x-5,y-h+11,21,2,on?'#fff3b8':'#58566f');
    if(hover==='inq-lamp')spark(x+19,y-h-5,paper,3);
    return {x:Math.max(0,x-15),y:y-h-7,w:38,h:h+10};
  }
  function animate(t,view,options){
    const {cx,cy,scale,side}=view,p=plan(view),{on}=options;
    rain(p,t);frame(p);
    if(!sprite){sprite=document.createElement('canvas');sprite.width=166;sprite.height=136;}
    const dest=ctx;
    ctx=sprite.getContext('2d');ctx.clearRect(0,0,166,136);
    at(83,66,()=>masterLi(t,{...options,desk:(p.desk-cy)/scale}));
    ctx=dest;ctx.imageSmoothingEnabled=false;
    ctx.drawImage(sprite,round(cx-83*scale),round(cy-66*scale),round(166*scale),round(136*scale));
    if(!on)rect(0,0,W,H,'#0a0d2a78');
    const hit=lamp(view,on);
    target('inq-lamp',on?'Приглушить лампу':'Зажечь лампу',hit.x,hit.y,hit.w,hit.h);
    TeaCat.draw({x:side?round(p.width*.68):W-round(42*p.size),y:p.base,size:p.size});
  }
  // Magnifying glass over a sheet of evidence.
  function emblem(x,y){
    at(x,y,()=>{
      box(-13,-15,19,27,2,'#8e6a63');box(-12,-14,17,25,1,'#fff1cd');
      for(let i=0;i<5;i++)rect(-9,-10+i*4,i%2?8:11,1,'#c08a78');
      line(8,7,15,15,edge,6);line(8,7,15,15,'#c9743f',3);
      oval(3,0,10,10,edge);oval(3,0,9,9,brass);oval(3,0,6,6,'#79c8dd');
      rect(-1,-3,3,2,'#f1ffff');rect(-1,-1,1,2,'#f1ffff');
    });
  }
  return {backdrop,animate,emblem,folder};
})();
