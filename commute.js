'use strict';

// Street-level views of the seven offices. The roof, trim and emblem match
// the landmark on the map. Only the doors and their reflections move.
const Commute=(()=>{
  const {halo}=CityPaint;
  const edge='#201b37',lit='#ffd692';
  function morning(){
    const sky=ctx.createLinearGradient(0,-12,0,148);
    ['#4c4277','#b86793','#ff9982','#ffce87'].forEach((c,i)=>sky.addColorStop(i/3,c));
    rect(-180,-335,860,880,sky);
    const rand=rng(122);
    for(let i=0;i<43;i++){
      const x=rand()*720-139,y=rand()*93-39;
      rect(x,y,round(14+rand()*49),2,'#ffe9cc2d');
      if(i%4===0)rect(x+12,y-3,20,1,'#ffecb833');
    }
    halo(126,78,109,'#ffa55e',.73);oval(126,78,30,30,'#ffefa8');
    for(let i=0;i<4;i++)rect(88,81+i*5,80,1+i%2,'#ffb177');
    for(let j=0;j<2;j++){
      const shade=['#b9667e','#59416b'][j];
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
    halo(103,197,165,'#ff9770',.54,.14);
    for(const x of [-73,31,92,386,452,567]){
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
  function emblem(id,c){
    box(-26,-20,52,40,10,edge);box(-23,-17,46,34,8,c);box(-21,-15,42,30,7,'#402843');
    if(id===0){
      line(-4,-3,9,9,edge,6);line(-4,-3,10,10,lit,3);
      oval(-5,-2,11,11,edge);oval(-5,-2,9,9,'#d13945');oval(-6,-4,8,7,'#ff6b4f');
      rect(-10,-8,7,2,'#ffb477');oval(12,-7,5,5,edge);oval(12,-7,4,4,paper);
    }else if(id===1){
      oval(0,5,7,6,c);
      for(const x of [-11,-4,4,11])oval(x,Math.abs(x)===11?-3:-8,3,4,c);
    }else if(id===4){
      spark(0,0,c,11);spark(8,5,paper,3);spark(-9,-6,gold,3);
    }else if(id===2){
      for(let j=0;j<3;j++)rect(-11+j*8,3-j*4,6,7+j*4,c);
      path(paper,1,-11,-2,-5,-7,0,-6,7,-11);
    }else if(id===5){
      oval(0,-2,8,8,c);rect(-10,0,20,6,c);rect(-2,7,4,2,lit);spark(3,-5,paper,3);
    }else if(id===6)label('$',0,-9,c,2,'center',.5);
    else path(c,4,-10,7,-10,-11,6,7,6,-11);
  }
  function facade(job){
    morning();
    const id=job.art,tint=stageColors[id];
    const stone=['#bf6352','#b04f76','#44588e','#294f77','#735084','#2c7376','#813e56'][id];
    at(240,0,()=>{
      if(id){
        const up=job.index*24;
        box(-81,61-up,162,97+up,5,edge);rect(-78,64-up,156,94+up,stone);
        for(let j=0;j<job.index;j++){
          const y=65-(j+1)*24;
          rect(-78,y,156,3,edge);
          for(let i=-3;i<=3;i++){
            rect(i*21-9,y+5,18,17,edge);rect(i*21-7,y+7,14,13,'#353454');
            rect(i*21-7,y+7,14,6,(i+j)%3?tint:'#ecab80');
            rect(i*21-7,y+9,14,10,'#48406a94');
          }
        }
      }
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
      if(id===0||id===1){
        // Recessed brickwork and a striped awning on the smaller shops.
        for(let j=0;j<7;j++)both(()=>{
          rect(-92,109+j*8,7,2,'#ffae6a66');
          rect(-95,108+j*8,3,6,'#682e4f61');
        });
      }
      rect(-103,66,206,11,edge);rect(-100,68,200,3,tint);
      rect(-89,93,178,12,edge);rect(-87,96,174,4,stone);
      for(let i=0;i<5;i++)rect(-80+i*35,101,21,2,lit);
      both(()=>{
        if(id===0||id===1){
          for(let j=0;j<6;j++){
            const x=-85+j*8,c=j%2?tint:stone;
            box(x-1,104,10,9,2,edge);box(x,104,8,7,2,c);rect(x,105,8,2,'#fff3b782');
          }
        }else{
          rect(-92,104,4,56,tint);rect(-92,105,3,55,'#35285866');
          rect(-39,107,3,60,'#c6846a');
          for(let j=0;j<3;j++)rect(-84,134+j*8,46,2,'#30243a');
        }
      });
      // Back wall of the vestibule, glimpsed through opening doors.
      rect(-35,105,70,72,edge);rect(-31,108,62,64,'#dd805b');
      rect(-19,115,38,54,'#ffda94');rect(-29,154,58,3,'#9e5860');
      rect(-115,174,230,8,edge);rect(-113,175,226,2,'#efa672');
      rect(-105,168,210,7,edge);rect(-103,169,206,3,'#ffcc88');
      both(()=>{
        oval(-112,179,22,4,'#231d3d85');box(-126,155,28,23,3,edge);
        rect(-123,159,22,16,'#9c4c4e');rect(-123,159,22,3,'#ffb87b');
        oval(-112,145,16,15,edge);oval(-112,143,14,13,'#245061');oval(-114,138,11,8,'#529078');
        rect(-120,133,7,2,lit);
      });
      box(-101,68,202,31,5,edge);box(-98,70,196,25,3,stone);
      rect(-95,72,190,21,'#342442');
      const size=measure(job.company,2,.5)<=182?2:1.5;
      label(job.company,0,round(83-size*4),tint,size,'center',.5);
      at(0,49,()=>emblem(id,tint));
      halo(0,83,106,tint,.21,.42);
    });
    halo(134,96,76,'#ffab65',.41);
    const shade=ctx.createLinearGradient(0,190,0,294);
    shade.addColorStop(0,'#16142900');shade.addColorStop(1,'#121228');
    rect(-150,190,820,180,shade);
  }
  function doors(t){
    const p=between(t,1070,1690);
    at(240,0,()=>{
      both(()=>{
        const w=round(31-27*p);
        rect(-31,107,w,61,edge);rect(-29,109,w-3,56,'#56435f');
        if(w>=12){
          rect(-29,110,w-4,28,'#a36172');
          poly('#ffd9aa44',-29,132,-34+w,138-w,-34+w,149-w,-29,143);
          rect(-36+w,135,2,13,lit);
        }
      });
      if(p>0){
        poly('#ffcc772c',-26*p,167,26*p,167,56*p,222,-56*p,222);
        halo(0,140,65,'#ffc47a',p*.64);
      }
      const shine=pulse(t,260,570,630,1060);
      if(shine)spark(18,37,paper,round(5*shine));
    });
  }
  return {facade,doors};
})();
