'use strict';

const materials=[
  ['#ffe6af','#ffad71','#d96148','#a4423c'],
  ['#fff7d5','#ffe3a8','#f49a39','#b94d28'],
  ['#fff0c8','#ffb47c','#d87154','#9d4042'],
  ['#c7f9ed','#81b0c9','#467292','#2c445f'],
  ['#ffcf90','#e18c60','#bc5548','#7f3740'],
  ['#ffbd77','#b8603f','#773d38','#522336'],
  ['#fff6dd','#d3c3db','#9584ac','#654364']
];
const suits=[
  ['#242641','#3c4a77','#657bae'],
  ['#32203e','#573259','#97568b'],
  ['#193852','#236079','#47979a'],
  ['#233152','#384a68','#7188ab'],
  ['#43204c','#6e306d','#ac5799'],
  ['#706578','#b9c3c8','#fff2d7'],
  ['#341e3c','#502646','#a53b51']
];
function ease(x){
  x=Math.max(0,Math.min(1,x));
  return x*x*(3-2*x);
}
function between(t,a,b){return ease((t-a)/(b-a));}
function pulse(t,a,b,c,d){return between(t,a,b)*(1-between(t,c,d));}

// The timing and wrist targets belong to the art ID, not the order of
// vacancies. Each arm uses the same local frame, with negative x outwards.
const officeHabits=[
  {action:'glasses',period:7400,start:2100,duration:1650,side:-1,x:-53,y:131,tempo:610},
  {action:'paw',period:6020,start:1550,duration:1940,side:1,x:-79,y:132,tempo:430},
  {action:'pen',period:8300,start:2700,duration:2280,side:1,x:-65,y:139,tempo:720},
  {action:'scan',period:5800,start:1670,duration:1910,side:1,x:-70,y:129,tempo:530},
  {action:'star',period:8140,start:1960,duration:2740,side:1,x:-80,y:117,tempo:820},
  {action:'headset',period:5700,start:1320,duration:1770,side:1,x:-71,y:126,tempo:460},
  {action:'coin',period:6420,start:2170,duration:1720,side:1,x:-65,y:151,tempo:730}
];

// All the joints use the same animation clock, including the desk contact frames.
function acting(t,state){
  const {gesture,still,fired,hired,correct,miss,id}=state;
  const habit=officeHabits[id],ms=still?720:state.gestureAge??0;
  const wind=fired?pulse(ms,0,145,175,310):0;
  const stand=fired?between(ms,165,418):0;
  const thrust=fired?between(ms,366,568):0;
  const celebrate=correct||hired;
  const joy=celebrate?between(ms,70,355)*(hired?1:1-between(ms,1120,1530)):0;
  const bounce=still?0:joy*Math.sin((ms-260)/(habit.tempo/8));
  const beat=gesture==='bonus'?pulse(ms,0,105,120,378):0;
  const breath=still?0:Math.sin(t/habit.tempo+id);
  const phase=still?0:(t%habit.period-habit.start)/habit.duration;
  // Release the prop during anticipation, before the big arm movement.
  const interrupt=fired||celebrate||miss||gesture==='miss'&&ms<500;
  const free=still?0:interrupt?1-between(ms,0,112):
    gesture==='miss'?between(ms,500,820):1;
  const reach=free*pulse(phase,0,.28,.73,1)*(1-beat);
  const focus=free*pulse(phase,-.12,.13,.77,1.04);
  const accent=reach*Math.sin(phase*Math.PI*6);
  const look=round(habit.side*(id===0?1:3)*focus);
  const lean=round(-5*stand+4*thrust+1.4*breath+habit.side*3*reach);
  const lift=round(41*stand+(fired?5*pulse(ms,225,395,395,540):0)-9*wind+
    joy*5+bounce*2+beat*3+(miss?3*pulse(ms,5,85,90,220):0));
  const y=104-lift+round(breath);
  const nod=round(1.4*breath+6*wind+3*thrust+2*bounce+3*beat+
    (id===1?-3:id===5?4:2)*focus+accent+(state.talking&&!still?Math.sin(t/89):0));
  const cycle=habit.period/2+550,eyeTime=(t+id*477)%cycle;
  const blink=!still&&((eyeTime>1340&&eyeTime<1480)||
    (id===1||id===2)&&eyeTime>1640&&eyeTime<1750||
    id===0&&reach>.97&&phase<.43);
  return {ms,stand,thrust,wind,joy,beat,bounce,lean,y,nod,reach,focus,accent,phase,look,blink};
}

// Pixel cross-sections follow the direction of the arm, including the cuff.
function fabric(x,y,X,Y){
  const dx=X-x,dy=Y-y,length=Math.hypot(dx,dy)||1;
  const point=(s,h)=>[round(x+dx*s-dy*h/length),round(y+dy*s+dx*h/length)];
  return (c,...p)=>poly(c,...p.flatMap(([s,h])=>point(s,h)));
}
function shoulder(id,x,y,ex,ey) {
  const [dark,mid,light]=suits[id],fill=fabric(x,y,ex,ey);
  oval(x,y,16,16,ink);oval(ex,ey,15,15,ink);
  fill(ink,[0,-16],[1,-15],[1,15],[0,16]);
  oval(x,y,13,13,mid);oval(ex,ey,12,12,dark);
  fill(dark,[0,-13],[1,-12],[1,12],[0,13]);
  fill(mid,[0,-10],[.58,-8],[.84,-3],[1,11],[0,13]);
  fill(light,[0,8],[.28,10],[.72,9],[.36,12],[0,13]);
  fill(dark,[.33,0],[.64,10],[.56,0]);
  path(light,2,x-11,y-3,x-6,y-10,x-2,y-11);
}
function sleeve(id,ex,ey,wx,wy){
  const [shade,suit,edge]=suits[id],fill=fabric(ex,ey,wx,wy);
  // Keep the highlight above the elbow even after the hand swings past it.
  const top=wx<ex?-1:1;
  const f=(c,...p)=>fill(c,...p.map(([s,h])=>[s,h*top]));
  oval(ex,ey,15,15,ink);
  f(ink,[0,-15],[.45,-16],[1,-11],[1.12,-5],[1.12,8],[1,12],[.22,15],[0,15]);
  oval(ex,ey,12,12,shade);
  f(shade,[0,-12],[.4,-13],[.99,-9],[1,10],[0,12]);
  f(suit,[-.25,-5],[.04,-12],[.4,-13],[.8,-8],[.8,6],[.12,8],[-.29,4]);
  f(edge,[-.27,-4],[.06,-12],[.34,-12],[.7,-9],[.32,-8],[.18,-9]);
  f(shade,[.3,1],[.54,-6],[.44,-5]);
  for(const n of [.02,.26]){
    f(ink,[n-.062,2],[n+.071,2],[n+.071,7],[n-.062,7]);
    f(gold,[n-.046,3],[n+.037,3],[n+.037,5],[n-.046,5]);
  }
  f(ink,[.62,-13],[1,-12],[1,12],[.61,13],[.68,4],[.67,-5]);
  f('#aaa8ce',[.7,-10],[1,-9],[1,9],[.7,10],[.76,3]);
  f(paper,[.7,-10],[1,-9],[1,3],[.75,4]);
  f('#ec9635',[.78,-1],[.9,-1],[.9,4],[.78,4]);
  f(gold,[.78,-1],[.9,-1],[.9,2],[.78,2]);
}

// Local origin is the contact point on the desk. The boss's right hand
// appears on the viewer's left. Mirror the entire arm for the other hand.
function plantedFist(id,brace){
  const [hi,skin,shade,deep]=materials[id];
  const rise=round(brace*8);
  // Seen in three-quarter view from the back. The thumb folds around
  // the far side of the index finger, leaving just its outer edge visible.
  poly(ink,0,-24,9,-23,18,-19,24,-13,23,-7,19,-4,13,-6);
  poly(deep,6,-21,15,-18,22,-12,21,-8,18,-7,12,-10);
  poly(shade,7,-21,15,-18,21,-13,21,-10,17,-10);
  poly(skin,7,-21,15,-18,20,-13,18,-13,12,-16);
  // As the elbow rises the wrist comes over the fist. Extend the back
  // of the hand while keeping the four knuckles in contact with the desk.
  const top=-21-rise,outer=-15-round(brace*3),inner=-12+round(brace*10);
  poly(ink,outer,-9-rise*1.7,inner,top,0,-25-rise/2,10,-23,16,-17,18,-11,
    18,-5,14,-1,9,-1,7,-2,5,0,-8,0,-13,-2,-17,-7);
  poly(shade,outer+2,-9-rise*1.55,inner+2,top+1,1,-22-rise/2,10,-20,14,-16,16,-10,
    15,-5,12,-3,-8,-2,-13,-5,-15,-9);
  poly(skin,outer+2,-10-rise*1.45,inner+2,top+1,0,-22-rise/2,9,-20,13,-15,12,-9,
    1,-7,-10,-6,-14,-10);
  poly(hi,outer+3,-14-rise,inner+2,top+1,1,-22-rise/2,-9,-18-rise/2);
  // Pinky through index. A staggered ridge and short creases show the
  // fingers curling underneath without drawing nails on the knuckles.
  for(const [x,y,w] of [[-14,-9,6],[-8,-12,7],[-1,-14,8],[7,-13,8]]){
    const bottom=x===-14?-4:x===7?-3:-2;
    poly(shade,x,y+2,x+2,y-1,x+w-2,y-1,x+w,y+1,x+w,bottom-1,x+w-2,bottom,x+2,bottom,x,bottom-2);
    poly(skin,x,y+1,x+2,y-2,x+w-2,y-2,x+w,y,x+w-1,bottom-3,x+2,bottom-2);
    box(x+1,y,w-2,2,1,hi);
    if(x>-14)path(deep,1,x-1,y+4,x,bottom-2,x+1,bottom);
  }
  path(shade,1,-8,-10,-9,-12,-11,-13);
  path(shade,1,-1,-11,-2,-14,-5,-15);
  path(shade,1,7,-11,6,-15,4,-17);
  if(id===2){
    poly('#bb6b33',-11,-14,-5,-17,-4,-14,-10,-11);
    line(-10,-14,-6,-16,gold,2);rect(-8,-15,2,1,paper);
  }
}

// Each silhouette is drawn around the wrist. Fingers share an outline and
// separate at the tips. The tabby has white socks and pink toe beans.
function deskHand(id,clench,tap){
  const [hi,skin,shade,deep]=materials[id];
  if(id===1){
    poly(ink,-4,-8,5,-15,18,-15,29,-11,35,-2,35,8,30,14,6,14,-2,9);
    poly(shade,-1,-7,6,-12,17,-12,28,-8,32,-2,32,8,29,11,6,11,0,7);
    poly(deep,6,-12,11,-12,15,-5,10,-5);poly(deep,15,-12,20,-11,23,-6,19,-6);
    for(let i=2;i>=0;i--){
      const x=8+10*i,y=i===1?6:4-(i===2?tap:0);
      oval(x,y,7,9,ink);oval(x,y-1,6,8,'#dd9962');oval(x,y-2,6,7,skin);oval(x,y-4,4,4,hi);
      if(clench)poly(ink,x-2,y+4,x+2,y+4,x+1,y+10,x-1,y+12);
    }
    return;
  }
  if(clench&&id===3){
    poly(ink,-4,-8,7,-16,21,-17,31,-12,34,-5,34,8,28,15,6,15,-3,8);
    poly(shade,-1,-6,8,-13,20,-14,28,-10,31,-5,31,8,26,12,7,12,0,7);
    poly(skin,0,-6,9,-13,18,-14,26,-10,29,6,24,10,8,10,1,6);
    for(let i=0;i<3;i++){
      const x=7+i*7;
      path(deep,1,x,10,x-1,-2,x+2,-5);
      rect(x+1,-4,5,2,hi);
    }
    poly(ink,12,-11,23,-14,34,-8,34,-2,30,3,25,1,21,-4,12,-4);
    poly(skin,13,-10,23,-11,31,-6,31,-1,27,0,23,-6,12,-6);
    rect(15,-11,8,2,hi);
  }else{
    // Tucked thumb on the far side, fingers lying flat on the desktop.
    poly(ink,-4,-8,7,-13,19,-12,28,-8,36,0,36,5,32,9,24,8,15,13,0,9);
    poly(shade,0,-6,8,-10,19,-9,26,-6,33,1,33,5,21,3,13,9,0,6);
    poly(skin,0,-6,8,-11,18,-10,27,-5,25,3,12,7,0,6);
    poly(hi,1,-6,8,-11,17,-10,22,-7,10,-8,4,-4);
    for(let i=0;i<4;i++){
      const x=[20,15,9,3][i],y=[-5,-1,2,4][i],u=[35,32,25,17][i],v=[6-tap,10,12,11][i];
      poly(ink,x-2,y+3,x+4,y-1,u+2,v-3,u+3,v+1,u,v+4,u-6,v+4,x-3,y+7);
      poly(shade,x-1,y+1,x+4,y,u,v-2,u,v+1,u-5,v+2,x-2,y+6);
      poly(skin,x-3,y-1,x+3,y-1,u,v-2,u-1,v,u-5,v,x-2,y+4);
      line(x+2,y,u-3,v-3,hi);
      if(id===2)box(u-5,v-2,5,3,1,'#c72751');
      if(id===3)line(x+4,y+3,x+6,y+1,deep);
    }
  }
  if(id===2){rect(10,6,4,4,gold);rect(11,6,2,2,paper);}
  if(id===3){box(3,-11,15,8,2,deep);rect(6,-9,9,3,mint);}
}
function welcomeHand(id){
  const [hi,skin,shade,deep]=materials[id];
  if(id===1){
    oval(-4,-14,16,18,ink);oval(-4,-14,13,16,skin);
    for(const [x,y] of [[-20,-18],[-17,-29],[-7,-34],[4,-31],[11,-21]]){
      oval(x,y,7,8,ink);oval(x,y,5,6,hi);oval(x,y,3,4,'#fd897c');rect(x-1,y-3,2,2,'#ffd6ab');
    }
    oval(-4,-13,14,12,skin);
    for(const [x,y,r] of [[-5,-16,6],[-10,-11,5],[0,-11,5]])oval(x,y,r,r,'#f47a70');
    rect(-7,-19,4,2,'#ffb69c');
    return;
  }
  // Palm up and tilted out, with a splayed thumb facing the boss.
  poly(ink,9,3,-5,6,-20,-4,-30,-14,-30,-19,-26,-21,-33,-30,-32,-35,-28,-36,
    -23,-33,-23,-39,-20,-42,-16,-42,-12,-37,-10,-43,-5,-45,-1,-42,2,-27,
    3,-20,7,-26,13,-27,17,-23,16,-18,12,-13,11,-2);
  poly(shade,7,1,-4,3,-19,-7,-27,-15,-27,-18,-24,-18,-16,-13,-30,-31,-29,-33,
    -26,-32,-13,-19,-20,-36,-19,-39,-16,-38,-7,-21,-7,-40,-5,-42,-3,-40,0,-24,
    2,-15,9,-23,13,-24,14,-20,9,-13,8,-4);
  poly(skin,4,1,-5,-1,-18,-9,-26,-16,-26,-18,-17,-13,-12,-13,-29,-31,-29,-33,
    -26,-32,-13,-19,-10,-19,-19,-37,-18,-39,-16,-38,-7,-21,-5,-21,-6,-40,
    -4,-41,-2,-34,0,-19,0,-14,10,-23,12,-22,12,-19,7,-14,6,-6);
  path(hi,2,-29,-32,-26,-30,-20,-23);line(-18,-38,-12,-26,hi,2);
  line(-6,-40,-5,-28,hi,2);line(6,-19,10,-22,hi,2);
  path(shade,1,-13,-14,-9,-16,-5,-16);
  path(deep,1,1,-13,-2,-10,-2,-6);
  if(id===3){box(-11,-16,11,10,2,deep);rect(-9,-12,7,2,mint);}
}
function dismissHand(id){
  const [hi,skin,shade,deep]=materials[id];
  if(id===1){
    poly(ink,5,-10,-8,-15,-23,-13,-31,-8,-29,12,-16,16,-2,13,4,9);
    poly(shade,3,-8,-8,-12,-22,-10,-28,-6,-26,10,-14,13,-1,10,2,8);
    for(const j of [-3,-9])poly(deep,j,-11,j-4,-11,j-5,-3);
    for(let j=0;j<2;j++){
      const x=-16-j*9,y=6-j*2;
      oval(x,y,8,10,ink);oval(x,y,6,8,skin);oval(x-1,y-3,5,4,hi);
    }
    box(-36,-15,25,16,6,ink);box(-34,-13,22,12,5,skin);box(-32,-13,18,8,4,hi);
    poly(ink,-33,-13,-47,-18,-41,-8,-33,-6);poly(paper,-34,-12,-43,-15,-39,-10,-34,-8);
    return;
  }
  // A sharp, horizontal point with the other digits folded under the thumb.
  poly(ink,4,-10,-8,-16,-38,-16,-44,-13,-44,-8,-40,-5,-27,-4,-28,1,-24,6,-23,11,-18,15,-6,15,4,9);
  poly(shade,1,-8,-8,-13,-38,-13,-41,-11,-40,-8,-23,-7,-24,0,-20,9,-17,12,-6,12,1,7);
  poly(skin,1,-7,-8,-13,-38,-13,-41,-11,-38,-9,-18,-9,-12,2,-1,5);
  rect(-38,-13,26,2,hi);rect(-9,-12,5,2,hi);
  for(let i=0;i<3;i++){
    const x=-26+2*i,y=-5+5*i;
    box(x,y,16,9,3,ink);box(x+2,y+1,12,6,2,shade);box(x+2,y+1,10,4,2,skin);
    rect(x+3,y+1,5,1,hi);
  }
  poly(ink,-2,0,-12,0,-17,-5,-23,-3,-26,-5,-26,-9,-18,-12,-11,-11);
  poly(shade,-2,-2,-12,-2,-17,-8,-22,-5,-24,-7,-18,-11,-10,-9);
  poly(skin,-2,-3,-12,-4,-17,-9,-22,-6,-23,-8,-18,-11,-11,-9);
  line(-17,-10,-13,-9,hi,2);
  if(id===2)rect(-42,-13,6,3,'#db2e55');
  if(id===3){rect(-33,-12,2,6,deep);rect(-11,-9,6,3,red);}
}

function turningHand(id){
  const [hi,skin,shade]=materials[id];
  poly(ink,-9,5,-17,-6,-17,-19,-10,-25,6,-22,10,-17,16,-17,18,-12,10,0,6,7);
  poly(shade,-7,3,-15,-6,-15,-18,-8,-23,4,-20,9,-13,15,-15,16,-12,7,-1,4,4);
  poly(skin,-6,0,-13,-7,-13,-16,3,-18,6,-10,13,-15,15,-12,6,-3,3,1);
  for(let i=0;i<3;i++){
    const x=-18+i*8,y=-20-(i===1?6:2);
    box(x,y,11,13,4,ink);box(x+2,y+2,8,10,3,skin);rect(x+3,y+2,5,3,hi);
    if(id===1)oval(x+5,y+7,2,2,'#ec7767');
  }
  if(id===1)oval(-3,-7,6,5,'#ff897d');
  else path(shade,1,-11,-8,-6,-6,-3,-8);
}

// Hand silhouettes are keyed to the wrist at the end of the sleeve.
function adjustFrames(id){
  const [hi,skin,shade,deep]=materials[id];
  poly(ink,-9,1,-10,-12,-4,-17,6,-17,11,-32,18,-33,21,-30,17,-9,22,-7,22,-2,13,7,1,9);
  poly(shade,-6,0,-7,-11,-3,-15,7,-14,13,-30,17,-31,18,-29,14,-8,20,-6,13,4,1,6);
  poly(skin,-6,-3,-4,-12,9,-13,13,-29,17,-30,13,-9,6,1,0,3);
  path(hi,2,9,-14,13,-28,16,-29);
  for(let j=0;j<3;j++){
    const x=-10+j*6,y=-13-j*3;
    box(x,y,9,13,3,deep);box(x+1,y+1,7,10,2,skin);rect(x+2,y+2,4,2,hi);
  }
  path(deep,2,7,-2,11,-8,18,-8);path(skin,3,8,0,12,-6,18,-6);
}
function raisedHoof(point){
  if(point){
    poly(ink,6,10,-9,14,-26,12,-41,-4,-43,-15,-34,-19,-6,-15,5,-10);
    poly('#93492f',3,8,-8,11,-23,9,-31,-5,-21,-13,-8,-12,3,-8);
    for(let i=0;i<2;i++){
      const x=-43+i*10,y=-18+i*14;
      box(x,y,27,16,5,ink);box(x+3,y+2,22,11,4,'#56394a');
      rect(x+5,y+3,15,3,'#92616b');rect(x+4,y+4,4,2,'#ffc386');
    }
  }else{
    // The outside edge of the split hoof rests against the earpiece.
    box(-10,-25,28,33,8,ink);box(-7,-22,22,26,6,'#9d4a34');
    for(let j=0;j<2;j++){
      const x=j*12-7,y=j*4-33;
      box(x,y,15,21,4,ink);box(x+2,y+2,10,16,2,'#57384a');
      rect(x+4,y+3,5,11,'#946071');rect(x+5,y+3,3,6,'#f3a578');
    }
  }
}

function propHand(id,phase,accent){
  const {action}=officeHabits[id];
  if(action==='glasses')return adjustFrames(id);
  if(action==='paw')return welcomeHand(id);
  if(action==='headset')return raisedHoof(false);
  const [hi,skin,shade,deep]=materials[id];
  if(action==='pen'){
    // A gold-nibbed pen pivots between her fingers.
    const a=.48+.23*accent,dx=round(25*Math.sin(a)),dy=round(25*Math.cos(a));
    line(-9-dx,-8+dy,5+dx,-17-dy,ink,5);
    line(-8-dx,-7+dy,6+dx,-16-dy,'#3b6979',2);
    rect(5+dx,-17-dy,5,4,gold);
    line(1+dx,-8-dy,6+dx,-15-dy,paper,2);
    box(-12,-17,27,23,7,ink);box(-10,-15,23,18,5,shade);
    for(let i=0;i<3;i++){
      const x=-9+i*6,y=-16-i*3;
      box(x,y,9,16,3,ink);box(x+1,y+2,7,12,2,skin);rect(x+2,y+3,4,3,hi);
    }
    poly(ink,2,-6,11,-16,19,-14,18,-9,8,3,-1,4);
    poly(skin,1,-3,12,-13,17,-12,9,-2,4,1);
    rect(11,-13,6,4,'#c63556');rect(-4,-9,6,3,gold);rect(-2,-9,2,1,paper);
    return;
  }
  // An open palm, seen in profile.
  poly(ink,9,3,0,7,-16,4,-28,-4,-34,-13,-32,-18,-26,-18,-16,-11,-6,-11,1,-21,7,-20,10,-16,7,-10,11,-5);
  poly(shade,6,2,-1,4,-15,1,-26,-6,-31,-14,-28,-16,-16,-8,-4,-8,2,-18,6,-17,4,-9,8,-4);
  poly(skin,3,0,-12,-3,-25,-7,-30,-14,-28,-15,-16,-8,-4,-9,2,-18,5,-17,2,-8,6,-5);
  path(hi,2,-29,-15,-17,-9,-5,-9,2,-18);path(deep,1,-20,-7,-14,-4,-6,-4);
  if(id===3){rect(-10,-5,12,5,deep);rect(-9,-4,9,2,mint);}
  if(action==='star'){line(1,-4,5,3,gold,3);rect(1,-4,2,2,paper);}
  const flourish=pulse(phase,.2,.34,.67,.78);
  if(action==='coin'){
    const u=Math.max(0,Math.min(1,(phase-.3)/.39)),h=round(4*u*(1-u)*43);
    const w=round(Math.abs(Math.cos(u*Math.PI*4))*6);
    const x=-13+round(h*.23),y=-16-h;
    oval(x,y,w+2,8,ink);oval(x,y,w+1,7,'#d08345');oval(x,y-1,w,6,gold);
    if(w>3)rect(x-1,y-4,2,7,'#b75a32');
    if(h>38)spark(x-4,y-6,paper,3);
    return;
  }
  if(flourish<=0)return;
  at(-14,-26-7*flourish+accent*2,()=>{
    const size=round(8*flourish);
    const c=id===4?'#ffd66f':'#7affee';
    CityPaint.halo(0,0,24,c,.5*flourish);
    if(id===4){
      poly(c,0,-size*1.5,3,-3,size,0,3,3,0,size*1.5,-3,3,-size,0,-3,-3);
      spark(0,0,paper,3);spark(-11,-6,c,2);spark(8,9,c,1);
    }else{
      for(let i=0;i<3;i++)rect(i*6-8,8,4,-round((10+7*Math.sin(i*2+phase*23))*flourish),c);
      rect(-10,10,20,1,paper);
    }
  });
}

function armRig(t,state,pose,side){
  const {ms,stand,wind,thrust,joy,bounce,beat,lean,y}=pose;
  const {id,fired,gesture,still}=state;
  const right=side>0;
  const u=ms-(right?0:44);
  const slap=gesture==='miss'||fired;
  const windup=slap?pulse(u,0,103,107,180):0;
  const hit=slap?pulse(u,146,185,193,280):0;
  const open=joy*(right?1:between(ms,113,370));
  const aim=right?thrust:0;
  const elbow=right?stand:stand*.17;
  const arc=Math.sin(Math.PI*open);
  const prep=right&&fired?pulse(ms,165,362,370,564):0;
  const pump=right?beat:0;
  const habit=officeHabits[id];
  const reach=side===habit.side?pose.reach:0;
  const wave=id===1?5*pose.accent:id===5?pose.accent:0;
  const arcLift=Math.sin(reach*Math.PI),height=[0,8,3,5,2,-5,4][id];
  const sx=-47+lean*side,sy=y+32;
  const ex=round(-66-19*open-8*arc-17*aim-4*elbow+side*lean-9*reach);
  const ey=round(164-21*open-7*arc-51*elbow-20*aim-3*windup+2*wind-6*pump-6*reach);
  const homeX=-48+side*3,homeY=166+side;
  // The tabby bats its paws, the broker pumps his arms, the CRT locks
  // into its final position in two short mechanical steps.
  const flourish=still?0:open*[1,6,2,0,3,6,2][id]*Math.sin(ms/(habit.tempo*.19)+side);
  const hitch=id===3&&!still?3*pulse(ms,120,180,230,315)*open:0;
  const wx=round(homeX-54*open+flourish-12*arc-7*stand-45*aim+10*prep-9*pump+
    reach*(habit.x-homeX+wave+side*lean)-6*arcLift);
  const wy=round(homeY-3*arc-((right?46:24)+height)*open-bounce*3+flourish+hitch-13*windup+3*hit-
    (right?76*stand:0)+5*aim+7*prep-17*pump+
    reach*(habit.y-homeY+y+pose.nod-104+(id===1?wave:0))-4*arcLift);
  const clench=slap&&ms<400||fired||state.mood<0||open>.07||pump>.35;
  const human=id===0||id===2||id===4||id===6;
  const fist=reach<=.19&&human&&clench&&open<=.24&&aim<=.16;
  const brace=fist&&!right?stand:0;
  // With the supporting hand planted, let the shoulder carry the elbow
  // up and rotate the cuff around the stationary knuckle line.
  const contactX=wx+14+round(7*brace),contactY=wy+14;
  const cuffX=contactX-14+round(5*brace),cuffY=wy-round(11*brace);
  const elbowY=ey-round(31*brace);
  const tap=still?0:round(4*pulse((t+id*240+side*571)%2600,160,250,262,379));
  return {
    back(){
      oval(-50,178,round(36-14*open-13*aim-18*reach),round(6-3*open-3*aim-3*reach),'#140d2870');
      if(fist&&contactY>=177)oval(contactX,179,21,3,'#240e2899');
      shoulder(id,sx,sy,ex,elbowY);
    },
    front(){
      sleeve(id,ex,elbowY,cuffX,cuffY);
      if(fist)at(contactX,contactY,()=>plantedFist(id,brace));
      else at(wx,wy,()=>{
        if(reach>.53)propHand(id,pose.phase,pose.accent);
        else if(reach>.19&&id!==5)turningHand(id);
        else if(id===5&&(aim>.3||open>.3))raisedHoof(aim>.48);
        else if(id===5){
          box(-7,-15,33,31,9,ink);box(-4,-13,27,25,7,'#964831');
          for(let k=0;k<2;k++){
            box(4+11*k,-6,12,20,3,ink);box(6+11*k,-4,8,13,2,'#4e3541');
            rect(7+11*k,-3,5,3,'#976772');
          }
        }else if(aim>.48)dismissHand(id);
        else if(open>.69)welcomeHand(id);
        else if(open>.24||aim>.16)turningHand(id);
        else deskHand(id,clench,tap);
      });
      if(hit>.4){
        path(gold,2,wx+36,177,wx+44,174,wx+41,178,wx+47,178);
        path(paper,2,wx-6,179,wx-13,175);
      }
    }
  };
}
