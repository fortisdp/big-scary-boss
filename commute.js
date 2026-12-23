'use strict';

// Street-level views of the seven offices. The roof, trim and emblem match
// the landmark on the map. The rooftop signs animate separately from the doors.
const Commute=(()=>{
  const {halo}=CityPaint;
  const edge='#201b37',lit='#ffd692';
  function streetscape(id){
    const dark=[2,3,4,6].includes(id);
    const sky=ctx.createLinearGradient(0,-12,0,148);
    const skies=[
      ['#4c4277','#b86793','#ff9982','#ffce87'],
      ['#755e9b','#db7188','#ffad74','#ffe196'],
      ['#222451','#5f487e','#c06e87','#f8937a'],
      ['#0d1230','#222d67','#2c6591','#6fbfec'],
      ['#151837','#47295e','#894181','#c75894'],
      ['#24314a','#326570','#da8960','#ffb674'],
      ['#141330','#28214e','#5a3e69','#996280']
    ];
    skies[id].forEach((c,i)=>sky.addColorStop(i/3,c));
    rect(-180,-335,860,880,sky);
    const rand=rng(122+id);
    for(let i=0;i<43;i++){
      const x=rand()*720-139,y=rand()*93-39;
      if(dark)spark(x,y+38,'#f7dbbc',i%5?0:2);
      else rect(x,y,round(14+rand()*49),2,'#ffe9cc2d');
      if(i%4===0)rect(x+12,y-3,20,1,'#ffecb833');
    }
    const sunX=id===2||id===1?365:122,sunY=dark?46:78;
    halo(sunX,sunY,98,dark?'#ba99ff':'#ffa55e',.72);oval(sunX,sunY,dark?19:29,dark?19:29,dark?'#ffe5e7':'#ffefa8');
    if(id===4)oval(sunX+7,sunY-5,18,18,'#4e2b61');
    if(!dark)for(let i=0;i<4;i++)rect(sunX-35,sunY+3+i*5,74,1+i%2,'#ffb177');
    for(let j=0;j<2;j++){
      const shade=(dark?['#423759','#242344']:['#b9667e','#59416b'])[j];
      for(let x=-148;x<660;){
        const w=round(15+rand()*29),y=round(57+j*29+rand()*56);
        rect(x,y,w,184-y,shade);rect(x+4,y-4,w-8,6,shade);rect(x+2,y,2,170-y,'#ffba9e55');
        if(rand()>.5)rect(x+6,y-15,1,17,shade);
        for(let u=x+5;u<x+w-3;u+=7)for(let v=y+4;v<166;v+=8)
          if(rand()<.5)rect(u,v,3,4,rand()>.5?'#ffcf8e95':'#cc8da882');
        x+=w+2;
      }
    }
    rect(-145,168,810,480,'#332e4c');
    for(const y of [235,242,272,276]){
      rect(-140,y,806,3,'#26223a');rect(-140,y+3,806,1,'#514361');
    }
    for(let x=-180;x<680;x+=97)rect(x,253,55,3,'#625069');
    for(const [y,c] of [[168,'#f79d78'],[170,'#634663'],[197,'#443754'],[200,'#a5676a'],[202,'#42304b'],[231,'#34253f']])
      rect(-150,y,820,234-y,c);
    for(let x=-110;x<630;x+=50)line(x,172,x+(x-240)*.7,236,'#392943',2);
    for(let i=0;i<110;i++)rect(-130+rand()*780,172+rand()*65,4+rand()*19,1,'#ffb67533');
    halo(sunX,197,165,dark?'#996ebd':'#ff9770',.54,.14);
    for(const x of id>1?[-64,40,439,527]:[-73,31,92,386,452,567]){
      rect(x-4,126,9,48,edge);
      for(let j=0;j<9;j++){
        const a=x+round(rand()*55-27),b=134-round(rand()*31),r=round(13+rand()*11);
        oval(a,b,r,r,edge);oval(a,b-2,r-2,r-3,'#284055');
        oval(a,b-7,r-4,r-8,'#376371');
        for(let k=0;k<6;k++){
          const u=a-9+round(rand()*16),v=b-r+round(rand()*12);
          box(u,v,k%2?5:7,3,1,k===1?'#d89879':'#568071');
        }
      }
    }
  }
  // Rooflines and silhouettes repeat the map's landmarks at street scale.
  function wing(x,y,w,h,wall,light,rows,cols){
    box(x,y,w,h,4,edge);rect(x+3,y+3,w-6,h-5,wall);
    rect(x+4,y+4,w-8,2,light);rect(x+5,y+8,3,h-13,'#ffffff31');
    const dx=Math.floor((w-14)/cols),dy=Math.floor((h-10)/rows);
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const a=x+7+i*dx,b=y+8+j*dy;
      rect(a,b,dx-2,dy-3,edge);rect(a+1,b+1,dx-4,dy-6,'#39344f');
      if((3*i+j*2)%7>1)rect(a+1,b+1,dx-4,dy-6,(i+j)%4?light:lit);
      rect(a+1,b+4,dx-4,dy-8,'#25255263');
    }
  }
  function spire(x,y,w,h,color){
    poly(edge,x-w,y,x,y-h,x+w,y,x+w-4,y+4,x-w+4,y+4);
    poly(color,x-w+5,y,x,y-h+6,x+w-4,y);
    poly('#24132e83',x,y-h+7,x+w-4,y,x,y);
    path('#ffb576',1,x-w+5,y-1,x,y-h+6,x,y-1);
    rect(x-1,y-h-5,3,8,lit);
  }
  const tealLight='#73fffc';
  function shop(id,wall,c,jobTitle){
    if(id===1){
      wing(-92,65,184,100,wall,c,3,12);
      wing(-61,41,122,39,'#833052','#ffcb82',2,8);
      for(const x of [-90,86]){
        box(x-8,75,19,99,6,edge);rect(x-4,79,11,90,'#993858');rect(x-2,79,4,89,c);
      }
      for(const y of [66,90,132,155])rect(-97,y,194,2,'#ffc78e');
    }else if(id===4){
      wing(-75,68,150,98,'#553663',c,4,10);
      oval(0,72,54,54,edge);oval(0,71,50,50,'#803c99');
      oval(-9,63,38,39,'#b85cae');oval(-20,48,16,16,'#d071ae');
      for(const x of [-38,-23,23,38])line(x,66,x*.31,23,'#efd092',2);
      rect(-1,9,3,21,gold);oval(0,10,10,10,gold);oval(4,6,9,9,'#4e295b');
      for(const x of [-80,80]){
        wing(x-21,65,42,106,wall,'#ff85c2',4,2);
        spire(x,65,24,36,'#a452aa');
      }
    }else if(id===2){
      wing(-95,38,79,133,'#374771','#5ccee0',8,4);
      wing(11,4,86,167,'#284474','#64c8ef',10,4);
      for(const x of [-102,6,92]){
        rect(x,51,8,116,edge);rect(x+2,52,4,113,'#67adff');
      }
      wing(-54,57,110,34,'#293258','#92e2ff',1,9);
      rect(-30,84,60,86,edge);
    }else if(id===5){
      wing(-53,12,106,117,'#21505d',mint,8,7);
      wing(-87,48,174,117,'#225968','#47c49f',6,9);
      for(let i=0;i<8;i++){
        const x=-99+27*i;
        rect(x,72,10,99,edge);rect(x+2,74,6,95,'#4a9895');rect(x+3,74,2,94,'#ceefa9');
        rect(x-2,158,14,11,edge);rect(x,157,10,3,lit);
      }
    }else if(id===6){
      wing(-77,70,154,96,'#632d4f','#d9745a',5,9);
      for(const x of [-81,0,81]){
        const y=x?65:36,w=x?20:29;
        wing(x-w,y,w*2,170-y,'#582c48','#ff966d',5,x?2:3);
        spire(x,y,w+5,x?39:35,'#b03253');
        for(const s of [-1,1])rect(x+w*s-1,y+6,3,161-y,'#d47577');
      }
    }else{
      wing(-105,72,201,98,'#21577b','#49beff',5,12);
      for(let y=-128;y<144;y++){
        const r=Math.max(0,Math.min(1,(y+12)/123)),x=round(-31-52*r*r),w=round(78+54*r);
        rect(x-3,y,w+6,1,edge);rect(x,y,w,1,'#203457');
        rect(x+2,y,w-17,1,'#295787');rect(x+5,y,3,1,tealLight);
        rect(x+w-16,y,4,1,'#5e90c2');rect(x+round(w*.64),y,2,1,'#356299');
        if(y%11===0)rect(x+3,y,w-6,1,'#70cbde');
      }
      for(const [x,y] of [[-83,20],[-68,72]]){
        oval(x+59,y,65,15,edge);oval(x+59,y-4,62,13,'#31629a');oval(x+59,y-6,60,11,tealLight);
        oval(x+59,y-8,59,9,'#16334f');
      }
      rect(-6,-52,72,128,edge);rect(-3,-53,66,125,'#245283');rect(-2,-50,3,110,tealLight);
    }
    // An illuminated nameplate over the entrance. The foreground signage
    // stays readable even for the longest company name on a phone.
    const y=78;
    box(-104,y,208,30,6,edge);box(-101,y+3,202,23,4,wall);
    box(-97,y+5,194,19,2,'#251d39');
    const size=measure(jobTitle,2,.5)<=184?2:1.5;
    label(jobTitle,0,y+round(15-size*4),c,size,'center',.5);
    halo(0,92,113,c,.24,.34);
  }

  function rooftop(id,t){
    if(id===1){
      at(0,51,()=>{
        both(()=>{
          poly(edge,-30,-5,-30,-35,-8,-23);
          poly('#fa8a40',-27,-6,-27,-30,-12,-21);
          poly('#ad3950',-24,-15,-24,-24,-17,-19);
        });
        box(-31,-22,63,47,16,edge);box(-28,-19,57,40,13,'#ff9737');
        poly('#c94e31',-7,-19,7,-19,0,-8);
        both(()=>{
          if(t>570&&t<796)path(ink,3,-18,-1,-14,-4,-10,-1);
          else{oval(-13,-1,4,6,ink);rect(-15,-4,3,3,paper);}
          oval(-7,11,9,6,paper);
          path(paper,2,-20,6,-38,2);line(-20,9,-37,12,paper,2);
        });
        poly('#89324c',-5,5,5,5,0,10);
      });
    }else if(id===4){
      box(-36,38,72,39,17,edge);box(-33,41,66,33,15,'#ff71ac');
      oval(0,57,27,13,paper);
      at(round(11*Math.sin(t/330)),57,()=>{
        oval(0,0,13,13,ink);oval(0,0,10,10,'#36dfd0');rect(-2,-8,5,16,ink);rect(-6,-7,4,4,paper);
      });
    }else if(id===2){
      box(-39,23,81,52,5,edge);box(-36,26,75,46,3,'#245478');rect(-33,29,69,40,'#122741');
      for(let i=0;i<5;i++){
        const h=round((10+i*4+5*Math.sin(i*2))*between(t,80*i,700+90*i));
        rect(i*13-28,66-h,8,h,'#31c1d0');rect(i*13-28,64-h,8,3,tealLight);
      }
      path(paper,1,-27,49,-11,40,5,44,26,32);
    }else if(id===5){
      at(4*Math.sin(t/161),45,()=>{
        oval(0,-19,6,7,edge);oval(0,-19,3,4,gold);
        box(-20,-16,40,38,16,edge);box(-17,-13,34,32,13,'#da6b29');
        box(-16,-11,26,26,9,'#ffb835');rect(-9,-6,5,14,paper);
        oval(0,20,6,6,gold);box(-27,9,54,12,3,edge);rect(-24,12,48,6,gold);
        halo(-4,0,46,'#ffb75a',.42);
      });
    }else if(id===6){
      oval(0,55,22,22,ink);oval(0,55,19,19,lit);oval(0,55,16,16,'#742a47');
      label('$',0,44,paper,3,'center',1);
      for(let j=0;j<3;j++){
        const x=round(-145+t*.146+j*28),y=round(37+12*Math.sin(t/390+j)),wing=8*Math.sin(t/75+j);
        poly(edge,x-10,y-wing,x,y,x+10,y-wing,x+6,y+2,x+3,y+2,x,y+6,x-3,y+2,x-7,y+2);
      }
    }else if(id===3){
      path(tealLight,6,17,50,17,15,42,48,42,13);
      rect(10,t/15%60,43,2,'#b8faff70');halo(25,34,55,tealLight,.43);
    }
  }
  function paddle(c){
    box(-26,-20,52,40,10,edge);box(-23,-17,46,34,8,c);box(-21,-15,42,30,7,'#402843');
    line(-4,-3,9,9,edge,6);line(-4,-3,10,10,lit,3);
    oval(-5,-2,11,11,edge);oval(-5,-2,9,9,'#d13945');oval(-6,-4,8,7,'#ff6b4f');
    rect(-10,-8,7,2,'#ffb477');oval(12,-7,5,5,edge);oval(12,-7,4,4,paper);
  }
  function facade(job){
    streetscape(job.art);
    const id=job.art,tint=stageColors[id];
    const stone=['#bf6352','#b04f76','#44588e','#294f77','#735084','#2c7376','#813e56'][id];
    at(240,0,()=>{
      if(id)shop(id,stone,tint,job.company);
      else{
        box(-99,71,198,106,6,edge);rect(-95,76,190,95,stone);
        for(let i=0;i<11;i++)rect(-95,85+i*8,190,1,'#351b3c48');
        both(()=>{
          rect(-93,75,6,96,'#ffbb833f');
          box(-84,107,46,54,3,edge);rect(-81,110,40,48,'#594267');
          rect(-80,111,38,20,'#f8a675');rect(-80,114,38,15,'#da756a');
          rect(-80,133,38,23,'#87546b');
          poly('#fde6be45',-80,137,-56,111,-46,111,-80,149);
          rect(-63,109,3,49,edge);rect(-82,130,41,3,edge);
          rect(-86,157,49,6,edge);rect(-85,158,47,2,lit);
          rect(-96,78,3,91,tint);
          rect(-81,68,6,14,edge);rect(-48,68,6,14,edge);
        });
        // Recessed brickwork and a striped awning on the agency.
        for(let j=0;j<7;j++)both(()=>{
          rect(-92,109+j*8,7,2,'#ffae6a66');
          rect(-95,108+j*8,3,6,'#682e4f61');
        });
        rect(-103,66,206,11,edge);rect(-100,68,200,3,tint);
        rect(-89,93,178,12,edge);rect(-87,96,174,4,stone);
        for(let i=0;i<5;i++)rect(-80+i*35,101,21,2,lit);
        both(()=>{
          for(let j=0;j<6;j++){
            const x=-85+j*8,c=j%2?tint:stone;
            box(x-1,104,10,9,2,edge);box(x,104,8,7,2,c);rect(x,105,8,2,'#fff3b782');
          }
        });
        box(-101,68,202,31,5,edge);box(-98,70,196,25,3,stone);
        rect(-95,72,190,21,'#342442');
        const size=measure(job.company,2,.5)<=182?2:1.5;
        label(job.company,0,round(83-size*4),tint,size,'center',.5);
        at(0,49,()=>paddle(tint));
        halo(0,83,106,tint,.21,.42);
      }
      // Back wall of the vestibule, glimpsed through opening doors.
      rect(-35,105,70,72,edge);rect(-31,108,62,64,'#dd805b');
      rect(-19,115,38,54,'#ffda94');rect(-29,154,58,3,'#9e5860');
      rect(-115,174,230,8,edge);rect(-113,175,226,2,'#efa672');
      rect(-105,168,210,7,edge);rect(-103,169,206,3,'#ffcc88');
      if(id<2)both(()=>{
        oval(-112,179,22,4,'#231d3d85');box(-126,155,28,23,3,edge);
        rect(-123,159,22,16,'#9c4c4e');rect(-123,159,22,3,'#ffb87b');
        oval(-112,145,16,15,edge);oval(-112,143,14,13,'#245061');oval(-114,138,11,8,'#529078');
        rect(-120,133,7,2,lit);
      });
    });
    halo(134,96,76,tint,.32);
    const shade=ctx.createLinearGradient(0,190,0,294);
    shade.addColorStop(0,'#16142900');shade.addColorStop(1,'#121228');
    rect(-150,190,820,180,shade);
  }
  function doors(t,job){
    const p=between(t,1070,1690);
    at(240,0,()=>{
      both(()=>{
        const w=round(31-27*p);
        rect(-31,107,w,61,edge);rect(-29,109,w-3,56,job.art===3?'#23477b':'#56435f');
        if(w>=12){
          rect(-29,110,w-4,28,job.art?stageColors[job.art]+'7f':'#a36172');
          poly('#ffd9aa44',-29,132,-34+w,138-w,-34+w,149-w,-29,143);
          rect(-36+w,135,2,13,lit);
        }
      });
      if(p>0){
        poly('#ffcc772c',-26*p,167,26*p,167,56*p,222,-56*p,222);
        halo(0,140,65,'#ffc47a',p*.64);
      }
      const shine=pulse(t,260,570,630,1060);
      if(job.art)rooftop(job.art,t);
      else if(shine)spark(18,37,paper,round(5*shine));
    });
  }
  return {facade,doors,streetscape};
})();
