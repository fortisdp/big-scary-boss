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
  function cat(blink=false){
    poly(ink,-15,-15,-6,-10,5,-10,15,-15,14,3,11,10,5,13,-6,13,-12,10,-15,4);
    poly('#f69341',-13,-12,-6,-8,6,-8,13,-12,12,3,9,8,4,11,-5,11,-11,8,-13,3);
    both(()=>{
      poly('#bf5353',-11,-9,-6,-6,-11,-3);
      rect(-12,-1,4,2,'#bb4e2d');rect(-12,3,3,2,'#bb4e2d');
      oval(-5,5,5,4,paper);
      if(blink)path(ink,2,-8,1,-6,-1,-4,1);
      else{oval(-6,0,2,3,ink);rect(-6,-2,1,2,paper);}
      rect(-11,3,3,1,'#f56d62');line(-10,5,-16,4,ink);line(-10,7,-15,8,ink);
    });
    poly('#bf5353',-3,-8,2,-8,0,-3);rect(-2,3,4,2,'#c24949');
    path(ink,1,-3,6,-2,7,0,5,2,7,3,6);
    rect(-5,11,11,2,'#d73c58');oval(0,13,2,2,gold);rect(0,12,1,1,paper);
  }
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
  function traveller(x,feet,t,k=1,pose='walk'){
    const flying=pose==='fly',run=pose==='run'||flying,back=pose==='back'||pose==='proud',sad=pose==='sad',seat=pose==='seat';
    const stride=seat||pose==='still'?0:Math.sin(t/(run?65:sad?275:152));
    const bob=-Math.abs(stride)*(run?6:2);
    if(!flying)oval(x,feet+2,23*k,4*k,'#12132a91');
    actor(x,feet-57*k,k,()=>{
      for(const side of [-1,1]){
        const dx=round(stride*side*(run?23:8));
        const dy=round(Math.min(0,side*stride)*(run?12:4));
        const f=side*6+dx,h=53+dy;
        path(edge,9,side*5-4,30+bob,side*6-4+dx*.6,40+bob,f-4,h);
        path(side<0?'#38304a':'#494869',5,side*5-2,30+bob,side*6-2+dx*.6,40+bob,f-2,h);
        box(f-5,h,13,6,2,edge);rect(f-3,h+4,10,1,'#c69489');
      }
      at(0,bob,()=>{
        box(-14,4,29,34,5,edge);box(-12,5,25,30,5,teal);
        rect(-12,23,23,10,'#274765');rect(-10,16,2,12,'#548d97');
        if(!back){
          poly(paper,-5,12,10,11,7,30);poly('#e53f43',1,13,7,13,8,25,5,28);
        }
        at(back?pose==='proud'?0:-3:run||sad?9:4,pose==='back'?4:pose==='proud'?-2:sad?4:0,()=>{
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
        path(edge,9,-12,16,-16,23,-11,31);path('#397488',5,-10,17,-14,25,-9,31);
        if(flying){
          path(edge,11,5,17,19,7,32,2);path(teal,7,7,19,20,9,34,3);
          oval(38,5,7,6,edge);oval(38,5,5,4,lit);
        }else if(run)folder(9,25);else if(!seat)folder(back?18:sad?-1:11,32);
        box(-8,26,9,9,3,edge);box(-7,27,7,6,2,'#ffb374');
        if((pose==='back'||run)&&t%1000<820){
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
  function bridge(t){
    const p=between(t,0,3400);
    towers(37,173,23,round(39*p),'#49446d','#343456','#fda578');
    for(const x of [95,319,474]){
      box(x-36-39*p,92,70,23,3,edge);box(x-34-39*p,94,66,19,2,'#763860');
      label(x===319?'MEDIA':'24/7',x-1-39*p,96,'#493152',1.5,'center',.5);
      if(t<1450||t<1690&&t%160<100){
        label(x===319?'MEDIA':'24/7',x-1-39*p,96,'#fff4b5',1.5,'center',.5);
        glow(x-39*p,104,60,'#ff284f',.8,.55);
      }
    }
    for(let i=0;i<15;i++)rect(0,175+i*6,480,2,'#b46982');
    const r=rng(71);
    for(let i=0;i<94;i++)rect(204+r()*135+Math.sin(t/340+i)*4,176+r()*90,4+r()*19,2,'#ffd89275');
    for(const x of [78-38*p,459-38*p]){
      rect(x,35,10,153,sky);rect(x,36,3,144,'#ab6179');
      rect(x-3,34,16,5,edge);rect(x+2,31,5,3,'#ff826b');
      for(const dir of [-1,1])for(const u of [24,48,72,96,120]){
        line(x+4,44,x+u*dir,179,'#352e5099',2);
      }
    }
    for(let i=0;i<11;i++){
      const x=70*i-t*.040%70-5;
      rect(x,158,4,39,edge);path('#f7a467',1,x,158,x,180);
    }
    rect(0,160,480,3,'#392b51');rect(0,188,480,14,'#38284c');
    rect(0,190,480,2,'#df7963');
    for(const x of [105,415])poly('#332847',x-45,202,x+45,202,x+19,222,x+19,270,x-19,270,x-19,222);
    at(129+202*p,169+Math.sin(t*.03),()=>{
      for(const x of [-35,29]){
        oval(x,12,8,8,edge);oval(x,12,4,4,'#907084');rect(x-2,11,3,2,ice);
      }
      box(-49,-21,101,34,6,edge);box(-47,-19,97,30,5,'#ee6251');
      box(-47,-19,96,19,4,'#ffde93');rect(-47,1,97,4,'#ffb05e');
      box(-27,-23,42,4,2,'#533455');
      for(let i=0;i<7;i++){
        const x=-44+13*i;
        rect(x,-16,11,14,'#242242');rect(x+1,-15,9,8,'#74587b');
        if(i!==2&&i<6)oval(x+6,-7,3,4,'#292340');
        line(x+2,-10,x+6,-15,'#ffceab');
      }
      rect(44,-15,6,14,edge);rect(44,4,6,4,paper);glow(48,7,25,'#ffae40',.85);
      rect(-48,5,4,3,'#ec3050');rect(22,-1,11,11,edge);rect(24,0,7,9,'#694967');
    });
    for(let i=0;i<5;i++){
      const x=i*169-60-t*.089%169;
      path(edge,4,x,196,x,88,x+11,77,x+20,77);rect(x+14,79,15,4,lit);glow(x+20,82,30,'#ffc06e',.68);
    }
    rect(0,199,480,6,edge);
  }
  function busStop(t){
    const p=between(t,280,1770),d=round(29*between(t,0,510));
    box(-14,44,286,148,12,edge);box(-10,48,277,137,10,'#c7434b');
    rect(0,51,257,86,'#ffc774');rect(0,140,259,10,'#f9a653');
    for(let i=0;i<3;i++){
      box(-10+i*57,61,52,66,5,sky);rect(-6+i*57,65,44,39,'#574166');
      oval(15+i*57,95,15,18,'#24203e');
    }
    rect(172,61,66,124,edge);rect(175,65,59,111,'#483757');
    rect(174,141,62,12,'#aa5c5a');rect(174,169,62,5,lit);
    for(const s of [-1,1]){
      const x=205+s*(d+15)-15;
      box(x,62,31,118,2,edge);box(x+3,66,25,101,3,'#574868');
      poly('#a492a955',x+3,92,x+27,68,x+27,98,x+3,122);
    }
    rect(0,189,480,81,'#ac6562');rect(0,202,480,4,'#eda777');
    rect(293,44,9,150,sky);rect(294,63,2,124,'#847290');
    box(242,37,137,46,6,edge);box(245,40,131,39,5,'#b37974');box(249,43,123,32,4,sky);
    label(t%500<390?'08:57':'08 57',310,48,lit,3,'center',1);glow(310,55,91,'#ff803a',.35,.48);
    traveller(200+67*p,175+28*p-11*Math.sin(p*Math.PI),t,1.18,'run');
  }
  function run(t){
    const p=between(t,0,2100),x=159+160*p;
    towers(82,183,23,t*.05,'#744264','#573960','#ffbc83');
    poly('#624761',0,214,480,108,480,270,0,270);
    poly('#c57867',0,242,480,136,480,270,0,270);
    line(0,224,480,118,lit,4);
    for(let i=0;i<14;i++){
      const a=i*44-t*.12%44;
      line(a,224-a*.22,a+48,263-a*.22,'#944e5b',2);
    }
    const y=247-x*.22;
    traveller(x,y,t,1.46,'run');
    const escape=between(t,200,1780);
    sheet(x-143*escape,y-46-97*escape+7*Math.sin(t/130),t);
    for(let i=0;i<7;i++){
      const f=between(t,320+i*124,1410+i*130);
      at(261+i*13+f*(i%2?-190:158),193-i*3-f*(96+i*10),()=>{
        const b=f?round(14*Math.sin(t/53+i)):1;
        oval(0,0,10,6,sky);oval(0,-1,8,4,'#9c91a2');oval(7,-6,5,5,'#40446c');
        rect(8,-8,2,2,paper);rect(11,-5,5,2,lit);
        poly('#e3cad0',2,1,-6,-2,-10,-4-b,-2,-b,-1,-b/2);
      },i%2===1);
    }
  }
  function agency(t,returning){
    const p=between(t,180,2760);
    Commute.doors(t,companies[0]);
    traveller(198+42*p,213-39*p,t,.62-.10*p,returning?'proud':'back');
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
      oval(240,137,56,38,'#392339');shadow(layer,240+3*Math.sin(t/500),82,.69,.84);
      path('#431d2c',2,215,74,228,78,233,83,245,83,265,74);
      rect(224,80,5,2,'#ff542a');rect(253,80,5,2,'#ff542a');
      for(let i=0;i<45;i++)rect(201,41+i*2,78,1,'#ffefb91d');
      poly('#ffdeb22f',202,87,244,41,266,41,202,111);ctx.restore();
      box(202,106,76,26,3,edge);box(203,107,74,24,2,lit);rect(205,109,70,20,sky);
      label('BIG SCARY',240,111,paper,1,'center');label('BOSS',240,120,gold,1,'center',1);
      oval(278,145,6,6,edge);oval(278,144,4,4,gold);rect(276,142,3,2,paper);
      ctx.restore();
    }
    if(!blast){
      traveller(203,212-6*between(t,450,1400),t,.9,'back');
      for(const x of [191,202,215])if(t>850&&t<1480)line(x,126,x+3,134,gold,2);
      return;
    }
    const f=between(t,90,1190);
    if(f<1){
      for(let j=0;j<13;j++)line(240+41*Math.cos(j*.51),132+25*Math.sin(j*.51),240+202*Math.cos(j*.51),132+144*Math.sin(j*.51),'#ffefb9a3',2);
    }
    const y=110+f*42-49*Math.sin(Math.PI*f)+between(t,1140,1700)*178;
    const size=.51+1.63*f;
    traveller(241-79*f,y+51*size,t,size,'fly');
    actor(253+64*f,120+63*f-64*Math.sin(Math.PI*f)+between(t,1090,1740)*134,.7+1.3*f,()=>folder(0,0));
    for(let i=0;i<9;i++)sheet(239+f*(134*Math.cos(i*2.4)),114+f*(36+Math.sin(i*2.4)*82)+9*Math.sin(i+t/170),t+i*82);
    if(t>=1650&&t<1900)rect(0,0,480,270,'#fff6b733');
  }
  function red(t){
    rect(0,0,480,270,'#070716');
    at(-5,12,()=>redEyes(t,0));
    const glint=pulse(t,520,782,896,1200);
    if(glint){
      line(259,102,290,102,'#8592c7',1);
      spark(256+glint*29,102,paper,round(8*glint));
    }
  }
  function chairBack(t,scared){
    at(194,171,()=>{
      oval(0,55,39,6,'#110e24a0');
      both(()=>{
        rect(-11,12,5,38,edge);rect(-10,14,2,36,'#6f3c49');
        const h=round((scared?3:1)*Math.cos(t/145));
        path(edge,6,-15,10,-20,18,-17,31+h);rect(-18,20,4,8,'#544267');
        box(-22,29+h,9,5,2,edge);
      });
      traveller(0,27,scared?t:0,scared?.7:.83,scared?'back':'proud');
      box(-20,-5,40,25,5,edge);box(-18,-3,36,20,4,'#733448');rect(-16,-2,32,2,'#c57353');
    });
  }
  function finger(t){
    const p=between(t,100,480);
    at(289-33*p,222-58*p,()=>{
      poly(edge,2,5,74,6,136,46,107,114,-18,117,-28,58);
      poly('#293254',4,11,73,10,129,49,101,111,-15,115,-24,57);
      poly('#37436c',25,10,77,11,121,43,109,77,7,72);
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
    const y=round(242-p*132+8*pulse(t,540,610,645,770));
    at(238,y,()=>{
      box(-70,4,146,114,3,'#471f32b5');box(-72,0,144,112,2,edge);rect(-69,3,138,106,'#ffe4ac');
      rect(-67,4,132,99,paper);rect(-56,13,112,2,'#c78a62');
      if(!stamp){
        label('РАСХОДЫ',-56,24,'#91504c',1);label('900',54,19,ink,2,'right',1);
        label('КЛИКИ',-56,48,'#91504c');label('30',54,42,ink,2,'right',1);rect(-56,63,112,2,'#c78a62');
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
    if(stamp){
      const hit=pulse(t,600,925,1020,1370);
      at(238,-33+hit*211,()=>{
        box(-63,-27,126,33,5,edge);rect(-59,-24,118,23,'#953c38');rect(-59,-6,118,4,'#e14c36');
        box(-18,-83,36,60,10,edge);box(-14,-79,28,54,10,'#784455');
        rect(-10,-70,6,30,'#d38458');oval(0,-74,27,22,edge);oval(0,-74,23,18,'#9f4950');oval(-6,-81,10,5,lit);
      });
    }
  }
  function office(n,t){
    const huge=n!==25,shout=n===13,close=n===9,question=n===11;
    const lift=shout?between(t,180,410):0;
    floorDetail(0,t);
    if(huge)rect(0,0,480,270,shout?'#5414249e':'#19102d94');
    paint(layer,()=>character(t,{id:0,mood:huge?-3:0,talking:talk(t),gestureAge:t,fired:shout}));
    if(huge){
      shadow(layer,216,87,2.78,.68);
      glow(229,104,214,'#dd3156',.34);
    }
    const k=close?2.27+.19*between(t,0,550):shout?1.59:question?1.31:huge?1.63+.08*between(t,20,560):1;
    const y=close?106:shout?143:question?83:huge?98:100;
    blit(layer,240,y,k,245,104);
    if(huge)for(const s of [-1,1]){
      const x=240+21*k*s;
      glow(x,y-41*k*lift,20*k,'#ff1020',.85,.69);
    }
    if(close){finger(t);return;}
    const top=huge?185:164;
    rect(0,top,480,86,edge);rect(0,top+2,480,72,'#623042');rect(0,top+3,480,5,'#cc6952');
    for(let i=0;i<16;i++)rect(14+i*30,top+11,25,62,'#823844');
    if(!question&&!shout){
      rect(0,208,480,62,edge);rect(0,211,480,59,huge?'#2b2039':'#9d5653');
      for(let i=0;i<18;i++)line(i*29,212,i*37-60,270,'#29193279',1);
      rect(0,211,480,4,'#23122c69');
    }
    if(question||shout){
      if(shout){
        rect(0,0,480,14,'#301f39');rect(0,13,480,3,'#ac605c');
        if(lift)for(let i=0;i<6;i++)path('#301f39',2,228+i*6,11,135+42*i,5,93+58*i,19);
      }
      report(t,shout);
    }else chairBack(t,huge);
  }
  function counting(t){
    at(240,0,()=>both(side=>{
      const n=Math.min(4,Math.max(0,Math.floor((t-145-(side===1?690:0))/178)));
      at(-67,189+4*Math.cos(t/240+side),()=>{
        box(-18,-2,37,38,9,edge);box(-15,1,31,31,8,'#fc965e');
        for(let i=0;i<4;i++){
          const a=i*8-17,h=n>i?[18,28,32,26][i]:2;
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
    actor(240+Math.sin(t/39)*2,126,1.16,()=>{
      Applicant.clothes(0,1);
      Applicant.face(0,{look:round(4*Math.sin(phase*4)),worry:true,talk:talk(t),drop:round(9+17*(t%905)/905),gulp:1,lift:2});
    });
    if(count)counting(t);
    const chars=count?['900','?','30','1000','?']:['C','T','R','?','?'];
    for(let i=0;i<chars.length;i++){
      const a=phase+i*Math.PI*.4;
      const b=(i-2)*.68+.10*Math.sin(phase);
      const x=240+102*Math.sin(b)+4*Math.cos(a),y=117-80*Math.cos(b)+6*Math.sin(a);
      label(chars[i],x+2,y+3,edge,2,'center',1);label(chars[i],x,y,i===3?'#ff9876':gold,2,'center',1);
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
    const r=rng(532);
    for(let i=0;i<174;i++){
      const v=(r()*270+t*(.18+r()*.11))%270;
      const x=(r()*530-v*.19);
      line(x,v,x-2,v+7,r()>.37?'#d3deff55':'#a9deff2a');
      if(i<19){
        const a=(t+i*521)%850/850;
        rect(x,186+r()*78,2+a*18,1,'#9cc8fb75');
      }
    }
    if(warm){
      TeaRoom.vapor(259,34,t);TeaRoom.vapor(267,44,t+520);
    }
  }
  function walk(t,warm){
    const p=between(t,50,4090);
    if(warm){
      at(286,133,()=>cat(t%2300<160));glow(279,128,38,'#ff9a30',.35);
      traveller(174+53*p,217-p*22,t,.91,'back');
    }else{
      const x=156+142*p;
      paint(layer,()=>traveller(x,198,t,1.06,'sad'));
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
  function book(t){
    const slide=between(t,130,970),open=between(t,1070,1840);
    at(241,256-104*slide,()=>{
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
      rect(-3,-39,5,77,'#c58767');
      rect(1,-38,4,94,'#ae2540');rect(2,-38,2,89,'#fd4a43');
      if(open===1)spark(79,-30,gold,3+2*Math.sin(t/180));
    });
  }
  function table(n,t){
    const close=n===20||n===23,alone=n===17;
    at(240,111,()=>TeaRoom.animate(t,false));
    if(n===22){
      rect(0,0,480,270,'#592c4388');glow(240,134,144,'#ffa851',.73);
      actor(240,156,2.32,()=>dish(0,0,t));
      return;
    }
    if(n<=19){
      const guestX=alone?196:180;
      ctx.save();ctx.beginPath();ctx.rect(0,0,480,166);ctx.clip();
      actor(guestX,113,.71,()=>{
        Applicant.clothes(0,0);
        Applicant.face(0,{look:3,blink:t%3600>3390?1:0,worry:true,talk:n===19&&talk(t),drop:alone?8+t%1600/80:0});
      });
      ctx.restore();
      oval(guestX,168,57,3,'#2516347a');
      if(alone)for(let i=0;i<4;i++)oval(180+19*i,108+(t/37+i*11)%45,1,2,'#90d0e8');
      if(n===19){
        at(216,146+6*Math.sin(t/132),()=>{
          path(edge,12,-22,14,-3,9,3,0);path(teal,8,-20,17,-1,11,4,0);
          oval(9,-1,9,7,edge);oval(9,-1,7,5,'#ffbb77');line(8,-6,15,-10,'#ffbb77',3);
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
      const x=n<=19?301+133*(1-p):240,y=close?122:n===21?90:118;
      actor(x,y,close?1.51:n<20?.85:.95,()=>masterLi(t,{
        talking:n!==19&&talk(t),nod:close,bright:n>=20,explain:n===21,age:t
      }));
      if(close)glow(169,81,110,'#ff9e46',.23);
    }
    if(n===17||n===18||n===19){
      TeaRoom.kitten(alone?294:338,194,t);
      if(alone)TeaRoom.pot(258,176,t);
      else if(n===18){
        const slide=between(t,110,1100),pour=pulse(t,1100,1660,3090,3740);
        at(135*(1-slide),0,()=>{
          box(204,180,121,17,6,edge);box(207,182,115,10,4,'#a44e38');rect(213,183,100,2,lit);
          const x=290-pour*24,y=176-pour*35;
          if(pour>.65){
            path('#e58333',3,x-29,y-18,236,142,234,170);
            rect(235,141+t%160/7,1,6,paper);
          }
          TeaRoom.pot(x,y,t);
          dish(234,173,t,between(t,1560,2870));
        });
      }else dish(224,178,t);
    }
    if(n===21){
      book(t);TeaRoom.kitten(151,163,t);
      if(t>=1480)at(145,159-11*between(t,1480,1970),()=>cat(t<1690));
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
  function render(index,ms){
    const shot=DayStory.shots[index],n=index+1;
    const t=Math.min(ms,shot.action)+Math.max(0,ms-shot.action)*.27;
    if(n!==cached){
      paint(plate,()=>background(n));cached=n;
    }
    paint(frame,()=>{
      rect(0,0,480,270,sky);
      ctx.drawImage(plate,0,0);
      switch(n){
        case 1:bridge(t);break;
        case 2:at(0,20,()=>Ride.draw('bus',companies[0],t));break;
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
      if(n===22)steam(between(ms,shot.duration-1370,shot.duration-90));
    });
    return frame;
  }
  return {render,medal};
})();
