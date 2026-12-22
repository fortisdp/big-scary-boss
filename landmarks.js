'use strict';

// Unique silhouettes keep workplaces identifiable even before they unlock.
const Landmarks=(()=>{
  const {slab,diamond,ribbon,edge,cream,caption,windowRow,roofVent,halo,light}=CityPaint;
  const palettes=[
    ['#47aaa2','#b24849','#702c43','#ffab47'],
    ['#db7860','#ba5445','#743854','#ffb048'],
    ['#fb86a1','#b43f73','#65345c','#ff83b7'],
    ['#9152b8','#65378c','#472b6d','#e29cff'],
    ['#77c1ed','#3f619f','#344678','#8bf7ff'],
    ['#68c8b0','#2d727e','#244862','#6ff1af'],
    ['#92769c','#5d496e','#362e53','#ff8e88'],
    ['#5ec5db','#34619d','#263e75','#46ffff'],
    ['#74d598','#267f78','#1e4c59','#a0ffac'],
    ['#ed9b6b','#c9734f','#734153','#ffc664'],
    ['#938bff','#3a68af','#343578','#73efff'],
    ['#e6ab88','#ac595a','#6a3e58','#ff9969'],
    ['#6f8f8b','#8f5148','#4e2f45','#ffc46b']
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
  // A name plate is kept on its own sheet as well, to be painted again above the glow.
  let plate;
  function mounted(paint){
    const scene=ctx;
    paint();ctx=plate;paint();ctx=scene;
  }
  function sign(x,y,msg,c,fill='#1b2344'){
    const w=measure(msg)+10;
    mounted(()=>{
      box(x-w/2-1,y-1,w+2,16,3,edge);
      box(x-w/2,y,w,13,2,c);box(x-w/2+1,y+1,w-2,11,2,fill);
      caption(msg,x,y+3,c);rect(x-w/2+4,y+13,w-8,1,'#080f22');
    });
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
    // One rented floor. A tin roof, striped canvas and a tiny paddle sign.
    const p=palettes[1];
    slab(0,0,33,20,p);
    for(const s of [-1,1]){
      for(let k=9;k<30;k+=7){
        const x=k*s,y=round((33-k)/2);
        box(x-3,y-15,7,13,1,edge);rect(x-2,y-14,5,10,'#ffbf72');
        rect(x-1,y-13,2,6,cream);rect(x-2,y-10,5,1,'#9d5146');
      }
      for(let i=0;i<6;i++){
        const a=s*i*6,b=a+s*6,v=-6-i*3;
        poly(i%2?'#ef534a':'#ffe5a3',a,v,b,v-3,b,v+2,a,v+5);
        line(a,v+5,b,v+2,'#872e49');
      }
    }
    roof(0,-20,34,p);
    for(let j=-12;j<15;j+=4)line(j-13,-29-j/2,j+13,-16-j/2,'#7881a0');
    roofVent(-17,-22,6);
    door(p,33);
    for(const x of [-15,15])rect(x,-13,3,6,edge);
    mounted(()=>{
      box(-21,-28,44,16,3,edge);box(-19,-26,40,12,2,'#783449');
      caption('MEDIA',1,-24,cream);
    });
    line(12,-35,18,-28,edge,5);line(12,-35,18,-28,gold,2);
    oval(9,-37,8,8,edge);oval(9,-37,6,6,'#ff5141');oval(7,-39,2,2,'#ffac6e');oval(22,-38,3,3,cream);
  }
  function cat(){
    base(2,0,0,36,28,5,11);
    for(let j=0;j<2;j++)ribbon(0,-26+j*10,37,j===1?'#ffd1a1':'#ff75aa',1);
    at(0,13,()=>{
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
        oval(s*10,-59,3,4,edge);rect(s*10,-61,1,2,paper);
        oval(6*s,-51,7,4,cream);
        line(17*s,-54,28*s,-56,paper);line(16*s,-52,26*s,-50,paper);
      }
      poly(edge,-4,-70,4,-70,0,-63);poly('#8f3056',-4,-55,4,-55,0,-51);
    });
    door(palettes[2],36);sign(0,-15,'МУРЛЫК','#ffabd7');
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
    base(4,-18,-34,24,42,4,8);
    roofVent(-18,-79,6);
    base(4,12,-31,23,63,4,8);
    roofVent(14,-97,7);
    for(let i=0;i<7;i++)ribbon(12,-91+i*9,23,'#7ee6ff');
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
    base(5,0,0,45,29,6,11);
    base(5,0,-28,37,47,6,9);
    base(5,0,-75,27,17,4,10);
    for(const s of [-1,1]){
      for(const u of [10,21,33]){
        const x=s*u;
        const y=round((37-u)/2);
        rect(x-2,y-76,5,54,edge);rect(x-1,y-76,3,52,'#419697');
        rect(x-1,y-76,1,52,'#96f8b5');
        box(x-3,y-28,7,6,1,edge);rect(x-2,y-27,5,3,gold);
      }
    }
    ribbon(0,-74,37,'#73ffbb',2);
    at(0,-43,()=>{
      slab(0,-52,23,10,p);roofVent(0,-63,8);
      // Exchange bell.
      rect(-2,-82,5,8,edge);oval(0,-79,3,3,gold);
      box(-13,-77,27,22,9,edge);box(-10,-75,21,20,8,'#e77d26');box(-8,-74,12,18,6,'#ffcd50');
      rect(-5,-70,3,7,paper);box(-16,-62,33,8,2,edge);rect(-14,-60,29,4,gold);
    });
    box(-32,-42,65,16,3,edge);rect(-30,-40,61,1,mint);rect(-30,-29,61,1,mint);
    door(p,45);sign(0,-17,'БИРЖА','#a8ffe3');
  }
  function bank(){
    const p=palettes[6];
    base(6,0,0,46,69,6,12);
    for(let i=0;i<3;i++)ribbon(0,-65+i*17,46,'#ffa070',2);
    for(const [x,r,h] of [[0,23,105],[-31,12,77],[31,12,77]]){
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
    for(const s of [-1,1])for(let j=0;j<3;j++){
      const x=12*s,y=-84+j*12;
      box(x-3,y,7,11,3,edge);rect(x-1,y+2,3,7,'#ff855b');rect(x,y+3,1,4,cream);
    }
    oval(0,-47,15,15,edge);oval(0,-47,12,12,'#ffc05d');oval(0,-47,10,10,'#68223f');
    caption('$',0,-54,paper,2);
    door(p,43);sign(0,-19,'БАНК','#ffb495','#672d48');
  }
  function nexus(){
    // An offset sky deck cantilevers over a curved, illuminated glass spine.
    const p=palettes[7],cyan='#6cfff9',ice='#d8ffff';
    base(7,0,0,49,30,7,10);
    for(const s of [-1,1]){
      const x=35*s;
      slab(x,-4,14,s<0?70:46,p);
      for(let j=0;j<(s<0?6:4);j++)ribbon(x,-17-10*j,14,'#4ac8ff',2);
      rect(x-1,s<0?-65:-41,3,s<0?66:42,'#162b4f');
      rect(x,s<0?-65:-41,1,s<0?66:42,cyan);
    }
    // The west face curves out towards the entrance, the east face is cut away.
    function cross(y){
      const u=Math.max(0,(y-57)/108);
      return [-37+round(29*Math.sqrt(u)),4+round(13*u),37+round(13*u*u)-round(18*Math.sin(Math.PI*u))];
    }
    for(let y=34;y<=169;y++){
      const [l,m,r]=cross(y),stripe=y%10;
      line(l,-y,m,-y+15,stripe<2?'#172443':stripe<4?'#428bea':'#23538c',2);
      line(m,-y+15,r,-y,stripe<2?'#101d44':stripe<4?'#497ac3':'#273769',2);
      if(stripe===3){
        line(l+2,-y+1,m-2,-y+14,'#5adaef');
        line(m+2,-y+14,r-2,-y+1,'#5180c3');
      }
    }
    for(let y=34;y<=169;y++){
      const [l,m,r]=cross(y);
      for(const [u,v,c] of [[l,-y,cyan],[m,-y+14,ice],[r,-y,'#4190ee']]){
        rect(u-3,v,6,2,edge);rect(u-2,v,4,2,'#429fd2');rect(u-1,v,2,2,c);
      }
      if(y%10<7)for(let k=1;k<5;k++){
        const x=round(l+(m-l)*k/5);
        rect(x,-y+3*k,1,2,k===2?'#b4eeff':'#538bc4');
      }
    }
    // Flight deck and equipment, warm highlights against cool glazing.
    const deck=(x,y,r,h)=>{
      oval(x,y,r+2,h+2,edge);oval(x,y,r,h,cyan);
      oval(x,y,r-2,h-2,'#256491');oval(x,y,r-6,h-4,'#19294f');
    };
    ctx.save();ctx.translate(0,-32);
    for(let i=10;i>=0;i-=2)oval(14,-131+i,45,15,i===6?cyan:edge);
    deck(14,-132,44,14);
    for(const x of [-14,-7,4]){
      const h=x===-7?187:x<0?171:162;
      rect(x-1,-h,3,h-130,edge);rect(x,-h,1,h-132,ice);
      rect(x-1,-h,3,3,red);
    }
    slab(-6,-136,17,18,['#8ae3ff','#428fd1','#233970']);
    for(const d of [0,6,12])ribbon(-6,-154+d,17,cyan,2);
    oval(31,-131,15,6,'#638ccc');oval(31,-131,12,4,'#142f64');
    for(const x of [27,34])rect(x,-133,2,5,ice);rect(28,-131,7,1,ice);
    for(const k of [-23,0,23,48])rect(k,-131+round((25-Math.abs(k-13))/4),2,2,cream);
    ctx.restore();
    // Faceted logo, recessed lobby and a thin diagonal strip of light.
    ctx.save();ctx.translate(0,-18);
    poly(edge,-18,-98,4,-108,24,-98,24,-69,4,-59,-18,-69);
    poly(cyan,-16,-97,4,-105,22,-97,22,-71,4,-62,-16,-71);
    poly('#182657',-14,-95,4,-102,20,-95,20,-73,4,-65,-14,-73);
    path(ice,4,-6,-74,-6,-93,12,-75,12,-94);
    path('#36d8f7',2,-5,-92,12,-75);
    ctx.restore();
    ribbon(0,-33,45,ice,2);
    door(p,49);sign(0,-17,'NEXUS',cyan);
  }
  // The three annexes of the tea school each carry a working roof sign.
  function targetGarden(){
    const p=palettes[8];
    slab(0,0,45,7,p);ribbon(0,-5,44,p[3],2);
    for(const side of [-1,1]){
      const x=side*30;
      slab(x,-4,15,17,p);roof(x,-21,15,p);
      for(let k=-1;k<2;k++)CityPaint.tree(x+k*7,-22+Math.abs(k)*3,6,k===side);
    }
    slab(0,0,32,35,p);
    for(const side of [-1,1])for(let j=0;j<4;j++){
      const u=side*(11+j*6),v=-23-j*3;
      box(u-3,v,6,21,2,edge);rect(u-2,v+2,4,15,j%2?'#ffdc8b':'#86dcad');
      rect(u-1,v+2,1,16,'#f5ffcb');rect(u-3,v+6,6,1,edge);
    }
    roof(0,-35,35,p);
    slab(0,-39,23,5,p);ribbon(0,-44,23,cream);
    for(const side of [-1,1])line(side*11,-40,side*5,-60,edge,3);
    for(const [r,c] of [[20,edge],[18,p[3]],[16,edge],[15,cream],[12,'#fc5a55'],[8,cream],[5,'#ef4853'],[2,gold]])
      oval(0,-55,r,r,c);
    line(0,-56,21,-74,edge,4);line(1,-56,21,-74,cream,2);
    poly('#65facc',15,-68,17,-76,23,-77,23,-72,29,-72,26,-66);
    door(p,38);sign(0,-11,'ЦЕЛЬ',p[3]);
  }
  function countingHouse(){
    const p=palettes[9];
    slab(0,0,45,8,p);ribbon(0,-4,45,'#ff8754',2);
    slab(0,-7,39,34,['#a75f50','#642f47','#442442']);
    both(()=>{
      for(let i=0;i<4;i++){
        const x=-39+i*9,y=-40+i*4.5;
        rect(x+3,y+3,6,25,'#241c3c');
        box(x+4,y+7,5,17,2,'#fa9b51');rect(x+6,y+7,1,15,cream);
        rect(x,y,5,34,'#a64d3d');rect(x,y,3,34,'#f89e56');rect(x,y,1,32,cream);
        for(const k of [2,29])rect(x-1,y+k,7,3,'#ffcf76');
      }
    });
    roof(0,-41,43,p);ribbon(0,-41,44,cream,2);
    slab(0,-45,31,7,p);ribbon(0,-52,31,p[3]);
    for(const s of [-1,1]){
      slab(s*27,-51,7,6,p);oval(s*27,-60,4,5,cream);
    }
    box(-23,-84,47,35,4,edge);box(-21,-82,43,31,3,'#ffad57');
    rect(-18,-79,37,25,'#46233b');rect(-14,-82,28,1,cream);
    for(let r=0;r<3;r++){
      const y=-75+r*8;
      rect(-18,y,37,1,cream);
      for(let i=0;i<4;i++){
        const x=-15+i*6+(i>=3-r?12:0);
        box(x-2,y-3,5,7,1,r===1?'#f46159':'#ffb33c');rect(x-1,y-2,2,3,cream);
      }
    }
    door(p,46);sign(0,-13,'СЧЁТ',p[3]);
  }
  function chartDome(){
    const p=palettes[10];
    base(10,0,0,43,21,6);slab(0,-22,35,31,p);
    for(let j=0;j<4;j++)ribbon(0,-52+j*7,35,j===2?cream:'#79b7ff',2);
    for(const side of [-1,1])for(let j=0;j<4;j++){
      const u=side*(10+j*8);rect(u-1,-40-j*4,3,29,edge);rect(u,-40-j*4,1,28,'#62c8f9');
    }
    roof(0,-54,38,p);
    for(const [x,y,r] of [[-27,-64,4],[28,-60,3]]){
      rect(x-1,y-21,2,32,edge);rect(x,y-21,1,30,ice);oval(x,y-21,r,r,'#ef577b');
    }
    oval(0,-60,30,22,edge);oval(0,-62,28,21,'#5f6adb');
    oval(0,-68,26,19,'#63daff');oval(0,-67,25,19,'#283c95');
    box(-24,-98,49,37,6,edge);box(-22,-96,45,33,4,p[3]);box(-20,-94,41,29,3,'#192958');
    for(let i=-16;i<=16;i+=8)rect(i,-93,1,27,'#34507d');
    for(let i=-89;i<-65;i+=6)rect(-19,i,39,1,'#34507d');
    path('#74ffe8',3,-17,-72,-7,-83,2,-77,15,-90);
    for(const [u,v] of [[-16,-71],[-6,-82],[3,-76],[16,-89]])box(u-2,v-2,5,5,1,cream);
    door(p,43);sign(0,-13,'ТРЕНД',p[3]);
  }
  // Brick bureau: a slate roof, one late window with a hat in it and a magnifying glass.
  function bureau(){
    const p=palettes[12],random=rng(1212);
    slab(0,0,45,6,['#8b8397','#6d5f78','#463e5c']);
    slab(0,-6,39,43,p);
    for(let k=0;k<9;k++)ribbon(0,-45+k*5,38,k%2?'#00000014':'#ffd0a01c');
    for(const y of [-42,-25])windowRow(0,y,39,4,9,[p[3],'#ffe7a6','#3a3250','#54456a'],random);
    ribbon(0,-29,40,'#e0a277',2);
    both(s=>{for(const v of [-39,-1])rect(v,-49+(39-Math.abs(v))/2,2,42,'#00000022');});
    // Hipped roof with a chimney and a dormer.
    slab(0,-49,42,3,['#38586a','#dfa67d','#8d6070']);
    poly(edge,-43,-53,0,-32,43,-53,15,-76,-15,-76);
    poly('#3f6673',-40,-53,0,-34,-1,-74,-14,-74);poly('#2a4358',0,-34,40,-53,14,-74,0,-74);
    for(let k=1;k<5;k++){line(-40+k*6,-53-k*4,0,-34-k*8,'#5b8790');line(0,-34-k*8,40-k*6,-53-k*4,'#3c5d72');}
    rect(-14,-76,29,2,'#86adad');
    box(18,-83,11,22,1,edge);rect(19,-82,5,20,'#a65f52');rect(24,-82,4,20,'#733f49');rect(17,-85,13,4,edge);rect(18,-84,11,2,'#dba27e');
    box(-14,-66,24,22,2,edge);rect(-12,-64,20,18,'#ffd27c');rect(-12,-64,20,2,'#fff0b2');
    poly(edge,-17,-64,-2,-75,13,-64);poly('#5f8d92',-13,-65,-2,-73,9,-65);
    // Somebody is still working under the lamp.
    oval(-2,-51,4,4,'#52304a');rect(-8,-55,13,2,'#52304a');box(-5,-59,7,5,1,'#52304a');rect(-7,-48,11,3,'#52304a');
    rect(-2,-64,1,5,'#c98650');
    door(p,42);
    mounted(()=>{
      line(8,-79,15,-72,edge,6);line(8,-79,15,-72,'#c9743f',3);
      oval(0,-88,12,12,edge);oval(0,-88,11,11,p[3]);oval(0,-88,8,8,'#2c4a68');oval(0,-88,7,7,'#6fc1d6');
      rect(-4,-92,4,2,'#eaffff');rect(-4,-90,2,3,'#eaffff');
    });
    sign(0,-13,'БЮРО',p[3]);
  }
  function spriteFor(n){
    if(cache.has(n))return cache.get(n);
    const previous=ctx;
    const layer=()=>{const c=document.createElement('canvas');c.width=136;c.height=272;return c;};
    const image=layer(),front=layer();
    plate=front.getContext('2d');plate.translate(68,234);
    ctx=image.getContext('2d');
    at(68,234,[pagoda,media,cat,salon,data,market,bank,nexus,targetGarden,countingHouse,chartDome,null,bureau][n]);
    const shapes={image,front};
    for(const [key,color,d] of [['selected','#fff496',2],['ready','#76ffc7',1],['dim','#34375d',0]]){
      const outline=layer();ctx=outline.getContext('2d');
      for(let x=-d;x<=d;x++)for(let y=-d;y<=d;y++)ctx.drawImage(image,x,y);
      ctx.globalCompositeOperation='source-in';rect(0,0,136,272,color);
      shapes[key]=outline;
    }
    cache.set(n,shapes);ctx=previous;return shapes;
  }
  function studyLight(t){
    // A small open book and a red silk bookmark above the pagoda.
    const lift=round(1.5*Math.sin(t/950));
    at(0,-67+lift,()=>{
      halo(0,0,31,'#ffbf50',.92);
      both(()=>{
        poly(edge,1,-5,-9,-9,-16,-8,-16,5,0,10);
        poly('#e09a3e',0,-3,-13,-6,-14,4,0,8);
        poly('#fffce7',0,-3,-7,-6,-12,-6,-12,2,-5,3,0,6);
        path('#ddae73',1,-10,-3,-6,-2,-3,-1);
        path('#ddae73',1,-10,0,-6,1,-3,2);
      });
      rect(0,-3,1,10,'#af693f');
      poly('#de5742',6,0,9,-1,9,8,7,6,6,8);
    });
    for(let k=0;k<6;k++){
      const u=((t+k*563)%3380)/3380;
      const a=(k%2?1:-1)*(45+9*Math.sin(k+u*4)),b=12-71*u;
      const intensity=Math.sin(Math.PI*u);
      if(intensity<.15)continue;
      halo(a,b,10,'#ffbf56',intensity*.68);
      spark(round(a),round(b),k%3?cream:gold,round(intensity*(k%2?2:3)));
    }
  }
  // The keyhole and shackle sit on the building's own pixel grid.
  function lock(){
    box(-9,-15,19,20,7,edge);box(-7,-13,15,17,5,'#96a3c4');
    path('#e1e8fc',2,-7,-4,-7,-9,-3,-13,3,-13,5,-11);
    box(-4,-10,9,12,3,edge);
    box(-13,-6,27,21,4,edge);box(-11,-4,23,16,3,'#7181aa');
    box(-11,-4,22,13,2,'#c2cdea');rect(-9,-4,17,2,'#edf1ff');
    rect(-10,-2,2,8,'#dee8fc');rect(7,0,2,7,'#a7b6d6');
    oval(0,2,3,3,edge);rect(-1,4,3,4,edge);
  }
  // Illuminated lesson platforms share the same turquoise trim and beacons.
  function classroom(t,active,locked){
    const rim=locked?'#7985ab':active?'#ffe895':'#63ffdd';
    const glow=locked?'#47516b':'#27bfb9';
    if(!locked)halo(0,4,87,'#2eead8',active?.76:.56,.50);
    slab(0,6,61,6,['#163049','#24375b','#172644']);
    ribbon(0,4,61,glow,2);
    diamond(0,0,61,rim);diamond(0,0,58,'#18324a');
    diamond(0,0,53,glow);diamond(0,0,50,'#35516a');
    for(let i=0;i<4;i++){
      const w=9+i*2;
      rect(-w,25+i*3-1,w*2+1,3,'#20304c');
      rect(-w,25+i*3,w*2+1,1,i%2?rim:'#7894b4');
    }
    for(const side of [-1,1]){
      const x=side*56;
      box(x-4,-15,9,18,2,edge);
      rect(x-2,-14,5,13,glow);rect(x-1,-13,3,9,rim);
      if(!locked){
        halo(x,-11,21,'#4fffe4',.64);
        const u=(t%2400)/2400;
        const dx=side*round(54-u*36);
        light(dx,round(4+(61-Math.abs(dx))/2),rim,11);
      }
    }
  }
  function paint(n,x,y,state,active,time){
    const b=spriteFor(n),color=palettes[n][3];
    const locked=state==='locked';
    if(n>=8)at(x,y,()=>classroom(time,active,locked));
    if(!n){
      const pulse=.72+.09*Math.sin(time/1050);
      halo(x,y-24,94,'#ffb549',pulse);
      halo(x,y+9,87,'#ffce78',.6,.46);
      ctx.save();ctx.globalAlpha=active?1:pulse;
      ctx.drawImage(b.selected,x-68,y-234);ctx.restore();
    }
    const glow=locked?null:active?'selected':state==='interview'||state==='passed'||state==='training'?'ready':null;
    if(n&&glow){
      halo(x,y-26,73,active?'#ffb438':mint,active?.38:.17);
      ctx.drawImage(b[glow],x-68,y-234);
    }
    // The company the player is heading for breathes with warm light.
    const call=typeof Guide==='undefined'?0:Guide.beacon(n);
    if(call>0){
      halo(x,y-round(towerHeights[n]*.45),round(76+towerHeights[n]*.32),'#ffd76a',.62*call);
      halo(x,y+12,88,'#ffe08a',.7*call,.46);
      ctx.save();ctx.globalAlpha=call;ctx.drawImage(b.selected,x-68,y-234);ctx.restore();
    }
    ctx.drawImage(b.image,x-68,y-234);
    if(call>0){
      ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.42*call;
      ctx.drawImage(b.image,x-68,y-234);ctx.restore();
    }
    if(locked){
      ctx.save();ctx.globalAlpha=.74;ctx.drawImage(b.dim,x-68,y-234);ctx.restore();
      at(x,y-round(towerHeights[n]*.4),lock);
      return;
    }
    at(x,y,()=>{
      if(!n){
        studyLight(time);
        for(const s of [-1,1]){
          halo(s*32,-53,17,'#fff2bc',.53);
          halo(s*49,-32,15,'#ffe28c',.61);
        }
      }
      if(n>=8){
        const h={8:-55,9:-67,10:-80,12:-88}[n];
        halo(0,h,48,color,.3+.13*Math.sin(time/650));
        if(n===8)spark(22,-73,cream,round(3+2*Math.sin(time/450)));
        if(n===9){
          const r=round(time/1150)%3;
          const x=-15+(2-r)*6+round(6+6*Math.sin(time/370));
          rect(x-2,h-8+8*r-3,5,7,edge);
          box(x-2,h-8+8*r-3,5,7,1,'#ffda73');rect(x-1,h-10+8*r,2,2,cream);
        }
        if(n===12){
          // A glint crosses the glass, smoke rises from the chimney.
          const f=(t=>t<1?t:-1)((time%5200)/700);
          if(f>=0)spark(-6+round(12*f),-94+round(9*f),cream,round(1+3*Math.sin(Math.PI*f)));
          for(let k=0;k<3;k++){
            const u=((time+k*900)%2700)/2700;
            ctx.save();ctx.globalAlpha=.4*(1-u);oval(23+round(5*Math.sin(u*4+k)),-88-round(u*24),2+round(u*3),2+round(u*2),'#c9c2dc');ctx.restore();
          }
        }
        if(n===10){
          const q=[[-16,-71],[-6,-82],[3,-76],[16,-89]][Math.floor(time/510)%4];
          light(...q,cream,14);spark(...q,cream,3);
        }
      }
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
      if(n===7){
        halo(4,-101,49,'#36c8ff',.43);
        const a=(time/600)%(2*Math.PI);
        light(14+round(43*Math.cos(a)),-164+round(13*Math.sin(a)),'#aaffff',10);
        halo(-7,-218,16,'#ff5588',.5);
      }
      if(n===6)halo(0,-45,24,'#ff8642',.27);
      if(n===4)halo(0,-53,24,'#52f6ff',.26);
      halo(0,-10,26,color,.4);halo(0,18,25,'#ffb474',.51,.63);
      if(n===0)for(const s of [-1,1])halo(30*s,-6,15,'#ff7833',.74);
      if(n===1)halo(5,-33,24,'#ff7b3a',.35);
      if(n===7)halo(14,-160,31,'#4ffbee',.67);
      if(n&&n<8){
        // The roof beacon fades in and out.
        const y=[-70,-38,-59,-89,-98,-123,-145,-219][n];
        ctx.save();ctx.globalAlpha=.5+.5*Math.sin(time/640+n*1.4);
        light([0,22,21,0,14,0,0,-7][n],y,n===7?red:color,9);ctx.restore();
      }
    });
    ctx.drawImage(b.front,x-68,y-234);
  }
  return {paint,lock,image:n=>spriteFor(n).image};
})();
