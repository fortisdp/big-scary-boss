'use strict';

const CityWorld=(()=>{
  const {edge,cream,diamond,slab,halo,light,streetLamp,tree,tower,person}=CityPaint;
  let ground,back,layer,layout,points,lamps=[],steam=[],lanes=[],scenes=[],boats=[],hoist;
  function road(x,y,p,rand){
    diamond(x,y,p-12,'#15192e');
    diamond(x,y+1,p-14,'#474d77');
    diamond(x,y-1,p-15,'#8183a1');
    diamond(x,y-1,p-17,'#555e83');
    diamond(x,y-1,p-24,'#373d66');
    diamond(x,y-2,p-26,rand()>.4?'#2e355a':'#343957');
    for(let j=0;j<45;j++){
      const u=(rand()-.5)*(p-22),v=(rand()-.5)*(p-22);
      rect(x+u+v,y+(u-v)/2,2+rand()*5,1,rand()>.5?'#13173749':'#7fa0ce33');
    }
    for(const s of [-1,1]){
      for(let j=9;j<p-22;j+=12){
        const px=x+s*j,py=y+(p-j)/2;
        line(px,py,px+s*5,py-2.5,'#8d87a36e');
        line(px,py-13,px+s*5,py-15.5,'#99a6c87f');
      }
      if(rand()<.48){
        for(let j=0;j<5;j++){
          const px=x+(16+j*3)*s,py=y+(p-16-j*3)/2;
          line(px-4*s,py-2,px+4*s,py+2,'#a3a2bc',1);
        }
      }
    }
  }
  function park(x,y){
    // A shallow circular basin at the end of the pedestrian square. Its jets are animated.
    for(const [r,c] of [[51,'#aa7e80'],[48,'#ecc192'],[45,'#604c6e'],[39,'#9b7180'],[32,'#433854']])
      oval(x,y,r,round(r*.48),c);
    for(let k=0;k<16;k++){
      const a=k*Math.PI/8;
      rect(x+42*Math.cos(a)-1,y+20*Math.sin(a)-1,3,2,'#ffdf90');
    }
    for(const s of [-1,1]){
      for(let i=0;i<5;i++)tree(x+s*(21+i*10),y-31+i*5,7+i%3,i===2);
      streetLamp(x+55*s,y+2);lamps.push([x+55*s,y-11,cream]);
    }
    for(const [r,c] of [[29,edge],[27,'#b7aac0'],[24,'#57729e'],[22,'#1f7d9c'],[19,'#3db5d2']])
      oval(x,y-1,r,round(r/2),c);
    for(const [r,c] of [[9,edge],[8,'#cdbabb'],[6,'#4fa8c4']])oval(x,y-12,r,round(r*.45),c);
    rect(x-3,y-11,7,9,edge);rect(x-2,y-10,5,8,'#a58d9c');rect(x-2,y-10,2,8,'#d9c6c0');
    for(const s of [-1,1]){
      for(let i=0;i<3;i++)CityPaint.bush(x+s*(24+i*9),y+30-i*4,5,i===1);
      CityPaint.bench(x+s*40,y+17,s>0);
    }
  }
  const cargo=[['#c07869','#993e4f','#572f4e'],['#6591a9','#346587','#233958'],['#e8a05f','#ab5e43','#713e4c']];
  function container(x,y,colors){
    slab(x,y,14,10,colors);
    for(let m=2;m<14;m+=3){
      rect(x-m,y-m/2-2,1,8,'#ffffff40');
      rect(x+m,y-m/2-2,1,8,'#14132b80');
    }
  }
  // The crane unloads this barge. Its middle berth is left for the moving container.
  function barge(x,y){
    const {iso,face,seam,block,pane}=CityPaint;
    at(x,y,()=>{
      face('#0c17386e',[-9,-31,-3],[11,-31,-3],[11,51,-3],[-9,51,-3]);
      face(edge,[-9,-24,2],[0,-34,3],[9,-24,2],[9,49,2],[9,49,-4],[-9,49,-4]);
      face('#7a3048',[9,-24,1],[9,48,1],[9,48,-3],[9,-24,-3]);face('#99404f',[-8,48,1],[8,48,1],[8,48,-3],[-8,48,-3]);
      face('#6b6d8f',[-8,-24,2],[0,-32,2],[8,-24,2],[8,48,2],[-8,48,2]);seam('#f0c48a',1,[-8,48,2],[8,48,2],[8,-24,2],[0,-32,2]);
      container(...iso(0,-16,2),cargo[1]);container(...iso(0,16,2),cargo[0]);
      block(-6,31,2,12,13,10,['#e6d3c4','#fff0d6','#b8939c']);pane(-4,44,6,8,4,'u','#ffd98f');for(const v of [32,38])pane(6,v,6,4,4,'v','#ffd98f');
      const [a,b]=iso(0,36,12);rect(a,b-8,1,8,edge);light(a,b-9,cream,9);
    });
  }
  function crane(x,y){
    const iron='#432d4b',beam='#e69442';
    slab(x,y,12,5,['#545576','#3b4569',edge]);
    for(let i=0;i<7;i++){
      const a=y-13-i*10;
      rect(x-5,a,11,12,iron);rect(x-3,a+1,7,9,'#694952');
      line(x-4,a,x+3,a+9,beam);line(x+3,a,x-4,a+9,'#cf7138');
      rect(x-5,a,10,1,beam);
    }
    path(iron,2,x-21,y-80,x,y-100,x+57,y-80);
    path(beam,1,x-22,y-81,x,y-100,x+57,y-81);
    rect(x-26,y-84,89,8,iron);
    for(let i=-25;i<59;i+=7)path(beam,1,x+i,y-83,x+i+3,y-77,x+i+7,y-83);
    rect(x-26,y-85,89,2,'#ffbb57');rect(x-27,y-78,91,2,'#c96e3c');
    slab(x-19,y-70,6,8,['#7c8aa8','#4d5678','#27324f']);
    box(x+2,y-79,14,13,2,edge);rect(x+5,y-77,9,9,beam);rect(x+7,y-76,6,5,cream);
    lamps.push([x,y-100,red],[x+62,y-85,red]);
    hoist=[x,y];
  }
  // One container travels from the barge to the stacks and back again. Every stop is
  // [second, place, rope]: place 0 is the barge, place 1 the stack, rope 1 is lowered.
  const berth=[24,-39],stack=[49,-27];
  const shift=[[0,0,0],[2,0,1],[3,0,1],[5,0,0],[9,1,0],[11,1,1],[12,1,1],[14,1,0],[18,1,0],[20,1,1],[21,1,1],[23,1,0],[27,0,0],[29,0,1],[30,0,1],[32,0,0],[36,0,0]];
  function lift(t){
    if(!hoist)return;
    const [x,y]=hoist,now=t/1000%36,n=shift.findIndex(([at])=>at>now)-1;
    const [[a,p,r],[b,o,s]]=[shift[n],shift[n+1]],q=(now-a)/(b-a),ease=q*q*(3-2*q);
    const place=p+(o-p)*ease,rope=r+(s-r)*ease,[u,floor]=berth.map((v,i)=>round(v+(stack[i]-v)*place));
    const hook=round(-55+(floor+55)*rope),held=now>=2.5&&now<11.5||now>=20.5&&now<29.5;
    const [cu,cv]=held?[u,hook]:now>=11.5&&now<20.5?stack:berth;
    container(x+cu,y+cv,cargo[2]);
    rect(x+u-4,y-77,9,4,edge);rect(x+u-3,y-76,7,2,'#ffbb57');
    for(const k of [-3,3])rect(x+u+k,y-73,1,hook-10+73,edge);
    rect(x+u-5,y+hook-12,11,3,edge);rect(x+u-4,y+hook-11,9,1,'#ffbb57');
  }
  // Smoke leaves a chimney as a thin trail, spreads and drifts off with the breeze.
  function smoke(x,y,t,size){
    for(let k=0;k<6;k++){
      const q=(t/5600+k/6)%1,r=round((1+q*4.4)*size);
      const u=round(x+q*q*13*size+Math.sin(q*7+x)*1.5),v=round(y-1-q*38*size);
      ctx.save();ctx.globalAlpha*=.36*Math.min(1,q*9)*(1-q);
      oval(u,v,r,r,'#cbbfe0');
      if(r>1)oval(u-1,v-1,r-1,r-1,'#f3e8f2');
      ctx.restore();
    }
  }
  function port(x,y,rand,flip){
    at(x,y,()=>{
      for(let j=0;j<4;j++){
        const a=-30+j*16,b=-12+j*8;
        slab(a,b,14,14,flip?['#5f6f8d','#46587a','#2c3657']:['#796886','#614769','#353652']);
        for(let i=0;i<4;i++)line(a-8+i*3,b-14+i*1.5,a+2+i*3,b-19+i*1.5,flip?'#86a9bd':'#c98782');
        for(const k of [-9,-5])rect(a+k,b-5+(k+14)/2,3,5,j%2?'#ffcf83':'#3a3a5e');
      }
      for(const u of flip?[-13]:[-21,-5]){
        const b=u/2-5;
        rect(u-4,b-47,8,36,edge);rect(u-2,b-47,4,36,'#ab5659');
        for(let j=0;j<3;j++)rect(u-3,b-42+j*10,6,4,'#e7ac89');
        steam.push([x+(flip?-u:u),y+b-47,rand()*2400]);
      }
      tree(-45,4,8);tree(-57,-3,6);
      for(const s of [-1,1]){
        for(let j=0;j<3;j++)slab(s*(25+j*10),-s*(14-j*5),8,6,['#c07f69','#a95350','#704863']);
        streetLamp(s*23,18);
      }
    },flip);
  }
  function streetFurniture(x,y,n){
    for(const side of [-1,1]){
      for(let i=0;i<4;i++){
        const a=x+side*(44+i*6),b=round(y+17-i*3);
        line(a,b,a+5*side,b+3,'#b4b7c864');
      }
      const a=x+side*36,b=y+19;
      if((n+side)%3!==0){
        slab(a,b,5,3,['#789b9c','#515b80','#202d50']);
        oval(a,b-5,5,3,n%3===0?'#c26892':'#24827c');
        rect(a-2,b-7,4,1,n%3===0?'#ff9178':'#68b59a');
      }else{
        rect(a,b-12,1,13,edge);rect(a-4,b-15,9,6,edge);
        rect(a-3,b-14,7,4,'#499ba9');rect(a-2,b-13,5,1,'#ffeaa7');
      }
    }
  }
  // Trees line the far kerb of an office. An annex takes the middle of one row.
  const annex={4:22,6:22,7:36};
  function forecourt(x,y,p,n,rand){
    const c=['#b57568','#d46c56','#b4548d','#ac67ac','#6a91cd','#469b98','#9a6481','#457bab','#64db8c','#ec9450','#659bec','#ff8665','#d9a05c'][n];
    diamond(x,y,60,edge);diamond(x,y-1,59,c);diamond(x,y-1,56,'#49577a');
    for(const s of [-1,1]){
      const h=s===(n%2?1:-1)&&annex[n];
      for(let j=0;j<4;j++){
        const k=45+j*11,v=y-round((p-k)/2)+15;
        if(h&&j===2){
          tower(x+53*s,y-11,13,h,rand,false);
          CityPaint.ribbon(x+53*s,y-22,13,n===7?'#58f0ff':'#898fff');
        }
        if(!h||j===3)tree(x+k*s,v,6+Math.floor(rand()*3),n===3&&j%2>0);
      }
      const k=round(p*.48);
      streetLamp(x+s*k,y+(p-k)*.5-14,n!==7&&n!==4);
    }
  }
  const quayLine=x=>River.quayLine(layout,x);
  function freightYard(bridgeX){
    const {width,bottom}=layout;
    const rand=rng(922);
    for(let x=0;x<width;x++){
      const y=quayLine(x);
      rect(x,y+146,1,23,edge);rect(x,y+147,1,20,'#303451');
      if(x%16<9)rect(x,y+156,1,1,'#96859a');
      if(x%14<6)rect(x,y+111,1,2,'#ffac5e');
      for(let d=113;d<bottom-y;d+=10){
        if(rand()>.5)rect(x,y+d+rand()*9,rand()*4,1,'#998cba34');
      }
    }
    // The through road runs on from the bridge through the dockyards.
    for(let i=112;bridgeX+i<width;i++){
      const x=bridgeX+i,y=quayLine(x)+i;
      rect(x,y-10,1,23,edge);rect(x,y-9,1,20,'#424561');
      if(i%13<6)rect(x,y,1,1,'#eaaa75');
    }
    // A second street lattice starts on the far side of the quay. The bridge
    // continues between the first two columns, never through a building.
    const lots=[];
    const span=Math.ceil((width+bottom*2)/112)+2;
    for(let row=0;row<span;row++){
      const u=213+112*row;
      for(let col=-span;col<=span;col++){
        const v=56+112*col,x=bridgeX+u-v,y=quayLine(x)+u;
        if(x< -100||x>width+100||y< -60||y>bottom+104)continue;
        road(x,y,112,rand);
        lots.push({x,y,row,col});
      }
    }
    return lots.sort((a,b)=>a.y-b.y);
  }
  // Low houses, sports and workshops keep the south bank calm next to the harbour.
  const quayside={
    0:{'-3':'works','-2':'basketball','-1':'fountain',0:'market',1:'row',6:'gazebo'},
    1:{'-2':'homes','-1':'depot',0:'quarter',2:'homes',3:'row',4:'quarter',5:'oak'},
    2:{'-1':'glass',0:'quarter',1:'homes',2:'works',4:'football'},
    3:{0:'gazebo',2:'quarter',3:'homes'},
    4:{1:'homes',2:'garden'}
  };
  function southBank(lots,attractions,bridgeX){
    const {width,bottom}=layout,rand=rng(922);
    for(let x=bridgeX-57;x<width+25;x+=64){
      const y=quayLine(x)+129;
      // Leave the road off the bridge and the foot of the crane free.
      if(y>bottom+45||[131,262].some(d=>Math.abs(x-bridgeX-d)<36))continue;
      for(let j=0;j<3;j++){
        // The crane needs one low stack to put its load on.
        const high=rand()>.6&&!(x===bridgeX+327&&j===0)?2:1;
        for(let k=0;k<high;k++)container(x+j*16-16,y+8-j*8-10*k,cargo[Math.floor(rand()*3)]);
      }
      streetLamp(x-28,y+29,false);
      light(x+13,y-24,'#ff7649');
    }
    // The crane stands on the quay wall, clear of the road that leaves the bridge.
    const foot=[bridgeX+262,quayLine(bridgeX+262)+122];
    barge(foot[0]+berth[0],foot[1]+berth[1]+3);crane(...foot);
    for(const {x,y,row,col} of lots){
      const own=rng(6100+row*211+(col+20)*37);
      const active=points.findIndex(b=>b.row===row&&b.col===col);
      if(active>=0){
        const {px,py}=points[active];
        forecourt(px,py,112,active,own);
        streetFurniture(px,py,active);continue;
      }
      const spot=attractions.find(p=>p.row===row&&p.col===col),corner=Pastimes.quay(row,col);
      if(spot){CitySecrets.paint(spot);continue;}
      if(corner){Pastimes.draw(corner,x,y,lamps);continue;}
      if(Harbour.lot(x,y,row,col,lamps))continue;
      const kind=quayside[row]?.[col]||'homes';
      if(kind==='homes'||kind==='quarter')Townscape[kind](x,y,own,steam);
      else Districts.draw(kind,x,y,lamps);
      if(Districts.lively.has(kind))scenes.push([kind,x,y]);
    }
    // A lit pedestrian promenade and moorings continue past the freight depot.
    for(let x=bridgeX-111;x> -48;x-=53){
      const y=quayLine(x);
      if(y>bottom-88)continue;
      streetLamp(x,y+132,true);tree(x-14,y+140,8);tree(x+12,y+126,7,true);
      if((bridgeX-x-111)%159!==0)continue;
      // The jetty nearest to the terminal belongs to the ferry.
      const ferry=Math.abs(x-points[11].px+91)<30;
      for(let i=0;i<28;i++)rect(x-i,y+(ferry?105:108)-i*.5,7,ferry?7:3,i%4?'#976364':'#664754');
      if(ferry)for(const i of [2,14,26])rect(x-i,y+102-i*.5,2,5,edge);
      else for(const s of [-1,1])boats.push([x-12+s*14,y+98-7*s,s<0?'#58bed5':'#fa7366']);
    }
  }
  function build(){
    layout=CityCamera.world;
    if(ground)return;
    points=blocks(W,H,layout);
    const {width,height,pitch:p,ox,oy,river}=layout;
    const previous=ctx;
    ground=document.createElement('canvas');ground.width=width;ground.height=height;
    ctx=ground.getContext('2d');
    const rand=rng(3541),plots=[];
    lamps=[];steam=[];lanes=[];scenes=[];boats=[];
    rect(0,0,width,height,'#272946');
    const span=Math.ceil(width/2/p)+1;
    const from=-Math.ceil(oy*2/p)-2,to=Math.ceil((height-oy)*2/p)+2;
    for(let j=from;j<=to;j++)for(let i=-span;i<=span;i++){
      if((i+j)%2||i+j>=river)continue;
      const x=ox+i*p,y=oy+j*p/2;
      road(x,y,p,rand);
      plots.push({x,y,i,j});
    }
    lanes=MotorPool.routes(layout,rand).filter(([s,b])=>!Townscape.lane(layout,s,b));
    const {bridgeX,bridgeY}=layout;
    River.water(layout,rand);River.prepare();
    const southLots=freightYard(bridgeX);
    Townscape.rails(layout);
    // Lots beyond the tram street get their own layer, because the tram passes in front.
    back=document.createElement('canvas');back.width=width;back.height=oy;
    layer=document.createElement('canvas');layer.width=width;layer.height=height;
    const far=back.getContext('2d'),near=layer.getContext('2d');
    ctx=far;
    Townscape.station(layout,lamps);
    ctx=near;
    Gardens.draw(layout);
    Townscape.walks(layout,lamps,rng(816));
    const attractions=CitySecrets.places(layout);
    for(const {x,y,i,j} of plots){
      ctx=Townscape.behindTram(i,j)?far:near;
      // A seed per plot keeps every other building in place when one of them changes.
      const own=rng(5000+(i+20)*97+(j+30)*1009);
      const n=points.findIndex(b=>b.i===i&&b.j===j);
      if(n===0)continue;
      if(n>0){
        forecourt(points[n].px,points[n].py,p,n,own);
        streetFurniture(points[n].px,points[n].py,n);continue;
      }
      if(Gardens.contains(i,j,layout)||Townscape.grove(i,j))continue;
      const spot=attractions.find(q=>q.i===i&&q.j===j),corner=Pastimes.site(i,j);
      if(spot){
        if(spot.id==='pool')park(x,y);
        else CitySecrets.paint(spot);
      }else if(corner)Pastimes.draw(corner,x,y,lamps);
      else if(j+i===river-1&&i>2&&i%2===1)port(x,y,own,i%4===1);
      else{
        const kind=Districts.site(i,j)||Townscape.kind(i,j);
        if(Districts.lively.has(kind))scenes.push([kind,x,y]);
        if(Townscape.lots[kind])Townscape.lots[kind](x,y,own,steam,lamps);
        else Districts.draw(kind,x,y,lamps);
      }
    }
    ctx=near;
    at(bridgeX,bridgeY,River.truss);
    for(const [x,y] of River.beacons())lamps.push([bridgeX+x,bridgeY+y,red]);
    southBank(southLots,attractions,bridgeX);
    for(let x=14;x<width;x+=62){
      if(Math.abs(x-bridgeX)<36)continue;
      streetLamp(x,quayLine(x)-3,x%4===0);
    }
    const haze=ctx.createLinearGradient(0,0,0,oy*.89);
    haze.addColorStop(0,'#4c508170');haze.addColorStop(.6,'#6652ac22');haze.addColorStop(1,'#283a6800');
    rect(0,0,width,oy,haze);
    for(const {x,y,i,j} of plots){
      if((i+j)%4===0)halo(x+45,y+14,59,'#337cf7',.32,.56);
      else halo(x-43,y+18,37,'#fa795e',.23,.6);
      if(j<-1)halo(x,y-44,73,j%2?'#805ab7':'#326bcc',.31);
    }
    ctx=previous;
  }
  function traffic(t,visible){
    const {width,bottom}=layout;
    const colors=['#e56159','#56bcde','#ffd36f','#e8d6cb','#ee8870'];
    for(const {x,y,s,dir,kind,lane} of MotorPool.traffic(layout,lanes,t)){
      if(visible(x,y))MotorPool.draw(x,y,s,dir,kind,t+639*lane);
    }
    for(const [i,[s,b,k]] of lanes.entries()){
      const x=(k*width+t/130)%(width+14)-7,y=b+x*s/2-10;
      if(visible(x,y)&&y<quayLine(x)-14&&y<bottom+15)person(x,y,t,colors[i%5]);
    }
  }
  function draw(t){
    const cityView=CityCamera.view;
    const x0=round(cityView.left),y0=round(cityView.top);
    const w=Math.ceil(layout.viewWidth/cityView.zoom),h=Math.ceil(layout.viewHeight/cityView.zoom);
    const visible=(x,y,r=60)=>x>x0-r&&x<x0+w+r&&y>y0-r&&y<y0+h+r;
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();ctx.translate(-x0,-y0);
    ctx.drawImage(ground,0,0);River.draw(layout,t,visible);traffic(t,visible);
    ctx.drawImage(back,0,0);Townscape.tram(layout,t);ctx.drawImage(layer,0,0);

    // Windows and lanterns breathe softly. Aviation lights pulse a little stronger.
    for(const [i,[x,y,c]] of lamps.entries()){
      if(!visible(x,y,9))continue;
      const wave=Math.sin(t/(c===red?620:1500)+i*2.4);
      ctx.save();ctx.globalAlpha=c===red?.5+.5*wave:.74+.26*wave;light(x,y,c,7);ctx.restore();
    }
    for(const [x,y,seed,size=1] of steam)if(visible(x,y,50))smoke(x,y,t+seed,size);
    Harbour.sailing(points[11],t);
    for(const [x,y,sail] of boats)if(visible(x,y))at(x,y,()=>River.mooring(sail,t+x*37));
    if(visible(layout.bridgeX+60,layout.bridgeY,140))River.bulbs(layout,t);
    lift(t);
    for(const [kind,x,y] of scenes)if(visible(x,y,90))Districts.animate(kind,x,y,t);
    Pastimes.animate(layout,t,visible);
    CitySecrets.loops(layout,t,visible);
    for(const [n,b] of points.entries()){
      const {px:x,py:y}=b;
      if(!visible(x,y,towerHeights[n]+66))continue;
      if(n===11){Harbour.terminal(x,y,t,selection===n);continue;}
      const state=districtStatus(save,n);
      Landmarks.paint(n,x,y,state,selection===n,t);
    }
    Townscape.busker(layout,t);
    Gardens.animate(layout,t);
    Harbour.gulls(layout,t,visible);
    const vignette=ctx.createRadialGradient(x0+w/2,y0+h*.4,h*.21,x0+w/2,y0+h*.4,Math.hypot(w,h)/2);
    vignette.addColorStop(0,'#14123b00');vignette.addColorStop(.72,'#15194206');vignette.addColorStop(1,'#110f3566');
    rect(x0,y0,w,h,vignette);
    const current=points[Progress.ids.indexOf(save.current)+1];
    const x=current.px-25,y=current.py+25;
    halo(x,y,28,'#00d9ff',.82,.56);
    oval(x,y,13,6,'#49e6f3');oval(x,y,11,5,'#246db0');oval(x,y,8,3,'#18395b');
    at(x,y-1,()=>{ctx.scale(1.35,1.35);miniPerson(0,0,true,0);});
    if(t%1860<735)spark(x-10,y-7,'#8dfeff',2);
    CitySecrets.draw(layout);
    ctx.restore();
  }
  return {build,draw};
})();
