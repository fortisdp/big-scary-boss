'use strict';

// Full-length actors for the film, drawn once at their final size so that no
// sprite is ever stretched between frames. Feet are planted by distance
// travelled: a shoe on the ground stays on the same paving stone.
const DayCast=(()=>{
  const edge='#17142c',teal='#2f7784',tealLit='#4b9d9c',tealDark='#1f4f66';
  const cloth='#3b3a5c',clothFar='#2a2745',shoe='#211c36',skin='#ffb876',skinDark='#df7d58';
  const heads=new Map();

  // Two-bone joint. Returns the elbow or the knee for a given end point.
  function bend(ax,ay,bx,by,a,b,side){
    const dx=bx-ax,dy=by-ay,d=Math.min(a+b-.01,Math.max(Math.abs(a-b)+.01,Math.hypot(dx,dy)));
    const k=(a*a-b*b+d*d)/(2*d),h=Math.sqrt(Math.max(0,a*a-k*k)),u=dx/(Math.hypot(dx,dy)||1),v=dy/(Math.hypot(dx,dy)||1);
    return [ax+u*k+v*h*side,ay+v*k-u*h*side];
  }
  function limb(points,r,color,rim=edge){
    for(const [n,c] of [[r+2,rim],[r,color]])for(let i=2;i<points.length;i+=2){
      const [x,y,X,Y]=points.slice(i-2,i+2),steps=Math.max(1,Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y))/2));
      for(let k=0;k<=steps;k++)oval(round(x+(X-x)*k/steps),round(y+(Y-y)*k/steps),n,n,c);
    }
  }
  // Reduce a portrait, then snap every pixel back to the portrait's own colours.
  function reduce(big,w,h){
    const small=Object.assign(document.createElement('canvas'),{width:w,height:h}),c=small.getContext('2d');
    const source=big.getContext('2d').getImageData(0,0,big.width,big.height).data,colors=new Map();
    for(let i=0;i<source.length;i+=4)if(source[i+3]===255){
      const key=source[i]<<16|source[i+1]<<8|source[i+2];colors.set(key,(colors.get(key)||0)+1);
    }
    const palette=[...colors].filter(([,n])=>n>14).map(([key])=>[key>>16,key>>8&255,key&255]);
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(big,0,0,w,h);
    const image=c.getImageData(0,0,w,h),d=image.data;
    for(let i=0;i<d.length;i+=4){
      if(d[i+3]<125){d[i+3]=0;continue;}
      let best,least=Infinity;
      for(const p of palette){
        const e=2*(p[0]-d[i])**2+4*(p[1]-d[i+1])**2+3*(p[2]-d[i+2])**2;
        if(e<least){least=e;best=p;}
      }
      [d[i],d[i+1],d[i+2]]=best;d[i+3]=255;
    }
    c.putImageData(image,0,0);return small;
  }
  // One exact copy of the portrait per expression.
  function head(kind,look,blink){
    const key=[kind,look,blink].join();
    if(!heads.has(key)){
      const big=Object.assign(document.createElement('canvas'),{width:150,height:140});
      const previous=ctx;
      ctx=big.getContext('2d');
      at(75,82,()=>Applicant.face(0,{look,blink:blink?1:0,worry:kind!=='calm',gulp:kind==='panic'?1:0,shine:0,drop:0}));
      ctx=previous;heads.set(key,reduce(big,66,62));
    }
    return heads.get(key);
  }
  function backHead(k=1){
    const o=(x,y,r,h,c)=>oval(round(x*k),round(y*k),round(r*k),round(h*k),c);
    const p=(c,...v)=>poly(c,...v.map(n=>round(n*k))),stroke=(c,...v)=>path(c,2,...v.map(n=>round(n*k)));
    const curls=[[-14,-12,10],[-3,-18,11],[10,-15,11],[17,-5,8],[-19,-2,7]],rim=2/k;
    both(()=>{o(-20,5,5,6,edge);o(-20,5,5-rim,6-rim,skin);});
    rect(-7*k,14*k,15*k,10*k,edge);rect(-7*k+2,14*k,15*k-4,9*k,skinDark);
    o(0,-2,19+rim,16+rim,edge);
    for(const [x,y,r] of curls)o(x,y,r+rim,r-1+rim,edge);
    o(0,-2,19,16,'#2c2447');for(const [x,y,r] of curls)o(x,y,r,r-1,'#2c2447');
    stroke('#54407a',-20,-12,-13,-20,-5,-25,3,-26);stroke('#8b5a83',8,-24,15,-20,20,-14);
    stroke('#463566',-14,-6,-7,-10,1,-9);stroke('#463566',2,-15,9,-12,14,-6);stroke('#463566',-10,2,-3,-1,5,1,11,-1);
    if(k>1.5){stroke('#54407a',-17,-15,-10,-22,-2,-24);stroke('#463566',-17,2,-13,-2);stroke('#463566',-4,5,3,4,8,6);stroke('#8b5a83',11,-21,17,-16);}
    stroke('#54407a',-3,-26,3,-32,8,-31);
    p(edge,-16,9,-11,17,-6,12,0,18,6,12,11,17,17,9);p('#2c2447',-14,8,-11,15,-6,10,0,16,6,10,11,15,15,8);
  }
  function folder(x,y,tilt=0){
    at(x,y,()=>{
      poly(edge,-15,-9+tilt,-5,-12+tilt,16,-10,17,11,-14,12+tilt);
      poly('#fff1cb',-12,-9+tilt,13,-9,13,6,-12,6);
      poly('#e4923f',-13,-5+tilt,14,-6,15,9,-12,10+tilt);poly('#ffc45c',-13,-5+tilt,14,-6,14,-2,-12,5+tilt);
    });
  }
  // The same folder seen from behind, almost edge-on under the arm.
  function tucked(x,y){
    at(x,y,()=>{
      poly(edge,-13,-9,6,-13,9,11,-9,14);poly('#fff1cb',-10,-7,4,-10,6,8,-7,11);
      poly('#e4923f',-9,-6,4,-8,7,9,-7,12);poly('#ffc45c',-9,-6,1,-8,3,9,-7,11);
    });
  }
  function shoes(x,y,toe,heel,far){
    // Heel can lift while the toe stays planted.
    at(x,y,()=>{
      poly(edge,-7,-7-heel,4,-7-round(heel*.4),13,-4-toe,13,1-toe,4,1,-7,1-heel);
      poly(far?'#1b172e':shoe,-5,-5-heel,3,-5-round(heel*.4),10,-3-toe,10,-1-toe,-5,-1-heel);
      line(-5,-1-heel,10,-1-toe,far?'#8f6c72':'#d9a08f');
    });
  }

  const gaits={
    walk:{reach:12,stance:.6,lift:7,bob:2,lean:1,swing:9},
    sad:{reach:8,stance:.66,lift:3,bob:1,lean:4,swing:3},
    run:{reach:21,stance:.36,lift:16,bob:5,lean:8,swing:17}
  };
  // Length of ground covered by one full cycle of the left and right leg.
  const cycle=gait=>2*gaits[gait].reach/gaits[gait].stance;
  function step(gait,phase,amount){
    const {reach,stance,lift}=gaits[gait],p=((phase%1)+1)%1;
    if(p<stance){
      const u=p/stance;
      return {x:amount*reach*(1-2*u),y:0,heel:amount*Math.max(0,u-.7)*14,toe:amount*Math.max(0,.14-u)*22};
    }
    const u=(p-stance)/(1-stance),s=ease(u);
    return {x:amount*reach*(2*s-1),y:-amount*lift*Math.sin(Math.PI*u),heel:amount*(1-s)*6,toe:amount*Math.max(0,u-.6)*8};
  }
  // Side view, facing right. (x,y) is the point on the ground under the hips.
  function side(x,y,t,{gait='walk',distance=0,amount=1,mood='worry',look=3,carry=true,lookUp=0,wet=false,wave=0}={}){
    const g=gaits[gait],phase=distance/cycle(gait);
    const near=step(gait,phase,amount),far=step(gait,phase+.5,amount);
    const bounce=round(amount*g.bob*Math.cos(phase*4*Math.PI));
    const breath=round((1-amount)*.8*Math.sin(t/420)),lean=round(g.lean*(gait==='sad'?1:amount));
    const air=gait==='run'&&near.y&&far.y;
    oval(x,y+2,air?19:24,4,'#120f2a88');
    at(x,y,()=>{
      const hipY=-34+Math.max(0,bounce)+(gait==='run'?2:0),neckX=lean,neckY=hipY-31+breath;
      const leg=(f,color,offset,isFar)=>{
        const ax=round(f.x+offset),ay=round(f.y-7-f.heel*.5),[kx,ky]=bend(offset,hipY,ax,ay,14,14,1);
        limb([offset,hipY,kx,ky,ax,ay],4,color);shoes(ax-1,round(f.y),round(f.toe),round(f.heel),isFar);
      };
      const arm=(sx,hx,hy,color,isFar)=>{
        const [ex,ey]=bend(sx,neckY+7,hx,hy,13,13,-1);
        limb([sx,neckY+7,ex,ey,hx,hy],4,color);
        oval(round(hx),round(hy),5,5,edge);oval(round(hx),round(hy),3,3,isFar?skinDark:skin);
      };
      const swing=amount*g.swing*Math.cos(phase*2*Math.PI);
      // The far arm mirrors the far leg.
      if(wave)arm(neckX+5,neckX+21,neckY-8+round(3*Math.sin(t/90)),tealDark,true);
      else arm(neckX+5,neckX+5+swing,neckY+(gait==='run'?23-Math.abs(swing)*.55:29),tealDark,true);
      leg(far,clothFar,2,true);leg(near,cloth,-2,false);
      poly(edge,neckX-12,neckY+1,neckX+10,neckY,neckX+14,neckY+8,14,hipY+3,-13,hipY+3,neckX-15,neckY+9);
      poly(teal,neckX-10,neckY+3,neckX+9,neckY+2,neckX+12,neckY+9,12,hipY+1,-11,hipY+1,neckX-13,neckY+10);
      poly(tealDark,neckX-10,neckY+4,neckX-6,neckY+4,-5,hipY+1,-11,hipY+1,neckX-13,neckY+10);
      poly('#fff1cb',neckX+1,neckY+2,neckX+10,neckY+2,neckX+9,neckY+16);
      poly('#e2513f',neckX+6,neckY+4,neckX+10,neckY+4,neckX+12,neckY+17,neckX+8,neckY+20);
      rect(-11,hipY-2,23,3,'#1c3b52');
      // The folder is clamped under the near arm, so it never swings into the legs.
      const hx=neckX+(carry?7:-4-swing),hy=neckY+(carry?26:28-Math.abs(swing)*.4);
      if(carry)folder(neckX-3,neckY+20,3);
      const nod=round((gait==='sad'?4:0)-lookUp*3+amount*Math.sin(phase*4*Math.PI+.8));
      const blink=t%2700>2590;
      ctx.drawImage(head(mood,look,blink),round(neckX+4-33),round(neckY-19+nod-36));
      arm(neckX-5,hx,hy,teal,false);
      if(wet)for(let i=0;i<3;i++){const u=((t+i*370)%1100)/1100;rect(neckX-16+i*15,neckY-6+round(u*u*48),1,3,'#a9e4ff');}
      if(mood==='panic'){const u=(t%760)/760;oval(neckX-24-round(7*u),neckY-30+round(9*u*u),2,3,'#7fe3ff');}
    });
  }
  // Seen from behind. Used at doors, in the chair and on the garden path.
  function back(x,y,t,{distance=0,amount=1,carry=true,knock=0,lookUp=0,shake=0}={}){
    const phase=distance/34,shift=round(amount*2*Math.sin(phase*2*Math.PI));
    x+=round(shake*Math.sin(t/31));
    oval(x,y+2,24,4,'#120f2a88');
    at(x,y,()=>{
      for(const s of [-1,1]){
        const lift=round(amount*Math.max(0,Math.sin(phase*2*Math.PI+(s>0?Math.PI:0)))*7);
        limb([s*6,-34,s*7,-18-lift*.6,s*7,-6-lift],4,s>0?clothFar:cloth);
        box(s*7-6,-7-lift,13,8,3,edge);rect(s*7-4,-5-lift,9,4,shoe);rect(s*7-4,-1-lift,9,1,'#c08e86');
      }
      const breath=round(.8*Math.sin(t/430)),neck=-65+breath-round(amount*Math.abs(Math.sin(phase*2*Math.PI)));
      at(shift,0,()=>{
        const armY=-35;
        if(carry)tucked(-20,neck+24);
        if(carry){limb([-14,neck+9,-24,neck+19,-19,neck+32],4,teal);oval(-18,neck+34,4,4,edge);oval(-18,neck+34,2,2,skin);}
        else{limb([-14,neck+9,-19,neck+20,-17,armY],4,teal);oval(-17,armY+3,4,4,edge);oval(-17,armY+3,2,2,skin);}
        box(-17,neck,34,36,7,edge);box(-15,neck+2,30,33,6,teal);poly(tealDark,4,neck+3,14,neck+6,14,-31,7,-31);
        rect(-15,neck+7,2,22,tealLit);line(0,neck+10,0,-32,tealDark);rect(-15,-33,30,3,'#1c3b52');
        rect(-8,neck,17,3,'#fff1cb');
        at(0,neck-15-lookUp*2,()=>backHead());
        if(knock){
          const hx=22+round(2*knock),hy=neck-12-round(3*knock);
          limb([14,neck+9,24,neck+8,hx,hy],4,teal);oval(hx,hy-3,6,6,edge);oval(hx,hy-3,4,4,skin);
        }else{
          limb([14,neck+9,20,neck+20,18,armY],4,tealDark);oval(18,armY+3,4,4,edge);oval(18,armY+3,2,2,skinDark);
        }
      });
    });
  }
  // Free pose around the hips. Rendered to its own cel, then turned as a whole.
  const cel=Object.assign(document.createElement('canvas'),{width:180,height:180});
  function tumble(x,y,t,angle,{feet,hands,mood='panic',headDx=6}){
    const previous=ctx;ctx=cel.getContext('2d');ctx.clearRect(0,0,180,180);
    at(90,100,()=>{
      const arm=(sx,[hx,hy],c)=>{const [ex,ey]=bend(sx,-24,hx,hy,14,14,-1);limb([sx,-24,ex,ey,hx,hy],4,c);oval(hx,hy,5,5,edge);oval(hx,hy,3,3,skin);};
      const leg=(ox,[fx,fy],c)=>{const [kx,ky]=bend(ox,0,fx,fy,16,18,1);limb([ox,0,kx,ky,fx,fy],4,c);
        at(fx,fy,()=>{box(-5,-6,13,13,3,edge);box(-3,-4,9,9,3,shoe);rect(5,-4,2,9,'#d9a08f');});};
      arm(8,hands[1],tealDark);leg(3,feet[1],clothFar);leg(-2,feet[0],cloth);
      poly(edge,-11,-33,12,-33,15,-24,14,4,-13,4,-14,-24);poly(teal,-9,-31,10,-31,13,-23,12,2,-11,2,-12,-23);
      poly('#fff1cb',2,-31,10,-31,9,-18);poly('#e2513f',6,-29,10,-29,13,-15,9,-13);rect(-11,-1,23,3,'#1c3b52');
      ctx.drawImage(head(mood,2,false),headDx-33,-86);arm(-6,hands[0],teal);
    });
    ctx=previous;ctx.save();ctx.translate(round(x),round(y));ctx.rotate(angle);ctx.imageSmoothingEnabled=false;
    ctx.drawImage(cel,-90,-100);ctx.restore();
  }

  // Close-up arms, drawn over Applicant.clothes in the same local frame. As on
  // Master Li, the elbow stays by the ribs and the short forearm folds inwards.
  function forearm(hx,hy,side,pose='rest'){
    at(0,0,()=>{
      const ex=-61,ey=62,coat='#307875';
      oval(ex,ey,17,17,edge);oval(ex,ey,14,14,'#1b4355');
      const quad=(r,c,a=0)=>{const dx=hx-ex,dy=hy-ey,n=Math.hypot(dx,dy)||1,u=-dy/n*r,v=dx/n*r;
        poly(c,round(ex+u),round(ey+v+a),round(hx+u*.8),round(hy+v*.8+a),round(hx-u*.8),round(hy-v*.8+a),round(ex-u),round(ey-v+a));};
      quad(14,edge);quad(11,coat);
      path('#6cb39c',2,round(ex+3),round(ey-10),round(hx-4),round(hy-7));
      if(pose==='up'){
        // Palm against the cheek, fingers spread into the hair.
        box(hx-11,hy-7,23,10,3,edge);rect(hx-9,hy-5,19,6,'#fff1cb');
        for(let i=0;i<4;i++){const h=[17,24,25,19][i];box(hx-11+i*6,hy-13-h,8,h+8,3,edge);box(hx-9+i*6,hy-11-h,4,h+4,2,i?'#ffc18a':'#ef9a6c');}
        box(hx-11,hy-21,24,17,6,edge);box(hx-9,hy-19,20,13,5,'#ffc18a');rect(hx-6,hy-17,8,2,'#ffe0a5');
        box(hx+8,hy-22,8,14,3,edge);box(hx+9,hy-20,5,10,2,'#ffc18a');
        return;
      }
      box(hx-8,hy-10,12,20,4,edge);rect(hx-6,hy-8,7,16,'#fff1cb');rect(hx-1,hy-8,2,16,'#c1adbb');
      box(hx,hy-9,20,19,7,edge);box(hx+2,hy-7,16,15,5,'#e78060');
      for(let i=0;i<4;i++)box(hx+4,hy-7+i*4,14-(i===3?3:0),3,1,'#ffc18a');
      box(hx+2,hy-7,6,10,3,'#f0a070');rect(hx+3,hy-6,3,3,'#ffe0a5');
    },side>0);
  }

  return {side,back,backHead,tumble,folder,forearm};
})();
