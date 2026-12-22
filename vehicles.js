'use strict';

// Scale models share the 2:1 world projection. u runs along the road,
// v across the chassis and z is height. Cache the two visible ends separately.
const MotorPool=(()=>{
  const fleet={
    coupe:[9,4,'#87ddff','#308cd4','#295293'],
    hatch:[8,4,'#ff9b75','#e75153','#942e48'],
    taxi:[10,4,'#ffe794','#ffb633','#c66a38'],
    sedan:[10,4,'#e3e6ff','#a6b5d8','#6174a1'],
    van:[11,5,'#95f6de','#47bcb2','#256579'],
    bus:[15,5,'#fff0b9','#f18e42','#ad4843'],
    ambulance:[12,5,'#fffce0','#e1e6f9','#9fabcf'],
    fire:[15,5,'#ff8e68','#eb3b38','#9f243d']
  };
  const cache=new Map(),edge='#111932',glass='#192c4e',scale=.83;
  function model(kind,forward){
    const key=kind+forward;
    if(cache.has(key))return cache.get(key);
    const [l,w,roof,paint,shade]=fleet[kind];
    const art=document.createElement('canvas'),scene=ctx;
    art.width=48;art.height=43;
    ctx=art.getContext('2d');ctx.translate(24,29);
    // Sizes shrink before they are rounded, so a pixel of the car is a pixel of the map.
    const p=(u,v,z)=>[round((u-v)*scale),round(((u+v)*.5-z)*scale)];
    const face=(c,...points)=>poly(c,...points.flatMap(a=>p(...a)));
    const seam=(c,...points)=>path(c,1,...points.flatMap(a=>p(...a)));
    const panel=(a,b,v,z,h,c)=>face(c,[a,v,z],[a,v,h],[b,v,h],[b,v,z]);
    const nose=(u,a,b,z,h,c)=>face(c,[u,a,z],[u,b,z],[u,b,h],[u,a,h]);
    function block(a,b,d,z,h,top,left,right){
      panel(a,b,d,z,h,left);nose(b,-d,d,z,h,right);
      face(top,[a,-d,h],[b,-d,h],[b,d,h],[a,d,h]);
      seam(edge,[a,d,z],[a,d,h],[a,-d,h],[b,-d,h],[b,-d,z],[b,d,z],[a,d,z]);
      seam('#172349a6',[a,d,h],[b,d,h],[b,-d,h]);seam(edge,[b,d,z],[b,d,h]);
    }
    function cabin(a,b,z,h,rake){
      // Tapered windows sit under a roof inset from both bumpers.
      const r=w-1;
      face(glass,[a,w,z],[a+rake,r,h],[b-rake,r,h],[b,w,z]);
      face('#344979',[b,w,z],[b,-w,z],[b-rake,-r,h],[b-rake,r,h]);
      face(roof,[a+rake,r,h],[b-rake,r,h],[b-rake,-r,h],[a+rake,-r,h]);
      seam(edge,[a,w,z],[a+rake,r,h],[a+rake,-r,h],[b-rake,-r,h],[b,-w,z]);
      seam(edge,[a+rake,r,h],[b-rake,r,h],[b,w,z]);
      seam('#90d5fc',[b-rake+1,-r+1,h-1],[b-rake+1,1,h-1]);
      seam('#84abdf',[a+rake+1,r,h-1],[b-rake-1,r,h-1]);
      for(let u=a+rake+4;u<b-rake;u+=5)seam(paint,[u,w,z],[u,r,h]);
    }
    face('#090e23bf',[-l-2,-w-1,0],[l+2,-w-1,0],[l+2,w+1,0],[-l-2,w+1,0]);
    block(-l,l,w,1,6,roof,paint,shade);
    const special=kind==='ambulance'||kind==='fire';
    let beacon;
    if(kind==='bus'){
      cabin(-l,l,6,12,1);
      panel(-l+1,l-1,w,4,5,'#fff4c9');
      for(const u of [-11,8])panel(u,u+3,w,2,10,glass);
      block(-6,1,3,12,13,'#ffd59c','#d29071','#ac6a67');
    }else if(special||kind==='van'){
      const cab=forward?l-8:-l;
      const a=forward?-l:cab+9,b=forward?cab-1:l;
      if(!forward)cabin(cab,cab+8,6,11,1);
      block(a,b,w,2,12,roof,paint,shade);
      if(forward)cabin(cab,cab+8,6,11,1);
      if(kind==='ambulance'){
        panel(-l+1,l-1,w,4,6,'#f04d57');
        nose(l,-w+1,w-1,4,6,'#d13949');
        const [x,y]=p(round((a+b)/2),w,9);
        rect(x-2,y-1,5,2,'#db2a45');rect(x-1,y-3,2,6,'#db2a45');
        seam('#41acd8',[a+1,-1,12],[b-2,-1,12]);
      }else if(kind==='fire'){
        for(let u=a+1;u<b-2;u+=5)panel(u,u+4,w,4,9,'#a8b5cd');
        panel(a+1,b-1,w,9,10,'#ffe378');
        for(let v of [-2,2])seam('#fff0d3',[a,v,13],[b,v,13]);
        for(let u=a;u<b;u+=3)seam('#ccdbec',[u,-2,13],[u,2,13]);
      }else{
        panel(a+2,b-2,w,5,10,'#fff6bd');
        seam('#e97943',[a+2,w,10],[(a+b)/2,w,6],[b-2,w,10]);
      }
      if(special){
        block(cab+2,cab+5,3,11,13,'#647eda','#27479a','#343987');
        beacon=p(cab+3,0,14);
      }
    }else{
      cabin(-l+3,l-4,6,10,2);
      if(kind==='taxi'){
        for(let u=-l+2;u<l-1;u+=4)panel(u,u+2,w,4,6,edge);
        block(-3,1,2,10,12,'#fff59f',gold,edge);
      }
    }
    for(const u of (kind==='fire'?[-l+4,-l+9,l-4]:[-l+4,l-4])){
      const [x,y]=p(u,w,2);
      oval(x,y,2,3,edge);oval(x,y,1,1,'#8492ad');rect(x-1,y-1,1,1,'#c9d4e4');
    }
    seam('#7590b9',[l,-w+1,2],[l,w-1,2]);
    for(const v of [-w+1,w-2]){
      const [x,y]=p(l,v,4);
      rect(x-1,y-1,3,2,forward?'#fff7b1':'#ff3541');
      rect(x,y-1,1,1,forward?'#fffef2':'#ff9480');
    }
    const [tx,ty]=p(-l+1,w,4);rect(tx-1,ty,2,1,forward?'#ff3535':'#fff9be');
    ctx=scene;
    const obj={art,l,beacon};cache.set(key,obj);return obj;
  }
  function draw(x,y,s,dir,kind,t){
    const f=s===dir?1:-1,{art,l:length,beacon}=model(kind,f===1),l=round(length*scale);
    at(x,y,()=>{
      ctx.scale(s,1);
      const u=l*f;
      poly('#ffe69533',u-4,u/2+1,u+f*15-8,u/2+f*7+4,u+f*15+7,u/2+f*7-4,u+3,u/2-2);
      CityPaint.halo(u+f*5,u/2+f*2,13,'#ffe7a9',.6,.58);
      ctx.drawImage(art,-24,-29);
      CityPaint.halo(l,l/2-3,9,f===1?'#ffdc8a':'#ff4b57',.56,.6);
      if(beacon){
        const [a,b]=beacon,blue=Math.floor(t/370)%2;
        const c=blue?'#397fff':'#ff3548';
        CityPaint.light(a+(blue?2:-2),b,c,16);
        CityPaint.halo(0,1,24,c,.43,.48);
      }
    });
  }
  // Crossings are spaced one pitch apart on x. Give the two families of
  // streets opposite halves of the same two-pitch cycle (a green wave).
  // Signed time also works for oncoming streets, since -pitch ≡ pitch.
  const roster=['taxi','coupe','van','sedan','hatch','bus','taxi','ambulance','coupe','fire','sedan','hatch'];
  function routes({width,height,pitch,ox,oy,river},random){
    const span=Math.ceil(width/2/pitch)+1;
    const reach=span+Math.ceil(Math.max(oy,height-oy)*2/pitch),lanes=[];
    for(let d=-2*reach+1;d<2*reach;d+=2){
      for(const s of [-1,1]){
        if(s===-1&&d>=river)continue;
        const b=oy+(d*pitch-s*ox)/2;
        lanes.push([s,b,random(),random()>.5?1:-1]);
      }
    }
    return lanes;
  }
  function traffic(layout,lanes,t){
    const {width,bottom,pitch,ox,oy,river,bridgeX,bridgeY}=layout;
    const distance=.042*t,period=2*pitch;
    const list=[];
    for(const [i,[s,b,seed,dir]] of lanes.entries()){
      const bridge=s===1&&Math.abs(b-bridgeY+bridgeX*.5)<2;
      const mid=ox+dir*distance+(s===1?0:pitch);
      const first=Math.ceil((-64-mid)/period),last=Math.floor((width+64-mid)/period);
      for(let k=first;k<=last;k++){
        // Leave occasional gaps. The vehicle and its offset belong to a slot,
        // independent of screen clipping, FPS and time spent on other screens.
        const id=(k*7+i*37+Math.floor(seed*70));
        if((id%11+11)%11<(bridge?2:4))continue;
        const drift=.10*pitch*Math.sin(id*21.89+seed);
        const x=round(mid+period*k+drift),y=round(b+x*s/2+dir*2);
        if(x< -38||x>width+38||y< -14||y>bottom+23)continue;
        if(!bridge&&y>oy+(pitch*river+ox-x)/2-(s===1?20:6))continue;
        const kind=bridge&&k%3===0?(k%2?'ambulance':'fire'):roster[(id%roster.length+roster.length)%roster.length];
        list.push({x,y,s,dir,kind,lane:i});
      }
    }
    return list;
  }
  // A parked car keeps its lights off.
  function parked(x,y,s,dir,kind){
    const {art}=model(kind,s===dir);
    at(x,y,()=>{ctx.scale(s,1);ctx.drawImage(art,-24,-29);});
  }
  return {draw,parked,fleet,scale,traffic,routes};
})();
if(typeof module!=='undefined')module.exports=MotorPool;
