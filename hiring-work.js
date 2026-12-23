'use strict';

// The first real task in each company, one sketch of its own per level: a poster, a post,
// a leak in the funnel, a report, an auction, the scales and a launch. Every scene is
// 480 × 270 with a margin of 80, and its story stays between x 117 and 363.
const HiringWork=(()=>{
  const {halo}=CityPaint;
  const night='#17142c',cream='#fff3cb',brass='#c98a55';
  const actors=new Map();
  // Head and shoulders of a boss, reduced once like the hero's portrait. (0,0) is the
  // bridge of the nose. `more` adds an arm in the coordinates of the big portrait.
  function boss(id,k,x,y,more){
    const key=[id,k].join();
    if(!actors.has(key)){
      const big=Object.assign(document.createElement('canvas'),{width:320,height:240}),previous=ctx;
      ctx=big.getContext('2d');
      at(160,90,()=>{
        if(id===6)cape(false,1300);
        torso(id,40,3,1300,false);if(id>=4)costume(id,1300,3);
        bossHead(id,3,false,false,true,true,756,{});more?.();
      });
      ctx=previous;actors.set(key,DayCast.reduce(big,round(320*k),round(240*k)));
    }
    ctx.drawImage(actors.get(key),round(x-160*k),round(y-90*k));
  }
  function heart(x,y,s,c){
    oval(x-s,y,s+2,s+2,night);oval(x+s,y,s+2,s+2,night);poly(night,x-2*s-3,y+1,x+2*s+4,y+1,x+1,y+2*s+5);
    oval(x-s,y,s,s,c);oval(x+s,y,s,s,c);poly(c,x-2*s,y+1,x+2*s+1,y+1,x,y+2*s+2);rect(x-s-1,y-s+1,2,2,'#ffffffaa');
  }
  function plate(x,y,w,h,c,shine){
    box(x-2,y-2,w+4,h+4,4,night);box(x,y,w,h,3,c);rect(x+2,y,w-4,1,shine);
  }
  function coins(x,y,n,rx=7){
    for(let i=0;i<n;i++){oval(x+(i*5%3)-1,y-i*4,rx+1,3,night);oval(x+(i*5%3)-1,y-i*4-1,rx,2,i%2?'#ffb84a':gold);}
  }

  // 1. The last corner of a poster, on a ladder in the evening street.
  function poster(job){
    Commute.streetscape(job.art);
    for(const x of [170,330]){rect(x-5,130,12,78,night);rect(x-3,130,8,76,'#5a4a70');rect(x-3,130,2,76,'#9a86b0');}
    const x=144,y=42,w=212,h=104;
    halo(x+w/2,y+h/2,150,'#ffd28a',.4);
    box(x-7,y-7,w+14,h+14,4,night);rect(x-5,y-5,w+10,h+10,'#8a5a68');rect(x-5,y-5,w+10,1,'#e8a08a');
    rect(x,y,w,h,cream);rect(x+3,y+3,w-6,h-6,'#1f7a74');
    ctx.save();ctx.beginPath();ctx.rect(x+3,y+3,w-6,h-6);ctx.clip();
    for(let i=0;i<10;i++)poly('#2c948a',x,y+20+i*16,x,y+12+i*16,x+w,y-28+i*16,x+w,y-20+i*16);
    ctx.restore();
    // The paddle and the ball, as large as the poster allows.
    line(x+61,y+65,x+76,y+82,night,14);line(x+63,y+67,x+76,y+82,'#ffcf85',9);
    oval(x+41,y+44,33,33,night);oval(x+41,y+44,30,30,'#e4524b');oval(x+35,y+37,18,16,'#ff7d66');
    oval(x+95,y+28,9,9,night);oval(x+95,y+28,7,7,cream);for(let i=0;i<3;i++)line(x+110+i*4,y+18+i*8,x+122+i*4,y+13+i*8,cream,2);
    label('ТВОЯ',x+91,y+53,cream,1.5,'left',.5);label('ПОДАЧА!',x+91,y+67,cream,1.5,'left',.5);
    for(const u of [178,240,302]){rect(u-1,22,3,15,night);box(u-9,30,20,8,3,night);rect(u-7,32,16,3,'#ffe9a8');poly('#ffe9a82a',u-7,37,u+9,37,u+26,96,u-24,96);}
    // The corner that is still loose.
    poly(night,x+w-42,y+h+1,x+w+1,y+h+1,x+w+1,y+h-38,x+w-34,y+h-27);
    poly('#efd9b0',x+w-38,y+h-1,x+w-33,y+h-25,x+w-2,y+h-34,x+w-18,y+h-12);
    // Ladder.
    const lx=328,top=112;
    for(const s of [-1,1]){line(lx+s*15,top,lx+s*23,236,night,6);line(lx+s*15+1,top,lx+s*23+1,235,'#e8a24f',3);}
    for(let i=0;i<7;i++){const v=top+9+i*17,r=16+i;rect(lx-r,v,2*r+4,5,night);rect(lx-r,v+1,2*r+4,2,'#ffc878');}
    ctx.save();ctx.beginPath();ctx.rect(-80,0,640,200);ctx.clip();
    DayCast.dress(1);DayCast.back(lx+1,200,1200,{amount:0,carry:false,knock:1});DayCast.dress(0);ctx.restore();
    // A pot of glue and the first person who stopped to look.
    box(266,218,22,20,4,night);box(268,221,18,15,3,'#e4524b');rect(268,221,18,3,'#ff9b7c');rect(266,216,22,4,night);rect(268,217,18,2,cream);
    line(279,216,286,202,night,4);line(280,216,286,203,'#ffcf85',2);
    at(186,228,()=>TeaRoom.kitten(0,0,1300));
  }
  // 2. The cat poses, the phone is on, the hearts are already flying.
  function post(){
    Workplaces.room(1);
    halo(310,120,110,'#fff0c0',.45);
    // Ring light behind the star of the post.
    oval(310,112,66,66,night);oval(310,112,63,63,'#fff6df');oval(310,112,55,55,night);oval(310,112,53,53,'#8d4168');
    boss(1,.62,310,122);
    box(250,178,122,70,8,night);box(252,180,118,66,7,'#c64e74');box(252,180,118,14,6,'#ff94a8');rect(258,181,106,2,'#ffd0dc');
    for(let i=0;i<5;i++)rect(260+i*23,200,3,40,'#a03a60');
    for(const [x,y] of [[276,181],[344,181]]){box(x-13,y-9,26,16,6,night);box(x-11,y-7,22,12,5,'#ffa239');for(const d of [-5,0,5])rect(x+d,y,1,4,'#bb4a26');}
    DayCast.dress(2);
    DayCast.side(160,240,1200,{amount:0,mood:'calm',carry:false,look:3,hold:{x:25,y:-56,paint:()=>{
      box(27,-80,17,31,3,night);box(29,-78,13,27,2,'#3a3550');rect(41,-76,2,23,'#8ff0e4');rect(30,-76,3,3,'#8fb4ff');
    }}});
    DayCast.dress(0);
    for(const [x,y,s,c] of [[222,136,5,'#ff6d95'],[206,102,7,'#ff5a6f'],[236,74,4,'#ffb0c0'],[190,68,5,'#ff94a8'],[214,46,3,'#ff5a6f']])heart(x,y,s,c);
  }
  // 3. A glass funnel full of visitors, with a hole just before the exit.
  function leak(){
    Workplaces.room(4);
    const guest=(x,y,c)=>{oval(x,y-7,4,4,night);oval(x,y-7,2,2,'#ffd2a0');box(x-5,y-4,11,10,3,night);box(x-3,y-2,7,7,2,c);};
    const colors=['#ff9a6c','#8fe0d0','#ffce58','#ff6f91','#b57bff'];
    halo(226,110,110,'#b57bff',.4);
    const rim=[[66,46],[49,92],[31,136],[17,176],[11,206]],x=226;
    rect(x-3,206,7,40,night);
    for(const s of [-1,1]){line(x+s*8,206,x+s*34,246,night,6);line(x+s*8,206,x+s*34,245,brass,3);}
    poly(night,x-70,44,x+71,44,x+16,208,x-15,208);poly('#6b4a9c',x-66,46,x+67,46,x+12,206,x-11,206);
    poly('#8f69c4',x-66,46,x-40,46,x-4,206,x-11,206);
    let n=0;
    for(const [y,list] of [[68,[-44,-26,-8,11,30,48]],[84,[-34,-15,5,24,40]],[112,[-28,-9,10,28]],[130,[-19,0,19]],[152,[0,14]],[169,[1]]])
      for(const d of list)guest(x+d,y,colors[n++%5]);
    for(const [w,y] of rim){rect(x-w-5,y-3,2*w+11,7,night);rect(x-w-3,y-2,2*w+7,3,'#ffcf85');rect(x-w-3,y-2,2*w+7,1,'#fff0b0');}
    // The hole on the left, and those who have fallen through it.
    poly('#ffe79a',x-34,140,x-24,143,x-17,139,x-17,148,x-12,154,x-17,159,x-17,169,x-24,164,x-28,167);poly(night,x-31,143,x-24,146,x-20,144,x-20,150,x-16,154,x-20,158,x-20,164,x-24,161,x-27,163);
    guest(191,181,'#8fe0d0');guest(180,203,'#ff6f91');guest(196,226,'#ffce58');guest(178,238,'#b57bff');
    guest(226,232,'#ff9a6c');coins(247,236,3,6);
    // Madame keeps watch with her crystal ball.
    boss(4,.58,324,138);
    box(272,190,110,58,5,night);box(274,192,106,54,4,'#7a2a66');rect(276,192,102,2,'#d87991');for(let i=0;i<8;i++)rect(279+i*13,198,3,44,'#5f1f52');
    for(let i=0;i<14;i++)rect(276+i*7.5,243,3,5,i%2?gold:'#e89a5c');
    box(311,184,27,9,3,night);rect(313,186,23,4,brass);oval(324,174,14,14,night);oval(324,174,12,12,'#6f4bb0');oval(321,170,7,7,'#a98bff');rect(318,166,3,3,paper);
    DayCast.dress(3);
    DayCast.side(134,240,1200,{amount:0,mood:'calm',carry:false,look:3,hold:{x:18,y:-54,paint:()=>{
      line(25,-57,33,-68,night,6);line(26,-57,33,-67,'#c9503f',3);
      oval(40,-80,15,15,night);oval(40,-80,13,13,brass);oval(40,-80,10,10,'#bff4ec');line(34,-82,39,-88,paper,2);
    }}});
    DayCast.dress(0);
  }
  // 4. The first report, in front of the director.
  function report(){
    Workplaces.room(2);
    halo(252,88,130,'#7fb8ff',.35);
    Workplaces.screen(176,28,176,112,'#8fa2d0',()=>{
      for(let y=46;y<134;y+=16)rect(176,y,176,1,'#2a4a6a');
      const bar=(x,h,c,shine,name,sum)=>{
        rect(x,126-h,34,h,c);rect(x,126-h,34,2,shine);rect(x,126-h,3,h,'#ffffff44');
        label(name,x+17,129,cream,1,'center',.5);label(sum,x+17,126-h-12,shine,1.5,'center',.5);
      };
      bar(198,72,'#3fc0c8','#8ff0e4','LTV','9000');bar(258,24,'#e4685a','#ffb09a','CAC','3000');
      path(gold,2,306,102,306,54);poly(gold,300,58,307,46,314,58);label('×3',326,70,gold,2,'center',.5);
    });
    boss(2,.58,318,172);
    box(262,214,240,60,4,night);rect(264,216,236,56,'#dfe8fa');rect(264,216,236,2,'#ffffff');rect(264,226,236,2,'#93a4cc');
    // Printed copies and her cup of tea.
    poly(night,274,217,282,208,308,208,303,217);poly(cream,278,216,284,210,304,210,300,216);
    box(340,205,14,13,3,night);box(342,207,10,10,2,'#2f7784');rect(342,207,2,8,'#7fd6bf');
    DayCast.dress(4);
    DayCast.side(146,240,1200,{amount:0,mood:'calm',carry:false,look:3,hold:{x:18,y:-56,paint:()=>{
      line(20,-52,44,-92,night,4);line(21,-52,44,-91,'#ffcf85',2);oval(45,-93,3,3,night);oval(45,-93,2,2,'#ff6d5e');
    }}});
    DayCast.dress(0);
  }
  // 5. An auction for a single impression. One rouble decides it.
  function auction(){
    Workplaces.room(5);
    halo(278,96,120,'#ffb84a',.45);
    boss(5,.62,278,104,()=>at(0,0,()=>{
      shoulder(5,-47,32,-80,48);sleeve(5,-80,48,-92,12);
      at(-94,0,()=>{
        line(-14,20,8,-34,ink,12);line(-12,20,9,-33,'#c98a55',7);
        box(-16,-58,50,25,5,ink);box(-13,-55,44,19,4,'#8a4a34');rect(-13,-55,44,5,'#d98b5a');rect(-6,-55,5,19,gold);rect(20,-55,5,19,gold);
        box(-13,-6,27,24,8,ink);box(-11,-4,23,20,7,'#773d38');box(-11,-4,22,15,6,'#b8603f');for(const x of [-4,3])rect(x,-3,1,13,'#773d38');
      });
    },true));
    // The rostrum with the lot on it.
    poly(night,226,162,330,162,322,250,234,250);poly('#5b3324',229,165,327,165,319,250,237,250);poly('#7a4630',236,176,320,176,314,250,242,250);
    rect(222,158,112,9,night);rect(224,160,108,4,'#1f7a5c');rect(224,160,108,1,'#a8f0c8');
    plate(243,180,70,26,'#0c1a20','#5e8a86');label('ПОКАЗ',278,183,'#ffd98c',1,'center',.5);label('12 ₽',278,193,mint,1.5,'center',.5);
    // The hall from behind: rivals with their bids lowered, the hero with his bid up.
    const paddle=(x,y,text,c,shine)=>{rect(x-3,y+12,7,26,night);rect(x-1,y+12,3,25,'#ffcf85');oval(x,y,17,17,night);oval(x,y,15,15,c);oval(x-2,y-3,10,9,shine);label(text,x,y-6,cream,1.5,'center',.5);};
    const rival=(x,y,hair,shine,coat)=>{
      box(x-30,y+16,60,60,14,night);box(x-28,y+18,56,58,13,coat);
      oval(x,y,19,20,night);oval(x,y,17,18,hair);path(shine,2,x-11,y-7,x-8,y-11,x-2,y-14,x+6,y-13);rect(x-6,y+16,13,5,'#ffb876');
    };
    paddle(352,190,'10','#5e6f8c','#7f93b0');rival(336,232,'#7a3d2c','#c0714a','#3a3c62');
    paddle(133,176,'11','#5e6f8c','#7f93b0');rival(114,224,'#c9b7c9','#fff3e4','#6b2f4c');
    const [,coat,light]=DayCast.suit(5),x=180,y=212;
    const arm=(r,c)=>{for(let i=0;i<=30;i++)oval(x+22+i*.45,y+38-i*2.4,r,r,c);};
    halo(x+36,130,44,'#ffe08a',.6);arm(10,night);
    box(x-34,y+22,68,60,15,night);box(x-32,y+24,64,58,14,coat);path(light,2,x-29,y+36,x-24,y+28,x-14,y+25);
    arm(8,coat);line(x+20,y+20,x+29,170,light,2);
    paddle(x+36,132,'12','#d9423a','#ff7d66');
    box(x+28,155,17,15,5,night);box(x+30,157,13,11,4,'#ffb876');rect(x+30,161,12,1,'#df7d58');
    rect(x-9,y+20,19,8,night);rect(x-7,y+21,15,6,cream);
    at(x,y,()=>DayCast.backHead(1.25));
  }
  // 6. Margin against marketing on the bank's own scales.
  function scales(){
    Workplaces.room(6);
    const x=248,left=[196,134],right=[300,86];
    halo(x,110,130,'#ffb84a',.4);
    box(x-28,226,57,14,4,night);box(x-26,228,53,9,3,brass);rect(x-24,228,49,1,'#ffe0a5');
    rect(x-5,54,11,174,night);rect(x-3,56,7,172,'#e8a24f');rect(x-3,56,2,172,'#ffe48a');box(x-10,140,21,10,3,night);rect(x-8,142,17,5,gold);
    line(left[0],70,right[0],42,night,8);line(left[0],72,right[0],44,gold,4);
    oval(x,60,10,10,night);oval(x,60,8,8,gold);oval(x,60,4,4,'#c9503f');
    for(const [[a,b],top] of [[left,74],[right,46]]){
      for(const s of [-1,1]){line(a,top,a+s*32,b,night,3);line(a,top,a+s*32,b,'#ffe48a');}
      oval(a,top,4,4,night);oval(a,top,2,2,cream);
    }
    // 900 on the left, 300 on the right.
    for(const d of [-19,0,19])coins(left[0]+d,left[1]-3,d?6:9,8);
    coins(right[0],right[1]-3,3,8);
    for(const [a,b] of [left,right]){poly(night,a-38,b-2,a+39,b-2,a+24,b+13,a-23,b+13);poly('#d98b32',a-34,b,a+35,b,a+22,b+11,a-21,b+11);rect(a-34,b,69,2,'#ffe48a');}
    plate(left[0]-16,157,40,16,'#4a2430','#d08a6c');label('900',left[0]+4,160,mint,1.5,'center',.5);
    plate(right[0]-20,109,40,16,'#4a2430','#d08a6c');label('300',right[0],112,'#ffb09a',1.5,'center',.5);
    boss(6,.58,336,176);
    box(284,222,240,60,4,night);rect(286,224,236,56,'#7f3f42');rect(286,224,236,2,'#d08a6c');rect(286,234,236,2,gold);
    DayCast.dress(6);
    DayCast.side(143,251,1200,{amount:0,mood:'calm',carry:false,look:3,hold:{x:12,y:-46,paint:()=>{
      oval(26,-58,8,8,night);oval(26,-58,6,6,gold);oval(26,-58,4,4,'#ffb84a');rect(24,-61,2,3,'#fff0a0');
    }}});
    DayCast.dress(0);
  }
  // 7. The launch, seen from the deck: the rocket, the robot and the hero.
  function launch(){
    Workplaces.room(3);
    const x=290;
    ctx.save();ctx.beginPath();ctx.rect(241,16,100,118);ctx.clip();
    halo(x,112,86,'#ffb060',.9);
    for(const [dx,y,r] of [[-30,136,17],[29,138,18],[-13,130,14],[14,131,14],[0,136,18]]){oval(x+dx,y,r+2,r+2,'#4b4a78');oval(x+dx,y,r,r,'#e8dff0');oval(x+dx-3,y-4,r-6,r-7,'#fffdf0');}
    poly('#ff6d5e',x-11,96,x+12,96,x+6,122,x,134,x-5,122);poly(gold,x-7,96,x+8,96,x+3,115,x,125,x-2,115);poly('#fffdf0',x-3,96,x+4,96,x,110);
    for(const s of [-1,1]){poly(night,x+s*10,72,x+s*24,92,x+s*24,102,x+s*8,95);poly('#e4524b',x+s*12,76,x+s*21,92,x+s*21,98,x+s*10,92);}
    box(x-13,42,27,56,8,night);poly(night,x-13,48,x+14,48,x+7,30,x,22,x-6,30);
    rect(x-11,46,23,48,'#dfe8ff');rect(x-11,46,6,48,'#ffffff');rect(x+7,46,5,48,'#93a4cc');poly('#e4524b',x-11,47,x+12,47,x+6,32,x,25,x-5,32);
    oval(x,60,8,8,night);oval(x,60,6,6,'#4fd0ff');oval(x-2,58,2,2,paper);label('N',x+.5,74,'#31427a',1.5,'center',.5);box(x-8,92,17,7,2,night);
    ctx.restore();
    // The robot from behind: an aerial, a case with a fan and a suit.
    const r=170,v=128;
    oval(r,249,32,5,'#120f2a88');
    for(const s of [-1,1]){rect(r+s*12-8,206,17,42,night);rect(r+s*12-6,206,13,38,'#233152');box(r+s*13-11,241,22,10,3,night);}
    box(r-34,156,68,60,11,night);box(r-32,158,64,56,10,'#384a68');rect(r-29,170,2,38,'#7188ab');line(r,162,r,212,'#233152',2);
    for(const s of [-1,1]){box(r+s*36-9,164,18,48,7,night);box(r+s*36-7,166,14,40,6,s<0?'#384a68':'#2c3c58');box(r+s*36-8,205,16,14,5,night);box(r+s*36-6,207,12,10,4,'#81b0c9');}
    rect(r-8,150,17,10,night);rect(r-6,150,13,8,'#8495af');
    line(r+14,v-26,r+20,v-44,night,4);line(r+15,v-26,r+20,v-43,'#b9e2df',2);oval(r+21,v-46,5,5,night);oval(r+21,v-46,3,3,red);
    box(r-37,v-28,74,52,9,night);box(r-35,v-26,70,48,8,'#d98b32');box(r-35,v-26,68,42,7,'#f7ab48');rect(r-28,v-25,52,2,'#fff0af');
    box(r-22,v-16,44,26,4,night);rect(r-20,v-14,40,22,'#866152');for(let i=0;i<5;i++)rect(r-17,v-12+i*4,34,2,night);
    for(const s of [-1,1])oval(r+s*29,v+15,2,2,night);
    DayCast.dress(7);DayCast.back(246,248,1200,{amount:0,carry:false,lookUp:2});DayCast.dress(0);
    halo(262,150,60,'#ffb060',.3);
  }
  const scenes={ads:poster,social:post,funnel:leak,analytics:report,traffic:auction,finance:scales,strategy:launch};
  // The upper edge of the picture on a page 196 high. Every story has its own middle.
  const tops={ads:26,social:28,funnel:30,analytics:26,traffic:52,finance:25,strategy:8};
  return {draw:job=>scenes[job.id](job),top:job=>tops[job.id]};
})();
