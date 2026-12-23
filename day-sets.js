'use strict';

// Painted locations for the film. Each set is a finished picture at 480 × 270,
// or a longer strip for tracking shots. Actors never share a layer with it.
const DaySets=(()=>{
  const edge='#17142c',cream='#fff3cb',glow=CityPaint.halo;
  function wash(y,end,...colors){
    const g=ctx.createLinearGradient(0,y,0,end);
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));rect(-40,y,2000,end-y,g);
  }
  const store=new Map();
  function once(key,w,h,draw){
    if(!store.has(key)){
      const c=Object.assign(document.createElement('canvas'),{width:w,height:h}),previous=ctx;
      ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;
      try{draw();}finally{ctx=previous;}
      store.set(key,c);
    }
    return store.get(key);
  }
  function tree(x,y,size,[dark,mid,light,spot],seed=x+y*3){
    const r=rng(Math.abs(round(seed))+7),h=round(size*1.25);
    rect(x-4,y-h,8,h,edge);rect(x-2,y-h,4,h-1,'#5b3a4c');rect(x-2,y-h,1,h-1,'#94605c');
    line(x,y-h+9,x-8,y-h-2,edge,3);line(x,y-h+12,x+8,y-h,edge,3);
    const blobs=[[0,-.55,.72],[-.62,-.15,.55],[.62,-.18,.56],[-.3,-.85,.46],[.35,-.82,.46],[0,-.05,.6]]
      .map(([a,b,c])=>[round(x+a*size),round(y-h+b*size),round(c*size)]);
    for(const [a,b,c] of blobs)oval(a,b,c+2,c+1,edge);
    for(const [a,b,c] of blobs)oval(a,b,c,c-1,dark);
    for(const [a,b,c] of blobs)oval(a-1,b-round(c*.24),round(c*.78),round(c*.66),mid);
    for(const [a,b,c] of blobs)for(let i=0;i<c*.8;i++){
      const u=a+round((r()-.55)*c*1.4),v=b-round(r()*c*.85);
      rect(u,v,2+round(r()*2),2,i%4?light:spot);
    }
  }
  const leaf={
    dawn:['#24455a','#33666a','#4f8c78','#e2a27b'],blossom:['#7c3560','#b94f7d','#f08aa0','#ffd0b8'],
    night:['#16243f','#1f3b52','#2f5a62','#5d8a80'],nightBlossom:['#3d2450','#6b3a68','#a4597f','#e08fa0']
  };
  function streetLamp(x,y,h,lit){
    rect(x-6,y-6,13,6,edge);rect(x-2,y-h,5,h,edge);rect(x-1,y-h,1,h-6,'#7b6687');
    box(x-7,y-h-17,15,19,3,edge);rect(x-5,y-h-14,11,13,lit?'#ffd68a':'#ab8391');rect(x-5,y-h-14,11,4,lit?cream:'#d9a2a0');
    poly(edge,x-10,y-h-14,x,y-h-22,x+11,y-h-14);
    if(lit)glow(x,y-h-8,54,'#ffb35e',.7);
  }

  // Ordinary neighbours: flats above, a small shop at street level.
  const plaster=[['#a85f63','#80455a','#dd9684'],['#6f6f99','#535080','#a7a2c4'],['#c98d68','#9c6458','#f3c391'],
    ['#5f8389','#466473','#93b9b1'],['#94688c','#6d4a73','#c99ab0'],['#b9a08c','#8a7074','#e8d3b0']];
  function shopSign(kind,x,y){
    oval(x,y,9,9,edge);oval(x,y,7,7,'#fff1cb');const c='#8a3548';
    if(kind===0){box(x-4,y-2,7,6,1,c);rect(x+3,y-1,2,3,c);rect(x-3,y-5,1,2,c);rect(x,y-5,1,2,c);}
    else if(kind===1){rect(x-5,y-3,4,7,c);rect(x+1,y-3,4,7,c);rect(x-1,y-2,2,7,c);}
    else if(kind===2){oval(x,y-2,3,3,'#e2513f');rect(x,y+1,1,5,'#3f8465');rect(x+1,y+3,3,1,'#3f8465');rect(x,y-2,1,1,gold);}
    else if(kind===3){oval(x,y,5,3,'#d58a4a');for(let i=-3;i<4;i+=3)rect(x+i,y-2,1,3,c);}
    else{oval(x,y,5,5,c);oval(x,y,3,3,'#fff1cb');rect(x,y-3,1,3,c);rect(x,y,3,1,c);}
  }
  function house(x,w,h,tone,kind,r,lit){
    const [wall,shade,rim]=plaster[tone],y=176-h,shop=38,cols=Math.floor((w-8)/17),gap=(w-cols*11)/(cols+1);
    rect(x,y,w,h,edge);rect(x+2,y+2,w-4,h-2,wall);rect(x+w-9,y+2,7,h-2,shade);
    // Loose bricks break up the plaster.
    for(let i=0;i<w*h/190;i++)rect(x+4+r()*(w-18),y+8+r()*(h-shop-14),4,1,i%2?shade:rim+'80');
    if(kind%3===0){ // Tiled roof with a chimney.
      rect(x+round(w*.68),y-25,11,20,edge);rect(x+round(w*.68)+2,y-23,7,18,shade);rect(x+round(w*.68)-1,y-26,13,4,edge);
      poly(edge,x-4,y+4,x+10,y-17,x+w-10,y-17,x+w+4,y+4);poly('#7d3d50',x,y+1,x+12,y-14,x+w-12,y-14,x+w,y+1);
      for(let i=0;i<4;i++){const u=round(i*3.4);rect(x+12-u,y-13+i*4,w-24+2*u,1,'#b8605c');}
      box(x+round(w/2)-9,y-13,18,16,3,edge);rect(x+round(w/2)-6,y-10,12,12,lit?'#ffd68a':'#8b7aa3');rect(x+round(w/2),y-10,1,12,edge);
    }else if(kind%3===1){ // Flat roof with a water tank.
      rect(x-3,y-4,w+6,8,edge);rect(x-1,y-2,w+2,3,rim);const a=x+round(w*.24);
      for(const d of [-7,6])rect(a+d,y-10,2,8,edge);box(a-10,y-28,21,20,3,edge);box(a-8,y-24,17,14,2,'#a56a55');for(let i=-5;i<8;i+=4)rect(a+i,y-24,1,14,'#7a4549');poly(edge,a-12,y-26,a,y-36,a+13,y-26);
      rect(x+w-17,y-19,2,16,edge);rect(x+w-22,y-17,12,1,edge);rect(x+w-20,y-13,8,1,edge);
    }else{ // Stepped gable.
      for(let i=0;i<4;i++){const q=round(w*(.12*(i+1)));rect(x+q-2,y-7*(i+1),w-2*q+4,8,edge);rect(x+q,y-7*(i+1)+2,w-2*q,7,wall);rect(x+q,y-7*(i+1)+2,w-2*q,1,rim);}
      oval(x+w/2,y-10,5,5,edge);oval(x+w/2,y-10,3,3,lit?'#ffd68a':'#8b7aa3');rect(x-2,y,w+4,4,edge);rect(x,y+1,w,2,rim);
    }
    // Flats: frame, sill, curtains and the odd flower box.
    for(let v=y+10;v<176-shop-17;v+=22)for(let i=0;i<cols;i++){
      const u=round(x+gap+(11+gap)*i),on=r()<(lit?.5:.35),glass=on?'#ffd68a':lit?'#44507e':'#75628c';
      rect(u-1,v-1,13,16,edge);rect(u+1,v+1,9,12,glass);rect(u+1,v+1,9,3,on?'#fff0b8':lit?'#5a6795':'#a47e98');
      rect(u+5,v+1,1,12,edge);rect(u+1,v+7,9,1,edge);if(r()<.4){rect(u+1,v+1,2,9,'#d9707a');rect(u+8,v+1,2,9,'#d9707a');}
      rect(u-2,v+14,15,2,rim);
      if(r()<.3){rect(u-1,v+11,13,4,'#8a4549');for(let k=0;k<5;k++)rect(u+k*3-1,v+9+k%2,2,3,k%2?'#4f8c78':'#f08aa0');}
    }
    // Shop front under a striped awning.
    const top=176-shop,awn=[['#d9574f','#fff1cb'],['#3f8f86','#fff1cb'],['#e09a45','#7d3d50'],['#7a5aa0','#ffd9c0']][kind%4];
    rect(x+2,top,w-4,shop,shade);rect(x+2,top,w-4,2,rim);
    const door=kind%2?x+w-24:x+8,wx=kind%2?x+7:x+27,ww=w-37;
    rect(door,top+13,16,25,edge);rect(door+2,top+15,12,23,'#7a3f4c');rect(door+4,top+17,8,11,lit?'#ffd68a':'#d8a08c');rect(door+11,top+30,2,2,gold);
    rect(wx,top+13,ww,19,edge);rect(wx+2,top+15,ww-4,15,lit?'#ffcf82':'#e6b08e');rect(wx+2,top+15,ww-4,3,lit?'#fff0b8':'#ffd7a8');
    for(let i=wx+5;i<wx+ww-6;i+=7){const q=3+Math.floor(r()*6);rect(i,top+30-q,5,q,['#a84a58','#3f7f78','#7a5aa0','#c97f45'][Math.floor(r()*4)]);}
    rect(wx-1,top+32,ww+2,3,edge);
    for(let i=0;i<w-8;i+=6){const c=awn[(i/6)%2];rect(x+4+i,top+4,Math.min(6,w-8-i),8,c);rect(x+5+i,top+12,Math.min(4,w-9-i),2,c);}
    rect(x+3,top+3,w-6,1,edge);rect(x+4,top+14,w-8,1,'#17142c70');
    shopSign(kind%5,x+round(w/2),top-1);
  }

  // Everyday street. No interview offices here, only the city living its life.
  const streetW=1160;
  const avenue=wet=>once('avenue'+wet,streetW,270,()=>{
    const r=rng(618),foliage=wet?leaf.night:leaf.dawn;
    for(let x=0,i=0;x<790;i++){
      const w=[74,88,66,96,70,82][i%6],h=[104,82,126,92,114,76][i%6];
      house(x,w,h,[0,3,2,1,4,5][i%6],i,r,wet);x+=w+[2,16,1,14,3,18][i%6];
    }
    // Lower roofs fill the gaps between the houses.
    ctx.globalCompositeOperation='destination-over';
    for(let x=0;x<800;x+=26){const h=round(44+r()*30);rect(x,174-h,26,1,'#c98f9a');rect(x+21,174-h,5,h,'#4d3b66');rect(x,174-h,26,h,'#614a78');}
    ctx.globalCompositeOperation='source-over';
    for(const [x,s] of [[172,17],[350,18],[526,16],[704,18],[812,24],[858,20],[904,26]])tree(x,177,s,foliage);
    // Park fence and the red gate at the end of the street.
    for(let x=770;x<streetW;x+=9){rect(x,150,3,26,edge);rect(x+1,148,1,26,'#8f5a5c');}
    rect(770,153,390,3,edge);rect(770,168,390,3,edge);
    for(const [x,s] of [[1010,22],[1066,28],[1120,20]])tree(x,177,s,wet?leaf.nightBlossom:leaf.blossom);
    // Tinted by the weather, before the ground is laid.
    ctx.globalCompositeOperation='source-atop';
    if(wet){rect(0,0,streetW,270,'#1c2c5cb0');}
    else{const g=ctx.createLinearGradient(0,20,0,174);g.addColorStop(0,'#ff9a7a14');g.addColorStop(1,'#ff8f7a3a');rect(0,0,streetW,174,g);}
    ctx.globalCompositeOperation='source-over';
    if(wet)for(let x=40;x<790;x+=92)glow(x,158,38,'#ffb25e',.45);
    // Red gate.
    rect(938,96,9,80,edge);rect(940,96,5,79,wet?'#a8434f':'#cf4f49');rect(1000,96,9,80,edge);rect(1002,96,5,79,wet?'#a8434f':'#cf4f49');
    box(922,84,103,11,3,edge);rect(925,86,97,6,wet?'#b8504f':'#e0614e');rect(925,86,97,1,'#ffc383');rect(934,104,79,7,edge);rect(936,105,75,4,wet?'#a8434f':'#cf4f49');
    for(const x of [931,1016]){box(x-6,112,13,18,4,edge);box(x-4,114,9,14,3,'#ff7a45');rect(x-1,115,3,11,'#ffe09a');if(wet)glow(x,121,42,'#ff9145',.9);}
  });
  function ground(scroll,wet){
    const [far,road,near,lip,seam]=wet?['#35406c','#1f2747','#2c3761','#5f76a8','#222b50']:['#a2647a','#4a385c','#c57f70','#ffc78d','#9c5b62'];
    rect(0,174,480,8,far);rect(0,174,480,1,lip);rect(0,181,480,2,edge);
    rect(0,183,480,21,road);
    for(let x=-round(scroll*.72)%64;x<480;x+=64)rect(x,193,30,2,wet?'#5a6793':'#d99a86');
    rect(0,204,480,3,edge);rect(0,206,480,64,near);rect(0,206,480,2,lip);
    // Joints meet at one vanishing point and pass with the runner's shoes.
    const step=58,offset=scroll%step;
    for(let x=-10*step;x<=18*step;x+=step){
      const u=x-offset;line(240+(u-240)*.86,208,240+(u-240)*1.34,269,seam,1);
    }
    rect(0,222,480,1,seam);rect(0,244,480,1,seam);
    if(wet)for(let i=0;i<46;i++){
      const w=6+i*37%26,y=209+i*29%58,x=((i*97-scroll*1.05)%540+540)%540-40;
      rect(x,y,w,1,i%5?'#5870a670':'#ffb77a55');
    }
  }
  const cloudySky=()=>once('cloudy',480,200,()=>{
    wash(0,180,'#151c3c','#2a3767','#4a5686','#6d6c98');
    const r=rng(47);
    for(let i=0;i<34;i++){const x=r()*520-30,y=r()*92;box(x,y,40+r()*70,5+r()*6,3,i%3?'#22305c80':'#5a659a50');}
    for(let layer=0;layer<2;layer++)for(let x=-6;x<480;){
      const w=round(16+r()*24),h=round(38+r()*62-layer*16);
      rect(x,176-h,w,h,layer?'#25305a':'#34406f');
      for(let v=182-h;v<170;v+=7)for(let u=x+3;u<x+w-3;u+=5)if(r()<.22)rect(u,v,2,3,r()<.5?'#f0b27c':'#7d8fc4');
      x+=w+1;
    }
  });
  function street(scroll,wet){
    if(wet)ctx.drawImage(cloudySky(),0,0);
    ctx.drawImage(avenue(wet),-round(scroll*.46),0);
    ground(scroll,wet);
    // Lamp posts on the near kerb move with the pavement.
    for(let x=60;x<1400;x+=310){const u=round(x-scroll);if(u>-40&&u<520)streetLamp(u,209,140,wet);}
  }

  // Bus at the kerb, drawn at the actor's own scale.
  function busStop(t){
    Morning.vista(-90,false);
    rect(0,166,480,38,'#4a385c');rect(0,166,480,2,'#ffab86');
    ctx.drawImage(once('stopBus',480,270,()=>{
      oval(118,201,164,5,'#120f2aa0');
      box(-30,26,300,166,13,edge);box(-28,28,295,162,11,'#c53f44');
      box(-28,28,295,104,11,'#ffcb7a');rect(-28,38,293,2,cream);rect(-28,122,295,8,'#ffb662');rect(-28,130,295,3,'#fff0b4');
      rect(-28,133,295,26,'#e0523f');rect(-28,159,295,29,'#a83642');rect(-28,159,295,2,'#ff8d60');rect(-28,183,295,6,'#4c2340');
      box(20,18,96,10,3,edge);rect(23,20,90,6,'#c57560');rect(23,20,90,1,cream);
      // Side windows.
      for(const x of [-24,36,96]){
        box(x,46,54,66,5,edge);box(x+3,49,48,60,3,'#5e4a74');rect(x+3,49,48,14,'#a96b80');rect(x+3,66,48,2,'#43345b');
        poly('#ffe1b83c',x+12,109,x+34,49,x+42,49,x+20,109);
        oval(x+20,90,8,9,'#2f2444');box(x+8,99,25,10,4,'#2f2444');rect(x+3,105,48,4,'#2f2444');rect(x,111,54,2,'#fff0b4');
      }
      // Windscreen, mirror and headlight.
      box(232,44,34,72,6,edge);box(235,47,31,66,4,'#6b5480');rect(235,47,31,16,'#b9778a');poly('#ffe1b855',240,113,256,47,263,47,247,113);
      path(edge,3,266,50,276,50,276,60);box(271,58,10,22,3,edge);rect(273,60,6,17,'#8d6a88');
      box(246,140,20,15,4,edge);box(248,142,17,11,3,'#fff6c8');box(238,168,36,14,4,edge);rect(240,170,32,4,'#e7a98d');
      // Wheels in open arches.
      for(const x of [54,236]){
        oval(x,190,31,31,edge);rect(x-32,192,64,40,edge);ctx.clearRect(x-33,204,67,30);
        oval(x,183,23,21,'#2b2340');oval(x,183,15,14,edge);oval(x,183,13,12,'#d99b83');oval(x,183,8,8,'#7c627c');oval(x,183,4,4,'#ffc58f');
        for(let i=0;i<6;i++)rect(x-1+round(10*Math.cos(i*1.047)),182+round(9*Math.sin(i*1.047)),2,2,edge);
      }
      // Lit doorway.
      box(157,40,68,152,4,edge);rect(161,44,60,142,'#ffbf77');rect(161,44,60,60,'#ffd999');rect(161,120,60,54,'#c77a62');
      rect(161,172,60,4,'#7d4256');rect(161,176,60,12,'#53314d');rect(161,176,60,2,gold);
      rect(172,44,3,132,'#a35a4c');rect(208,44,3,132,'#a35a4c');
    }),0,0);
    // Two folding leaves.
    const open=between(t,60,520);
    for(const side of [-1,1]){
      const w=round(30-21*open),x=side<0?-30:30-w;
      rect(191+x,44,w,142,edge);rect(191+x+2,46,Math.max(1,w-4),138,'#a65064');
      if(w>9){rect(191+x+4,52,w-8,92,'#5e4a74');poly('#ffe1b83c',191+x+4,120,191+x+w-4,80,191+x+w-4,96,191+x+4,136);}
      else rect(191+x+4,52,Math.max(1,w-8),92,'#ffd999');
    }
    rect(0,204,480,3,edge);rect(0,206,480,64,'#c57f70');rect(0,206,480,2,'#ffc78d');
    for(let x=-240;x<760;x+=58)line(240+(x-240)*.86,208,240+(x-240)*1.34,269,'#9c5b62',1);
    rect(0,222,480,1,'#9c5b62');rect(0,244,480,1,'#9c5b62');
    glow(258,148,54,'#ffd487',.6);
    // Station clock stands on its own, clear of the bus.
    rect(327,74,8,134,edge);rect(329,74,2,132,'#8a7496');box(319,203,24,8,3,edge);rect(321,205,20,2,'#8a7496');
    box(292,40,78,37,5,edge);box(294,42,74,33,4,'#b5707a');box(297,45,68,27,2,'#1a1530');
    label(t%1000<520?'08:57':'08 57',331,51,'#ffc65b',2,'center',1);glow(331,58,58,'#ff8a3d',.5,.6);
  }

  // One-point corridor. Walls, skirting and floor meet on the same edges.
  function corridor(){
    const l=138,r=342,top=20,floor=178;
    rect(0,0,480,270,edge);
    poly('#2b203c',0,-56,l,top,r,top,480,-56);
    for(const s of [-1,1]){
      const X=u=>240+s*u;
      // Side wall and its boards.
      const wall=(a,b,c,d,color)=>poly(color,X(a),b[0],X(c),d[0],X(c),d[1],X(a),b[1]);
      wall(240,[-56,272],102,[top,floor],'#4a3052');
      wall(240,[150,272],102,[118,floor],'#3b2546');
      wall(240,[146,151],102,[116,118],'#c27357');
      wall(240,[258,272],102,[floor-7,floor],'#6e3d55');
      for(let i=0;i<5;i++){
        const u=112+i*i*7+i*6,k=(u-102)/138,y0=top-k*76,y1=floor+k*94;
        rect(X(u),y0,2,y1-y0,'#33213f');
      }
      // Framed notices along the wall.
      const k0=.26,k1=.62,xa=X(102+138*k0),xb=X(102+138*k1);
      poly(edge,xa,58-k0*30,xb,58-k1*30,xb,100+k1*16,xa,100+k0*16);
      poly('#a85c55',xa+s*2,61-k0*30,xb-s*2,61-k1*30,xb-s*2,97+k1*16,xa+s*2,97+k0*16);
      poly('#5a3350',xa+s*5,65-k0*30,xb-s*5,65-k1*30,xb-s*5,93+k1*16,xa+s*5,93+k0*16);
    }
    poly('#7b4654',l,floor,r,floor,482,272,-2,272);
    // Floorboards stay between the skirting boards.
    for(let k=.05;k<1.02;k*=1.62){const y=floor+94*k,x=138-138*k;rect(x,y,480-2*x,1,'#5d3347');}
    for(let i=-5;i<=5;i++)line(240+i*20,floor,240+i*47,270,'#663a4b',1);
    poly('#a33d4c',200,floor,280,floor,336,272,144,272);poly('#c4545a',206,floor,274,floor,324,272,156,272);
    for(const s of [-1,1])line(240+s*36,floor,240+s*88,270,'#ffb26b',1);
    rect(l,top,r-l,floor-top,'#5b3a5c');rect(l,118,r-l,floor-118,'#462c4b');rect(l,116,r-l,3,'#c27357');rect(l,floor-6,r-l,6,'#6e3d55');
    rect(l,top,r-l,3,'#7d4b62');
    for(const x of [156,324]){box(x-5,74,11,26,3,edge);box(x-3,76,7,20,2,'#ffcf7c');rect(x-2,77,3,17,cream);rect(x-7,97,15,4,edge);glow(x,84,64,'#ffa245',.8);}
    box(178,26,124,152,4,edge);rect(181,29,118,149,'#c46d52');rect(181,29,118,2,'#ffbd80');rect(185,33,110,145,edge);
  }

  // The tea house stands in the park, between the pond and the plum trees.
  const park=night=>once('park'+night,480,270,()=>{
    if(night)wash(0,170,'#141a3a','#28346a','#5a5488','#9a6a8c');
    else wash(0,170,'#5b6fae','#c48ab0','#ffb092','#ffe3a8');
    const r=rng(911),foliage=night?leaf.night:leaf.dawn,pink=night?leaf.nightBlossom:leaf.blossom;
    if(night){for(let i=0;i<40;i++)rect(r()*480,r()*80,1,1,'#d9defa88');}
    else{oval(84,84,22,22,'#fff3bd');glow(84,84,110,'#ffc070',.8);}
    for(let i=0;i<22;i++)box(r()*500-30,14+r()*78,30+r()*60,3,1,night?'#6d6a9c30':'#fff2d860');
    // Distant city keeps the park inside the map's skyline.
    for(let x=-5;x<480;){const w=round(14+r()*20),h=round(26+r()*52);rect(x,160-h,w,h,night?'#333c6b':'#b87b9c');
      for(let v=165-h;v<150;v+=7)for(let u=x+3;u<x+w-3;u+=5)if(r()<.25)rect(u,v,2,3,night?'#f0b27c':'#ffe6b4');x+=w+1;}
    // A ragged hedge line behind the lawn.
    for(let x=-10;x<500;x+=17){const h=round(12+r()*10);oval(x,158,16,h,edge);oval(x,159,15,h-1,foliage[0]);oval(x-2,155,10,round(h*.55),foliage[1]);}
    rect(0,162,480,108,night?'#1f4049':'#4c8468');rect(0,162,480,2,night?'#3b6a63':'#9cc07c');
    for(let i=0;i<330;i++){const y=165+r()*105;rect(r()*480,y,2+r()*4,1,i%3?(night?'#2c5757':'#6aa274'):(night?'#16313f':'#3a6c5c'));}
    // Winding gravel path from the foreground to the steps.
    const middle=y=>262-round(46*((y-190)/80)**1.35)*(y>190?1:0),half=y=>round(24+(y-188)*.72);
    for(let y=188;y<270;y++){const m=middle(y),w=half(y);rect(m-w-2,y,2*w+4,1,night?'#152b38':'#3a5c54');rect(m-w,y,2*w,1,night?'#5b5870':'#d9b190');}
    for(let i=0;i<170;i++){const y=190+r()*80,w=half(y);rect(middle(y)+(r()*2-1)*(w-4),y,2+r()*5,1,i%2?(night?'#76708a':'#f1cfa6'):(night?'#454560':'#b88c78'));}
    // Pond with the arched red bridge on the left.
    for(const [n,c] of [[5,edge],[3,night?'#6d8a86':'#d6cfa8'],[0,night?'#24466f':'#5fa5ae']]){oval(62,204,86+n,20+n,c);oval(20,222,70+n,22+n,c);}
    for(let i=0;i<48;i++)rect(r()*130-10,190+r()*42,4+r()*12,1,night?'#5a7fae90':'#c8ecdf');
    if(night)for(let i=0;i<9;i++)rect(96+r()*20,194+i*3,8,1,'#ffb26c80');
    for(let x=-26;x<=156;x++){
      const u=(x-65)/91,h=round(26*(1-u*u));
      rect(x,204-h,1,9,edge);rect(x,205-h,1,6,night?'#a34a4c':'#d8674f');rect(x,205-h,1,1,'#ffb783');
      rect(x,188-h,1,4,edge);rect(x,189-h,1,2,night?'#b8504f':'#ef7a58');
      if((x+26)%15<3||x>153)rect(x,186-h,1,20,(x+26)%15===1||x===155?(night?'#b8504f':'#ef7a58'):edge);
    }
    for(const [x,y] of [[24,226],[72,216],[104,208]]){oval(x,y,8,3,night?'#1c4b4e':'#3f8465');oval(x,y-1,6,2,night?'#3b7566':'#73b377');if(x!==72){oval(x+1,y-4,3,2,'#ff9bb0');rect(x,y-5,2,1,cream);}}
    tree(148,176,24,pink);tree(400,182,30,pink);tree(446,196,38,foliage);tree(374,172,19,foliage);
    Facades.drawTea(268,196,night);
    if(night)for(const [x,y,s] of [[268,158,72],[196,166,42],[340,166,42],[158,146,34],[378,146,34],[268,20,42]])glow(x,y,s,'#ffab52',.55);
    // Stone lanterns by the path.
    for(const [x,y] of [[153,230],[342,216]]){
      oval(x,y+1,12,3,'#120f2a77');rect(x-7,y-4,15,5,edge);rect(x-6,y-3,13,2,'#8d8ba0');rect(x-3,y-16,7,12,edge);rect(x-2,y-16,4,12,'#767890');
      box(x-8,y-29,17,14,2,edge);rect(x-6,y-27,13,10,'#8d8ba0');rect(x-3,y-26,7,8,night?'#ffd888':'#6d5866');
      poly(edge,x-13,y-28,x-5,y-37,x+6,y-37,x+14,y-28);poly('#a5a3b2',x-9,y-30,x-4,y-35,x+5,y-35,x+10,y-30);
      if(night)glow(x,y-22,46,'#ffb45c',.9);
    }
    // Shrubs frame the bottom corners.
    for(const [x,y,s,c] of [[-4,264,30,foliage],[38,272,24,pink],[470,262,36,foliage],[424,274,26,pink]]){
      for(const [n,k] of [[2,edge],[0,c[0]]])for(const [a,b,q] of [[-.6,0,.6],[.6,0,.6],[0,-.4,.75]])oval(round(x+a*s),round(y+b*s),round(q*s)+n,round(q*s*.8)+n,k);
      for(let i=0;i<s*2.4;i++)rect(x+(r()*2-1)*s*1.05,y-r()*s*.9,3,2,c[1+Math.floor(r()*2.4)]);
    }
  });
  function petals(t,night){
    for(let i=0;i<17;i++){
      const u=((t+i*613)%5200)/5200;
      rect(round((i*67+u*120+8*Math.sin(u*14+i))%500-10),round(60+u*170+(i*31)%30),i%3?3:2,2,night?'#c8779a':i%2?'#ffb7c0':'#ef86a4');
    }
  }
  // Tea room without loose props. The low table is a separate front layer.
  const room=()=>once('room',640,270,()=>{at(320,111,TeaRoom.backdrop);rect(0,151,640,119,'#2a1c30');
    for(let y=214;y<270;y+=14){rect(0,y,640,13,'#3a2839');rect(0,y,640,1,'#553443');for(let x=y*7%51;x<640;x+=51)rect(x,y,1,13,'#251d30');}});
  const table=()=>once('table',480,270,()=>{
    const r=rng(1206);
    for(const x of [58,404]){rect(x,212,20,34,edge);rect(x+3,212,14,31,'#4a2c39');}
    box(28,152,424,74,6,edge);box(31,155,418,68,4,'#4a2c39');rect(31,208,418,13,'#5e3440');
    for(let x=44;x<440;x+=33)rect(x,211,22,7,'#4f2b39');
    box(31,155,418,53,4,'#7b4447');rect(36,156,408,2,'#b06a56');rect(31,206,418,3,'#a65a4d');
    for(let i=0;i<170;i++)rect(38+r()*390,159+r()*46,6+r()*24,1,i%2?'#ee96562c':'#3c203330');
    glow(150,176,110,'#e8803a',.3,.36);glow(330,176,110,'#e8803a',.3,.36);
  });
  return {avenue,street,busStop,corridor,park,petals,room,table,once};
})();
