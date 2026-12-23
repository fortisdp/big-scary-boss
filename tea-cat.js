'use strict';

// The window cat from First Day, now curled up on Li's reading table.
const TeaCat=(()=>{
  let touched=-Infinity,canvas;
  const edge='#1e172c',fur='#f48b3b',stripe='#bc4e2f',cream='#fff0c7';
  function face(blink=false,asleep=false){
    poly(ink,-15,-15,-6,-10,5,-10,15,-15,14,3,11,10,5,13,-6,13,-12,10,-15,4);
    poly('#f69341',-13,-12,-6,-8,6,-8,13,-12,12,3,9,8,4,11,-5,11,-11,8,-13,3);
    both(()=>{
      poly('#bf5353',-11,-9,-6,-6,-11,-3);
      rect(-12,-1,4,2,'#bb4e2d');rect(-12,3,3,2,'#bb4e2d');
      oval(-5,5,5,4,paper);
      if(asleep)path(ink,1,-9,0,-7,1,-5,1,-3,0);
      else if(blink)path(ink,2,-8,1,-6,-1,-4,1);
      else{oval(-6,0,2,3,ink);rect(-6,-2,1,2,paper);}
      rect(-11,3,3,1,'#f56d62');line(-10,5,-16,4,ink);line(-10,7,-15,8,ink);
    });
    poly('#bf5353',-3,-8,2,-8,0,-3);rect(-2,3,4,2,'#c24949');
    path(ink,1,-3,6,-2,7,0,5,2,7,3,6);
    rect(-5,11,11,2,'#d73c58');oval(0,13,2,2,gold);rect(0,12,1,1,paper);
  }

  // Coordinates are relative to the middle of the cushion.
  function spot({side,beside,span,desk,cy,height}){
    const gap=height-desk;
    // Under Li's words, at the far end of the table. The lowest screens have no room there.
    if(beside)return cy+height<134?null:{x:W-46,y:cy+Math.min(height-9,desk+44),size:.94};
    const size=side?Math.min(1.09,span/64,gap/44):Math.min(1.18,.94+Math.max(0,gap)/300);
    const x=side?round(span*.56+6):round(Math.max(span-159,40*size));
    const y=cy+Math.min(height-11,desk+44);
    return {x,y,size};
  }
  function pose(t,age,hot,still){
    const stroke=age<1100?pulse(age,0,210,600,1100)*(6+1.5*Math.sin(age/62)):0;
    const stretch=pulse(age,620,1480,1840,2610);
    const curl=pulse(age,2120,3140,9900,10800);
    if(still)return {lift:0,stretch:0,curl:0,blink:age<2300,breath:0,sway:0};
    return {
      lift:stroke+(hot&&age>10800?2:0),
      stretch,curl,blink:age<2850||t%4270<123,
      breath:Math.sin(t/472)*(1-curl)+Math.sin(t/725)*curl,sway:Math.sin(t/370)
    };
  }
  function cushion(){
    oval(0,5,34,5,'#170f27aa');
    oval(0,1,33,7,edge);oval(0,0,31,6,'#853649');
    oval(0,0,30,4,'#e48a55');oval(0,-1,30,4,'#bc5157');
    rect(-12,3,21,1,'#ffbf77');rect(-17,2,3,1,'#ffa86c');
    oval(0,-1,24,4,'#6c3045');
  }
  // One striped tail bends up on the stretch and wraps around the paws at rest.
  function tail({sway,stretch:s,curl:c}){
    const start=[17+2*s,-10-9*s],end=[25+sway*3-36*c*c,-20-s*14+sway*2+18*ease(1.7*c)];
    const points=[];
    for(let i=0;i<=28;i++){
      const u=i/28,v=1-u;
      const x=start[0]*v*v*v+3*v*v*u*34+3*v*u*u*(32-19*c)+end[0]*u*u*u;
      const y=start[1]*v*v*v+3*v*v*u*(-3-12*s)+3*v*u*u*(-21-20*s+25*c)+end[1]*u*u*u;
      points.push([round(x),round(y)]);
    }
    for(const r of [4,3])points.forEach(([x,y],i)=>{
      oval(x,y,r,r,r===4?edge:i>23?cream:Math.floor(i/5)%2?stripe:fur);
    });
  }
  function body(p){
    const {stretch:s,curl:c,breath:b,lift}=p;
    const x=round(7+3*s-4*c),y=round(-12-8*s+b);
    const headX=round(-9-5*s+3*c),headY=round(-20-lift+4*s+6*c+b);
    cushion();
    if(c<.35)tail(p);
    // The spine slopes down to the shoulders as the haunches rise.
    const shoulder=-8-4*s;
    for(const [r,col] of [[11,edge],[9,fur]]){
      poly(col,shoulder-4,-10-r,x-2,y-r,x+6,y+7,shoulder+1,0);
      oval(x,y,r+6,r+1,col);
      oval(shoulder,-10,r,r,col);
    }
    oval(x-2,y-3,12,6,'#ffa349');
    for(const i of [-5,0,5])path(stripe,2,x+i,y-9,x+i+2,y-6,x+i,y-4);
    const hip=round(x+6);
    // Keep a continuous rear leg between the hip and the planted paw.
    for(const [r,col] of [[8,edge],[6,'#dd6832']]){
      oval(hip,y+4,r,r,col);
      poly(col,hip-r,y+4,hip+r,y+4,hip+r-1,-3,hip-r,-3);
      oval(hip-1,-4,r-1,2+r/3,col);
    }
    oval(hip-1,y+4,5,4,'#fb963c');rect(hip-1,y+1,6,2,stripe);
    oval(hip-3,-3,5,3,cream);
    for(const i of [-1,1]){
      const reach=s*(i<0?12:10),a=round(shoulder+5*i),to=round(a-reach);
      const foot=i<0?-2:0;
      path(edge,10,a-5,-15,to-5,foot-7);
      oval(to,foot,6,4,edge);
      path(fur,7,a-3,-14,to-3,foot-6);
      oval(to,foot,4,2,cream);
      rect(to-1,foot,1,2,'#d9925d');
    }
    oval(headX,-12,7,6,cream);
    at(headX,headY,()=>face(p.blink,c>.55));
    if(c>=.35)tail(p);
  }
  function heart(x,y){
    at(x,y,()=>{
      poly(edge,-6,-3,-4,-5,-2,-5,0,-3,2,-5,4,-5,6,-3,6,0,0,6,-6,0);
      poly('#ff6272',-5,-3,-3,-4,0,-1,3,-4,5,-3,5,0,0,5,-5,0);
      rect(-4,-3,2,2,paper);
    });
  }
  function pet(){
    if(clock-touched<230)return;
    touched=clock;
    audio.purr();
    live.textContent='Рыжий кот довольно щурится и сворачивается клубочком.';
  }
  function leave(){
    touched=-Infinity;audio.stopPurr();
  }
  const active=()=>clock-touched<3160;
  function draw(place){
    if(!place)return;
    const {x,y,size}=place;
    const still=reduced.matches,t=still?1060:clock,age=clock-touched;
    const hot=hover==='petCat',p=pose(t,age,hot,still);
    if(!canvas)canvas=Object.assign(document.createElement('canvas'),{width:80,height:80});
    const prev=ctx;
    ctx=canvas.getContext('2d');ctx.clearRect(0,0,80,80);
    at(40,68,()=>{
      body(p);
      if(age<1680){
        const f=still?0:between(age,120,1680);
        heart(10+round(6*f),-40-round(16*f));
        if(!still&&age>340&&age<1290)spark(17,-37-17*f,gold,3);
      }else if(hot)spark(-25,-32,paper,3);
    });
    ctx=prev;ctx.imageSmoothingEnabled=false;
    ctx.drawImage(canvas,round(x-40*size),round(y-68*size),round(80*size),round(80*size));
    target('petCat','Погладить рыжего кота',round(x-35*size),round(y-41*size),
      round(70*size),round(50*size));
  }
  return {face,spot,pose,body,draw,active,pet,leave};
})();
