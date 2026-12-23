'use strict';

// The player's own desk in each of the seven companies. A room is 480 × 270 with
// a margin of 80 on both sides. The desk and the hero stay between x 117 and 363,
// so a portrait phone can trim the sides. Art IDs are the same as in Offices.
const Workplaces=(()=>{
  const {halo}=CityPaint,{towers,shelf,frond,motes,candle,sky,clip}=Offices.kit;
  const night='#17142c',cream='#fff3cb',brass='#c98a55',margin=80,wide=480+2*margin;
  const seat=[240,113],size=.6,edgeY=170;
  const sheets=new Map();
  // The same rooms serve as a stage without the hero's own chair and the things behind it.
  let stage=false;
  function sheet(key,draw){
    if(!sheets.has(key)){
      const c=Object.assign(document.createElement('canvas'),{width:wide,height:270}),previous=ctx;
      ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.translate(margin,0);
      try{draw();}finally{ctx=previous;}
      sheets.set(key,c);
    }
    return sheets.get(key);
  }
  function wash(y,h,...colors){
    const g=ctx.createLinearGradient(0,y,0,y+h);
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));rect(-margin,y,wide,h,g);
  }
  // Boards run towards the middle of the back wall.
  function boards(y,top,bottom,seam,light){
    wash(y,270-y,top,bottom);
    rect(-margin,y,wide,2,night);rect(-margin,y+2,wide,1,light);
    for(let i=-14;i<=14;i++)line(240+i*34,y+3,240+i*62,270,seam);
    let step=7;for(let v=y+10;v<270;v+=step+=5)rect(-margin,v,wide,1,seam);
  }
  function rug(x,y,w,h,rim,fill){
    oval(x,y,w,h,night);oval(x,y,w-2,h-1,rim);oval(x,y,w-6,h-3,fill);
  }
  // A window with a view. The painter works in the coordinates of the room.
  function pane(x,y,w,h,frame,shine,view,cols=2,rows=2){
    box(x-6,y-6,w+12,h+12,3,night);rect(x-4,y-4,w+8,h+8,frame);rect(x-4,y-4,w+8,1,shine);rect(x-1,y-1,w+2,h+2,night);
    clip(x,y,w,h,view);
    for(let i=1;i<cols;i++){const a=x+round(w*i/cols);rect(a-2,y,5,h,night);rect(a-1,y,2,h,frame);}
    for(let j=1;j<rows;j++){const b=y+round(h*j/rows);rect(x,b-2,w,5,night);rect(x,b-1,w,2,frame);}
    rect(x-9,y+h+5,w+18,7,night);rect(x-8,y+h+6,w+16,3,shine);rect(x-8,y+h+9,w+16,2,frame);
  }
  function screen(x,y,w,h,frame,draw){
    box(x-3,y-3,w+6,h+6,3,night);rect(x-1,y-2,w+2,h+4,frame);rect(x,y,w,h,'#12233a');
    clip(x,y,w,h,draw);
  }
  function chair(color,shine,high=0){
    if(stage)return;
    const [x]=seat;
    box(x-34,96-high,68,84+high,14,night);box(x-32,98-high,64,80+high,12,color);
    box(x-28,101-high,56,20,8,shine);box(x-28,103-high,56,30,8,color);rect(x-24,101-high,48,1,'#ffffff38');
  }
  // The lid of his laptop. Every company puts its own emblem on it.
  function laptop(c,shine,emblem){
    const [x]=seat;
    oval(x,edgeY+7,42,4,'#120c2466');
    box(x-31,edgeY-31,62,36,4,night);box(x-29,edgeY-29,58,32,3,c);rect(x-26,edgeY-29,52,1,shine);
    poly('#ffffff14',x-29,edgeY-6,x-6,edgeY-29,x+8,edgeY-29,x-26,edgeY+3);
    box(x-36,edgeY+3,72,6,2,night);rect(x-34,edgeY+4,68,3,c);rect(x-34,edgeY+4,68,1,shine);
    at(x,edgeY-13,emblem);
  }
  function legs(y,x1,x2,c,shine){
    for(const x of [x1,x2]){oval(x+3,263,14,3,'#120c2470');box(x-4,y,11,263-y,2,night);rect(x-2,y,6,261-y,c);rect(x-2,y,2,261-y,shine);}
  }
  function papers(x,y,n=3){
    for(let i=0;i<n;i++){
      const a=x+(i*5%7)-3,b=y-i*3;
      poly(night,a-18,b,a-12,b-7,a+19,b-7,a+15,b+1);poly(i%2?'#e8bd95':cream,a-15,b-1,a-11,b-5,a+16,b-5,a+13,b-1);
    }
  }
  // Late in the evening finished folders stand where the papers used to lie.
  function pile(x){
    oval(x+22,176,24,3,'#120c2466');
    for(let i=0;i<7;i++){
      const a=x+(i*3)%5,y=170-i*5;
      box(a,y-1,38,7,1,night);rect(a+1,y,36,4,['#c9584a','#e8a24f','#2f7784','#c98ab0'][i%4]);rect(a+30,y+1,6,2,cream);
    }
  }
  function cup(x,y,c,shine){
    oval(x+2,y,9,2,'#120c2466');box(x+4,y-10,8,8,3,night);rect(x+6,y-8,3,4,shine);
    box(x-7,y-13,14,14,3,night);box(x-5,y-11,10,11,2,c);rect(x-5,y-11,2,9,shine);oval(x,y-12,5,1,'#5c2f33');
  }
  // The office plant in a pot of the company's own colour.
  function greenery(x,y,c,shine,dark){
    oval(x+2,y+4,30,4,'#120c2466');plant(x,y);
    at(x,y,()=>{
      box(-21,-23,42,27,5,night);box(-19,-21,38,23,4,dark);box(-17,-21,31,19,4,c);
      rect(-14,-15,4,11,shine);rect(-22,-23,44,7,night);rect(-22,-22,42,4,c);rect(-22,-22,42,1,shine);
    });
  }
  function cactus(x,y,c){
    box(x-7,y-10,14,10,2,night);rect(x-5,y-8,10,7,c);rect(x-7,y-11,14,3,night);rect(x-6,y-11,12,1,'#ffd9b0');
    box(x-6,y-30,12,20,5,night);box(x-4,y-28,8,17,4,'#3f8f70');rect(x-2,y-27,1,14,'#8fd49a');rect(x+1,y-25,1,12,'#8fd49a');
    box(x-12,y-24,8,9,3,night);box(x-10,y-22,5,5,2,'#3f8f70');box(x+4,y-20,8,8,3,night);box(x+5,y-18,5,4,2,'#3f8f70');
    oval(x,y-31,3,2,'#ff7f9f');rect(x-1,y-32,2,1,'#ffd0dc');
  }
  function framed(x,y,w,h,rim,fill,draw){
    rect(x+2,y+3,w,h,'#120c2455');box(x,y,w,h,1,night);rect(x+1,y+1,w-2,h-2,rim);rect(x+3,y+3,w-6,h-6,fill);clip(x+3,y+3,w-6,h-6,draw);
  }
  const bars=(x,y,step,list,c)=>list.forEach((v,i)=>{rect(x+i*step,y-v,step-2,v,c[i%c.length]);rect(x+i*step,y-v,step-2,1,'#ffffff88');});

  // ---------- Ping-Pong Media: a loft, and a table tennis table for a desk ----------
  function loft(){
    rect(-margin,0,wide,188,'#8a4650');
    const r=rng(41);
    for(let j=0;j<24;j++)for(let i=-1;i<32;i++){
      const x=-margin+i*21+(j%2)*10,y=j*8;
      rect(x,y,20,7,['#9a4f52','#93484f','#a5585a','#86404b'][Math.floor(r()*4)]);rect(x,y,20,1,'#c0716a55');
    }
    wash(0,188,'#2a153a66','#2a153a00');
    pane(24,30,126,92,'#6a3a4a','#d58a66',()=>{
      const g=ctx.createLinearGradient(0,30,0,122);['#5a3f78','#d0647a','#ffa56c','#ffd894'].forEach((c,i)=>g.addColorStop(i/3,c));rect(24,30,126,92,g);
      oval(104,92,15,15,'#fff1b0');halo(104,92,48,'#ffb060',.7);towers(37,['#8d4a68','#5e3657','#3a2443'],['#ffd08a','#ff9f77','#a96f86'],92);
    },3,2);
    // Campaign wall: layouts pinned with coloured tape.
    box(309,28,136,88,2,night);rect(311,30,132,84,'#b57a55');rect(311,30,132,1,'#e6ad7b');
    for(let i=0;i<120;i++)rect(312+r()*128,32+r()*80,1,1,i%2?'#8f5b45':'#d79c6d');
    const cards=[[318,37,36,26,'#2f7784'],[360,35,30,38,'#e4524b'],[396,38,40,24,'#ffcb63'],[320,70,32,36,'#ffcb63'],[358,79,42,28,'#2f7784'],[406,68,30,38,'#c8587c']];
    for(const [x,y,w,h,c] of cards){
      rect(x+2,y+2,w,h,'#5c2f3a66');rect(x,y,w,h,cream);rect(x+2,y+2,w-4,h-12,c);oval(x+w/2,y+h/2-4,5,5,'#ffffffaa');
      rect(x+3,y+h-8,w-8,2,'#8d6573');rect(x+3,y+h-4,w-14,1,'#c49886');rect(x+w/2-4,y-2,8,4,'#ffffff77');
    }
    // Neon paddle above the desk.
    halo(240,42,52,'#ff5a4a',.5);
    line(248,50,258,60,night,7);line(249,51,257,59,'#ffcf85',3);
    oval(238,39,17,17,night);oval(238,39,15,15,'#ff6b52');oval(238,39,11,11,'#8e2f42');oval(236,37,7,6,'#b8404a');oval(264,33,5,5,night);oval(264,33,4,4,cream);
    path(night,1,-80,6,-20,17,40,11,110,19,180,10,250,17,320,9,400,18,470,10,560,17);
    shelf(462,92,86,['#6b414f','#385060','#c98a55','#8c4d43']);shelf(462,92,140,['#775360','#385060','#8c4d43','#d6a269']);
    boards(188,'#7a4343','#40243a','#4e2a3a','#c07a5c');rug(240,252,150,15,'#d9825c','#8d3c4a');
    greenery(68,226,'#2f8a86','#7fd6bf','#1c5560');greenery(414,226,'#d9623f','#ffb07a','#8f3a3a');
    chair('#26505f','#3f8390');
  }
  function pingpong(late){
    legs(180,146,328,'#8895ab','#d4dced');
    line(152,246,326,192,night,4);line(153,246,326,193,'#66738c',2);line(326,246,152,192,night,4);line(326,246,153,193,'#66738c',2);
    poly(night,132,168,348,168,360,186,120,186);poly('#1f7a74',134,170,346,170,356,184,124,184);
    path(cream,1,136,171,344,171,353,183,127,183,136,171);line(240,171,240,183,cream);
    rect(120,185,240,7,night);rect(122,186,236,4,'#155257');rect(122,186,236,1,'#66c9b4');
    // The net is folded down to one end.
    rect(334,150,3,24,night);rect(302,154,32,18,'#fff3cb30');for(let i=302;i<334;i+=4)rect(i,154,1,18,'#fff3cbaa');for(let i=154;i<172;i+=4)rect(302,i,32,1,'#fff3cbaa');rect(302,152,33,3,cream);
    if(late)pile(138);else papers(158,180,4);
    cup(290,180,'#e4524b','#ff9b7c');
    laptop('#4a3357','#8a6a93',()=>{line(3,3,8,8,night,4);line(4,4,8,8,'#ffcf85',2);oval(-1,-1,7,7,night);oval(-1,-1,5,5,'#ff6b52');});
  }
  function pingpongLive(t){
    for(let i=0;i<20;i++){
      const x=-70+i*33,y=[12,17,13,16,11,15,18][i%7]+4;
      const c=[gold,'#ff9b7c','#8fe0d0'][i%3];rect(x-1,y-1,3,2,night);oval(x,y+2,2,2,c);halo(x,y+2,10,c,.45+.25*Math.sin(t/500+i*2));
    }
  }
  function pingpongFront(t){
    // A ball bounces on a paddle that lies on the table.
    const q=(t%900)/900,y=176-round(26*4*q*(1-q));
    oval(196,180,10,3,night);oval(196,179,9,2,'#e4524b');rect(204,179,9,3,'#ffcf85');oval(196,y,3,3,night);oval(196,y,2,2,cream);
  }

  // ---------- Murlyk: an aquarium wall, cat shelves and a scratching-post desk ----------
  function catcafe(){
    wash(0,188,'#5b2e58','#93466c','#b85d76');
    for(let x=-76;x<560;x+=26)for(let y=8+(x/26&1)*12;y<180;y+=24){oval(x,y,2,2,'#ffffff12');for(const d of [-3,0,3])rect(x+d,y-4,1,1,'#ffffff16');}
    pane(20,34,146,84,'#3a5670','#79c4c1',()=>{
      const g=ctx.createLinearGradient(0,34,0,118);['#3fb0b5','#236f8a','#1c3f63'].forEach((c,i)=>g.addColorStop(i/2,c));rect(20,34,146,84,g);
      for(let i=0;i<7;i++)poly('#d8fff21c',34+i*22,34,44+i*22,34,22+i*22,118,8+i*22,118);
      const r=rng(9);
      for(let x=20;x<170;x+=9){const h=10+r()*30;path(r()>.5?'#2f8f7c':'#3f6f9a',3,x,118,x+4,118-h*.5,x-1,118-h);}
      rect(20,112,146,6,'#e0b27c');for(let i=0;i<60;i++)rect(20+r()*146,112+r()*6,2,1,'#a87358');
    },1,1);
    if(!stage){
    // Shelves for the staff who prefer to work higher up.
    for(const [x,y,w] of [[306,62,60],[376,92,66],[322,122,54]]){rect(x+2,y+7,w,4,'#120c2444');box(x,y,w,8,2,night);rect(x+2,y+1,w-4,4,'#e8a06c');rect(x+2,y+1,w-4,1,'#ffd0a0');rect(x+6,y+8,3,6,night);rect(x+w-9,y+8,3,6,night);}
    at(334,62,()=>{oval(0,-7,10,8,night);oval(0,-7,8,6,'#3a3550');poly(night,-10,-20,-5,-17,3,-17,8,-20,8,-10,3,-6,-6,-6,-10,-10);poly('#4b4566',-8,-17,-4,-15,2,-15,6,-17,6,-10,2,-8,-5,-8,-8,-11);rect(-5,-13,2,2,gold);rect(1,-13,2,2,gold);path(night,4,9,-3,14,2,13,12);path('#4b4566',2,9,-3,14,2,13,11);});
    cactus(412,92,'#e76d8d');at(346,122,()=>{oval(0,-6,9,7,night);oval(0,-6,7,5,'#d0647a');path('#ff9fae',1,-6,-6,0,-10,6,-5);path('#8f3056',1,-5,-2,1,-6,6,-2);});
    }
    // A neon like above the desk.
    if(!stage)halo(240,38,54,'#ff5a8f',.55);
    if(!stage)at(0,-8,()=>{
    box(212,30,56,34,8,night);box(214,32,52,30,7,'#ff6d95');poly(night,232,62,248,62,240,71);poly('#ff6d95',234,60,246,60,240,68);
    for(const s of [-1,1])oval(224+s*4,43,4,4,cream);poly(cream,216,45,232,45,224,54);label('99',237,41,cream,1.5,'left',.5);});
    // Tall scratching post.
    rect(452,30,26,164,night);for(let y=32;y<190;y+=5){rect(454,y,22,4,'#d79b6e');line(454,y+3,475,y,'#a86a50');}
    for(const y of [28,104]){box(432,y,68,12,4,night);box(434,y+2,64,7,3,'#c64e74');rect(438,y+2,56,2,'#ff94a8');}
    shelf(-78,76,100,['#c95a84','#4d6a9a','#e0a867','#6c4a86']);frond(-60,4,10,7);frond(-44,4,7,8);
    boards(188,'#8a5364','#4a2a48','#5c344f','#e09a8a');rug(240,252,150,15,'#ffb0bd','#a4486e');
    chair('#8f3b63','#d4688a');
  }
  function catDesk(late){
    for(const x of [142,322]){
      oval(x+8,263,18,3,'#120c2470');rect(x-3,184,23,79,night);for(let y=186;y<260;y+=5){rect(x-1,y,19,4,'#dca173');line(x-1,y+3,x+17,y,'#a96b50');}
      box(x-8,256,33,8,3,night);rect(x-6,257,29,4,'#c64e74');
    }
    box(122,170,236,20,8,night);box(124,171,232,16,7,'#ffd2b4');box(124,180,232,8,4,'#d98673');rect(130,171,220,2,'#fff3dc');
    // A hammock under the desk top.
    for(const s of [-1,1])for(const d of [0,7])line(240+s*(52-d),189,240+s*(43-d*.4),203,'#e6b98e');
    poly(night,196,200,284,200,276,214,204,214);poly('#6d3a78',199,202,281,202,274,213,206,213);
    // Ring light with a phone.
    rect(318,140,3,34,night);oval(319,122,19,19,night);oval(319,122,17,17,'#fff6df');oval(319,122,12,12,night);
    clip(300,103,38,38,()=>{oval(319,122,11,11,'#6d3a62');});box(313,111,12,22,2,night);rect(315,113,8,17,'#8ff0e4');rect(317,118,4,4,'#ff6d95');box(311,170,17,5,2,night);
    halo(319,122,38,'#fff0c0',.5);cup(286,181,cream,'#fffdf0');
    if(late)pile(128);else papers(150,182,2);
    laptop('#d35b80','#ffb0c0',()=>{oval(0,2,5,4,cream);for(const [x,y] of [[-7,-2],[-3,-6],[3,-6],[7,-2]])oval(x,y,2,2,cream);});
  }
  function catLive(t){
    clip(20,34,146,78,()=>{
      for(const [y,s,c,o] of [[56,1,'#ff9c4e',0],[76,-1,'#ffd36a',900],[92,1,'#ef6f8d',2300],[48,-1,'#8fb4ff',3900]]){
        const u=(t*.018+o)%220,x=s>0?u-10:190-u+10,v=y+3*Math.sin(t/500+o);
        at(x,v,()=>{poly(night,-7,0,-14,-5,-14,5);poly(c,-7,0,-12,-3,-12,3);oval(0,0,8,5,night);oval(0,0,6,3,c);rect(1,-3,2,6,cream);rect(4,-1,1,1,night);},s<0);
      }
      for(let i=0;i<14;i++){const v=112-(t*.02+i*31)%78;rect(30+i*47%130+2*Math.sin(t/300+i),v,2,2,'#e0fff877');}
    });
    const k=t%5200;if(k<1200){const u=k/1200;ctx.save();ctx.globalAlpha=1-u;for(const [x,o] of [[196,0],[276,4]])label('+1',x,34-round(18*u)+o,'#ffd0dc',1,'left',.5);ctx.restore();}
  }
  function catFront(t){at(238,206,()=>TeaRoom.kitten(0,0,t));poly(night,194,200,202,206,220,212,240,213,260,212,278,206,286,200,280,217,262,227,240,229,218,227,200,217);poly('#b56bb0',197,204,204,209,221,214,240,215,259,214,276,209,283,204,278,215,261,225,240,227,219,225,202,215);path('#e3a5da',1,199,206,205,210,221,215,240,216,259,215,275,210,281,206);for(let i=0;i<5;i++)oval(214+i*13,221-Math.abs(i-2),1,1,'#e3a5da');at(178,170,()=>{const s=round(2*Math.sin(t/420));oval(0,4,11,9,night);oval(0,4,9,7,'#cf4761');path('#ff9f8e',1,-7,2,0,-2,7,4);path('#8f3056',1,-6,7,1,3,7,8);path('#cf4761',2,8,9,20,11,30+s,9);});}

  // ---------- Madame Voronka: velvet, stars and a table with a crystal ball ----------
  function parlour(){
    wash(0,188,'#2a1a48','#50296a','#7a3d78');
    for(let i=0;i<70;i++){const x=-70+(i*83)%620,y=8+(i*47)%166;if(i%4)rect(x,y,1,1,'#ffd69a99');else spark(x,y,'#ffd69a88',2);}
    // Round window with the moon.
    oval(96,74,50,50,night);oval(96,74,47,47,brass);oval(96,74,43,43,night);
    ctx.save();ctx.beginPath();ctx.arc(96,74,41,0,7);ctx.clip();
    const g=ctx.createLinearGradient(0,33,0,115);['#18183f','#4a2f74','#b85d8a'].forEach((c,i)=>g.addColorStop(i/2,c));rect(50,30,94,90,g);
    halo(108,62,36,'#ffd9a0',.7);oval(108,62,15,15,'#ffe9b8');oval(114,58,13,13,'#4a2f74');
    towers(52,['#5a2f62','#32204a'],['#ffcf85','#d97a92'],96);ctx.restore();
    rect(94,32,4,84,night);rect(54,72,84,4,night);
    if(!stage){
    // The funnel as a tapestry: many come in, one buys.
    rect(308,20,112,5,night);rect(310,21,108,2,brass);for(const x of [306,418]){oval(x+2,22,4,4,night);oval(x+2,22,2,2,gold);}
    poly(night,314,25,414,25,414,122,364,136,314,122);poly('#3a2058',317,25,411,25,411,120,364,132,317,120);
    [['#ff9a6c',42,20],['#ff6f91',30,44],['#b57bff',18,68]].forEach(([c,w,y])=>{poly(night,364-w-2,y+13,364+w+2,y+13,364+w-9,y+34,364-w+9,y+34);poly(c,364-w,y+15,364+w,y+15,364+w-10,y+32,364-w+10,y+32);rect(364-w+2,y+15,2*w-4,2,'#ffffff66');});
    spark(364,113,gold,5);for(let x=318;x<412;x+=6)line(x,122+(x<364?(x-314)/50*12:(414-x)/50*12),x,130+(x<364?(x-314)/50*12:(414-x)/50*12),'#ffcf85');
    }
    // Drapes on both sides.
    both2(s=>{for(let i=0;i<6;i++){const x=240+s*(222+i*17);poly(night,x-12,0,x+12,0,x+12+s*3,200,x-12+s*3,200);poly(i%2?'#7a2352':'#9b2f60',x-10,0,x+9,0,x+9+s*3,198,x-9+s*3,198);rect(x-6,0,2,196,'#d0587e55');}rect(240+s*222-12,118,40,0,brass);});
    for(const [x,y] of [[196,34],[212,52],[268,50],[284,32]]){line(x,0,x,y,'#c9879a');poly(night,x,y-7,x+5,y+1,x,y+9,x-5,y+1);poly(gold,x,y-5,x+3,y+1,x,y+7,x-3,y+1);}
    boards(188,'#5a2f5e','#281a3e','#3c2348','#c9759a');rug(240,252,150,15,'#ffcf85','#6a2a6a');
    greenery(402,226,'#8b4a9c','#d38ae0','#55296a');
    chair('#6a2560','#b04a8c',10);
  }
  function both2(fn){fn(-1);fn(1);}
  function parlourDesk(late){
    oval(240,262,116,5,'#120c2488');
    poly(night,124,176,356,176,366,262,114,262);poly('#7a2a66',127,178,353,178,362,258,118,258);
    for(let i=0;i<9;i++){const x=132+i*27;poly(i%2?'#8f3576':'#672156',x,184,x+18,184,x+21+(i-4)*1.5,258,x-3+(i-4)*1.5,258);line(x+9,186,x+9+(i-4)*1.5,257,'#c45a94');}
    for(let i=0;i<30;i++){const x=117+i*8.4;rect(x,256,3,6,i%2?gold:'#e89a5c');}
    oval(240,176,120,9,night);oval(240,175,118,7,'#4a1f56');oval(240,175,112,5,'#9b3f80');
    for(let i=0;i<16;i++)rect(136+i*13.4,181+(i%2),4,2,gold);
    // Crystal ball and cards.
    box(294,164,32,11,3,night);rect(297,166,26,6,brass);rect(297,166,26,1,gold);
    oval(310,149,19,19,night);oval(310,149,17,17,'#6f4bb0');oval(306,144,10,10,'#a98bff');rect(301,139,4,3,paper);
    if(late)pile(156);
    else for(let i=0;i<3;i++){const x=156+i*17;poly(night,x-9,181,x-4,169,x+12,169,x+8,181);poly(cream,x-6,179,x-2,171,x+9,171,x+6,179);spark(x+2,175,'#b4437c',2);}
    laptop('#3e2262','#a87bd4',()=>{poly(gold,-9,-7,9,-7,2,1,2,7,-2,9,-2,1);poly('#fff0b0',-9,-7,9,-7,7,-5,-7,-5);});
  }
  function parlourLive(t){for(let i=0;i<9;i++){const x=184+i*41%120,y=14+i*29%60;if((t/700+i)%5<1)spark(x,y,cream,1+round(2*Math.sin(Math.PI*((t/700+i)%1))));}}
  function parlourFront(t){
    const p=.6+.25*Math.sin(t/520);halo(310,148,42,'#a77bff',p);
    for(let i=0;i<5;i++){const a=t/800+i*1.26;rect(310+11*Math.cos(a),149+6*Math.sin(a*1.4),2,2,i%2?'#ffd9f2':gold);}
    candle(142,176,t);candle(342,178,t+500);
  }

  // ---------- Data Holding: glass, a wall of charts and a server rack ----------
  function dataroom(){
    wash(0,188,'#1c2348','#2c3763','#3c4a7c');
    pane(-74,20,190,110,'#3a4a78','#8fb4e8',()=>{
      const g=ctx.createLinearGradient(0,20,0,130);['#141a40','#3a3a78','#a8618f'].forEach((c,i)=>g.addColorStop(i/2,c));rect(-74,20,190,110,g);
      const r=rng(6);for(let i=0;i<50;i++)rect(-74+r()*190,20+r()*50,1,1,'#ffffffaa');oval(70,46,10,10,'#ffe6c4');halo(70,46,34,'#ffb7c4',.5);
      towers(145,['#5a4a80','#343a68','#20264c'],['#8fd0ff','#ffd08a','#c98ac0'],90);
    },4,1);
    // One large dashboard.
    if(!stage)screen(300,24,150,92,'#596ea8',()=>{
      for(let y=36;y<116;y+=12)rect(300,y,150,1,'#24406066');
      label('CTR',306,29,'#8fd0ff');label('ROI',356,29,gold);
      bars(306,78,9,[9,14,12,19,24],['#3fc0c8','#58e0c0']);path(gold,2,356,74,368,66,378,70,392,54,404,58,420,42,442,36);for(const [x,y] of [[368,66],[392,54],[420,42],[442,36]])oval(x,y,2,2,cream);
      for(let i=0;i<5;i++){rect(306,86+i*6,[38,30,24,17,9][i],4,['#8b7bff','#a78bff','#d08ad8','#ff8ea8','#ffb07a'][i]);}
      oval(378,99,13,13,'#27466a');for(let a=-1.57;a<2.3;a+=.04)line(378+7*Math.cos(a),99+7*Math.sin(a),378+13*Math.cos(a),99+13*Math.sin(a),'#58e0c0');oval(378,99,6,6,'#12233a');label('64%',400,96,mint,1.5,'left',.5);
    });
    // A clock that only shows round numbers, and rules of the house.
    if(!stage){
    oval(240,44,19,19,night);oval(240,44,17,17,'#c9d8f4');oval(240,44,15,15,'#22305c');for(let i=0;i<12;i++)rect(239+12*Math.sin(i*.5236),43-12*Math.cos(i*.5236),2,2,cream);line(240,44,240,35,cream,2);line(240,44,247,48,'#ff8ea8',2);
    halo(240,44,34,'#7fb8ff',.35);
    }
    rect(-margin,150,wide,4,'#566ba4');rect(-margin,150,wide,1,'#9cc0f4');
    // Servers.
    box(466,16,78,176,3,night);rect(469,19,72,170,'#2a3358');
    for(let i=0;i<12;i++){rect(473,24+i*14,64,11,night);rect(474,25+i*14,62,8,'#3a4676');for(let j=0;j<5;j++)rect(478+j*6,27+i*14,3,4,'#1c2348');}
    boards(188,'#3a4674','#1c2246','#27305a','#7f98d4');rug(240,252,150,15,'#7fb8ff','#2c3a6c');
    greenery(70,226,'#dfe8fa','#ffffff','#93a4cc');
    chair('#d5def2','#f8fbff');
  }
  function dataDesk(late){
    legs(182,140,334,'#a8b6da','#eef4ff');
    box(120,170,240,14,3,night);rect(122,172,236,9,'#dfe8fa');rect(122,172,236,2,'#ffffff');rect(122,179,236,2,'#93a4cc');
    rect(262,184,78,44,night);rect(264,186,74,40,'#c3d0ec');for(const y of [187,207]){rect(266,y,70,17,'#e6edfb');rect(292,y+6,18,3,'#7f90ba');}
    // Second monitor, turned towards us.
    rect(319,160,6,12,night);box(309,168,26,5,2,night);
    screen(294,128,56,32,'#8fa2d0',()=>{path('#58e0c0',1,296,154,304,146,312,150,320,138,330,142,340,132,348,134);bars(297,160,7,[4,7,5,9,6,11,8],['#8b7bff66']);});
    cup(192,181,'#4a6ad0','#8fb4ff');if(late)pile(137);else papers(152,181,5);
    laptop('#33406e','#8fa2d0',()=>bars(-9,7,5,[5,9,7,14],['#58e0c0','#8fd0ff']));
  }
  function dataLive(t){
    for(let i=0;i<12;i++)for(let j=0;j<3;j++)if(Math.sin(t/(170+i*37)+j*2+i)>0)rect(516+j*6,28+i*14,3,2,j?'#58e0c0':'#ffb07a');
    const x=300+(t*.03)%150;if(!stage)rect(x,24,1,92,'#ffffff30');
    const u=(t*.05)%260-60;clip(-74,20,190,110,()=>{for(let i=0;i<4;i++){rect(-60+u+i*17,112,15,5,night);for(let j=0;j<3;j++)rect(-58+u+i*17+j*4,113,3,2,'#ffe39a');}});
  }

  // ---------- Bull Traffic: tickers, candles and a green marble desk ----------
  function floorTrading(){
    wash(0,188,'#142b35','#1d4048','#2f5a58');
    for(let x=-78;x<560;x+=40){rect(x,24,1,164,'#0f2029');rect(x+1,24,1,164,'#3c6b68');}
    rect(-margin,0,wide,24,night);rect(-margin,2,wide,19,'#0c1a20');rect(-margin,22,wide,1,'#d9a24e');
    const chart=(x,y,w,h,seed)=>screen(x,y,w,h,'#456f70',()=>{
      const r=rng(seed);let v=y+h*.6;
      for(let i=y+8;i<y+h;i+=10)rect(x,i,w,1,'#28505866');
      for(let a=x+4;a<x+w-3;a+=7){const n=Math.max(y+6,Math.min(y+h-12,v+(r()-.56)*18)),up=n<v,c=up?'#4fe09a':'#ff6d5e';rect(a+2,Math.min(n,v)-4,1,Math.abs(n-v)+9,c);rect(a,Math.min(n,v),5,Math.abs(n-v)+2,c);v=n;}
    });
    chart(-72,38,86,56,5);chart(22,38,92,56,17);chart(-72,106,86,46,29);chart(22,106,92,46,31);
    chart(318,38,96,56,71);chart(422,38,120,56,83);
    // World clocks.
    ['NYC','LDN','DXB'].forEach((n,i)=>{const x=378+i*31;oval(x,120,12,12,night);oval(x,120,10,10,'#d9a24e');oval(x,120,8,8,cream);line(x,120,x+[4,-4,0][i],120+[-3,-2,5][i],night,1);line(x,120,x+[0,3,-5][i],120+[-6,-5,-2][i],night,1);label(n,x,136,'#ffd98c',1,'center');});
    if(!stage){
    // The golden bull over the desk.
    halo(240,46,48,'#ffb84a',.4);
    at(240,48,()=>{both(()=>{path(night,6,-9,-12,-20,-14,-24,-25);path('#fff0c0',3,-10,-12,-19,-14,-23,-23);oval(-16,-5,7,4,night);oval(-16,-5,5,2,'#d98b32');});box(-13,-16,27,33,8,night);box(-11,-14,23,29,7,'#f0a93f');box(-9,-14,12,20,5,'#ffd06a');box(-10,5,21,12,5,'#ffe0a0');rect(-7,9,3,3,night);rect(5,9,3,3,night);rect(-8,-4,4,3,night);rect(5,-4,4,3,night);oval(0,17,4,4,gold);oval(0,16,2,2,'#f0a93f');});
    }
    shelf(462,92,150,['#2f6f68','#d9a24e','#8a4a48','#416a86']);
    boards(188,'#2c4a4a','#14262e','#1c343a','#7fae98');rug(240,252,150,15,'#d9a24e','#1f5a50');
    greenery(416,234,'#d9a24e','#ffdc8a','#8a5a2c');
    chair('#7a3d2c','#b8653f');
  }
  function tradingDesk(late){
    box(130,182,220,80,3,night);rect(133,184,214,75,'#5b3324');for(let i=0;i<4;i++){box(138+i*53,190,46,62,2,night);rect(140+i*53,192,42,58,'#7a4630');rect(140+i*53,192,42,2,'#b8724a');rect(144+i*53,198,34,46,'#683a29');}
    box(118,170,244,16,3,night);rect(120,172,240,11,'#1f7a5c');for(let i=0;i<14;i++)path('#6fd0a066',1,124+i*17,173,132+i*17,177,128+i*17,182);rect(120,172,240,1,'#a8f0c8');rect(120,183,240,2,'#ffcf62');
    rect(299,158,4,14,night);box(290,168,22,5,2,night);
    screen(284,128,33,30,'#5e8a86',()=>{path('#4fe09a',2,286,152,293,146,299,149,306,138,314,133);});
    rect(339,158,4,14,night);box(330,168,22,5,2,night);screen(324,128,33,30,'#5e8a86',()=>{path('#ff9a62',2,326,135,333,141,340,138,347,148,355,145);});
    // Hotline telephone and tape.
    if(late)pile(138);
    else{
      box(142,163,34,12,3,night);poly('#d9423a',146,172,150,163,168,163,172,172);box(140,155,38,9,4,night);box(142,156,34,5,3,'#ff6a54');oval(159,168,4,3,cream);
      papers(192,181,2);
    }
    laptop('#22444a','#6fae9c',()=>{path('#ffcf62',2,-10,6,-4,0,1,3,9,-6);poly('#ffcf62',4,-7,11,-8,10,-1);});
  }
  function tradingLive(t){
    clip(-margin,2,wide,19,()=>{
      const text=['CPC 12,4','+2,1%','CPM 340','-0,8%','ROMI 128%','+5,0%','CTR 3,2%','+0,4%'];let x=-margin-(t*.035)%560;
      for(let k=0;k<3;k++)for(const [i,s] of text.entries()){label(s,x,8,i%2?(s[0]==='-'?'#ff7d6c':'#5cf0a8'):'#ffd98c',1,'left',.5);x+=70;}
    });
    if(t%1600<800)for(const [x,y] of [[108,42],[408,42],[536,42],[8,42]])oval(x,y,1,1,'#ff6d5e');
  }

  // A boss's portrait, reduced once with the same care as the hero's face.
  function miniature(id,k){
    const big=Object.assign(document.createElement('canvas'),{width:130,height:150}),previous=ctx;
    ctx=big.getContext('2d');at(65,82,()=>bossHead(id,1,false,false,false,false,756));ctx=previous;
    return DayCast.reduce(big,round(130*k),round(150*k));
  }

  // ---------- Count Profit's bank: arches, a vault and candlelight ----------
  function bank(){
    wash(0,188,'#251a34','#3b2643','#5a3450');
    const r=rng(77);
    for(let j=0;j<13;j++)for(let i=-1;i<15;i++){const x=-margin+i*46+(j%2)*23,y=j*15;rect(x,y,45,14,['#ffffff08','#ffffff0e','#00000018'][Math.floor(r()*3)]);rect(x,y+14,46,1,'#160f2488');rect(x+45,y,1,14,'#160f2488');}
    for(const x of [36,104]){
      const arch=(d,c)=>{oval(x,54,24+d,30+d,c);rect(x-24-d,54,49+2*d,72+d,c);};arch(6,night);arch(4,'#8a5a68');arch(1,night);
      ctx.save();ctx.beginPath();ctx.ellipse(x+.5,54.5,24,30,0,Math.PI,0);ctx.rect(x-24,54,49,72);ctx.clip();
      const g=ctx.createLinearGradient(0,24,0,126);['#141436','#3a2f66','#8a5a8c'].forEach((c,i)=>g.addColorStop(i/2,c));rect(x-26,20,54,108,g);
      if(x<60){halo(42,58,34,'#d8c8ff',.6);oval(42,58,11,11,'#efe6d4');}
      poly('#1d1534',x-26,126,x-20,98,x-14,96,x-8,80,x-2,96,x+6,100,x+12,88,x+17,102,x+28,106,x+28,128);rect(x-9,100,2,4,gold);rect(x+11,104,2,4,gold);
      ctx.restore();rect(x-1,24,3,102,night);rect(x-24,72,49,3,night);rect(x-24,98,49,3,night);rect(x-30,130,61,6,night);rect(x-28,131,57,2,'#b98a82');
    }
    // The vault behind his back is his responsibility now.
    const [vx,vy]=[372,82];oval(vx,vy,56,56,night);oval(vx,vy,54,54,'#6a5470');oval(vx,vy,50,50,night);oval(vx,vy,48,48,'#8d7284');oval(vx,vy,39,39,'#5d4a66');oval(vx,vy,36,36,'#a98a90');oval(vx,vy,33,33,'#766074');
    for(let i=0;i<16;i++){const a=i*.3927;oval(round(vx+44*Math.cos(a)),round(vy+44*Math.sin(a)),2,2,'#ffcf85');}
    rect(424,58,14,14,night);rect(425,60,10,10,brass);rect(424,94,14,14,night);rect(425,96,10,10,brass);
    shelf(462,92,70,['#6a2f40','#3a4a5a','#8a6a40','#4a2f50']);shelf(462,92,130,['#3a4a5a','#8a6a40','#6a2f40','#5a3a5a']);shelf(462,92,186,['#8a6a40','#6a2f40','#3a4a5a','#4a2f50']);
    // Portrait of the Count.
    if(!stage)framed(214,10,52,58,'#d9a24e','#4a2238',()=>ctx.drawImage(miniature(6,.4),214,8));
    boards(188,'#4a2c3e','#20142c','#321e34','#a06a6a');
    poly(night,150,190,330,190,408,270,72,270);poly('#7a1f3a',156,190,324,190,398,270,82,270);path('#ffcf85',2,162,190,94,270);path('#ffcf85',2,318,190,386,270);
    chair('#5a1f34','#93324c',18);if(!stage){oval(240,79,5,5,night);oval(240,79,3,3,gold);}
  }
  function bankDesk(late){
    box(126,184,228,78,3,night);rect(129,186,222,73,'#4a2430');
    for(const x of [134,300]){box(x,190,46,64,2,night);rect(x+2,192,42,60,'#6a3640');poly('#4a2430',x+23,198,x+38,222,x+23,246,x+8,222);poly('#8a4a4a',x+23,203,x+34,222,x+23,241,x+12,222);oval(x+23,222,3,3,gold);}
    rect(186,192,108,60,'#3a1c2a');rect(186,192,108,2,night);for(let i=0;i<5;i++)rect(196+i*20,196,8,56,'#4f2834');
    box(116,170,248,17,3,night);rect(118,172,244,12,'#7f3f42');rect(118,172,244,2,'#d08a6c');rect(118,182,244,2,gold);
    for(const [x,n] of [[300,6],[313,9],[326,4],[338,2]])for(let i=0;i<n;i++){oval(x,176-i*3,6,2,night);oval(x,175-i*3,5,1,i%2?'#ffb84a':gold);}
    // Ledger and quill.
    if(late)pile(148);
    else{
      poly(night,140,181,146,167,184,167,190,181);poly(cream,144,179,149,169,164,170,166,180);poly('#ffe2b4',167,180,166,170,182,169,186,179);for(let i=0;i<3;i++){rect(150,172+i*2,10,1,'#b07a78');rect(170,172+i*2,10,1,'#b07a78');}
      path(night,3,183,174,194,154);path(cream,2,184,172,194,155);poly('#f4e4f0',188,164,192,147,199,143,197,158);
    }
    laptop('#3a2234','#9a6a78',()=>{oval(0,0,9,9,night);oval(0,0,8,8,gold);oval(0,0,6,6,'#d98b32');label('₽',.5,-4,cream,1,'center',.5);});
  }
  function bankLive(t){
    const a=t/2600,[x,y]=[372,82];
    for(let i=0;i<6;i++){const b=a+i*1.047;line(x,y,x+22*Math.cos(b),y+22*Math.sin(b),night,5);line(x+1,y,x+21*Math.cos(b)+1,y+21*Math.sin(b),'#ffcf85',2);oval(round(x+23*Math.cos(b)),round(y+23*Math.sin(b)),3,3,brass);}
    oval(x,y,8,8,night);oval(x,y,6,6,brass);rect(x-2,y-3,3,3,cream);
    for(let i=0;i<3;i++){const u=(t*.02+i*77)%170,f=Math.sin(t/70+i)>0?2:-2;clip(12,26,48,98,()=>path('#0f0b1e',2,-20+u,52+i*13-f,-16+u,54+i*13,-12+u,52+i*13-f));}
  }
  function bankFront(t){candle(128,176,t);candle(352,177,t+300);if(t%2600<420)spark(313,148,paper,1+round(3*Math.sin(t%2600/420*Math.PI)));}

  // ---------- NEXUS: a deck in orbit ----------
  function orbitDeck(){
    wash(0,188,'#141a3c','#212b58','#2f3f74');
    pane(-74,16,474+150,118,'#40558c','#8ff0ff',()=>{
      const g=ctx.createLinearGradient(0,16,0,134);['#080a22','#14173c','#2a2258'].forEach((c,i)=>g.addColorStop(i/2,c));rect(-80,16,wide,118,g);
      const r=rng(88);for(let i=0;i<190;i++){const x=-76+r()*630,y=18+r()*114;if(i%23)rect(x,y,1,1,i%3?'#ffffffaa':'#8fd8ff');else spark(x,y,cream,2);}
      halo(92,150,120,'#4fd0ff',.55);oval(92,166,84,84,'#8ff0ff');oval(92,168,83,83,'#2f7fc0');oval(84,166,74,74,'#3f9fd0');
      ctx.save();ctx.beginPath();ctx.arc(92,168,82,0,7);ctx.clip();for(const [x,y,w,h] of [[60,100,24,7],[104,110,30,9],[40,122,28,8],[124,98,12,5],[86,92,12,4]]){oval(x,y,w,h,'#4fb890');oval(x-3,y-2,w-6,h-2,'#8fdc9c');}for(let i=0;i<9;i++)rect(16+i*17,92+i*13%38,22,2,'#ffffff99');ctx.restore();
      oval(388,52,15,15,'#ffb07a');oval(385,49,12,12,'#ffd0a0');path('#ffe9c8',2,364,60,388,56,412,43);
    },6,1);
    for(let x=-80;x<560;x+=64){box(x+2,146,60,36,3,night);rect(x+4,148,56,32,'#2f3f70');rect(x+4,148,56,1,'#7f9ae0');rect(x+10,170,20,2,'#4fd0ff');rect(x+44,154,8,4,'#1c264c');}
    boards(188,'#2c3a6a','#12162f','#1c2650','#8ff0ff');rug(240,252,150,15,'#4fd0ff','#1f2c5c');
    // Navigator columns on both sides.
    for(const x of [92,388]){box(x-14,164,28,48,4,night);box(x-12,166,24,44,3,'#4a5e9c');rect(x-12,166,24,2,'#b8c8ff');rect(x-8,176,16,2,'#4fd0ff');rect(x-8,182,10,2,'#ff7fb0');oval(x,164,16,4,night);oval(x,163,14,3,'#8ff0ff');}
    chair('#e4ecff','#ffffff',8);if(!stage)rect(218,100,44,2,'#4fd0ff');
  }
  function orbitDesk(late){
    // The desk floats on two blue engines.
    for(const x of [158,322]){poly('#4fd0ff30',x-14,192,x+14,192,x+22,262,x-22,262);poly('#4fd0ff50',x-9,192,x+9,192,x+12,258,x-12,258);oval(x,262,22,4,'#4fd0ff66');}
    poly(night,118,170,362,170,350,196,130,196);poly('#dfe8ff',121,172,359,172,354,182,126,182);rect(124,172,232,1,'#ffffff');poly('#8a9cd4',126,182,354,182,349,193,131,193);
    rect(134,186,212,2,'#4fd0ff');for(const x of [158,322]){box(x-12,191,24,6,2,night);rect(x-10,192,20,3,'#8ff0ff');}
    halo(240,186,130,'#4fd0ff',.25,.2);cup(late?190:176,181,'#ff7fb0','#ffc0d8');
    if(late)pile(132);
    else{box(136,166,24,10,3,night);for(let i=0;i<4;i++)rect(139+i*5,169,3,4,['#4fd0ff','#ff7fb0','#ffce58','#7af2a4'][i]);}
    laptop('#31427a','#8ff0ff',()=>{poly('#8ff0ff',-8,7,-8,-7,-4,-7,4,2,4,-7,8,-7,8,7,4,7,-4,-2,-4,7);});
  }
  function orbitLive(t){
    const u=(t*.03)%760;clip(-74,16,624,118,()=>{at(-90+u,36+6*Math.sin(t/2600),()=>{rect(-22,-2,15,5,'#4f7fd0');rect(9,-2,15,5,'#4f7fd0');box(-7,-4,15,9,2,night);rect(-5,-2,11,5,cream);rect(0,-9,1,5,cream);if(t%900<450)rect(0,-10,1,1,'#ff6d8f');});
      const k=t%5400;if(k<620)line(300+k*.18,24+k*.07,284+k*.18,18+k*.07,'#ffffffaa',1);});
    for(const [x,s] of [[92,1],[388,-1]]){
      poly('#4fd0ff18',x-13,163,x+13,163,x+22,122,x-22,122);
      if(s>0){for(let i=0;i<3;i++){const w=Math.abs(round(15*Math.cos(t/900+i*1.05)));path('#8ff0ff',1,x-w,142,x,126,x+w,142,x,158,x-w,142);}rect(x-15,142,31,1,'#8ff0ff');}
      else bars(x-14,158,6,[0,1,2,3,4].map(i=>round(12+8*Math.sin(t/500+i))),['#8ff0ffaa','#ff7fb0aa']);
    }
  }
  const nothing=()=>{};
  const rooms=[
    [loft,pingpong,pingpongLive,pingpongFront,'#ffb35e'],[catcafe,catDesk,catLive,catFront,'#ffb0c0'],
    [dataroom,dataDesk,dataLive,nothing,'#8fd0ff'],[orbitDeck,orbitDesk,orbitLive,nothing,'#8ff0ff'],
    [parlour,parlourDesk,parlourLive,parlourFront,'#ffb0e0'],[floorTrading,tradingDesk,tradingLive,nothing,'#8ff0c0'],
    [bank,bankDesk,bankLive,bankFront,'#ffb060']
  ];
  // Draws the room around (0,0). `rank` picks the hero's clothes.
  function draw(art,t,{rank=1,evening=false,thinking=false,empty=false}={}){
    const [wall,desk,live,front,lamp]=rooms[art],[x,y]=seat;
    ctx.drawImage(sheet('wall'+art,wall),-margin,0);live(t);
    if(evening){rect(-margin,0,wide,270,'#0d0b2e88');halo(x,132,130,lamp,.55);}
    if(!empty){
      const breath=round(.8*Math.sin(t/680)),blink=t%3900>3780||thinking&&t%5200<140;
      const look=thinking?4:t%6400<2600?0:t%6400<4100?-3:3;
      ctx.save();ctx.beginPath();ctx.rect(-margin,0,wide,edgeY+6);ctx.clip();
      at(x,y+breath,()=>DayCast.bust(rank,size,{look,blink:blink?1:0}));
      ctx.restore();halo(x,edgeY-22,46,lamp,.28);
    }
    ctx.drawImage(sheet('desk'+art+evening,()=>desk(evening)),-margin,0);front(t);
    if(evening){const g=ctx.createRadialGradient(x,150,90,x,150,330);g.addColorStop(0,'#0d0b2e00');g.addColorStop(1,'#0d0b2ed0');rect(-margin,0,wide,270,g);}
  }
  // The empty room, for the sketches where something else happens in it.
  function room(art,t=1300){
    stage=true;
    try{ctx.drawImage(sheet('stage'+art,rooms[art][0]),-margin,0);rooms[art][2](t);}finally{stage=false;}
  }
  return {draw,room,margin,bars,screen};
})();
