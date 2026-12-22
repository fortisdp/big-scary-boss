'use strict';

// Native 16:9 animation cels. Keep story-critical action in the centre
// so a portrait viewport can trim the sides without losing a character.
const DayFilm=(()=>{
  const sky='#171831',edge='#17142c',lit='#ffcb84';
  const glow=CityPaint.halo,actor=StoryFilm.actor;
  const surface=()=>Object.assign(document.createElement('canvas'),{width:480,height:270});
  const plate=surface(),frame=surface(),layer=surface();
  // The finished frame has a margin on both sides for windows wider than 16:9.
  const margin=80;frame.width=480+2*margin;
  let cached=0;
  function paint(c,fn){
    const prev=ctx;
    ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;
    ctx.clearRect(0,0,480,270);
    try{fn();}finally{ctx=prev;}
  }
  const talk=t=>t>180&&t<2820&&Math.sin(t/87)>.06;
  const cat=TeaCat.face;
  // Scale finished sprites, never their individual one-pixel scanlines.
  const sprites=new Map();
  function icon(key,draw,x,y,scale){
    if(!sprites.has(key)){
      const c=document.createElement('canvas'),prev=ctx;
      c.width=c.height=68;ctx=c.getContext('2d');at(34,34,draw);ctx=prev;
      sprites.set(key,c);
    }
    const r=round(34*scale);
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(sprites.get(key),round(x-r),round(y-r),r*2,r*2);
  }
  function medal(x,y,t,scale=1){
    const blink=t%3100>2900;
    icon('badge'+blink,()=>drawMedal(blink),x,y,scale);
    spark(x+14*scale,y-14*scale,paper,round((3+Math.sin(t/110)*1.5)*scale));
  }
  function drawMedal(blink){
      poly(ink,-17,10,17,10,20,31,0,24,-20,31);
      poly('#e64455',-15,10,15,10,18,27,0,21,-18,27);
      for(const [r,c] of [[23,ink],[21,'#b46334'],[20,gold],[18,paper],[16,'#95512e'],[15,'#4e3757']])oval(0,0,r,r,c);
      cat(blink);
  }

  function sheet(x,y,t,flat=false){
    at(x,y,()=>{
      if(flat){
        // On the floor it is seen almost edge-on, turned a little each time.
        const a=round(Math.sin(t)*4);
        poly('#3b1830aa',-13+a,-2,7+a,-3,13-a,5,-8-a,6);
        poly(edge,-14+a,-5,7+a,-6,14-a,4,-9-a,5);poly(paper,-12+a,-4,6+a,-5,11-a,2,-8-a,3);
        line(-7+a,-3,5+a,-4,'#c49886');line(-7,-1,7,-2,'#c49886');line(-7-a,1,6-a,0,'#c49886');return;
      }
      const tilt=round(Math.sin(t/160)*5);
      poly('#562f56',-9,-8+tilt,6,-9-tilt,10,10-tilt,-6,11+tilt);
      poly(paper,-8,-9+tilt,6,-10-tilt,9,9-tilt,-5,10+tilt);
      for(let i=-4;i<6;i+=3)line(-4,i+tilt,5,i-tilt,'#c49886');
    });
  }
  // What the candidate feels: the boss swells behind him, the heart pounds in
  // the light, and half-remembered words circle above his head.
  let shade;
  function menace(){
    if(!shade){
      shade=surface();
      paint(shade,()=>{
        character(620,{id:0,mood:-3,talking:false,gestureAge:5000,age:5000});
        ctx.globalCompositeOperation='source-atop';rect(0,0,480,270,'#12071c');ctx.globalCompositeOperation='source-over';
        // Only the frames and the angry eyes catch the light.
        at(245,104,()=>both(()=>{
          poly('#ff2c38',-33,-13,-9,-5,-9,3,-28,3,-34,-3);poly('#ffb05c',-26,-6,-14,-3,-14,1,-24,1);rect(-20,-6,3,7,'#2a0410');
          path('#8f2440',1,-37,-15,-4,-15,-4,6,-35,6,-37,-15);
        }));
      });
    }
    return shade;
  }
  function haze(t,hard){
    const beat=hard?430:680,b=t%beat/beat,thump=Math.exp(-b*5)+.6*Math.exp(-Math.max(0,b-.28)*9)*(b>.28?1:0);
    rect(0,0,480,270,hard?'#25081cd8':'#170f33d0');
    // Speed lines close in from the edges and jump every few frames.
    const r=rng(400+Math.floor(t/(hard?70:105))%9);
    for(let i=0;i<(hard?46:30);i++){
      const a=i/(hard?46:30)*Math.PI*2+r()*.1,q=(hard?150:172)+r()*56,w=.012+r()*.022;
      poly(hard?(i%3?'#7d1c34':'#c23a3e'):(i%3?'#3d2a69':'#6a3f86'),240+Math.cos(a)*q,140+Math.sin(a)*q*.62,240+Math.cos(a-w)*420,140+Math.sin(a-w)*300,240+Math.cos(a+w)*420,140+Math.sin(a+w)*300);
    }
    const grow=(hard?1.62:1.4)+.00005*t,s=menace();
    ctx.save();ctx.globalAlpha=hard?.92:.75;
    ctx.drawImage(s,round(240-245*grow),round((hard?74:78)-104*grow),round(480*grow),round(270*grow));ctx.restore();
    for(const e of [-1,1])glow(240+e*21*grow,(hard?72:76),round((hard?46:34)*(1+.25*thump)),'#ff1f35',.5+.35*thump);
    glow(240,170,round(150+36*thump),hard?'#ff3a2c':'#a04bd0',.35+.3*thump);
    // Rings leave the chest with every beat.
    const ring=round(40+190*b);ctx.save();ctx.globalAlpha=.5*(1-b);
    for(let i=0;i<72;i++){const a=i/72*Math.PI*2;rect(240+Math.cos(a)*ring,196+Math.sin(a)*ring*.7,4,2,hard?'#ff6a4d':'#c886f0');}
    ctx.restore();
    return thump;
  }
  // Words travel on a tilted ring: small and dim behind him, large in front.
  function carousel(t,words,hard,front){
    words.forEach(([word,color],i)=>{
      const arrive=between(t,60+i*120,380+i*120);if(!arrive)return;
      const a=t/(hard?620:980)+i/words.length*Math.PI*2,depth=Math.sin(a);
      if(depth>0!==front)return;
      const x=240+Math.cos(a)*122,y=29+depth*13+2*Math.sin(t/170+i*2)-26*(1-arrive);
      const size=depth>.4?2:depth>-.3?1.5:1,jit=hard?round(Math.sin(t/23+i*5)*1.4):0;
      ctx.save();ctx.globalAlpha=arrive*(.6+.4*(depth+1)/2)*(1-.55*Math.cos(a)**6);
      for(const [u,v] of [[-1,0],[1,0],[0,-1],[0,1],[2,2]])label(word,round(x)+u*size+jit,round(y)+v*size,edge,size,'center',1);
      label(word,round(x)+jit,round(y),color,size,'center',1);ctx.restore();
    });
  }
  function panic(t,hard){
    const thump=haze(t,hard),words=hard?
      [['900',gold],['30',gold],['1000?!','#ff5a4a'],['ОШИБКА','#ff4a4a'],['???','#ff9876']]:
      [['CLICK?',gold],['C','#8fe0d0'],['TOTAL?',gold],['T','#8fe0d0'],['РАБОТА?','#ff9876'],['R','#8fe0d0']];
    carousel(t,words,hard,false);
    const gasp=pulse(t,165,350,501,940)+pulse(t,1630,1850,1950,2130),shiver=(hard?2.1:1.1)*Math.sin(t/(hard?21:31));
    const x=240+shiver,y=(hard?163:160)-4*gasp+2*thump;
    actor(x,y,1,()=>{
      Applicant.clothes(0,round(1+2*gasp),.25);
      const face={look:round((hard?5:4)*Math.sin(t/(hard?120:190))),blink:pulse(t,1300,1360,1400,1490),worry:true,talk:talk(t),drop:round(9+17*(t%(hard?520:905))/(hard?520:905)),gulp:1,lift:round(2+2*gasp)};
      at(hard?round(3*Math.sin(t/260)):0,0,()=>Applicant.face(0,face));
      const tense=round(1.5*Math.sin(t/37)),up=round(2*gasp);
      // In the worst moment he clutches his head, before that he wrings his hands.
      if(hard)for(const s of [-1,1])DayCast.arm(1,[-77,50+tense*s-up],[-54,-14-up+s*tense],'clutch',s);
      else{
        for(const s of [-1,1])DayCast.arm(1,[-52,101],[-18,65+tense-up],'clasp',s);
        DayCast.clasp(0,58+tense-up);
      }
    });
    // Sweat flies off in both directions.
    for(let i=0;i<(hard?8:5);i++){
      const u=((t+i*197)%760)/760,d=i%2?1:-1,a=x+d*((hard?72:50)+u*(34+i*5)),b=y-30-26*Math.sin(u*2.6)+u*u*62+i*3;
      rect(a-1,b-1,5,6,edge);rect(a,b,3,4,'#6fd8ea');rect(a,b,1,2,paper);
    }
    // The room closes in.
    const v=ctx.createRadialGradient(240,140,120,240,140,290);v.addColorStop(0,'#0a051400');v.addColorStop(1,hard?'#0a0308f0':'#0a0514d8');rect(0,0,480,270,v);
    carousel(t,words,hard,true);
  }
  // ---------- Morning ----------
  function dawn(){
    const g=ctx.createLinearGradient(0,0,0,184);
    ['#474378','#ba6490','#fe9575','#ffe59e'].forEach((c,i)=>g.addColorStop(i/3,c));rect(0,0,480,184,g);
    oval(269,118,65,65,'#fff0ae');glow(269,118,125,'#ff9327',.53);
    const r=rng(8374);
    for(let i=0;i<53;i++)rect(r()*460,r()*126,20+r()*65,1+r()*2,'#ffe8ac48');
    rect(0,166,480,104,'#934d71');
  }
  function stop(t){
    DaySets.busStop(t);
    // Down the step, a look at the clock, then away.
    const down=between(t,560,800),x=191+36*between(t,820,1330);
    const dash=Math.max(0,t-2420),run=Math.min(1,dash/160);
    if(dash)DayCast.side(x+dash*.3,224,t,{gait:'run',distance:dash*.3,amount:run,mood:'panic'});
    else DayCast.side(x,round(178+44*down+2*between(t,820,1330)-7*Math.sin(Math.PI*down)),t,{
      distance:x-191,amount:pulse(t,800,860,1240,1330),mood:t>1450?'panic':'worry',lookUp:between(t,1380,1520)});
  }
  function run(t){
    const pace=.3,travel=t*pace;
    Morning.vista(30+t*.012,false);DaySets.street(120+travel,false);
    // Pigeons live on the pavement, so the runner closes on them.
    for(let i=0;i<7;i++){
      const home=300+i*31,x=home-travel+90,off=Math.max(0,t-(home-160)/pace*.62),y=226+i%3*9;
      const u=off/900,flap=round(9*Math.sin(t/45+i*2));
      bird(x+off*(i%2?.05:.2),y-off*.17-18*u*u,off?flap:0,off>0);
    }
    DayCast.side(226+16*Math.sin(t/640),228,t,{gait:'run',distance:travel,mood:'panic'});
    for(let i=0;i<4;i++){
      const u=(t-260-i*340)/1000;if(u<0||u>1)continue;
      sheet(236-300*u,170-70*Math.sin(u*2.4)+9*Math.sin(t/110+i),t+i*90);
    }
  }
  function bird(x,y,flap,flying){
    at(x,y,()=>{
      if(!flying)oval(0,3,9,2,'#120f2a66');
      oval(0,-3,9,5,edge);oval(0,-3,7,3,'#a79db3');oval(7,-9,4,4,edge);oval(7,-9,2,2,'#5d6390');rect(11,-9,3,2,lit);rect(8,-10,1,1,paper);
      if(flying)poly('#e3d3dc',-5,-4,3,-4,-3,-6-flap),poly('#8d86a6',-5,-4,-1,-4,-6,-5-flap);
      else{poly('#8178a0',-7,-5,2,-5,-6,-1);rect(-1,1,1,3,'#ef9a6c');rect(3,1,1,3,'#ef9a6c');}
    });
  }
  function agency(t){
    const enter=1500,x=92+104*between(t,0,enter);
    Commute.doors(Math.max(0,t-900),companies[0]);
    if(t<enter+90)DayCast.side(x,230,t,{distance:x,amount:pulse(t,-1,0,enter-260,enter)});
    else{
      const go=between(t,3300,4700);
      DayCast.back(x+round((240-x)*go*.55),230-8*go,t,{distance:go*30,amount:go>0&&go<1?1:0,lookUp:pulse(t,1700,1900,2900,3200),shake:.7});
    }
  }

  // ---------- Interview ----------
  function doorLeaf(t,open,lamp){
    // The leaf swings into the office around its right-hand hinge.
    const w=round(110*(1-open*.86)),x=295-w,inset=round(9*open);
    rect(185,33,110,145,'#060512');
    if(open)glow(230,92,78,'#ff1c30',.34*open);
    for(let i=0;i<w;i++){
      const u=1-i/w,k=round(inset*u),a=x+i;
      rect(a,33+k,1,145-2*k,i<2?edge:'#a6524b');
    }
    const X=v=>x+round(v*w/110),k=u=>round(inset*(1-u/110));
    const quad=(a,b,c,d,color)=>poly(color,X(a),b+k(a),X(c),b+k(c),X(c),d-k(c),X(a),d-k(a));
    quad(5,38,105,174,'#7e3d45');quad(8,41,102,171,'#a6524b');
    quad(17,46,93,107,edge);quad(20,49,90,104,lamp?'#ffb566':'#1b1026');
    if(open<.1){
      ctx.save();ctx.beginPath();ctx.rect(X(20),49,X(90)-X(20),55);ctx.clip();
      if(lamp){
        oval(240,104,38,24,'#4a2438');oval(240,80,21,22,'#4a2438');oval(240,64,20,8,'#4a2438');rect(216,78,49,5,'#4a2438');
        poly('#ffe2ab66',207,104,232,49,246,49,221,104);
      }else{
        const y=79;
        both2(s=>{poly('#ff2a35',240+s*5,y+1,240+s*17,y-5,240+s*16,y+3,240+s*8,y+5);glow(240+s*11,y,22,'#ff1f2e',.8);});
      }
      ctx.restore();
    }
    quad(17,111,93,137,edge);quad(19,113,91,135,'#ffcb84');quad(21,115,89,133,'#241a33');
    if(open<.1){label('BIG SCARY',240,116,paper,1,'center');label('BOSS',240,125,gold,1,'center');}
    oval(X(12),145,4,5,edge);oval(X(12),144,2,3,gold);
  }
  function both2(fn){fn(-1);fn(1);}
  function hall(t){
    const lamp=t<1450,open=between(t,1950,3150);
    doorLeaf(t,open,lamp);
    if(open)glow(238,190,96,'#ff2536',.3*open,.3);
    const knock=pulse(t,190,350,390,520)+pulse(t,500,640,690,830),fright=between(t,1480,1640);
    const hand=t<1150?.35+.65*knock:0;
    DayCast.back(178-5*fright,210+7*fright,t,{amount:pulse(t,1480,1530,1600,1660),distance:8*fright,knock:hand,shake:fright*1.2});
    if(knock>.75)for(const s of [-1,0,1])line(209,142+s*6,216+(s?0:2),142+s*11,gold,2);
  }
  function eyes(t){
    rect(0,0,480,270,'#05050f');
    const open=between(t,150,520),near=between(t,900,3700),k=1.5+1.0*near;
    const blink=pulse(t,1180,1240,1270,1350),h=Math.max(.06,open*(1-blink));
    glow(240,104,150,'#ff0f28',.16*open);
    both2(s=>{
      const X=v=>240+round(s*v*k),Y=v=>104+round(v*k*h);
      glow(X(25),104,round(40*k),'#ff001b',.6*open);
      poly('#c40825',X(45),Y(-12),X(9),Y(2),X(12),Y(9),X(21),Y(11),X(34),Y(8));
      poly('#ff3d3b',X(41),Y(-8),X(12),Y(3),X(17),Y(8),X(31),Y(6));
      poly('#ffb35c',X(30),Y(-3),X(20),Y(1),X(21),Y(6),X(29),Y(5));
      if(h>.4)rect(X(25)-2,Y(-1),4,round(6*k*h),'#2a0410');
    });
    // The visitor is a small shape in all that dark.
    paint(layer,()=>{
      DayCast.back(240,236,t,{amount:0,shake:1.2});
      ctx.globalCompositeOperation='source-atop';
      const g=ctx.createLinearGradient(0,130,0,236);g.addColorStop(0,'#64142c');g.addColorStop(1,'#1a0a1c');rect(0,0,480,270,g);
      ctx.globalCompositeOperation='source-over';
    });
    ctx.save();ctx.globalAlpha=open;ctx.drawImage(layer,0,0);ctx.restore();
  }
  // His chair faces the desk. The camera is behind it, so no legs show.
  function visitor(t,x,y,k,shake){
    const o=(a,b,w,h,r,c)=>box(round(x+a*k),round(y+b*k),round(w*k),round(h*k),r,c);
    const dx=round(shake*Math.sin(t/29)),half=(c,...p)=>at(x+dx,y,()=>both(()=>poly(c,...p.map(v=>round(v*k)))));
    // Narrow sloping shoulders, arms close to the body.
    half(edge,1,18,-9,18,-20,24,-27,33,-30,50,-31,90,1,90);
    half('#1f4f66',1,20,-9,20,-19,26,-25,34,-28,50,-29,90,1,90);
    half('#2f7784',1,20,-9,20,-18,26,-23,34,-25,50,-25,90,1,90);
    at(x+dx,y,()=>{path('#4b9d9c',2,-23,37,-19,29,-11,24);both(()=>path('#1f4f66',2,-18,40,-19,56,-18,80));line(0,28,0,60,'#1f4f66');});
    o(-9+dx/k,17,19,8,2,edge);o(-8+dx/k,18,17,5,1,'#fff1cb');
    at(x+dx,y,()=>DayCast.backHead(k));
    o(-33,50,66,50,9,edge);o(-31,52,62,50,7,'#7a3a4c');o(-24,59,48,40,4,'#5b2a40');o(-26,54,52,2,0,'#e08a60');
  }
  // The office and the boss come straight from the interview screen. The camera
  // only moves closer, so he is the same man in the same chair, but larger.
  function office(t,k,fx,fy,cy,state,mood=0){
    paint(layer,()=>{
      ctx.drawImage(plate,0,0);floorDetail(0,t,state.fired?-3:0);
      rect(0,0,480,270,['#19102d70','#3a0d2696'][mood]);glow(245,98,170,'#e43840',mood?.42:.26);
      character(t,{id:0,mood:-1,talking:false,gestureAge:9999,age:9999,...state});
    });
    const x=Math.min(-margin,Math.max(480+margin-480*k,240-fx*k)),y=Math.min(0,Math.max(270-270*k,cy-fy*k));
    ctx.imageSmoothingEnabled=false;ctx.drawImage(layer,round(x),round(y),round(480*k),round(270*k));
  }
  function interview(n,t){
    if(n===8){
      // One blow on the desk makes the visitor jump.
      const slam=t-170,jump=pulse(t,350,400,440,640);
      office(t,1.42,245,104,105,{talking:talk(t),gesture:slam>0?'miss':'',gestureAge:Math.max(0,slam)});
      visitor(t,240,204+round(-6*jump),1,1.4*(1-between(t,2600,4200)*.6));
      return;
    }
    if(n===9){
      // The candidate's own view: the face no longer fits the frame.
      const lean=between(t,40,520);
      office(t,1.9+.35*lean,245,100,108,{mood:-2,talking:talk(t),gesture:t>60?'miss':'',gestureAge:Math.max(0,t-60)},1);
      return;
    }
    if(n===11){
      const slam=t-120;
      office(t+3900,1.42,245,104,105,{talking:talk(t),gesture:slam>0?'miss':'',gestureAge:Math.max(0,slam)});
      bill(t);return;
    }
    // He stands up and points at the door.
    const shake=t>250&&t<470?round(3*Math.sin(t/17)*(1-(t-250)/220)):0;
    ctx.save();ctx.translate(shake,shake);
    office(t,1.25,262,0,0,{mood:-3,fired:true,talking:t<1700,gestureAge:t-90,age:t-90},1);
    form(t);ctx.restore();
  }
  // He lifts the invoice off the desk by its edges and holds it up to the visitor.
  function bill(t){
    const p=between(t,420,830);if(!p)return;
    const x=240+(t<2200?round(1.2*Math.sin(t/61)*(1-between(t,1100,2200))):0),base=222-round(4*p),h=round(66*p+4*pulse(t,800,850,860,960));
    paint(cardCel,()=>{
      rect(0,0,190,66,edge);rect(2,2,186,62,paper);rect(2,2,186,11,'#c9503f');rect(2,60,186,4,'#e2c39a');
      label('900 ₽ / 30',95,18,ink,2,'center',1);rect(26,36,138,1,'#c78a62');
      const pop=t>1900&&t%700<350;label('1 КЛИК = ?',95,41,pop?'#ff5a44':'#a92e3c',2,'center',1);
    });
    oval(x,223,104,5,'#1a0b1c90');
    // While it still leans back, the far edge is shorter than the near one.
    ctx.imageSmoothingEnabled=false;
    for(let i=0;i<h;i++){const w=190-round((1-p)*46*(1-i/h));ctx.drawImage(cardCel,0,Math.floor(i/h*66),190,1,x-round(w/2),base-h+i,w,1);}
    // His own hands: thumbs behind the sheet, fingers over its front.
    at(x,base-round(h*.42),()=>both(()=>{
      box(-114,-15,20,31,6,edge);box(-112,-13,16,27,5,'#fff1d2');rect(-112,6,14,6,'#c1adbb');
      box(-104,-17,18,35,7,edge);box(-102,-15,14,31,6,'#d96148');
      for(let i=3;i>=0;i--){const w=24-(i===3?5:i===0?3:0),v=-18+i*9;box(-101,v,w,11,4,edge);box(-99,v+2,w-4,8,3,'#d96148');box(-99,v+2,w-5,6,3,'#ffad71');rect(-99+w-10,v+3,4,2,'#ffe6af');}
    }));
  }
  const cardCel=surface();
  function form(t){
    const p=between(t,60,420),x=196,y=round(268-81*p);
    // The sheet lies on the desk, its far edge is shorter.
    const lie=(a,b,c,d,color)=>{const f=v=>.86+.14*v/62;poly(color,x+a*f(b),y+b,x+c*f(b),y+b,x+c*f(d),y+d,x+a*f(d),y+d);};
    poly('#170f2a80',x-74,y+4,x+82,y+4,x+94,y+66,x-82,y+66);
    lie(-82,-2,82,62,edge);lie(-80,0,80,60,paper);
    at(x-64,y+7,()=>{ctx.drawImage(photo(),0,0);});
    for(let i=0;i<2;i++)rect(x-32,y+7+i*5,88-i*22,2,'#c58c6b');for(let i=0;i<2;i++)rect(x-66,y+40+i*5,28-i*8,2,'#c58c6b');
    // The verdict drops onto the page together with his voice.
    if(t>700){
      const s=round(26*(1-between(t,700,830))),c=x+18,w=47+s,h=14+round(s/2);
      box(c-w,y+33-h,2*w,2*h,3,'#c02639');rect(c-w+3,y+36-h,2*w-6,2*h-6,paper);
      label('ОТКАЗ',c,y+26,'#c02639',2,'center',1);
      if(t>800&&t<1130)for(let i=0;i<10;i++){const a=i*.63,q=(t-800)/330;rect(c+Math.cos(a)*(56+42*q),y+33+Math.sin(a)*(20+18*q),3,3,i%2?'#ffcf92':'#e04a45');}
    }
  }
  let photograph;
  function photo(){
    if(!photograph){
      photograph=Object.assign(document.createElement('canvas'),{width:26,height:26});
      const c=Object.assign(document.createElement('canvas'),{width:130,height:130}),prev=ctx;
      ctx=c.getContext('2d');rect(0,0,130,130,'#7fb0ae');at(65,72,()=>{Applicant.clothes(0,0);Applicant.face(0,{worry:true});});
      ctx=photograph.getContext('2d');rect(0,0,26,26,edge);ctx.imageSmoothingEnabled=true;ctx.drawImage(c,1,1,24,24);ctx=prev;
    }
    return photograph;
  }
  function thrown(t){
    const shut=between(t,1080,1190),burst=between(t,0,90);
    doorLeaf(t,Math.min(1,Math.max(0,burst-shut)),false);
    if(shut<1){
      poly('#ffd48a99',295-110*burst,178,295,178,340,270,340-200*burst,270);
      rect(185,33,round(95*burst*(1-shut)),145,'#ffd88e');glow(226,110,130,'#ffb04c',.8*(1-shut));
    }
    const f=Math.min(1,Math.max(0,(t-50)/830)),land=t>880,skid=between(t,880,1230);
    // A papers' trail falls after him, slower than he does.
    for(let i=0;i<9;i++){
      const a=Math.min(1,Math.max(0,(t-120-i*40)/800)),u=(i*5%9-4)*27+(i%2?9:-6),down=Math.min(196+i*7%4*13,96-(50+i*17%30)*Math.sin(a*2)+a*64+Math.max(0,t-760)*(.1+i%3*.03));
      const floor=down>=196+i*7%4*13;
      if(a>0)sheet(236+u*a+(floor?0:7*Math.sin(t/160+i)),floor?down+6:down,floor?i*1.7:t+i*82,floor);
    }
    if(!land)DayCast.tumble(224+22*f,120+84*f-62*Math.sin(Math.PI*f),t,-5.9*f+.1,{
      feet:[[22,18],[26,-2]],hands:[[-28,-36],[30,-44]]});
    else{
      const bump=Math.sin(Math.PI*Math.min(1,(t-880)/170))*7;
      oval(256+10*skid,229,36,5,'#120f2a88');
      DayCast.tumble(246+10*skid,216-bump,t,-.06*(1-skid),{feet:[[31,7],[33,3]],hands:[[-20,2],[17,-6]],mood:t>1500?'worry':'panic',headDx:t>1500?2:6});
      if(t<1200)both2(s=>{for(let i=0;i<3;i++){const q=(t-880)/320;oval(256+s*(26+i*13+30*q),228-i*3-9*q,round((9-i)*(1-q*.6)),round((6-i)*(1-q*.6)),'#e9b48fb0');}});
    }
    const fall=between(t,300,1330),bounce=t>1330?Math.abs(Math.sin((t-1330)/75))*6*Math.exp(-(t-1330)/150):0;
    // The folder comes down last.
    DayCast.folder(250+70*fall,round(70+158*fall*fall-70*Math.sin(Math.PI*fall)-bounce),0);
  }

  // ---------- Evening walk to the park ----------
  function rain(t,strength=1){
    const r=rng(532);
    for(let i=0;i<150*strength;i++){
      const speed=.3+r()*.16,v=(r()*290+t*speed)%290-10,x=((r()*560-v*.22)%520+520)%520-20,near=i%3===0;
      line(x,v,x-(near?2:1),v+(near?10:6),near?'#cfe0ff6a':'#a9c4ee3c');
    }
    const p=rng(320);
    for(let i=0;i<20*strength;i++){
      const age=((t+i*521)%780)/780,x=round(p()*480),y=round(211+p()*52);
      if(age<.5){const w=round(2+age*14);rect(x-w,y,2*w,1,'#a9c9ec70');rect(x-round(w*.6),y+2,round(1.2*w),1,'#a9c9ec40');}
      if(age<.16)rect(x,y-4,1,3,'#dcebff');
    }
  }
  function walkHome(t){
    const pace=.034,x=196+t*.0075,travel=t*pace,scroll=1120+travel-(x-196);
    DaySets.street(scroll,true);
    // Reflection is cut at the shoes and broken into ripples.
    paint(layer,()=>DayCast.side(x,190,t,{gait:'sad',distance:travel,look:0}));
    ctx.save();ctx.globalAlpha=.24;
    for(let i=0;i<40;i++)ctx.drawImage(layer,0,189-i,480,1,round(2*Math.sin(t/190+i*.7)),229+i,480,1);
    ctx.restore();
    DayCast.side(x,227,t,{gait:'sad',distance:travel,look:0,wet:true});
    rain(t);
  }
  function sittingCat(x,y,t,wave){
    at(x,y,()=>{
      const flick=round(2*Math.sin(t/260));
      path(edge,5,6,-3,13,-5,14+flick,-12);path('#f48b3b',3,7,-2,14,-4,15+flick,-11);
      oval(0,-7,9,9,edge);oval(0,-7,7,7,'#f48b3b');oval(-1,-5,4,5,'#fff0c7');
      poly(edge,-10,-24,-5,-21,5,-21,10,-24,10,-13,5,-9,-5,-9,-10,-13);poly('#ffa349',-8,-21,-5,-19,5,-19,8,-21,8,-13,4,-11,-4,-11,-8,-13);
      rect(-5,-17,2,t%2500>2380?1:3,edge);rect(3,-17,2,t%2500>2380?1:3,edge);rect(-1,-14,3,2,'#c24949');rect(-1,-20,2,3,'#bc4e2f');
      if(wave){const a=round(4*Math.abs(Math.sin(t/130)));path(edge,5,-6,-7,-11,-13-a);path('#fff0c7',3,-5,-6,-10,-12-a);}
      else rect(-6,-1,5,2,'#fff0c7');rect(1,-1,5,2,'#fff0c7');
    });
  }
  function gardenArrival(t){
    ctx.drawImage(DaySets.park(true),0,0);
    const sway=.75+.25*Math.sin(t/330);
    glow(268,158,60,'#ffb45a',.22*sway);
    sittingCat(303,185,t,t>1300);
    const p=between(t,-300,2500);
    DayCast.back(184+24*p,256-28*p,t,{distance:p*62,amount:1-between(t,2150,2500),lookUp:between(t,2200,2600)});
    rain(t,.4*(1-between(t,900,2600)));DaySets.petals(t,true);
  }

  // ---------- Tea house ----------
  const tableEdge=152;
  // He sits behind the table: the far edge hides everything below the chest,
  // only the forearms lie on the wood, each with a contact shadow.
  const lap=.82;
  function guest(x,y,t,face,sink=0,nod=0){
    ctx.save();ctx.beginPath();ctx.rect(-margin,0,480+2*margin,tableEdge);ctx.clip();
    actor(x,y+sink,lap,()=>{Applicant.clothes(0,round(Math.sin(t/690)),.25);at(0,round(sink*.7+nod),()=>Applicant.face(0,face));});
    ctx.restore();
  }
  function rests(x,y,...spots){
    for(const [dx,w,a] of spots){ctx.save();ctx.globalAlpha=a;oval(round(x+dx),y,w,4,'#24101f');oval(round(x+dx),y-1,w-4,2,'#170a18');ctx.restore();}
  }
  function guestArms(x,y,t,cup,lift=0){
    const top=tableEdge+15,elbow=(top-y)/lap,v=(top-3-y)/lap-lift,up=between(lift,0,30);
    rests(x,top+10,[-45+4*up,17,.75],[45-4*up,17,.75],[0,cup?26:20,.75*(1-up)]);
    at(x,y,()=>{
      for(const s of [-1,1])DayCast.arm(lap,[-57+5*up,elbow],cup?[-32,v+3]:[-19,v+2],cup?'cup':'clasp',s);
      if(!cup)DayCast.clasp(0,round((v-3)*lap));
    });
    if(!cup)return;
    const b=y+round(v*lap);
    bowl(x,b,0,1);
    at(x,b,()=>both(()=>at(-26,1,DayCast.wrap)));
    TeaRoom.vapor(x-3,b-12,t);TeaRoom.vapor(x+5,b-13,t+900);
  }
  function bowl(x,y,t,amount=1,steamy=false){
    at(x,y,()=>{
      oval(0,12,22,4,'#1f122a88');box(-9,7,19,6,2,edge);rect(-7,8,15,3,'#2f6a6b');
      box(-19,-7,39,18,8,edge);box(-17,-7,35,16,7,'#3f8f86');rect(-14,-1,29,2,'#ffd274');rect(-13,3,3,3,'#a3d4ae');
      oval(0,-7,19,5,edge);oval(0,-7,17,4,paper);oval(0,-7,15,3,'#cfae8d');
      if(amount>.1){oval(0,-6,round(14*amount),2,'#b04f2b');if(amount>.6)rect(-9,-7,11,1,'#ffc768');}
    });
    if(steamy){TeaRoom.vapor(x-4,y-9,t);TeaRoom.vapor(x+5,y-10,t+900);}
  }
  function interior(t){
    ctx.drawImage(DaySets.room(),-margin,0);at(240,111,()=>TeaRoom.animate(t,false));
  }
  const front=()=>ctx.drawImage(DaySets.table(),0,0);
  const blinks=t=>pulse(t,900,980,1010,1090)+pulse(t,3100,3180,3210,3300)+pulse(t,5200,5280,5310,5400);
  const teacher=(x,y,t,options,k)=>actor(x,y,k,()=>masterLi(t,{desk:(tableEdge-y)/k,...options}));
  const seat=179,host=303;
  function alone(t){
    interior(t);
    const shiver=pulse(t,250,420,900,1200)*Math.sin(t/38)*1.6,sigh=round(5*between(t,1000,1700)*(1-between(t,2150,2700)));
    guest(seat+shiver,97,t,{look:t>1700?4:-1,blink:blinks(t),worry:true,drop:8+t%1500/60},sigh);
    front();
    // A cup is already waiting on the table. It steams, nobody touches it.
    glow(268,176,54,'#ffb35e',.3+.06*Math.sin(t/300),.6);bowl(268,180,t,1,true);
    // Drops from the wet hair land on the table.
    for(let i=0;i<4;i++){const u=((t+i*410)%1400)/1400,x=[112,126,224,236][i];if(u<.7)rect(x,round(112+u*u*110),2,3,'#a9e4ff');else rect(x-3,170,8,1,'#a9e4ff90');}
    guestArms(seat+shiver,97+round(sigh*.4),t,false);
  }
  function thoughts(t){
    const open=between(t,500,900);if(!open)return;
    const phase=t<2700?0:t<4500?1:2,age=t-[500,2700,4500][phase],pop=between(age,0,240);
    ctx.save();ctx.globalAlpha=open;
    for(const [x,y,r] of [[226,78,3],[232,68,5]]){oval(x,y,r+2,r+2,edge);oval(x,y,r,r,paper);}
    for(const [d,c] of [[2,edge],[0,paper]]){for(const [x,y,w,h] of [[222,40,16,14],[246,31,20,17],[270,38,17,15],[245,48,28,11]])oval(x,y,w+d,h+d,c);}
    const y=39+round(5*(1-pop));
    if(phase===0){label('CTR?',246,y-6,'#c02639',2,'center',1);}
    else if(phase===1){
      label('900 / 30',246,y-10,'#4a3154',1,'center',1);label('= ?',246,y+1,'#c02639',1.5,'center',1);
    }else{box(217,y-8,59,17,2,'#c02639');rect(219,y-6,55,13,paper);label('ОТКАЗ',246,y-3,'#c02639',1,'center',1);}
    ctx.restore();
  }
  function tea(n,t){
    if(n===17){alone(t);return;}
    if(n===22){lesson(t);return;}
    interior(t);
    if(n===20){
      front();
      const nod=pulse(t,286,631,778,1150)+pulse(t,2150,2520,2680,3100);
      glow(240,100,140,'#ff9e46',.2);
      teacher(240,98,t,{talking:talk(t)||t>3000&&t<5200&&talk(t-2700),nod,bright:true,age:t},1.25);
      return;
    }
    const sip=n===18?pulse(t,3300,3900,4600,5200):0,sigh=n===19?round(5*between(t,4300,5200)):0;
    const talking=n===19&&t>240&&t<5400&&Math.sin(t/87)>.06;
    guest(seat,97,t,{
      look:n===19?t%2600<1300?4:-1:4,blink:Math.max(blinks(t),sip>.6?1:0),talk:talking,
      worry:n===18?t<4700:n===19},sigh,5*sip);
    if(n===19)thoughts(t);
    if(n===21)idea(t);
    front();
    // Li walks in behind the table and sits down. His sleeves meet the wood last.
    const walk=n===18?1-between(t,0,950):0,stand=n===18?1-between(t,900,1270):0;
    teacher(host+round(92*walk),107-round(21*stand+2*Math.abs(Math.sin(t/105))*Math.min(1,walk*5)),t,n===18?
      {talking:talk(t)||t>3600&&t<6000&&talk(t-3000),bright:t>3500,age:t,seated:1-stand}:
      n===19?{nod:pulse(t,1500,1650,1750,1950)>.4||pulse(t,3700,3850,3950,4150)>.4,age:t}:
      {talking:talk(t)||t>3000&&t<6300&&talk((t-3000)%2800),explain:true,bright:true,age:t%3400},1.05);
    guestArms(seat,97+round(sigh*.4),t,true,round(37*sip+(talking?2*Math.sin(t/210):0)));
  }
  // The room, the props and Li's place are those of the lesson screen.
  function lesson(t){
    const shown=DayStory.shots[21].duration,late=t-shown;
    ctx.drawImage(DaySets.once('lesson',480+2*margin,270,()=>at(240+margin,111,TeaRoom.backdrop)),-margin,0);
    at(240,111,()=>TeaRoom.animate(t));
    actor(240,111,1,()=>masterLi(late>0?late:t,{desk:tableTop(1),explain:true,talking:late<0&&talk(t),bright:late<0,age:late>0?late:t}));
    at(81,202,()=>TeaCat.body(TeaCat.pose(t,20000,false,false)));
  }
  // His offer, drawn as a small poster of the tea house.
  function idea(t){
    const open=between(t,350,800);if(!open)return;
    ctx.save();ctx.globalAlpha=open;const y=42+round(6*(1-open));
    for(const [x,v,r] of [[262,82,3],[256,74,5]]){oval(x,v,r+2,r+2,edge);oval(x,v,r,r,paper);}
    box(204,y-32,82,60,9,edge);box(206,y-30,78,56,8,paper);
    ctx.imageSmoothingEnabled=true;ctx.drawImage(poster(),211,y-25,68,43);ctx.imageSmoothingEnabled=false;
    // A tap on the poster: this is the click from the next question.
    const tap=pulse(t,2100,2300,2380,2600)+pulse(t,3900,4100,4180,4400),px=258,py=y+14-round(4*tap);
    if(tap>.5)for(let i=0;i<6;i++){const a=i*1.05;line(px+Math.cos(a)*7,y+6+Math.sin(a)*7,px+Math.cos(a)*11,y+6+Math.sin(a)*11,'#d8434a',2);}
    poly(edge,px-2,py-10,px+13,py+4,px+6,py+5,px+9,py+12,px+4,py+13,px+1,py+7,px-3,py+10);poly(paper,px,py-6,px+9,py+3,px+3,py+3,px+6,py+10,px+5,py+11,px+2,py+4,px,py+6);
    ctx.restore();
  }
  let advert;
  function poster(){
    if(!advert){
      advert=Object.assign(document.createElement('canvas'),{width:180,height:114});const prev=ctx;ctx=advert.getContext('2d');
      rect(0,0,180,114,'#f3a76c');rect(0,70,180,44,'#4c8468');oval(136,38,18,18,'#fff0bd');
      ctx.imageSmoothingEnabled=true;ctx.drawImage(Facades.tea(false),14,4,152,100);ctx=prev;
    }
    return advert;
  }
  // Shots with the same number share a location, so the cut between them is clean.
  const place=n=>n>=8&&n<=13?8:n>=17&&n<=21?17:n;
  function background(n){
    if(n===1||n===3||n===4)dawn();
    else if(n===2)at(0,20,()=>Ride.paint('bus'));
    else if(n===5)Commute.facade(companies[0]);
    else if(n===6||n===14)DaySets.corridor();
    else if(n>=8&&n<=13)floorArt(0);
    else rect(0,0,480,270,edge);
  }
  function render(index,t){
    const shot=DayStory.shots[index],n=index+1;
    if(n!==cached){paint(plate,()=>background(n));cached=n;}
    paint(frame,()=>{
      ctx.clearRect(0,0,frame.width,270);ctx.save();ctx.translate(margin,0);
      rect(-margin,0,frame.width,270,sky);ctx.drawImage(plate,0,0);
      switch(n){
        case 1:Morning.bridge(t,shot.duration);break;
        case 2:{
          at(0,20,()=>Ride.draw('bus',companies[0],t,.45));
          const sun=pulse(t,210,904,1190,1600)+pulse(t,2030,2730,3070,4050);
          glow(111,113,157,'#ffb55c',.29*sun);break;
        }
        case 3:stop(t);break;
        case 4:run(t);break;
        case 5:agency(t);break;
        case 6:hall(t);break;
        case 7:eyes(t);break;
        case 10:case 12:panic(t,n===12);break;
        case 14:thrown(t);break;
        case 15:walkHome(t);break;
        case 16:gardenArrival(t);break;
        default:n<14?interview(n,t):tea(n,t);
      }
      ctx.restore();
      // The office and the tea room are painted to the edge. Other places
      // continue as a reflection, and shot 13 only beyond its last 40 pixels.
      if([8,9,11].includes(n)||n>=17)return;
      const mirror=(axis,from,w)=>{
        ctx.save();ctx.translate(axis,0);ctx.scale(-1,1);
        ctx.drawImage(frame,from,0,w,270,from-axis,0,w,270);ctx.restore();
      };
      if(n===13){mirror(margin+520,margin+480,40);return;}
      mirror(margin,margin,margin);mirror(margin+480,480,margin);
    });
    return frame;
  }
  return {render,medal,place,margin};
})();
