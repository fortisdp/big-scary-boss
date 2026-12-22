'use strict';

// Quiet corners between the offices. Each one has a still drawing for the cached
// map and a short loop painted over it. Only the square with the feed reacts to a click.
const Pastimes=(()=>{
  const {edge,cream,caption,diamond,slab,halo,light,streetLamp,tree,person,roofVent,
    iso,face,seam,block,pane,staged,bush,pine,bench,lot,grass,paving:slabs,stamp,mural,parasol}=CityPaint;
  const skin='#ffbe8a';
  function note(x,y,c,double){
    rect(x,y,3,2,c);rect(x+2,y-5,1,6,c);
    if(double){rect(x+5,y-1,3,2,c);rect(x+7,y-6,1,6,c);rect(x+2,y-6,6,2,c);}else rect(x+3,y-5,2,2,c);
  }
  function notes(x,y,t,drift=8){
    for(let k=0;k<3;k++){
      const q=(t/3600+k/3)%1;
      ctx.save();ctx.globalAlpha*=Math.min(1,q*7,(1-q)*3);
      note(round(x+k*3+q*drift+Math.sin(q*8+k)*3),round(y-q*30),['#ffd98a','#8fe6d8','#ff9fc4'][k],k===1);
      ctx.restore();
    }
  }
  function puff(x,y,t,seed,size=2){
    for(let k=0;k<3;k++){
      const q=((t+seed)/2600+k/3)%1;
      ctx.save();ctx.globalAlpha*=.42*Math.min(1,q*5)*(1-q);
      const r=round(size+q*size*1.4);
      oval(round(x+Math.sin(q*5+k+seed)*2+q*3),round(y-q*17),r,r,'#efe4ee');ctx.restore();
    }
  }
  // Arcs of water. Every droplet follows its own parabola.
  function jets(x,y,t,reach,rise,count=6){
    for(let k=0;k<count;k++){
      const a=k*2*Math.PI/count+.4;
      for(let n=0;n<6;n++){
        const q=(t/900+n/6+k*.13)%1;
        rect(x+Math.cos(a)*reach*q,y+Math.sin(a)*reach*.45*q-4*rise*q*(1-q)-(1-q)*rise*.3,1,2,n%3?'#a6ecff':'#f1fdff');
      }
    }
  }
  function garland(points,t,seed=0){
    const c=['#ff8d71','#ffd98a','#7fe0d0','#ff9fc4'];
    for(const [k,[x,y]] of points.entries()){
      const on=.62+.38*Math.sin(t/900+k*1.7+seed);
      ctx.save();ctx.globalAlpha*=on;
      rect(x-1,y-1,3,3,c[k%4]);rect(x,y-1,1,1,cream);halo(x,y,6,c[k%4],.38);ctx.restore();
    }
  }
  function wire(x,y,a,b,sag,count){
    const points=[];
    let px=x,py=y;
    for(let k=1;k<=count;k++){
      const q=k/count,u=round(x+(a-x)*q),v=round(y+(b-y)*q+4*sag*q*(1-q));
      line(px,py,u,v,edge);px=u;py=v;
      if(k<count)points.push([u,v+2]);
    }
    return points;
  }

  // ---- Balloon meadow
  function envelope(){
    const c=['#e2605a','#ffe3b0','#3f9c9a','#ffe3b0'],dark=['#a33b52','#d3a489','#276b7c','#d3a489'];
    for(const pass of [0,1])for(let y=-23;y<=31;y++){
      const w=round(y<9?Math.sqrt(24*24-y*y):22.2-(y-9)*.74);
      if(w<1)continue;
      if(!pass){rect(27-w-1,26+y-1,2*w+3,3,edge);continue;}
      for(let x=-w;x<=w;x++){
        const f=Math.asin(Math.max(-1,Math.min(1,x/(w+.5))))/Math.PI+.5;
        const gore=Math.min(7,Math.floor(f*8));
        rect(27+x,26+y,1,1,(f>.7||y>22?dark:c)[gore%4]);
      }
    }
    for(let y=8;y<12;y++){const w=round(22.2-(y-9)*.74);for(let x=-w;x<=w;x++)if((x+y+40)%4<2)rect(27+x,26+y,1,1,'#ffb85e');}
    rect(14,10,4,2,'#ffffff7a');rect(12,13,3,3,'#ffffff55');
  }
  const balloon={
    still(r){
      lot('#7e7f8c','#24555a');grass(r);
      oval(0,5,37,17,'#1d4a51');oval(0,4,36,16,'#3a7a68');oval(0,4,31,13,'#2f6a62');
      for(let k=0;k<14;k++)rect(33*Math.cos(k*.45),4+14*Math.sin(k*.45),2,1,cream);
      staged(add=>{
        for(const [u,v,s,p] of [[-34,-34,10],[-18,-35,8,true],[0,-36,9],[18,-35,7],[34,-30,9,true],[-36,-16,8],[-35,33,8,true]]){
          const [x,y]=iso(u,v);add(y,()=>tree(x,y,s,p));
        }
        add(-2,()=>{
          block(-37,3,0,12,12,13,['#5b4a68','#c77b62','#85505f']);
          pane(-34,15,4,6,6,'u','#ffdf9b');
          for(let k=0;k<14;k++)for(let n=0;n<3;n++){const [x,y]=iso(-38+k,15+n,14-n);rect(x,y,1,2,Math.floor(k/3)%2?cream:'#e2605a');}
          const [x,y]=iso(-24,19);person(x,y,0,'#7fc0d8');person(x+5,y+3,0,'#ffd16a');person(x+10,y+5,0,'#ff9b84');
        });
        const [x,y]=iso(26,20);
        add(y,()=>{
          face('#e8798c',[19,14],[33,14],[33,26],[19,26]);
          for(let k=0;k<3;k++)for(let n=0;n<3;n++)if((k+n)%2)face('#fff0d6',[19+k*4.6,14+n*4],[23.6+k*4.6,14+n*4],[23.6+k*4.6,18+n*4],[19+k*4.6,18+n*4]);
          person(x-5,y-1,0,'#8fd0a8');person(x+6,y,0,'#c9a5f0');rect(x-1,y-3,4,3,'#a5623f');
        });
        for(const [u,v] of [[36,4],[-4,35]]){const [a,b]=iso(u,v);add(b,()=>streetLamp(a,b));}
        for(const [u,v,p] of [[14,35,true],[35,30,false],[-22,34,false]]){const [a,b]=iso(u,v);add(b,()=>bush(a,b,5,p));}
      });
    },
    live(t){
      const lift=round(7+6*Math.sin(t/3400)),sway=round(3*Math.sin(t/4100));
      const fire=t%6200<1100,x=sway,y=2-lift;
      oval(4+round(sway/2),6,12-round(lift/5),5,'#10203c70');
      for(const [a,b] of [[-21,6],[19,8],[1,16]]){line(a,b,x+Math.sign(a-2)*4,y-3,'#cdb49a');rect(a-1,b-1,3,3,'#8a5a5c');}
      if(fire)halo(x,y-46,46,'#ffb861',.42+.2*Math.sin(t/60));
      stamp('envelope',55,60,x-27,y-74,envelope);
      if(fire)halo(x,y-36,24,'#ffcf7a',.55);
      for(const s of [-1,1])line(x+s*5,y-18,x+s*5,y-8,'#d8c1a6');
      if(fire){poly('#ffb03f',x-2,y-13,x,y-20-round(t/70)%3,x+3,y-13);rect(x,y-16,1,4,cream);}
      rect(x-2,y-12,5,2,edge);
      box(x-7,y-9,15,10,2,edge);rect(x-6,y-8,13,8,'#b8754c');rect(x-6,y-8,13,2,'#e0a267');
      for(let k=-5;k<7;k+=3)rect(x+k,y-6,1,6,'#8a5240');
      rect(x-4,y-13,3,4,'#5fa6c9');rect(x-4,y-15,3,3,skin);rect(x+2,y-14,3,3,skin);rect(x+2,y-15,3,1,edge);
    }
  };

  // ---- Lo-fi studio. The window is a scene of its own.
  const studio={
    still(r,lamp){
      lot('#8b7486','#4b4260');slabs(r,'#544a69','#4e4563');
      staged(add=>{
        for(const [u,v,s,p] of [[-35,-34,9,true],[-35,-17,8],[24,-35,8],[36,-20,9,true]]){const [x,y]=iso(u,v);add(y,()=>tree(x,y,s,p));}
        add(6,()=>{
          block(-24,-24,0,42,36,40,['#4b3d62','#b06a66','#6c4059']);
          for(let z=3;z<38;z+=5)for(let k=0;k<9;k++){
            const [x,y]=iso(-22+k*4.7+(z%2)*2,12,z);rect(x,y,2,1,'#c78072');
            const [a,b]=iso(18,-22+k*3.8+(z%2)*2,z);rect(a,b,2,1,'#7f4d66');
          }
          // Shop floor, a round-headed door and planters under the big window.
          pane(-21,12,1,11,8,'u','#ffd38a');pane(-7,12,0,5,10,'u','#8c4a58');
          for(let k=0;k<17;k++)for(let n=0;n<4;n++){const [x,y]=iso(-24+k,12+n,13-n);rect(x,y,1,2,Math.floor(k/3)%2?'#ffe9c6':'#df6f7d');}
          for(let k=0;k<4;k++){const [x,y]=iso(2+k*4,14);rect(x-1,y-4,4,4,'#8a5a5c');oval(x+1,y-6,3,3,'#3f8f72');rect(x,y-8,1,1,k%2?'#ff9fc4':'#ffd98a');}
          for(const q of [-18,-6,5])for(const z of [6,25])pane(18,q,z,5,8,'v',z===6?'#3a3f68':q===-6?'#ffd38a':'#54507c');
          // Ivy climbs the side wall.
          for(let k=0;k<46;k++){const z=38*r()**1.5,[x,y]=iso(18,-23+r()*(6+z*.25),z);rect(x,y,2,2,k%3?'#2f7a64':'#4f9f78');}
          // Roof garden.
          for(const [a,b,w,d] of [[-22,-22,38,3],[-22,-22,3,32]])block(a,b,40,w,d,3,['#6a4c68','#c77b62','#7b4a5b']);
          for(const [u,v,s] of [[-17,-15,5],[-10,-19,4],[-19,-6,4]]){const [x,y]=iso(u,v,41);bush(x,y,s,u===-8);}
          block(6,-20,40,9,9,8,['#6b83a8','#466284','#2f4668']);roofVent(...iso(-17,4,40),5);
          seam('#e8a27a',1,[-24,12,40],[18,12,40],[18,-24,40]);
        });
        const [a,b]=iso(-28,28);add(b,()=>bench(a,b,true));
        for(const [u,v,p] of [[36,30,false],[26,36,true],[8,36,false],[-36,14,true]]){const [x,y]=iso(u,v);add(y,()=>bush(x,y,5,p));}
        for(const [u,v] of [[34,8],[-10,31]]){const [x,y]=iso(u,v);add(y,()=>streetLamp(x,y));lamp(x,y-14,cream);}
        const [c,d]=iso(20,26);add(d,()=>{person(c,d,0,'#7fc0d8');person(c+5,d+2,0,'#ff9b84');});
      });
      wire(...iso(-24,12,46),...iso(18,12,46),4,7);
      for(const u of [-24,18]){const [x,y]=iso(u,12,40);rect(x,y-7,1,7,edge);}
    },
    live(t){
      const nod=Math.sin(t/760)>.2?1:0,write=round(Math.sin(t/210)),tail=round(2*Math.sin(t/900));
      const [gx,gy]=iso(-4,12,27);halo(gx,gy+3,34,'#ffb173',.5+.05*Math.sin(t/1300));
      mural(-20,12,16,30,20,'u',()=>{
        rect(0,0,30,20,edge);rect(1,1,28,18,'#5a3a63');rect(1,1,28,7,'#6b4570');
        // Shelf, moon poster, desk lamp.
        rect(3,6,9,1,'#c48362');for(const [k,c] of ['#e87f6d','#7cc4b4','#ffd98a','#9b86d8'].entries())rect(3+k*2,3-k%2+1,1,3+k%2-1,c);
        rect(20,2,7,7,'#262b52');rect(23,4,2,2,cream);rect(21,7,5,1,'#4f6d95');
        rect(26,10,1,6,edge);poly('#ffcf6b',22,11,25,8,28,11);rect(22,11,6,1,cream);
        // The girl nods along and keeps writing.
        rect(9,8+nod,11,8,'#3a2136');rect(11,9+nod,7,6,skin);rect(10,7+nod,9,3,'#4d2b45');rect(10,9+nod,2,3,'#4d2b45');
        rect(8,10+nod,2,4,'#ff7d6b');rect(19,10+nod,2,4,'#ff7d6b');rect(9,6+nod,11,1,'#ff9f80');
        rect(12,12+nod,1,1,edge);rect(16,12+nod,1,1,edge);rect(13,14+nod,2,1,'#d9826a');
        rect(9,15+nod,12,3,'#5fae92');rect(9,15+nod,12,1,'#86cfae');
        rect(1,17,28,2,'#b2704f');rect(1,17,28,1,'#e3a06c');
        rect(17,16,6,1,cream);rect(19+write,15,3,1,skin);rect(20+write,13,1,2,'#ffd98a');
        rect(24,15,3,2,'#e8e0f0');
        // A cat on the sill.
        rect(2,12,5,5,'#ff9f4f');rect(2,10,4,3,'#ffb163');rect(2,9,1,1,'#ff9f4f');rect(5,9,1,1,'#ff9f4f');
        rect(3,11,1,1,edge);rect(5,11,1,1,edge);rect(6,16,2+Math.max(0,tail),1,'#ff9f4f');
        ctx.globalAlpha=.16;rect(1,1,3,18,cream);rect(7,1,2,18,cream);ctx.globalAlpha=1;
        rect(14,1,1,5,edge);
      });
      const points=[];
      const [x,y]=iso(-24,12,46),[a,b]=iso(18,12,46);
      for(let k=1;k<7;k++){const q=k/7;points.push([round(x+(a-x)*q),round(y+(b-y)*q+16*q*(1-q))+2]);}
      garland(points,t);
      const glow=.8+.2*Math.sin(t/1700),[u,v]=iso(-3,-3,60);
      for(const k of [-13,12])rect(u+k,v+11,2,9,edge);
      box(u-18,v-2,37,14,3,edge);box(u-17,v-1,35,12,2,'#3a1d45');
      ctx.save();ctx.globalAlpha*=glow;
      caption('LO-FI',u+1,v+1,'#ff9fd0');halo(u,v+5,28,'#ff63b4',.45,.7);ctx.restore();
      notes(...iso(-22,14,44),t,-9);
    }
  };

  // ---- Skate park
  function ramp(u,v,w,h,side){
    // A quarter pipe with its deck at the back. The curve faces the viewer.
    const n=13,colours=['#b9bfd8','#a5abc9','#8f96b8','#7a81a6','#666d95'];
    for(let k=0;k<n;k++){
      const f=q=>h*(1-Math.sqrt(1-(1-q)**2)),a=k/n,b=(k+1)/n,c=colours[Math.floor(k*5/n)];
      if(side==='u')face(c,[u+k,v,f(a)],[u+k,v+w,f(a)],[u+k+1,v+w,f(b)],[u+k+1,v,f(b)]);
      else face(c,[v,u+k,f(a)],[v+w,u+k,f(a)],[v+w,u+k+1,f(b)],[v,u+k+1,f(b)]);
    }
  }
  const skate={
    still(r){
      lot('#7f86a6','#4a5276');slabs(r,'#525b80','#4d567b');
      staged(add=>{
        add(-60,()=>block(-38,-38,0,24,16,14,['#a9aeca','#6a5b84','#6a5b84']));
        {const [x,y]=iso(37,-37);add(y,()=>tree(x,y,8,true));}
        add(-50,()=>{
          block(-38,-22,0,6,46,14,['#c7c3d6','#6a5b84','#6a5b84']);ramp(-32,-22,46,14,'u');
          seam('#ff9b84',1,[-32,-22,14],[-32,24,14]);
          seam(edge,1,[-32,24,14],[-32,24,0],[-19,24,0]);
          for(let k=0;k<13;k++){const f=14*(1-Math.sqrt(1-(1-k/13)**2)),[x,y]=iso(-32+k,24,f);rect(x,y,1,round(f)+1,'#4f4670');rect(x,y,1,1,'#ff9b84');}
        });
        add(-48,()=>{
          block(-14,-38,0,46,6,14,['#c7c3d6','#6a5b84','#6a5b84']);ramp(-32,-14,46,14,'v');
          seam('#7fe0d0',1,[-14,-32,14],[32,-32,14]);
          for(let k=0;k<13;k++){const f=14*(1-Math.sqrt(1-(1-k/13)**2)),[x,y]=iso(32,-32+k,f);rect(x,y,1,round(f)+1,'#4f4670');rect(x,y,1,1,'#7fe0d0');}
        });
        add(2,()=>{
          block(-2,-2,0,16,10,5,['#d3a27a','#8f5a5e','#6b4155']);
          seam('#ffd98a',1,[-2,8,5],[14,8,5]);
        });
        add(18,()=>{
          for(const u of [-4,22]){const [x,y]=iso(u,24);rect(x,y-7,1,8,edge);}
          seam(edge,3,[-6,24,7],[24,24,7]);seam('#ff8d71',1,[-6,24,7],[24,24,7]);
        });
        // Painted wall with spectators.
        add(30,()=>{
          for(const [u,v,c] of [[30,8,'#7fc0d8'],[31,14,'#ffd16a'],[31,26,'#ff9fc4']]){const [x,y]=iso(u,v);person(x,y,0,c);}
          const [x,y]=iso(33,20);bench(x,y,true);
        });
        for(const [u,v] of [[34,-14],[-14,34]]){const [x,y]=iso(u,v);add(y,()=>streetLamp(x,y,false));}
        for(const [u,v,p] of [[36,36,false],[22,37,true],[-30,36,false]]){const [x,y]=iso(u,v);add(y,()=>bush(x,y,5,p));}
      });
      for(const [u,v,c] of [[-10,14,'#ff9b8455'],[20,2,'#7fe0d055'],[4,30,'#ffd98a44']]){const [x,y]=iso(u,v);oval(x,y,9,4,c);oval(x,y,6,2,'#4d567b');}
    },
    live(t){
      // One rider crosses between the ramp and the rail, another works the back ramp.
      const height=q=>14*(1-Math.sqrt(1-Math.min(1,Math.max(0,q))**2));
      const rider=(u,v,z,dir,coat,air)=>{
        const [x,y]=iso(u,v,z),[a,b]=iso(u,v,air?0:z);
        oval(a,b,4,2,'#141a3866');
        rect(x-4,y-1,9,1,edge);rect(x-4,y-2,9,1,'#ff7d6b');
        rect(x-2,y-5,2,3,'#2c3158');rect(x+1,y-5,2,3,'#2c3158');
        rect(x-2,y-9,4,5,coat);rect(x+(dir>0?2:-4),y-8,2,1,coat);rect(x-1,y-12,3,3,skin);rect(x-2,y-13,5,2,'#e5594f');
      };
      const q=(t/5200)%1,p=(1-Math.cos(q*2*Math.PI))/2,u=-31+p*52;
      const jump=u>-4&&u<15?9*Math.sin((u+4)/19*Math.PI)+(u>-2&&u<14?5:0):0;
      rider(u,3,u<-19?height((-19-u)/13):jump,q<.5?1:-1,'#5fb8d6',jump>5);
      const s=(t/4300+.4)%1,e=(1-Math.cos(s*2*Math.PI))/2,v=-31+e*30;
      rider(18+6*Math.sin(s*2*Math.PI),v,v<-19?height((-19-v)/13):0,s<.5?-1:1,'#ffd16a',false);
    }
  };

  // ---- Street food court
  function truck(u,v,body,shade,stripe,sign){
    block(u,v,3,30,14,17,[cream,body,shade]);
    block(u+30,v+1,3,7,12,11,[body,shade,'#2c3f63']);pane(u+37,v+2.5,8,9,4,'v','#a7dbe8',null);
    for(const a of [u+5,u+29]){const [x,y]=iso(a,v+14,2);oval(x,y,3,3,edge);oval(x,y,1,1,'#aab2c8');}
    pane(u+5,v+14,9,19,8,'u','#ffdf9b');
    for(const k of [9,17]){const [x,y]=iso(u+k,v+14,9);rect(x,y-7,3,3,skin);rect(x-1,y-9,5,2,paper);rect(x-1,y-4,5,4,k===9?'#e5594f':'#5f9f86');}
    seam('#ffe9c6',2,[u+4,v+16,9],[u+25,v+16,9]);
    for(let k=0;k<23;k++)for(let n=0;n<5;n++){const [x,y]=iso(u+3+k,v+14+n,20-n*.6);rect(x,y,1,2,Math.floor(k/4)%2?cream:stripe);}
    const [x,y]=iso(u+14,v+7,20);sign(x,y);
  }
  const trucks={
    still(r,lamp){
      lot('#8d7b8f','#4c4663');slabs(r,'#574f6e','#524a69');
      staged(add=>{
        for(const [u,v,s,p] of [[-37,-37,9],[37,-34,8,true],[-37,36,8,true]]){const [x,y]=iso(u,v);add(y,()=>tree(x,y,s,p));}
        add(-24,()=>truck(-30,-34,'#46a39b','#2c6a78','#e2605a',(x,y)=>{
          oval(x,y-7,8,5,edge);poly('#f2f0f4',x-7,y-8,x+7,y-8,x+4,y-2,x-4,y-2);rect(x-7,y-9,15,2,'#e2605a');
          for(let k=-4;k<6;k+=3)path('#ffd98a',1,x+k,y-9,x+k+1,y-12,x+k,y-14);line(x+6,y-17,x+1,y-9,'#a5623f');
        }));
        add(8,()=>truck(-28,4,'#e58a5a','#a34f55','#3f8f9c',(x,y)=>{
          poly(edge,x-9,y-5,x,y-13,x+10,y-5);poly('#ffc85e',x-7,y-6,x,y-12,x+8,y-6);
          rect(x-5,y-7,3,2,'#e2605a');rect(x+1,y-8,3,2,'#5fae72');rect(x+5,y-7,2,2,'#e2605a');
        }));
        for(const [u,v,c] of [[-6,-15,'#7fc0d8'],[0,-14,'#ffd16a'],[-1,26,'#ff9fc4'],[14,-8,'#c9a5f0']]){const [x,y]=iso(u,v);add(y,()=>person(x,y,0,c));}
        for(const [u,v,c] of [[26,-6,'#e2605a'],[28,14,'#3f9c9a'],[14,31,'#ffb85e']]){
          const [x,y]=iso(u,v);
          add(y,()=>{
            oval(x+1,y+1,9,4,'#1119316e');oval(x,y-5,7,3,edge);oval(x,y-6,6,2,'#d79a6c');rect(x,y-4,1,4,edge);
            person(x-9,y+1,0,'#8fd0a8');person(x+10,y+2,0,'#ff9b84');parasol(x,y-3,c);
          });
        }
        for(const [u,v] of [[37,-24],[36,36],[-37,28]]){const [x,y]=iso(u,v);add(y,()=>{rect(x-1,y-36,2,37,edge);rect(x,y-35,1,35,'#8c7f9c');oval(x,y,3,1,edge);});}
      });
      lamp(0,8,'#ffc978');
    },
    live(t){
      const top=[iso(-37,28,36),iso(37,-24,36),iso(36,36,36)],points=[];
      for(const [a,b,n] of [[0,2,9],[2,1,9]])for(let k=0;k<=n;k++){
        const q=k/n,x=round(top[a][0]+(top[b][0]-top[a][0])*q),y=round(top[a][1]+(top[b][1]-top[a][1])*q+30*q*(1-q));
        points.push([x,y,a+b]);
      }
      for(let k=1;k<points.length;k++)if(points[k][2]===points[k-1][2])line(points[k-1][0],points[k-1][1],points[k][0],points[k][1],'#1a1d38');
      garland(points.map(([x,y])=>[x,y+2]),t);
      halo(-6,8,54,'#ffb35e',.22,.55);
      puff(...iso(-16,-27,34),t,0);puff(...iso(-14,11,34),t,900);puff(...iso(-6,18,16),t,1700,1);
    }
  };

  // ---- Camp in the pines
  function tent(u,v,c,dark){
    // A ridge tent. The open gable looks down to the left.
    face(c,[u,v+20,0],[u+8,v+20,15],[u+8,v,15],[u,v,0]);
    face(dark,[u+16,v+20,0],[u+8,v+20,15],[u+8,v,15],[u+16,v,0]);
    face(edge,[u-1,v+20,0],[u+8,v+20,16],[u+17,v+20,0]);face('#ffcf83',[u+2,v+20,0],[u+8,v+20,12],[u+14,v+20,0]);
    face(c,[u+1,v+20,0],[u+8,v+20,14],[u+5,v+20,0]);
    seam(edge,1,[u+17,v+20,0],[u+16,v,0],[u+8,v,15],[u+8,v+20,15]);seam('#ffe9c6',1,[u+8,v,16],[u+8,v+20,16]);
  }
  const camp={
    still(r){
      lot('#6f7886','#1f4a50');grass(r,120);
      oval(-2,12,30,14,'#2f5a53');oval(-2,12,26,11,'#6c5a5c');oval(-2,12,22,9,'#7d6863');
      staged(add=>{
        for(const [u,v,h] of [[-37,-37,24],[-24,-38,20],[-9,-38,25],[7,-38,21],[23,-37,24],[37,-37,20],[-38,-22,21],[-38,-6,24],[-38,10,19],[-38,26,22],[38,-22,22],[37,20,18],[-22,37,18]]){
          const [x,y]=iso(u,v);add(y,()=>pine(x,y,h));
        }
        add(-8,()=>tent(-24,-26,'#e58a5a','#a04a55'));add(-6,()=>tent(4,-26,'#4fa39b','#2c6472'));
        // Log seats around the fire.
        for(const [u,v,flip] of [[-2,24,true],[26,2,false]]){
          const [x,y]=iso(u,v);
          add(y,()=>at(x,y,()=>{path(edge,6,-9,-5,9,4);path('#8a5648',4,-9,-5,9,4);path('#c08a62',1,-9,-7,9,2);},flip));
        }
        {const [x,y]=iso(-24,10);add(y,()=>{slab(x,y,7,5,['#d79a6c','#a4604f','#6f3f48']);rect(x-2,y-9,4,4,'#7fc0d8');});}
        for(const [u,v,p] of [[37,33,true],[24,37,false],[-8,37,true]]){const [x,y]=iso(u,v);add(y,()=>bush(x,y,5,p));}
      });
    },
    live(t){
      const f=k=>Math.sin(t/95+k*2.1)*.5+Math.sin(t/61+k)*.5,x=-2,y=13;
      halo(x,y-5,58,'#ff9a45',.5+.05*f(0),.62);
      oval(x,y+1,9,4,'#4a3344');for(let k=0;k<8;k++)oval(x+round(9*Math.cos(k*.785)),y+1+round(4*Math.sin(k*.785)),2,1,'#8f8a9c');
      line(x-5,y+2,x+5,y-1,'#6f4038',2);line(x-5,y-1,x+5,y+2,'#8f5442',2);
      for(const [k,dx,h,w,c] of [[1,0,15,5,'#e5502f'],[2,-3,10,3,'#ff7a35'],[3,3,11,3,'#ff7a35'],[4,0,10,3,'#ffc04a'],[5,0,6,2,cream]]){
        const top=round(h+f(k)*2.4),lean=round(f(k+3)*1.5);
        poly(c,x+dx-w,y,x+dx-round(w*.6),y-round(top*.45),x+dx+lean,y-top,x+dx+round(w*.7),y-round(top*.4),x+dx+w,y);
      }
      for(let k=0;k<6;k++){
        const q=(t/2100+k/6)%1;
        ctx.save();ctx.globalAlpha*=1-q;rect(x+Math.sin(k*4+q*6)*(3+q*8),y-12-q*28,1,1,k%2?'#ffd98a':'#ff9a55');ctx.restore();
      }
      // A guitarist, a listener who sways and one with a marshmallow.
      const [a,b]=iso(26,2),strum=round(Math.sin(t/140));
      rect(a-7,b-9,4,5,'#5f9f86');rect(a-7,b-12,3,3,skin);rect(a-8,b-14,5,2,'#6b3f34');rect(a-6,b-4,4,3,'#2c3158');
      oval(a-8,b-6,3,2,edge);oval(a-8,b-6,2,1,'#d98a4a');line(a-10,b-7,a-15,b-10,'#8f5442');rect(a-8,b-7+strum,2,1,skin);
      const sway=round(Math.sin(t/700));
      rect(a+3,b-5,4,5,'#e2788c');rect(a+3+sway,b-8,3,3,skin);rect(a+2+sway,b-10,5,2,'#3a2136');
      const [c,d]=iso(-2,24);
      rect(c-2,d-8,4,5,'#7a8fd0');rect(c-1,d-11,3,3,skin);rect(c-2,d-13,5,2,'#ffb85e');
      line(c+2,d-6,c+13,d-9+round(Math.sin(t/900)),'#8f5442');rect(c+13,d-10+round(Math.sin(t/900)),2,2,cream);
      notes(a-12,b-14,t,-9);
    }
  };

  // ---- Radio station under its mast
  const radio={
    still(r,lamp){
      lot('#6f7ba4','#3b4569');slabs(r,'#434e74','#3f496f');
      staged(add=>{
        for(const [u,v,s,p] of [[-37,-12,8,true],[-37,4,7],[22,-37,8],[37,-34,7,true]]){const [x,y]=iso(u,v);add(y,()=>tree(x,y,s,p));}
        add(-20,()=>{
          // The mast stands on three legs. Its bracing gets finer towards the top.
          const [x,y]=iso(-24,-24);
          diamond(x,y,20,'#2c3358');diamond(x,y-1,18,'#5a6490');
          for(let k=0;k<100;k++){
            const w=round(9*(1-k/104)),c=Math.floor(k/14)%2?'#f3ead8':'#d8524f';
            rect(x-w-1,y-k,1,1,edge);rect(x+w+1,y-k,1,1,edge);rect(x-w,y-k,1,1,c);rect(x+w,y-k,1,1,c);
            if(k%9===0)rect(x-w,y-k,2*w,1,c);
            const s=k%18<9?k%9/9:1-k%9/9;rect(x-w+round(2*w*s),y-k,1,1,'#a4a9c6');
          }
          rect(x,y-114,1,15,edge);
        });
        add(14,()=>{
          block(-16,-14,0,44,34,22,['#59638c','#7c6a9a','#4b4574']);
          block(-14,-12,22,24,20,9,['#6f7ba6','#8f7bad','#5a5183']);
          for(let k=0;k<5;k++)pane(-12+k*8,20,5,6,10,'u',k===2?'#ff9fb8':k%2?'#8fe6f2':'#cbb4ff');
          for(let k=0;k<4;k++)pane(28,-10+k*8,5,5,10,'v',k%2?'#5a5a92':'#ffd38a');
          for(let k=0;k<4;k++)pane(-11+k*5,8,24,3,4,'u','#ffd38a');
          seam('#ff8db4',1,[-16,20,20],[28,20,20],[28,-14,20]);
          // Dish on the lower roof.
          const [x,y]=iso(20,8,22);rect(x-1,y-7,3,8,edge);oval(x,y-11,8,7,edge);oval(x,y-11,7,6,'#c8cfe4');oval(x+1,y-10,5,4,'#8f99bd');line(x,y-11,x+6,y-16,edge);rect(x+5,y-17,2,2,'#ff8d71');
        });
        for(const [u,v] of [[36,-8],[-8,35]]){const [x,y]=iso(u,v);add(y,()=>streetLamp(x,y,false));lamp(x,y-14,'#8fe6f2');}
        for(const [u,v,p] of [[36,28,true],[24,36,false],[-24,34,true]]){const [x,y]=iso(u,v);add(y,()=>bush(x,y,5,p));}
        const [x,y]=iso(8,30);add(y,()=>{person(x,y,0,'#ffd16a');person(x+6,y+2,0,'#7fc0d8');});
      });
    },
    live(t){
      const [x,y]=iso(-24,-24,114);
      for(let k=0;k<3;k++){
        const q=(t/3000+k/3)%1,r=6+q*30;
        ctx.save();ctx.globalAlpha*=.75*Math.min(1,q*6)*(1-q);
        for(const s of [-1,1])for(let a=-.62;a<=.62;a+=1.3/r)rect(x+s*Math.cos(a)*r,y+Math.sin(a)*r,1,1,'#ffb3cf');
        ctx.restore();
      }
      const beat=.5+.5*Math.sin(t/900);
      ctx.save();ctx.globalAlpha*=.35+.65*beat;light(x,y,'#ff545c',13);ctx.restore();
      const [a,b]=iso(-2,-2,36),on=.75+.25*Math.sin(t/1500);
      rect(a-14,b+9,1,5,edge);rect(a+13,b+9,1,5,edge);box(a-19,b-2,39,12,2,edge);box(a-18,b-1,37,10,2,'#3a1d3c');
      ctx.save();ctx.globalAlpha*=on;caption('ON AIR',a+1,b+1,'#ff8d9f');halo(a,b+4,28,'#ff5470',.45,.6);ctx.restore();
    }
  };

  // ---- Carousel on the south quay
  const carousel={
    still(r,lamp){
      lot('#8d7089','#544564');slabs(r,'#604f6f','#5a4a6a');
      oval(0,5,43,20,edge);oval(0,3,42,19,'#c98a73');oval(0,3,38,17,'#7a4f68');
      staged(add=>{
        for(const [u,v,s,p] of [[-36,-36,9,true],[-12,-37,8],[12,-37,8,true],[36,-34,9],[-37,-10,8],[-36,12,7,true]]){const [x,y]=iso(u,v);add(y,()=>tree(x,y,s,p));}
        for(const [u,v] of [[37,-10],[-10,37]]){const [x,y]=iso(u,v);add(y,()=>streetLamp(x,y));lamp(x,y-14,cream);}
        const [x,y]=iso(35,26);
        add(y,()=>{block(29,22,0,10,9,14,['#5b4a68','#e2788c','#97485f']);pane(31,31,5,6,5,'u','#ffe3a4');
          for(let k=0;k<12;k++)for(let n=0;n<3;n++){const [a,b]=iso(28+k,31+n,15-n);rect(a,b,1,2,Math.floor(k/3)%2?cream:'#7fb0e0');}});
        for(const [u,v,c] of [[14,36,'#ff9b84'],[20,35,'#8fd0a8'],[36,8,'#c9a5f0']]){const [a,b]=iso(u,v);add(b,()=>person(a,b,0,c));}
        for(const [u,v,p] of [[-30,36,true],[36,37,false]]){const [a,b]=iso(u,v);add(b,()=>bush(a,b,5,p));}
      });
    },
    live(t){
      const spin=t/3600,horses=[];
      oval(0,1,33,15,edge);oval(0,-1,33,15,'#b8697a');oval(0,-2,31,14,'#f0c088');oval(0,-2,27,12,'#d58f78');oval(0,-2,12,5,'#8a4f66');
      rect(-7,-36,15,35,edge);rect(-6,-36,13,34,'#c95f72');for(let k=-5;k<7;k+=4)rect(k,-36,2,33,'#ffd9a8');
      halo(0,-18,44,'#ffb76a',.55,.75);
      for(let k=0;k<8;k++){const a=spin+k*Math.PI/4;horses.push([round(25*Math.cos(a)),round(-2+11*Math.sin(a)),-Math.sin(a),k]);}
      horses.sort((a,b)=>a[1]-b[1]);
      for(const [x,y,dx,k] of horses){
        const b=round(3*Math.sin(t/420+k*1.6)),d=dx>0?1:-1,c=['#f6efe6','#ffcf83','#a9d8e8','#f2a8bc'][k%4];
        rect(x,y-37,1,37,'#ffe3a4');
        const v=y-7+b;
        rect(x-4,v-1,8,5,edge);rect(x-3,v,7,3,c);rect(x+d*3,v-4,3,5,edge);rect(x+d*3+(d>0?0:1),v-3,2,4,c);
        rect(x-3,v+3,1,3,c);rect(x+3,v+3,1,3,c);rect(x-d*5,v,2,3,'#b0596a');rect(x-1,v-1,3,2,'#e2605a');
        if(k%2===0){rect(x-1,v-5,3,4,['#5fb8d6','#ffd16a'][k/2%2]);rect(x-1,v-8,3,3,skin);rect(x-1,v-9,3,2,edge);}
      }
      stamp('canopy',84,46,-42,-72,()=>{
        // Scalloped edge below, the striped cone above. s runs from the tip to the rim.
        for(let x=-39;x<=39;x++){
          const d=round(16*Math.sqrt(1-(x/40)**2)),n=Math.floor(Math.acos(x/40)/Math.PI*8);
          rect(42+x,24+d-3,1,9,edge);rect(42+x,24+d-3,1,6+((x+80)%7>1&&(x+80)%7<6?1:0),n%2?'#c94b56':'#ffd9a8');
        }
        for(let y=-23;y<=16;y++)for(let x=-40;x<=40;x++){
          const p=x/40,q=(y+23)/16,k=23/16,A=1-k*k,B=q*k,C=p*p+q*q;
          // Solves (x/40s)^2 + ((y+23-23s)/16s)^2 = 1 for the nearer side of the cone.
          const disc=B*B+A*C;if(disc<0)continue;
          const root=Math.sqrt(disc),s=[(B-root)/-A,(B+root)/-A,(-B+root)/A].filter(v=>v>0).sort((m,n)=>m-n)[0];
          if(!(s<=1.02))continue;
          const n=Math.floor(Math.acos(Math.max(-1,Math.min(1,p/s)))/Math.PI*8);
          rect(42+x,24+y,1,1,p/s>.38?(n%2?'#b5404f':'#e3c3ae'):n%2?'#e2605a':'#fff0d3');
        }
        rect(40,0,5,3,edge);rect(41,0,3,2,gold);
      });
      for(let k=0;k<11;k++){
        const x=-37+k*7.4,y=-45+16*Math.sqrt(1-(x/40)**2);
        ctx.save();ctx.globalAlpha*=.6+.4*Math.sin(t/600+k*Math.PI);light(round(x),round(y),'#ffd98a',6);ctx.restore();
      }
      const wave=round(2*Math.sin(t/500));
      rect(0,-82,1,12,edge);poly('#7fe0d0',1,-82,10,-80+wave,1,-76);
    }
  };

  // ---- Station square with pigeons
  const pigeons={
    still(r,lamp){
      lot('#8f7c8f','#5a4a60');slabs(r,'#665469','#604e64');
      oval(0,3,25,12,'#4c3d55');oval(0,1,24,11,edge);oval(0,0,23,10,'#b7a3ac');oval(0,-1,19,8,'#256a90');oval(0,-1,15,6,'#3a8fb0');
      slab(0,-3,6,8,['#d9c6c0','#a58d9c','#75647f']);oval(0,-13,9,4,edge);oval(0,-14,8,3,'#cdbabb');oval(0,-14,6,2,'#4fa8c4');
      staged(add=>{
        for(const [u,v,s,p] of [[-37,-37,9,true],[-37,-14,8],[-14,-37,8],[37,-37,8,true],[-37,37,8,true]]){const [x,y]=iso(u,v);add(y,()=>tree(x,y,s,p));}
        for(const [u,v,flip] of [[-28,6,true],[6,-28,false],[29,6,true],[-6,31,false]]){const [x,y]=iso(u,v);add(y,()=>bench(x,y,flip));}
        for(const [u,v] of [[-26,-26],[28,-24],[-24,28],[31,31]]){const [x,y]=iso(u,v);add(y,()=>streetLamp(x,y));lamp(x,y-14,cream);}
        // Ice cream on two wheels.
        const [x,y]=iso(30,-4);
        add(y+4,()=>{
          block(24,-10,3,14,9,9,['#fff0d6','#e58aa0','#b0597a']);for(const k of [26,35]){const [a,b]=iso(k,-1,2);oval(a,b,3,3,edge);oval(a,b,1,1,cream);}
          const [a,b]=iso(31,-6,12);rect(a,b-14,1,14,edge);parasol(a,b,'#ff9fb8');
          person(x-9,y+9,0,'#7fc0d8');
        });
        {const [a,b]=iso(-10,22);add(b,()=>person(a,b,0,'#e2788c'));}
        for(const [u,v,p] of [[36,18,false],[18,36,true],[-37,12,false],[12,-37,true]]){const [a,b]=iso(u,v);add(b,()=>bush(a,b,5,p));}
      });
    },
    live(t){
      jets(0,-15,t,16,9,7);
      for(let k=0;k<3;k++)rect(-9+k*8+round(2*Math.sin(t/500+k)),1+k%2,4,1,'#bdf1ff99');
      // The flock pecks at crumbs, then takes a short round over the square.
      const cycle=t%15000,up=cycle>10500?Math.sin((cycle-10500)/4500*Math.PI):0;
      for(let k=0;k<7;k++){
        const [x,y]=iso(...[[4,16],[12,20],[20,16],[10,10],[-2,24],[17,27],[25,22]][k]),a=t/800+k*.7;
        const u=round(x+up*(Math.cos(a)*34)),v=round(y-up*(34+k*3)+up*Math.sin(a)*12);
        if(up>.03){
          const w=round(Math.sin(t/70+k)*3);
          rect(u-1,v,4,2,'#d7dbea');line(u,v,u-3,v-w,'#9aa3c4');line(u+2,v,u+5,v-w,'#f3f4fb');
        }else{
          const peck=Math.sin(t/260+k*2.4)>.45?1:0,d=k%2?1:-1;
          rect(u-1,v-3,4,3,'#aeb6d2');rect(u+(d>0?2:-2),v-5+peck*2,2,2,'#7f89b2');rect(u+(d>0?4:-3),v-4+peck*2,1,1,'#ffb35e');rect(u-d*2,v-2,2,1,'#7f89b2');rect(u,v,1,1,'#e2788c');
        }
      }
    }
  };

  // ---- Wind and sun power the south bank
  const turbine={
    still(r,lamp){
      lot('#76809c','#285458');grass(r);
      staged(add=>{
        for(const [u,v,s,p] of [[-37,-36,9],[-20,-37,8,true],[36,-36,8]]){const [x,y]=iso(u,v);add(y,()=>tree(x,y,s,p));}
        // Tilted solar panels in two rows.
        for(const [u,v] of [[-30,4],[-6,4],[-30,22],[-6,22]])add(iso(u+10,v+12)[1],()=>{
          face('#10203c70',[u,v+2],[u+20,v+2],[u+20,v+14],[u,v+14]);
          for(const k of [2,18]){const [x,y]=iso(u+k,v+3);rect(x,y-9,1,9,edge);}
          face(edge,[u-1,v+12,2],[u+21,v+12,2],[u+21,v+2,13],[u-1,v+2,13]);face('#2f5f9e',[u,v+11.5,3],[u+20,v+11.5,3],[u+20,v+2.5,12],[u,v+2.5,12]);
          for(let k=5;k<20;k+=5)seam('#7fb8e8',1,[u+k,v+11.5,3],[u+k,v+2.5,12]);
          seam('#7fb8e8',1,[u,v+7,7.5],[u+20,v+7,7.5]);seam('#d6ecff',1,[u,v+2.5,12],[u+20,v+2.5,12]);
        });
        {const [x,y]=iso(27,28);add(y,()=>{block(22,22,0,11,10,11,['#5b6a92','#7fa39b','#4b6f7c']);pane(25,32,1,4,7,'u','#ffd38a');});}
        for(const [u,v] of [[34,2]]){const [x,y]=iso(u,v);add(y,()=>streetLamp(x,y,false));lamp(x,y-14,'#8fe6f2');}
        for(const [u,v,p] of [[36,14,true],[14,37,false],[-14,38,true]]){const [x,y]=iso(u,v);add(y,()=>bush(x,y,5,p));}
      });
      for(const [u,v,h] of [[-20,-16,72],[14,-20,58]]){
        const [x,y]=iso(u,v);
        oval(x+2,y+1,8,3,'#1119316e');oval(x,y,6,3,edge);oval(x,y-1,5,2,'#a9aec6');
        for(let k=0;k<h;k++){const w=k<h*.5?2:1;rect(x-w-1,y-k,2*w+2,1,edge);rect(x-w,y-k,2*w,1,'#e6e6f2');rect(x+w-1,y-k,1,1,'#9ba2c2');}
      }
    },
    live(t){
      for(const [u,v,h,speed,p] of [[-20,-16,72,2900,0],[14,-20,58,2300,1]]){
        const [x,y]=iso(u,v,h),len=h*.42;
        for(let k=0;k<3;k++){
          const a=t/speed*2*Math.PI+k*2.094+p,dx=Math.cos(a),dy=Math.sin(a);
          poly(edge,x-dy*2-dx,y+dx*2-dy,x+dy*2-dx,y-dx*2-dy,x+dx*(len+1)+dy,y+dy*(len+1)-dx,x+dx*(len+1)-dy,y+dy*(len+1)+dx);
          line(x,y,x+dx*len,y+dy*len,'#f4f4fb',2);line(x+dx*len*.72,y+dy*len*.72,x+dx*len,y+dy*len,'#ff8d71');
        }
        oval(x,y,3,3,edge);oval(x,y,2,2,'#f4f4fb');
        ctx.save();ctx.globalAlpha*=.4+.6*Math.max(0,Math.sin(t/1100+p));light(x+1,y-5,'#ff545c',7);ctx.restore();
      }
    }
  };

  // ---- Square with the feed: the way into the like-catching game
  const thumb=[
    '......ww.....','.....www.....','.....www.....','....wwww.....','gg.wwwwwwwww.','gg.wwwwwwwwww',
    'gg.wwwwwwwww.','gg.wwwwwwwwww','gg.wwwwwwwww.','gg.wwwwwwwww.','gg..wwwwwww..'
  ];
  const badge=(x,y,up)=>{
    oval(x,y,4,4,edge);oval(x,y,3,3,up?'#35bd8e':'#e14b55');
    rect(x-1,y-(up?0:1),3,2,cream);rect(x,y-(up?2:-1),1,2,cream);
  };
  const arcade={
    still(r,lamp){
      lot('#8b7a97','#474065');slabs(r,'#534b74','#4d466d');
      staged(add=>{
        for(const [u,v,s,p] of [[-37,-37,9,true],[-37,-15,8],[14,-38,8,true],[37,-36,8]]){const [x,y]=iso(u,v);add(y,()=>tree(x,y,s,p));}
        // The screen: a deep case on a plinth, its picture is painted live.
        add(-14,()=>{
          block(-27,-24,0,50,10,4,['#7a6f9c','#5a5180','#3f3a63']);
          block(-25,-22,4,46,6,44,['#8d83b5','#35315a','#2a2749']);
          seam('#a99fd6',1,[-25,-16,48],[21,-16,48],[21,-22,48]);
          for(const u of [-20,0,16]){const [x,y]=iso(u,-19,48);rect(x,y-4,2,4,edge);rect(x-1,y-5,4,2,'#ffd98a');}
        });
        // Wooden stage with a step.
        add(10,()=>{
          block(-28,-8,0,54,26,5,['#c98a62','#8a5560','#6b3f50']);
          for(let v=-4;v<18;v+=4)seam('#ab6f55',1,[-28,v,5],[26,v,5]);
          seam('#ffd9a0',1,[-28,18,5],[26,18,5],[26,-8,5]);
          block(-6,18,0,12,4,2,['#c98a62','#8a5560','#6b3f50']);
        });
        for(const [u,v] of [[34,-10],[-34,22]]){const [x,y]=iso(u,v);add(y,()=>streetLamp(x,y));lamp(x,y-14,cream);}
        for(const [u,v,c] of [[-20,31,'#7fc0d8'],[-12,33,'#ffd16a'],[12,32,'#ff9b84'],[33,10,'#c9a5f0']]){const [x,y]=iso(u,v);add(y,()=>person(x,y,0,c));}
        for(const [u,v,p] of [[36,34,true],[25,37,false],[-36,36,true]]){const [x,y]=iso(u,v);add(y,()=>bush(x,y,5,p));}
      });
    },
    live(t){
      const [gx,gy]=iso(-2,-16,26);halo(gx,gy,40,'#58e0c0',.4+.05*Math.sin(t/900));
      const bounce=Math.max(0,Math.sin(t/420))>.6?1:0;
      mural(-23,-16,7,42,38,'u',()=>{
        rect(0,0,42,38,'#17324a');rect(0,0,42,7,'#214a63');rect(3,2,3,3,'#ff9fc4');rect(8,3,16,1,'#8fd0dd');
        for(const [j,row] of thumb.entries())for(const [i,c] of [...row].entries())
          if(c!=='.')rect(8+i*2,10-bounce+j*2,2,2,c==='w'?'#8df0c4':'#3fae8c');
        ctx.globalAlpha=.14;for(let y=1;y<38;y+=3)rect(0,y,42,1,edge);ctx.globalAlpha=1;
      });
      // A trainee runs along the stage under a slow rain of likes.
      const q=t/5200*2*Math.PI,u=-1+20*Math.sin(q),dir=Math.cos(q)>0?1:-1,[x,y]=iso(u,6,5),leg=Math.floor(t/110)%2;
      for(let k=0;k<4;k++){
        const p=(t/2600+k/4)%1,n=Math.floor(t/2600+k/4)*4+k,a=((n*37)%44)-23,[X,Y]=iso(a,6,5);
        ctx.save();ctx.globalAlpha*=Math.min(1,p*5,(1-p)*6);badge(X,round(Y-46+p*42),n%3>0);ctx.restore();
      }
      oval(x,y,4,2,'#141a3866');
      rect(x-2,y-3,2,3-leg,edge);rect(x+1,y-3,2,2+leg,edge);rect(x-2,y-8,5,5,'#2f7784');rect(x-2,y-11,5,4,skin);rect(x-3,y-13,7,3,'#2c2447');
      rect(x+dir*4-2,y-8,6,4,edge);rect(x+dir*4-1,y-7,4,2,'#d98f55');
    }
  };

  // Lots by grid position. Quay lots use the row and column of the south bank.
  const list=[
    {kind:'balloon',art:balloon,i:-6,j:-4},{kind:'studio',art:studio,i:-1,j:-1},{kind:'skate',art:skate,i:0,j:-2},
    {kind:'trucks',art:trucks,i:1,j:3},{kind:'camp',art:camp,i:-3,j:7},{kind:'radio',art:radio,i:5,j:-7},
    {kind:'pigeons',art:pigeons,i:-2,j:-8},{kind:'arcade',art:arcade,i:-3,j:5,name:'Лента лайков'},
    {kind:'carousel',art:carousel,row:0,col:4},{kind:'turbine',art:turbine,row:2,col:3}
  ];
  const spot=(l,p)=>p.row===undefined?{px:l.ox+p.i*l.pitch,py:l.oy+p.j*l.pitch/2}:quayLot(l,p.row,p.col);
  const site=(i,j)=>list.find(p=>p.i===i&&p.j===j),quay=(row,col)=>list.find(p=>p.row===row&&p.col===col);
  function draw(p,x,y,lamps){
    const r=rng(7301+list.indexOf(p)*97);
    at(x,y,()=>p.art.still(r,(u,v,c)=>lamps.push([x+u,y+v,c])));
  }
  function animate(l,t,visible){
    for(const p of list){
      const {px,py}=spot(l,p);
      if(visible(px,py-20,130))at(px,py,()=>p.art.live(t));
    }
  }
  // The clickable part of the square in interface pixels, or null when it is off the map.
  // The sign hangs above the screen, clear of the header and the bottom card.
  function entrance(l,view){
    const {px,py}=spot(l,list.find(p=>p.kind==='arcade')),s=view.scale;
    const x=round((px-view.left)/s),y=round((py-view.top)/s),half=round(44/s);
    const bottom=Math.min(l.dock-2,y+round(28/s)),top=y-round(66/s),w=66,h=18;
    // Close up the screen can reach the header. The sign then hangs over its upper edge.
    const sign=Math.max(64,top-h-4);
    if(x-w/2<2||x+w/2>l.viewWidth/l.scale-2||bottom-sign<44||y-round(20/s)>l.dock)return null;
    return {x:x-Math.max(half,w/2),y:sign,w:2*Math.max(half,w/2),h:bottom-sign,cx:x,sign:{x:round(x-w/2),y:sign,w,h}};
  }
  return {thumb,entrance,list,site,quay,spot,draw,animate,jets,puff,garland,wire,notes};
})();
