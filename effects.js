'use strict';

// Seed every trajectory once per reaction so debris never teleports between frames.
function reactionArt(w,h,top,kind,ms,chain,front,still){
  if(still)return;
  const bad=kind==='bad',mini=kind==='bonus';
  const duration=bad?580:mini?470:1530;
  if(ms>duration)return;
  const mid=round(w/2)+5,t=ms/1000;
  const seed=rng(bad?683:302+chain);
  if(!front){
    const strength=bad?1-between(ms,100,440):pulse(ms,0,140,360,duration);
    ctx.save();
    ctx.globalAlpha=strength;
    if(!mini){
      rect(0,0,w,h,bad?'#e3133347':'#ffb13627');
      at(mid,top+107,()=>{
        for(let i=0;i<32;i++){
          const a=i*Math.PI/16+(bad?0:t*.18);
          const r=(bad?79:60)+seed()*46+(bad?35*t:0);
          const width=bad?.026:.082;
          poly(bad?i%2?'#ffb07bcc':'#e03746b8':i%3?'#fff78352':'#fffde380',
            r*Math.cos(a),r*Math.sin(a),470*Math.cos(a-width),470*Math.sin(a-width),
            470*Math.cos(a+width),470*Math.sin(a+width));
        }
      });
    }
    ctx.restore();return;
  }
  if(bad){
    if(ms>460)return;
    for(const side of [-1,1]){
      at(mid,top+113,()=>{
        for(let i=0;i<5;i++){
          const x=round(58+i*6+t*(55+seed()*70)),y=round(-39+i*19+t*(i*35-80));
          poly(ink,x,y,x+6,y-10,x+9,y-5,x+17,y-11,x+11,y+3,x+8,y-1);
          poly('#ff6040',x+3,y-2,x+6,y-7,x+8,y-3,x+14,y-8,x+11,y,x+8,y-3);
        }
      },side<0);
    }
    return;
  }
  const pieces=mini?12:Math.min(90,46+chain*6);
  for(let i=0;i<pieces;i++){
    const u=t-seed()*(mini?.07:.37);
    const side=i%2?1:-1;
    const x=mid+side*((mini?46:64)+u*(40+seed()*(mini?140:183)));
    const v=(mini?180:295)+seed()*170;
    const y=top+(mini?117:159)-u*v+u*u*355;
    const col=[gold,'#ff7587',mint,'#60ebf6',paper,'#ffa046'][i%6];
    if(u<=0||y>top+192)continue;
    if(i%5===0)spark(x,y,col,2+round(2*Math.sin(23*u+i)));
    else if(!mini&&i%9===0)coin(round(x),round(y));
    else rect(x,y,2+round(Math.sin(i+u*16)),4,col);
  }
  if(!mini){
    for(const side of [-1,1])for(let j=0;j<3;j++){
      const u=t-j*.17;
      if(u<=0||u>.93)continue;
      const x=mid+side*(61+j*12+8*Math.sin(u*4)),y=top+106-76*u;
      sprite(x-5,y,[
        '.rrr..rrr.','rwwrrrrrrr','rwrrrrrrrr','rrrrrrrrrr','.rrrrrrrr.','..rrrrrr..','...rrrr...','....rr....'
      ],{r:'#ff4161',w:'#ffddb6'});
    }
  }
}

// The sign lights up on the last beat of the pointing gesture.
function exitSign(w,top,ms){
  if(ms<480)return;
  const roomOnRight=w>=455;
  const x=round(w/2)+Math.min(roomOnRight?186:129,w/2-37);
  const y=top+(roomOnRight?85:54);
  at(x,y,()=>{
    box(-32,-12,64,25,4,ink);box(-30,-10,60,21,3,'#ffdb95');
    box(-29,-9,58,19,2,'#b9233f');
    label('ВЫХОД',-25,-3,paper,1,'left',.5);
    const dx=round(2*Math.sin(ms/70));
    at(dx,0,()=>poly(paper,9,-2,17,-2,17,-6,25,0,17,7,17,3,9,3));
    if(ms<790){spark(-30,-10,paper,4);spark(30,10,gold,3);}
  });
}
