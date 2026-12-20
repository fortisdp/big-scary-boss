'use strict';

// Shared props for the story and the interviews.
function plant(x,y) {
  at(x,y,()=>{
    box(-21,-23,42,27,5,'#4d2b39');
    box(-19,-21,38,23,4,'#a04442');box(-17,-21,31,19,4,'#e47548');
    rect(-14,-15,4,11,'#ffa452');rect(-22,-23,44,7,'#592f3d');rect(-22,-22,42,4,'#ed8652');
    for(let i=0;i<12;i++) {
      const dx=[-26,12,-3,21,-39,30,-14,-34,36,1,22,-22][i];
      const dy=[-84,-92,-77,-71,-65,-55,-67,-46,-36,-53,-34,-30][i];
      const tint=i<4?0:i<8?1:2;
      const edge=['#2b5252','#235153','#1f3948'][tint];
      const mid=['#4ba46b','#348961','#28725b'][tint];
      const light=['#b0d355','#73c357','#50a35a'][tint];
      path(edge,2,0,-22,dx*.37,dy+17,dx,dy);
      at(dx,dy,()=>{
        poly(edge,10,18,0,13,-10,3,-13,-10,-6,-9,6,-4,12,5);
        poly(mid,9,16,2,12,-8,3,-11,-8,-5,-7,4,-3,10,5);
        poly(light,9,10,2,2,-11,-8,-5,-7,4,-3,9,4);
        path(edge,1,10,17,6,7,-3,-1);
        rect(-2,5,3,1,edge);
      },dx>0);
    }
  });
}

function phone(x,y) {
  const red='#da3441',shine='#ff694b',shade='#921e38';
  at(x,y,()=>{
    oval(6,0,47,6,'#7a323a');
    // Curly receiver cord.
    path(ink,3,-31,-34,-42,-33,-48,-22,-49,0,-43,7,-31,10,-20,8,-15,2);
    for(let i=0;i<8;i++) {
      box(-51,-23+3*i,8,4,1,ink);rect(-50,-22+3*i,4,1,'#72506a');
    }
    box(-32,-13,67,16,4,ink);
    poly(ink,-34,-5,-33,-15,-23,-34,24,-34,34,-15,35,-4);
    poly(shade,-31,-4,-31,-15,-22,-32,23,-32,32,-14,32,-4);
    box(-31,-14,61,12,2,shade);rect(-28,-6,56,2,'#682038');
    poly(red,-31,-13,-21,-31,21,-31,30,-13,26,-10,-28,-10);
    path(shine,2,-29,-12,-20,-29,17,-29);
    rect(-23,-11,34,1,shine);
    oval(0,-21,18,11,shade);oval(0,-21,16,10,ink);oval(0,-21,14,9,'#fff2bb');
    oval(0,-21,13,8,'#f5b377');oval(0,-21,7,5,shade);oval(0,-21,6,4,'#fff2c4');
    for(let i=0;i<10;i++) {
      const a=i*.57;
      oval(Math.cos(a)*11,-21+Math.sin(a)*6,1,1,ink);
    }
    poly(ink,-38,-32,-36,-43,-23,-49,23,-49,36,-43,39,-32,35,-28,19,-28,16,-38,-16,-38,-20,-28,-35,-28);
    poly(red,-35,-33,-34,-42,-22,-47,22,-47,34,-42,36,-33,33,-30,21,-30,16,-40,-17,-40,-22,-30,-34,-30);
    rect(-21,-46,40,3,shine);rect(-18,-46,23,1,'#ffd181');
    both(()=>{
      path(shine,3,-33,-35,-30,-41,-22,-44);
      rect(-31,-41,6,2,'#ffbb78');rect(-35,-34,15,3,shade);rect(-34,-35,7,1,shine);
    });
  });
}

function lamp(x,y) {
  at(x,y,()=>{
    oval(1,1,37,5,'#823437');
    oval(0,-3,28,6,ink);oval(0,-5,26,5,'#834032');oval(0,-6,23,4,'#eba73b');
    oval(0,-7,19,3,'#97472d');oval(0,-8,16,3,'#bc6931');
    rect(-5,-56,11,48,ink);rect(-3,-55,7,47,'#be692b');rect(-2,-56,3,46,'#ffcf56');rect(-2,-54,1,43,'#fff4a2');
    for(const v of [-13,-50]) {
      box(-7,v,15,5,1,ink);rect(-5,v+1,11,2,'#ffb641');rect(-3,v+1,3,2,'#ffffa6');
    }
    rect(20,-59,1,30,ink);
    for(let i=0;i<9;i++)rect(20,-55+i*3,2,2,'#ffe88e');
    box(18,-31,5,7,1,ink);rect(19,-30,3,4,'#ffbe43');
    box(-39,-73,78,24,8,ink);box(-39,-62,78,10,2,ink);
    box(-37,-71,74,17,6,'#154453');box(-35,-71,66,14,6,'#187462');
    box(-30,-71,54,11,4,'#26ae70');rect(-26,-70,32,2,'#8ce581');
    rect(-27,-67,11,2,'#6bdd8c');rect(15,-67,5,2,'#7add86');
    rect(-37,-59,74,4,'#163f49');rect(-36,-59,71,1,'#5dc375');
    box(-36,-54,72,4,2,'#ef843a');rect(-31,-54,62,2,'#ffffb5');
    both(()=>{box(-42,-61,6,9,2,ink);rect(-41,-59,3,5,'#ffc23f');});
  });
}

function mug(x,y,cat) {
  at(x,y,()=>{
    oval(6,0,24,4,'#803638');
    box(6,-23,21,19,5,ink);box(8,-21,17,15,4,'#d8a392');
    box(9,-21,15,13,3,'#fff3cd');box(12,-18,10,9,2,ink);box(14,-16,6,5,1,'#b56349');
    box(-15,-27,31,29,4,ink);box(-13,-27,27,27,3,'#d48a76');box(-13,-26,23,24,2,'#ffedc2');
    rect(-12,-24,4,18,'#fffcdb');
    oval(0,-26,15,4,ink);oval(0,-26,13,3,'#fffad0');oval(0,-26,11,2,'#743937');
    rect(-5,-27,10,1,'#392136');
    if(cat) {
      oval(-1,-11,4,3,'#8b5149');
      for(let i=0;i<3;i++)oval(-6+i*5,-16+(i%2?-2:0),1,1,'#8b5149');
    } else {
      path('#cc3b31',1,-6,-17,-8,-9);path('#cc3b31',1,-3,-17,-5,-9);
      rect(-9,-15,8,1,'#cc3b31');rect(-9,-12,8,1,'#cc3b31');
      label('1',1,-17,'#cc3b31',1,'left',1);
    }
  });
}
function files(x,y) {
  at(x,y,()=>{
    poly('#71323d',-39,-5,23,-5,38,1,-26,6);
    for(let i=0;i<4;i++){
      const y=-i*4, x=(i%3)*3;
      poly(ink,-44+x,-10+y,19+x,-10+y,31+x,2+y,-34+x,3+y);
      poly(i%2?'#e6a46e':'#f4c493',-41+x,-9+y,18+x,-9+y,28+x,y,-33+x,1+y);
      rect(-30+x,y,53,1,'#fff9cd');
    }
    poly('#ffb134',-43,-23,16,-23,29,-14,-33,-12);
    poly('#fff5ce',-39,-24,11,-24,23,-16,-28,-14);
    for(let i=0;i<3;i++) rect(-26+i*3,-22+i*2,27-i*5,1,'#cb9b89');
    path('#42466a',2,2,-19,30,-22);rect(21,-22,3,2,'#ffe28e');
  });
}
// Distant office towers, also used outside the lobby.
function highRises(seed=245) {
  const random=rng(seed);
  rect(-190,-320,900,780,'#181838');
  const sky=['#232057','#322970','#523985','#854992','#cb5b92','#ff847e','#ffba7b'];
  sky.forEach((c,i)=>rect(-180,-90+i*33,850,34,c));
  for(let n=0;n<195;n++){
    const x=-150+random()*795,y=-125+random()*204;
    if(n%13===0)spark(x,y,'#ffebb8',2);
    else rect(x,y,1,1,'#f8dcf8');
  }
  oval(378,61,26,26,'#ffd67b');oval(378,61,23,23,'#fff2af');
  for(let i=0;i<22;i++) {
    const x=-130+random()*702,y=45+random()*55;
    rect(x,y,24+random()*55,2,'#ffbca25e');rect(x+9,y-2,27,2,'#ffbca25e');
  }
  for(let j=0;j<3;j++) {
    for(let x=-190;x<680;){
      const w=round(19+random()*30),h=round(44+random()*72+j*19);
      const tint=['#814d8d','#463d79','#212550'][j];
      rect(x,h,w,201-h,tint);rect(x+5,h-4,w-14,8,tint);
      rect(x+4,h-13,1,17,tint);rect(x+4,h-13,1,2,'#ff7298');
      rect(x,h,2,185-h,'#bb709b');
      for(let y=h+5;y<180;y+=6)for(let b=x+5;b<x+w-2;b+=6){
        if(random()>.38)rect(b,y,3,2,random()>.5?'#ffd375':'#9a91e3');
      }
      x+=w+round(random()*6);
    }
  }
}
// Early bus. Keep the sky and low sun fixed as the city moves past the window.
function busInterior(){
  rect(-180,-250,870,820,'#393453');
  rect(168,-18,495,179,'#4f466b');
  rect(169,51,505,110,'#453e64');
  box(333,53,240,137,12,'#352e51');
  box(336,55,233,133,10,'#5e5278');
  rect(336,103,230,47,'#51486a');
  // Ceiling panels, vent and overhead rail.
  poly('#302542',71,-157,692,-157,692,-8,180,-8);
  for(let i=0;i<6;i++){
    const x=181+i*86;
    poly('#66547b',x,-11,x-67+i*17,-155,x+9+i*17,-155,x+82,-11);
    poly('#56486b',x,-11,x-9,-29,x+74,-29,x+82,-11);
  }
  for(const x of [224,403]){
    rect(x,-24,34,7,'#392c4b');rect(x+2,-22,30,1,'#a47c9c');rect(x+3,-19,28,1,'#96718c');
  }
  // Window surround, shadows and the warm rim on the rubber gasket.
  box(-170,-73,348,221,21,ink);box(-168,-71,343,216,20,'#9c6074');
  box(-165,-69,336,211,18,'#654967');box(-163,-67,330,206,15,ink);
  box(-159,-65,322,201,13,'#fc986d');
  for(const [y,c] of [[-61,'#665189'],[15,'#ac5c8c'],[32,'#d56682'],[42,'#fb8180'],[61,'#ffa470'],[80,'#ffc47e'],[98,'#ffe593'],[116,'#ffefb0']])
    rect(-145,y,304,131-y,c);
  oval(99,79,30,30,'#fff4ae');
  for(let i=0;i<4;i++)rect(61,82+i*6,82,1+i%2,'#ffbf76');
  rect(-145,35,304,6,'#38263f');rect(-145,41,304,1,'#e99177');
  rect(-145,34,304,1,'#94617a');
  poly('#fcffe423',78,20,125,-35,145,-35,99,20);
  for(const x of [-61,37]){rect(x,-61,6,193,ink);rect(x+5,-61,2,191,'#cb7562');}
  poly('#ffce8330',-20,212,167,91,167,126,48,216);
  // Tubular backrests and patterned burgundy seats.
  for(let x=137;x<635;x+=74){
    box(x+12,105,49,39,12,ink);box(x+14,107,45,33,10,'#834761');
    box(x+16,108,41,31,9,'#c07a89');box(x+19,111,35,28,7,ink);
    box(x+22,114,29,25,5,'#473d60');
    box(x,122,74,143,12,ink);box(x+3,125,68,135,10,'#852a4a');
    box(x+4,125,64,43,9,'#ae3859');box(x+4,130,64,113,8,'#74274b');
    rect(x+13,125,47,1,'#e36468');
    for(let y=139;y<224;y+=11)for(let j=0;j<5;j++)rect(x+9+j*11+(y%2)*3,y,4,4,'#8e3053');
  }
  // Pole to the right of the candidate.
  box(163,1,533,12,3,ink);rect(166,4,528,6,'#d88239');
  rect(166,4,529,4,'#ffc561');rect(168,4,529,1,'#ffe892');
  box(163,0,10,14,2,ink);rect(166,3,6,8,'#e49143');rect(166,3,6,3,'#ffdc75');
  for(const x of [374,515]){
    rect(x-8,-225,16,529,ink);rect(x-5,-225,11,529,'#da8436');
    rect(x-5,-225,8,529,'#ffb945');rect(x-3,-225,3,529,'#ffe07a');
    for(const y of [39,180]){
      box(x-10,y,21,17,3,ink);rect(x-7,y+2,16,13,'#c97837');
      rect(x-7,y+2,12,11,'#ffb647');rect(x-5,y+2,4,10,'#ffe17b');
    }
  }
}
function busMotion(t){
  ctx.save();
  ctx.beginPath();
  ctx.rect(-145,42,84,89);ctx.rect(-54,42,91,89);
  // Follow the outline of the nearest backrest at the window corner.
  ctx.moveTo(44,42);ctx.lineTo(159,42);ctx.lineTo(159,106);ctx.lineTo(149,117);
  ctx.lineTo(149,122);ctx.lineTo(140,131);ctx.lineTo(44,131);
  ctx.closePath();ctx.clip();
  const random=rng(753);
  for(let layer=0;layer<2;layer++){
    for(let i=0;i<41;i++){
      const x=170-i*(layer?13:16)+round(t/(layer?24:67));
      const y=round((layer?103:87)+random()*(layer?20:22));
      const tint=layer?'#a45172':'#d6747b';
      rect(x,y,layer?12:16,140-y,tint);
      rect(x+2,y-3,5,4,tint);
      if(i%3===1)rect(x+4,y-9,1,8,tint);
      for(let j=0;j<6;j++)rect(x+2,y+3+j*5,5+(i%2)*2,2,layer?'#ea8980':'#ffb77e');
    }
  }
  for(let i=0;i<4;i++){
    const x=round(t/9)-70-155*i;
    rect(x,59,4,80,'#634367');rect(x,59,1,80,'#ffb173');
    path('#634367',3,x+1,60,x-11,51,x-29,51);rect(x-29,54,12,2,'#ffebaa');
  }
  rect(-145,124,305,8,'#e18769');rect(-145,125,305,2,'#ffb16d');
  poly('#fcffe423',-40,109,20,42,41,42,-20,109);
  poly('#ffce8328',63,131,159,85,159,112,121,131);
  ctx.restore();
  for(const x of [193,305,350,421,468,585]){
    const sway=round(2*Math.sin(t/333+x*.009));
    at(x,7,()=>{
      box(-5,-6,10,12,2,ink);rect(-3,-4,6,8,'#955a76');rect(-2,-4,5,3,'#d6969b');
      line(-2,5,sway-2,13,ink,5);line(-1,5,sway-1,12,'#f1ac67',3);
      at(sway,0,()=>{
        poly(ink,-3,10,3,10,11,21,11,26,9,28,-9,28,-11,26,-11,21);
        poly('#f6ad66',-2,12,2,12,9,22,9,25,7,26,-7,26,-9,25,-9,22);
        poly(ink,0,14,7,23,-7,23);poly('#4f466b',0,17,4,22,-4,22);
        rect(-7,23,14,1,'#ffe09c');
      });
    });
  }
}

function candlestick(x,y,t,hot=false){
  at(x,y,()=>{
    rect(-3,-23,7,24,ink);rect(-1,-19,3,18,gold);box(-9,-4,19,6,2,ink);rect(-6,-3,13,2,gold);
    rect(-6,-28,13,10,ink);rect(-4,-34,9,16,'#f99652');rect(-4,-35,6,15,paper);
    const height=round((hot?26:10)+Math.sin(t/115+x)*3);
    oval(0,-38,hot?24:13,hot?32:16,'#ff933534');
    poly('#fd6630',-6,-36,2,-38-height,6,-36,0,-32);
    oval(0,-37,3,4,gold);rect(-1,-40,2,6,paper);
  });
}
