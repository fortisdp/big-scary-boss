'use strict';

const WorkshopArt=(()=>{
  const {halo,light}=CityPaint;
  const shades=['#98efa5','#ffbe65','#78dffc'];
  function emblem(k,x,y){
    at(x,y,()=>{
      const c=shades[k];
      if(k===0){
        [paper,'#cf515a',paper,'#cf515a'].forEach((color,i)=>oval(0,0,12-3*i,12-3*i,color));
        line(0,0,11,-11,ink,2);line(1,-1,11,-11,c);
        poly(c,7,-9,8,-15,13,-16,13,-12,17,-12,14,-8);
      }else if(k===1){
        box(-14,-12,29,25,3,c);rect(-12,-10,25,21,ink);
        for(let i=0;i<3;i++){
          rect(-12,-7+i*7,25,1,creamColor(i));
          for(let j=0;j<3;j++)box(-11+5*j+(i+j>=2?9:0),-10+i*7,4,6,1,creamColor(i));
        }
      }else{
        for(let i=0;i<4;i++)rect(-12+7*i,[-1,-5,-2,-10][i],4,[11,15,12,20][i],'#41699c');
        path(c,2,-12,1,-4,-7,2,-4,11,-12);
        path(paper,2,6,-12,11,-12,11,-7);rect(-13,10,28,1,c);
      }
    });
  }
  function creamColor(i){return i===1?'#ff8963':paper;}
  function bands(y,h,colors){
    const step=Math.ceil(h/colors.length);
    colors.forEach((c,i)=>rect(0,y+i*step,W,step,c));
  }
  function lamp(x,y,c){
    rect(x-1,0,3,y,ink);
    box(x-8,y-11,17,24,5,ink);box(x-6,y-9,13,19,4,c);rect(x-3,y-8,5,16,paper);
    for(const a of [-6,0,6])rect(x-6,y+a,13,1,'#b05c48');
    rect(x-2,y+13,5,5,ink);rect(x-1,y+14,3,3,c);
    halo(x,y,32,c,.58);
  }
  function garden(cx,cy,r){
    const horizon=cy-5;
    bands(0,horizon,['#485270','#6d748e','#9e8b91','#d8998c','#f9b787','#ffcf92']);
    const sx=cx-r.size*.43;
    halo(sx,cy-r.size*.62,67,'#ffc077',.5);oval(sx,cy-r.size*.62,20,20,'#fff2b2');
    for(let i=0;i<14;i++)rect(r()*W,16+r()*(horizon-17),r()*50+10,1+r()*2,'#ffdfb362');
    for(let i=0;i<3;i++)for(let x=-25;x<W+40;x+=18){
      const v=round(horizon-25+i*11+Math.sin(x/21+i)*10-r()*17);
      poly(['#936c7e','#695877','#435775'][i],x-33,horizon,x-7,v,x,v-3,x+33,horizon);
    }
    bands(horizon,H-horizon,['#42747e','#285466','#243957','#21324a']);
    for(let i=0;i<65;i++)rect(r()*W,horizon+r()*60,r()*18+3,1,i%3?'#78b4ad':'#ffc487');
    for(const s of [-1,1]){
      const x=cx+s*(r.size-7);
      for(let i=0;i<6;i++){
        const u=x+s*(i*7+r()*14-20),v=horizon+20+r()*25,tilt=s*r()*23;
        line(u,v,u+tilt,-4,ink,6);line(u+1,v,u+tilt+1,-4,'#326059',4);line(u+3,v,u+tilt+3,-4,'#5b9672',1);
        for(let y=v;y>0;y-=24){
          const a=u+round(tilt*(1-y/v));
          rect(a-1,y,7,2,'#172d42');rect(a,y-1,5,1,'#92b97d');
          const d=r()>.5?1:-1;
          poly('#246058',a,y,a+8*d,y-7,a+21*d,y-9,a+10*d,y-3);
        }
      }
      for(let i=0;i<60;i++){
        const u=x+s*(r()*60-37),v=round(r()*Math.max(12,cy*.5)-10);
        oval(u,v,9,5,['#263450','#215357','#43836c'][i%3]);
        if(i%3===0)rect(u+4,v-4,4,2,'#8ab573');
      }
    }
    for(let x=0;x<W;x+=47)rect(x,cy+17,5,46,'#432b42');
    rect(0,cy+13,W,7,ink);rect(0,cy+14,W,3,'#ae6153');rect(0,cy+14,W,1,'#f2a168');
  }
  function treasury(cx,cy,r){
    rect(0,0,W,H,'#39253b');
    for(let j=0;j<cy+70;j+=32){
      for(let x=0;x<W;x+=46){
        rect(x,j,44,29,'#48273a');
        for(let i=0;i<6;i++){
          const h=13+round(r()*12),a=x+3+i*6,b=j+28-h;
          rect(a,b,5,h,['#a65348','#5e4854','#b26749','#34615e','#693855'][round(r()*4)]);
          rect(a,b+2,4,1,'#e29856');rect(a,b+5,4,4,'#dfa876');rect(a,j+23,4,1,'#64394b');
        }
        rect(x,j+28,46,2,'#a65a42');rect(x,j+30,46,2,ink);rect(x,j,2,28,ink);
      }
    }
    const d=round(Math.min(r.size*.78,cy*.77));
    oval(cx,cy,d+6,d+6,ink);oval(cx,cy,d+4,d+4,'#dd8751');oval(cx,cy,d,d,'#633247');
    oval(cx,cy,d-3,d-3,'#ec9257');
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12,x=Math.cos(a),y=Math.sin(a);
      line(cx,cy,cx+x*(d-2),cy+y*(d-2),'#8e4941',2);
      line(cx+x*(d-10),cy+y*(d-10),cx+x*(d-4),cy+y*(d-4),'#ffdf8a',2);
    }
    halo(cx,cy,d+24,'#ff9444',.56);
  }
  function dome(cx,cy,r){
    bands(0,cy+40,['#100f32','#1f2057','#2d357c','#434899','#7356a4','#c07db4']);
    for(let i=0;i<180;i++)rect(r()*W,r()*cy,1,1,i%3?ice:'#9599d9');
    const a=cx+r.size*.46,b=cy*.47;
    halo(a,b,47,'#56ccff',.6);
    oval(a,b,18,18,'#e8f9ff');oval(a+6,b-5,16,16,'#354382');
    for(let j=0;j<2;j++)for(let x=0;x<W;x+=15){
      const y=cy+31-round(r()*47)-j*14;
      rect(x,y,16,66,j?'#1a2759':'#354487');rect(x,y,2,66,'#42568d');
      if(r()>.68){rect(x+6,y-10,1,10,ink);rect(x+6,y-10,1,2,'#f3949b');}
      for(let i=0;i<10;i++)for(let m=0;m<3;m++)
        if(r()>.52)rect(x+3+4*m,y+3+i*6,2,3,['#7983d4','#57a7cf','#ffbc9e'][i%3]);
    }
    for(const s of [-1,1]){
      const x=cx+r.size*s;
      for(const [w,c] of [[9,ink],[5,'#344379'],[1,'#6089ab']])
        path(c,w,x,cy+40,x,cy*.7,x-r.size*s*.25,cy*.3,cx+s*14,-10);
    }
    rect(0,cy+18,W,50,'#102040');rect(0,cy+20,W,2,'#3288ad');
  }
  function backdrop(k,{cx,cy,scale}){
    const r=rng(2827+k),rim=shades[k];
    r.size=Math.max(50,round(scale*85));
    [garden,treasury,dome][k](cx,cy,r);
    const y=cy+round(scale*51);
    for(const s of [-1,1]){
      const x=cx+s*Math.min(r.size-8,cx-18);
      if(k<2)lamp(x,round(cy*.55),k?'#ffac47':'#ff806b');
      else{
        box(x-23,y-39,47,39,3,ink);box(x-20,y-36,41,32,2,'#123b57');
        for(let i=0;i<6;i++)rect(x-18,y-33+i*5,36,1,'#296182');
        path('#50ecce',2,x-15,y-17,x-9,y-25,x,y-14,x+12,y-31);
        rect(x+8,y-5,9,1,rim);
      }
    }
    const wood=[['#bd7757','#81464a','#44273a'],['#d68c51','#864039','#4f2637'],['#7bbbd8','#404778','#232855']][k];
    rect(0,y,W,H-y,wood[2]);rect(0,y,W,23,wood[1]);rect(0,y,W,3,wood[0]);
    for(let i=0;i<W/3;i++)rect(r()*W,y+3+r()*18,10+r()*17,1,i%2?'#200f353d':'#ffb98e33');
    for(let i=0;i<3;i++)rect(0,y+22+i*3,W,2,i%2?wood[0]:ink);
    for(let x=0;x<W;x+=27){
      rect(x,y+30,2,H,ink);rect(x+2,y+30,1,H,wood[1]);rect(x+22,y+30,3,H,'#110f3144');
    }
    halo(cx,y+5,r.size*1.6,rim,.28,.32);oval(cx,y+9,round(scale*66),8,'#120f2955');
    if(k===1)for(const side of [-1,1]){
      for(let i=0;i<3;i++){
        const u=cx+side*(Math.min(r.size-19,cx-24)+7*i),v=y+11+i*2;
        for(let j=0;j<[4,8,2][i];j++){
          oval(u,v-j*3,8,3,ink);oval(u,v-j*3-1,7,2,'#db7b32');oval(u,v-j*3-2,6,1,gold);
        }
      }
    }
  }
  function tool(k,t,point){
    const d=round(Math.sin(t/625)*3-point*3);
    if(k===0){
      // Folding fan: ribs follow the wrist as the fan opens.
      const span=14+round(5*point+2*Math.sin(t/550));
      const edge=j=>[d+round((j-3)*span/3),-35+Math.abs(j-3)*3];
      for(let i=0;i<6;i++){
        poly(i%2?'#f9ce76':'#ffebaa',0,0,...edge(i),...edge(i+1));
        line(0,0,...edge(i),'#995243');line(...edge(i),...edge(i+1),'#cc5244',2);
      }
      line(0,0,...edge(6),'#995243');oval(d,-24,4,4,'#ce5345');
    }else if(k===1){
      const x=-6+d;
      line(-1,3,x-2,-32,ink,5);line(0,3,x,-30,'#ec9b45',2);
      box(x-2,-34,6,9,1,gold);
      poly(ink,x-4,-34,x+d,-46,x+4,-34);
      poly(paper,x-3,-33,x,-40,x+3,-33);
    }else{
      const x=-8+d;
      line(-2,3,x,-26,ink,6);line(-1,0,x,-26,gold,3);
      for(const [a,c] of [[14,ink],[12,gold],[10,'#225287'],[8,'#509ed1']])oval(x,-29,a,a,c);
      path('#bbfaff',2,x-7,-29,x-5,-34,x-2,-35);
      spark(x+3,-26,paper,2+round(Math.sin(t/330)));
    }
  }
  let sprite;
  function animate(k,t,view,options){
    const {cx,cy,scale}=view,span=round(85*scale),y=cy+round(51*scale);
    if(k===0)for(let i=0;i<18;i++){
      const f=(t/6800+i*.273)%1,x=(cx+W+i*67+f*40+9*Math.sin(11*f+i))%W;
      const v=f*y;
      rect(x,v,3,2,'#ffb7a2');rect(x+2,v-1,2,2,'#df7083');
    }
    if(k===1){
      const d=Math.min(span*.78,cy*.77);
      for(const f of [t/5600,t/17700]){
        const x=cx+Math.cos(f)*d*.94,v=cy+Math.sin(f)*d*.94;
        line(cx,cy,x,v,'#492645',3);line(cx,cy,x,v,'#f8cd68');light(x,v,paper,9);
      }
      for(let i=0;i<7;i++)spark(cx+round(span*(i%2?1:-1)),y-8-(i*151+t/99)%52,gold,1+round(Math.sin(i+t/500)));
    }
    if(k===2){
      for(let i=0;i<9;i++)spark((i*71)%W,round((i*53)%cy),ice,1+round(Math.sin(i+t/610)));
      const f=(t%9100)/1700;
      if(f<1){
        const u=cx+span*(1.6-3*f),v=round(f*cy*.8);
        line(u,v,u+22,v-8,'#78c3e1');light(u,v,paper,10);
      }
      const x=cx+Math.min(Math.max(50,span)-8,cx-18);
      rect(x-17+round(t/116)%34,y-34,1,26,'#7bffde99');
    }
    if(!sprite){sprite=document.createElement('canvas');sprite.width=166;sprite.height=136;}
    const dest=ctx;
    ctx=sprite.getContext('2d');ctx.clearRect(0,0,166,136);
    at(83,66,()=>masterLi(t,{...options,practice:k,explain:true,studying:k===2}));
    ctx=dest;ctx.imageSmoothingEnabled=false;
    ctx.drawImage(sprite,round(cx-83*scale),round(cy-66*scale),round(166*scale),round(136*scale));
    if(options.success>=0&&options.success<900){
      const f=options.success/900;
      for(let i=0;i<10;i++){
        const a=i*Math.PI/5;
        spark(round(cx+scale*(57+f*22)*Math.cos(a)),round(cy+scale*51*Math.sin(a)-f*23),i%2?gold:paper,round(4*Math.sin(f*Math.PI)));
      }
    }
  }
  return {emblem,backdrop,animate,tool};
})();
