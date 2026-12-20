'use strict';

// Two passes down the same street. The storefront and skyline are baked into
// the room canvas. The hero, birds, doors and foreground move independently.
const Commute=(()=>{
  const {halo}=CityPaint;
  const edge='#1b1932',brass='#ca7953',light='#ffce83';
  function skyline(working){
    const sky=ctx.createLinearGradient(0,-25,0,137);
    const colors=working?['#514d91','#bc6994','#ff9c71','#ffdc94']:['#343264','#865189','#ef8180','#ffbe79'];
    colors.forEach((c,i)=>sky.addColorStop(i/3,c));
    rect(-200,-400,900,920,sky);
    const rand=rng(4521);
    for(let i=0;i<85;i++){
      const u=rand()*490-133,y=rand()*86-35;
      rect(u,y,1,1,'#ffdfc1ab');
      if(i%5===0){
        rect(u,y,rand()*41+11,2,'#ffdec933');
        rect(u+8,y-2,rand()*17+5,2,'#ffdec924');
      }
    }
    const sy=working?55:77;
    halo(151,sy,96,'#ffb45b',.65);
    oval(151,sy,26,26,'#ffedac');
    for(let i=0;i<4;i++)rect(111,sy+4+i*5,86,1+i*.7,working?'#ffb876':'#ff9a78');
    for(let j=0;j<3;j++){
      const col=['#ba6780','#714269','#393155'][j];
      for(let x=-175;x<350;){
        const w=round(12+rand()*22),y=round(80+j*21+rand()*38-22);
        rect(x,y,w,160-y,col);rect(x+4,y-4,w-8,6,col);rect(x+2,y,2,158-y,'#ffba9e48');
        if(rand()>.5){rect(x+6,y-15,1,17,col);rect(x+6,y-15,1,2,'#ffba7a');}
        for(let u=x+5;u<x+w-3;u+=6)for(let v=y+4;v<144;v+=6){
          if(rand()<.62)rect(u,v,3,3,rand()>.5?'#ffcf8e95':'#c294af82');
        }
        x+=w+round(2*rand());
      }
    }
    // Wires, railway and reflections below the embankment.
    for(const y of [22,26,36]){
      path('#443052',1,-50,y-29,46,y-7,104,y+4,157,y+8,208,y+5,278,y-8,340,y-32);
    }
    rect(-200,126,590,4,'#211e3b');rect(-200,126,590,1,'#ee987e');
    for(let x=-143;x<360;x+=48){
      rect(x,130,5,24,edge);path(edge,3,x-10,131,x,140,x+12,131);
    }
    rect(-200,142,900,118,'#27243f');rect(-200,143,900,14,'#413552');
    for(let x=-140;x<340;x+=25){
      rect(x,130,3,18,edge);rect(x,130,2,1,light);
    }
    rect(-180,132,580,2,edge);rect(-180,139,580,1,edge);
    for(let i=0;i<132;i++)rect(rand()*515-172,144+rand()*14,1+rand()*13,1,i%3?'#ce777e76':'#ffdd914e');
    // A little bakery just opening up.
    rect(-210,-300,248,470,'#342440');
    for(let y=-80;y<158;y+=15)rect(-210,y,248,2,'#4b324b');
    box(-46,52,97,100,6,edge);box(-42,56,89,92,4,'#9e555c');rect(-39,60,82,83,'#f18b64');
    for(let i=0;i<3;i++){
      for(let j=0;j<5;j++){
        const x=-30+15*j,y=88+i*23;
        oval(x,y,6,5,'#90424d');oval(x,y-1,5,4,'#ffbc6b');line(x-1,y-3,x+1,y,'#ffdd98');
      }
      rect(-38,94+i*23,81,3,'#603348');
    }
    for(const x of [-20,16,36])rect(x,69,3,74,'#66384d');
    poly(edge,-51,37,46,37,59,68,-53,68);
    for(let j=0;j<8;j++){
      const x=-50+13*j,c=j%2?'#f4ba83':'#bb495d';
      poly(c,x,40,x+12,40,x+15,64,x,64);box(x,60,14,12,5,edge);box(x,60,12,10,4,c);
    }
    halo(22,95,62,'#ffab50',.44);
    // Paving blocks are foreshortened towards the kerb.
    rect(-200,155,900,389,'#30243e');rect(-200,157,900,42,'#6b465e');
    rect(-200,157,900,2,'#ef9973');
    for(let x=-160;x<710;x+=42)line(x,159,x+round((x-240)*.32),201,'#38283f',2);
    for(const y of [164,179,194,213]){
      rect(-200,y,900,2,'#38243e');rect(-200,y+2,900,1,'#a76967');
    }
    for(let j=0;j<128;j++)rect(rand()*776-151,159+rand()*57,rand()*16+1,1,j%3?'#ffc18640':'#ffdcaf4d');
    halo(156,175,121,'#ff9460',.47,.17);
    // Old tram stop, street lamp and windblown canopy.
    rect(77,17,6,152,edge);rect(81,20,1,145,brass);
    path(edge,4,79,35,91,20,107,20,111,26);
    box(100,26,24,21,4,edge);box(103,28,18,17,4,'#dd854c');box(106,29,12,14,3,'#ffe3a4');
    rect(111,28,2,16,brass);rect(100,40,24,2,edge);halo(111,34,32,'#ffad50',.58);
    box(64,64,31,49,4,edge);box(66,66,27,45,3,'#63818a');box(68,68,23,41,2,'#2c3e56');
    box(71,72,16,13,3,light);rect(73,74,12,6,edge);rect(78,74,2,6,light);
    rect(73,83,3,4,edge);rect(82,83,3,4,edge);
    for(let j=0;j<4;j++)rect(72,92+j*4,j===3?9:15,1,'#9fb9aa');
    box(72,157,16,14,3,edge);
    for(let i=0;i<44;i++){
      const x=rand()*138-53,y=rand()*45-18-x*.18,r=round(rand()*10+8);
      oval(x,y,r+1,r+1,edge);oval(x,y,r,r,'#27334b');oval(x+2,y-4,r,r-3,i%2?'#425363':'#2b555e');
      rect(x+r-5,y-2,5,2,'#b98760');
    }
  }
  function facade(job,working){
    skyline(working);
    const tint=stageColors[job.art];
    const wall=['#47324a','#543650','#47375f','#224365','#254755','#53354a','#20405e'][job.art];
    rect(253,-230,452,392,edge);rect(258,-220,441,380,wall);
    for(let x=263;x<672;x+=44){
      rect(x,-200,41,356,'#302841');rect(x+2,-183,3,340,'#69445d');
      rect(x+8,-175,29,316,wall);rect(x+10,-140,2,275,'#655073');
    }
    // Recessed doorway and lit vestibule.
    box(277,40,127,126,7,edge);rect(281,49,119,113,brass);rect(284,50,113,113,edge);
    rect(290,56,101,106,'#7f4455');rect(299,66,82,91,'#df805d');rect(310,74,61,83,'#995466');
    rect(314,80,54,74,'#683c58');rect(316,82,50,72,'#ffc580');rect(340,81,3,75,'#a85b50');
    poly('#ffaf64',290,161,314,151,366,151,391,161);
    for(let i=0;i<3;i++){
      const x=272-i*8,y=162+i*6;
      rect(x,y,142+i*16,6,edge);rect(x+2,y+1,138+i*16,3,'#735472');rect(x+2,y+1,138+i*16,1,'#f0a377');
    }
    for(const x of [268,411,492]){
      box(x-8,70,17,35,4,edge);box(x-5,72,11,31,3,brass);
      rect(x-3,76,7,23,'#ffe0a0');rect(x-6,86,13,2,edge);
      halo(x,86,30,'#ffbe5e',.56);
    }
    box(231,30,176,34,5,edge);box(234,32,170,29,4,'#85615f');
    rect(237,34,164,24,'#262036');rect(241,56,156,1,tint);
    const size=measure(job.company,1.5,.5)>143?1:1.5;
    label(job.company,314,size===1?42:40,tint,size,'center',.5);
    halo(310,46,87,tint,.23,.33);
    for(const x of [233,405]){rect(x,32,1,27,tint);rect(x+1,34,2,2,paper);}
    // Company colours echo the corresponding office in the skyline.
    at(211,47,()=>{
      box(-19,-17,37,34,5,edge);box(-17,-15,33,30,4,brass);box(-15,-13,29,26,3,'#2b233d');
      if(job.art===0){
        line(-2,0,6,8,light,3);oval(-4,-3,7,7,'#ed5148');oval(-5,-5,3,2,'#ff8d68');oval(8,-6,3,3,paper);
      }else if(job.art===1){
        oval(0,4,6,5,tint);
        for(const x of [-9,-3,3,9])oval(x,Math.abs(x)===9?-3:-7,2,3,tint);
      }else if(job.art===4){
        spark(0,0,tint,10);spark(6,5,paper,3);
      }else if(job.art===2){
        for(let j=0;j<3;j++)rect(-9+j*7,2-j*4,5,7+j*4,tint);
        path(paper,1,-10,-3,-5,-7,0,-6,6,-10);
      }else if(job.art===5){
        oval(0,-2,7,7,tint);rect(-9,0,18,6,tint);rect(-2,7,4,2,light);spark(2,-5,paper,3);
      }else if(job.art===6)label('$',0,-9,tint,2,'center',.5);
      else path(tint,3,-8,7,-8,-9,5,6,5,-9);
    });
    // Access reader with a little brass trim.
    box(267,116,18,31,3,edge);rect(270,119,12,24,'#695266');rect(271,122,10,7,edge);
    rect(272,132,8,7,'#b9d1db');rect(273,134,6,1,'#51304b');
    for(const x of [433,481]){
      box(x-16,137,32,30,6,edge);box(x-13,139,26,25,4,'#88535a');rect(x-14,141,28,3,brass);
      for(let i=0;i<12;i++)oval(x+Math.sin(i*5)*14,136-i*3,8,9,i%3?'#254251':'#427067');
    }
  }
  function leg(phase,back,hip){
    // The foot stays on the paving during the stance half of a stride.
    const p=phase%1,step=p<.5?1-4*p:-Math.cos((p-.5)*Math.PI*2);
    const lift=p<.5?0:Math.sin((p-.5)*Math.PI*2);
    const foot=round(13*step),heel=round(-5-9*lift),knee=round(foot*.52+lift*11+3);
    path(edge,11,-5,hip-4,knee-5,-23,foot-6,heel-5);
    path(back?'#252038':'#3c3953',7,-3,hip-3,knee-3,-21,foot-4,heel-3);
    if(!back)path('#635074',2,2,hip+1,knee+2,-21,foot,heel-2);
    box(foot-6,heel-2,17,8,2,edge);rect(foot-4,heel,11,3,back?'#4a3143':'#724355');
    rect(foot-3,heel+2,10,1,brass);rect(foot+1,heel,4,1,light);
  }
  function walker(t,rank,working){
    const cycle=working?620:540,p=(t%cycle)/cycle;
    const bounce=round(Math.cos(p*4*Math.PI)*1.6);
    const arm=round(10*Math.cos(p*2*Math.PI)),hip=-34+bounce;
    const coat=['#2e5773','#326481','#42618b','#337792','#246674','#32678b','#574578','#5f3c5d'][rank];
    oval(0,1,26,4,'#20162f85');
    leg(p+.5,true,hip);
    at(0,bounce,()=>{
      path(edge,10,-2,-61,7-arm,-44,10-arm,-35);
      path(coat,6,0,-59,9-arm,-43,12-arm,-34);
      box(10-arm,-36,9,9,3,edge);box(11-arm,-35,7,6,2,'#eb9063');
    });
    leg(p,false,hip);
    at(0,bounce,()=>{
      poly(edge,-13,-61,-5,-68,9,-65,16,-54,14,-36,17,-29,-14,-29,-10,-43);
      poly(coat,-10,-59,-4,-65,8,-62,13,-54,11,-37,13,-32,-10,-32,-7,-47);
      path('#7eacaa',2,-10,-56,-7,-62,0,-65);
      poly(paper,6,-63,14,-57,13,-45);poly('#e85448',9,-60,15,-58,17,-47,14,-50);
      if(working){
        path('#ffbd5e',1,0,-60,8,-46,12,-58);
        box(5,-48,10,13,1,edge);rect(6,-47,8,11,paper);rect(6,-46,8,3,'#ed665a');rect(8,-41,4,3,coat);
      }
      // Near arm follows the opposite foot. A folder becomes a work bag.
      const hand=working?arm-3:8,wrist=working?-31:-45;
      if(!working){
        poly(edge,1,-59,19,-60,24,-36,6,-33);
        poly('#ec9e49',4,-57,17,-58,21,-38,8,-35);
        line(4,-56,16,-57,paper,2);
      }else{
        box(hand-7,-29,14,10,3,edge);rect(hand-4,-26,8,5,brass);
        box(hand-15,-23,31,20,3,edge);box(hand-13,-21,27,16,2,'#803f42');
        rect(hand-12,-21,25,7,'#b0614c');rect(hand-11,-21,22,1,'#ed9b60');
        rect(hand-2,-15,5,5,edge);rect(hand-1,-15,3,3,gold);
      }
      const elbow=working?-10+round(arm*.58):-10;
      path(edge,12,-12,-63,elbow-6,-50,hand-6,wrist-6);
      path(coat,8,-10,-61,elbow-4,-48,hand-4,wrist-4);
      path('#568ca0',2,-10,-58,elbow-4,-47,hand-2,wrist-2);
      box(hand-4,wrist-4,11,10,3,edge);box(hand-2,wrist-3,7,7,2,'#ffa370');rect(hand,wrist-3,4,2,'#ffdc90');
      at(working?1:4,-79+round(Math.sin(p*6.28)),()=>{
        poly(edge,-18,-9,-4,-24,17,-16,22,-8,21,0,26,5,22,8,22,13,16,20,4,20,-12,13,-18,5);
        poly('#d46656',-15,-8,-3,-21,16,-13,19,-8,19,1,23,5,19,7,19,13,15,17,4,17,-10,11,-15,2);
        poly('#ffb477',-2,-13,14,-11,18,-8,17,1,22,5,17,6,17,13,14,15,6,15,-5,8);
        const base=rank<3?-24:-20;
        poly(edge,-17,12,-25,3,-21,0,-28,-6,-22,-9,-27,-17,-16,-16,-19,base,-6,-20,1,base-6,8,-20,20,base+1,19,-18,27,-15,20,-7,14,-9,8,-4,3,-6,-2,6,-10,6);
        poly('#58283a',-17,8,-21,3,-17,0,-23,-5,-17,-8,-23,-14,-13,-13,-15,base+5,-4,-17,1,base-1,7,-16,17,base+5,15,-16,23,-14,18,-10,12,-12,8,-7,0,-10,-5,3,-11,3);
        path('#ac503b',3,-20,-12,-10,-10,1,-17,13,-15);path('#fb9256',2,-18,-13,-11,-12,-6,-14);
        oval(-6,5,6,7,edge);oval(-5,5,4,5,'#ec8a5c');rect(-6,3,3,4,'#bc5142');
        if(t%1700>895&&t%1700<974)line(11,1,17,1,ink,2);
        else{oval(14,0,4,6,ink);oval(14,0,3,4,paper);rect(14,-3,3,7,ink);rect(14,-2,2,2,paper);}
        if(rank>=6)path(edge,2,-1,-1,8,-2,10,5,19,5,20,-3,8,-3);
        path(edge,2,9,working?-7:-10,17,-7);
        path(ink,1,11,working?10:12,16,working?12:10,20,10);
        rect(9,7,5,2,'#ec795e');
        if(!working)sweatDrop(1,4+round(t/140)%6,.55);
      });
    });
  }
  function cross(t,job,working){
    const cycle=working?620:540;
    const pass=between(t,working?1780:1630,2180),tint=stageColors[job.art];
    // Silhouettes and lit train windows behind the railing.
    const train=223-t/8;
    ctx.save();ctx.beginPath();ctx.rect(97,109,155,17);ctx.clip();
    for(let i=0;i<4;i++){
      const x=round(train)+48*i;
      box(x,113,47,13,3,edge);rect(x+2,115,42,1,'#f49b86');
      for(let j=0;j<6;j++)rect(x+4+j*7,118,4,4,light);
    }
    ctx.restore();
    for(let j=0;j<3;j++){
      const x=96+t/31+19*j,y=58-j*7+3*Math.sin(t/281+j);
      const flap=Math.sin(t/106+j*2)*3;
      path('#633552',1,x-5,y+flap,x,y+2,x+5,y+flap);
    }
    for(const side of [-1,1]){
      const w=round(50-44*pass),x=side<0?290:391-w;
      rect(x,64,w,97,edge);rect(x+2,66,w-4,93,'#315274');
      if(w>14){
        rect(x+4,67,w-8,89,'#384362');rect(x+5,68,w-10,42,'#77536c');
        rect(x+4,68,w-8,2,tint);rect(x+5,121,w-10,2,'#d79075');
        poly('#eeeaff27',x+3,98,x+w-3,76,x+w-3,95,x+3,117);
        rect(side<0?x+w-6:x+4,107,2,24,light);
      }
    }
    rect(273,124,6,3,pass>.4?mint:'#ff9874');
    if(pass>0){
      halo(339,121,82,'#ffc472',pass*.55);
      poly('#ffce772c',340-pass*39,159,340+pass*39,159,428,196,236,196);
    }
    for(let i=0;i<11;i++){
      const v=(i*33+t/19)%162;
      const x=94+(11*i+v*.8)%148+4*Math.sin(v/7+i);
      rect(x,v,4,1,i%2?'#f2b663':'#d77664');rect(x+1,v-1,2,1,'#ffdf8e');
    }
    const step=52*t/cycle;
    const rank=working?job.index+1:job.index;
    at(working?118+step:92+step,181,()=>walker(t,rank,working));
  }
  return {facade,cross};
})();
