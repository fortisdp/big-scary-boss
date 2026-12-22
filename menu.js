'use strict';

const portraits=new Map();
function portrait(id,frame){
  const key=id+'-'+frame;
  if(!portraits.has(key)){
    const previous=ctx;
    const art=document.createElement('canvas');art.width=132;art.height=139;
    ctx=art.getContext('2d');
    const colors=[['#923b3f','#f4823f'],['#852252','#ef5281'],['#382362','#825acf'],['#065469','#1aa89d'],['#672e72','#cd548a'],['#2f4c70','#609583'],['#531d46','#af364b']][id];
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
      // Frame 3 is the smile for somebody who already works here.
      if(frame===3)bossHead(id,3,false,false,true,true,756);
      else if(id>=4)bossHead(id,react?(id===6?-2:3):0,false,false,react,frame===1,530);
      else if(!react)bossHead(id,0,false,false,false,false,756);
      else if(id===0)bossHead(id,-2,false,true,false,frame===1);
      else if(id===1)bossHead(id,3,false,false,true,frame===1);
      else if(id===2)directorHead(1,false,false,true);
      else monitorHead(-2,false,true,frame===1?800:640);
    });
    if(frame){
      if(id===0&&frame<3){
        path(ink,4,104,24,109,32,115,32);path(ink,4,112,22,112,27,119,28);
        path(red,2,105,25,110,33,116,33);path(red,2,113,23,113,28,120,29);
      }else if(id===3&&frame<3){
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
