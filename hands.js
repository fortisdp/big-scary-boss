'use strict';

// Coordinates are relative to a seated character, mirrored on the second arm.
const materials=[
  ['#ffe6af','#ffae71','#d16849','#a4423c'],
  ['#ffe2a2','#ffa43f','#db6728','#aa4929'],
  ['#fff0c8','#ffb47c','#d87154','#9d4042'],
  ['#c7f9ed','#81b0c9','#467292','#2c445f']
];

function ease(x){
  x=Math.max(0,Math.min(1,x));
  return x*x*(3-2*x);
}
function between(t,a,b){return ease((t-a)/(b-a));}

// The elbow stays by the desk. Cross-sections along the forearm keep the
// cuff attached to the wrist as it comes up and turns towards the camera.
function sleeve(id,ex,ey,wx,wy){
  const dx=wx-ex,dy=wy-ey,len=Math.hypot(dx,dy)||1;
  const point=(s,h)=>[round(ex+dx*s-dy*h/len),round(ey+dy*s+dx*h/len)];
  const panel=(c,...p)=>poly(c,...p.flatMap(([s,h])=>point(s,h)));
  const suit=['#3c4a77','#553663','#226077','#384a68'][id];
  const edge=['#657bae','#97568b','#47979a','#7188ab'][id];
  const shade=['#282c51','#392342','#193852','#233152'][id];
  oval(ex,ey,14,14,ink);
  panel(ink,[0,-14],[.32,-15],[1,-11],[1.15,-6],[1.15,8],[1,12],[.22,14],[0,14]);
  oval(ex,ey,11,11,shade);
  panel(shade,[0,-11],[.29,-12],[.84,-9],[.84,10],[0,11]);
  panel(suit,[-.25,-6],[.1,-11],[.4,-11],[.77,-8],[.8,6],[.11,8],[-.32,4]);
  panel(edge,[-.27,-4],[.08,-11],[.34,-11],[.72,-8],[.34,-7],[.18,-8]);
  panel(shade,[.15,-1],[.3,-7],[.1,-5]);
  for(const n of [.04,.26]){
    const [x,y]=point(n,4);
    box(x-2,y-2,5,5,1,ink);rect(x-1,y-1,3,2,gold);
  }
  panel(ink,[.52,-12],[1,-11],[1,12],[.53,12],[.62,5],[.6,-5]);
  panel('#aaa8ce',[.64,-10],[1,-9],[1,9],[.65,10],[.73,3]);
  panel(paper,[.64,-10],[1,-9],[1,3],[.73,5]);
  const [x,y]=point(.79,1);
  rect(x-1,y-2,4,4,'#c07c3d');rect(x-1,y-2,3,2,gold);
}

// Tapered overlapping strokes for curled fingers. Draw each joint separately
// to retain crisp, stepped edges even when the fingers are in motion.
function strokeBone(x,y,u,v,r,color){
  const steps=Math.max(1,round(Math.max(Math.abs(x-u),Math.abs(y-v))/2));
  for(let j=0;j<=steps;j++)oval(round(x+(u-x)*j/steps),round(y+(v-y)*j/steps),r,r,color);
}
function restingHand(id,t,curl,side){
  const [light,base,shade,deep]=materials[id];
  const cat=id===1,robot=id===3;
  const squeeze=round(5*curl);
  const fingers=cat?3:4;
  const tap=(t+side*500+id*317)%3800;
  // Back of hand; thumb tucked on the far side of the palm.
  const knuckle=-9-squeeze;
  const thumb=round(13-5*curl);
  strokeBone(0,-7,thumb,-6,5,ink);
  strokeBone(0,-7,thumb,-6,3,shade);
  poly(ink,-17,-8,-7,knuckle-4,5,knuckle-3,13,knuckle+3,13,8,0,12,-11,11,-17,6);
  poly(shade,-15,-7,-7,knuckle-2,5,knuckle-1,11,knuckle+3,11,7,-2,10,-11,8,-15,5);
  poly(base,-15,-6,-6,knuckle-2,4,knuckle-1,10,knuckle+4,8,6,-5,8,-14,3);
  poly(light,-14,-6,-6,knuckle-2,2,knuckle-1,5,knuckle+1,-5,knuckle+1);
  for(let i=0;i<fingers;i++){
    const n=fingers-1-i;
    const x=cat?8-i*9:9-i*7;
    const r=cat?5:i===3?3:4;
    const h=round(Math.max(0,1-Math.abs(tap-(260+i*98))/145)*(1-curl)*4);
    const tx=x+round((1-curl)*(i===0?9:8-i*2));
    const ty=(cat?[6,8,7]:[5,8,9,7])[i]-h-round(curl*(n===0?2:1));
    const y=knuckle+6+i*2-h;
    const edge=i===0?ink:deep;
    strokeBone(x,y,tx,ty,r+1,edge);
    strokeBone(x,y,tx,ty,r,shade);
    strokeBone(x,y,tx,ty-2,r-1,base);
    oval(x-1,y-1,r-1,2,light);
    if(id===2)box(tx-2,ty-1,4,3,1,'#b42e54');
    if(robot)line(x-2,y+3,x+3,y+2,deep);
  }
  if(!cat){
    poly(base,-12,knuckle+5,-1,knuckle+1,9,knuckle+4,-4,knuckle+11,-11,knuckle+10);
    if(id===2)rect(-3,2,4,2,gold);
    if(robot){rect(-9,knuckle+1,11,4,deep);rect(-8,knuckle+2,9,1,mint);}
    if(curl>.35){
      const end=round(11*curl);
      strokeBone(7,-9,end,-4,5,ink);strokeBone(7,-9,end,-4,3,base);
      rect(5,-11,4,2,light);
    }
  }else{
    for(let x of [-8,-2])poly(shade,x,-10,x+4,-10,x+3,-5);
  }
}

function palm(id,open){
  const [light,base,shade,deep]=materials[id];
  // Shorter, rounder fingers and toe pads for the cat.
  const cat=id===1,robot=id===3;
  const tips=cat?[[-12,-13],[-4,-18],[5,-18],[13,-12]]:[[-15,-17],[-7,-24],[2,-28],[12,-23],[23,0]];
  const starts=cat?[[-8,0],[-3,-4],[4,-4],[8,0]]:[[-10,-5],[-5,-7],[2,-7],[8,-6],[9,6]];
  tips.forEach(([x,y],i)=>{
    const [u,v]=starts[i];
    const stretch=ease(open*1.35-i*.075);
    const tx=round(u+(x-u)*stretch),ty=round(v+(y-v)*stretch);
    const r=cat?5:i===0?3:4;
    strokeBone(u,v,tx,ty,r+1,ink);
    strokeBone(u,v,tx,ty,r-1,base);
    oval(tx-1,ty-1,r-2,r-2,light);
    if(cat)oval(tx,ty,2,3,'#eb7266');
    if(robot)rect(tx-2,ty+4,5,2,deep);
  });
  box(-14,-8,30,27,9,ink);box(-12,-8,26,25,8,shade);
  box(-12,-8,25,21,7,base);rect(-11,-8,22,6,base);
  if(!cat)poly(base,9,5,15,5,19,2,21,4,13,11,8,10);
  if(cat){
    oval(0,3,7,7,deep);oval(0,2,6,6,'#ff9d8b');
    oval(-4,5,4,3,'#ff9d8b');oval(4,5,4,3,'#ff9d8b');
  }else if(robot){
    box(-9,-5,19,17,4,deep);rect(-5,2,11,3,red);
  }else{
    path(shade,1,-10,0,-2,2,6,0);path(shade,1,11,1,6,4,4,10);
    rect(-8,-5,6,2,light);
  }
}
function approval(id,open){
  if(id===1){palm(id,open);return;}
  const [light,base,shade,deep]=materials[id];
  const rise=round(open*14);
  // Thumb arcs up before the fingers close across the palm.
  const endX=round(5*open);
  strokeBone(-5,0,endX,-8-rise,7,ink);
  strokeBone(-5,0,endX,-8-rise,5,base);
  strokeBone(-6,-6,endX-1,-9-rise,2,light);
  box(-14,-7,28,25,7,ink);box(-12,-6,24,22,6,shade);
  box(-12,-6,21,18,5,base);rect(-9,-7,11,3,base);
  for(let i=3;i>=0;i--){
    const y=-8+i*6;
    const x=5+i;
    const right=round(17-i*1.35);
    strokeBone(x,y,right,y,4,ink);strokeBone(x,y,right,y,3,shade);
    strokeBone(x-1,y-1,right,y-1,2,base);rect(x-1,y-2,4,1,light);
    if(id===2)rect(x-3,y-1,3,2,'#ba314e');
  }
  path(deep,1,-6,4,2,0,3,-4);
  if(id===3)rect(-8,2,6,3,mint);
}

// Keep gesture time separate from keystrokes. A fresh letter must not snap a
// raised arm back to the desk. The left and right hand move on different beats.
function arms(t,state){
  const {id,mood=0,fired,hired,gesture='',gestureAge=Infinity,still=false}=state;
  const age=still?600:gestureAge;
  const slap=gesture==='miss'||fired;
  const success=gesture==='correct'||hired;
  const beat=gesture==='bonus';
  both(side=>{
    const right=side>0;
    const u=age-(right?0:65);
    const up=right&&(fired||success||beat);
    const rise=beat?185:260,fall=beat?320:810;
    const release=fired||hired?1:1-between(u,fall,fall+300);
    const lift=up?between(u,26,rise)*release:0;
    const spread=up?between(u,rise*.35,rise+50)*release:0;
    const strike=slap&&(!right||!fired);
    const windup=strike?between(u,0,115)*(1-between(u,115,194)):0;
    const impact=strike?between(u,166,193)*(1-between(u,193,300)):0;
    const rebound=strike?between(u,197,240)*(1-between(u,240,340)):0;
    const curl=mood<0?Math.min(1,-mood*.48):0;
    const clench=Math.max(lift,curl,slap?1-between(age,275,500):0);
    const follow=up?Math.sin(Math.PI*lift):0;
    const sweep=right?0:success||beat?between(u,0,245)*(1-between(u,540,900)):0;
    const idle=round(Math.sin(t/1050+id+side)*.95);
    const x=round(-32+side*3+idle-6*clench-(fired?24:18)*lift+3*follow+5*sweep);
    const y=round(170+(right?0:-2)-lift*(fired?39:30)-follow*4-windup*(right?6:16)+impact*3-rebound*3-sweep*2);
    const elbowX=round(-68+side*2-3*lift);
    const elbowY=round(166-2*lift-windup*2);
    const wx=x-13+round(10*lift),wy=y-1+round(13*lift);
    // Contact shadow shrinks as the palm moves away from the desk.
    oval(-49,178,round(34-11*lift-6*windup),round(6-lift*3),'#140d2870');
    sleeve(id,elbowX,elbowY,wx,wy);
    at(x,y,()=>{
      if(lift<.33)restingHand(id,t,clench,side);
      else if(fired)palm(id,spread);
      else approval(id,spread);
    });
    if(impact>.35&&!right){
      path(gold,2,x+15,177,x+23,174,x+20,178,x+26,178);
      path(paper,2,x-16,179,x-23,175);
    }
  });
}
