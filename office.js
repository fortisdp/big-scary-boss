'use strict';

function skyline(night) {
  const random = rng(night?39:127);
  const sky = night ? ['#49396f','#77559c','#bd68a0','#ef8093','#ffaa8b','#ffd190'] :
    ['#409adb','#59bcef','#79d8f5','#a3eaf5','#cff6ef','#fff7cf'];
  rect(-150,-260,340,401,sky[0]);
  for(let i=1;i<6;i++) rect(-150,i*25-13,340,168-i*25,sky[i]);
  if(night) {
    for(let i=0;i<90;i++) rect(-120+random()*290,-150+random()*230,1,1,'#fff5db');
    oval(117,78,23,23,'#ffdf90');
    rect(90,86,51,2,'#ff9891'); rect(92,91,47,1,'#ff9891');
  }
  for(const [x,y,w] of [[-15,52,81],[105,25,85],[79,81,78],[-80,71,120],[-54,4,90],[25,93,50]]) {
    const col=night?'#f89b9c':'#fffae8';
    rect(x,y,w,3,col);
    for(let i=0;i<7;i++){
      const h=2+random()*10;
      box(x+random()*(w-20),y-h,20,h+1,3,col);
    }
    rect(x+6,y+3,w*.72,2,night?'#d9799a':'#c1f3f7');
    rect(x-8,y+2,6,1,col);
  }
  for(let layer=0;layer<3;layer++) {
    const colors=night?['#945e92','#67487c','#493961']:['#87c9dc','#629dc7','#5374a6'];
    const lit=night?['#d5859c','#ae698e','#8c597f']:['#b5e5e7','#9dcfe0','#79abc5'];
    for(let i=-150;i<185;) {
      const w=round(11+random()*25), y=round(108+layer*9-random()*42);
      const col=colors[layer];
      rect(i,y,w,163-y,col); rect(i+2,y-3,w*.45,5,col);
      if(random()>.55)rect(i+4,y-11,1,12,col);
      rect(i,y,4,160-y,lit[layer]);rect(i,y,w,2,lit[layer]);
      for(let j=i+7;j<i+w-1;j+=5)
        for(let k=y+5;k<140;k+=6)
          if(random()>.28)rect(j,k,2,3,night&&random()>.7?'#ffbf7a':lit[layer]);
      i+=w+round(random()*10);
    }
  }
  // Window frames and the pulled-up slats.
  const frame=night?'#4b3556':'#53435e', edge=night?'#ad6680':'#bb8490';
  for(const x of [-78,47,152,173]) {
    rect(x,-230,9,375,frame); rect(x+6,-230,2,375,edge);
    rect(x+9,-230,2,375,night?'#705084':'#b4def3');
    rect(x+1,-230,1,375,ink);
  }
  rect(-150,134,334,9,frame);rect(-150,134,332,2,edge);
  for(let i=-20;i<5;i++) {
    const y=i*9-6;
    rect(-150,y,324,6,night?'#7e4865':'#b97159');rect(-150,y,324,2,night?'#bd6a75':'#ffbe78');
    rect(-150,y+6,324,1,frame);
  }
  for(const x of [16,128]) {
    rect(x,-230,2,266,frame);rect(x,-230,1,266,'#ffdeb0');
  }
  rect(168,-230,1,305,'#fff4c4');box(166,75,5,7,1,frame);rect(167,76,2,3,'#fbb875');
  rect(-150,141,342,9,'#613851');rect(-150,141,342,3,'#ffc38b');
  rect(-150,144,342,2,'#ce7759');rect(-150,150,339,5,'#8b4d4d');
}

function bookcase() {
  const random = rng(612);
  rect(383,-210,300,406,'#643344');
  rect(387,-210,300,406,'#9c4d43');
  rect(391,-210,300,406,'#482539');
  rect(391,-210,2,406,'#ec8b51');
  for(const y of [-46,17,82,145]) {
    rect(392,y,250,4,'#351c32'); rect(392,y+4,250,4,'#753643');
    rect(392,y+4,250,1,'#e8934f');rect(392,y+8,250,7,'#321d32');
  }
  const bindings=[
    ['#402940','#9d4342','#f68157'],['#282140','#393765','#756198'],
    ['#253146','#276074','#4ca99d'],['#613045','#bb663e','#feb456'],
    ['#36304c','#4f5590','#889cd1'],['#4c2a3b','#894059','#d96669']
  ];
  function books(start,end,y,tall) {
    for(let x=start;x<end;){
      const w=tall?12:round(5+random()*7), h=tall?39:round(25+random()*23);
      const [d,m,l]=bindings[Math.floor(random()*bindings.length)];
      box(x,y-h,w,h,1,d);rect(x+1,y-h+1,w-2,h-3,m);
      rect(x+1,y-h+1,w-2,2,l);rect(x+1,y-h+2,1,h-5,l);
      if(tall) {
        rect(x+3,y-h+7,w-6,15,'#f9ce8b');rect(x+4,y-h+9,4,1,'#a46251');
        rect(x+4,y-h+11,3,1,'#a46251');oval(x+6,y-8,2,2,d);rect(x+5,y-10,2,1,l);
      } else {
        rect(x+1,y-6,w-2,2,l);rect(x+1,y-h+6,w-2,1,l);
        if(w>8)rect(x+3,y-h+10,2,8,d);
      }
      x+=w;
    }
  }
  books(397,640,17,false);books(444,640,82,true);
  books(396,489,145,false);books(505,615,145,true);
  // The Golden Coffee Cup.
  at(418,79,()=>{
    box(-17,-4,35,7,1,ink);rect(-15,-5,31,5,'#904337');rect(-10,-4,21,4,'#ffb535');
    rect(-7,-3,15,1,'#bf6234');rect(-12,-7,25,2,'#743334');
    both(()=>{
      box(-20,-37,14,18,4,'#d6742d');box(-20,-37,13,16,4,'#ffcd41');
      box(-17,-34,8,10,2,'#43283b');
    });
    poly('#df762c',-14,-39,14,-39,12,-26,7,-18,3,-16,3,-11,10,-9,10,-7,-11,-7,-11,-9,-3,-11,-3,-16,-10,-21);
    poly('#ffc235',-13,-39,10,-39,8,-24,2,-17,0,-11,6,-9,-8,-9,-2,-12,-2,-18,-10,-24);
    rect(-14,-39,29,3,'#fff294');rect(-15,-37,31,2,'#ffb839');
    path('#fff394',2,-10,-34,-8,-26,-6,-23); rect(-2,-16,2,5,'#fff9ac');
    poly('#e18027',0,-33,2,-29,6,-29,3,-26,4,-22,0,-24,-4,-22,-3,-26,-6,-29,-2,-29);
    spark(-13,-38,'#fff8c1',3);
  });
  for(const x of [482,593]){
    rect(x,-210,12,401,'#552939'); rect(x+2,-210,7,401,'#8e4642');rect(x+2,-210,1,401,'#cb6d47');
  }
}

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

function paintRoom() {
  const wall='#eb9564';
  rect(-190,-290,860,700,wall);
  for(let x=-147;x<600;x+=19) {
    rect(x,-200,2,380,'#f5a46e');
    rect(x+3,-200,1,380,'#efa171');
  }
  poly('#ffdb883b',181,0,309,0,181,129);
  poly('#ffdb883b',181,137,323,0,361,0,200,160,181,160);
  rect(-165,127,825,66,'#773745');
  for(let i=-152;i<638;i+=25) {
    rect(i,130,22,55,'#a85143');rect(i,130,2,55,'#cf6b44');
  }
  rect(-162,120,800,11,'#713541');rect(-162,121,800,6,'#cc6949');
  rect(-162,121,800,2,'#ffa857');
  skyline(false);bookcase();
  plant(22,159);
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
function paintDesk() {
  const random=rng(991);
  rect(-165,164,800,520,ink);
  rect(-165,166,800,520,'#a94939');
  rect(-165,166,800,18,'#e58246');
  rect(-165,166,800,2,'#ffb052');
  rect(-165,184,800,48,'#ca623d');
  rect(-165,232,800,87,'#b5543b');
  for(let n=0;n<450;n++) {
    const y=168+random()*154,x=-175+random()*805;
    rect(x,y,random()*63,1+random()*.6,random()>.52?'#792b352e':'#ffb84b45');
  }
  for(const y of [189,219,259,308]){
    rect(-165,y,800,2,'#853235');rect(-165,y+2,800,1,'#f78b45');
  }
  poly('#ffb23726',386,126,465,126,521,194,323,194);
  oval(247,174,101,8,'#7b3442');
  files(123,181);phone(49,194);lamp(431,185);mug(359,184,false);
  // The candidate's notes and pencil, seen from the other side of the desk.
  poly('#6d3240',-39,218,44,229,86,341,-38,320);
  poly('#db9770',-39,213,40,225,80,324,-38,320);
  poly('#fff1bd',-39,211,39,223,77,320,-38,320);
  for(let j=0;j<8;j++)line(-12,220+7*j,25+3*j,226+7*j,'#d59977',1);
  path('#292842',5,-5,258,31,235);path('#366397',3,-5,258,27,237);path('#ffc043',2,20,240,22,239);
  poly(ink,423,230,501,207,556,291,436,309);
  poly('#6c3540',425,231,509,209,552,290,438,310);
  poly('#e69c55',429,234,509,212,552,289,440,309);
  poly('#ffe7af',435,233,503,215,520,269,451,289);
  for(let j=0;j<6;j++)line(445+j*2,238+7*j,482+2*j,228+7*j,'#d49874',2);
  path(ink,7,448,269,483,229);path('#ef8332',5,449,269,483,230);path('#ffcf47',2,449,269,482,231);
  poly('#ffdc9b',448,267,443,279,454,272);
}
function officeDetail(t,id) {
  for(let j=0;j<2;j++) for(let i=0;i<14;i++) {
    const h=(t/95+i+j*6)%23;
    rect(353+j*9+2*Math.sin(h*.39+t/470+j),151-h,2,2,'#fff4b94d');
  }
  if(id===0&&t%4300<600) spark(426,44,'#fffed1',round(3*Math.sin(Math.PI*(t%4300)/600)));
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
function penthouse(){
  highRises();
  rect(-160,-240,820,390,'#30167730');
  rect(-160,138,815,4,'#22132e');
  for(let j=-160;j<640;j+=21)rect(j,140,4,11,ink);
  for(let i=-150;i<633;i+=112){
    rect(i,-240,10,412,ink);rect(i+2,-240,2,411,'#bb7992');rect(i+6,-240,2,396,'#533961');
    poly('#ffecff17',i+10,56,i+92,-72,i+111,-72,i+111,-48,i+10,100);
  }
  rect(-155,145,804,28,ink);
  rect(-155,146,804,3,'#f29f74');rect(-155,150,804,8,'#894069');
  plant(27,166);
  // Backlit gold-framed growth chart.
  box(407,47,69,64,4,ink);box(409,49,65,60,3,'#fead66');
  box(411,51,61,56,2,'#281d46');
  for(let i=0;i<6;i++) {
    const h=[8,16,12,21,18,34][i];
    rect(419+i*8,98-h,5,h,'#7a4a8b');rect(419+i*8,98-h,5,3,'#ee7aa2');
  }
  path('#ffd563',2,418,83,433,68,442,75,459,58);
  poly(gold,451,57,463,56,462,68);
}
function servers(){
  const rand=rng(433);
  rect(-170,-260,840,620,'#0c192e');
  for(let x=-147;x<640;x+=64){
    rect(x,-240,56,415,'#2b4862');
    rect(x+3,-221,50,390,'#101f37');rect(x+1,-225,1,390,'#527c89');
    for(let y=-205;y<170;y+=20){
      rect(x+5,y,46,17,'#263b52');rect(x+6,y,44,2,'#45708a');
      rect(x+7,y+5,26,8,'#121d32');
      for(let k=0;k<6;k++)rect(x+8+4*k,y+6,2,5,'#354760');
      for(let k=0;k<3;k++)rect(x+36+5*k,y+6,3,3,rand()<.25?'#fa7056':'#44deb4');
      rect(x+36,y+11,8,2,'#0e1c31');
    }
  }
  for(let x of [-33,168,363]){
    path(ink,6,x,-114,x,20,x+31,72,x+31,121);
    path('#bb5744',2,x+1,-112,x+1,20,x+32,72,x+32,120);
  }
  for(const x of [21,320,465]){
    box(x,40,128,83,7,ink);box(x+3,43,122,77,5,'#54677a');
    box(x+7,46,114,68,5,'#132137');box(x+10,49,108,61,4,'#0d4143');
    for(let y=52;y<107;y+=4)rect(x+12,y,103,1,'#13524f');
    for(let i=0;i<9;i++)rect(x+16,57+i*5,rand()*36+5,2,'#31ba94');
    for(let i=0;i<16;i++) {
      const h=5+rand()*38;
      rect(x+59+i*3,99-h,2,h,'#178578');rect(x+59+i*3,96-h,2,3,'#83ffc6');
    }
    rect(x+19,116,31,2,ink);rect(x+104,116,5,2,'#75ffb2');
  }
  rect(-160,152,840,16,'#386578');rect(-160,154,840,3,'#5fa4a4');
}

function floorArt(id){
  if(id>=4)return specialOffice(id);
  if(id<2){
    if(id===1)aquarium();
    else {agency();paintDesk();}
    return;
  }
  const lab=id===3;
  if(lab)servers();else penthouse();
  rect(-190,164,850,470,ink);
  rect(-190,166,850,476,lab?'#2a4057':'#592845');
  rect(-190,166,850,3,lab?'#6ee3e0':'#ffcf79');
  for(let n=0;n<25;n++){
    const x=-120+36*n;
    line(x,169,x*2-243,420,lab?'#213449':'#50203c',2);
  }
  for(let y of [188,223,278,360]){
    rect(-160,y,845,2,ink);rect(-160,y+2,845,1,lab?'#436177':'#a65063');
  }
  oval(245,175,101,8,ink);
  if(!lab){
    // Gilded desk lamp and files.
    lamp(429,184);mug(356,182,false);
    files(121,180);files(55,191);files(49,175);
    oval(52,153,18,4,ink);
    box(42,122,22,33,3,ink);rect(44,124,18,27,'#ac5a44');
    for(let dx of [-1,5,13]){line(52,135,44+dx,105,gold,3);rect(44+dx,103,3,4,red);}
    rect(43,127,20,4,'#ffcd66');
    label('1',50,137,paper,1);
  }else{
    // Mechanical console, coils and a warning beacon.
    for(let j=0;j<2;j++){
      const x=j?472:5;
      rect(x-5,-250,15,414,ink);rect(x-3,-243,10,404,'#3c5875');
      for(let y=-140;y<148;y+=23)rect(x,y,3,15,'#48d3d6');
    }
    for(let x of [7,377]){
      box(x,150,96,44,5,ink);box(x+3,152,90,38,4,'#44627b');
      for(let j=0;j<3;j++)for(let i=0;i<8;i++){
        rect(x+10+i*10,159+j*9,8,7,ink);
        rect(x+10+i*10,159+j*9,8,4,(i+j)%4?ice:j===1?red:mint);
      }
    }
    for(let i=0;i<5;i++){
      oval(132,183-i*4,18,5,ink);oval(132,181-i*4,17,4,'#58768b');
    }
    oval(132,166,10,3,ink);box(115,138,35,27,9,ink);box(118,140,29,23,7,'#ce2542');
    box(121,141,17,18,5,'#ff6136');rect(125,144,5,9,'#ffbc63');
    box(334,160,26,22,3,ink);rect(336,162,22,16,'#9ac0c7');
    label('AI',348,166,ink,1,'center',1);
  }
}
function floorDetail(id,t,mood=0) {
  if(id>=4)return specialDetail(id,t,mood);
  if(id===1)fishSchool(t);
  if(id<3)officeDetail(t,id);
  if(id===2){
    spark(461,57,'#fffec9',3+round(Math.sin(t/310)*2));
    for(let i=0;i<40;i++){
      const phase=(t/14+i*127)%157;
      const x=(i*91-16-phase*.22)%505;
      if(x>399)continue;
      line(x,phase-7,x-2,phase,'#b7cdff50');
    }
    // Commuter train below the moon.
    const x=590-(t/32)%930;
    for(let j=0;j<3;j++){
      const base=x+44*j;
      box(base,128,43,10,2,'#29284b');rect(base+2,129,39,1,'#f39478');
      for(let i=0;i<6;i++)rect(base+4+i*6,131,4,3,i%3?'#ffde82':'#f7957b');
    }
  }
  if(id===3){
    for(let j=0;j<4;j++){
      const y=80+j*8;
      rect(335,y,34,4,'#0d4143');
      rect(335,y,14+12*Math.sin(t/490+j),2,j===2?'#f3bc68':'#4bddbb');
    }
    for(let i=0;i<3;i++)rect(384+i*10,64+(round(t/120+i*7)%24),3,2,'#abff98');
    const lit=t%1000<480;
    if(lit){oval(132,151,22,17,'#ff543739');rect(128,144,8,13,'#ffe76a');}
    for(let i=0;i<7;i++)rect(33+i*64,1+(round(t/920+i*3)%7)*20,3,3,'#82ffd0');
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

function agency(){
  paintRoom();
  // Slatted glass, brass trim, campaign board and samples pinned with tacks.
  rect(180,-210,202,334,'#bf604d');rect(183,-210,196,332,'#dc7957');
  for(let x=188;x<380;x+=21){
    rect(x,-210,17,329,'#e88a59');rect(x,-210,2,330,'#ffa967');
  }
  poly('#ffdf8f50',183,-30,352,-30,183,119);
  for(let i=0;i<4;i++)poly('#fff3a52d',183,34+i*18,265,34+i*18,307,48+i*18,183,48+i*18);
  at(315,41,()=>{
    rect(3,4,62,75,'#4c263c66');rect(0,0,62,75,'#5e2e39');
    rect(2,2,58,71,'#d77144');rect(2,2,58,2,'#fff198');rect(2,3,2,69,'#ffa64f');
    rect(5,5,52,65,'#5a2c3b');rect(7,7,48,61,'#ffde89');
    rect(9,9,44,57,'#365573');
    oval(31,33,18,18,'#f27044');oval(31,32,15,15,'#ffba51');
    // A megaphone with a star decal.
    poly(ink,16,29,26,28,41,18,46,18,46,47,42,47,29,40,31,49,24,49,20,40,16,39);
    rect(18,30,9,7,'#e84f40');rect(23,37,4,9,'#bb4438');
    poly(paper,25,30,41,21,41,43,25,37);rect(42,20,2,25,'#ff7245');
    spark(33,32,'#dc4940',3);spark(18,18,paper,3);spark(46,49,gold,2);
    label('ADS',31,54,paper,1,'center',1);
  });
  rect(183,120,199,3,'#ffc265');
  at(103,59,()=>{
    poly('#ffffe741',-47,66,69,-25,69,-8,-20,72);
    poly('#ffffe736',-27,80,69,4,69,10,-24,84);
  });
}

function aquarium(){
  // The tabby's office is a private aquarium with a brass porthole.
  rect(-190,-270,860,650,'#262047');
  for(let x=-185;x<680;x+=36){
    rect(x,-230,32,400,'#49254d');rect(x+1,-230,2,400,'#733455');
  }
  rect(-187,133,866,32,'#401f3e');rect(-187,137,866,3,'#ac4a5b');
  for(const [x,w] of [[-140,338],[304,281]]){
    at(x,0,()=>{
      rect(0,-208,w,342,'#1d1532');rect(3,-208,w-6,339,'#ad5b53');
      rect(4,-208,w-9,335,'#f7b664');rect(7,-208,w-15,332,'#3b2043');
      const water=['#68dfce','#37b6bc','#2a87a7','#286095','#254479','#292c64'];
      rect(10,-208,w-20,328,water[0]);
      water.forEach((c,i)=>rect(10,12+i*19,w-20,108-i*19,c));
      const random=rng(75);
      for(let i=0;i<65;i++){
        const a=10+random()*(w-45),b=random()*105;
        rect(a,b,5+random()*27,1,'#abffee4a');
      }
      for(let j=0;j<3;j++){
        const a=15+j*51;
        poly('#a5fff334',a,118,a+55,-5,a+97,-5,a+24,118);
        poly('#a5fff327',a+28,118,a+100,-5,a+108,-5,a+34,118);
      }
      for(let n=0;n<29;n++){
        const px=20+random()*(w-42),h=random()*30;
        poly('#25335b',px-6,120,px-8,116-h,px+2,105-h,px+5,120);
        path('#32969c',2,px,118,px+3,111-h*.35,px+2,110-h*.9);
      }
      for(let n=0;n<5;n++)at(18+n*55,117,()=>{
        const col=n%2?'#e76081':'#a44b87';
        path(col,3,0,0,5,-17,1,-32);path(col,3,4,-11,15,-18,16,-24);
        path('#ff9188',2,4,-15,12,-20,11,-31);path(col,3,1,-16,-6,-24,-4,-29);
      });
      for(let i=0;i<80;i++){
        const a=14+random()*(w-27),b=115+random()*4;
        oval(a,b,3,2,['#603d76','#87568d','#4d4a7b'][i%3]);
      }
      rect(8,120,w-16,4,'#381c38');rect(6,127,w-12,2,'#ffd47e');
    });
  }
  at(457,82,()=>{
    oval(0,0,48,48,ink);oval(0,0,45,45,'#c56b48');oval(0,-2,43,43,'#ffbb60');
    oval(0,0,37,37,'#71364b');oval(0,0,33,33,'#1e4468');
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      oval(40*Math.cos(a),40*Math.sin(a),2,2,'#924142');
    }
    // Medal for the employee of the month.
    oval(0,0,28,28,'#dd6581');oval(0,-2,24,24,'#872555');
    oval(0,6,12,9,'#ffcb62');
    for(let i=0;i<4;i++)oval(-14+i*9,-6-(i%3?6:0),4,5,'#ffcc65');
    spark(16,12,paper,3);
  });
  rect(-165,164,826,500,ink);rect(-165,166,826,500,'#58213f');
  rect(-165,166,826,3,'#f99f73');rect(-165,169,826,15,'#973c58');
  for(let y=184;y<400;y+=21){rect(-165,y,826,2,'#380f32');rect(-165,y+2,826,1,'#b05264');}
  oval(242,175,100,8,'#35182c');
  files(126,181);mug(361,182,true);
  // Yarn and a treat tin.
  at(53,159,()=>{
    path(ink,5,0,18,18,28,43,27,60,34,98,32);
    path('#f5926b',2,0,18,18,28,43,27,60,34,98,32);
    oval(0,0,31,31,ink);oval(0,0,28,28,'#ad2852');oval(-4,-4,24,23,'#ef5262');
    for(let i=0;i<4;i++){
      path('#ff9a70',2,-23+i*5,-11-i*3,-3+i*6,7-i*3,17+i*2,13-i*4);
      path('#90274f',2,-19+i*4,18+i*2,-15+i*6,0-i*2,6+i*5,-22+i*4);
    }
  });
  at(433,167,()=>{
    box(-31,-21,62,37,5,ink);rect(-28,-19,56,31,'#da763f');rect(-26,-14,52,22,'#5fb9b4');
    oval(0,-21,31,8,ink);oval(0,-21,28,5,'#ffde80');oval(0,-21,22,3,'#d08444');
    oval(-3,-4,11,6,paper);poly(paper,6,-4,16,-11,16,3);rect(-10,-6,2,2,ink);
    rect(-23,-13,3,19,'#96f4cf');
  });
}
function fishSchool(t){
  for(const [x,y,d,orange] of [[359,76,1,1],[395,48,-1,0],[336,91,-1,0],[116,62,1,1],[49,97,-1,1]]){
    at(x+Math.sin(t/1540+x)*14,y+4*Math.sin(t/450+x),()=>{
      const tint=orange?'#ff8042':'#fee573',w=round(Math.sin(t/116)*3);
      poly('#472855',-8,0,-22+w,-9,-19+w,0,-22+w,9);
      poly(tint,-8,0,-19+w,-6,-17+w,0,-19+w,6);
      poly('#dc4660',-6,-6,-1,-13,6,-11,9,-5);
      oval(0,0,14,9,'#532753');oval(0,0,12,7,tint);
      rect(0,-7,3,14,paper);rect(-9,-5,3,10,paper);
      oval(7,-2,3,3,paper);oval(8,-2,2,2,ink);rect(6,-4,1,1,paper);
      poly('#d75650',-1,1,-6,6,-3,9,3,4);
    },d<0);
  }
  for(let i=0;i<23;i++){
    const x=321+i*11%85+2*Math.sin(t/400+i),y=104-(i*38+t/53)%99;
    if(i%4)rect(x,y,2,2,'#abffff99');
    else{oval(x,y,3,3,'#b2ffffad');oval(x,y,2,2,'#2a83a8');rect(x-1,y-2,1,2,paper);}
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
function specialOffice(id){
  const bank=id===6,market=id===5;
  rect(-180,-360,870,840,market?'#162842':bank?'#29223f':'#44254d');
  if(market){
    for(let j=-3;j<9;j++)for(let k=-2;k<2;k++){
      const x=j*89-36,y=12+61*k;
      box(x,y,87,60,5,ink);box(x+3,y+3,81,54,3,'#30546b');
      rect(x+6,y+6,75,46,'#162b44');
      for(let c=0;c<10;c++)rect(x+8+c*7,y+9,1,42,'#20465a');
      for(let a=0;a<5;a++)rect(x+8,y+10+a*9,71,1,'#20465a');
      for(let a=0;a<13;a++){
        const b=round(13+Math.sin(a*2.1+j)*6),v=round(a*1.2*Math.sign(j-2));
        const X=x+11+a*5,Y=y+18+b-v,C=a%3?mint:red;
        rect(X,Y-6,1,15,C);rect(X-1,Y-3,3,9,C);
      }
      label(j%2?'RTB':'DSP',x+10,y+9,gold,1);
    }
  }else{
    for(let x=-160;x<680;x+=28){
      rect(x,-260,26,399,bank?'#442344':'#802345');
      rect(x+4,-260,14,396,bank?'#702b51':'#ae3058');
      rect(x+6,-260,4,401,bank?'#823753':'#db4363');
      rect(x+24,-260,3,401,ink);
    }
    for(let x=-172;x<612;x+=133){
      oval(x,0,73,55,ink);oval(x,-4,71,56,'#b96246');oval(x,-7,71,56,'#682044');oval(x,-15,71,54,'#9b2751');
    }
    if(bank){
      box(317,51,137,110,8,ink);box(322,55,126,103,6,'#726284');box(328,61,114,91,5,ink);box(334,65,101,82,5,'#454569');
      for(const y of [73,129])rect(324,y,14,12,'#a99086');
      oval(384,104,31,31,ink);oval(384,104,27,27,'#8f8298');oval(384,104,21,21,'#312b51');
      for(let j=0;j<6;j++)line(382,102,382+22*Math.cos(j*1.047),102+22*Math.sin(j*1.047),gold,5);
      oval(384,104,8,8,ink);oval(384,104,6,6,gold);
      poly(ink,58,150,42,82,67,49,113,49,135,82,115,150);
      for(let j=0;j<4;j++){box(62,64+j*21,53,19,3,'#83424d');rect(78,71+j*21,20,5,gold);}
    }else{
      for(const x of [105,354,397]){
        box(x,57,39,60,3,ink);box(x+2,59,35,56,2,gold);rect(x+5,62,29,50,'#422953');
        spark(x+19,72,gold,5);path(mint,2,x+9,94,x+14,83,x+21,90,x+28,78);
        label(x===354?'CR':'SQL',x+19,101,paper,1,'center');
      }
    }
  }
  rect(-180,152,850,490,ink);rect(-180,157,850,490,market?'#30526a':bank?'#573548':'#60235c');
  for(let y=162;y<500;y+=26){rect(-160,y,850,1,ink);rect(-160,y+1,850,1,'#f9a35a6b');}
  rect(-160,157,850,3,market?mint:gold);
  oval(245,174,105,10,'#1a132d');
  if(market){
    at(359,175,()=>{
      oval(0,2,29,6,ink);rect(-26,-6,54,7,'#a2503a');
      box(-20,-31,40,27,12,ink);box(-17,-29,34,23,10,'#d8842f');box(-14,-27,19,17,6,gold);rect(-11,-23,6,4,paper);
      rect(-22,-11,44,4,gold);box(-5,-37,10,8,2,ink);rect(-3,-36,6,4,gold);
    });
    files(128,176);
  }
}
function specialDetail(id,t,mood){
  const hot=mood<0;
  if(id===5){
    for(let i=0;i<7;i++){
      const shift=round((t/55)%57);
      rect(-25+89*i+shift,85,2,41,'#74f9bc64');
      rect(-24+89*i+shift,88+round(Math.sin(t/390+i)*6),4,6,mint);
    }
    rect(-160,39,810,20,ink);rect(-160,42,810,13,'#0a2533');
    for(let j=0;j<10;j++)label(j%2?'RTB +8%':'CPM -3%',-102+j*86-(t/45)%172,45,j%2?mint:red,1,'left',.5);
    if(hot)spark(358,127,gold,4+round(Math.sin(t/53)*2));
    return;
  }
  for(const x of [138,421])for(const k of [-1,0,1])candlestick(x+14*k,159-Math.abs(k-1)*5,t,hot);
  if(id===4){
    at(351,145,()=>{
      oval(0,33,33,6,ink);box(-22,21,44,13,3,ink);rect(-20,27,40,4,gold);
      oval(0,0,30,30,ink);oval(0,0,27,27,hot?'#512250':'#72dad9');
      oval(0,1,24,24,hot?'#251939':'#5750aa');oval(0,3,19,19,hot?'#391c43':'#32347d');
      for(let j=0;j<4;j++){
        const a=t/400+j,r=17-j*4;
        oval(0,j*7-9,r,3,hot?red:mint);oval(0,j*7-10,r-2,1,hot?'#a3234f':'#21609e');
        rect(Math.cos(a)*r-1,j*7-10+Math.sin(a)*2,3,3,paper);
      }
      spark(-14,-17,paper,4);rect(-21,-10,3,6,paper);
    });
  }else{
    for(let j=0;j<6;j++){
      const x=324+17*j;
      for(let k=0;k<1+(j+round(t/850))%5;k++){
        oval(x,180-4*k,9,3,ink);oval(x,179-4*k,8,2,'#ca6931');oval(x,178-4*k,7,1,gold);
      }
    }
    if(hot&&Math.sin(t/115)>.47)rect(-150,-340,850,830,'#140e324f');
  }
}
