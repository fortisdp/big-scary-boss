'use strict';

// Front elevations of the city's workplaces for the film. The map keeps its
// isometric models, the street and the skyline use these flat ones. Every
// building stands on y = 0, centred on x = 0, one drawn pixel per pixel.
const Facades=(()=>{
  const edge='#17142c',cream='#fff3cb',warm='#ffcf85';
  const width=150,height=190,cache=new Map();

  function wall(x,y,w,h,[light,base,dark]){
    box(x,y,w,h,2,edge);rect(x+2,y+2,w-4,h-2,base);
    rect(x+2,y+2,2,h-2,light);rect(x+w-6,y+2,4,h-2,dark);
    rect(x+2,y+2,w-4,1,light);
  }
  function cornice(x,y,w,color){
    box(x,y,w,6,2,edge);rect(x+2,y+1,w-4,3,color);rect(x+2,y+1,w-4,1,cream);
  }
  // Windows sit on whole pixels with an even gap, whatever the wall width.
  function panes(x,y,w,rows,cols,[pw,ph,gap],colors,seed){
    const r=rng(seed),step=Math.floor((w-pw)/Math.max(1,cols-1));
    const left=x+Math.floor((w-pw-step*(cols-1))/2);
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const a=left+i*step,b=y+j*(ph+gap),c=colors[Math.floor(r()*colors.length)];
      rect(a-1,b-1,pw+2,ph+2,edge);rect(a,b,pw,ph,c);
      rect(a,b,pw,1,'#ffffff55');rect(a,b+ph-1,pw,1,'#120f2a55');
    }
  }
  function entrance(w,h,light){
    box(-w/2-3,-h-3,w+6,h+3,2,edge);rect(-w/2,-h,w,h,light);
    rect(-w/2,-h,w,3,cream);rect(-1,-h,2,h,edge);
    rect(-w/2,-h+9,w,1,edge);rect(-4,-10,2,4,edge);rect(3,-10,2,4,edge);
    rect(-w/2-6,-3,w+12,3,edge);rect(-w/2-5,-3,w+10,1,'#b58a88');
  }
  function plaque(y,text,color,fill){
    const w=round(measure(text))+14;
    box(-w/2-1,y-1,w+2,17,3,edge);box(-w/2,y,w,15,3,color);box(-w/2+1,y+1,w-2,13,2,fill);
    label(text,0,y+4,color,1,'center');
  }
  function cone(x,y,r,h,light,dark){
    poly(edge,x-r-2,y+2,x,y-h-3,x+r+3,y+2);
    poly(light,x-r+1,y,x,y-h+2,x+r-1,y);poly(dark,x,y-h+3,x+r-1,y,x+1,y);
    rect(x-r-2,y,2*r+5,3,edge);rect(x-r-1,y,2*r+3,1,'#ffc58c');
    rect(x-1,y-h-8,3,8,edge);rect(x,y-h-7,1,6,gold);
  }

  function media(){
    wall(-48,-46,96,46,['#ee9368','#bf5f4f','#7c394b']);
    for(let y=-40;y<0;y+=5)for(let x=-45+(y%2?0:5);x<42;x+=11)rect(x,y,6,1,'#8d4149');
    both(()=>{
      box(-41,-30,25,24,1,edge);rect(-39,-28,21,20,'#ffc983');rect(-39,-28,21,6,'#ffe9b1');
      rect(-29,-28,2,20,edge);rect(-39,-17,21,2,edge);rect(-43,-6,29,3,edge);rect(-42,-6,27,1,warm);
      for(let i=0;i<5;i++)box(-43+i*6,-35,6,8,2,i%2?cream:'#e4524b');
      rect(-43,-36,30,2,edge);
    });
    entrance(20,29,'#ffb66d');
    cornice(-51,-50,102,'#ffa568');plaque(-63,'MEDIA',gold,'#5b2b43');
    line(9,-72,16,-65,edge,6);line(10,-71,16,-65,warm,3);
    oval(2,-80,12,12,edge);oval(2,-80,10,10,'#d13945');oval(1,-82,8,8,'#ff6b4f');rect(-4,-87,6,2,'#ffb477');
    oval(23,-83,4,4,edge);oval(23,-83,3,3,cream);
  }
  function social(){
    const pink=['#ffa7bd','#c2517f','#713659'];
    wall(-46,-58,92,58,pink);
    panes(-41,-52,82,1,7,[7,9,4],['#ffd38f','#ff9eb8','#5b3560','#ffe9b5'],31);
    both(()=>panes(-41,-26,24,1,2,[9,14,4],['#ffd38f','#ffb0a0'],12));
    rect(-44,-34,88,2,'#ffd9a1');
    entrance(22,28,'#ffd08c');cornice(-49,-61,98,'#ff8fb6');
    wall(-31,-76,62,16,pink);panes(-27,-71,54,1,6,[5,7,4],['#ffe3a0','#ff9eb8','#613862'],8);
    plaque(-49,'МУРЛЫК','#ffc0dd','#642a56');
    // The rooftop mascot from the map.
    both(()=>{
      poly(edge,-25,-104,-25,-130,-21,-130,-5,-117);
      poly('#ff8e46',-22,-106,-22,-126,-7,-115);poly('#e45165',-19,-112,-19,-120,-12,-114);
    });
    box(-26,-118,53,42,13,edge);box(-24,-116,49,38,11,'#ff9b39');
    both(()=>{
      rect(-23,-101,6,2,'#c94e31');rect(-23,-96,5,2,'#c94e31');
      oval(-11,-100,4,5,edge);rect(-13,-103,2,3,paper);oval(-6,-88,8,5,cream);
      line(-17,-92,-32,-95,cream);line(-17,-89,-31,-86,cream);
    });
    poly('#c94e31',-6,-116,7,-116,0,-107);poly('#8f3056',-4,-94,5,-94,0,-89);
  }
  function salon(){
    const plum=['#d07ae0','#7d45a0','#4a2b6c'];
    oval(0,-78,31,31,edge);oval(0,-78,29,29,'#63378f');oval(-4,-81,24,25,'#9a4db4');oval(-12,-90,11,10,'#d873c4');
    for(const x of [-20,-10,10,20])line(x,-60,round(x*.5),-103,'#ffbb86');
    wall(-33,-62,66,62,plum);
    both(()=>{
      wall(-49,-66,22,66,plum);cone(-38,-66,12,24,'#ab5ab9','#6a3a8c');
      panes(-46,-58,16,3,2,[5,11,6],['#ffb0e2','#ffd58c','#50306f'],21);
    });
    panes(-24,-31,48,1,2,[8,15,4],['#ffb0e2','#ffd58c'],9);
    entrance(20,29,'#ffc890');rect(-31,-39,62,2,gold);
    rect(-1,-117,3,9,gold);oval(0,-122,8,8,edge);oval(0,-122,6,6,'#fff3a4');oval(3,-124,5,5,'#5c3a86');
    box(-25,-91,51,27,12,edge);box(-23,-89,47,23,11,'#ff83d1');box(-20,-87,41,19,9,cream);
    oval(0,-78,9,9,edge);oval(0,-78,7,7,'#45edd5');rect(-1,-84,3,13,edge);rect(-5,-82,3,3,cream);
    plaque(-57,'САЛОН','#ffd3f2','#5a2675');
  }
  function data(){
    const blue=['#8fd8ff','#40629f','#293a6b'],glass=['#8bf7ff','#2c4779','#ffd58c','#335a92','#26365f'];
    wall(-3,-124,46,124,blue);panes(2,-116,36,11,4,[6,6,4],glass,17);
    wall(-46,-92,44,92,blue);panes(-41,-84,34,8,4,[6,6,4],glass,5);
    rect(12,-134,3,11,edge);rect(28,-139,2,16,edge);rect(27,-141,4,3,'#ff5a6b');
    box(6,-131,12,8,1,edge);rect(8,-129,8,4,'#7086aa');box(-38,-99,14,8,1,edge);rect(-36,-97,10,4,'#7086aa');
    box(-27,-84,54,38,3,edge);box(-25,-82,50,34,2,'#5a93c9');rect(-23,-80,46,30,'#142b50');
    [8,14,11,20,17].forEach((h,i)=>{rect(-19+i*8,-52-h,6,h,'#26d2da');rect(-19+i*8,-52-h,6,2,'#b0fff0');});
    path(cream,1,-18,-65,-9,-72,0,-68,9,-77,18,-76);
    wall(-50,-34,100,34,blue);both(()=>panes(-46,-26,30,1,4,[5,16,4],['#8bf7ff','#ffd58c','#6bc9ee'],3));
    entrance(22,27,'#a8f4ff');cornice(-52,-37,104,'#7ff4ff');plaque(-45,'DATA','#7ff4ff','#193156');
  }
  function market(){
    const green=['#9af0c4','#2f7f83','#1d4b62'],glass=['#6ff1af','#ffd58c','#204a5c','#2f7470'];
    wall(-27,-124,54,24,green);panes(-22,-117,44,1,6,[4,10,4],glass,2);
    wall(-38,-102,76,50,green);panes(-32,-95,64,4,7,[5,7,4],glass,11);
    wall(-51,-56,102,56,green);
    both(()=>{for(const x of [-47,-34,-21]){
      rect(x-1,-46,8,46,edge);rect(x,-46,6,46,'#4a9895');rect(x+1,-46,2,46,'#d9f7bd');
      box(x-3,-49,12,5,1,edge);rect(x-1,-48,8,2,gold);rect(x-3,-4,12,4,edge);rect(x-1,-4,8,2,gold);
    }});
    entrance(20,29,'#ffd98f');cornice(-54,-60,108,'#73ffbb');cornice(-41,-104,82,'#73ffbb');
    plaque(-56,'БИРЖА','#a8ffe3','#154a53');
    box(-19,-132,38,9,2,edge);rect(-17,-130,34,5,gold);rect(-17,-130,34,1,cream);
    oval(0,-151,4,4,edge);oval(0,-151,2,2,gold);
oval(0,-141,10,9,edge);poly(edge,-10,-142,11,-142,17,-131,-16,-131);
    oval(0,-141,8,7,'#ffb02f');poly('#ffb02f',-8,-142,9,-142,14,-133,-13,-133);
    poly('#e77d26',3,-147,8,-143,14,-133,5,-133);rect(-5,-145,3,9,paper);
  }
  function bank(){
    const wine=['#e2767d','#7c3c58','#472743'],glass=['#ff985c','#ffd58c','#3b2140','#582c48'];
    wall(-48,-62,96,62,wine);
    both(()=>{
      wall(-51,-94,24,94,wine);cone(-39,-94,14,32,'#b03f63','#6d2a50');
      for(let j=0;j<3;j++){box(-43,-84+j*17,9,13,4,edge);rect(-41,-82+j*17,5,10,j===1?'#ffd58c':'#ff985c');}
      panes(-45,-28,38,1,3,[6,18,4],glass,6);
    });
    wall(-22,-114,44,114,wine);cone(0,-114,25,41,'#b03f63','#6d2a50');
    for(const x of [-12,0,12]){box(x-4,-108,9,15,4,edge);rect(x-2,-106,5,12,x?'#ff985c':'#ffe1a1');}
    oval(0,-74,17,17,edge);oval(0,-74,15,15,'#ffc05d');oval(0,-74,12,12,'#68223f');label('$',0,-81,paper,2,'center',.5);
    entrance(20,30,'#ffc177');rect(-46,-36,92,2,'#ffa070');plaque(-54,'БАНК','#ffb495','#672d48');
  }
  function nexus(){
    const cyan='#6cfff9',ice='#d8ffff';
    // A flared glass spine carries the round sky deck.
    for(let y=-138;y<0;y++){
      const u=(y+138)/138,l=round(-20-24*u*u),r=round(22+13*u*u-6*Math.sin(Math.PI*u));
      rect(l-2,y,r-l+4,1,edge);rect(l,y,r-l,1,y%9?'#24528d':'#5adaef');
      rect(l+round((r-l)*.58),y,round((r-l)*.42),1,y%9?'#253c74':'#3f86c0');
      rect(l,y,2,1,cyan);rect(r-2,y,2,1,'#4190ee');
      if(y%9>-8&&y%9<-2)for(let k=1;k<6;k++)if((k*7+Math.floor(y/9)*5)%4)rect(l+round((r-l)*k/6)-1,y,3,1,(k+Math.floor(y/9))%3?'#4c8cc8':'#ffdf9d');
    }
    oval(4,-140,49,12,edge);oval(4,-141,47,10,cyan);oval(4,-143,47,9,'#256491');oval(4,-145,46,8,edge);
    oval(4,-146,44,7,'#2f6fa0');oval(4,-147,39,5,'#16294f');
    for(const k of [-35,-20,-5,10,25,40])rect(4+k,-139+round((44-Math.abs(k))/8),3,2,cream);
    box(-17,-165,29,19,2,edge);rect(-15,-163,25,15,'#3a7cc0');rect(-15,-163,25,3,ice);
    for(let i=0;i<4;i++)rect(-13+i*6,-158,4,7,i%2?'#ffe3a0':'#91ecff');
    for(const [x,h] of [[-11,20],[-3,13]]){rect(x-1,-165-h,3,h,edge);rect(x,-165-h,1,h,ice);rect(x-1,-166-h,3,3,'#ff5a6b');}
    oval(28,-149,10,3,'#8fc7ff');oval(28,-149,7,2,'#16294f');
    box(-17,-107,36,36,8,edge);box(-15,-105,32,32,7,cyan);box(-13,-103,28,28,6,'#182657');
    path(ice,4,-7,-80,-7,-98,7,-82,7,-99);
    wall(-55,-34,110,34,['#8ae3ff','#34619d','#263e75']);
    both(()=>panes(-51,-26,36,1,4,[6,17,4],['#91ecff','#ffe3a0','#4d9bd3'],4));
    entrance(24,28,'#c5ffff');cornice(-57,-37,114,cyan);plaque(-46,'NEXUS',cyan,'#172a55');
  }

  // Li's tea house, larger than the offices because the story enters it.
  const teaW=300,teaH=196,teaCache=new Map();
  function tiledRoof(top,eave,narrow,wide){
    const half=y=>{const u=(y-top)/(eave-top);return round(narrow+(wide-narrow)*(.36*u+.64*u**2.6));};
    for(let y=top-2;y<=eave;y++){const w=half(Math.max(top,y))+3;rect(-w,y,2*w+1,1,edge);}
    for(let y=top;y<eave;y++){const w=half(y);rect(-w,y,2*w+1,1,'#23858b');rect(round(w*.3),y,round(w*.7),1,'#1c6c7b');}
    const ribs=Math.floor(wide/8);
    for(let k=-ribs;k<=ribs;k++){
      let previous=round(half(top)*k/ribs);
      for(let y=top+3;y<eave;y++){
        const x=round(half(y)*k/ribs*.97);
        rect(Math.min(previous,x),y,Math.abs(x-previous)+1,1,k>3?'#14566a':'#165f70');
        if((y-top)%5===0)rect(x+1,y,3,1,k>3?'#2b8f91':'#52bca8');
        previous=x;
      }
    }
    // Upturned corners and a gilded lip.
    both(()=>{
      poly(edge,-wide+14,eave-3,-wide-11,eave-13,-wide-13,eave-8,-wide-4,eave+3,-wide+18,eave+5);
      poly('#23858b',-wide+12,eave-1,-wide-9,eave-9,-wide-2,eave,-wide+16,eave+2);
      path('#ffcf6c',2,-wide-10,eave-9,-wide-3,eave,-wide+14,eave+2);
      oval(-wide-12,eave-12,3,3,edge);oval(-wide-12,eave-12,2,2,gold);
    });
    rect(-wide+8,eave,2*wide-15,6,edge);rect(-wide+9,eave+1,2*wide-17,2,'#ffcf6c');rect(-wide+9,eave+3,2*wide-17,1,'#c4553f');
    for(let x=-wide+13;x<wide-9;x+=8)rect(x,eave+4,4,3,'#7c3040');
    rect(-narrow-6,top-5,2*narrow+13,6,edge);rect(-narrow-4,top-4,2*narrow+9,3,'#ffcf6c');rect(-narrow-4,top-4,2*narrow+9,1,cream);
  }
  function shoji(x,y,w,h,light){
    rect(x-2,y-2,w+4,h+4,edge);rect(x,y,w,h,light?'#ffb85f':'#f1c58d');
    rect(x,y,w,round(h*.55),light?'#ffd88b':'#ffe3b2');
    for(let a=x+7;a<x+w-3;a+=8)rect(a,y,1,h,'#7c3040');
    for(let b=y+8;b<y+h-3;b+=9)rect(x,b,w,1,'#7c3040');
    rect(x,y+h-7,w,7,'#8e3b42');rect(x,y+h-7,w,1,'#d8744f');
  }
  function teaHouse(light){
    // Stone base and veranda.
    for(const [w,y,c] of [[118,-7,'#5d6480'],[112,-13,'#767c96']]){box(-w,y,2*w,8,2,edge);rect(-w+2,y+1,2*w-4,4,c);rect(-w+2,y+1,2*w-4,1,'#b9b5bd');}
    rect(-104,-66,208,53,edge);rect(-102,-64,204,49,'#6d2c40');rect(-102,-64,204,7,'#3e1c33');
    both(()=>{shoji(-94,-54,27,37,light);shoji(-59,-54,26,37,light);});
    // Sliding door with the room's light behind it.
    rect(-26,-59,52,46,edge);rect(-24,-57,48,44,light?'#ffdf97':'#ffd9a0');rect(-24,-57,48,14,'#fff0c2');
    rect(-15,-34,30,3,'#b35a3f');rect(-11,-31,3,9,'#8f4539');rect(8,-31,3,9,'#8f4539');
    both(()=>{rect(-24,-57,10,44,'#a44a3f');rect(-22,-55,6,27,'#ffe3aa');rect(-14,-57,1,44,edge);rect(-22,-42,6,1,'#a44a3f');});
    both(()=>{for(const x of [-104,-63,-29]){rect(x-1,-68,7,55,edge);rect(x,-68,5,54,'#c4473f');rect(x,-68,2,54,'#ff7e55');rect(x-1,-17,7,4,edge);}});
    both(()=>{
      rect(-101,-27,70,3,edge);rect(-101,-27,70,1,'#ff9c62');
      for(let x=-98;x<-32;x+=7)rect(x,-24,2,10,edge);
    });
    // Steps.
    for(let i=0;i<3;i++){const w=28+i*5,y=-13+i*5;rect(-w,y,2*w,6,edge);rect(-w+1,y+1,2*w-2,3,['#a29aa8','#8a869c','#737590'][i]);rect(-w+1,y+1,2*w-2,1,'#d8cabd');}
    tiledRoof(-104,-71,58,116);
    rect(-53,-134,106,32,edge);rect(-51,-132,102,28,'#74304a');
    both(()=>shoji(-46,-126,30,16,light));shoji(-11,-126,22,16,light);
    both(()=>{for(const x of [-52,-14]){rect(x,-133,4,28,'#c4473f');rect(x,-133,1,28,'#ff7e55');}});
    rect(-55,-107,110,3,edge);rect(-55,-107,110,1,'#ff9c62');
    tiledRoof(-160,-134,28,68);
    // Open book over the ridge, exactly as on the map.
    rect(-1,-172,3,8,edge);
    both(()=>{poly(edge,1,-181,-11,-187,-21,-185,-21,-168,-8,-170,1,-165);poly('#e09a3e',0,-179,-18,-183,-19,-170,0,-167);
      poly('#fffce7',0,-179,-9,-183,-17,-182,-17,-172,-8,-173,0,-169);path('#ddae73',1,-14,-179,-7,-178,-3,-176);path('#ddae73',1,-14,-175,-7,-175,-3,-173);});
    poly('#de5742',7,-180,11,-181,11,-168,9,-171,7,-169);
    // Name board and lanterns.
    box(-38,-83,77,22,3,edge);box(-36,-81,73,18,2,'#ffc65b');box(-34,-79,69,14,2,'#7d2538');label('ЧАЙНАЯ',0,-76,'#fff1ac',1,'center',1);
    both(()=>{for(const x of [-110,-46]){
      rect(x,-67,1,8,edge);box(x-6,-60,14,19,5,edge);box(x-5,-59,12,17,4,'#e84f33');box(x-2,-58,6,15,2,light?'#ffd977':'#ff9a55');
      rect(x-3,-61,8,2,gold);rect(x-3,-43,8,2,gold);rect(x,-40,2,6,'#e84f33');
    }});
  }

  function render(key,w,h,draw){
    const store=w===teaW?teaCache:cache;
    if(!store.has(key)){
      const previous=ctx,c=Object.assign(document.createElement('canvas'),{width:w,height:h});
      ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;
      try{at(w/2,h,draw);}finally{ctx=previous;}
      store.set(key,c);
    }
    return store.get(key);
  }
  const image=n=>render(n,width,height,[media,social,salon,data,market,bank,nexus][n]);
  const tea=light=>render(light,teaW,teaH,()=>teaHouse(light));
  // n follows the order of the companies: 0 is Ping-Pong Media, 6 is NEXUS.
  function draw(n,x,y){ctx.drawImage(image(n),round(x)-width/2,round(y)-height);}
  function drawTea(x,y,light){ctx.drawImage(tea(light),round(x)-teaW/2,round(y)-teaH);}
  return {image,tea,draw,drawTea};
})();
