'use strict';

// Full-length actors for the film, drawn once at their final size so that no
// sprite is ever stretched between frames. Feet are planted by distance
// travelled: a shoe on the ground stays on the same paving stone.
const DayCast=(()=>{
  const edge='#17142c';
  // The coat follows the career portrait. dress() switches the whole figure.
  let rank=0,teal='#2f7784',tealLit='#4b9d9c',tealDark='#1f4f66';
  const wardrobe=[null,null,null,['#385780','#6089ab','#202942'],['#305282','#6089ab','#202942'],['#2d6668','#6089ab','#202942'],['#453f71','#6f72ab','#262546'],['#33396a','#a77b64','#1d2140']];
  function dress(n=0){rank=n;[teal,tealLit,tealDark]=wardrobe[n]||['#2f7784','#4b9d9c','#1f4f66'];}
  const cloth='#3b3a5c',clothFar='#2a2745',shoe='#211c36',skin='#ffb876',skinDark='#df7d58';
  const heads=new Map();

  // Two-bone joint. Returns the elbow or the knee for a given end point.
  function bend(ax,ay,bx,by,a,b,side){
    const dx=bx-ax,dy=by-ay,d=Math.min(a+b-.01,Math.max(Math.abs(a-b)+.01,Math.hypot(dx,dy)));
    const k=(a*a-b*b+d*d)/(2*d),h=Math.sqrt(Math.max(0,a*a-k*k)),u=dx/(Math.hypot(dx,dy)||1),v=dy/(Math.hypot(dx,dy)||1);
    return [ax+u*k+v*h*side,ay+v*k-u*h*side];
  }
  function trace(points,r,color){
    for(let i=2;i<points.length;i+=2){
      const [x,y,X,Y]=points.slice(i-2,i+2),steps=Math.max(1,Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y))/2));
      for(let k=0;k<=steps;k++)oval(round(x+(X-x)*k/steps),round(y+(Y-y)*k/steps),r,r,color);
    }
  }
  function limb(points,r,color){trace(points,r+2,edge);trace(points,r,color);}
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
    const key=[rank,kind,look,blink].join();
    if(!heads.has(key)){
      const big=Object.assign(document.createElement('canvas'),{width:150,height:140});
      const previous=ctx;
      ctx=big.getContext('2d');
      at(75,82,()=>Applicant.face(rank,{look,blink:blink?1:0,worry:kind!=='calm',gulp:kind==='panic'?1:0,shine:0,drop:0}));
      ctx=previous;heads.set(key,reduce(big,66,62));
    }
    return heads.get(key);
  }
  // Head and shoulders at a desk, reduced once per expression. (0,0) is the bridge
  // of the glasses, as in Applicant.
  function bust(n,k,{build=.5,...pose}={}){
    const key=['bust',n,k,build,...Object.values(pose)].join();
    if(!heads.has(key)){
      const big=Object.assign(document.createElement('canvas'),{width:228,height:334}),previous=ctx;
      ctx=big.getContext('2d');
      at(114,90,()=>{Applicant.clothes(n,0,build);Applicant.face(n,{shine:2,...pose});});
      ctx=previous;heads.set(key,reduce(big,round(228*k),round(334*k)));
    }
    ctx.drawImage(heads.get(key),round(-114*k),round(-90*k));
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
  function side(x,y,t,{gait='walk',distance=0,amount=1,mood='worry',look=3,carry=true,lookUp=0,wet=false,wave=0,hold=null}={}){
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
      // Something carried in front of the body in both hands, painted by its owner.
      if(hold)arm(neckX+5,hold.x+12,hold.y,tealDark,true);
      else if(wave)arm(neckX+5,neckX+21,neckY-8+round(3*Math.sin(t/90)),tealDark,true);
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
      box(neckX-3,neckY-7,13,11,2,edge);rect(neckX-1,neckY-6,9,9,skinDark);
      ctx.drawImage(head(mood,look,blink),round(neckX+4-33),round(neckY-19+nod-36));
      if(hold){hold.paint();arm(neckX-5,hold.x,hold.y+2,teal,false);}
      else arm(neckX-5,hx,hy,teal,false);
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
        if(carry)tucked(-17,neck+24);
        if(carry){limb([-11,neck+9,-18,neck+20,-16,neck+31],4,teal);oval(-15,neck+34,4,4,edge);oval(-15,neck+34,2,2,skin);}
        else{limb([-11,neck+9,-16,neck+20,-15,armY],4,teal);oval(-15,armY+3,4,4,edge);oval(-15,armY+3,2,2,skin);}
        box(-14,neck,28,36,6,edge);box(-12,neck+2,24,33,5,teal);poly(tealDark,4,neck+3,12,neck+6,12,-31,6,-31);
        rect(-12,neck+7,2,22,tealLit);line(0,neck+10,0,-32,tealDark);rect(-12,-33,24,3,'#1c3b52');
        rect(-8,neck,17,3,'#fff1cb');
        at(0,neck-15-lookUp*2,()=>backHead());
        if(knock){
          const hx=20+round(3*knock),hy=neck-2-round(3*knock);
          limb([11,neck+10,20,neck+15,hx,hy],4,teal);oval(hx,hy-3,6,6,edge);oval(hx,hy-3,4,4,skin);
        }else{
          limb([11,neck+9,16,neck+20,15,armY],4,tealDark);oval(15,armY+3,4,4,edge);oval(15,armY+3,2,2,skinDark);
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

  // ---------- Close-ups ----------
  // Same local frame as Applicant.face, scaled by k. The slim torso is drawn by
  // Applicant.clothes, the arms are drawn here at their final size: a shoulder,
  // an elbow and a hand, so nothing is stretched and no finger loses a pixel.
  const cuffs='#fff1cb',palm='#e78060',lit='#ffc18a',rim='#ffe0a5';
  function sleeve(k,[ex,ey],[hx,hy],[dark,coat,light]=['#1b4355','#307875','#6cb39c']){
    const q=v=>round(v*k),r=q(10),points=[-41,55,ex,ey,hx,hy].map(q);
    const shift=(x,y)=>points.map((v,i)=>v+(i%2?y:x));
    limb(points,r,dark);trace(shift(-1,-2),r-2,coat);
    // Light falls along the top of the forearm, folds gather at the elbow.
    const dx=hx-ex,dy=hy-ey,n=Math.hypot(dx,dy)||1,u=dx/n,v=dy/n,side=u>0?1:-1;
    const on=(d,w)=>[q(ex+u*d+v*w*side),q(ey+v*d-u*w*side)];
    if(n>30)path(light,2,...on(9,5),...on(n-17,5));
    path(dark,1,...on(2,4),...on(-1,-1),...on(3,-5));
    // The shirt cuff wraps the wrist at a right angle to the arm.
    const band=(c,from,to,w)=>poly(c,...on(from,w),...on(to,w),...on(to,-w),...on(from,-w));
    band(edge,n-14,n-3,12);band(cuffs,n-12,n-5,10);band('#c1adbb',n-12,n-10,10);
  }
  // The hand 'clutch' digs into the hair. The other hands, clasp() and wrap(),
  // go over the thing between them, so the film draws them after both arms.
  function arm(k,elbow,hand,pose,side){
    at(0,0,()=>{
      sleeve(k,elbow,hand);
      at(round(hand[0]*k),round(hand[1]*k),()=>{if(pose==='clutch')clutch();});
    },side>0);
  }
  // Four fingers lie across the front of the bowl, one above another.
  function wrap(){
    box(-6,-10,14,21,5,edge);box(-4,-8,11,17,4,palm);box(-4,-8,9,13,3,lit);
    const tip=[11,13,13,10];
    tip.forEach((w,i)=>box(1,-11+i*5,w+2,7,3,edge));
    tip.forEach((w,i)=>{box(1,-10+i*5,w,5,2,palm);box(1,-10+i*5,w,4,2,lit);rect(w-4,-9+i*5,3,2,rim);});
  }
  // The hand holds the temple. The fingers fan out and sink into the curls.
  function clutch(){
    // Every finger keeps its own outline, the nearest one lies on top.
    const finger=(...f)=>{limb(f,2,palm);trace(f.map((v,i)=>v-(i%2?1:0)),1,lit);rect(f[2]-1,f[3]-2,2,2,rim);};
    finger(-8,-5,-4,-19);finger(-2,-6,5,-24);finger(4,-6,13,-23);finger(9,-3,20,-17);
    box(-13,-10,26,20,7,edge);box(-11,-8,22,16,6,palm);box(-11,-8,20,12,5,lit);
    for(const x of [-6,0,6])rect(x,-9,1,4,palm);
  }
  // Both hands locked together: knuckles in the middle, thumbs crossed on top.
  function clasp(x,y){
    at(x,y,()=>{
      box(-17,-9,34,20,8,edge);box(-15,-7,30,16,6,palm);
      both(()=>box(-15,-7,15,12,5,lit));
      for(let i=0;i<4;i++)for(const d of [-1,1]){
        const a=d<0?-9+i%2*2:-1-i%2*2,v=-6+i*4;
        if((i+(d>0?1:0))%2)continue;
        box(a,v-1,11,5,2,palm);box(a,v-1,11,4,2,i%2?'#f5a877':lit);rect(d<0?a+8:a+1,v,2,1,rim);
      }
      both(d=>{box(-11,-13,13,7,3,edge);box(-9,-11,10,4,2,d<0?lit:'#f5a877');});
    });
  }
  return {side,back,backHead,tumble,folder,arm,clasp,wrap,sleeve,bust,reduce,dress,suit:n=>wardrobe[n]?[wardrobe[n][2],wardrobe[n][0],wardrobe[n][1]]:undefined};
})();
