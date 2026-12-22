'use strict';

// Local origin is the bridge of the glasses. The same model is used by the
// camera and by all eight portraits, including the tiny avatar on the map.
const Applicant=(()=>{
  const shape=poly,stroke=path;
  const outline='#191731',hair='#292344',violet='#453661',peach='#ffc18a',rose='#e78060';
  const coats=['#307875','#357e77','#316b76','#385780','#305282','#2d6668','#453f71','#282c50'];

  // `build` narrows everything outside the collar: 1 is the full coat, .5 a slight
  // young man, .25 the bare torso for close-ups with separately drawn arms.
  function clothes(rank,breath,build=1){
    const trim=p=>p.map((v,i)=>i%2||v>-36?v:round(-36+(v+36)*build));
    const poly=(c,...p)=>shape(c,...trim(p)),path=(c,w,...p)=>stroke(c,w,...trim(p));
    const knit=rank<3,coat=coats[rank],shade=knit?'#1b4355':'#202942';
    const edge=knit?'#6fc1a1':rank===7?'#a77b64':'#6089ab';
    both(side=>{
      const d=side<0?2:0;
      poly(outline,0,32,-24,30,-45,39,-73,46,-85,58,-94,92,-92,98,-99,114,-99,237,0,237);
      poly(shade,0,36,-25,34,-45,43,-70,49,-81,60,-90,92,-87,99,-95,115,-95,235,0,235);
      poly(coat,-20,35,-44,43,-70,50,-80,61,-87,89,-77,83,-65,69,-60,108,-7,125,0,91);
      path(edge,3,-84,74,-78,58+d,-70,52+d,-40,43);
      path(shade,3,-67,65,-60,79,-68,103);
      poly('#fff1cf',0,37,-28,34,-33,41,-3,95,0,100);
      poly('#c1adbb',-32,41,-20,62,-11,72,-16,54);
      if(knit){
        path(outline,12,-36,36,-24,63,-6,90);
        path('#285962',8,-34,38,-22,65,-4,92);
        path('#6cb39c',2,-33,41,-19,68,-2,93);
        for(let i=0;i<6;i++)line(-36+i*3,44+i*6,-32+i*3,42+i*6,'#4d9384',2);
      }else{
        poly(outline,-28,33,-49,45,-37,52,-48,58,-9,99,-2,93);
        poly(coat,-30,38,-43,45,-32,52,-42,59,-9,92);
        path(edge,2,-42,58,-33,52,-43,45,-32,39);
        if(side>0&&rank>4)poly(paper,-58,66,-50,58,-46,62,-42,58,-39,66);
      }
    });
    poly('#b8564d',-20,26,21,26,17,46,1,56,-18,45);
    poly(rose,-14,36,14,35,14,46,1,54,-12,46);
    both(side=>{
      const loose=rank<2&&side<0;
      poly(outline,0,54,-21,32,-31,37,loose?-36:-24,loose?31:62,-14,67);
      poly('#fff4cb',-3,54,-21,36,-28,38,loose?-31:-22,loose?36:60,-15,63);
      poly('#ddab88',-29,38,-22,36,-6,54,-16,58,-14,53);
    });
    at(rank<2?-3:0,52+breath,()=>{
      poly(outline,-11,4,-6,-1,6,-1,12,5,6,15,11,37,-9,37,-6,15);
      poly(rank>4?'#913454':'#b84236',-8,5,-4,2,6,2,8,6,3,14,7,33,-6,33,-3,14);
      poly(rank>4?'#ed5263':'#ff8043',-7,5,-4,2,6,2,2,11,-3,11);
      rect(-4,4,6,2,'#ffcf70');
      if(rank>=6)rect(-6,22,13,3,gold);
    });
    if(rank===7){oval(-44,53,6,6,outline);oval(-44,53,4,4,gold);spark(-45,52,paper,2);}
  }

  // A thick forelock with a loose curl on one side and reflected bus-window light.
  function waves(n,lift){
    const loose=n<3;
    const crown=loose?-55:-50;
    poly(outline,-46,10,-53,-2,-57,-22,-51,-38,-37,-53,-8,-62,26,-58,48,-46,55,-32,55,-16,48,8,40,10,37,-14,27,-30,-18,-27,-37,-13,-39,9);
    poly(hair,-46,4,-51,-6,-53,-22,-48,-36,-31,-51,22,-54,45,-43,51,-31,51,-16,45,5,41,5,39,-21,26,-35,-29,-28,-41,-14,-43,5);
    const locks=[[-43,-23,13,14],[-39,-37,14,14],[-25,crown+4,16,13],[-7,crown,17,14],[11,crown+3,19,14],[29,crown+9,15,11],[42,-34,12,14]];
    if(loose)locks.push([-48,-13,9,10],[46,-20,12,11]);
    for(const [x,y,w,h] of locks)oval(x,y,w+3,h+3,outline);
    for(const [x,y,w,h] of locks)oval(x,y,w,h,hair);
    // The bright edge of the curls is broken up into three steps.
    poly(violet,-54,-22,-52,-33,-47,-41,-39,-44,-34,crown+2,-20,crown-5,-9,crown-12,1,crown-12,14,crown-6,23,crown-5,39,-48,42,-40,33,-44,21,-43,11,-47,-11,-41,-31,-35,-40,-25,-42,-36);
    path('#7c5077',3,-53,-25,-49,-37,-42,-41,-37,-40,-34,crown+1,-24,crown-5,-17,crown-4,-9,crown-11,0,crown-11,8,crown-8);
    path('#ffae6f',2,-50,-34,-45,-40,-38,-40,-35,crown+2,-28,crown-3,-23,crown-3);
    path('#e67957',2,-16,crown-5,-9,crown-11,0,crown-11,6,crown-8);
    path('#575681',3,38,-41,46,-37,51,-29,48,-21);
    path(violet,3,35,-36,44,-26,45,-19);
    poly(outline,35,-40,29,-25,12,-16,6,-21,-9,-14,-31,-14,-28,-27,-39,-24,-30,-42,4,-53);
    poly(hair,35,-43,27,-28,14,-20,17,-30,2,-21,-10,-19,-21,-19,-15,-34,-36,-30,-20,-48,3,-55);
    poly(violet,-39,-32,-28,-46,-14,-50,-2,-48,11,-52,25,-48,14,-39,-3,-33,-9,-31,1,-41,-17,-36,-26,-31,-23,-40);
    path('#925774',2,-29,-42,-20,-46,-10,-46);
    path('#65507d',2,-4,-45,6,-47,14,-45);
    if(loose){
      at(lift,0,()=>{
        poly(outline,-19,-30,1,-29,-6,-17,-11,-10,-8,-5,-17,-6,-22,-13,-21,-21,-27,-20);
        poly(hair,-17,-32,-2,-29,-11,-18,-14,-12,-13,-9,-18,-14,-16,-23,-25,-23);
        path(violet,2,-20,-27,-10,-31,1,-36);
      });
      path(outline,3,3,crown-6,12,crown-18,20,crown-19,25,crown-16,26,crown-12);
      path(outline,3,11,crown-5,26,crown-11,34,crown-8);
    }else{
      path('#625381',2,-22,-25,0,-32,17,-42);
      if(n>4)both(()=>path('#927690',3,-44,-3,-47,-11,-45,-18));
      if(n===7)path('#ffcf81',2,-35,-37,-27,-42,-20,-43);
    }
  }

  function glasses(rank,look,blink,worry,shine){
    const frames=rank>=5?'#84543e':'#323052';
    rect(-8,-1,17,5,outline);rect(-6,0,12,1,'#ae8a7a');
    both(side=>{
      const x=-22,y=3;
      rect(-48,-4,12,6,outline);
      oval(x,y+3,20,18,'#be6056');
      oval(x,y,21,19,outline);oval(x,y-1,19,17,frames);
      oval(x,y-1,17,15,outline);
      oval(x,y,16,15,'#e29575');oval(x,y+1,15,14,'#ffcd94');
      oval(x,y+3,14,11,'#dc8472');
      if(blink>.52){
        path(outline,2,-34,3,-27,6,-19,6,-11,3);
      }else{
        const h=worry?11:9;
        oval(x,3,13,h,outline);oval(x,4,12,h-1,'#fffae2');
        const dx=round(-look*side+1);
        at(x+dx,4,()=>{
          oval(0,0,6,8,'#392039');
          oval(0,1,5,6,'#9f533c');
          oval(0,-1,5,6,outline);
          rect(-2,4,4,1,'#ffc368');
          rect(-3,-5,4,4,'#fffef1');rect(2,0,2,2,paper);
        });
        line(-30,13,-22,15,'#b76a64',1);
      }
      // Glints belong to the glass, independently of eye movement.
      path('#d3f6ee',1,-40,0,-37,-7,-33,-11,-28,-13);
      rect(-41,0,1,6,'#85aece');rect(-42,-3,3,2,gold);
      if(shine){
        const d=side>0?-shine:shine;
        poly('#fcffff59',-34+d,-5,-28+d,-9,-32+d,0,-36+d,4);
      }
      if(worry){
        const up=side<0?0:2;
        path(outline,3,-34,-16,-27,-17,-19,-21-up,-15,-24-up);
      }else{
        path(outline,3,-34,-18,-26,-21,-16,-20);
        poly('#f5b17d',-35,1,-33,-5,-25,-10,-17,-9,-9,-3,-10,0);
        if(blink<=.52)path(outline,2,-34,1,-28,-2,-19,-3,-11,0);
      }
    });
  }

  function face(rank,pose){
    const {look=0,blink=0,worry=false,lift=0,talk=false,gulp=0,drop=0,shine=0}=pose;
    both(()=>{
      oval(-46,10,11,13,outline);oval(-46,10,8,10,rose);
      oval(-46,7,7,7,peach);oval(-46,9,4,5,'#b55851');
      rect(-46,11,5,5,'#f59972');
    });
    poly(outline,-47,-22,-30,-44,26,-46,46,-27,47,10,41,26,26,39,11,46,-10,46,-26,40,-41,27,-46,14);
    poly('#b65753',-44,-22,-27,-41,26,-43,43,-25,44,10,38,25,24,37,10,43,-10,43,-24,37,-38,25,-43,14);
    poly(rose,-43,-15,-27,-38,18,-39,41,-18,40,14,31,29,12,40,-11,40,-29,32,-38,23);
    poly(peach,-41,-16,-25,-31,21,-34,38,-20,38,11,31,24,16,35,7,38,-13,38,-32,26,-40,14);
    path('#ffe0a5',2,-42,3,-39,17,-33,23,-27,28);
    both(()=>{
      oval(-29,19,8,4,'#f38b69');
      rect(-31,21,2,2,'#b8615b');rect(-26,23,2,2,'#b8615b');rect(-22,20,2,2,'#b8615b');
    });
    waves(rank,lift);
    // A little forehead between the fringe and the frames keeps the brows readable.
    poly(rose,-36,-12,-30,-22,-22,-27,-25,-22,-8,-28,11,-33,6,-27,26,-33,36,-21,39,-7,13,-6,-16,-8);
    poly(peach,-36,-11,-31,-18,-18,-23,-24,-18,-1,-28,4,-28,0,-22,26,-30,36,-19,38,-11,9,-5,-15,-8);
    glasses(rank,look,blink,worry,shine);
    poly('#bb5548',-3,7,1,7,6,13,4,17,-2,18,-6,15);
    poly('#f88756',-3,6,1,6,5,12,3,15,-4,15,-5,13);
    rect(-3,10,5,2,'#ffdc93');
    if(talk){
      oval(0,27,8,5,outline);rect(-4,28,9,3,'#ed725f');rect(-4,23,8,2,paper);
    }else if(worry&&gulp){
      box(-10,23,21,8,3,outline);rect(-7,25,15,3,paper);rect(-4,28,8,1,'#efa788');
    }else if(worry){
      path(outline,2,-11,28,-7,25,-2,25,2,26,7,25,11,28);
      path('#d16d54',1,-5,30,0,31,5,30);
    }else{
      path(outline,2,-11,24,-7,27,2,28,9,26,12,23);
      if(rank>=4)poly(outline,-10,25,1,26,13,23,7,30,0,32,-6,30);
      if(rank>=4)path(paper,2,-6,26,0,27,8,25);
    }
    if(drop>0){
      at(46,drop,()=>{
        poly('#25405b',0,-12,6,-1,6,3,3,7,-3,7,-6,3,-6,-1);
        poly('#53cfe4',0,-8,4,0,4,3,2,5,-2,5,-4,2,-4,0);
        rect(-2,-1,2,4,'#fcffff');
      });
    }
  }
  function grip(rank,squeeze,build=1){
    const s=round(26*(1-build));
    // A plain manila folder. Fingers on its front edge, thumb behind.
    both(()=>{
      at(s,0,()=>{
        box(-82,16,36,69,12,outline);box(-79,18,32,63,11,'#c1644e');
        box(-90,53,38,56,9,outline);box(-87,56,32,53,7,coats[rank]);
        for(let k=0;k<4;k++)line(-84+k*6,59,-84+k*6,68,'#163951',2);
      });
    });
    box(-64+s,3,129-2*s,117,4,outline);
    rect(-60+s,6,121-2*s,107,'#df8341');
    rect(-54+s,0,108-2*s,24,outline);rect(-51+s,3,102-2*s,20,'#fff4d4');rect(-51+s,7,101-2*s,2,'#ceb096');
    const l=s,q=-s;
    poly(outline,-66+l,166,-66+l,13,-62+l,9,8+q,9,15+q,-4,46+q,-4,54+q,7,63+q,7,67+q,12,67+q,166);
    poly('#e39845',-63+l,165,-63+l,15,-60+l,12,10+q,12,17+q,-1,44+q,-1,52+q,10,62+q,10,64+q,13,64+q,165);
    poly('#ffca66',-62+l,85,-62+l,16,-59+l,13,11+q,13,17+q,0,44+q,0,52+q,11,61+q,11,63+q,14,63+q,74);
    path('#ffed98',2,-61+l,16,-59+l,13,10+q,13,17+q,0,43+q,0,50+q,10,60+q,10);
    both(side=>{
      for(let i=3;i>=0;i--){
        const x=-82+s+(i===1?0:3)+(side<0?0:1),y=16+i*(11-squeeze)+(side===1?2:0),w=26-(i===3?5:0);
        box(x,y,w,16,6,outline);box(x+3,y+2,w-5,12,5,'#d66a53');
        box(x+4,y+2,w-7,9,4,peach);rect(x+w-11,y+4,6,4,'#ffdfa9');
      }
    });
  }
  function draw(rank,t,{inside=false,talk=false,gaze,flinch=0,smile=false,build=1}={}){
    const beat=pulse(t,180,620,750,1060)+pulse(t,1350,1770,1910,2220);
    const breath=round(3*beat),tremble=round(Math.sin(t*.043)*beat);
    const look=gaze??(inside?3-4*between(t,580,705)+2*between(t,1860,1955):
      -3+7*between(t,425,542)-5*between(t,1170,1280)-2*between(t,1960,2040));
    const blink=pulse(t,740,796,838,910)+pulse(t,956,999,1021,1100)+pulse(t,2110,2170,2210,2290);
    const gulp=round(2*pulse(t,1110,1200,1250,1480));
    at(0,-breath,()=>clothes(rank,breath,build));
    at(look*.6,1+gulp-breath*.6-5*flinch,()=>face(rank,{
      look,blink,worry:!smile,lift:breath+round(3*flinch),talk,gulp,drop:inside?0:round(5+17*between(t,315,2050)),
      shine:round(3*Math.sin(t/613))
    }));
    at(tremble,70-breath-6*beat+tremble-9*flinch,()=>grip(rank,round(beat),build));
  }
  function portrait(n){
    clothes(n,0);
    face(n,{worry:n===0,look:n<2?2:0,drop:n===0?15:0,shine:2});
  }
  return {draw,portrait,clothes,face};
})();
