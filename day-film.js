'use strict';

// Native 16:9 animation cels. Keep story-critical action in the centre
// so a portrait viewport can trim the sides without losing a character.
const DayFilm=(()=>{
  const sky='#171831',edge='#17142c',lit='#ffcb84';
  const glow=CityPaint.halo,actor=StoryFilm.actor;
  const surface=()=>Object.assign(document.createElement('canvas'),{width:480,height:270});
  const plate=surface(),frame=surface(),layer=surface();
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

  function sheet(x,y,t){
    at(x,y,()=>{
      const tilt=round(Math.sin(t/160)*5);
      poly('#562f56',-9,-8+tilt,6,-9-tilt,10,10-tilt,-6,11+tilt);
      poly(paper,-8,-9+tilt,6,-10-tilt,9,9-tilt,-5,10+tilt);
      for(let i=-4;i<6;i+=3)line(-4,i+tilt,5,i-tilt,'#c49886');
    });
  }
  function counting(t){
    at(240,0,()=>both(side=>{
      const raise=between(t,0,390);
      at(-67,189+85*(1-raise)+4*Math.cos(t/240+side),()=>{
        box(-18,-2,37,38,9,edge);box(-15,1,31,31,8,'#fc965e');
        for(let i=0;i<4;i++){
          const a=i*8-17;
          const open=between(t,120+i*178+(side===1?690:0),241+i*178+(side===1?690:0));
          const h=2+round(open*[16,26,30,24][i]);
          box(a,-h,11,h+14,5,edge);box(a+2,2-h,7,h+9,3,'#ffb87c');
        }
        // The forearm comes up from the elbow, so the hands belong to someone.
        DayCast.limb([28,86,20,58,2,38],13,'#307875');path('#4d9384',2,14,62,4,46);
        path(edge,11,6,17,17,-1,20,-9);path('#ffb276',7,8,19,19,1,22,-7);
        box(-19,29,39,9,3,edge);rect(-16,31,33,5,paper);
      });
    }));
  }
  function panic(t,count){
    rect(0,0,480,270,'#2b193cb0');
    const phase=t/460;
    glow(240,100,173,'#ff903b',.65);
    const gasp=pulse(t,165,350,501,940)+pulse(t,1630,1850,1950,2130);
    actor(240+Math.sin(t/68)*gasp*2,126-4*gasp,1.16,()=>{
      Applicant.clothes(0,1);
      Applicant.face(0,{look:round(4*Math.sin(phase*3)),blink:pulse(t,1300,1370,1410,1510),worry:true,talk:talk(t),drop:round(9+17*(t%905)/905),gulp:1,lift:2});
    });
    if(count)counting(t);
    const chars=count?['900','?','30','1000','?']:['C','T','R','?','?'];
    for(let i=0;i<chars.length;i++){
      const arrive=between(t,90+i*128,377+i*128);
      if(!arrive)continue;
      const a=phase+i*Math.PI*.4;
      const b=(i-2)*.68+.10*Math.sin(phase);
      const x=240+102*Math.sin(b)+4*Math.cos(a),y=122-80*Math.cos(b)+5*Math.sin(a)+14*(1-arrive);
      ctx.save();ctx.globalAlpha=arrive;
      label(chars[i],x+2,y+2,edge,2,'center',2);label(chars[i],x,y,i===3?'#ff9876':gold,2,'center',1);ctx.restore();
    }
  }
  function dish(x,y,t,amount=1){
    at(x,y,()=>{
      oval(0,11,27,6,'#2c1836');oval(0,10,24,4,'#db945f');
      box(-11,5,22,8,3,edge);box(-9,8,18,4,2,'#ffc479');
      box(-19,-6,38,18,8,edge);box(-17,-6,34,15,7,'#478e86');
      rect(-12,1,3,4,'#a3d4ae');rect(-15,0,30,1,'#ffd274');
      oval(0,-6,19,6,edge);oval(0,-6,17,4,paper);oval(0,-6,14*amount,3,'#b04f2b');
      if(amount>.5){rect(-10,-7,12,1,'#ffc768');TeaRoom.vapor(0,-6,t);}
    });
  }
  function steam(amount){
    if(amount<=0)return;
    ctx.save();ctx.globalAlpha=amount*.9;
    for(let i=0;i<13;i++){
      const a=i*2.41;
      oval(240+Math.cos(a)*152*amount,120+Math.sin(a)*78*amount,109*amount,96*amount,paper);
    }
    ctx.restore();
    ctx.save();ctx.globalAlpha=amount*amount;rect(0,0,480,270,paper);ctx.restore();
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
  function agency(t,returning){
    const enter=returning?1300:1500,x=returning?84+126*between(t,0,enter):92+104*between(t,0,enter);
    const opened=Math.max(0,t-(returning?300:900));
    Commute.doors(opened,companies[0]);
    if(returning)glow(240,140,120,'#ffd187',.24*between(t,1200,2000));
    if(t<enter+90){
      const moving=pulse(t,-1,0,enter-260,enter);
      DayCast.side(x,230,t,{gait:returning?'proud':'walk',distance:x,amount:moving,mood:returning?'calm':'worry'});
    }else{
      const go=returning?between(t,2000,3000):between(t,3300,4700);
      DayCast.back(x+round((240-x)*go*.55),230-8*go,t,{distance:go*30,amount:go>0&&go<1?1:0,confident:returning,lookUp:returning?1:pulse(t,1700,1900,2900,3200),shake:returning?0:.7});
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
    DayCast.back(188-5*fright,210+7*fright,t,{amount:pulse(t,1480,1530,1600,1660),distance:8*fright,knock:hand,shake:fright*1.2});
    if(knock>.75)for(const s of [-1,0,1])line(219,122+s*7,226+(s?0:2),122+s*12,gold,2);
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
    const dx=round(shake*Math.sin(t/29));
    o(-26+dx/k,22,52,60,8,edge);o(-26+2/k+dx/k,22+2/k,52-4/k,60,7,'#2f7784');
    o(12+dx/k,22+4/k,12,60,5,'#1f4f66');o(-22+dx/k,30,2,40,0,'#4b9d9c');
    o(-10+dx/k,17,21,8,2,'#fff1cb');
    at(x+dx,y,()=>DayCast.backHead(k));
    o(-32,46,64,50,7,edge);o(-32+3/k,46+3/k,64-6/k,50,6,'#7a3a4c');o(-26,52,52,40,4,'#5b2a40');o(-28,48,56,2,0,'#e08a60');
  }
  function gloom(shout){rect(0,0,480,270,shout?'#5414249e':'#19102d94');}
  function interview(n,t){
    floorDetail(0,t);
    if(n===8){
      gloom();glow(240,98,210,'#e43840',.3);
      const thump=pulse(t,240,330,350,520);
      paint(layer,()=>DayBoss.paint(t,n));ctx.drawImage(layer,0,round(-2+3*thump));
      DayBoss.desk();DayBoss.fist(140,182-9*pulse(t,40,200,240,330),false);DayBoss.fist(340,182-9*pulse(t,40,200,240,330),true);
      visitor(t,240,199+round(-4*thump),1,1.4*(1-between(t,2600,4200)*.6));
      return;
    }
    if(n===9){
      // The candidate's own view: the face no longer fits the frame.
      const lean=between(t,40,420),k=1.38+.17*lean;
      gloom();glow(240,120,230,'#e43840',.42);
      paint(layer,()=>{DayBoss.paint(t,n);DayBoss.desk();DayBoss.fist(140,196,false);});
      ctx.drawImage(layer,round(240-240*k),round(112-90*k),round(480*k),round(270*k));
      finger(t);return;
    }
    if(n===11){
      gloom();glow(174,104,210,'#e43840',.29);
      paint(layer,()=>DayBoss.paint(t,n));ctx.drawImage(layer,-52,0);
      DayBoss.desk();DayBoss.fist(88,180,false);bill(t);return;
    }
    // Rejected. Boss, stamp and form share one axis.
    const hit=pulse(t,860,930,960,1200),shake=t>925&&t<1160?round(3*Math.sin(t/17)*(1-(t-925)/235)):0;
    ctx.save();ctx.translate(shake,shake);
    gloom(true);glow(240,100,220,'#e43840',.49);
    paint(layer,()=>DayBoss.paint(t,n));ctx.drawImage(layer,0,round(-10*pulse(t,60,400,800,930)+5*hit));
    DayBoss.desk();DayBoss.fist(128,182,false);
    form(t);stampArm(t);ctx.restore();
  }
  function finger(t){
    const p=between(t,120,430),jab=pulse(t,300,420,470,640)+pulse(t,900,1010,1060,1250);
    const x=round(330-44*p-5*jab),y=round(240-66*p-4*jab);
    DayBoss.sleeve(x+190,y+96,x+66,y+36,31);
    at(x,y,()=>{
      DayBoss.sleeve(68,34,38,20,32);
      oval(30,20,34,37,edge);oval(30,20,30,33,paper);
      box(-26,-14,66,64,15,edge);box(-22,-11,58,57,12,'#c44d38');
      for(let i=0;i<3;i++){
        const a=-6+i*14,b=12+i*2;
        box(a-3,b,19,34-i*3,7,'#873445');box(a,b,14,30-i*3,6,'#f58055');rect(a+2,b+3,10,4,'#ffbd75');
      }
      oval(8,-1,18,18,edge);oval(9,-2,15,15,'#ff975c');
      box(-39,-19,48,36,12,edge);box(-35,-16,43,30,12,'#d25841');
      oval(-20,-5,18,17,edge);oval(-19,-6,15,14,'#ff9c61');oval(-21,-10,9,6,'#ffd090');rect(-26,-14,10,2,paper);
      line(-4,-12,7,-12,'#ffb56c',4);
    });
  }
  function bill(t){
    const p=between(t,40,560),x=285,y=round(250-146*p+6*pulse(t,480,560,580,720));
    DayBoss.sleeve(250,152,x+82,y+66,21);
    at(x,y,()=>{
      box(-68,5,146,112,3,'#170f2a88');box(-72,0,144,112,2,edge);rect(-69,3,138,106,paper);rect(-69,104,138,5,'#e2c39a');
      label('РАСХОДЫ',-58,20,'#91504c',1);label('900',44,15,ink,2,'right',1);rect(-58,36,116,1,'#d9b48c');
      label('КЛИКИ',-58,46,'#91504c');label('30',44,41,ink,2,'right',1);rect(-58,63,116,2,'#c78a62');
      const pop=t>1900&&t%700<350;
      label('CPC = ?',0,75,pop?'#ff5a44':'#ca3b3c',2,'center',1);
      // Thumb in front of the sheet, fingers behind its edge.
      for(let i=0;i<4;i++){box(64,26+i*12,21,15,4,edge);box(66,28+i*12,17,11,3,i%2?'#ff9456':'#f58450');rect(76,29+i*12,5,2,lit);}
      box(52,40,30,17,5,edge);box(54,42,26,13,4,'#ff9f65');rect(56,44,14,3,'#ffd296');
    });
  }
  function form(t){
    const p=between(t,60,420),x=240,y=round(262-74*p);
    // The sheet lies on the desk, its far edge is shorter.
    const lie=(a,b,c,d,color)=>{const f=v=>.86+.14*v/62;poly(color,x+a*f(b),y+b,x+c*f(b),y+b,x+c*f(d),y+d,x+a*f(d),y+d);};
    poly('#170f2a80',x-70,y+4,x+78,y+4,x+90,y+68,x-78,y+68);
    lie(-76,-2,76,64,edge);lie(-74,0,74,62,paper);
    at(x-46,y+7,()=>{ctx.drawImage(photo(),0,0);});
    for(let i=0;i<4;i++)rect(x-16,y+9+i*5,62-i*9,2,'#c58c6b');
    if(t>925){
      const s=round(6*(1-between(t,925,1080)));
      const w=62+s,h=14+round(s/2);
      box(x-w,y+40-h,2*w,2*h,3,'#c02639');rect(x-w+3,y+43-h,2*w-6,2*h-6,paper);
      label('ОТКАЗ',x,y+32,'#c02639',2,'center',1);
      if(t<1250)for(let i=0;i<10;i++){const a=i*.63,q=(t-925)/325;rect(x+Math.cos(a)*(70+42*q),y+40+Math.sin(a)*(22+18*q),3,3,i%2?'#ffcf92':'#e04a45');}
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
  // Shoulder, elbow, wrist and handle move as one arm.
  function stampArm(t){
    const lift=1-between(t,780,928)+between(t,1230,1700),raise=between(t,0,380);
    const away=between(t,1900,2600),x=round(240+104*lift),y=round(202-96*lift+150*(1-raise)-20*pulse(t,420,740,780,900)+130*away);
    const wx=x+20,wy=y-46,ex=round(356+26*lift),ey=round(200-46*lift+80*(1-raise)+60*away);
    DayBoss.sleeve(330,160,ex,ey,24);DayBoss.sleeve(ex,ey,wx+8,wy+2,21);
    at(x,y,()=>{
      box(-48,-14,96,20,4,edge);rect(-46,-12,92,8,'#a4453b');rect(-46,-12,92,2,'#e98058');rect(-46,-3,92,6,'#d93845');
      box(-13,-36,26,26,5,edge);box(-10,-36,20,24,4,'#784455');rect(-7,-34,4,18,'#d38458');
      oval(18,-46,17,19,edge);oval(18,-46,13,15,paper);
      box(-26,-68,50,42,13,edge);box(-23,-65,44,36,11,'#c4533c');
      for(let i=0;i<4;i++){box(-22,-62+i*8,30,9,4,'#8d3542');box(-21,-62+i*8,28,7,3,i===3?'#ea7a4c':'#ff9254');rect(-17,-61+i*8,14,2,lit);}
      oval(0,-70,14,8,edge);oval(0,-70,11,5,'#8f4650');oval(-3,-72,5,2,lit);
      box(4,-69,18,24,7,edge);box(6,-67,14,20,6,'#ffaa68');rect(8,-65,8,3,'#ffd9a0');
    });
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
      if(a>0)sheet(236+u*a+(floor?0:7*Math.sin(t/160+i)),down,floor?400+i*90:t+i*82);
    }
    if(!land)DayCast.tumble(224+22*f,120+84*f-62*Math.sin(Math.PI*f),t,-5.9*f+.1,{
      feet:[[22,18],[26,-2]],hands:[[-28,-36],[30,-44]]});
    else{
      const bump=Math.sin(Math.PI*Math.min(1,(t-880)/170))*7;
      oval(256+10*skid,229,36,5,'#120f2a88');
      DayCast.tumble(246+10*skid,216-bump,t,-.06*(1-skid),{feet:[[31,7],[33,3]],hands:[[-22,8],[20,-8]],mood:t>1500?'worry':'panic',headDx:t>1500?2:6});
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
    DayCast.back(196+14*p,240-10*p,t,{distance:p*66,amount:1-between(t,2150,2500),lookUp:between(t,2200,2600)});
    rain(t,.4*(1-between(t,900,2600)));DaySets.petals(t,true);
  }

  // ---------- Tea house ----------
  const tableEdge=158;
  function guest(x,y,t,face,sink=0){
    // Seated behind the table: the tabletop hides everything below the elbows.
    ctx.save();ctx.beginPath();ctx.rect(0,0,480,tableEdge);ctx.clip();
    at(x,y+sink,()=>{Applicant.clothes(0,0);at(0,round(sink*.7),()=>Applicant.face(0,face));});
    ctx.restore();
  }
  function hold(x,cx,cy,near=0){
    // Both forearms rest on the wood and meet around the bowl.
    for(const s of [-1,1]){
      const ex=x+s*(62-near),hx=cx+s*17;
      DayCast.limb([x+s*68,150,ex,cy+2,hx+s*9,cy+3],11,'#307875');path('#6fc1a1',2,ex-s*4,cy-3,hx+s*13,cy-4);
      box(hx+(s<0?-9:-1),cy-7,11,19,4,edge);rect(hx+(s<0?-7:1),cy-5,7,15,paper);
    }
    bowl(cx,cy,0,1);
    for(const s of [-1,1])for(let i=0;i<3;i++){
      const w=15-i*2,a=s<0?cx-23:cx+23-w;
      box(a,cy-7+i*6,w,8,3,edge);box(a+1,cy-6+i*6,w-2,6,2,i?'#ffb876':'#ffc98f');
    }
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
    ctx.drawImage(DaySets.room(),0,0);at(240,111,()=>TeaRoom.animate(t,false));
  }
  const front=()=>ctx.drawImage(DaySets.table(),0,0);
  const blinks=t=>pulse(t,900,980,1010,1090)+pulse(t,3100,3180,3210,3300)+pulse(t,5200,5280,5310,5400);
  function teacher(x,y,t,options,k=1){
    if(k===1)at(x,y,()=>masterLi(t,options));
    else actor(x,y,k,()=>masterLi(t,options));
  }
  function alone(t){
    interior(t);
    const shiver=pulse(t,250,420,900,1200)*Math.sin(t/38)*1.6,sigh=between(t,1000,1700)*(1-between(t,2150,2700));
    guest(196+shiver,88,t,{look:t>1950?4:-1,blink:blinks(t),worry:true,drop:8+t%1500/60},round(5*sigh));
    front();
    // Drops from the wet hair land on the table.
    for(let i=0;i<4;i++){const u=((t+i*410)%1400)/1400,x=150+i*31;if(u<.7)rect(x,round(112+u*u*110),2,3,'#a9e4ff');else rect(x-3,170,8,1,'#a9e4ff90');}
    DayCast.limb([130,150,136,178,166,184],11,'#307875');DayCast.limb([262,150,256,178,226,184],11,'#307875');
    for(const [x,s] of [[174,1],[218,-1]]){box(x-9,177,19,17,6,edge);box(x-7,179,15,13,5,'#ffb876');for(let i=0;i<3;i++)rect(x-5+i*5,180,1,7,'#df7d58');}
    // A sleeve from the right pushes a warm bowl towards him.
    const slide=between(t,1350,2150),leave=between(t,2350,2800),bx=round(540-248*slide),hx=round(bx+30+150*leave);
    bowl(bx,188,t,0);
    DayCast.limb([hx+130,170,hx+60,186,hx+16,186],12,'#276d69');box(hx+3,176,13,20,4,edge);rect(hx+5,178,9,16,'#dca257');
    box(hx-10,178,18,16,4,edge);box(hx-8,180,14,12,3,'#ffb876');for(let i=0;i<2;i++)rect(hx-8,183+i*4,9,1,'#df7d58');
  }
  const kettle=surface();
  let kettleReady=false;
  function pour(t){
    if(!kettleReady){paint(kettle,()=>TeaRoom.pot(36,30,0,true));kettleReady=true;}
    const lift=pulse(t,700,1250,3400,4100),tilt=-.5*pulse(t,1150,1600,3050,3500);
    const x=round(262-14*lift),y=round(180-36*lift);
    const point=(u,v)=>[x+round(u*Math.cos(tilt)-v*Math.sin(tilt)),y+round(u*Math.sin(tilt)+v*Math.cos(tilt))];
    const [sx,sy]=point(-29,-17),[hx,hy]=point(25,-9),cup=213;
    const reach=1-between(t,4100,4700);
    if(t>1430&&t<3330){
      const q=between(t,1430,1540),e=between(t,3190,3330),top=round(sy+(178-sy)*e),base=round(sy+(178-sy)*q);
      path('#b04421',3,sx-1,top,cup,base);path('#fba243',1,sx,top,cup+1,base);
      if(q===1)rect(cup-4,178+round(Math.sin(t/57)),9,1,lit);
    }
    oval(262,190,24,4,'#1f122a77');
    ctx.save();ctx.translate(x,y);ctx.rotate(tilt);ctx.drawImage(kettle,0,0,72,48,-36,-30,72,48);ctx.restore();
    // Li's near arm: shoulder, elbow over the table, fingers on the handle.
    const gx=round(hx*reach+292*(1-reach)),gy=round(hy*reach+186*(1-reach)),[ex,ey]=DayCast.bend(299,136,gx+12,gy,29,29,1);
    DayCast.limb([299,138,ex,ey,gx+12,gy+1],11,'#276d69');path('#47947d',2,ex-3,ey-8,gx+13,gy-8);
    box(gx+3,gy-10,13,20,4,edge);rect(gx+5,gy-8,9,16,'#dca257');rect(gx+6,gy-7,2,13,gold);
    box(gx-8,gy-9,15,18,6,edge);box(gx-6,gy-7,11,14,4,'#e27f55');for(let i=0;i<3;i++)box(gx-5,gy-6+i*5,9,4,1,'#ffb975');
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
    interior(t);
    if(n===18){
      const come=between(t,0,650),warm=between(t,3300,3900);
      guest(166,88,t,{look:t<3000?4:2,blink:blinks(t),worry:warm<.5});
      front();
      const aside=round(150*(1-come));
      teacher(330+aside,100,t,{serving:true,talking:talk(t)||t>3600&&t<6000&&talk(t-3000),age:t,bright:t>3500});
      DayCast.limb([100,150,106,180,134,188],11,'#307875');box(134,179,18,17,6,edge);box(136,181,14,13,5,'#ffb876');for(let i=0;i<3;i++)rect(139+i*4,182,1,7,'#df7d58');
      bowl(213,186,t,between(t,1500,3250),t>2300);at(aside,0,()=>pour(t));
      return;
    }
    if(n===19){
      const sigh=between(t,4300,5200);
      guest(166,88,t,{look:t%2600<1300?3:-1,blink:blinks(t),worry:true,talk:t>240&&t<5400&&Math.sin(t/87)>.06},round(5*sigh));
      thoughts(t);front();
      teacher(330,100,t,{nod:pulse(t,1500,1650,1750,1950)>.4||pulse(t,3700,3850,3950,4150)>.4,age:t});
      hold(166,166,188);TeaRoom.vapor(166,178,t);
      return;
    }
    front();
    if(n===20){
      const nod=pulse(t,286,631,778,1150)+pulse(t,2150,2520,2680,3100);
      glow(240,100,140,'#ff9e46',.2);
      teacher(240,104+round(nod*3),t,{talking:talk(t)||t>3000&&t<5200&&talk(t-2700),nod:nod>.65,bright:true,age:t},1.25);
      return;
    }
    teacher(240,98,t,{talking:talk(t)||t>3000&&t<6300&&talk((t-3000)%2800),explain:true,age:t,bright:true});
    book(t);
    const wake=between(t,1500,2300),pose=TeaCat.pose(t,5000,false,false);
    at(112,198,()=>TeaCat.body({...pose,curl:1-wake,blink:t<2100||pose.blink,lift:3*wake}));
  }
  // An open book lying on the table, so nobody disappears behind it.
  function book(t){
    const slide=between(t,250,950),open=between(t,950,1700),y=round(250-88*slide);
    const leaf=(a,b,rise,color)=>poly(color,240+a*.9,y-rise,240+b*.9,y-rise,240+b,y+44-rise,240+a,y+44-rise);
    oval(240,y+46,open?92:52,4,'#1f122a88');
    if(open<.5){
      const w=88;poly(edge,238,y-3,322,y-3,332,y+49,236,y+49);poly('#ac4d43',240,y-1,320,y-1,329,y+46,239,y+46);
      poly('#267773',242,y,318,y,326,y+42,241,y+42);poly('#70b388',244,y+2,247,y+2,247,y+40,243,y+40);
      if(slide===1&&open){const h=round(40*Math.sin(open*Math.PI));poly('#1c5c60',240,y,240+round(w*(1-open*2)),y-h,240+round(w*(1-open*2)),y+42-h,240,y+42);}
      return;
    }
    const k=open*2-1;
    poly(edge,238-86*k,y-4,324,y-4,336,y+49,238-96*k,y+49);poly('#ac4d43',240-84*k,y-2,321,y-2,333,y+46,240-93*k,y+46);
    leaf(-86*k,0,0,'#e9c793');leaf(0,86,0,'#e9c793');leaf(-86*k,0,3,'#ffeec4');leaf(0,86,3,paper);
    if(k>.8){
      // The first task is drawn on the left page: an advert for the tea house.
      ctx.drawImage(poster(),167,y-1,60,38);
      label('УРОК 1',281,y+5,'#994037',1,'center',.5);label('Реклама',282,y+17,ink,1,'center',.5);
      for(let i=0;i<2;i++)rect(258,y+29+i*4,48-i*12,1,'#c79a70');
    }
    for(const start of [1500,1850]){
      const f=(t-start)/520;if(f<=0||f>=1)continue;
      const a=Math.PI*ease(f),w=Math.cos(a)*84,h=Math.sin(a)*30;
      poly('#d9b485',240,y-3,240+w*.92,y-3-h,240+w,y+41-h,240,y+41);poly('#fff5d4',240,y-3,240+w*.9,y-2-h,240+w*.97,y+39-h,240,y+40);
    }
    rect(239,y-4,2,46,'#c58767');poly('#e23b40',243,y-3,247,y-3,249,y+54,246,y+50,243,y+54);
    if(t>1900&&t<3200)spark(316,y+2,gold,round(3+2*Math.sin(t/120)));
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
  // The answer to the closing question happens on screen: one tap, one click.
  function click(t){
    ctx.drawImage(DaySets.once('page',480,270,()=>{
      rect(0,0,480,270,'#5e3340');for(let i=0;i<140;i++)rect(i*83%480,i*47%270,20+i%30,1,i%2?'#7d4648':'#482637');
      box(66,-20,352,300,6,edge);box(70,-20,344,300,5,'#d9b485');rect(74,-20,336,300,paper);rect(74,-20,10,300,'#ecd2a4');
      box(124,16,232,200,5,edge);box(127,19,226,194,4,'#f2a56b');
      const g=ctx.createLinearGradient(0,22,0,150);g.addColorStop(0,'#f58f7c');g.addColorStop(1,'#ffd38d');rect(130,22,220,132,g);
      oval(302,58,20,20,'#fff0bd');for(let i=0;i<5;i++)box(140+i*41,34+i*13%26,34,4,2,'#fff0bd80');
      rect(130,128,220,26,'#4c8468');rect(130,128,220,2,'#9cc07c');
    }),0,0);
    ctx.save();ctx.beginPath();ctx.rect(130,22,220,132);ctx.clip();
    const small=DaySets.once('smallTea',200,131,()=>{ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(Facades.tea(false),0,0,200,131);});
    ctx.drawImage(small,140,19);ctx.restore();
    label('Чай, который греет',240,160,'#5b2a40',1,'center',.5);
    const press=pulse(t,1190,1290,1400,1520),done=t>1290,push=round(3*press);
    box(180,178,120,28,6,edge);if(!press)box(182,181,116,24,5,'#8f2a36');
    box(182,180+push,116,20,5,done?'#3f8f7f':'#d8434a');rect(187,181+push,106,1,done?'#9be0c0':'#ff9a86');
    label('ЗАГЛЯНУТЬ',240,186+push,paper,1,'center',1);
    if(done){
      const u=Math.min(1,(t-1290)/620);
      ctx.save();ctx.globalAlpha=1-u;for(const s of [-1,1])for(let i=0;i<4;i++)line(240+s*(64+i*6),176-i*7,240+s*(74+i*8+20*u),168-i*10-14*u,gold,2);ctx.restore();
      const y=round(146-26*between(t,1290,1600));
      if(t<3600){box(202,y-6,76,19,5,edge);box(204,y-4,72,15,4,gold);label('+1 КЛИК',240,y,'#5b2a40',1,'center',1);}
    }
    // Ginger paw, straight from the next cushion.
    const reach=between(t,650,1290)-between(t,1620,2250),px=round(400-138*reach),py=round(262-62*reach)+push;
    for(const [r,c] of [[17,edge],[15,'#f48b3b']])DayCast.limb([px+120,py+66,px+22,py+13],r-2,c,c);
    for(let i=0;i<4;i++)line(px+40+i*17,py+10+i*9,px+31+i*17,py+31+i*9,'#bc4e2f',4);
    oval(px+8,py+7,19,17,edge);oval(px+8,py+7,17,15,'#fff0c7');for(let i=0;i<3;i++)line(px-3+i*8,py-6,px-3+i*8,py+1,'#d9925d',2);
    steam(between(t,DayStory.shots[21].duration-1100,DayStory.shots[21].duration-90));
  }

  // ---------- Second chance ----------
  function farewell(t){
    ctx.drawImage(DaySets.park(false),0,0);DaySets.petals(t,false);
    sittingCat(306,185,t,t>4200);
    const leave=Math.max(0,t-4300)*.082,nod=pulse(t,2900,3150,3300,3600);
    DayCast.master(192,216,t,{talking:talk(t),wave:between(t,4300,4700)});
    // He listens facing Li, then turns towards the city.
    if(t<4300)at(272,226,()=>DayCast.side(0,0,t,{amount:0,mood:'calm',lookUp:-1.6*nod}),true);
    else DayCast.side(272+leave,226,t,{gait:'proud',distance:leave,amount:between(t,4300,4480),mood:'calm'});
  }
  function equals(t){
    floorDetail(0,t);
    character(t,{id:0,mood:0,talking:talk(t),gestureAge:t});
    rect(0,164,480,106,edge);rect(0,166,480,104,'#8d4348');rect(0,166,480,26,'#c4634e');rect(0,167,480,3,'#f79664');rect(0,192,480,3,edge);
    for(let i=0;i<17;i++)rect(6+i*29,199,24,71,'#702f42');
    const sit=between(t,0,420);
    visitor(t,132,round(172+16*(1-sit)),1.9,0);
  }

  // Shots with the same number share a location, so the cut between them is clean.
  const place=n=>n>=8&&n<=13?8:n>=17&&n<=21?17:n;
  function background(n){
    if(n===1||n===3||n===4)dawn();
    else if(n===2)at(0,20,()=>Ride.paint('bus'));
    else if(n===5||n===24)Commute.facade(companies[0]);
    else if(n===6||n===14)DaySets.corridor();
    else if(n>=8&&n<=13||n===25)floorArt(0);
    else rect(0,0,480,270,edge);
  }
  function render(index,t){
    const shot=DayStory.shots[index],n=index+1;
    if(n!==cached){paint(plate,()=>background(n));cached=n;}
    paint(frame,()=>{
      rect(0,0,480,270,sky);ctx.drawImage(plate,0,0);
      switch(n){
        case 1:Morning.bridge(t,shot.duration);break;
        case 2:{
          at(0,20,()=>Ride.draw('bus',companies[0],t));
          const sun=pulse(t,210,904,1190,1600)+pulse(t,2030,2730,3070,4050);
          glow(111,113,157,'#ffb55c',.29*sun);break;
        }
        case 3:stop(t);break;
        case 4:run(t);break;
        case 5:case 24:agency(t,n===24);break;
        case 6:hall(t);break;
        case 7:eyes(t);break;
        case 10:case 12:panic(t,n===12);break;
        case 14:thrown(t);break;
        case 15:walkHome(t);break;
        case 16:gardenArrival(t);break;
        case 22:click(t);break;
        case 23:farewell(t);break;
        case 25:equals(t);break;
        default:n<14?interview(n,t):tea(n,t);
      }
    });
    return frame;
  }
  return {render,medal,place};
})();
