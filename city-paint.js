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
  // Map lettering starts on a whole pixel, so its strokes stay sharp.
  function caption(msg,x,y,c,size=1){label(msg,round(x-measure(msg,size)/2),y,c,size);}
  // Town clocks show the player's own time.
  function hands(x,y,r,c){
    const now=new Date(),minute=now.getMinutes()/60,hour=(now.getHours()%12+minute)/12;
    for(const [q,k] of [[hour,.5],[minute,.82]])
      line(x,y,x+Math.sin(q*2*Math.PI)*r*k,y-Math.cos(q*2*Math.PI)*r*k,c);
  }
  function person(x,y,t,coat){
    const step=round(t/215+x*.37)%2;
    rect(x-1,y-3,1,3-step,edge);rect(x+1,y-3,1,2+step,edge);
    rect(x-1,y-6,3,4,coat);rect(x-1,y-8,3,2,'#ffbe8a');rect(x-1,y-9,3,2,edge);
  }
  // Plot coordinates. u runs down to the right, v down to the left, z is height.
  // A plot spans about 39 units each way from its centre.
  const iso=(u,v,z=0)=>[round(u-v),round((u+v)/2-z)];
  const face=(c,...points)=>poly(c,...points.flatMap(p=>iso(...p)));
  const seam=(c,w,...points)=>path(c,w,...points.flatMap(p=>iso(...p)));
  function block(u,v,z,w,d,h,[roof,left,right,rim=edge]){
    const U=u+w,V=v+d,Z=z+h;
    face(left,[u,V,Z],[U,V,Z],[U,V,z],[u,V,z]);
    face(right,[U,V,Z],[U,v,Z],[U,v,z],[U,V,z]);
    face(roof,[u,v,Z],[U,v,Z],[U,V,Z],[u,V,Z]);
    if(!rim)return;
    seam(rim,1,[u,V,Z],[u,V,z],[U,V,z],[U,v,z],[U,v,Z],[u,v,Z],[u,V,Z],[U,V,Z],[U,v,Z]);
    seam(rim,1,[U,V,Z],[U,V,z]);
  }
  // Openings follow the slope of their wall. 'u' is the left front, 'v' the right front.
  function pane(u,v,z,w,h,side,glass,frame=edge){
    for(let k=frame?-1:0;k<(frame?w+1:w);k++){
      const [x,y]=side==='u'?iso(u+k,v,z):iso(u,v+k,z);
      if(frame)rect(x,y-h-1,1,h+2,frame);
      if(k>=0&&k<w)rect(x,y-h,1,h,glass);
    }
  }
  // Nearer things are painted last, whatever order they were listed in.
  function staged(list){
    const parts=[];
    list((y,paint)=>parts.push([y,paint]));
    parts.sort((a,b)=>a[0]-b[0]).forEach(([,paint])=>paint());
  }
  function bush(x,y,r=5,pink=false){
    const [a,b,c]=pink?['#7b2f5f','#d95c86','#ffb09b']:['#123a4a','#1f6464','#4b9b78'];
    oval(x+1,y,r+1,2,'#11193180');
    oval(x,y-round(r*.5),r+1,round(r*.6)+1,edge);oval(x,y-round(r*.5),r,round(r*.6),a);
    oval(x-1,y-round(r*.6)-1,r-1,round(r*.4),b);rect(x-round(r*.5),y-round(r*1.1),round(r*.7),1,c);
  }
  function pine(x,y,h=20){
    oval(x+2,y,5,2,'#11193192');rect(x-1,y-4,3,5,edge);
    for(const [k,w] of [[0,.36],[.3,.29],[.56,.21]]){
      const b=round(y-3-h*k),t=round(b-h*.46),r=round(h*w);
      poly(edge,x-r-1,b+1,x,t-1,x+r+1,b+1);poly('#174f56',x-r+1,b,x,t+1,x+r-1,b);
      poly('#2f8272',x-r+1,b,x,t+1,x,b);rect(x-round(r*.4),b-3,2,1,'#6fbd8f');
    }
  }
  function willow(x,y,r=13){
    // Every branch leaves the crown, bends outwards and hangs straight down.
    const top=y-round(r*2.2),tones=['#1a5558','#2a7a6b','#449277','#85c28c'];
    const branch=(k,paint)=>{
      const n=round(r*(1.28+.42*Math.abs(k/r)**1.4)+((k*7%5)+5)%5-2);
      for(let d=0;d<=n;d++)paint(round(x+k*Math.sqrt(Math.min(1,(d+.6)/(r*.62)))),top+d,d/n);
    };
    oval(x+2,y,r-1,4,'#11193192');
    rect(x-2,y-r,5,r+1,edge);rect(x-1,y-r,2,r,'#7c5057');
    for(let k=-r;k<=r;k++)branch(k,(a,b)=>rect(a-1,b-1,3,3,edge));
    for(let k=-r;k<=r;k++)branch(k,(a,b,f)=>{
      const lit=(k<-r*.1?1:0)+(((k%3)+3)%3===1?1:0)+(f<.34?1:0);
      rect(a,b,1,1,tones[k>r*.55?Math.min(1,lit):lit]);
    });
  }
  function bench(x,y,flip=false){
    at(x,y,()=>{
      path(edge,2,-6,-3,-6,0,6,6,6,3);
      for(let i=0;i<3;i++)line(-6,-5+i*2,6,1+i*2,i===0?'#ecac7c':'#9a6263');
    },flip);
  }
  // One city block between the pavements, centred on (0,0).
  function lot(kerb,floor){diamond(0,0,85,kerb);diamond(0,0,81,floor);}
  function grass(r,count=90){
    for(let k=0;k<count;k++){
      const [x,y]=iso(r()*76-38,r()*76-38);
      rect(x,y,2+r()*3,1,k%3?'#38756a':'#1b4a50');
    }
  }
  function paving(r,a,b){
    for(let u=-38;u<38;u+=8)for(let v=-38;v<38;v+=8)
      face(r()>.35?a:b,[u,v],[u+7,v],[u+7,v+7],[u,v+7]);
  }
  function parasol(x,y,c){
    // Eight panels with a scalloped hem, seen from slightly above.
    rect(x,y-17,1,17,edge);
    oval(x,y-14,12,5,edge);poly(edge,x-12,y-15,x,y-23,x+13,y-15);
    oval(x,y-15,11,4,c);poly(c,x-11,y-15,x,y-22,x+12,y-15);
    for(const s of [-1,1])poly(cream,x,y-21,x+s*10,y-14,x+s*5,y-12);
    poly('#00000026',x+1,y-21,x+12,y-15,x+7,y-12);
    rect(x-1,y-24,3,2,edge);rect(x,y-24,1,1,cream);
  }
  // Shapes that are plotted pixel by pixel are painted once and copied afterwards.
  const kept=new Map();
  function stamp(name,w,h,x,y,paint){
    if(!kept.has(name)){
      const art=document.createElement('canvas'),scene=ctx;
      art.width=w;art.height=h;ctx=art.getContext('2d');paint();ctx=scene;kept.set(name,art);
    }
    ctx.drawImage(kept.get(name),round(x),round(y));
  }
  // A flat picture set into a wall and sheared along its slope.
  let sheet;
  function mural(u,v,z,w,h,side,paint){
    if(!sheet)sheet=document.createElement('canvas');
    if(sheet.width!==w||sheet.height!==h){sheet.width=w;sheet.height=h;}
    const scene=ctx;ctx=sheet.getContext('2d');ctx.clearRect(0,0,w,h);paint();ctx=scene;
    for(let k=0;k<w;k++){
      const [x,y]=side==='u'?iso(u+k,v,z):iso(u,v-k,z);
      ctx.drawImage(sheet,k,0,1,h,x,y-h,1,h);
    }
  }
  // An arched footbridge that climbs to the right. The middle of the deck stands over
  // (x,y), stone abutments rest on both banks and the span between them is hollow.
  function footbridge(x,y,reach,rise,{wide=5,rail=8}={},flip=false){
    const lift=i=>3+rise*(1-(i/reach)**2);
    const soffit=i=>Math.max(0,(rise-1)*(1-(i/(reach-7))**2));
    const stone=['#c9b7b2','#8f8198','#5f5575'];
    function railing(w){
      for(let i=-reach;i<=reach;i++){
        const a=i+w,b=round(-i/2+w/2-lift(i));
        if((i+reach)%8===4)rect(a,b-rail,2,rail+1,'#74253c');
        rect(a,b-round(rail/2),1,1,'#a53442');
        rect(a,b-rail-1,1,3,'#5d1d35');
        rect(a,b-rail-1,1,2,'#d9484b');rect(a,b-rail-1,1,1,i%16<9?'#ff9f72':'#ee6a58');
      }
      for(const s of [-1,1]){
        const a=s*reach+w,b=round(-s*reach/2+w/2);
        rect(a-1,b-rail-5,4,rail+4,edge);rect(a,b-rail-4,2,rail+3,'#b33a44');
        rect(a,b-rail-4,1,rail+3,'#e2605a');
        rect(a-2,b-rail-9,6,5,edge);rect(a-1,b-rail-8,4,4,'#ffc56e');rect(a,b-rail-8,1,3,cream);
      }
    }
    at(x,y,()=>{
      for(let i=8-reach;i<=reach-8;i++)rect(i,round(-i/2)-wide+3,1,2*wide+1,'#0b233894');
      block(-wide-2,-reach-5,0,2*wide+4,7,3,stone);
      railing(-wide);
      for(const planks of [false,true])for(let i=-reach;i<=reach;i++){
        if(planks&&(i+reach)%4)continue;
        for(let w=-wide;w<=wide;w++)
          rect(i+w,-i/2+w/2-lift(i),1,planks?1:2,planks?'#94524f':w<2-wide?'#a8604f':'#e09a69');
      }
      for(let i=-reach;i<=reach;i++){
        const a=i+wide,b=round(-i/2+wide/2-lift(i))+1,foot=round(-i/2+wide/2-soffit(i));
        rect(a,b,1,foot-b+2,edge);
        rect(a,b,1,foot-b+1,soffit(i)?'#7a2c40':stone[2]);rect(a,b,1,2,'#d9554f');
      }
      block(-wide-2,reach-2,0,2*wide+4,7,3,stone);
      railing(wide);
      for(const s of [-1,1])for(const w of [-wide,wide])
        halo(s*reach+w+1,round(-s*reach/2+w/2)-rail-6,14,'#ffc56e',.55);
    },flip);
  }
  return {edge,cream,caption,hands,diamond,slab,ribbon,halo,light,streetLamp,windowRow,roofVent,tree,tower,person,
    iso,face,seam,block,pane,staged,bush,pine,willow,bench,footbridge,
    lot,grass,paving,parasol,stamp,mural};
})();
