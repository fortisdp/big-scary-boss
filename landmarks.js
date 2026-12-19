'use strict';

// Unique silhouettes keep workplaces identifiable even before they unlock.
const Landmarks=(()=>{
  const {slab,diamond,ribbon,edge,cream,windowRow,roofVent,halo,light}=CityPaint;
  const palettes=[
    ['#47aaa2','#b24849','#702c43','#ffab47'],
    ['#db7860','#ba5445','#743854','#ffb048'],
    ['#fb86a1','#b43f73','#65345c','#ff83b7'],
    ['#9152b8','#65378c','#472b6d','#e29cff'],
    ['#77c1ed','#3f619f','#344678','#8bf7ff'],
    ['#68c8b0','#2d727e','#244862','#6ff1af'],
    ['#92769c','#5d496e','#362e53','#ff8e88'],
    ['#5ec5db','#34619d','#263e75','#46ffff']
  ];
  const cache=new Map();
  function roof(x,y,r,p,lights=true){
    slab(x,y,r+2,3,[p[0],p[1],p[2]]);
    diamond(x,y-3,r-1,edge);diamond(x,y-3,r-3,'#47557b');
    if(lights)ribbon(x,y-1,r+1,p[3]);
  }
  function base(n,x,y,r,h,num=4,unit=9){
    const p=palettes[n],random=rng(n*271+87+r);
    slab(x,y,r,h,p);
    const c=[p[3],cream,p[3],'#283356','#73648b','#1b2746'];
    if(n===4||n===7)c[1]='#ccf9ff';
    for(let f=0;f<Math.floor((h-2)/unit);f++){
      const v=y-h+4+f*unit;
      ribbon(x,v-1,r-1,'#16193689',1);
      windowRow(x,v,r,num,unit-4,c,random);
    }
    for(const s of [-1,1]){
      rect(x+s*(r-2),y-h+2,2,h-2,p[s<0?0:2]);
      rect(x+s*(r-3),y-h+2,1,h-4,'#ffe6b15f');
    }
    roof(x,y-h,r,p);
  }
  function door(p,r=40){
    const y=round(r/2);
    box(-9,y-18,19,18,2,edge);rect(-6,y-15,13,14,p[3]);
    rect(-5,y-14,11,9,cream);rect(0,y-15,1,15,edge);rect(-8,y-13,17,2,edge);
    box(-11,y-19,23,4,1,edge);rect(-10,y-18,21,2,p[3]);
    for(let k=0;k<3;k++)rect(-8-k*2,y+k*2,17+4*k,2,['#9991a6','#737196','#52547b'][k]);
  }
  function sign(x,y,msg,c,fill='#1b2344'){
    const w=measure(msg)+10;
    box(x-w/2-1,y-1,w+2,16,3,edge);
    box(x-w/2,y,w,13,2,c);box(x-w/2+1,y+1,w-2,11,2,fill);
    label(msg,x,y+3,c,1,'center');rect(x-w/2+4,y+13,w-8,1,'#080f22');
  }
  function pagoda(){
    const p=palettes[0];
    function tile(y,r){
      const half=r/2;
      for(const s of [-1,1]){
        poly(edge,0,y+half,r*s,y,r*s,y-7,(r-9)*s,y-4,9*s,y-half+4,0,y-half+1);
        poly(s<0?'#23858b':'#165374',0,y+half-5,(r-3)*s,y-3,0,y-half+4);
        for(let k=1;k<r-4;k+=5){
          line(s*k,y+half-6-k/2,s*k,y-half+5+k/2,s<0?'#43aea0':'#267789');
        }
        path('#fd9b47',1,0,y+half-3,(r-8)*s,y+1,r*s,y-4);
        path('#fff4a5',1,0,y+half-5,(r-7)*s,y-2,r*s,y-6);
        rect(r*s-1,y-8,3,4,'#ffc453');
      }
    }
    base(0,0,0,42,26,6,12);
    for(const s of [-1,1])for(let k=0;k<3;k++){
      const x=s*(15+k*10),y=-7-k*5;
      rect(x-1,y-5,3,15,'#4b2139');rect(x,y-5,1,14,'#fa764b');
    }
    tile(-25,49);
    base(0,0,-32,25,16,4,11);tile(-47,33);
    rect(-2,-70,5,12,edge);rect(0,-68,1,9,gold);oval(0,-69,3,2,gold);
    for(const s of [-1,1])for(let k=0;k<2;k++){
      const x=s*(30+k*14),y=-6-k*8;
      rect(x,y-10,1,9,edge);
      box(x-4,y-5,9,13,3,edge);box(x-3,y-4,7,10,3,'#ff5431');
      rect(x-1,y-3,3,8,gold);rect(x,y+7,1,4,'#ee7741');
    }
    door(p,42);sign(0,-18,'ЧАЙНАЯ',gold,'#662337');
  }
  function media(){
    base(1,0,0,44,36,6,10);
    // Offset radio booth, studio aerial and an illuminated paddle.
    base(1,-13,-44,17,16,3,10);
    roofVent(-16,-61,6);
    path(edge,2,-13,-62,-8,-77,-3,-62);line(-8,-77,-8,-61,'#fa8a61');rect(-13,-70,11,1,cream);
    roofVent(21,-40,8);
    for(const x of [-17,16]){rect(x-1,-55,4,31,edge);rect(x,-48,1,24,'#f08062');}
    box(-21,-65,46,32,4,edge);box(-19,-63,42,28,3,'#ffe690');
    box(-17,-61,38,24,3,'#632f50');
    line(1,-51,11,-41,edge,4);line(2,-50,11,-41,'#ffc05b',2);
    oval(-4,-52,8,8,edge);oval(-4,-52,7,7,'#ff4845');oval(-6,-54,3,2,'#ff9870');
    oval(10,-55,4,4,edge);oval(10,-56,3,3,cream);
    ribbon(0,-26,44,'#ff9250',2);
    door(palettes[1],44);sign(0,-16,'MEDIA','#ffd975');
  }
  function cat(){
    base(2,0,0,39,43,5,10);
    for(let j=0;j<3;j++)ribbon(0,-42+j*10,40,j===1?'#ffd1a1':'#ff75aa',1);
    base(2,0,-45,26,15,4,10);
    // Rooftop neon mascot.
    for(const s of [-1,1]){
      poly(edge,s*23,-54,s*23,-84,s*19,-84,s*4,-72);
      poly('#ff8e46',s*20,-59,s*20,-81,s*6,-71);
      poly('#e45165',s*17,-67,s*17,-76,s*10,-70);
    }
    box(-24,-72,49,30,10,edge);box(-22,-70,45,26,8,'#ff9b39');
    for(const s of [-1,1]){
      poly('#bf4a35',s*16,-70,s*12,-70,s*12,-65);
      path(edge,2,s*15,-56,s*12,-59,s*8,-59,s*6,-56);
      oval(7*s,-51,7,4,cream);
      line(17*s,-54,28*s,-56,paper);line(16*s,-52,26*s,-50,paper);
    }
    poly(edge,-4,-70,4,-70,0,-63);poly('#8f3056',-4,-55,4,-55,0,-51);
    door(palettes[2],39);sign(0,-19,'МУРЛЫК','#ffabd7');
  }
  function salon(){
    const p=palettes[3];
    base(3,0,0,39,35,5,10);base(3,0,-35,28,21,4,12);
    for(const s of [-1,1]){
      const x=s*28;
      slab(x,-1,11,43,p);
      poly(edge,x-11,-42,x,-64,x+11,-42,x,-36);
      poly('#ab5ab9',x-8,-43,x,-61,x+8,-43,x,-39);
      rect(x-1,-63,3,4,gold);rect(x-1,-31,3,20,'#ff87bd');
    }
    oval(0,-56,25,27,edge);oval(0,-57,23,24,'#63378f');
    oval(-3,-61,19,20,'#a452bb');oval(-8,-68,10,9,'#e978bd');
    for(const x of [-17,-8,8,17])line(x,-61,x/2,-78,'#ffbb86');
    rect(-1,-92,3,14,gold);oval(0,-88,6,6,'#fff3a4');oval(2,-90,5,5,'#473963');
    box(-23,-58,47,22,10,edge);box(-21,-56,43,18,9,p[3]);
    box(-18,-54,37,14,7,paper);oval(0,-47,9,9,edge);oval(0,-47,7,7,'#45edd5');
    rect(-1,-52,3,11,edge);rect(-4,-51,3,3,cream);
    ribbon(0,-33,35,gold);
    door(p,39);sign(0,-19,'САЛОН','#ffd3f2','#6a287d');
  }
  function data(){
    base(4,0,0,42,29,6,9);
    base(4,-14,-34,24,33,4,8);
    base(4,12,-31,23,47,4,8);
    roofVent(14,-81,7);
    for(let i=0;i<5;i++)ribbon(12,-75+i*9,23,'#7ee6ff');
    rect(-19,-65,39,33,edge);rect(-17,-63,35,29,'#215284');
    for(let i=0;i<4;i++){
      const x=-14+i*8,v=[8,13,11,19][i];
      rect(x,-37-v,5,v,'#26d2da');rect(x,-37-v,5,3,'#9dffdf');
    }
    path(cream,1,-15,-50,-6,-56,4,-53,14,-61);
    door(palettes[4],42);sign(0,-19,'DATA','#7ff4ff');
  }
  function market(){
    const p=palettes[5];
    base(5,0,0,42,50,6,9);
    for(let j=0;j<5;j++)ribbon(0,-46+j*9,43,'#599da6');
    for(const s of [-1,1]){
      for(const i of [13,28,40]){
        const y=(42-i)/2;
        rect(i*s-1,y-51,2,51,edge);rect(i*s,y-51,1,51,'#71bba9');
      }
    }
    slab(0,-52,23,10,p);roofVent(0,-63,8);
    // Exchange bell.
    rect(-2,-82,5,8,edge);oval(0,-79,3,3,gold);
    box(-13,-77,27,22,9,edge);box(-10,-75,21,20,8,'#e77d26');box(-8,-74,12,18,6,'#ffcd50');
    rect(-5,-70,3,7,paper);box(-16,-62,33,8,2,edge);rect(-14,-60,29,4,gold);
    box(-32,-42,65,16,3,edge);rect(-30,-40,61,1,mint);rect(-30,-29,61,1,mint);
    door(p,42);sign(0,-17,'БИРЖА','#a8ffe3');
  }
  function bank(){
    const p=palettes[6];
    base(6,0,0,43,40,5,11);
    for(const [x,r,h] of [[0,21,64],[-29,11,52],[29,11,52]]){
      base(6,x,-1,r,h,3,11);
      const y=-h-2;
      poly(edge,x-r-3,y,x,y-38,x+r+3,y,x,y+r/2);
      poly('#9e375e',x-r,y,x,y-33,x+r,y,x,y+r/2-3);
      poly('#572548',x,y-32,x+r,y,x,y+r/2-3);
      path('#e2767d',1,x-r+1,y-1,x,y-32,x,y+r/2-3);
      rect(x-1,y-39,3,8,'#ffb264');
      if(x){
        rect(x-2,y+8,5,19,'#241634');
        rect(x-1,y+10,3,13,'#ff985c');
        poly(edge,x-11,y+10,x-4,y+15,x,y+12,x+4,y+15,x+11,y+10,x,y+23);
        rect(x-2,y+16,5,2,'#ff755b');
      }
    }
    oval(0,-47,15,15,edge);oval(0,-47,12,12,'#ffc05d');oval(0,-47,10,10,'#68223f');
    label('$',0,-54,paper,2,'center',.5);
    door(p,43);sign(0,-19,'БАНК','#ffb495','#672d48');
  }
  function nexus(){
    const p=palettes[7];
    base(7,0,0,42,31,6,10);
    base(7,0,-29,31,50,5,10);
    base(7,0,-80,23,24,4,9);
    slab(0,-106,12,6,p);diamond(0,-112,9,'#96ffff');
    for(const s of [-1,1]){
      for(const [x,h] of [[22,103],[31,78],[39,30]]){
        const a=s*x;
        rect(a-2,-h,5,h,edge);rect(a-1,-h,3,h,p[1]);rect(a,-h,1,h,'#63ffff');
      }
      const x=s*9;rect(x-1,-122,2,16,edge);rect(x-1,-122,2,3,'#ff6781');
    }
    rect(-1,-130,3,23,edge);rect(0,-130,1,23,'#96ffff');
    box(-17,-87,35,40,5,edge);box(-15,-85,31,36,4,'#2fb7cb');box(-13,-83,27,32,3,'#18244f');
    label('N',0,-78,paper,3,'center',1);line(-7,-77,7,-58,'#56fafa',2);
    ribbon(0,-41,31,p[3],2);
    door(p,42);sign(0,-21,'NEXUS','#77ffff');
  }
  function spriteFor(n){
    if(cache.has(n))return cache.get(n);
    const previous=ctx;
    const layer=()=>{const c=document.createElement('canvas');c.width=112;c.height=172;return c;};
    const image=layer();ctx=image.getContext('2d');
    at(56,138,[pagoda,media,cat,salon,data,market,bank,nexus][n]);
    const shapes={image};
    for(const [key,color,d] of [['selected','#fff496',2],['ready','#76ffc7',1],['mist','#544f8e',0]]){
      const outline=layer();ctx=outline.getContext('2d');
      for(let x=-d;x<=d;x++)for(let y=-d;y<=d;y++)ctx.drawImage(image,x,y);
      ctx.globalCompositeOperation='source-in';rect(0,0,112,172,color);
      shapes[key]=outline;
    }
    cache.set(n,shapes);ctx=previous;return shapes;
  }
  function paint(n,x,y,state,active,time,fog){
    const b=spriteFor(n),color=palettes[n][3];
    const locked=state==='locked';
    const glow=active?'selected':state==='interview'||state==='passed'?'ready':null;
    if(glow){
      halo(x,y-26,73,active?'#ffb438':mint,active?.38:.17);
      ctx.drawImage(b[glow],x-56,y-138);
    }
    ctx.drawImage(b.image,x-56,y-138);
    if(fog&&!active){
      ctx.save();ctx.globalAlpha=.22*fog;ctx.drawImage(b.mist,x-56,y-138);ctx.restore();
    }
    at(x,y,()=>{
      if(n===5){
        ctx.save();ctx.beginPath();ctx.rect(-29,-39,59,10);ctx.clip();
        const offset=round(time/85)%65;
        for(let i=0;i<2;i++)label('RTB +12%',-29+i*65-offset,-38,mint);
        ctx.restore();
      }
      if(n===3){oval(0,-47,7,7,'#45edd5');rect(round(3*Math.sin(time/850))-1,-52,3,11,edge);rect(-4,-51,3,3,cream);}
      const lamp=.32+.10*Math.sin(time/600+n);
      halo(0,-14,29,color,lamp);
      halo(0,19,19,'#ffdc88',.31,.56);
      if(n===7)halo(0,-74,52,'#36c8ff',.28);
      if(n===6)halo(0,-45,24,'#ff8642',.27);
      if(n===4)halo(0,-53,24,'#52f6ff',.26);
      if(!locked||active){
        halo(0,-10,26,color,.4);halo(0,18,25,'#ffb474',.51,.63);
        if(n===0)for(const s of [-1,1])halo(30*s,-6,15,'#ff7833',.74);
        if(n===1)halo(0,-53,32,'#ff7b3a',.35);
        if(n===7)halo(0,-105,31,'#4ffbee',.67);
      }
      if((time/800+n*.46)%2<1){
        const y=[-70,-78,-73,-89,-81,-80,-104,-130][n];
        light(n===1?-8:n===2?21:0,y,n===7?red:color,9);
      }
    });
  }
  return {paint};
})();
