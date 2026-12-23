'use strict';

// The pictures behind the sketches: the handshake, the desk, the agency, the first task
// (hiring-work.js) and the evening some time later. Each one is 480 × 270 with a margin of
// 80 on both sides, and everything that matters stays between x 117 and 363.
const HiringArt=(()=>{
  const {halo}=CityPaint,{margin}=Workplaces;
  const night='#17142c',wide=480+2*margin;

  // ---------- 1. The boss has come round the desk ----------
  function trousers(x,y,w,c,shine){
    at(x,0,()=>{
      poly(night,-w,y,w,y,w+3,272,2,272,0,y+34,-2,272,-w-3,272);
      poly(c,-w+3,y,w-3,y,w,272,4,272,1,y+22,-1,y+22,-4,272,-w,272);
      both(()=>line(-round(w*.55),y+12,-round(w*.62),272,shine));
    });
  }
  function skirt(x,y,c,shine){
    at(x,0,()=>{
      poly(night,-47,y,47,y,66,272,-66,272);poly(c,-44,y,44,y,63,272,-63,272);
      for(const [a,b] of [[-26,-40],[-9,-13],[9,14],[26,41]])line(a,y+6,b,272,shine);
      both(()=>path('#d9914b',2,-50,y+22,-26,y+27,0,y+28));
    });
  }
  // The lower half of the hero's coat. The portrait itself ends at the chest.
  function coat(n){
    const [dark,cloth,light]=DayCast.suit(n)||['#1b4355','#307875','#6cb39c'];
    poly(night,-37,56,37,56,39,95,4,100,0,93,-4,100,-39,95);
    poly(cloth,-34,56,34,56,36,92,6,97,1,66,-1,66,-6,97,-36,92);
    poly(dark,17,56,34,56,36,92,24,94);rect(0,64,1,29,night);
    both(()=>{rect(-30,81,15,3,night);rect(-30,81,15,1,light);});
    oval(-5,84,2,2,'#e9b45c');
  }
  // The hero's hand is nearer to us. The boss's hand comes from the right, behind it,
  // with the thumb over the top and the fingertips showing below.
  function bossHand(id){
    const [hi,skin,shade]=materials[id];
    if(id===1){
      oval(4,0,18,17,ink);oval(4,-1,16,15,shade);oval(4,-2,16,14,skin);oval(6,-8,10,6,hi);
      for(const x of [1,9])rect(x,-15,2,6,shade);
      return;
    }
    if(id===5){
      box(-10,-17,31,33,8,ink);box(-8,-15,27,29,7,'#57384a');box(-5,-14,21,6,3,'#8d6170');rect(-2,-13,11,1,'#c08e95');
      rect(-10,0,29,3,ink);return;
    }
    poly(ink,-8,-9,2,-13,19,-12,19,12,2,13,-8,11);
    poly(shade,-6,-7,3,-11,19,-10,19,10,3,11,-6,9);
    poly(skin,-6,-7,3,-11,19,-10,19,5,2,8,-6,6);rect(4,-10,13,2,hi);
  }
  function grip(id){
    const [hi,skin,shade]=materials[id],edge=night,palm='#e78060',lit='#ffc18a',rim='#ffe0a5';
    if(id!==1&&id!==5)for(const [x,y] of [[-9,8],[-3,10],[3,10]]){
      box(x-3,y-3,8,9,3,ink);box(x-2,y-2,6,7,2,shade);box(x-2,y-2,5,5,2,skin);rect(x-1,y+2,2,1,hi);
    }
    box(-15,-10,20,21,6,edge);box(-14,-8,17,17,5,palm);box(-14,-8,16,13,4,lit);rect(-10,-7,9,1,rim);
    for(const [i,w] of [14,16,15,11].entries()){
      const y=-10+i*5;
      box(-1,y,w+2,7,3,edge);box(-1,y+1,w,5,2,palm);box(-1,y+1,w,4,2,lit);rect(w-5,y+2,3,1,rim);
    }
    if(id===1||id===5)return;
    poly(ink,14,-15,2,-17,-9,-14,-11,-10,-8,-7,4,-8,14,-6);
    poly(shade,14,-13,2,-15,-8,-12,-8,-9,4,-10,14,-8);
    poly(skin,14,-13,2,-15,-8,-12,-7,-10,4,-11,14,-10);rect(-6,-13,6,1,hi);
  }
  function handshake(job){
    const id=job.art,n=job.index+1,k=.72,[hx,hy,bx,by,cx,cy]=[168,100,302,92,208,172];
    const [dark,cloth,light]=suits[id];
    floorArt(id);floorDetail(id,1300,2);
    halo(cx,cy-34,118,'#ffe2a0',.42);
    if(id===1)at(bx,34,()=>tabbyTail(1300,3,{reach:0}));
    if(id===4)skirt(bx,196,dark,cloth);else trousers(bx,196,44,dark,cloth);
    // His other hand rests behind his back.
    at(bx,0,()=>{shoulder(id,-47,by+32,-67,by+70);sleeve(id,-67,by+70,-38,by+99);},true);
    at(bx,by,()=>{
      if(id===6)cape(false,1300);
      torso(id,40,3,1300,false);if(id>=4)costume(id,1300,3);
    });
    trousers(hx,188,25,'#2a2745','#3b3a5c');
    at(hx,hy,()=>{
      at(0,0,()=>{
        DayCast.sleeve(k,[-52,102],[-50,136],DayCast.suit(n));
        box(-44,93,16,19,6,night);box(-42,95,12,15,5,'#e78060');box(-42,95,11,13,4,'#ffc18a');
        for(const x of [-39,-36,-33])rect(x,103,1,6,'#d8785c');
      },true);
      coat(n);
      ctx.save();ctx.beginPath();ctx.rect(-70,-90,140,158);ctx.clip();DayCast.bust(n,k,{build:.25,look:3});ctx.restore();
    });
    at(bx,by,()=>bossHead(id,3,false,false,true,true,756,{}));
    at(bx,0,()=>{shoulder(id,-47,by+32,-53,by+73);sleeve(id,-53,by+73,cx-bx+20,cy);});
    at(cx,cy,()=>bossHand(id));
    at(hx+4,hy,()=>DayCast.sleeve(k,[-32,107],[(cx-hx-17)/k,(cy-hy)/k],DayCast.suit(n)));
    at(cx,cy,()=>grip(id));
    for(const [x,y,s] of [[122,58,3],[136,42,2],[346,34,3],[362,52,2],[236,44,2],[240,62,3]])spark(x,y,'#ffef9e',s);
  }
  // ---------- 3. The agency ----------
  function house(job){
    Commute.facade(job);Commute.doors(1500,job);
    // Morning light falls out of the open door on the pavement.
    halo(240,206,92,'#ffd28a',.5,.3);
    DayCast.dress(job.index+1);
    DayCast.side(196,218,1200,{amount:0,mood:'calm',look:3,carry:true,wave:1});
    DayCast.dress(0);
  }
  // ---------- 4. Some time later ----------
  // What he is thinking about: the next building on the map, or the click it all began with.
  const thoughts=new Map();
  function thought(next){
    if(!thoughts.has(next)){
      const image=Landmarks.image(next),k=Math.min(.84,58/towerHeights[next]);
      thoughts.set(next,DayCast.reduce(image,round(image.width*k),round(image.height*k)));
    }
    return thoughts.get(next);
  }
  function cloud(x,y,c,d){
    for(const [dx,dy,rx,ry] of [[-26,8,20,20],[-24,-10,20,17],[0,-17,25,17],[25,-9,20,18],[27,10,19,19],[0,16,27,19],[0,0,30,22]])
      oval(x+dx,y+dy,rx+d,ry+d,c);
  }
  function later(job,next){
    Workplaces.draw(job.art,1300,{rank:job.index+1,evening:true,thinking:true});
    const x=316,y=60,sky='#fff6dc';
    for(const [dx,dy,r] of [[-29,35,5],[-35,46,3]]){oval(x+dx,y+dy,r+2,r+2,night);oval(x+dx,y+dy,r,r,sky);}
    cloud(x,y,night,3);cloud(x,y,sky,0);cloud(x-1,y-2,'#fffdf0',-3);
    if(next){
      const small=thought(next),k=small.width/Landmarks.image(next).width;
      oval(x,y+28,30,4,'#e9cfa0');
      ctx.drawImage(small,round(x-68*k),round(y+29-234*k));
    }else{
      at(x-8,y-14,()=>{
        poly(night,-3,-5,24,15,13,17,20,31,12,35,5,21,-3,28);poly('#fffdf0',0,1,17,13,8,15,15,29,12,31,5,17,0,22);
      });
      for(const [a,b,c,d] of [[-20,-26,-26,-32],[-8,-30,-8,-38],[4,-25,10,-31],[-24,-14,-33,-14]])line(x+a,y+b,x+c,y+d,'#ef7f5a',2);
    }
  }
  function paint(kind,job,next){
    if(kind==='hands')handshake(job);
    else if(kind==='desk')Workplaces.draw(job.art,1300,{rank:job.index+1});
    else if(kind==='house')house(job);
    else if(kind==='work')HiringWork.draw(job);
    else later(job,next);
  }

  // ---------- From a picture to a page of the sketchbook ----------
  // Pencil: a contour where the brightness jumps, hatching where it is dark. Paint: the
  // colours of the picture, laid in broad strokes that stop short of the pencil frame.
  const page=[246,232,201],graphite=[[70,60,92],[122,110,136],[177,163,166]];
  const hash=(a,b=0)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v);};
  function sketch(kind,job,next,x,y,w,h){
    const source=Object.assign(document.createElement('canvas'),{width:w,height:h}),previous=ctx;
    ctx=source.getContext('2d',{willReadFrequently:true});ctx.imageSmoothingEnabled=false;ctx.translate(-x,-y);
    try{paint(kind,job,next);}finally{ctx=previous;}
    const src=source.getContext('2d').getImageData(0,0,w,h).data,n=w*h;
    const light=new Float32Array(n),bins=new Uint32Array(256);
    for(let i=0;i<n;i++){
      light[i]=.3*src[i*4]+.59*src[i*4+1]+.11*src[i*4+2];bins[light[i]|0]++;
    }
    // Night scenes keep white paper too: the tone is stretched between their own extremes.
    const level=share=>{let sum=0;for(let v=0;v<256;v++)if((sum+=bins[v])>=share*n)return v;return 255;};
    const low=level(.04),high=Math.max(low+40,level(.93));
    const lines=new Uint8Array(n*3),colors=new Uint8Array(n*3),drawn=new Float32Array(n),wet=new Float32Array(n);
    const rows=Math.ceil((h+w*.1)/9)+1,edge=Math.min(26,w*.052);
    for(let v=0,i=0;v<h;v++)for(let u=0;u<w;u++,i++){
      const l=light[i],grain=hash(u,v),fiber=(hash(u>>1,(v>>1)+90)-.5)*7;
      const around=Math.max(u?light[i-1]:l,u<w-1?light[i+1]:l,v?light[i-w]:l,v<h-1?light[i+w]:l)-l;
      const tone=1-Math.max(0,Math.min(1,(l-low)/(high-low)));
      let mark=around>62?0:around>30?1:around>15?2:-1;
      if(mark<0&&grain<.86){
        const d=(u+v)%5,e=(u-v+900)%6;
        if(tone>.84&&(d===0||e===0))mark=1;
        else if(tone>.62&&d===0)mark=1;
        else if(tone>.4&&(u+v)%8===0)mark=2;
      }
      const o=mark<0?page:graphite[mark];
      // Strokes run across the sheet with a slight tilt, each one ends where it likes.
      const slope=v+u*.1,row=Math.floor(slope/9),within=slope-row*9;
      const left=4+edge*hash(row,1),right=4+edge*hash(row,2),shaky=2*hash(v,row);
      const reach=Math.min(u-left-shaky,w-1-u-right-shaky,v-3-3*hash(u>>3,3),h-1-v-4-3*hash(u>>3,4));
      const covered=reach>=0&&!(within<1&&reach<34*hash(row,5));
      const rim=covered&&reach<1.6?.8:1;
      for(let k=0;k<3;k++){
        lines[i*3+k]=o[k]+fiber;
        colors[i*3+k]=covered?Math.min(255,(src[i*4+k]*.93+page[k]*.07)*rim+fiber*.9):lines[i*3+k];
      }
      drawn[i]=.78*(u+v*.8)/(w+h*.8)+.22*hash(Math.floor((u-v)/5),7);
      wet[i]=.72*row/rows+.28*(row%2?1-u/w:u/w);
    }
    const result=Object.assign(document.createElement('canvas'),{width:w,height:h}),c=result.getContext('2d');
    const image=c.createImageData(w,h),d=image.data;
    let last=-1;
    // 0…1 draws the pencil lines, 1…2 lays the colours.
    function at(progress){
      progress=Math.max(0,Math.min(2,progress));
      if(progress===last)return result;
      last=progress;
      const pencil=progress*1.02,brush=(progress-1)*1.02;
      for(let i=0;i<n;i++){
        const from=wet[i]<brush?colors:drawn[i]<pencil?lines:null;
        for(let k=0;k<3;k++)d[i*4+k]=from?from[i*3+k]:page[k];
        d[i*4+3]=255;
      }
      c.putImageData(image,0,0);return result;
    }
    return {at};
  }
  return {paint,sketch,wide,margin};
})();
