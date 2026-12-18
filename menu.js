'use strict';

function lobbyBackground(W,H){
  rect(0,0,W,H,'#15142d');
  at(W/2-240,H*.60-89,()=>highRises(197));
  rect(0,0,W,H,'#17133044');
  const rand=rng(78);
  for(let i=0;i<96;i++){
    const x=rand()*W,y=rand()*H*.32;
    if(x>W/2-91&&x<W/2+91)continue;
    if(i%16===0)spark(x,y,'#ffda88',2);
    else rect(x,y,1,1,'#fff8d5ad');
  }
  for(let y=round(H*.77);y<H;y+=2)rect(0,y,W,1,'#0b152854');
}
const portraits=new Map();
function portrait(id,frame){
  const key=id+'-'+frame;
  if(!portraits.has(key)){
    const previous=ctx;
    const art=document.createElement('canvas');art.width=132;art.height=139;
    ctx=art.getContext('2d');
    const colors=[['#923b3f','#f4823f'],['#852252','#ef5281'],['#382362','#825acf'],['#065469','#1aa89d']][id];
    rect(0,0,132,139,colors[0]);
    for(let n=0;n<16;n++){
      const a=n*Math.PI/8,b=a+.21;
      poly(colors[1],66,76,66+126*Math.cos(a),76+126*Math.sin(a),66+126*Math.cos(b),76+126*Math.sin(b));
    }
    for(let y=2;y<137;y+=4)for(let x=(y%8);x<132;x+=8)rect(x,y,1,1,'#fff4bf44');
    spark(13,40,paper,3);spark(117,24,gold,4);
    at(66,79,()=>{
      jacket(id===1);
      const react=frame>0;
      if(!react)bossHead(id,0,false,false,false,false,756);
      else if(id===0)bossHead(id,-2,false,true,false,frame===1);
      else if(id===1)bossHead(id,3,false,false,true,frame===1);
      else if(id===2)directorHead(1,false,false,true);
      else monitorHead(-2,false,true,frame===1?800:640);
    });
    if(frame){
      if(id===0){
        path(ink,4,104,24,109,32,115,32);path(ink,4,112,22,112,27,119,28);
        path(red,2,105,25,110,33,116,33);path(red,2,113,23,113,28,120,29);
      }else if(id===3){
        path('#ffdf87',3,101,12,107,4);path('#ffdf87',3,109,18,120,15);
      }else {
        spark(113,42,paper,frame===1?6:4);
        spark(9,65,gold,frame===1?3:5);
      }
    }
    portraits.set(key,art);ctx=previous;
  }
  return portraits.get(key);
}
function logo(cx,y,scale){
  for(const [size,color,dy] of [[3,ink,4],[3,ink,0],[1.5,'#9e253c',4],[.5,'#f64134',3],[0,gold,0]]){
    const weight=scale*.5;
    for(const [x,off] of [[0,0],[-size,0],[size,0],[0,-size],[0,size]])
      label(bossName,cx+x,y+dy+off,color,scale,'center',weight);
  }
  ctx.save();
  ctx.beginPath();ctx.rect(0,y-1,cx*2,Math.ceil(scale*3.7));ctx.clip();
  label(bossName,cx,y,'#fff7b8',scale,'center',scale*.5);
  ctx.restore();
}

function lobby(W,H,selected,t,records,elapsed){
  const mid=round(W/2),twoRows=W<407;
  const columns=twoRows?2:4;
  const gap=twoRows?12:9;
  const width=twoRows?Math.min(131,Math.floor((H-176)/1.76)):Math.min(110,Math.floor((W-43)/4));
  const artH=round(width*.88);
  const height=artH+36;
  const total=twoRows?height*2+gap:height;
  const startY=round((H-total)*(twoRows?.62:.64));
  const blockW=columns*width+(columns-1)*gap;
  const size=W>=480?4.5:W>=415?4:W>=365?3.5:3;
  const titleY=Math.max(8,round(startY*.42-size*5.3));
  logo(mid,titleY,size);
  const lineY=titleY+7*size+(twoRows&&H<385?11:16);
  label('МАРКЕТИНГ  /  ВЫБЕРИ ЭТАЖ',mid,lineY,'#fff5da',1,'center',.5);
  for(let i=0;i<4;i++){
    const active=i===selected, tone=stageColors[i];
    const x=round((W-blockW)/2)+(i%columns)*(width+gap);
    const rowY=startY+Math.floor(i/columns)*(height+gap);
    const y=rowY-(active?(twoRows?2:4):0);
    const reacting=hover==='floor'+i;
    const frame=reacting?(elapsed<190?1:2):0;
    at(x,y,()=>{
      if(active)box(-2,-2,width+4,height+4,6,gold);
      box(0,3,width,height,5,'#0e1026');box(0,0,width,height,4,'#171930');
      box(2,2,width-4,height-4,3,active?paper:'#67638c');rect(4,4,width-8,height-8,panelBlue);
      ctx.imageSmoothingEnabled=false;
      const inset=reacting?(frame===1?6:3):0;
      ctx.drawImage(portrait(i,frame),inset,inset,132-inset*2,126-inset*2,4,4,width-8,artH);
      rect(4,artH+3,width-8,2,tone);
      box(6,6,24,14,2,ink);label('0'+(i+1),18,9,tone,1,'center',.5);
      const word=interviews[i].topic;
      const size=width<97?1:1.5;
      label(word,width/2,artH+(size===1?11:9),active?gold:paper,size,'center',.5);
      const s=Math.floor((width-12)/15);
      for(let n=0;n<15;n++)rect((width-s*15)/2+n*s,artH+25,s-1,3,records[i]>n?mint:'#4c5272');
      if(active&&!twoRows){
        const cy=-10+round(1.5*Math.sin(t/260));
        poly(ink,width/2-9,cy-3,width/2+10,cy-3,width/2,cy+6);
        poly(gold,width/2-6,cy-2,width/2+7,cy-2,width/2,cy+4);
      }
    });
    target('floor'+i,'Этаж '+(i+1)+' · '+interviews[i].topic,x,rowY-4,width,height+4);
  }
  const y=round((H+startY+total)/2);
  const line=twoRows?'Нажми на портрет':'Выбери босса мышью или нажми 1 / 2 / 3 / 4';
  const length=measure(line,1,.5);
  box(mid-length/2-9,y-10,length+18,19,4,'#14152de8');
  label(line,mid,y-4,paper,1,'center',.5);
  soundControl(W-35,H-32,audio.muted);
}
