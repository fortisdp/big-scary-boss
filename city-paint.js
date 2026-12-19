'use strict';

// Local coordinates are measured in map pixels. Streets and roof edges share
// a 2:1 projection. A building's origin is the centre of its footprint.
const CityPaint=(()=>{
  const edge='#14182f',cream='#fff7c9';
  function halo(x,y,r,color,power=1,ratio=1){
    ctx.save();ctx.translate(round(x),round(y));ctx.scale(1,ratio);
    ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=power;
    const light=ctx.createRadialGradient(0,0,0,0,0,r);
    light.addColorStop(0,color+'bb');light.addColorStop(.33,color+'56');light.addColorStop(1,color+'00');
    rect(-r,-r,r*2,r*2,light);ctx.restore();
  }
  function diamond(x,y,r,c){
    const d=r/2;
    poly(c,x-r,y,x,y-d,x+r,y,x,y+d);
  }
  function slab(x,y,r,h,colors,lid=true){
    const [roof,left,right,rim=edge]=colors,d=r/2,b=y-h;
    poly(left,x-r,y,x-r,b,x,b+d,x,y+d);
    poly(right,x,b+d,x+r,b,x+r,y,x,y+d);
    if(lid)diamond(x,b,r,roof);
    path(rim,1,x-r,b,x-r,y,x,y+d,x+r,y,x+r,b);
    path(rim,1,x-r,b,x,b-d,x+r,b,x,b+d,x-r,b);
    line(x,b+d,x,y+d,rim);
  }
  function ribbon(x,y,r,color,h=1){
    for(let j=0;j<h;j++)path(color,1,x-r,y+j,x,y+r/2+j,x+r,y+j);
  }
  function light(x,y,c,r=7){
    rect(x-1,y-1,3,3,c);rect(x,y,1,1,cream);halo(x,y,r,c,.55);
  }
  const brick=['#63648c','#4d5077','#303956'],gravel=['#475878','#303451','#202741'];
  function windowRow(x,y,r,count,rise,windows,random,glow=false){
    const space=(r-3)/count;
    for(const s of [-1,1])for(let j=0;j<count;j++){
      const offset=round(2+space*j),w=Math.max(2,Math.floor(space-1.5));
      const px=x+offset*s,py=y+(r-offset)/2;
      const glass=windows[Math.floor(random()*windows.length)];
      for(let k=0;k<w;k++){
        const a=px+s*k,b=round(py-k/2);
        rect(a,b-1,1,rise+2,edge);rect(a,b,1,rise,glass);
        rect(a,b,1,1,'#fffdef45');
        if(rise>5)rect(a,b+rise-2,1,1,'#11173683');
      }
      if(glow&&glass===windows[0])halo(px+w/2*s,py+rise/2,9,glass,.25);
    }
  }
  function roofVent(x,y,r=5){
    slab(x,y,r,4,['#7c8aa8','#4d5678','#27324f']);
    diamond(x,y-4,r-2,'#30395a');rect(x-1,y-5,3,2,'#a3acba');
  }
  function tree(x,y,r=6,pink=false){
    const leaves=pink?['#5d2856','#a84177','#ea7293','#ffa38a']:['#102941','#164457','#24706c','#459273'];
    oval(x+2,y,r+1,3,'#11193192');rect(x-1,y-10,3,11,edge);
    const b=y-r-4;
    oval(x,b,r+1,r+1,edge);oval(x,b,r,r,leaves[0]);
    for(const [a,d,u] of [[-.35,0,1],[.38,-.28,1],[-.21,-.45,2],[.1,-.65,3]]){
      const h=round(r*(u===3?.38:.64));
      oval(round(x+a*r),round(b+d*r),h,h,leaves[u]);
    }
    rect(x-r+1,b-2,3,2,leaves[2]);rect(x+2,b,2,1,leaves[3]);rect(x-2,b-r,2,1,'#fffcba66');
  }
  function streetLamp(x,y,warm=true){
    const col=warm?'#ffaf5c':'#53eaff';
    halo(x,y,26,col,.47,.49);
    oval(x,y,3,1,edge);rect(x-1,y-13,2,13,edge);rect(x,y-11,1,8,'#737b9c');
    box(x-3,y-16,6,6,1,edge);rect(x-2,y-15,4,4,col);light(x,y-14,col,17);
  }
  function tower(x,y,r,h,rand,tall){
    const material=rand();
    const colors=material<.37?gravel:material<.64?brick:material<.81?
      ['#526a91','#3f507b','#293358']:['#665880','#594168','#352948'];
    const strength=rand();
    const glass=strength>.52?['#ffcf83','#7484aa','#fff1bb','#232e53','#20294a','#2d3964','#42486e']:
      ['#81edff','#5784bd','#91badb','#263154','#273054','#434b6c','#262f51'];
    const rows=Math.floor((h-3)/7);
    diamond(x+4,y+2,r+4,'#1a234793');
    slab(x,y,r,h,colors);
    for(let i=0;i<rows;i++){
      if(strength>.82&&i%3===0)ribbon(x,y-h+3+i*7,r-1,'#8588a5',1);
      windowRow(x,y-h+4+i*7,r,Math.max(2,Math.floor(r/5)),3,glass,rand);
    }
    slab(x,y-h,r+1,2,['#68759a','#303d60','#293253']);
    diamond(x,y-h-2,r-2,colors[0]);
    diamond(x,y-h-2,r-5,'#425077');
    roofVent(x-3,y-h-2,Math.min(7,round(r/3)));
    if(r>19)roofVent(x+7,y-h-3,5);
    if(tall&&rand()>.56){
      rect(x+3,y-h-20,1,14,edge);
      rect(x,y-h-15,8,1,edge);light(x+3,y-h-20,'#ff545c');
    }
    if(tall&&r>21&&strength>.48){
      const c=strength>.84?'#ffab64':'#77e2fe';
      ribbon(x,y-h+2,r,c,1);light(x-r,y-h+1,c,6);
      if(strength>.7)ribbon(x,y-h+6,r,'#89bbfa',1);
      halo(x,y-h+r/2,21,c,.33);
    }
    if(h>37&&strength>.52){
      const clr=strength>.84?'#ff6b72':'#32c5ff';
      rect(x+r-4,y-h+4,2,h-5,clr);
      halo(x+r-2,y-h/2,10,clr,.43,2.8);
      if(h>55){
        box(x-r-2,y-h+8,11,23,2,edge);
        rect(x-r,y-h+10,7,19,clr);
        for(let j=0;j<4;j++)rect(x-r+1,y-h+12+4*j,5-j,2,cream);
      }
    }
  }
  function car(x,y,s,dir,c,bus=false){
    const len=bus?25:15;
    at(x,y,()=>{
      // Flip the road direction while keeping the tyres below the roof.
      ctx.scale(s,1);
      const front=s*dir,head=front===1?len-1:0,tail=len-head-1;
      const h=bus?10:7;
      for(let j=0;j<len;j++){
        const yy=Math.floor(j/2),ends=j<2||j>len-3;
        const top=yy-h+(ends?2:0);
        rect(j,top,1,yy-top+3,edge);
        rect(j,top+1,1,yy-top,c);
        rect(j,top+1,1,2,'#fff2d899');
        if(!ends&&j%5)rect(j,top+3,1,h-5,'#233661');
      }
      for(const dx of [3,len-4])oval(dx,Math.floor(dx/2)+1,2,2,edge);
      const hy=round(head/2);
      rect(tail-1,tail/2-3,3,2,'#ff604c');
      rect(head-1,hy-3,3,2,cream);
      poly('#ffe6a549',head,hy-3,head+16*front,hy+front*8-6,head+14*front,hy+front*7+2,head,hy-1);
      halo(head,hy-2,11,'#ffcc7f',.78);
      halo(tail,tail/2-1,7,'#ff453a',.61);
    });
  }
  function person(x,y,t,coat){
    const step=round(t/215)%2;
    rect(x-1,y-3,1,3-step,edge);rect(x+1,y-3,1,2+step,edge);
    rect(x-1,y-6,3,4,coat);rect(x-1,y-8,3,2,'#ffbe8a');rect(x-1,y-9,3,2,edge);
  }
  return {edge,cream,diamond,slab,ribbon,halo,light,streetLamp,windowRow,roofVent,tree,tower,car,person};
})();
