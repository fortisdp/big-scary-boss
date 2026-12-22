'use strict';

function chair(cat) {
  const [deep,mid,light,rim]=cat?['#441d3b','#722747','#a43753','#d46359']:['#192038','#214052','#296072','#509294'];
  box(-66,49,132,116,15,ink);
  box(-63,52,126,111,14,deep);box(-61,52,122,108,13,mid);
  box(-58,55,116,98,12,light);box(-51,58,102,97,11,deep);
  both(()=>{
    path(rim,2,-61,103,-61,67,-58,61,-52,56,-34,55);
    path(deep,2,-53,114,-53,69,-46,60);
    for(const y of [79,104]) {
      path(mid,1,-60,y-6,-56,y,-60,y+5);
      rect(-58,y,3,3,deep);
    }
  });
}

function jacket(cat) {
  const dark=cat?'#332342':'#242641',mid=cat?'#50305a':'#343d68',light=cat?'#8e4372':'#526297';
  both(()=>{
    poly(ink,0,4,-25,9,-45,16,-63,21,-70,28,-82,57,-81,66,-75,69,0,69);
    poly(dark,0,8,-27,13,-60,24,-67,29,-78,57,-76,65,0,65);
    poly(mid,-4,11,-30,15,-61,25,-66,30,-71,46,-56,42,-45,31,-46,58,-26,63,-6,56);
    poly(light,-27,14,-61,24,-67,31,-71,43,-61,29,-32,20);
    path(ink,2,-58,31,-51,44,-52,53);
    poly(ink,-29,12,-48,28,-37,31,-46,37,-15,65,-5,65,-23,14);
    poly(light,-27,14,-43,27,-32,30,-42,37,-13,63,-9,63);
    poly(mid,-25,16,-39,27,-27,29,-39,37,-11,61,-17,35);
    line(-42,37,-17,57,'#7986af');
  });
  poly(ink,-30,12,30,12,10,65,-10,65);
  poly('#bbc1d8',-27,14,27,14,8,64,-8,64);
  poly(ink,-7,42,6,42,12,63,9,68,-10,68,-12,63);
  poly('#ab2638',-4,43,5,43,9,61,7,66,-9,66);
  poly('#f34b37',-4,44,2,44,4,65,-7,65);
  both(()=>{
    poly(ink,0,30,-30,14,-23,44,-18,50);
    poly('#fff5ce',-3,31,-27,19,-18,46);
    poly('#9e97b8',-4,31,-27,20,-12,38);
  });
  if(cat) {
    both(()=>{
      poly(ink,0,39,-17,32,-22,35,-22,50,-17,53,0,46);
      poly('#d62e49',0,41,-17,35,-19,37,-19,50,-16,50,0,44);
      poly('#fa674d',0,41,-16,36,-18,39,-13,43);
    });
    box(-6,36,13,13,3,ink);box(-4,38,9,9,2,'#fa4a3d');
  } else {
    poly(ink,-13,33,12,33,7,45,-7,45);
    poly('#e43537',-9,35,9,35,4,43,-5,43);rect(-5,37,6,2,'#ff8354');
  }
  rect(31,44,16,3,ink);poly('#fff8de',31,44,36,39,39,42,43,39,46,44);
  oval(-34,35,4,4,ink); oval(-34,35,3,3,'#e68731');oval(-35,34,2,2,'#ffdd56');
  rect(-36,33,2,1,paper);
}

function faceBase(angry) {
  const skin=angry?'#fe7053':'#ffad71',light=angry?'#ff9160':'#ffcb86';
  // Ears, sideburns and a square double chin.
  both(()=>{
    box(-54,-10,18,29,7,ink);box(-51,-7,14,23,6,'#d85d48');
    box(-51,-7,12,17,5,skin);path('#b84c3d',2,-48,1,-46,-2,-42,0,-46,6,-42,8);
  });
  box(-44,-47,89,80,21,ink);box(-43,-8,87,45,17,ink);
  box(-32,10,65,30,14,ink);
  box(-41,-44,83,76,20,'#d85d48');box(-40,-5,81,39,15,'#d85d48');box(-29,11,59,26,12,'#d85d48');
  box(-39,-44,76,68,18,skin);box(-38,-6,75,36,13,skin);box(-28,11,53,23,10,skin);
  box(-33,-44,63,44,14,light);box(-36,-35,58,26,12,light);
  box(-22,-34,13,4,2,angry?'#ffb279':'#ffe8a6');rect(-25,-30,5,2,light);
  path('#d77050',1,-10,-23,5,-22,12,-23);
  both(side=>{
    box(-37,5,14,8,3,angry?'#f1443e':'#ff8462');
    rect(-35,7,4,2,angry?'#ff8164':'#ffb477'); rect(-30,7,2,1,paper);
    path('#c65949',1,-26,16,-30,19,-30,23);
    poly(ink,-46,-3,-49,-24,-44,-36,-35,-41,-30,-38,-35,-26,-39,-11,-40,3);
    poly('#5b3040',-44,-6,-46,-24,-42,-33,-35,-37,-38,-25,-42,-7);
    poly('#a25948',-44,-19,-44,-27,-40,-32,-42,-20);
    rect(-45,-16,3,6,'#8f6463');
  });
  // Swept, slightly improbable toupee.
  poly(ink,-42,-30,-46,-39,-39,-47,-40,-53,-30,-50,-24,-57,-7,-58,5,-55,25,-55,38,-50,45,-41,47,-30,43,-18,38,-26,33,-35,23,-38,10,-36,-3,-38,-15,-43,-30,-40);
  poly('#582c3a',-41,-36,-43,-40,-36,-46,-36,-49,-30,-47,-21,-54,-7,-55,4,-52,25,-52,37,-47,43,-39,44,-28,38,-36,28,-41,14,-39,3,-39,-14,-46,-31,-43);
  poly('#8f473b',-39,-39,-32,-45,-21,-52,-7,-53,8,-49,23,-50,36,-45,39,-40,28,-44,10,-42,-9,-47,-18,-49,-32,-43);
  path('#d87b46',2,-29,-47,-19,-52,-8,-52,0,-50);
  rect(5,-49,5,1,'#cc6d3c');rect(17,-49,8,1,'#cc6d3c');
  path('#321d32',1,-15,-55,-4,-51,10,-48,24,-49);
}

function catBase(mood,t) {
  const perk=mood<0?11:mood>0?-3:0;
  both(side=>{
    const flick=pulse((t+side*1230+5200)%5200,1520,1630,1680,1920);
    const twitch=round(perk+flick*7+Math.sin(t/530));
    at(-round(twitch*.5),twitch,()=>{
    poly(ink,-51,-7,-50,-49,-44,-57,-37,-56,-13,-39,-8,-26);
    poly('#e7782b',-48,-8,-47,-48,-43,-53,-38,-52,-15,-36,-16,-26);
    poly('#b43e42',-43,-18,-43,-47,-39,-47,-20,-32);
    poly('#fd8c75',-40,-23,-41,-44,-24,-32);
    path('#ffcd6e',2,-46,-33,-46,-47,-43,-51,-39,-51,-27,-43);
    poly('#ffd891',-39,-28,-42,-37,-36,-34,-34,-41,-31,-34,-27,-35,-28,-31);
    });
  });
  box(-49,-43,99,78,24,ink);box(-46,-40,93,72,22,'#df6328');
  box(-45,-39,88,65,21,'#ffa239');
  both(()=>{
    poly(ink,-40,23,-56,10,-50,10,-57,-4,-47,-1,-30,14);
    poly('#ffa239',-39,20,-50,12,-44,12,-51,0,-43,3,-23,15);
    poly('#be5026',-38,-32,-19,-38,-22,-24);
    poly('#bb4a26',-46,-15,-30,-10,-46,-6);
    poly('#bb4a26',-47,0,-32,4,-44,7);
  });
  poly('#bb4a26',-9,-40,7,-40,0,-24);
  box(-34,4,69,32,15,ink);box(-32,3,65,30,14,'#ffe2a2');
  oval(-13,13,16,11,'#fff0c5');oval(13,13,16,11,'#fff0c5');
  path('#ffcf63',2,-36,-30,-24,-37,-11,-38);rect(-6,-39,4,2,'#ffdc83');
  both(side=>{
    const sway=round(2*Math.sin(t/423+side));
    path(ink,1,-21,14,-41,11,-60,10+sway);
    path(ink,1,-22,17,-45,18,-57,22+sway);
    line(-43,11,-58,10+sway,'#ffda99');line(-43,18,-56,22+sway,'#ffda99');
    rect(-28,10,6,2,'#ffb178');
    rect(-18,12,2,2,'#d89563');rect(-15,15,2,2,'#d89563');
  });
}

function eyes(cat,mood,blink,shock,cheer,look=0,focus=0) {
  rect(-46,-12,93,5,ink);
  rect(-44,-11,88,1,'#6e5361');
  both(side=>{
    const x=cat?-38:-37;
    box(x,-16,35,24,cat?9:6,ink);
    box(x+3,-13,29,18,cat?7:4,'#bbcad4');
    box(x+4,-11,27,15,cat?6:4,'#fff8db');
    if(blink) rect(-29,-4,17,2,ink);
    else if(cheer) path(ink,3,-28,-2,-23,-7,-19,-7,-14,-2);
    else {
      const pupil=shock?-20:-19-look*side;
      if(cat){
        oval(pupil,-4,8,8,'#469881');oval(pupil,-3,7,7,'#88cb8c');
        rect(pupil-3,2,7,2,'#c0ec93');rect(pupil-6,-8,3,2,paper);
      }
      box(pupil-4,shock?-10:-9,shock?11:9,shock?14:12,3,ink);
      rect(pupil-2,-8,3,4,'#fffbe4');rect(pupil+2,-3,1,1,'#febf84');
      if(mood===0&&!shock&&!cat) {
        rect(-32,-11,24,4-side,'#f3a371');rect(-32,-7-side,24,2,ink);
        rect(pupil-3,-4-side,3,2,paper);
      }
      if(mood<0) {
        poly('#ec7651',-33,-12,-7,-12,-7,-2,-15,-4);
        path(ink,2,-32,-12,-10,-4,-7,-4);
      }
    }
    rect(x+6,-15,13,1,cat?'#ffbc51':'#857385');
    line(-32,-6,-29,-10,'#ffffff',2);
    if(mood<0) {
      poly(ink,-39,-21,-33,-24,-6,-15,-4,-10,-11,-10,-35,-16);
    } else if(mood>0||cheer||shock){
      poly(ink,-37,-20,-28,-26,-17,-26,-7,-21,-8,-18,-20,-21,-27,-21);
    } else {
      at(0,side===1?-3:round(-3*focus),()=>{
        poly(ink,-37,-19,-33,-24,-26,-25,-9,-20,-7,-16,-13,-16,-29,-20);
        rect(-32,-23,6,1,'#81403a');
      });
    }
  });
}
function mouth(cat,mood,open,bark=0,t=0) {
  const happy=mood>0;
  if(happy){
    const low=open?33:28;
    poly(ink,-23,13,-9,16,9,16,23,13,19,22,11,low-1,4,low+1,-6,low+1,-13,low-2,-19,22);
    poly('#82273c',-17,18,17,18,10,low-4,5,low-1,-6,low-1,-12,low-4);
    poly(paper,-18,16,-8,18,9,18,18,16,13,21,6,22,-8,22,-14,20);
    if(open){box(-8,26,17,5,2,'#ff6061');rect(-5,27,7,1,'#ffb070');}
    if(cat)both(()=>poly(paper,-16,17,-10,19,-12,24));
  } else if(bark>.06) {
    const w=round(10+10*bark),h=round(11+14*bark);
    box(-w,13,w*2+1,h,round(h*.4),ink);
    box(-w+3,16,w*2-5,h-6,round(h*.27),'#681632');
    box(-w+6,13+h-10,w*2-11,7,3,'#ff585c');
    rect(-w+9,13+h-9,w-7,2,'#ffab80');
    box(-w+5,15,w*2-9,6,2,'#fff6cf');
    rect(3,16,1,3,'#de9c82');
  } else if(open) {
    const v=cat?-4:0;
    box(-16,14+v,33,19,8,ink);
    box(-12,16+v,25,14,6,'#722039');
    box(-10,25+v,21,6,3,'#fa5f63');
    rect(-5,26+v,7,1,'#ffa273');
    box(-12,16+v,25,5,2,'#fff6d6');
    rect(2,16+v,1,3,'#e3a38a');
  } else if(mood<0) {
    box(-11,19,23,8,3,ink);rect(-8,21,17,3,paper);
    for(let x=-5;x<9;x+=5) rect(x,21,1,3,'#c39078');
  } else if(cat) {
    path(ink,2,-10,15,-6,18,-3,18,0,15,4,18,7,18,11,15);rect(0,10,2,6,ink);
  } else {
    path(ink,2,-10,23,-5,21,6,21,10,23);rect(-3,28,8,1,'#ce654a');
  }
  if(cat) {
    poly(ink,-9,6,-6,3,6,3,9,6,2,13,-2,13);
    poly('#fb8171',-6,6,-4,5,6,5,1,10,-1,10);
    rect(-4,5,4,2,'#ffbc99');
  } else {
    const quiver=t?round(Math.sin(t/(open?69:540))*(open?2:1)):0;
    at(0,(happy?-3:open?-1-round(bark*3):0)+quiver,()=>both(()=>{

      poly(ink,0,7,-12,5,-19,8,-27,15,-32,13,-29,20,-23,22,-11,21,0,15);
      poly('#5a2d37',0,10,-12,7,-19,10,-25,16,-29,17,-25,20,-13,19,-4,16);
      poly('#8d4437',-8,10,-16,10,-24,17,-16,14,-9,14);
      path('#bd6443',1,-21,14,-15,10,-11,10);
      path('#ab6654',1,-29,16,-26,18,-22,18);
      line(-17,17,-10,14,'#bc6850');line(-9,12,-6,10,'#e78b52');
    }));
    box(-12,-4,25,17,7,ink);box(-10,-4,21,15,6,'#db6042');
    box(-9,-6,17,14,6,'#ff955c');rect(-6,-3,8,3,'#ffe398');
    rect(-8,0,4,1,'#ffd284');rect(3,7,4,2,'#b14e3e');
  }
}
// The jacket continues below the desk when seated. Its waist, vents and
// second button come into view when the boss pushes up from the chair.
function torso(id,y,mood,t,talking) {
  const [dark,mid,light]=suits[id];
  ctx.save();ctx.beginPath();ctx.rect(-80,0,160,166-y);ctx.clip();
  both(()=>{
    poly(ink,0,9,-29,14,-53,20,-60,31,-51,54,-56,113,0,113);
    poly(dark,0,12,-28,17,-51,22,-56,33,-48,54,-53,112,0,112);
    poly(mid,0,15,-28,16,-50,23,-53,37,-44,55,-45,85,-38,97,-40,111,-8,111,-2,96);
    poly(light,-27,16,-51,22,-55,29,-45,25);
    poly(ink,-26,12,-45,27,-35,33,-43,39,-7,79,0,79,0,22);
    poly(light,-25,17,-41,27,-30,33,-39,39,-3,76,0,71);
    poly(mid,-25,19,-37,27,-27,33,-36,39,0,74,-11,45);
    path(dark,2,-47,66,-39,77,-22,83);
    path(ink,2,-42,87,-23,90,-23,94,-42,92);
    line(-41,87,-23,89,light);
  });
  poly(ink,-31,15,31,15,0,77);
  poly('#b3b4d1',-28,16,27,16,0,70);
  poly(ink,-7,41,6,41,11,56,0,75,-11,56);
  poly('#ad2943',-4,41,4,41,8,55,0,70,-8,55);
  poly('#fa4939',-4,45,1,46,4,59,-1,68,-7,55);
  both(()=>{
    poly(ink,0,31,-29,13,-21,49,-16,53);
    poly(paper,-2,33,-25,21,-17,49);
    poly('#b0aac8',-5,35,-24,23,-14,43);
  });
  if(id===1){
    both(()=>{
      poly(ink,0,40,-19,33,-23,37,-22,53,-16,55,0,47);
      poly('#cc2942',0,42,-18,36,-20,39,-19,52,-15,52,0,45);
      poly('#ff624c',0,42,-16,37,-18,40,-14,45);
    });
    box(-7,37,14,15,3,ink);box(-5,39,10,11,2,'#fa4a3d');rect(-3,40,6,2,'#ffab5d');
  }else if(id===2){
    both(()=>{for(let i=0;i<6;i++)oval(-22+4*i,32+i*3,3,3,'#fff6d3');});
    oval(0,48,7,7,ink);oval(0,48,5,5,gold);oval(0,48,3,4,'#00a9a2');
  }else if(id===3){
    box(-24,33,48,29,4,ink);box(-22,36,44,24,2,'#445272');
    rect(-19,40,38,16,ink);
    for(let i=0;i<7;i++){
      const h=round((talking?7:4)+(talking?6:3)*Math.sin(t/(talking?61:270)+i));
      rect(-17+5*i,54-h,4,h,mood<0?'#f46665':'#62eee0');
    }
  }else{
    poly(ink,-13,35,12,35,7,48,-7,48);
    poly('#e43537',-9,37,9,37,4,46,-5,46);rect(-5,40,6,2,'#ff8354');
  }
  rect(29,46,16,3,ink);poly('#fff8de',29,46,34,41,37,44,41,40,44,46);
  for(const [x,v] of [[-35,36],[0,80],[0,96]]){
    oval(x,v,4,4,ink);oval(x,v,3,3,'#d56f39');oval(x-1,v-1,2,2,gold);
    rect(x-2,v-2,2,1,paper);
  }
  if(id===0){
    for(let i=0;i<3;i++)line(-6+i,53+i*6,5-i,48+i*6,'#ffc16b',2);
    // Miniature enamel pin in the colours of the agency.
    line(-36,37,-30,43,ink,4);line(-36,37,-30,43,gold,2);
    oval(-36,35,5,5,ink);oval(-36,35,4,4,'#e74240');rect(-38,32,3,2,'#ffba73');oval(-30,34,2,2,paper);
  }else if(id===1){
    oval(0,53,7,7,ink);oval(0,53,5,5,'#d57836');oval(-1,52,4,4,gold);
    rect(-3,49,4,2,paper);rect(-3,54,6,1,'#913635');rect(-1,55,2,2,'#913635');
  }else if(id===2){
    path('#93d1bf',2,-37,40,-28,35,-38,28);
    rect(-2,46,3,2,paper);rect(0,49,2,2,'#51efc0');
  }
  ctx.restore();
}

function tabbyTail(t,mood,pose){
  // Delayed bends pass along the tail from the base to the white tip.
  const wave=mood<0?128:460;
  for(const outline of [true,false])for(let j=0;j<=24;j++){
    const f=j/24,a=t/wave-f*2.7;
    const x=57+34*Math.sin(f*2.5)+f*(7*Math.sin(a)-15*pose.reach);
    const y=157-54*f+Math.sin(4*f)*9+f*8*Math.cos(a);
    if(outline)oval(x,y,8,8,ink);
    else oval(x,y,6,6,j>21?'#fff1b9':j%7<3?'#bc4a2e':'#f88a35');
  }
}

function character(t,state) {
  const {id,mood=0,fired,hired,miss,bonus,correct,still}=state;
  if(still)t=620;
  const cat=id===1,talking=state.talking&&!still;
  const cheer=hired||correct||bonus;
  const emotion=fired?-3:cheer?3:miss?-2:mood;
  const pose=acting(t,state),{ms,y,nod,lean,thrust,stand,joy,focus,blink}=pose;
  const shout=fired&&(ms<1500||ms%2300<850);
  const jolt=still?0:miss||shout?round(3*Math.sin(ms*.054)*(1-between(ms,80,290))):0;
  const faceX=lean+jolt+round(thrust*8+officeHabits[id].side*focus*2),faceY=y+nod;
  at(245,0,()=>{
    at(round(-13*stand),round(6*stand),()=>chair(cat||id===2));
    if(cat)tabbyTail(t,emotion,pose);
    if(id===6)at(lean,y,()=>cape(emotion<0,t));
    const sides=[-1,1].map(side=>armRig(t,state,pose,side));
    both(side=>sides[side>0?1:0].back());
    at(lean,y,()=>torso(id,y,mood,t,talking));
    if(id>=4)at(lean,y,()=>costume(id,t,emotion));
    at(faceX,faceY,()=>{
      const open=shout||miss||talking||((correct||hired)&&t%420<235);
      bossHead(id,emotion,blink&&!shout&&!miss,miss||fired,cheer,open,t,pose);
    });
    both(side=>sides[side>0?1:0].front());
    if(emotion<0){
      at(40+faceX,faceY-38,()=>{
        for(let i=0;i<4;i++){
          ctx.rotate(Math.PI/2);
          path(ink,5,0,-10,1,-5,5,-1,9,0);
          path('#ff493c',3,1,-9,2,-4,6,0,10,1);
        }
      });
    }
    if(emotion>=2){
      for(const [x,v] of [[-53,60],[54,85],[78,65],[-66,123]])
        spark(x,v-4*joy,'#ffef79',3+round(Math.sin(x+t/120)*2));
    }
  });
}

function bossHead(id,mood=0,blink=false,shock=false,cheer=false,open=false,t=0,pose={}){
  const {look=0,focus=0,reach=0,phase=0}=pose;
  if(id>=4)return executiveHead(id,mood,blink,open,t,look,reach);
  if(id===3)return monitorHead(mood,blink,open,t,look,reach);
  if(id===2)return directorHead(mood,blink,open,cheer&&t%990<470,t,look);
  const cat=id===1;
  if(cat)catBase(mood,t);else faceBase(mood<0);
  const lift=cat?0:round(reach*2);
  at(0,-lift,()=>eyes(cat,mood,blink,shock,cheer,look,focus));
  // A small moving reflection follows the push at the temple.
  if(!cat&&reach>.9&&phase<.68){
    const x=round(18+15*Math.cos(phase*9));
    if(x>=12&&x<=28)both(()=>line(-x,-12-lift,-x-6,1-lift,'#ffffff77',2));
  }
  mouth(cat,mood,open,0,t);
}

function directorHead(mood,blink,open,wink=false,t=0,look=0){
  const upset=mood<0,smile=mood>0;
  const base=upset?'#f56c52':'#ef9860',skin=upset?'#ff836a':'#ffc489';
  // Bouffant, curled side locks, pearl earrings and upswept frames.
  const hair='#552454',shine='#983f80';
  for(const [x,y,a,b] of [[29,-31,26,24],[-7,-30,40,30],[0,-20,52,39],[-38,-9,18,33],[37,-5,19,38]]){
    oval(x,y,a,b,ink);oval(x,y,a-3,b-3,hair);
  }
  box(-41,-35,83,70,26,ink);
  box(-38,-32,77,65,25,base);box(-36,-33,68,62,23,skin);
  both(side=>{
    oval(-39,5,7,10,ink);oval(-39,5,5,8,base);
    const swing=round(Math.sin(t/438+side*.44)*2);
    line(-43,9,-43+side*swing,17,gold,2);
    at(side*swing,0,()=>{
      oval(-43,20,7,8,ink);oval(-43,20,5,6,'#ea823d');oval(-44,19,4,5,'#ffda53');
      rect(-46,16,3,3,paper);oval(-43,26,3,4,ink);oval(-43,26,2,3,'#45d1ba');rect(-44,25,2,1,paper);
    });
    oval(-28,10,8,4,'#f97b68');rect(-31,9,5,1,'#ffbb8b');
    path(ink,3,-46,-14,-46,-33,-36,-45,-16,-49);
  });
  poly(ink,-46,-5,-47,-36,-24,-51,22,-50,40,-38,46,-15,32,-18,22,-30,2,-20,-15,-19,-28,-22,-35,-17,-40,-3);
  poly(hair,-45,-15,-45,-38,-19,-53,14,-54,37,-44,45,-19,33,-24,23,-35,4,-23,-14,-22,-28,-25,-37,-20);
  poly(shine,-47,-26,-38,-41,-17,-51,5,-52,22,-46,6,-44,-17,-37,-32,-36);
  path('#ef739d',2,-38,-38,-24,-45,-14,-46);rect(-11,-47,8,2,'#ff9dad');
  path('#b54e92',2,-22,-29,-8,-28,9,-34,18,-42);
  path('#ad4680',3,26,-45,37,-38,44,-27);
  // Two pins hold back the loose lock above her right temple.
  line(26,-33,40,-40,ink,4);line(27,-33,40,-40,gold,2);
  line(32,-30,43,-35,'#e7a14f',2);
  oval(31,-34,5,5,ink);oval(31,-34,4,4,gold);oval(31,-34,3,3,'#0e8a91');
  rect(29,-36,3,2,paper);
  path('#ef8193',1,-31,-36,-22,-41,-7,-43);
  rect(-8,-9,16,4,ink);
  both(side=>{
    const lift=upset?5:side===1?-2:0;
    path(ink,3,-32,-18,-25,-21,-10,-18+lift);
    poly(ink,-48,-17,-25,-15,-8,-11,-2,-6,-6,6,-14,11,-32,9,-40,0);
    poly('#ae1648',-45,-14,-23,-12,-7,-8,-5,-5,-9,6,-16,8,-32,6,-38,-3);
    poly('#fff5d7',-36,-9,-24,-9,-9,-5,-10,3,-15,6,-29,5);
    if(blink||(wink?side===1:mood>1))path(ink,2,-29,1,-23,-3,-17,-3,-14,0);
    else {
      at(-side*look,0,()=>{
        oval(-19,-1,5,6,ink);rect(-20,-4,3,3,paper);rect(-18,2,2,2,'#995067');
      });
      path(ink,2,-34,-7,-26,-8,-11,-5+Math.max(lift,0));
    }
    rect(-41,-13,10,2,'#ff7095');rect(-37,-12,3,2,paper);
    rect(-48,-8,4,2,ink);
  });
  path('#b7554c',1,0,1,-4,8,0,10,3,9);
  rect(-22,15,2,2,ink);
  if(open&&!smile){
    box(-12,13,24,16,7,'#b91f4a');box(-9,16,18,10,4,ink);
    rect(-6,16,12,3,paper);rect(-4,23,9,3,'#ff6671');
  }else if(smile){
    poly('#c1274b',-15,13,0,16,16,13,7,22,0,24,-8,21);
    if(open){oval(0,20,8,4,ink);rect(-4,22,9,2,'#fc7586');}
    rect(-8,16,17,3,paper);
  }else{
    poly('#b71e48',-12,20,-4,14,0,16,4,14,13,20,3,22,-5,22);
    path(ink,1,-12,20,-6,18,5,18,12,20);
  }
}
function monitorHead(mood,blink,open,t,look=0,reach=0){
  const color=mood<0?'#ff4d49':mood>0?'#92ff6d':'#59f8ec';
  const flex=round(3*Math.sin(t/410)+reach*4),tip=31+flex;
  path(ink,4,16,-34,22,-43,tip-2,-51);line(18,-36,tip,-51,'#b9e2df',1);
  oval(tip,-52,6,6,ink);oval(tip,-52,4,4,t%900<450?red:gold);rect(tip-2,-55,3,2,paper);
  CityPaint.halo(tip,-52,13,t%900<450?'#ff6551':'#fbd34d',.42);
  box(-60,-19,121,38,6,ink);box(-57,-15,115,30,5,'#38647e');
  box(-54,-45,109,84,13,ink);box(-51,-42,103,77,11,'#866152');
  box(-51,-42,101,71,10,'#f7ab48');box(-49,-41,94,64,9,'#ffda70');
  rect(-38,-40,64,2,'#fff0af');rect(30,-40,6,2,'#fff0af');
  box(-46,-36,92,58,10,ink);box(-43,-33,86,52,8,'#345569');
  box(-41,-31,82,48,8,'#11233c');
  for(let i=-28;i<16;i+=4)rect(-38,i,76,1,'#213350');
  both(side=>{
    for(const x of [-50,-38]){
      const y=x===-50?-10:26;
      rect(x,y,3,3,'#734649');rect(x+1,y+1,2,1,'#ffe894');
    }
    if(blink)rect(-28,-6,17,3,color);
    else if(mood>0)path(color,4,-29,-6,-21,-14,-13,-6);
    else if(mood<0){
      poly(color,-34,-20,-8,-10,-8,-3,-20,-3,-28,-10);
      rect(-30,-15,12,2,paper);
    }else{
      at(-side*look,0,()=>{
        box(-25,-20,12,18,3,color);rect(-23,-18,5,10,paper);
      });
    }
    rect(-32,2,6,2,color);rect(-24,2,2,2,color);
  });
  if(open&&mood<=0){
    for(let i=0;i<9;i++)rect(-13+i*3,5,2,4+4*Math.sin(i+t/62),color);
  }else path(color,2,-12,mood>0?4:mood<0?11:7,-6,8,6,8,11,mood>0?4:mood<0?11:7);
  for(let x=-32;x<=9;x+=5)rect(x,25,3,6,'#693c3d');
  for(let x=22;x<=33;x+=9){oval(x,27,4,4,ink);oval(x,27,2,2,x===22?red:mint);}
  path('#517687',2,-38,-22,-33,-28,-23,-28);
  rect(-38,round(t/81)%41-27,76,1,color+'38');
  CityPaint.halo(0,-9,52,color,.15,.65);
  if(mood>0&&open){
    poly(color,-10,7,10,7,5,13,-6,13);rect(-5,8,10,2,paper);
  }
}

// The three visiting executives share the rig and have their own silhouettes.
function bullHeadset(angry,open,reach){
  // The padded arch clears the forelock. Hinges sit inside the bases of the horns.
  both(side=>{
    path(ink,8,-51,-9,-50,-28,-37,-49,-21,-59,-1,-60);
    path('#394663',5,-50,-9,-49,-27,-36,-48,-20,-58,-1,-59);
    path('#8495af',2,-50,-17,-48,-29,-36,-48,-20,-58,-1,-59);
    path('#c9e6e6',1,-36,-48,-21,-58,-13,-58);
    at(-50+(side>0?round(2*reach):0),-4,()=>{
      box(-4,-23,10,14,3,ink);rect(-2,-21,5,11,'#7d88a0');rect(-2,-18,5,2,'#424963');
      box(-10,-16,21,36,7,ink);
      box(-4,-13,12,30,5,'#39344c');rect(5,-7,2,17,'#615675');
      box(-12,-13,16,29,5,'#151929');
      box(-10,-11,12,25,4,'#586681');
      box(-9,-9,10,21,4,'#2b3654');
      path('#b4d4e1',2,-9,-7,-6,-10,-3,-10);
      rect(-9,-4,1,9,'#708199');
      box(-6,-5,5,14,2,'#15263f');rect(-5,-3,3,9,angry?red:'#55e8d2');
      if(side<0){
        path(ink,6,-6,9,-3,20,6,29,19,32);
        path('#8592a5',2,-4,11,-1,21,8,30,20,33);
        oval(-3,12,4,4,ink);oval(-3,12,2,2,ice);
        box(15,29,16,9,3,ink);rect(17,30,10,2,'#595a77');
        rect(26,32,3,2,open?red:mint);
      }
    });
  });
  // Join the mirrored halves after both dark outlines have been painted.
  rect(-9,-60,18,8,ink);
  rect(-9,-59,18,5,'#394663');rect(-9,-59,18,2,'#8495af');
}
// The hoop is threaded through the septum: both ends come out of the nostrils,
// the arc between them stays behind the nose, and the rest hangs over the lip.
function noseHoop(sway,shadow){
  const ring=(dx,dy,paint)=>{
    for(let y=-10;y<=11;y++)for(let x=-11;x<=11;x++){
      const d=x*x+y*y;
      if(d>=30&&d<=120)rect(x+dx+round(sway*(y+10)/14),y+dy+23,1,1,paint(d,x,y));
    }
  };
  if(shadow){ring(1,2,()=>'#c9694a');return;}
  both(()=>{
    poly(ink,-20,15,-17,11,-11,10,-6,12,-4,19,-8,21,-12,19,-17,20);
    path('#ffcb87',1,-20,12,-16,9,-10,8);
    rect(-16,17,4,1,'#6d2f3b');
  });
  ring(0,0,(d,x,y)=>d>100||d<42?'#5b2338':y>7?'#cf7626':x+y<-5?'#ffe48a':x+y>7?'#e0912c':'#ffbe35');
  // The tip of the nose covers the top of the ring.
  poly('#5b2338',-6,12,7,12,6,18,3,20,-2,20,-5,18);
  poly('#faa574',-7,7,8,7,7,11,5,17,2,19,-1,19,-4,17,-6,11);
  poly('#ffbe88',-4,8,5,8,4,12,1,14,-3,12);
  rect(-2,17,5,1,'#e88b63');rect(-1,18,3,1,'#c9694a');
  rect(-9+round(sway*.6),21,2,5,'#fff6c4');
  rect(-3+round(sway*1.4),31,5,1,'#fff0a0');
}
function executiveHead(id,mood,blink,open,t,look=0,reach=0){
  const mystic=id===4,bull=id===5,angry=mood<0,happy=mood>=2;
  const [highlight,skin,shade,deep]=materials[id],eye=angry?'#ff3a33':mystic?'#17b69e':bull?'#683044':'#a0366e';
  if(bull){
    both(()=>{
      // Ivory horns and folded ears.
      poly(ink,-25,-26,-48,-47,-58,-60,-65,-50,-64,-35,-54,-20,-38,-15);
      poly('#da9464',-28,-25,-48,-39,-58,-53,-61,-48,-60,-35,-51,-24,-38,-19);
      poly(paper,-39,-27,-53,-39,-58,-52,-59,-37,-53,-30);
      path('#fff4c5',1,-60,-43,-57,-34,-49,-27);
      path('#a96045',2,-44,-29,-49,-21);
      at(0,round(2*Math.sin(t/560)),()=>{
        poly(ink,-33,-19,-56,-24,-63,-17,-56,-7,-39,0);
        poly(skin,-36,-16,-54,-20,-58,-16,-52,-11,-39,-6);
        path('#f19769',2,-55,-17,-51,-15,-45,-14);
      });
    });
    box(-46,-41,92,75,26,ink);box(-42,-37,84,68,24,deep);
    box(-39,-35,78,57,22,skin);
    poly('#f7bf78',-16,-35,-5,-19,-9,8,11,10,5,-16,18,-33);
    poly(ink,-20,-31,-31,-47,-13,-44,-18,-56,6,-46,20,-52,26,-36,17,-27,3,-25);
    poly('#783831',-14,-35,-24,-44,-7,-39,-11,-49,6,-41,17,-46,18,-34,3,-30);
    path('#c56b42',2,-7,-43,4,-36,13,-40);
    path('#e7864c',2,10,-34,16,-40);
    poly('#ffde85',-7,-26,1,-20,6,-24,1,-9);
    both(()=>{path('#7b3631',2,-38,-4,-36,4,-32,6);rect(-37,1,5,2,'#d26942');});
  }else{
    both(()=>{
      if(mystic){
        oval(-32,-4,18,39,ink);oval(-34,-4,13,36,'#40254d');
        for(let j=0;j<3;j++)oval(-39,j*10-10,6,7,'#603064');
      }else{
        poly(ink,-32,26,-50,7,-54,-20,-26,-6);
        poly(skin,-35,20,-47,5,-50,-12,-33,-3);
        path(shade,2,-45,-3,-37,2,-38,10);
      }
    });
    poly(ink,-41,-26,-19,-41,23,-40,41,-19,36,12,20,31,7,41,-7,41,-27,29,-39,11);
    poly(shade,-37,-23,-15,-37,20,-36,37,-17,33,10,17,29,5,37,-5,37,-24,26,-35,10);
    poly(skin,-34,-23,-15,-34,20,-34,35,-17,29,9,15,27,5,33,-6,33,-26,19,-32,9);
    if(mystic){
      // Wrapped silk, brooch and drop earrings.
      box(-49,-57,98,44,21,ink);box(-45,-54,90,37,18,'#67297c');
      oval(0,-49,32,16,ink);oval(0,-49,28,13,'#c83783');
      both(()=>{
        poly(ink,-48,-21,-49,-39,-35,-53,-20,-54,6,-30,0,-21,-33,-17);
        poly('#a63786',-45,-24,-45,-38,-35,-49,-21,-51,4,-28,-32,-20);
        path('#fc7594',3,-43,-34,-35,-44,-23,-47,-9,-35);
        path('#f7ad61',2,-43,-25,-26,-26,-5,-31);
        path('#f18883',1,-44,-29,-38,-32,-32,-33);
        for(let i=0;i<4;i++)oval(-34+i*6,-22-(i%2),1,1,paper);
        const swing=round(Math.sin(t/585)*2);
        line(-43,10,-43+swing,15,ink,3);line(-42,10,-42+swing,15,gold);
        oval(-42,9,4,4,ink);oval(-42,9,2,2,gold);
        at(swing,0,()=>{
          oval(-42,22,9,12,ink);oval(-42,22,7,10,gold);oval(-42,21,4,7,ink);
          oval(-42,21,2,4,'#16af9a');rect(-43,18,2,2,paper);
          spark(-45,15,paper,3);
        });
      });
      oval(0,-30,12,14,ink);oval(0,-30,10,12,gold);oval(0,-30,7,9,'#00748b');oval(0,-33,5,5,'#41ead0');spark(-2,-35,paper,3);
      poly('#0eb9b6',-5,-29,4,-31,0,-22);rect(-1,-17,3,4,gold);
      CityPaint.halo(0,-32,23,'#37fee4',.24+reach*.53);
      path('#ff7b99',2,-18,-56,-9,-59,3,-59);
    }else{
      poly(ink,-38,3,-48,-15,-47,-36,-37,-52,-15,-49,-4,-56,24,-55,41,-47,46,-22,35,4,30,-24,17,-30,0,-14,-17,-31,-32,-23);
      both(()=>{
        poly('#414067',-41,-20,-41,-35,-34,-46,-16,-43,-5,-29,-18,-35,-34,-30,-37,-12);
        path('#777794',2,-39,-29,-31,-39,-20,-38);
      });
      poly('#343052',-20,-47,2,-51,26,-51,14,-38,0,-23);
      path('#9693bf',2,-12,-47,0,-49,14,-48,20,-46);
      path('#66698d',1,24,-46,14,-43,5,-33);
      both(()=>{
        path('#bab6d5',1,-40,-35,-35,-41,-30,-41);
        path('#9682ad',1,-31,8,-26,15,-18,16);
      });
    }
  }
  both(side=>{
    const brow=angry?6:happy?-5:side*2+round(2*reach*side);
    if(blink||happy){
      path(ink,3,-31,2,-25,-4,-17,-4,-11,2);
      if(happy)rect(-28,7,11,3,'#ed7674');
    }else{
      poly(ink,-37,-9,-28,-11,-7,-8+brow,-5,2,-13,9,-24,9,-32,4);
      poly(paper,-32,-7,-10,-6+brow,-9,2,-14,6,-23,6,-29,3);
      at(-side*look,0,()=>{
        oval(-17,0,6,7,ink);oval(-17,0,4,5,eye);rect(-17,-2,3,6,ink);rect(-20,-4,3,3,paper);
        rect(-16,3,2,1,mystic?'#8ce4b0':'#fc998e');
      });
      if(mystic){
        poly(ink,-38,-13,-22,-9,-28,-4);
        line(-31,-10,-36,-15,ink,2);line(-28,-10,-32,-15,ink,2);
      }
    }
    path(ink,bull?5:3,-32,-14-brow*.5,-25,-16-brow*.5,-8,-12+brow);
  });
  if(bull){
    box(-32,5,64,36,16,ink);box(-29,8,58,29,13,'#de805d');box(-27,9,54,20,10,'#faa574');
    const sway=angry?round(Math.sin(t/70)*2):round(Math.sin(t/640)*1.4);
    noseHoop(sway,true);
    oval(0,31,happy?20:15,open?8:happy?6:3,ink);
    if(open||happy)rect(-12,28,24,3,paper);
    if(open)oval(0,35,8,2,red);
    noseHoop(sway);
    if(angry)both(()=>{
      for(let j=0;j<4;j++){
        const a=(t/24+j*5)%24;
        oval(-20-a,16-a*.7,round(a*.28)+1,round(a*.23)+1,'#ffedd7af');
      }
    });
    bullHeadset(angry,open,reach);
  }else{
    path(shade,2,0,-3,-5,9,2,10);
    if(!mystic){
      let previous=32;
      for(let k=0;k<9;k++){
        const x=32+round(Math.sin(k*.6)*5+Math.sin(t/550+k*.14)*k*.56);
        if(k)line(previous,k*5,x,k*5+3,'#b67844');
        previous=x;
        rect(x,k*5+2,2,4,gold);rect(x,k*5+2,1,1,paper);
      }
      oval(19,-1,17,17,ink);oval(19,-1,15,15,gold);oval(19,-1,13,13,'#604470');oval(19,-1,11,11,paper);
      if(blink||happy)path(ink,2,12,0,16,-4,20,-4,25,0);
      else at(look,0,()=>{
        oval(16,-1,5,7,ink);rect(14,-2,5,4,eye);rect(13,-5,3,3,paper);
      });
      if(t%5500<640)spark(29,-10,paper,round(4*Math.sin(t%5500/640*Math.PI)));
      path('#fffeea',2,22,-10,26,-7,27,-4);
    }
    const lip=mystic?'#ae1546':ink;
    if(open||happy){
      poly(lip,-19,13,-3,17,17,13,10,25,0,30,-11,25);
      rect(-11,18,22,3,paper);oval(0,25,6,2,red);
    }else path(lip,3,-12,angry?23:18,0,angry?18:20,11,angry?23:16);
    if(!mystic)both(()=>poly(paper,-12,19,-6,20,-9,29));
    else{oval(-24,11,6,3,'#e36760');rect(24,11,3,3,ink);}
  }
}
function costume(id,t,emotion){
  if(id===4)both(()=>{
    poly('#59205c',-50,23,-31,17,-4,53,-6,64,-49,46);
    path('#d87991',2,-51,26,-28,40,-7,57);
    for(const [x,y] of [[-40,35],[-24,44],[-22,53]])spark(x,y,gold,3);
  });
  if(id===5)both(()=>{
    path(ink,10,-38,24,-32,49,-29,64);
    path('#ac2938',6,-36,25,-30,51,-27,64);
    rect(-31,51,9,6,ink);rect(-29,52,5,3,gold);
  });
  if(id===6){
    both(()=>poly('#9f2547',0,45,-22,37,-15,55,0,49));
    oval(0,47,7,7,ink);oval(0,47,5,5,gold);oval(0,47,3,4,'#b92048');
  }
}
function cape(angry,t=0){
  both(()=>{
    const x=(angry?-100:-71)+round(3*Math.sin(t/730));
    poly(ink,x,-39,-42,-18,-17,18,-37,54,x+15,18,x+4,23,x+12,-5);
    poly('#8b2043',x+6,-32,-40,-12,-22,16,-42,48,x+18,12,x+12,14,x+16,-6);
    path('#e5425b',3,x+9,-28,-45,-5,-34,9);
  });
}
