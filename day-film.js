'use strict';

// Native 16:9 animation cels. Keep story-critical action in the centre
// so a portrait viewport can trim the sides without losing a character.
const DayFilm=(()=>{
  const sky='#171831',edge='#15132b',teal='#31657a',lit='#ffcb84';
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
  function wash(y,end,...colors){
    const g=ctx.createLinearGradient(0,y,0,end);
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
    rect(0,y,480,end-y,g);
  }
  function blit(c,x,y,k,ox=240,oy=135){
    ctx.drawImage(c,round(x-ox*k),round(y-oy*k),round(480*k),round(270*k));
  }
  function shadow(c,x,y,k,amount){
    ctx.save();ctx.globalAlpha=amount;ctx.filter='brightness(0)';
    blit(c,x,y,k,245,104);ctx.restore();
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

  function folder(x,y){
    at(x,y,()=>{
      box(-16,-8,32,20,2,edge);rect(-14,-7,28,15,paper);
      rect(-15,-4,30,15,'#da6b39');rect(-15,-5,30,14,'#ffb447');
      rect(-12,-7,11,3,gold);rect(-14,-4,27,1,paper);
    });
  }
  function sheet(x,y,t){
    at(x,y,()=>{
      const tilt=round(Math.sin(t/160)*5);
      poly('#562f56',-9,-8+tilt,6,-9-tilt,10,10-tilt,-6,11+tilt);
      poly(paper,-8,-9+tilt,6,-10-tilt,9,9-tilt,-5,10+tilt);
      for(let i=-4;i<6;i+=3)line(-4,i+tilt,5,i-tilt,'#c49886');
    });
  }
  // Small travelling model. The same face, fringe and glasses as the portrait.
  function traveller(x,feet,t,k=1,pose='walk',steps=0,pace=1){
    const flying=pose==='fly',run=pose==='run'||flying,sad=pose==='sad';
    const knock=pose==='knock',back=pose==='back'||knock||pose==='proud';
    // Steps are driven by distance. On the return arc the knee comes
    // forward first, with the heel tucked behind until the next contact.
    const phase=steps*Math.PI,stride=Math.sin(phase);
    const bob=round(-stride*stride*(run?4:2));
    if(!flying)oval(x,feet+2,23*k,4*k,'#12132a91');
    actor(x,feet-57*k,k,()=>{
      for(const side of [-1,1]){
        const swing=Math.max(0,Math.cos(phase)*side)*Math.min(1,steps)*pace;
        const dx=round(stride*side*(back?2:run?15:10));
        const f=side*(back?6:3)+dx-round(run?7*swing:0);
        const h=53-round((run?11:5)*swing)+(back?round(side*stride*3):0);
        const knee=round(side*4+dx*.55+swing*(back?0:run?13:6));
        const ky=round(40+bob-swing*(run?6:2));
        path(edge,9,side*5-4,29+bob,knee-4,ky,f-4,h);
        path(side<0?'#38304a':'#494869',5,side*5-2,29+bob,knee-2,ky,f-2,h);
        box(f-5,h,back?10:14,6,2,edge);rect(f-3,h+4,back?6:10,1,'#c69489');
      }
      at(0,bob,()=>{
        box(-14,4,29,34,5,edge);box(-12,5,25,30,5,teal);
        rect(-12,23,23,10,'#274765');rect(-10,16,2,12,'#548d97');
        if(!back){
          poly(paper,-5,12,10,11,7,30);poly('#e53f43',1,13,7,13,8,25,5,28);
        }
        const sway=round(Math.sin(phase-.4)*(back?2:1));
        const breath=round(Math.sin(t/436)+Math.sin(phase*2-.7));
        at((back?pose==='proud'?0:-3:run||sad?9:4)+sway,(pose==='proud'?-2:back||sad?4:0)+breath,()=>{
          if(back){
            oval(0,0,19,17,edge);both(()=>oval(-17,4,4,5,'#ec925e'));
            oval(0,-6,21,15,edge);
            oval(-9,-12,13,9,edge);oval(9,-14,12,9,edge);
            oval(1,-6,19,14,'#332649');
            poly(edge,-17,6,-24,-5,-18,-5,-23,-14,-10,-13,-7,-20,0,-17,12,-21,12,-18,24,-17,18,-10,24,-7,18,2,10,14,-11,14);
            poly('#332649',-16,4,-20,-3,-14,-3,-20,-13,-8,-10,-6,-19,0,-14,9,-21,9,-14,20,-18,14,-9,21,-6,15,1,8,11,-10,10);
            path('#644679',2,-17,-11,-7,-6,-1,-12,3,-9,12,-14);
            path('#875478',1,-17,-14,-10,-18,-3,-16,4,-19,10,-18);
            path('#4d3b61',2,-15,-4,-8,-1,6,-4,13,-3);
            rect(-10,12,21,3,'#e7cbab');
          }else miniFace(t,sad,run);
        });
        const arm=round(4*Math.sin(phase-.35));
        path(edge,9,-12,16,-17-arm,22,-11,28+arm);path('#397488',5,-10,17,-15-arm,24,-9,30+arm);
        if(flying){
          path(edge,11,5,17,19,7,32,2);path(teal,7,7,19,20,9,34,3);
          oval(38,5,7,6,edge);oval(38,5,5,4,lit);
        }else if(run)folder(9,25+round(arm*.55));
        else folder(knock?-16:back?18:sad?-1:11,32-arm);
        at(0,arm,()=>{
        box(-8,26,9,9,3,edge);box(-7,27,7,6,2,'#ffb374');});
        if((pose==='back'||knock||run)&&t%1000<820){
          oval(-22,4+t%1000/110,2,4,'#7fe3ff');rect(-23,4+t%1000/110,1,2,paper);
        }
      });
    });
  }
  const head=surface();
  function miniFace(t,sad,run){
    paint(head,()=>at(90,80,()=>Applicant.face(0,{worry:true,look:sad?0:4,gulp:run?1:0,
      blink:t%2300>2150?1:0,drop:run?12:0})));
    ctx.drawImage(head,0,0,180,144,-29,-26,59,47);
  }
  function towers(seed,y,count,shift,body,side,windows){
    const r=rng(seed);
    let x=-55-shift;
    for(let i=0;i<count;i++){
      const w=round(19+r()*32),h=round(25+r()*y*.64),b=y-h;
      rect(x,b,w,h,body);rect(x+w-8,b+2,8,h-2,side);
      rect(x+5,b-5,w/3,6,body);rect(x+7,b-11,1,7,side);
      rect(x+7,b-11,1,1,paper);
      for(let a=4;a<w-10;a+=6)for(let j=b+5;j<y-2;j+=7)
        if(r()>.55)rect(x+a,j,3,3,r()>.6?windows:side);
      x+=w+round(r()*4);
    }
  }
  function skyline(){
    wash(0,184,'#474378','#ba6490','#fe9575','#ffe59e');
    oval(269,118,65,65,'#fff0ae');glow(269,118,125,'#ff9327',.53);
    const r=rng(8374);
    for(let i=0;i<53;i++)rect(r()*460,r()*126,r()*85,r()*3,'#ffe8ac48');
    towers(440,168,21,0,'#ab6380','#814d76','#ffcf87');
    rect(0,166,480,104,'#934d71');
  }
  function busStop(t){
    const p=between(t,390,1730);
    Morning.stop(t);
    rect(369,44,9,153,sky);rect(370,63,2,130,'#847290');
    box(365,185,17,13,3,edge);rect(366,186,15,2,'#847290');
    box(242,37,137,46,6,edge);box(245,40,131,39,5,'#b37974');box(249,43,123,32,4,sky);
    label(t%500<390?'08:57':'08 57',310,48,lit,3,'center',1);glow(310,55,91,'#ff803a',.35,.48);
    const drop=between(t,620,1000),land=pulse(t,884,1000,1020,1190);
    traveller(204+63*p,160+52*drop-8*Math.sin(p*Math.PI)+3*land,t,1.08+.16*drop,'run',p*4,1-between(p,.85,1));
  }
  function run(t){
    const p=t/2000,x=159+160*p;
    Morning.vista(14+61*p);
    const travel=round(t*.107);
    // Boulevard, kerb and paving all move with the runner's footfalls.
    at(0,0,()=>{
      poly('#51405d',0,197,480,91,480,270,0,270);
      poly('#826079',0,193,480,87,480,93,0,199);
      for(let i=0;i<9;i++){
        const a=i*78-travel%78,b=round(207-a*.22);
        line(a,b,a+31,b-7,'#ffad75',2);
        line(a,b-11,a,b-29,'#463354',3);
        line(a,b-29,a+78,b-46,'#463354',2);
        line(a,b-30,a+78,b-47,lit);
      }
      poly('#a9585c',0,218,480,112,480,270,0,270);
      poly('#d78365',0,226,480,120,480,270,0,270);
      line(0,219,480,113,lit,3);
      line(0,246,480,140,'#b7685d',2);
      line(0,248,480,142,'#ffb476');
      for(let i=-2;i<=12;i++){
        const a=i*44-travel%44,b=round(220-a*.22);
        line(a,b,a+22,b+20,'#99535c',2);
        line(a+2,b+2,a+24,b+21,'#e49671');
        line(a+1,b+27,a+59,b+79,'#a75b58',2);
        rect(a+17,b+7,5,1,'#eba179');
      }
    });
    const y=247-x*.22;
    traveller(x,y,t,1.46,'run',t/194);
    const escape=between(t,200,1780);
    sheet(x-183*escape,y-46-97*escape-41*Math.sin(Math.PI*escape)+7*Math.sin(t/130),t);
    for(let i=0;i<7;i++){
      const f=between(t,320+i*124,1410+i*130);
      const takeoff=261+i*13-Math.min(t-320-i*124,0)*.078;
      at(takeoff+f*(i%2?-190:158),193-i*3-f*(96+i*10)-15*Math.sin(Math.PI*f),()=>{
        const b=f?round(14*Math.sin(t/53+i)):1;
        oval(0,0,10,6,sky);oval(0,-1,8,4,'#9c91a2');oval(7,-6,5,5,'#40446c');
        rect(8,-8,2,2,paper);rect(11,-5,5,2,lit);
        poly('#e3cad0',2,1,-6,-2,-13,-5-b,-2,-b,3,-round(b/2));
        path('#66547e',2,-10,-3-b,-4,-1,0,0);
        if(!f){rect(-4,5,2,3,lit);rect(3,5,2,3,lit);}
      },i%2===1);
    }
  }
  function agency(t,returning){
    const p=returning?between(t,0,2400):.39*between(t,140,1050)+.61*between(t,1510,3040);
    Commute.doors(t,companies[0]);
    traveller(198+42*p,213-39*p,t,.62-.10*p,returning?'proud':'back',p*6,1-between(p,.91,1));
    if(returning)glow(230,160,120,'#ffd187',.26);
  }
  function corridor(){
    wash(0,270,'#292139','#955463','#ffb975');
    at(240,0,()=>{
      both(()=>{
        poly('#442d4c',-240,0,-70,34,-70,181,-240,254);
        poly('#302039',-240,150,-70,141,-70,181,-240,254);
        for(const x of [74,96,136,205]){
          rect(-x,48-x/5,4,111+.61*x,'#251d34');
          rect(-x+4,48-x/5,2,111+.61*x,'#6e3d55');
          line(-x*2,270,-x,177,'#86475a',2);
        }
        for(let i=0;i<3;i++)line(-240,141+i*5,-70,135+i*2,'#c27357',2);
        rect(-90,84,8,28,edge);rect(-89,85,5,24,gold);glow(-86,96,42,'#ffa245',.83);
        line(-240,240,-70,176,'#f59b58',2);
      });
    });
    for(let y=185;y<270;y+=round((y-156)*.37))rect(0,y,480,2,'#a25d59');
    box(178,22,124,162,4,edge);rect(181,25,118,153,'#be644e');
    rect(185,27,110,151,'#4d2941');rect(189,31,102,147,edge);
    rect(191,33,98,142,'#fe9a4e');rect(193,36,94,139,'#fff0a1');
  }
  function hall(t,blast){
    const p=blast?pulse(t,0,237,1450,1670):between(t,1600,2900)*.13;
    if(p)glow(240,141,180,'#ffb542',p*.95);
    if(p<.95){
      const w=round(100*(1-p));
      ctx.save();ctx.beginPath();ctx.rect(190,31,w,147);ctx.clip();
      rect(190,31,100,147,'#7e3d45');rect(196,36,88,135,'#a6524b');
      rect(198,38,84,101,edge);rect(201,41,78,94,'#ffaa66');
      ctx.save();ctx.beginPath();ctx.rect(201,41,78,94);ctx.clip();
      paint(layer,()=>at(245,104,()=>bossHead(0,-2,false,false,false,true,t)));
      const sway=round(3*Math.sin(t/500));
      oval(240,137,56,38,'#392339');shadow(layer,240+sway,82,.69,.84);
      at(sway,0,()=>{
        path('#431d2c',2,215,74,228,78,233,83,245,83,265,74);
        if(t>670)for(const x of [225,253]){
          rect(x,80,5,2,'#ff542a');glow(x+1,81,15,'#ff2634',.6*between(t,680,1080));
        }
      });
      for(let i=0;i<45;i++)rect(201,41+i*2,78,1,'#ffefb91d');
      poly('#ffdeb22f',202,87,244,41,266,41,202,111);ctx.restore();
      box(202,106,76,26,3,edge);box(203,107,74,24,2,lit);rect(205,109,70,20,sky);
      label('BIG SCARY',240,111,paper,1,'center');label('BOSS',240,120,gold,1,'center',1);
      oval(278,145,6,6,edge);oval(278,144,4,4,gold);rect(276,142,3,2,paper);
      ctx.restore();
    }
    if(!blast){
      const tap=pulse(t,175,350,371,502)+pulse(t,514,640,660,810);
      const lower=between(t,890,1240);
      const x=204+7*between(t,1450,2530);
      const handX=round(x+26+5*tap-12*lower),handY=round(150-6*tap+33*lower);
      path(edge,11,x+6,167,x+23,154+24*lower,handX-5,handY);
      path(teal,7,x+8,169,x+25,156+24*lower,handX-3,handY+1);
      box(handX-6,handY-6,14,14,5,edge);box(handX-4,handY-4,10,10,4,lit);
      traveller(x,212-6*between(t,1450,2530),t,.9,'knock',2*between(t,1450,2530),1-between(t,2300,2530));
      if(tap>.7)for(const i of [-1,0,1])line(handX+8,handY+i*6,handX+14,handY+i*11,gold,2);
      return;
    }
    const f=between(t,90,1190);
    if(f<1){
      const edgeR=32+round(f*135);
      for(let j=0;j<11;j++)line(240+edgeR*Math.cos(j*.57),132+edgeR*.7*Math.sin(j*.57),240+(edgeR+55)*Math.cos(j*.57),132+(edgeR+55)*.7*Math.sin(j*.57),'#ffefb998',2);
    }
    const y=110+f*42-49*Math.sin(Math.PI*f)+between(t,1140,1700)*178;
    const size=.51+1.63*f;
    at(241-79*f,y,()=>{
      ctx.rotate(-.32*f+.1*Math.sin(f*6));
      traveller(0,51*size,t,size,'fly',f*4.8);
    });
    at(253+64*f,120+63*f-64*Math.sin(Math.PI*f)+between(t,1090,1740)*134,()=>{
      ctx.rotate(f*2.3);actor(0,0,.7+1.3*f,()=>folder(0,0));
    });
    if(t>190)for(let i=0;i<8;i++){
      const a=between(t,182+i*54,1110+i*51),fall=between(t,871+i*40,2110+i*70);
      sheet(239+a*159*Math.cos(i*2.4)+15*Math.sin(t/280+i)*fall,115+a*(34+Math.sin(i*2.4)*78)+140*fall+9*Math.sin(i+t/170),t+i*82);
    }
    const thud=pulse(t,1550,1610,1630,1870);
    if(thud){
      ctx.save();ctx.globalAlpha=thud;
      for(const side of [-1,1])for(let i=0;i<4;i++){
        const a=(t-1550)/320;
        oval(190+side*(32*i+48*a),225+2*i-16*a,round(13+10*a),round(8+a*6),'#ffcf9299');
      }
      rect(0,0,480,270,'#fff6b71a');ctx.restore();
    }
  }
  function red(t){
    rect(0,0,480,270,'#070716');
    const reveal=between(t,55,396);
    ctx.save();ctx.globalAlpha=reveal;
    at(-5,12+6*(1-reveal),()=>redEyes(t,0));ctx.restore();
    const glint=pulse(t,520,782,896,1200);
    if(glint){
      line(259,102,290,102,'#8592c7',1);
      spark(256+glint*29,102,paper,round(8*glint));
    }
  }
  function chairBack(t,scared){
    at(scared?214:194,scared?193:171,()=>{
      oval(0,55,39,6,'#110e24a0');
      both(()=>{
        rect(-11,12,5,38,edge);rect(-10,14,2,36,'#6f3c49');
        const h=round((scared?3:1)*Math.cos(t/145));
        path(edge,6,-15,10,-20,18,-17,31+h);rect(-18,20,4,8,'#544267');
        box(-22,29+h,9,5,2,edge);
      });
      ctx.save();ctx.beginPath();ctx.rect(-26,-60,52,61);ctx.clip();
      traveller(scared?Math.sin(t/51):0,28,0,scared?.78:.83,scared?'back':'proud');
      ctx.restore();
      box(-20,-5,40,25,5,edge);box(-18,-3,36,20,4,'#733448');rect(-16,-2,32,2,'#c57353');
    });
  }
  function finger(t){
    const p=between(t,100,460)+.12*pulse(t,300,458,488,730);
    const x=round(334-42*p),y=round(217-46*p);
    DayBoss.sleeve(342,161,x+81,y+18,28);
    at(x,y,()=>{
      DayBoss.sleeve(77,19,28,20,32);
      oval(26,24,35,37,edge);oval(26,24,31,33,paper);
      box(-26,-12,69,60,14,edge);box(-22,-9,60,53,11,'#c44d38');
      for(let i=0;i<3;i++){
        const x=-9+i*15,y=10+i*3;
        box(x-3,y,20,31-i*3,6,'#873445');box(x,y,15,27-i*3,5,'#f58055');
        rect(x+2,y+3,11,4,'#ffbd75');
      }
      oval(5,-1,19,20,edge);oval(7,-1,16,16,'#ff975c');
      box(-39,-16,50,33,11,edge);box(-35,-13,45,27,11,'#d25841');
      oval(-20,-4,17,16,edge);oval(-19,-5,14,13,'#ff9c61');oval(-21,-9,9,6,'#ffd090');
      rect(-26,-13,10,2,paper);line(-6,-11,5,-11,'#ffb56c',4);
    });
  }
  function report(t,stamp){
    const p=between(t,stamp?270:40,stamp?760:590);
    const y=round(246-p*(stamp?134:143)+(stamp?4*pulse(t,850,925,950,1080):8*pulse(t,490,562,580,720)));
    const x=stamp?280:285;
    if(!stamp)DayBoss.sleeve(295,142,x+71,y+50);
    else DayBoss.sleeve(281,143,377,165,24);
    at(x,y,()=>{
      box(-70,4,146,114,3,'#471f32b5');box(-72,0,144,112,2,edge);rect(-69,3,138,106,'#ffe4ac');
      rect(-67,4,132,99,paper);rect(-56,13,112,2,'#c78a62');
      if(!stamp){
        label('РАСХОДЫ',-56,24,'#91504c',1);label('900',44,19,ink,2,'right',1);
        label('КЛИКИ',-56,48,'#91504c');label('30',44,42,ink,2,'right',1);rect(-56,63,112,2,'#c78a62');
        label('CPC = ?',0,73,'#ca3b3c',2,'center',1);
      }else{
        actor(-34,40,.23,()=>Applicant.portrait(0));
        for(let i=0;i<6;i++)rect(-7,24+i*6,54-i%3*5,2,'#c58c6b');
        if(t>925){
          const s=round(8*(1-between(t,925,1100)));
          box(-57-s,49-s,114+s*2,41+2*s,3,'#bb2737');
          rect(-54-s,52-s,108+2*s,35+2*s,paper);
          label('ОТКАЗ',0,58,'#bf2636',3,'center',1);
        }
      }
    });
    if(!stamp){
      at(x+61,y+36,()=>{
        box(-5,-10,28,45,10,edge);box(-2,-7,21,39,8,'#b4483b');
        for(let i=0;i<3;i++){
          box(2,-4+i*11,17,10,4,'#ff9456');rect(4,-3+i*11,11,2,lit);
        }
        box(-10,-10,24,17,7,edge);box(-7,-7,18,11,5,'#ff9f65');rect(-4,-6,9,4,'#ffd296');
      });
    }else{
      const hit=pulse(t,600,925,1020,1370);
      const u=between(t,515,925)-between(t,1040,1560);
      const handX=round(x+130*(1-u)),handY=round(127+58*hit-28*pulse(t,180,540,600,895));
      DayBoss.sleeve(377,165,handX+28,handY-52,24);
      at(handX,handY,()=>{
        box(21,-78,27,50,6,edge);box(25,-75,19,44,4,paper);
        box(-63,-27,126,33,5,edge);rect(-59,-24,118,23,'#953c38');rect(-59,-6,118,4,'#e14c36');
        box(-18,-83,36,60,10,edge);box(-14,-79,28,54,10,'#784455');
        rect(-10,-70,6,30,'#d38458');oval(0,-74,27,22,edge);oval(0,-74,23,18,'#9f4950');oval(-6,-81,10,5,lit);
        box(-24,-79,53,49,11,edge);box(-21,-75,46,41,9,'#b74537');
        for(let i=0;i<3;i++){
          box(-18,-69+i*11,39,11,5,'#ff9254');rect(-13,-68+i*11,23,3,lit);
        }
        box(-23,-80,39,18,7,edge);box(-20,-77,32,12,5,'#ffaf69');rect(-16,-76,17,3,paper);
      });
    }
  }
  function office(n,t){
    floorDetail(0,t);
    if(n===25){
      character(t,{id:0,mood:0,talking:talk(t),gestureAge:t});
      rect(0,164,480,106,edge);rect(0,166,480,42,'#623042');rect(0,167,480,5,'#cc6952');
      for(let i=0;i<16;i++)rect(14+i*30,175,25,33,'#823844');
      rect(0,211,480,59,'#9d5653');
      for(let i=0;i<18;i++)line(i*29,212,i*37-60,270,'#29193279',1);
      chairBack(t,false);
      return;
    }
    const shout=n===13,close=n===9,question=n===11;
    const lean=between(t,60,452)+.11*pulse(t,302,461,488,725);
    const hit=shout?pulse(t,795,925,950,1170):0;
    const k=close?1+.17*lean:question?.86:shout?.94:.97+.03*lean;
    const x=close?240-18*lean:question?174:shout?179:240;
    const y=close?98+5*lean:question?93:shout?100-10*between(t,110,431)+6*hit:98;
    rect(0,0,480,270,shout?'#5414249e':'#19102d94');
    glow(x,104,210,'#e43840',shout?.49:.29);
    if(shout){
      rect(0,0,480,14,'#301f39');rect(0,13,480,3,'#ac605c');
      if(t>310)for(const s of [-1,1])path(edge,2,178+s*3,13,178+s*32,5,178+s*45,12,178+s*72,2);
    }
    paint(layer,()=>DayBoss.paint(t,n));
    blit(layer,x,y,k,240,94);
    DayBoss.desk();
    const lift=pulse(t,0,121,150,350);
    DayBoss.fist(x-100,179+4*lift,false);
    if(close)finger(t);
    else if(question||shout)report(t,shout);
    else{
      DayBoss.fist(x+99,179+3*lift,true);
      chairBack(t,true);
    }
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
        path(edge,11,6,17,17,-1,20,-9);path('#ffb276',7,8,19,19,1,22,-7);
        rect(-15,30,31,5,paper);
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
      label(chars[i],x+2,y+3,edge,2,'center',1);label(chars[i],x,y,i===3?'#ff9876':gold,2,'center',1);ctx.restore();
    }
  }
  function street(warm){
    wash(0,270,'#17203b','#495681','#273455','#16223a');
    towers(55,164,20,0,'#2e4368','#252e53','#6e93b2');
    const r=rng(417);
    for(let j=-2;j<=2;j++){
      const tea=warm&&j===0;
      at(263+j*132,0,()=>{
        rect(-65,29,130,145,edge);rect(-62,32,124,137,tea?'#69374a':'#303962');
        rect(-53,68,107,92,edge);
        for(let i=0;i<4;i++){
          const a=-49+i*25;
          rect(a,71,22,81,tea?'#e78149':'#455b84');
          rect(a,97,22,51,tea?'#ffcc78':'#5678a4');
          poly('#eee8ff36',a,90,a+21,72,a+21,91,a,112);
          rect(a,90,22,3,edge);
          for(let q=0;q<3;q++)rect(a+q*6,142-r()*14,6,21,tea?'#97424a':'#334569');
        }
        rect(-54,149,108,8,edge);rect(-54,149,108,2,tea?gold:'#8ab0d5');
        poly(edge,-68,61,-55,35,55,35,68,61);
        for(let i=-6;i<=6;i++)path(i%2?'#49486d':tea?'#98414c':'#324270',7,i*8-3,37,i*10-3,59);
        rect(-68,65,136,4,edge);
        box(-45,32,90,28,3,edge);box(-42,35,84,22,3,tea?'#a64036':'#435082');
        label(tea?'ЧАЙНАЯ':j===0?'КИНО':'24/7',0,39,tea?'#fff1ac':'#9cb0da',2,'center',1);
        if(tea){
          glow(0,111,107,'#ff8736',.61);
          both(()=>{
            path(edge,2,-53,63,-53,81);box(-61,78,18,28,6,edge);box(-59,80,14,24,6,'#ff643c');
            rect(-55,82,5,20,gold);glow(-52,90,26,'#fa872b',.8);
          });
        }
      });
    }
    rect(0,173,480,97,'#233355');rect(0,178,480,2,'#8faacf');
    for(let i=0;i<135;i++){
      const x=r()*480,y=182+r()*88,w=r()*42;
      rect(x,y,w,1+r()*2,warm&&x>213&&x<297?'#ff91588f':r()>.54?'#698ac265':'#11183160');
    }
    if(warm)glow(268,199,94,'#ff7a27',.57,.31);
    for(const x of [81,412]){
      rect(x,5,6,185,edge);rect(x-5,166,16,26,edge);
      box(x-11,21,28,43,7,edge);rect(x-6,26,18,31,'#98bae3');glow(x+4,44,57,'#85b9ff',.73);
    }
  }
  function drizzle(t,warm){
    const r=rng(532),puddles=rng(320);
    for(let i=0;i<174;i++){
      const v=(r()*270+t*(.18+r()*.11))%270;
      const x=(r()*530-v*.19);
      line(x,v,x-2,v+7,r()>.37?'#d3deff55':'#a9deff2a');
      if(i<19){
        const a=(t+i*521)%850/850;
        const u=round(471*puddles()),v=round(186+r()*78);
        ctx.save();ctx.globalAlpha=.6*(1-a);
        oval(u,v,round(1+a*12),round(a*3),'#aacede');
        if(a>.32)oval(u,v,round(a*12)-1,round(a*3)-1,'#263451');
        ctx.restore();
      }
    }
    if(warm){
      TeaRoom.vapor(259,34,t);TeaRoom.vapor(267,44,t+520);
    }
  }
  function walk(t,warm){
    const p=warm?between(t,150,2730):between(t,50,4540);
    if(warm){
      const lift=between(t,590,1350)+.13*pulse(t,1010,1360,1400,1680);
      at(284-4*lift,148-15*lift,()=>cat(t<836||t%2300<160));
      rect(267,149,29,4,gold);
      glow(279,128,38,'#ff9a30',.25+.1*lift);
      traveller(174+53*p,217-p*22,t,.91,'back',p*4,1-between(p,.85,1));
    }else{
      const x=156+142*p;
      paint(layer,()=>traveller(x,198,t,1.06,'sad',p*8,1-between(p,.94,1)));
      ctx.save();ctx.translate(0,400);ctx.scale(1,-1);ctx.globalAlpha=.28;ctx.drawImage(layer,0,0);ctx.restore();
      ctx.drawImage(layer,0,0);
      rect(0,0,480,270,'#1b39795b');
    }
    drizzle(t,warm);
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
  // Rotate the finished pixel cel. The spout, stream and grip use the
  // same transform so the handle never slides out from under Li's fingers.
  const kettle=surface();
  let kettleReady=false;
  function serve(t,offset){
    if(!kettleReady){
      paint(kettle,()=>TeaRoom.pot(36,30,0,true));kettleReady=true;
    }
    const lift=pulse(t,961,1510,3170,3840);
    const tilt=-.46*pulse(t,1250,1700,2930,3460);
    const x=round(286-17*lift),y=round(174-23*lift);
    const point=(u,v)=>[x+round(u*Math.cos(tilt)-v*Math.sin(tilt)),y+round(u*Math.sin(tilt)+v*Math.cos(tilt))];
    const [sx,sy]=point(-29,-17),[hx,hy]=point(26,-10);
    at(offset,0,()=>{
      const elbow=round(264+7*lift);
      path(edge,18,268,138,elbow-9,153,hx-9,hy-9);
      path('#266968',12,271,141,elbow-6,156,hx-6,hy-6);
      path('#409079',2,elbow-4,155,hx-3,hy-6);
      box(hx-13,hy-8,15,19,3,ink);box(hx-11,hy-6,10,15,2,'#dca257');rect(hx-7,hy-6,2,12,gold);
      box(204,180,121,17,6,edge);box(207,182,115,10,4,'#a44e38');rect(213,183,100,2,lit);
      oval(286,181,round(24-lift*6),4,'#502537');
      dish(234,173,t,between(t,1520,3080));
      if(t>1460&&t<3160){
        const q=between(t,1460,1550),end=between(t,3060,3160);
        const top=round(sy+(168-sy)*end),base=round(sy+(168-sy)*q);
        path('#b04421',3,sx-2,top,233,base);path('#fba243',1,sx-1,top,234,base);
        rect(234,top+((t%120)/120)*(base-top),1,2,paper);
        if(q===1)rect(230,166+round(Math.sin(t/57)),9,1,lit);
      }
      ctx.save();ctx.translate(x,y);ctx.rotate(tilt);ctx.drawImage(kettle,0,0,72,48,-36,-30,72,48);ctx.restore();
      TeaRoom.vapor(sx,sy,t);
      box(hx-7,hy-8,16,18,5,ink);box(hx-5,hy-6,12,14,4,'#bf5844');
      for(let i=-1;i<=1;i++)box(hx-4,hy+i*4,10,4,1,'#ffb975');
      box(hx-6,hy-6,6,9,2,'#ec8650');rect(hx-5,hy-5,4,4,'#ffda8c');
    });
  }
  function book(t){
    const slide=between(t,130,970),open=between(t,754,1510);
    at(241,254-98*slide-5*pulse(t,615,950,967,1210),()=>{
      oval(5,37,102,11,'#1b142c88');
      box(-4,-43,96,91,6,edge);box(-1,-41,90,85,4,'#ac4d43');
      rect(-1,-36,86,77,'#d18c58');rect(1,-36,82,72,paper);
      label('УРОК 1',42,-18,'#994037',1.5,'center',.5);
      label('Реклама',44,0,ink,1.5,'center',.5);rect(12,18,57,2,'#dea65b');
      if(open<.49){
        const w=Math.max(7,round(90*(1-open*2)));
        box(0,-42,w,87,3,'#1c3745');rect(3,-38,w-6,78,'#267773');
        rect(6,-38,3,78,'#70b388');
      }else{
        const w=Math.max(7,round(92*(open*2-1)));
        box(-w,-42,w+4,88,4,edge);rect(-w+2,-40,w,82,'#a04642');
        rect(-w+6,-36,w-4,77,'#cc8657');rect(-w+6,-36,w-4,72,'#ffe5b6');
        if(w>66)at(-43,-2,()=>cat(true));
      }
      // A second and third leaf follow the cover, catching the light.
      for(const start of [855,1170]){
        const flip=between(t,start,start+520);
        if(!flip||flip===1)continue;
        const lift=round(11*Math.sin(flip*Math.PI)),w=round(78*Math.cos(flip*Math.PI));
        poly('#c17b57',0,-34,w,-34-lift,w,38-lift,0,38);
        poly('#ffefc3',0,-35,w,-35-lift,w,35-lift,0,36);
        line(0,-35,w,-35-lift,paper,2);
        for(let i=0;i<5;i++)line(round(w*.2),-20+i*7,round(w*.84),-20+i*7-lift*.8,'#d6a078');
      }
      rect(-3,-39,5,77,'#c58767');
      rect(1,-38,4,94,'#ae2540');rect(2,-38,2,89,'#fd4a43');
      if(t>1690)spark(79,-30,gold,round(3+2*Math.sin(t/250)));
    });
  }
  function table(n,t){
    const close=n===20||n===23,alone=n===17;
    at(240,111,()=>TeaRoom.animate(t,false));
    if(n===22){
      rect(0,0,480,270,'#592c4388');glow(240,134,144,'#ffa851',.73);
      const push=between(t,0,2450);
      actor(240,156-5*push,2.06+.42*push,()=>dish(0,0,t));
      for(let j=0;j<3;j++)TeaRoom.vapor(219+j*20,122,t*1.6+j*725);
      return;
    }
    if(n<=19){
      const guestX=alone?196:180;
      ctx.save();ctx.beginPath();ctx.rect(0,0,480,166);ctx.clip();
      const sigh=alone?between(t,190,1320):n===19?between(t,1770,2910):1-between(t,410,1210);
      const shiver=alone?pulse(t,450,713,970,1420):0;
      actor(guestX+2*shiver*Math.sin(t/43),112+round(5*sigh+Math.sin(t/573)),.71,()=>{
        Applicant.clothes(0,0);
        at(0,3*sigh,()=>Applicant.face(0,{
          look:3-4*sigh,blink:pulse(t,513,602,678,782)+pulse(t,1930,2010,alone?2310:2080,alone?2390:2150),
          worry:n!==18||t<1570,talk:n===19&&talk(t),drop:alone?8+t%1600/80:0
        }));
      });
      ctx.restore();
      oval(guestX,168,57,3,'#2516347a');
      if(alone)for(const i of [-1,1]){
        const fall=(t+412*(i+1))%1820;
        oval(guestX+i*36,112+54*between(fall,360,860),1,2,'#90d0e8');
      }
      if(n===19){
        const explain=pulse(t,175,560,1790,2300);
        const palm=round(152-13*explain+3*Math.sin(t/212));
        path(edge,14,189,143,207,152,217,palm-5);
        path(teal,10,191,145,209,154,219,palm-3);
        box(216,palm-6,10,13,2,edge);rect(218,palm-4,5,9,paper);
        at(225,palm,()=>{          oval(9,-1,9,7,edge);oval(9,-1,7,5,'#ffbb77');line(8,-6,15,-10,'#ffbb77',3);
        });
      }
      at(guestX-9,186,()=>{
        oval(2,6,32,6,'#271734a1');
        poly(edge,-21,-10,23,-10,30,10,-30,10);
        poly('#dc7e49',-21,-8,22,-8,27,8,-27,8);
        rect(-21,-8,43,6,paper);rect(-16,-10,18,4,lit);
        poly('#ffc45e',-23,-6,23,-6,26,6,-26,6);
      });
    }
    if(!alone){
      const p=n===18?between(t,0,946):1;
      const x=n<=19?307+133*(1-p):240,y=close?122:n===21?90:n===18?112:118;
      const nod=close?pulse(t,286,631,778,1150)+pulse(t,2150,2520,2680,3100):0;
      actor(x,y+round(nod*4),close?1.51:n<20?.85:.95,()=>masterLi(t,{
        talking:n!==19&&talk(t),nod:nod>.65,bright:n>=20,explain:n===21,age:t,serving:n===18
      }));
      if(close)glow(169,81,110,'#ff9e46',.23);
    }
    if(n===17||n===18||n===19){
      const nap=TeaCat.pose(t,5000,false,false);
      actor(alone?294:338,197,.8,()=>TeaCat.body(nap));
      if(alone)TeaRoom.pot(258,176,t);
      else if(n===18)serve(t,round(133*(1-between(t,0,946))));
      else dish(224,178,t);
    }
    if(n===21){
      book(t);
      const wake=between(t,1280,1890);
      const catPose=TeaCat.pose(t,5000,false,false);
      actor(151,170,.84,()=>TeaCat.body({...catPose,curl:1-wake,blink:t<1670||catPose.blink,lift:3*wake}));
    }
    if(n===23)dish(311,184,t);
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
  function background(n){
    if(n===1||n===3||n===4)skyline();
    else if(n===2)at(0,20,()=>Ride.paint('bus'));
    else if(n===5||n===24)Commute.facade(companies[0]);
    else if(n===6||n===14)corridor();
    else if(n===7)rect(0,0,480,270,edge);
    else if(n<=13||n===25)floorArt(0);
    else if(n<=16)street(n===16);
    else at(240,111,TeaRoom.backdrop);
  }
  function render(index,t){
    const shot=DayStory.shots[index],n=index+1;
    if(n!==cached){
      paint(plate,()=>background(n));cached=n;
    }
    paint(frame,()=>{
      rect(0,0,480,270,sky);
      ctx.drawImage(plate,0,0);
      switch(n){
        case 1:Morning.bridge(t,shot.duration);break;
        case 2:{
          at(0,20,()=>Ride.draw('bus',companies[0],t));
          const sun=pulse(t,210,904,1190,1600)+pulse(t,2030,2730,3070,4050);
          glow(111,113,157,'#ffb55c',.29*sun);
          ctx.save();ctx.globalAlpha=sun;
          const x=93+round(t*.021);
          poly('#ffe3a51a',x,70,x+29,70,x-123,227,x-181,227);
          ctx.restore();
          break;
        }
        case 3:busStop(t);break;
        case 4:run(t);break;
        case 5:case 24:agency(t,n===24);break;
        case 6:case 14:hall(t,n===14);break;
        case 7:red(t);break;
        case 8:case 9:case 11:case 13:case 25:office(n,t);break;
        case 10:case 12:panic(t,n===12);break;
        case 15:case 16:walk(t,n===16);break;
        default:table(n,t);break;
      }
      if(n===22)steam(between(t,shot.duration-1370,shot.duration-90));
    });
    return frame;
  }
  return {render,medal};
})();
