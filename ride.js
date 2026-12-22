'use strict';

// Same close-up as the bus, seen through the different windows along each route.
const Ride=(()=>{
  const colors={
    tram:['#623956','#ae555e','#f6aa67','#fc9f83','#ffdf86'],
    taxi:['#3b2844','#914163','#ac6584','#482d68','#bc6192'],
    rail:['#242a51','#485e89','#83b9d4','#503e83','#f48985'],
    metro:['#203344','#31706d','#50d6bb','#13263e','#285a72'],
    nightCab:['#2d2037','#692e43','#bb8257','#202144','#765181'],
    shuttle:['#131831','#214870','#51d4ed','#0d1732','#2d668d']
  };
  function isCab(kind){return kind==='taxi'||kind==='nightCab';}
  function windowArt(kind){
    const [shade,mid,trim,sky,base]=colors[kind],car=isCab(kind);
    rect(-175,-315,853,860,shade);
    // Side window visible from the back seat, or full-width train window.
    const r=car?24:kind==='shuttle'?45:13;
    const x=car?62:10,w=car?299:453;
    box(x,14,w,149,r,ink);box(x+4,18,w-8,141,r,mid);box(x+7,21,w-14,135,r,trim);
    box(x+8,23,w-16,133,r,ink);
    const glass=ctx.createLinearGradient(0,27,0,153);
    glass.addColorStop(0,sky);glass.addColorStop(1,base);
    box(x+14,29,w-28,120,r-2,glass);
    const rand=rng(37);
    for(let i=0;i<93;i++)rect(103+rand()*235,34+rand()*60,1,1,paper);
    if(kind!=='metro'){
      const moon=kind==='rail'||kind==='tram'?351:151;
      oval(moon,70,19,19,creamColor(kind));
      if(kind==='taxi')oval(moon+6,65,17,17,sky);
      CityPaint.halo(moon,70,58,trim,.58);
    }
    if(car){
      for(const [a,b] of [[356,116],[478,114],[7,138]]){
        box(a,b-62,109,105,26,ink);box(a+4,b-58,101,96,23,mid);
        box(a+8,b-54,94,93,21,shade);box(a-18,b,144,220,24,ink);
        box(a-14,b+4,136,220,22,mid);box(a-8,b+10,123,210,20,shade);
        rect(a+12,b+23,2,126,mid);rect(a+90,b+23,2,126,mid);
      }
      if(kind==='taxi'){
        rect(291,4,35,6,ink);rect(294,5,29,2,trim);
      }else{
        for(let i=0;i<14;i++)rect(371+i*6,115,3,188,'#642b44');
        path('#d8965b',3,354,15,380,46,414,55,462,51,490,33);
      }
    }else{
      rect(-150,155,810,230,shade);rect(-140,154,800,4,trim);
      for(let a=-105;a<649;a+=77){
        box(a,138,78,156,14,ink);box(a+3,142,72,150,11,mid);
        rect(a+12,147,54,2,trim);rect(a+8,155,62,68,shade);
      }
      for(const a of [65,408]){
        rect(a-5,-244,12,655,ink);rect(a-2,-236,6,636,mid);rect(a,-228,2,624,trim);
      }
      if(kind==='metro'){
        box(79,11,304,26,5,ink);
        for(let j=0;j<8;j++){
          rect(101+j*37,23,37,2,mid);oval(101+j*37,23,4,4,j>4?mid:gold);
        }
      }
      if(kind==='tram'){
        rect(19,7,444,7,ink);rect(19,8,444,3,trim);
        for(const a of [86,386])rect(a,18,7,129,shade);
      }
      if(kind==='shuttle')rect(106,16,265,3,trim);
    }
  }
  function creamColor(k){return k==='tram'?'#fff8bd':k==='shuttle'?'#76e1ff':'#ffd6cf';}
  function passing(kind,t){
    const [shade,mid,trim]=colors[kind];
    const car=isCab(kind),speed={tram:21,taxi:24,rail:11,metro:4,nightCab:26,shuttle:18}[kind];
    ctx.save();ctx.beginPath();ctx.rect(car?91:73,33,car?235:329,car?115:102);ctx.clip();
    const rand=rng(42);
    if(kind==='metro'){
      for(let i=0;i<10;i++){
        const a=(i*120+t/2.5)%1200-110;
        rect(a,54,60,6,'#6699ad');rect(a+3,55,54,2,creamColor(kind));rect(a-12,32,8,111,ink);
        rect(a,84,88,4,trim);rect(a,89,72,2,'#ffffff41');
      }
    }else{
      for(let j=0;j<2;j++)for(let i=0;i<32;i++){
        const a=round(420-29*i+t/(speed*(j?1:2.7))),y=round(76+rand()*32+24*j);
        const c=j?shade:mid;
        rect(a,y,28,152-y,c);
        if(kind==='nightCab')poly(c,a,y+3,a+14,y-29,a+28,y+3);
        else rect(a+4,y-5,21,6,c);
        for(let m=0;m<4;m++)for(let v=0;v<3;v++)
          if(rand()<.6)rect(a+5+m*6,y+5+v*8,3,4,trim);
      }
      if(kind==='rail'||kind==='tram'){
        for(let i=0;i<7;i++){
          const x=369+t/(speed*.46)-i*171;
          rect(x,25,6,124,ink);line(x,55,x+85,147,shade,4);
        }
        rect(36,120,413,6,ink);
      }
      if(kind==='shuttle'){
        for(let i=0;i<24;i++){
          const x=(i*59+t/15)%550-28;
          oval(x,111+13*Math.cos(i),38,8,'#a9dfff6b');
        }
      }
      if(kind==='taxi')for(let i=0;i<43;i++){
        const y=(i*71+t/14)%145;
        const x=97+(i*53+y*.46)%242;
        line(x,y,x+2,y+6,'#b2d8ff82');
      }
    }
    poly('#f8f5ff1a',87,100,179,22,214,22,87,135);
    ctx.restore();
    if(kind==='tram'){
      for(const x of [139,329]){
        const d=round(5*Math.sin(t/285));
        line(x,10,x+d,34,ink,5);line(x+1,11,x+d+1,34,'#d8965b',3);
        oval(x+d+2,41,10,11,ink);oval(x+d+2,41,8,9,paper);oval(x+d+2,41,5,6,shade);
      }
    }
    if(kind==='taxi'){
      const d=5*Math.sin(t/370);
      line(308,6,308+d,49,ink,2);
      at(309+d,55,()=>{
        poly(ink,0,-12,10,0,0,14,-10,0);poly(gold,0,-9,7,0,0,10,-7,0);spark(0,0,paper,3);
      });
    }
    if(kind==='nightCab'){
      const y=round(49+2*Math.sin(t/267));
      box(374,y,26,37,4,ink);box(377,y+3,20,31,3,'#b76b44');
      rect(380,y+6,14,25,'#ffcf77');rect(385,y+6,3,25,ink);rect(377,y+19,20,2,ink);
      CityPaint.halo(385,y+18,37,'#ff873e',.59);
    }
    if(kind==='metro')oval(286,23,4,4,t%580<359?mint:mid);
  }
  function draw(kind,job,t,build=1){
    const bus=kind==='bus',cab=isCab(kind);
    if(bus)busMotion(t);else passing(kind,t);
    const bump=pulse(t,1510,1620,1640,1820);
    const k=kind==='shuttle'?.35:kind==='tram'?1.5:1;
    const sway=round(k*(3*Math.sin(t/247)+bump*2));
    const x=cab?217:kind==='rail'?208:240;
    const gaze=bus?undefined:(job.index%2?1:-1)*(3-6*between(t,510+job.index*90,705+job.index*90));
    at(x+sway,97+2*Math.cos(t/185)-5*bump*k,()=>Applicant.draw(job.index,t,{gaze,build}));
    if(cab){
      path(ink,15,116,64,141,115,209,208);path('#393151',10,119,67,144,118,212,211);
      path('#846789',1,120,70,145,121,208,205);
    }
    CityPaint.halo(143,96,106,bus?'#ffb562':colors[kind][2],.21);
  }
  return {paint:kind=>kind==='bus'?busInterior():windowArt(kind),draw};
})();
