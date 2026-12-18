'use strict';
let revealDistrict=-1,cityArrival=-5000,tapped=-1;
const mapNames=['ЧАЙНАЯ','МЕДИА','МУРЛЫК','САЛОН','ДАТА','БИРЖА','БАНК','NEXUS'];
const mapTints=['#79f2be','#ffce58','#ff96ba','#d7aaff','#97caff','#71e6ec','#ff9898','#56ffea'];
function blocks(w,h){
  const cols=h>=450?2:4,rows=8/cols,dx=(w-8)/cols;
  const top=h>=450?round(54+(h-450)*.18):h>=295?42:31;
  const bottom=h-(h>=450?107:70),dy=(bottom-top)/rows;
  return mapNames.map((_,i)=>({x:round(4+dx*(i%cols+.5)),y:round(top+dy*(Math.floor(i/cols)+1)-15),dx,dy,
    scale:Math.min(1.6,(dx-9)/82,(dy-15)/76)}));
}
function districtStatus(s,n){return n?Progress.status(s,companies[n-1].id):'mentor';}
function tree(x,y){
  oval(x,y,9,3,'#293658');rect(x-1,y-11,3,11,ink);
  oval(x,y-12,8,10,ink);oval(x,y-13,7,8,'#18605d');oval(x-1,y-16,6,5,'#48b06f');
  rect(x-4,y-20,5,2,'#addb69');rect(x+1,y-16,4,2,'#93da6b');
}
function cityBackground(){
  const {dx,dy,y}=blocks(W,H)[0],start=y-dy+15;
  rect(0,0,W,H,'#8564a1');
  for(let i=0;i<6;i++)rect(0,start-52+i*10,W,11,['#8168ac','#b86994','#e4808a','#ff9980','#ffb97c','#ffda92'][i]);
  oval(W*.8,start-9,16,16,paper);
  const random=rng(998);
  for(let i=0;i<W;i+=10){
    const h=round(6+random()*21);rect(i,start-h,9,h+6,'#594874');rect(i,start-h,2,h,'#9c5d84');
    for(let j=3;j<h;j+=4)rect(i+5,start-h+j,2,2,gold);
  }
  rect(0,start,W,H,'#313151');
  // Waterfront and paths between districts.
  const river=round(W/2)-8;
  rect(river-3,start,22,H,ink);rect(river,start,16,H,'#337c9a');
  for(let i=start;i<H;i+=4)rect(river+random()*9,i,6,1,'#6ac6c1');
  for(const [i,b] of blocks(W,H).entries()){
    const {x,y}=b,wide=round((dx-26)/2);
    box(x-wide-2,y-dy+20,wide*2+4,dy-16,6,'#776985');
    box(x-wide-2,y-dy+18,wide*2+4,dy-16,6,'#edb390');
    box(x-wide,y-dy+20,wide*2,dy-20,5,i===0?'#4eab6b':'#448975');
    for(let j=0;j<30;j++)rect(x-wide+random()*(wide*2-5),y-random()*(dy-24),3,1,'#accf746b');
    for(const sign of [-1,1]){
      tree(x+sign*(wide-4),y-8-random()*9);
      if(dx>97)tree(x+sign*(wide-1),y-dy*.51);
    }
    if(i%(H>=450?2:4)===0){
      rect(0,y+5,W,10,'#393959');rect(river-4,y+3,24,2,'#ffa973');
      for(let j=4;j<W;j+=15)rect(j,y+10,8,1,'#c58e80');
      for(let j=0;j<4;j++)rect(river-14,y+6+j*2,7,1,paper);
    }
  }
}
const facades=new Map();
function building(n,glow){
  const key=n+'-'+glow;
  if(facades.has(key))return facades.get(key);
  const canvas=document.createElement('canvas');canvas.width=84;canvas.height=80;
  const previous=ctx;ctx=canvas.getContext('2d');
  const accent=mapTints[n];
  at(42,76,()=>{
    const h=[40,41,43,41,50,51,44,59][n];
    const facade=['#ca4234','#c85643','#b84978','#745095','#356a9c','#286278','#714261','#195370'][n];
    rect(-27,-h,55,h,ink);rect(-25,2-h,51,h-4,facade);
    rect(-24,2-h,4,h-5,accent);rect(19,2-h,6,h-4,'#25193e7a');
    for(let y=-h+6;y<-7;y+=9)for(let x=-18;x<19;x+=10){
      rect(x-1,y-2,8,8,ink);rect(x,y,6,5,(x+y)%3?accent:'#7198ba');rect(x,y,6,1,paper);
    }
    for(const x of [-28,17]){rect(x,-7,11,7,ink);rect(x+2,-5,7,3,'#ad7487');}
    switch(n){
      case 0:
        for(const [y,w] of [[-34,37],[-50,29]]){
          rect(-w+8,y-4,w*2-16,13,ink);rect(-w+10,y,w*2-20,6,'#f26e41');
          poly(ink,-w,y-6,-w+7,y-4,-7,y-15,6,y-15,w-8,y-4,w,y-6,w-5,y+3,-w+6,y+3);
          poly('#22616b',-w+6,y-2,-5,y-12,5,y-12,w-6,y-2,w-9,y,-w+7,y);
          path(accent,2,-w+2,y-4,-w+7,y,-7,y-3,w-8,y,w-3,y-4);
        }
        for(const x of [-25,25]){box(x-5,-31,11,14,3,ink);box(x-3,-30,7,11,3,red);rect(x-1,-29,2,8,gold);}
        break;
      case 1:
        box(-31,-48,62,12,3,ink);rect(-29,-46,58,7,'#f57844');
        oval(-5,-54,12,12,ink);oval(-5,-54,10,10,red);line(0,-48,9,-38,ink,6);line(0,-48,9,-38,gold,3);
        oval(13,-61,5,5,ink);oval(13,-61,3,3,paper);break;
      case 2:
        both(()=>{
          poly(ink,-30,-39,-29,-63,-8,-47);poly('#ff7996',-27,-40,-26,-57,-12,-45);
          path(ink,2,-31,-38,-37,-40);path(ink,2,-31,-35,-38,-34);
        });
        oval(0,-44,22,12,ink);oval(0,-45,20,10,'#ffa240');
        both(()=>{rect(-12,-47,6,4,ink);rect(-11,-47,2,2,paper);});
        poly(ink,-4,-43,4,-43,0,-39);break;
      case 3:
        rect(-1,-69,3,13,gold);spark(0,-68,gold,4);oval(0,-44,23,18,ink);oval(0,-44,20,16,'#a455c7');
        oval(0,-44,16,9,ink);oval(0,-44,13,6,paper);oval(0,-44,6,6,'#00abb1');rect(-2,-48,4,8,ink);
        rect(-30,-36,60,4,ink);rect(-28,-36,56,2,gold);break;
      case 4:
        rect(-20,-57,40,8,ink);rect(-17,-55,34,4,accent);
        for(let j=0;j<4;j++){rect(-18+j*10,-34-j*6,7,12+j*6,ink);rect(-17+j*10,-33-j*6,5,10+j*6,mint);}
        break;
      case 5:
        for(let x=-23;x<22;x+=9)rect(x,-49,2,44,'#85e7ed');
        box(-33,-45,66,16,3,ink);label('RTB +12%',0,-41,mint,1,'center');
        for(const x of [-16,13]){rect(x,-61,5,10,ink);rect(x+1,-60,2,9,red);}
        break;
      case 6:
        both(()=>{
          poly(ink,-31,-21,-30,-47,-24,-67,-17,-47,-16,-21);
          rect(-28,-46,8,27,'#924564');rect(-26,-43,4,10,gold);
          poly('#535072',-39,-50,-28,-43,-22,-48,-21,-36,-31,-37);
          rect(-28,-43,2,2,red);
        });
        poly(ink,-27,-41,0,-60,27,-41);oval(0,-46,8,8,gold);label('$',0,-49,ink,1,'center');break;
      case 7:
        rect(-15,-66,30,8,ink);rect(-12,-64,24,5,'#37bfcc');rect(-1,-74,3,9,ink);spark(0,-73,red,2);
        both(()=>{rect(-32,-40,8,40,ink);rect(-30,-38,4,34,accent);});
        label('N',0,-55,ink,3,'center',1);label('N',0,-57,paper,3,'center',1);break;
    }
    rect(-8,-15,17,15,ink);rect(-5,-13,11,11,'#f69a50');rect(-4,-12,8,8,'#fff4ab');rect(0,-13,1,12,ink);
    const sign=mapNames[n],width=measure(sign,1,.5)+9;
    box(-round(width/2),-28,width,14,2,ink);label(sign,0,-25,accent,1,'center',.5);
  });
  if(glow){
    const layer=document.createElement('canvas');layer.width=84;layer.height=80;
    const g=layer.getContext('2d');
    for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++)g.drawImage(canvas,j,k);
    g.globalCompositeOperation='source-in';g.fillStyle=glow===2?'#fff6a3':mint;g.fillRect(0,0,84,80);
    ctx.globalCompositeOperation='destination-over';ctx.drawImage(layer,0,0);
  }
  facades.set(key,canvas);ctx=previous;return canvas;
}
function miniPerson(x,y,player,stride){
  at(x,y,()=>{
    oval(0,0,5,2,'#211e3c77');
    rect(-3,-5,2,5-stride,ink);rect(1,-5,2,4+stride,ink);
    box(-4,-10,9,7,2,ink);rect(-3,-9,7,5,player?'#338ed1':'#b74858');rect(0,-9,1,3,paper);
    box(-4,-17,9,9,2,ink);rect(-3,-14,7,5,'#f8ac69');rect(-2,-13,1,2,ink);rect(2,-13,1,2,ink);
    if(player){poly(ink,-5,-19,0,-17,2,-20,5,-15,-3,-14);rect(-4,-17,6,2,'#a64937');rect(2,-7,5,4,gold);}
  });
}
function cityArt(t){
  const cols=H>=450?2:4;
  ctx.imageSmoothingEnabled=false;
  const spots=blocks(W,H);
  for(let j=0;j<6;j++){
    const x=((t/70+75*j)%(W+44))-20,y=7+(j%3)*10;
    if(j%2)path('#4b375c',1,x-4,y,x,y+2,x+4,y);
    else{box(x-14,y,28,5,2,'#ffdbc597');box(x-6,y-4,13,6,3,'#ffdbc597');}
  }
  for(const [n,b] of spots.entries()){
    const {x,y,scale:s,dx,dy}=b,state=districtStatus(save,n),locked=state==='locked',active=selection===n;
    const w=round(s*84),h=round(s*80);
    oval(x,y-2,round(w*.46),5,'#2d3354');
    ctx.drawImage(building(n,active&&!locked?2:locked||state==='lessons'?0:1),x-w/2,y-h+3,w,h);
    if(state==='interview'||state==='passed'){
      const pos=(t/2000+n*.314)%1;
      spark(x+round(28*s),y-round((5+pos*36)*s),paper,2+round(Math.sin(t/300+n)));
    }
    if((t/500+n)%3<.8)rect(x+13*s,y-11*s,4*s,3*s,paper);
    if(n===5){
      ctx.save();ctx.beginPath();ctx.rect(x-29*s,y-44*s,58*s,11*s);ctx.clip();
      rect(x-30*s,y-44*s,60*s,11*s,ink);
      const offset=round((t/87)%54);
      for(let i=0;i<2;i++)label('RTB +12%',x+(-27+i*54-offset)*s,y-42*s,mint,1);
      ctx.restore();
    }
    if(!locked&&active)spark(x+22*s,y-h*.68,paper,3+round(Math.cos(t/240)));
    const age=clock-cityArrival,fade=!reduced.matches&&n===revealDistrict&&age<1800;
    if(locked||fade){
      const a=locked?1:1-age/1800;
      ctx.save();ctx.globalAlpha=a;
      box(x-dx*.45,y-dy+16,dx*.9,dy-13,10,'#41426598');
      const rand=rng(187+n*991);
      for(let k=0;k<5;k++){
        const px=x+Math.sin(t/2240+k+n)*4+(rand()-.5)*dx*.36+(k%2?1:-1)*(1-a)*dx*.75;
        const py=y-dy*(.14+k*.11)+rand()*6;
        const r=round(dx*(.14+rand()*.13));
        box(px-r,py-4,r*2,10,4,'#777ba9bd');
        box(px-r-3,py-6,r*2+5,8,4,'#a0a5c8c9');
        box(px-r*.8,py-10,r,8,4,'#a0a5c8c9');
        rect(px-r*.65,py-10,r*.7,2,'#cbd1e3b0');
        rect(px+r-5,py+7,12,2,'#b8b9d4ac');
      }
      if(locked){
        box(x-9,y-h*.42-9,18,16,3,ink);box(x-6,y-h*.42-13,12,11,4,ink);
        box(x-4,y-h*.42-11,8,9,3,ice);rect(x-2,y-h*.42-9,4,6,ink);rect(x-6,y-h*.42-5,12,9,ice);rect(x-1,y-h*.42-3,2,5,ink);
      }
      ctx.restore();
    }
    if(n===Progress.ids.indexOf(save.current)+1)miniPerson(x+12,y+3,true,0);
    if(n%cols===0){
      const ax=(t/38+n*41)%(W+40)-20;
      box(ax,y+5,19,7,2,ink);box(ax+2,y+3,12,6,2,n?red:gold);rect(ax+6,y+3,6,3,ice);rect(ax+16,y+6,3,2,paper);
      miniPerson(W-(t/145+n*37)%W,y+3,false,round(t/240)%2);
    }
  }
}

function mapInfo(save,n){
  const state=districtStatus(save,n),job=companies[n-1],study=companies[Progress.ids.indexOf(save.current)];
  const title=n?job.company:'Мастер Ли';
  const count=n?save.lessons[job.id].filter(Boolean).length:0;
  const best=n?save.interviews[job.id].bestAccuracy:0;
  const status={mentor:'Чайная',locked:'Закрыто',lessons:'Сначала уроки',interview:'Можно идти',passed:'Пройдено'}[state];
  const description=state==='locked'?'Сначала устройся в '+companies[n-2].company:
    state==='lessons'?'Пройди 3 урока у Мастера Ли · '+count+'/3':
    state==='mentor'?'Уроки и репетиция без таймера':
    state==='interview'?'Все 3 урока пройдены':best?'Лучшая точность '+best+'%':'Пройдено в первой версии';
  const role=job?job.role+' · '+job.topic:study.company;
  return {state,title,status,description,role,action:state==='locked'?'Закрыто':state==='mentor'||state==='lessons'?'К урокам':state==='passed'?'Повторить':'В офис'};
}
function cityUI(){
  const tall=H>=450,cx=round(W/2);
  logo(cx,tall?17:9,tall?2.5:H<295?1.5:2);
  if(tall&&H>545)label('ГОРОД МАРКЕТОЛОГОВ',cx,49,paper,1,'center',.5);
  const places=blocks(W,H);
  for(const [n,{x,y,dx,dy,scale}] of places.entries()){
    const info=mapInfo(save,n),on=selection===n;
    const lx=round(x-dx*.42),ty=round(y-dy+15);
    if(n){
      box(lx,ty,17,15,3,ink);label(String(n),lx+8,ty+3,on?gold:paper,1,'center',.5);
      if(info.state==='passed')spark(lx+17,ty+4,mint,3);
    }
    if(on){
      const tip=round(y-70*scale+(reduced.matches?0:Math.sin(clock/240)*2));
      poly(ink,x-8,tip-7,x+9,tip-7,x,tip+2);
      poly(gold,x-5,tip-6,x+6,tip-6,x,tip);
      for(const side of [-1,1])path(gold,2,x+side*dx*.36,y+1,x+side*dx*.43,y+1,x+side*dx*.43,y-6);
    }
    target('place'+n,[info.title,info.role,info.status,info.description].join('. '),x-dx*.47,ty,dx*.94,dy-3);
  }
  const {state,title,role,status,description,action:cta}=mapInfo(save,selection);
  const w=Math.min(W-10,490),x=round((W-w)/2),h=tall?99:62,y=H-h-5;
  const col=state==='locked'?ice:state==='lessons'?gold:mint;
  panel(x,y,w,h,true);
  const size=tall?43:46;
  box(x+8,y+7,size+2,size+2,4,ink);
  ctx.save();ctx.imageSmoothingEnabled=false;
  if(!selection){
    box(x+9,y+8,size,size,3,'#417679');
    at(x+9+size/2,y+8+size/2,()=>{ctx.scale(size/124,size/124);masterLi(0);});
  }else{
    const id=companies[selection-1].art;
    const img=portrait(id,hover==='place'+selection?(clock-portraitTime<320&&!reduced.matches?1:2):0);
    ctx.drawImage(img,x+9,y+8,size,size);
  }
  ctx.restore();
  const tx=x+size+17,lineW=w-size-27-(!tall&&w>375?105:0);
  const titleSize=measure(title,1.5,.5)<lineW?1.5:1;
  label(title,tx,y+9,gold,titleSize,'left',.5);
  label(role,tx,y+25,paper,1,'left',.5);
  label(status,tx,y+38,col,1,'left',.5);
  label(description,tall?x+14:tx,y+(tall?55:49),ice,1,'left',measure(description,1,.5)>w-(tall?26:size+26)?0:.5);
  if(tall||w>375){
    const ax=tall?x+10:x+w-104,ay=y+(tall?68:13),aw=tall?w-20:94;
    if(state!=='locked')action('visit',cta,ax,ay,aw,true);
    else if(tall)centerText('Выбери открытый район',cx,ay,aw,22,gold,1);
  }
  soundControl(W-34,4,audio.muted);
}
function enterCompany(job){
  const state=Progress.status(save,job.id);
  if(state==='locked'){audio.tone(240,190,.1,.1);return;}
  if(state==='lessons')openSchool(job);
  else startLevel(job);
}
function visit(n){
  selection=n;
  if(n)enterCompany(companies[n-1]);
  else openSchool(companies[Progress.ids.indexOf(save.current)]);
}
if(typeof module!=='undefined')module.exports={blocks,mapInfo};
