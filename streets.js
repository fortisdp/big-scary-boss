'use strict';

const CityWorld=(()=>{
  const {edge,cream,diamond,slab,halo,light,streetLamp,tree,tower,person}=CityPaint;
  let layer,layout,points,lamps=[],steam=[],lanes=[],boatPath;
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
  function park(x,y,p,rand){
    diamond(x,y,p-23,'#20384f');diamond(x,y,p-28,'#226060');
    diamond(x,y,p-32,'#164956');
    for(let k=-4;k<=4;k++)for(const s of [-1,1])line(x-63,y-31*s+k,x+63,y+31*s+k,'#777796');
    for(let j=0;j<28;j++){
      const u=(rand()-.5)*(p-28),v=(rand()-.5)*(p-28);
      if(Math.abs(u)>12&&Math.abs(v)>12)tree(x+u+v,y+(u-v)/2,round(rand()*5)+5,rand()>.88);
    }
    for(const [r,c] of [[29,edge],[27,'#b7aac0'],[24,'#57729e'],[22,'#1f7d9c'],[19,'#3db5d2']])
      oval(x,y-1,r,round(r/2),c);
    for(const s of [-1,1])for(let j=0;j<3;j++){
      const d=j*4;path('#b2faff',1,x,y-26+d,x+6*s,y-28+d,x+(13-d/2)*s,y-22+d,x+16*s,y-4);
    }
    rect(x-3,y-31,6,28,'#54b8fd');rect(x-1,y-32,3,25,cream);halo(x,y-17,35,'#58dbff',.8);
    for(let i=0;i<6;i++)lamps.push([x+rand()*30-15,y-6-rand()*25,'#bcf7ff']);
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
    box(x+2,y-79,14,13,2,edge);rect(x+5,y-77,9,9,beam);rect(x+7,y-76,6,5,cream);
    rect(x+47,y-76,1,26,iron);rect(x+50,y-76,1,26,iron);
    box(x+46,y-53,7,7,2,edge);rect(x+48,y-51,3,3,gold);
    lamps.push([x,y-100,red],[x+62,y-85,red]);
  }
  function cottage(x,y,r,rand){
    const roof=rand()>.5?'#aa4c59':'#406c91';
    slab(x,y,r,13,['#904757','#8c7893','#555676']);
    const b=y-13,d=r/2;
    poly(edge,x-r-3,b,x-r/2,b-d-10,x+2,b-d-13,x+r+3,b,x,b+d+3);
    poly(roof,x-r-2,b-1,x-r/2,b-d-9,x+r/2,b-8,x,b+d);
    poly('#703e5a',x-r/2,b-d-9,x,b-d-10,x+r+1,b-1,x+r/2,b-7);
    path('#dd9481',1,x-r-1,b,x,b+d,x+r+1,b);
    for(const s of [-1,1])for(let k=0;k<3;k++)rect(x+s*(5+k*5),y+d-10-k*2.5,3,4,rand()>.6?'#ffde9d':'#273c62');
    rect(x-3,y+d-6,5,6,edge);
  }
  function port(x,y,rand){
    for(let j=0;j<4;j++){
      const x0=x-30+j*16,y0=y-12+j*8;
      slab(x0,y0,14,14,['#796886','#614769','#353652']);
      for(let i=0;i<4;i++)line(x0-8+i*3,y0-14+i*1.5,x0+2+i*3,y0-19+i*1.5,'#c98782');
    }
    for(const u of [-21,-5]){
      const a=x+u,b=y+u/2-5;
      rect(a-4,b-47,8,36,edge);rect(a-2,b-47,4,36,'#ab5659');
      for(let j=0;j<3;j++)rect(a-3,b-42+j*10,6,4,'#e7ac89');
      steam.push([a,b-47,rand()*2400]);
    }
    tree(x-45,y+4,8);tree(x-57,y-3,6);
    for(const s of [-1,1]){
      for(let j=0;j<3;j++)slab(x+s*(25+j*10),y-s*(14-j*5),8,6,['#c07f69','#a95350','#704863']);
      streetLamp(x+s*23,y+18);
    }
  }
  function billboard(x,y){
    // The local cinema advertises the game above a row of late-night shops.
    slab(x,y,34,18,['#555b85','#695576','#473456']);
    CityPaint.ribbon(x,y-17,35,'#fa8e6e',2);
    for(const s of [-1,1])for(let i=0;i<5;i++){
      const a=x+s*(5+i*6),b=round(y+2-i*3);
      rect(a-2,b,4,8,edge);rect(a-1,b+1,3,6,i%3?'#ffe69b':'#ff8d71');
    }
    for(const s of [-1,1])rect(x+s*18,y-38,3,24,edge);
    box(x-35,y-49,71,31,3,edge);box(x-33,y-47,67,27,2,'#d16671');rect(x-31,y-45,63,23,'#401e44');
    label('BIG SCARY',x,y-43,'#ff9a76',1,'center',0);
    label('BOSS',x,y-33,'#fff0a9',1,'center',1);
    for(let i=0;i<7;i++)rect(x-30+i*10,y-47,2,1,cream);
    halo(x,y-35,46,'#ff574a',.44,.67);
    lamps.push([x-32,y-46,'#ffd071'],[x+31,y-46,'#ffd071']);
    streetLamp(x+28,y+13);tree(x-33,y+4,6);
  }
  function arcade(x,y){
    // A bright open-air diner on the promenade.
    slab(x-15,y+1,27,15,['#90c9ca','#7284a4','#475474']);
    for(const dx of [-23,-15,-7]){
      rect(x+dx-2,y-14,5,12,edge);rect(x+dx-1,y-13,3,8,'#ffc581');
    }
    for(const s of [-1,1]){
      rect(x+s*27,y-18,4,26,edge);rect(x+s*27+1,y-18,2,26,'#ffbf82');
    }
    slab(x,y-12,44,6,['#5682a1','#ab365b','#802955']);
    diamond(x,y-18,41,'#eb5a5f');diamond(x,y-18,34,'#f9c284');diamond(x,y-18,31,'#7e4961');
    CityPaint.ribbon(x,y-15,44,'#ffb764',2);
    for(const sign of [-1,1])for(let i=0;i<6;i++)rect(x+sign*(3+7*i),y+5-i*3.5,3,2,cream);
    rect(x+15,y-45,2,27,edge);
    box(x-4,y-53,41,16,3,edge);box(x-2,y-51,37,12,2,'#ef595f');
    label('24/7',x+16,y-49,cream,1,'center',1);
    halo(x+16,y-45,27,'#ff5b57',.64);halo(x,y+3,44,'#ffbe69',.66,.61);
    for(const [u,v] of [[-41,9],[-24,19],[-6,26]]){
      oval(x+u,y+v,6,3,edge);rect(x+u-1,y+v-5,2,5,edge);
      oval(x+u,y+v-5,5,2,'#ff9868');rect(x+u-1,y+v-9,2,4,paper);
    }
    streetLamp(x+39,y+14,false);
  }
  function streetFurniture(x,y,n,rand){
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
    const sign=n%2?1:-1;
    if(n===1||n===0||n===2){
      const a=x+sign*55,b=y-14;
      tree(a,b,8,n===0);tree(a+sign*13,b+5,7,n===0);
    }
    if(n===0)for(const s of [-1,1]){
      tree(x+s*51,y+5,8,true);
      light(x+s*26,y+18,'#ffd180',10);
    }
    if(n===4||n===7||n===6){
      const a=x+sign*53,b=y-11;
      tower(a,b,13,n===7?36:22,rand,false);
      CityPaint.ribbon(a,b-11,13,n===7?'#58f0ff':'#898fff');
    }
  }
  function neighbourhood(x,y,p,row,rand){
    const tall=row<0;
    if(row>=2&&rand()>.37){
      for(const [a,b] of [[0,-18],[-36,0],[39,1],[0,18]]){
        cottage(x+a,y+b,18,rand);tree(x+a+20,y+b+5,6);
      }
    }else{
      const lots=[[0,-23],[-43,0],[-6,1],[38,2],[0,22]];
      for(const [a,b] of lots){
        const r=round(13+rand()*9);
        const h=round((tall?24:12)+rand()*(row< -1?67:row===-1?31:20));
        tower(x+a,y+b,r,h,rand,tall);
        if(rand()>.42)lamps.push([x+a,y+b-h+1,'#ffc465']);
      }
    }
    if(rand()>.3)streetLamp(x+44,y+20,false);
    for(let i=0;i<4;i++)tree(x-39-i*10,y+22-i*5,5+round(rand()*2));
  }
  function forecourt(x,y,p,n,rand){
    const c=['#b57568','#d46c56','#b4548d','#ac67ac','#6a91cd','#469b98','#9a6481','#457bab'][n];
    if(n===0){
      diamond(x,y,p-24,'#34635d');diamond(x,y,p-31,'#193955');
      diamond(x,y,65,'#dac086');diamond(x,y,63,'#524463');
    }
    diamond(x,y,60,edge);diamond(x,y-1,59,c);diamond(x,y-1,56,'#49577a');
    for(const s of [-1,1]){
      for(let j=0;j<5;j++){
        const k=round((.45+.34*rand())*p);
        const u=y-(p-k)*.5+11+rand()*9;
        tree(x+k*s,u,round(5+rand()*6),n===0||n===3&&j%2);
      }
      const k=round(p*.48);
      streetLamp(x+s*k,y+(p-k)*.5-9,n!==7&&n!==4);
    }
  }
  function quayLine(x){return layout.oy+layout.pitch*layout.river/2-(x-layout.ox)/2;}
  function freightYard(bridgeX){
    const {width,bottom}=layout;
    const rand=rng(922);
    const cargo=[['#c07869','#993e4f','#572f4e'],['#6591a9','#346587','#233958'],['#e8a05f','#ab5e43','#713e4c']];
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
    for(let i=124;bridgeX+i<width;i++){
      const x=bridgeX+i,y=quayLine(x)+i;
      rect(x,y-10,1,23,edge);rect(x,y-9,1,20,'#424561');
      if(i%13<6)rect(x,y,1,1,'#eaaa75');
    }
    for(let x=bridgeX-57;x<width+25;x+=64){
      const y=quayLine(x)+129;
      if(y>bottom+45||Math.abs(x-bridgeX-131)<36)continue;
      for(let j=0;j<3;j++){
        const u=x+j*16-16,v=y+8-j*8;
        for(let k=0;k<(rand()>.6?2:1);k++){
          const h=v-10*k;
          slab(u,h,14,10,cargo[Math.floor(rand()*3)]);
          for(let m=2;m<14;m+=3){
            rect(u-m,h-m/2-2,1,8,'#ffffff40');
            rect(u+m,h-m/2-2,1,8,'#14132b80');
          }
        }
      }
      streetLamp(x-28,y+29,false);
      light(x+13,y-24,'#ff7649');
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
    lots.sort((a,b)=>a.y-b.y);
    for(const {x,y,row,col} of lots){
      const a=(col+2*row+1000)%8;
      const kind=row===0?['market','row','garden','depot','row','depot','court','orchard'][a]:
        ['court','depot','towers','glass','towers','row','depot','towers'][a];
      if(kind==='towers')neighbourhood(x,y,112,0,rand);
      else Districts.draw(kind,x,y,lamps);
    }
    // A lit pedestrian promenade and moorings continue past the freight depot.
    for(let x=bridgeX-111;x> -48;x-=53){
      const y=quayLine(x);
      if(y>bottom-88)continue;
      streetLamp(x,y+132,true);tree(x-14,y+140,8);tree(x+12,y+126,7,true);
      if((bridgeX-x-111)%159!==0)continue;
      for(let i=0;i<28;i++)rect(x-i,y+108-i*.5,7,3,i%4?'#976364':'#664754');
      for(const s of [-1,1]){
        const a=x-11+s*13,b=y+98-7*s;
        poly(edge,a-13,b-6,a-3,b-6,a+13,b+3,a+10,b+7,a-5,b+3);
        poly('#e5b697',a-11,b-5,a-3,b-4,a+11,b+3,a+8,b+5,a-4,b+1);
        line(a-2,b,a-2,b-17,cream);
        poly(s<0?'#58bed5':'#fa7366',a,b-16,a+9,b-2,a,b-5);
        light(a,b-16,cream,7);
      }
    }
  }
  function water(rand,bridgeX){
    const {width,height}=layout;
    for(let x=0;x<width;x++){
      const y=quayLine(x);
      rect(x,y-3,1,120,'#22345c');
      for(const [off,c] of [[-3,'#9297af'],[-2,'#686a8c'],[1,'#3a3d68'],[6,'#1b2244'],
        [10,'#294c78'],[18,'#283e75'],[36,'#21396f'],[69,'#283f75'],[93,'#334877'],[103,'#202342'],[109,'#956d7c'],[113,'#443f68']])
        rect(x,y+off,1,121-off,c);
      if(y+113<height)rect(x,y+113,1,height,'#3e4165');
    }
    for(let i=0;i<width*3;i++){
      const x=rand()*width,d=rand()*91;
      rect(x,quayLine(x)+d+9,2+rand()*7,1,rand()>.54?'#73bbf23b':'#13234966');
    }
    for(let x=8;x<width;x+=31){
      const y=quayLine(x);
      rect(x,y,4,11,edge);
      const c=rand()>.55?'#ffac64':'#4bc6ff';
      halo(x,y+21,22,c,.21,1.37);
      for(let k=0;k<10;k++)rect(x-3+rand()*5,y+10+rand()*30,rand()*7,1,c+'70');
    }
    freightYard(bridgeX);
  }
  function bridge(x,y,deck){
    if(deck){
      for(let i=-29;i<148;i++){
        const a=x+i,b=y+i/2;
        rect(a,b-10,1,29,edge);rect(a,b-9,1,19,'#704363');rect(a,b-7,1,14,'#272942');
        rect(a,b-5,1,10,'#4e4766');if(i%13<6)rect(a,b,1,1,'#eaaa75');
        rect(a,b+11,1,3,'#a35b62');
      }
      return;
    }
    for(const side of [-1,1]){
      for(let j=0;j<2;j++){
        const a=x+18+j*80,b=y+9+j*40+side*9;
        rect(a-4,b-42,9,47,edge);rect(a-2,b-40,5,43,'#8f4359');rect(a-2,b-37,1,39,'#ff8663');
        rect(a-3,b-40,7,2,'#f3a967');
        if(side===-1)rect(a-2,b-36,4,19,'#d47360');
        lamps.push([a,b-43,red]);light(a,b-42,'#ff5656');
      }
      for(let i=-19;i<137;i++){
        const v=(i-18)/80,a=x+i,b=y+i/2+side*9;
        const drop=(v<0?-v:v>1?v-1:2.75*v*(1-v))*43;
        const top=round(b-40+Math.min(37,drop*(v<0||v>1?2:1)));
        if(i%7===0)rect(a,top,1,b-top,'#64384c');
        rect(a,top-1,1,3,'#512f4c');rect(a,top-1,1,1,'#ee896c');
      }
    }
  }
  function build(){
    layout=CityCamera.world;points=blocks(W,H,layout);
    const {width,height,pitch:p,ox,oy,river,plan}=layout;
    const rand=rng(3541),plots=[];
    lamps=[];steam=[];lanes=[];
    rect(0,0,width,height,'#272946');
    const span=Math.ceil(width/2/p)+1;
    const from=-Math.ceil(oy*2/p)-2,to=Math.ceil((height-oy)*2/p)+2;
    for(let j=from;j<=to;j++)for(let i=-span;i<=span;i++){
      if((i+j)%2||i+j>=river)continue;
      const x=ox+i*p,y=oy+j*p/2;
      road(x,y,p,rand);
      plots.push({x,y,i,j});
    }
    lanes=MotorPool.routes(layout,rand);
    const {bridgeX,bridgeY}=layout;
    boatPath={bridgeX,bridgeY};
    water(rand,bridgeX);
    bridge(bridgeX,bridgeY,true);
    const bg=ctx;
    layer=document.createElement('canvas');layer.width=width;layer.height=height;
    ctx=layer.getContext('2d');
    const attractions=CitySecrets.places(layout);
    for(const {x,y,i,j} of plots){
      const n=points.findIndex(b=>b.i===i&&b.j===j);
      if(n>=0){
        forecourt(points[n].px,points[n].py,p,n,rand);
        streetFurniture(points[n].px,points[n].py,n,rng(732+n));continue;
      }
      const spot=attractions.find(q=>q.i===i&&q.j===j);
      if(spot){
        const a=spot.x,b=spot.base;
        if(spot.id!=='pool'){
          diamond(x,y,78,'#414867');diamond(x,y,74,'#253352');
          for(const s of [-1,1]){
            line(x+s*58,y+3,x+s*12,y+26,'#737693',2);
            for(let k=0;k<4;k++)tree(x+s*(62-10*k),y-4-5*k,6+k%3,spot.id==='coffee'&&k===2);
            if(spot.id==='cinema'||spot.id==='light'){
              slab(x+s*41,y+7,12,9,['#65749a','#7e5876','#333b5f']);
              CityPaint.ribbon(x+s*41,y,12,s>0?'#ea9267':'#a574d0');
            }
          }
        }
        if(spot.id==='pool')park(a,b,Math.min(p,106),rand);
        else if(spot.id==='coffee')arcade(a,b);
        else if(spot.id==='cinema'){
          if(plan==='wide')crane(a-33,b-10);
          billboard(a,b);
        }else CitySecrets.kiosk(spot);
      }else if(j+i===river-1&&i>2&&i%2===1)port(x,y,rand);
      else{
        const district=Districts.site(plan,i,j);
        if(district)Districts.draw(district,x,y,lamps);
        else neighbourhood(x,y,p,j,rand);
      }
    }
    for(let x=14;x<width;x+=62){
      if(Math.abs(x-bridgeX)<36)continue;
      streetLamp(x,quayLine(x)-3,x%4===0);
    }
    if(bridgeX+150<width+35)crane(bridgeX+158,quayLine(bridgeX+158)+153);
    bridge(bridgeX,bridgeY,false);
    CitySecrets.fixture(layout);
    const haze=ctx.createLinearGradient(0,0,0,oy*.89);
    haze.addColorStop(0,'#4c5081a8');haze.addColorStop(.66,'#6652ac2d');haze.addColorStop(1,'#283a6800');
    rect(0,0,width,oy,haze);
    for(const {x,y,i,j} of plots){
      if((i+j)%4===0)halo(x+45,y+14,59,'#337cf7',.32,.56);
      else halo(x-43,y+18,37,'#fa795e',.23,.6);
      if(j<-1)halo(x,y-44,73,j%2?'#805ab7':'#326bcc',.31);
    }
    ctx=bg;
  }
  function traffic(t){
    const {width,bottom}=layout;
    const colors=['#e56159','#56bcde','#ffd36f','#e8d6cb','#ee8870'];
    for(const {x,y,s,dir,kind,lane} of MotorPool.traffic(layout,lanes,t)){
      MotorPool.draw(x,y,s,dir,kind,t+639*lane);
    }
    for(const [i,[s,b,k]] of lanes.entries()){
      const x=(k*width+t/130)%(width+14)-7,y=b+x*s/2-10;
      if(y<quayLine(x)-14&&y<bottom+15)person(x,y,t,colors[i%5]);
    }
    const rand=rng(511);
    for(let k=0;k<148;k++){
      const x=rand()*width,d=rand()*89+11,y=quayLine(x)+d;
      if(y>bottom+50)continue;
      const v=(Math.sin(t/520+k)+1)/2;
      rect(x+v*3,y,2+v*6,1,d<28?'#e9f3ff83':'#70ccff8e');
    }
    const x=(t/71+boatPath.bridgeX-58)%(width+55)-28;
    at(x,quayLine(x)+57,()=>{
      poly('#97cbec80',-28,6,-17,3,4,-3,-16,9,-28,14);
      poly(edge,-14,2,9,-9,17,-7,9,1,-6,10,-14,8);
      poly('#dd8a6b',-14,2,9,-9,17,-7,7,-1,-5,5,-14,6);
      slab(-1,0,7,6,['#ffdfb4','#c36b66','#684360']);light(4,-7,cream,8);
    });
  }
  // The lock stays over the facade even when the job card is selected.
  // Use the same world grid as the building so fog travels with the camera.
  function fog(x,y,n,t,strength,locked){
    const drift=Math.sin(t/1760+n*1.7),lift=round(1.5*Math.sin(t/1120+n));
    const clear=1-strength;
    at(x,y,()=>{
      ctx.globalAlpha*=strength;
      // Low banks drift towards the edges as the district opens.
      for(const s of [-1,1]){
        const dx=s*(19+clear*32)+round(drift*5);
        const dy=s*4+lift;
        box(dx-34,dy-6,66,12,6,'#9aaada66');
        box(dx-27,dy-10,44,11,5,'#b7c8ed54');
        rect(dx-19,dy+8,35,2,'#c0d5ff87');
        rect(dx-28,dy+11,22,1,'#d3deff88');
      }
      const middle=round(towerHeights[n]*.39);
      at(round(drift*2),-middle+lift,()=>{
        // Two-tone cloud rim, with short translucent wisps on each side.
        for(const s of [-1,1]){
          const u=round(s*(37+clear*26)+drift*4);
          box(u-14,s*3,29,5,2,'#aebfe987');
          rect(u-8,-5+s*5,18,2,'#d0dfff98');
        }
        for(const [dy,c] of [[3,'#141a39ad'],[1,'#526393'],[-1,'#a0b1de'],[-3,'#c3cfed']]){
          box(-31,dy-3,63,15,7,c);
          oval(-17,dy,11,10,c);oval(-3,dy-4,15,14,c);oval(14,dy,11,11,c);
        }
        path('#edf4ff',2,-17,-9,-13,-15,-8,-18,-2,-19,3,-18);
        path('#dfeaff',1,10,-11,16,-12,20,-10);
        rect(-25,4,9,2,'#e1eaff');rect(14,1,10,1,'#ebf2ff');
        if(locked){
          // The shackle is open to the cloud colour so it reads at 75% zoom.
          box(-7,-13,15,15,5,'#222440');box(-4,-10,9,10,3,'#c3cfed');
          box(-10,-5,21,16,3,'#222440');
          box(-8,-3,17,12,2,'#454e7e');rect(-6,-3,13,1,'#6a77a1');
          oval(0,1,2,2,paper);rect(-1,2,3,5,paper);
        }
      });
    });
  }
  function draw(t){
    const {width,height}=layout;
    ctx.imageSmoothingEnabled=false;
    traffic(t);ctx.drawImage(layer,0,0);
    for(const [i,[x,y,c]] of lamps.entries()){
      if((t+377*i)%2240<1290)light(x,y,c,7);
    }
    for(const {i,j,px,py} of points){
      const cycle=round(t/840)+i*89+j*19;
      const n=Math.abs(cycle%7);
      if(n>3)continue;
      const offset=18+6*n;
      rect(px-offset,py+round(10-offset*.5),2,3,'#fff49daf');
    }
    for(const [x,y,seed] of steam)for(let i=0;i<4;i++){
      const d=((t+seed)/125+i*7)%28;
      oval(round(x+Math.sin(d*.31)*3+d*.46),round(y-d),round(3+d/4),round(3+d/6),'#c7b3e030');
    }
    for(const [n,b] of points.entries()){
      const {px:x,py:y}=b,state=districtStatus(save,n);
      const mist=state==='locked'?1:n===revealDistrict&&!reduced.matches?Math.max(0,1-(clock-cityArrival)/1750):0;
      Landmarks.paint(n,x,y,state,selection===n,t,mist);
      if(mist)fog(x,y,n,t,mist,state==='locked');
    }
    const vignette=ctx.createRadialGradient(width/2,layout.bottom/2,layout.bottom*.22,width/2,layout.bottom/2,Math.hypot(width,layout.bottom)/2);
    vignette.addColorStop(0,'#14123b00');vignette.addColorStop(.68,'#1519420c');vignette.addColorStop(1,'#110f35a0');
    rect(0,0,width,height,vignette);
    const current=points[Progress.ids.indexOf(save.current)+1];
    const x=current.px-25,y=current.py+25;
    halo(x,y,28,'#00d9ff',.82,.56);
    oval(x,y,13,6,'#49e6f3');oval(x,y,11,5,'#246db0');oval(x,y,8,3,'#18395b');
    at(x,y-1,()=>{ctx.scale(1.35,1.35);miniPerson(0,0,true,0);});
    if(t%1860<735)spark(x-10,y-7,'#8dfeff',2);
    CitySecrets.draw(layout);
  }
  return {build,draw};
})();
