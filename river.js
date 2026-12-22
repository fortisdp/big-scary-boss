'use strict';

// The river with its suspension bridge and everything that floats.
const River=(()=>{
  const {edge,cream,halo,light,iso,face,seam,block,pane}=CityPaint;
  const quayLine=(l,x)=>l.oy+l.pitch*l.river/2-(x-l.ox)/2;
  function water(l,rand){
    const {width,height}=l;
    for(let x=0;x<width;x++){
      const y=quayLine(l,x);
      rect(x,y-3,1,120,'#22345c');
      for(const [off,c] of [[-3,'#9297af'],[-2,'#686a8c'],[1,'#3a3d68'],[6,'#1b2244'],
        [10,'#294c78'],[18,'#283e75'],[36,'#21396f'],[69,'#283f75'],[93,'#334877'],[103,'#202342'],[109,'#956d7c'],[113,'#443f68']])
        rect(x,y+off,1,121-off,c);
      if(y+113<height)rect(x,y+113,1,height,'#3e4165');
    }
    for(let i=0;i<width*3;i++){
      const x=rand()*width,d=rand()*91;
      rect(x,quayLine(l,x)+d+9,2+rand()*7,1,rand()>.54?'#73bbf23b':'#13234966');
    }
    for(let x=8;x<width;x+=31){
      const y=quayLine(l,x);
      rect(x,y,4,11,edge);
      const c=rand()>.55?'#ffac64':'#4bc6ff';
      halo(x,y+21,22,c,.21,1.37);
      for(let k=0;k<10;k++)rect(x-3+rand()*5,y+10+rand()*30,rand()*7,1,c+'70');
    }
  }
  function ripples(l,t){
    const {width,bottom}=l,rand=rng(511);
    for(let k=0;k<148;k++){
      const x=rand()*width,d=rand()*89+11,y=quayLine(l,x)+d;
      if(y>bottom+50)continue;
      const v=(Math.sin(t/520+k)+1)/2;
      rect(x+v*3,y,2+v*6,1,d<28?'#e9f3ff83':'#70ccff8e');
    }
  }

  // ---- Bridge. u runs along the deck from the north bank, v across it, z is height.
  const first=-9,last=121,pylons=[18,98],half=11,paintwork=['#f6ab78','#df6350','#8f3f55'];
  // Main cable: anchored at both ends, over the pylons, with a deep sag between them.
  function cable(u){
    const [a,b]=pylons;
    if(u<a)return 4+38*((u-first)/(a-first))**1.12;
    if(u>b)return 4+38*((last-u)/(last-b))**1.12;
    const w=(u-a)/(b-a);
    return 42-4*32*w*(1-w);
  }
  function pylon(u,v){
    block(u-4,v-4,-16,8,8,13,['#a9a3b8','#77718f','#4a4766']);
    seam('#9fd6ea',1,[u-5,v+5,-16],[u+5,v+5,-16],[u+5,v-3,-16]);
    block(u-3,v-3,-3,6,6,46,paintwork);
    for(const z of [8,20,32]){const [x,y]=iso(u,v+3,z);rect(x-2,y,2,4,'#b04a4a');}
    block(u-4,v-4,42,8,8,3,['#ffd09a','#f08a62','#a34a58']);
  }
  function suspension(v){
    let px,py;
    for(let u=first;u<=last;u++){
      const [x,y]=iso(u,v,cable(u));
      if((u-first)%8===5){const foot=iso(u,v,5)[1];if(foot>y)rect(x,y,1,foot-y,'#7d4055');}
      if(px!==undefined)line(px,py+1,x,y+1,'#59283f');
      px=x;py=y;
    }
    for(let u=first;u<=last;u++){const [x,y]=iso(u,v,cable(u));rect(x,y,1,1,'#f39272');}
    // Handrail with a post under every hanger.
    for(let u=first;u<=last;u++){
      const [x,y]=iso(u,v,5);
      rect(x,y,1,2,'#c9594f');rect(x,y,1,1,'#ffa884');
      if((u-first)%8===5)rect(x,y,1,6,'#a5434d');
    }
  }
  function gatepost(u,v){
    block(u-3,v-3,0,6,6,9,['#d6c6c6','#a294a8','#6b6283']);
    const [x,y]=iso(u,v,9);
    rect(x-2,y-7,5,8,edge);rect(x-1,y-6,3,5,'#ffd08a');rect(x,y-6,1,3,cream);rect(x-1,y-8,3,1,edge);halo(x,y-4,19,'#ffb866',.6);
  }
  // The far half goes under the traffic, the near half above it.
  function deck(){
    const [a,b]=[first,last];
    face('#0c17386e',[8,-half,-14],[108,-half,-14],[108,half+7,-14],[8,half+7,-14]);
    for(const u of pylons)pylon(u,-half-1);
    face(edge,[2,half+1,1],[111,half+1,1],[111,half+1,-10],[2,half+1,-10]);
    face('#7a3a50',[2,half+1,0],[110,half+1,0],[110,half+1,-9],[2,half+1,-9]);
    seam('#e27a63',2,[2,half+1,0],[110,half+1,0]);seam('#a34b55',1,[2,half+1,-7],[110,half+1,-7]);
    for(let u=6;u<110;u+=8){seam('#4c2540',1,[u,half+1,-2],[u,half+1,-9]);seam('#a34b55',1,[u,half+1,-7],[u+4,half+1,-3],[u+8,half+1,-7]);}
    face(edge,[a,-half-1],[b,-half-1],[b,half+1],[a,half+1]);
    face('#8d7488',[a,-half],[b,-half],[b,half],[a,half]);
    face('#5b4a66',[a,-half+3],[b,-half+3],[b,half-3],[a,half-3]);
    face('#373757',[a,-half+4],[b,-half+4],[b,half-4],[a,half-4]);
    for(let u=a+2;u<b;u+=10)seam('#eaaa75',1,[u,0],[u+4,0]);
    for(let u=a;u<b;u+=6)for(const v of [-half+1,half-2])seam('#75607a',1,[u,v],[u,v+1]);
    for(const u of [a+2,b-2])gatepost(u,-half-2);
    suspension(-half);
  }
  function truss(){
    for(const u of pylons){
      block(u-2,-half+2,33,4,2*half-4,4,paintwork);
      pylon(u,half+1);
    }
    suspension(half);
    for(const u of [first+2,last-2])gatepost(u,half+2);
  }
  const span=[-44,-66,196,160];
  let art;
  // The deck is a separate picture, because boats pass below it.
  function prepare(){
    const scene=ctx;
    art=document.createElement('canvas');art.width=span[2];art.height=span[3];
    ctx=art.getContext('2d');at(-span[0],-span[1],deck);ctx=scene;
  }
  const beacons=()=>pylons.flatMap(u=>[-half-1,half+1].map(v=>{const [x,y]=iso(u,v,48);return [x,y];}));
  function bulbs(l,t){
    // Warm bulbs along the near cable light up one after another.
    at(l.bridgeX,l.bridgeY,()=>{
      for(let u=first+5,k=0;u<last;u+=6,k++){
        const [x,y]=iso(u,half,cable(u));
        ctx.save();ctx.globalAlpha*=.45+.55*Math.max(0,Math.sin(t/900-k*.55));rect(x,y-1,2,2,'#ffe2a0');ctx.restore();
      }
    });
  }

  // ---- Boats
  function ferryboat(t){
    // A small excursion boat. The bow points up the river, along -v.
    for(let k=0;k<9;k++){
      const q=(k+t/260%1)/9;
      ctx.save();ctx.globalAlpha*=.6*(1-q);
      for(const s of [-1,1]){const [x,y]=iso(s*(3+q*9),15+q*34);rect(x,y,3-round(q),1,'#d6f3f7');}
      ctx.restore();
    }
    at(0,round(Math.sin(t/560)*.7),()=>{
      face('#0c17386e',[-3,15],[8,15],[8,-9],[3,-17],[-3,-9]);
      face(edge,[-6,14,5],[6,14,5],[5,13,-1],[5,-9,-1],[0,-18,1],[0,-19,6],[-6,-9,5]);
      face('#b23f4b',[-5,13,4],[5,13,4],[4,12,0],[-4,12,0]);
      face('#e2605a',[5,13,4],[5,-8,4],[0,-17,5],[0,-16,0],[4,-8,0],[4,12,0]);
      seam(cream,1,[-5,13,4],[5,13,4],[5,-8,4],[0,-17,5]);
      face('#c98a62',[-4,12,5],[4,12,5],[4,-8,5],[0,-15,5],[-4,-8,5]);
      block(-4,-5,5,8,15,6,['#fff0d6','#e6c9b4','#b8939c']);
      for(let k=0;k<3;k++)pane(4,-4+k*5,7,3,3,'v','#ffd98f',null);
      pane(-2,10,7,3,3,'u','#ffd98f',null);
      seam('#e2605a',1,[-4,10,11],[4,10,11],[4,-5,11]);
      const [x,y]=iso(0,-13,5);light(x,y-2,cream,8);
      const [a,b]=iso(0,12,5),wave=round(Math.sin(t/300));
      rect(a,b-9,1,9,edge);poly('#7fe0d0',a+1,b-9,a+7,b-8+wave,a+1,b-5);
    });
    halo(...iso(5,3,3),22,'#ffcf83',.35,.6);
  }
  // A sailing dinghy tied to a jetty. The bow points to the quay.
  function mooring(sail,t){
    for(let k=0;k<3;k++)rect(-13+k*8+round(Math.sin(t/430+k)*2),6+k*3,5,1,'#8fd0e666');
    at(0,round(Math.sin(t/760)*.8),()=>{
      face(edge,[-13,-5,5],[8,-5,5],[16,0,6],[14,1,-1],[8,5,-1],[-12,5,-1],[-13,5,5]);
      face('#f3dcc6',[-12,4,4],[8,4,4],[14,0,5],[13,0,0],[8,4,0],[-11,4,0]);
      seam(sail,1,[-12,4,2],[8,4,2],[13,1,2]);
      face('#a4604f',[-12,-4,5],[8,-4,5],[14,0,5],[8,4,5],[-12,4,5]);face('#6f3f48',[-9,-2,5],[4,-2,5],[4,2,5],[-9,2,5]);
      const [x,y]=iso(3,0,5),[a,b]=iso(-10,0,8),[c,d]=iso(13,0,7),sway=round(Math.sin(t/760)*.6);
      line(a,b,x,y-3,edge);
      poly(sail,x+sway,y-23,x,y-4,a+1,b-1);poly('#00000026',x+sway,y-23,x,y-4,x-4,y-6);
      poly(cream,x+2+sway,y-20,c,d-1,x+2,y-4);
      rect(x+sway,y-25,1,2,edge);line(x+sway,y-24,x,y,edge);light(x+sway,y-26,cream,6);
    });
  }
  function lantern(t,k){
    const bob=round(Math.sin(t/700+k*2)*.7);
    rect(-2,3+bob,5,1,'#ffb86680');rect(-1,5+bob,3,1,'#ffb86650');
    rect(-3,1+bob,7,2,'#4a2f45');rect(-2,-4+bob,5,5,'#ff9b5e');rect(-1,-4+bob,3,5,'#ffd27d');rect(0,-3+bob,1,3,'#fff6cf');rect(-2,-5+bob,5,1,'#b8544c');
    halo(0,-1,14,'#ffa552',.55+.1*Math.sin(t/430+k*3));
  }
  // Positions of everything that drifts. The second value is the distance from the north quay.
  function afloat(l,t){
    const list=[],length=l.width+120;
    const add=(x,d,paint)=>list.push({x:round(x),y:round(quayLine(l,x)+d),near:x-l.bridgeX<d-17,paint});
    add((t/71+l.bridgeX-58)%length-60,57,()=>ferryboat(t));
    for(let k=0;k<9;k++)add(length-60-(t/190+k*197+(k*71)%90)%length,25+(k*13)%17+2*Math.sin(t/2600+k),()=>lantern(t,k));
    return list;
  }
  // Order: ripples, boats below the bridge, the deck, then boats in front of it.
  function draw(l,t,visible){
    ripples(l,t);
    const list=afloat(l,t).filter(({x,y})=>visible(x,y,50));
    for(const {x,y,near,paint} of list)if(!near)at(x,y,paint);
    ctx.drawImage(art,l.bridgeX+span[0],l.bridgeY+span[1]);
    for(const {x,y,near,paint} of list)if(near)at(x,y,paint);
  }
  return {quayLine,water,prepare,draw,truss,beacons,bulbs,mooring};
})();
