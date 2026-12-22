'use strict';

const Townscape=(()=>{
  const {diamond,slab,tree,tower,person,streetLamp,ribbon,cream,edge,roofVent,
    iso,face,seam,block,pane,staged,bush,bench,parasol,hands}=CityPaint;
  // Two joined blocks make each public space. Reserve their shared streets
  // for pedestrians, leaving the other lanes on the original traffic clock.
  const gardens=Districts.sites.garden;
  function lane(l,s,b){
    const [i,j]=gardens;
    const d=round((2*(b-l.oy)+s*l.ox)/l.pitch);
    // Through streets stop at the continuous park, lake and public squares.
    const diagonal=([u,v])=>v-s*u;
    return s===-1&&d===railway||Math.abs(d-diagonal(l.tea))===1||d===diagonal(l.lake)||
      (s===1?d===diagonal(Districts.sites.plaza)+1||d===-7:d===i+j+1);
  }
  // The lower end of the clock square is a small open-air stage.
  function bandstand(){
    for(const [r,c] of [[30,'#583f59'],[28,'#ecad70'],[26,'#63405d'],[23,'#8f5260']])
      oval(-5,1,r,round(r/2),c);
    for(let n=0;n<13;n++)rect(-6+25*Math.cos(n*.48),1+12*Math.sin(n*.48),2,1,cream);
    for(const side of [-1,1]){
      box(-9+side*17,-10,9,14,1,edge);
      rect(-8+side*17,-9,7,11,'#42395d');
      oval(-5+side*17,-2,3,3,edge);oval(-5+side*17,-2,1,1,'#a8909c');
      rect(-6+side*17,-8,3,1,gold);
      const a=side*39-8;
      slab(a,5,9,6,['#489581','#994958','#613959']);
      for(let k=-5;k<=5;k+=2)oval(a+k,-4-(k%3),2,2,k%3?'#ff8b82':'#ffe68a');
    }
    for(const [a,b,c] of [[-26,16,'#ff946f'],[-18,20,'#55bdcb'],[3,23,'#f9b2cf'],[15,18,'#7fb4ed'],[18,20,'#f5c872']])
      person(a,b,0,c);
    CityPaint.halo(-6,-6,32,'#ff9654',.47);
  }
  function busker(l,t){
    const [i,j]=Districts.sites.plaza;
    hands(l.ox+i*l.pitch,l.oy+j*l.pitch/2-42,9,'#4e314f');
    at(l.ox+(i-1)*l.pitch-5,l.oy+(j+1)*l.pitch/2,()=>{
      // Small jazz cat, double bass and a syncopated bow stroke.
      const beat=round(Math.sin(t/205));
      oval(0,2,10,3,'#3a274c');
      rect(-6,-4,3,6,edge);rect(-1,-4,3,6,edge);
      box(-7,-10,10,9,2,'#2d3053');rect(-4,-10,3,6,cream);
      at(-2,-12+beat,()=>{
        poly(edge,-6,-9,0,-4,6,-9,6,1,2,4,-4,3,-6,0);
        rect(-4,-2,3,2,gold);rect(2,-2,3,2,gold);
        rect(-1,0,2,1,'#ff96a8');rect(-4,3,7,2,'#ff6b54');
      });
      line(6,-7,10,-21,edge,3);rect(9,-22,5,3,'#ffab60');
      for(const [y,r] of [[-9,4],[-4,5]]){
        oval(6,y,r+1,r+1,edge);oval(6,y,r,r,'#d76441');oval(5,y-1,r-2,r-1,'#ffaf57');
      }
      line(9,-18,6,-2,cream);line(-4,-3,12,-9+beat*2,'#ffdf9d',2);
      for(let k=0;k<2;k++){
        const q=(t/1600+k*.5)%1;
        const x=round(14+8*q+Math.sin(q*7)*3),y=round(-12-19*q);
        const color=k?'#79efdf':'#ffda85';
        if(q>.88)continue;
        oval(x,y,2,1,color);rect(x+1,y-5,1,5,color);rect(x+1,y-6,3,2,color);
      }
    });
  }
  // Mosaic, café terraces and lanterns in front of the clock.
  function walks(l,lights,rand){
    const [i,j]=[Districts.sites.plaza[0]-1,Districts.sites.plaza[1]+1];
    const x=l.ox+i*l.pitch,y=l.oy+j*l.pitch/2;
    at(x,y,()=>{
      const p=(u,v)=>[u-v,-(u+v)*.5];
      const floor=(u,v,w,h,color)=>poly(color,...p(u,v),...p(u+w,v),...p(u+w,v+h),...p(u,v+h));
      for(const [m,c] of [[0,edge],[2,'#ada0ab'],[5,'#d99c86'],[7,'#78586c']])
        floor(-46+m,-46+m,204-2*m,92-2*m,c);
      for(let m=-34;m<145;m+=8)for(let n=-33;n<33;n+=8)
        floor(m,n,7,7,((m+n)%16===-3||rand()>.62)?'#a17e83':'#896e7f');
      for(let r=35;r>3;r-=6)diamond(56,-28,r,r%4===3?'#cf947a':'#775b75');
      for(const side of [-1,1]){
        const u=56+side*25,v=-28+side*13;
        streetLamp(u,v);lights.push([x+u,y+v-14,'#ffdb9d']);
        for(let k=0;k<3;k++){
          const z=u+side*10-10+k*11,h=v+side*8+5-k*5;
          oval(z,h,6,3,edge);rect(z-1,h-9,2,9,cream);
          oval(z,h-9,7,4,edge);oval(z,h-10,6,3,k%2?'#f7bf78':'#e66e75');rect(z-1,h-12,2,4,cream);
        }
      }
      bandstand();
      person(49,-21,0,'#ff7f68');person(66,-28,1,'#78dfdd');
      for(const s of [-1,1]){
        const a=56+27*s,b=-28+14*s;
        rect(a,b-34,2,34,edge);
        for(let k=0;k<=9;k++){
          const post=a-s*k*6,h=b-33+round(Math.sin(k*.35)*8)-s*k*3;
          if(k)line(post,h,post+s*6,b-33+round(Math.sin((k-1)*.35)*8)-s*(k-1)*3,edge);
          if(s===1){
            rect(post-1,h,4,5,k%2?'#ff8d71':'#feca5e');rect(post,h+1,2,3,cream);
            lights.push([x+post,y+h+2,k%2?'#ff7766':'#ffc560']);
          }
        }
      }
    });
  }
  function grove(i,j){
    const [a,b]=Districts.sites.plaza;
    return i===a-1&&j===b+1||i===-3&&j===-9||i===-2&&j===-10;
  }
  // Five-storey courtyard apartments with stepped roofs, balconies and awnings.
  function flats(x,y,rand){
    const warm=rand()>.5,c=warm?'#995b65':'#4b6983',shade=warm?'#583953':'#324260';
    for(const [u,v] of [[-24,-10],[18,7]]){
      slab(x+u,y+v,29,41,['#8b8093',c,shade]);
      for(let f=0;f<5;f++){
        const h=y+v-39+f*8;
        CityPaint.windowRow(x+u,h,29,5,4,['#ffc477','#ffe8a9','#273256','#35406b','#2a3251'],rand);
        for(const s of [-1,1]){
          const a=x+u+s*14;
          line(a,h+12,a+s*9,h+8,'#281e3e',2);
          line(a,h+11,a+s*9,h+7,'#987d93');
          for(let k=0;k<=3;k++)rect(a+s*k*3,h+9-round(1.5*k),1,3,'#30233a');
        }
      }
      slab(x+u,y+v-41,30,4,['#615475','#372e4e',edge]);
      roofVent(x+u-5,y+v-46,6);
      path('#e79a77',1,x+u-28,y+v-44,x+u,y+v-30,x+u+29,y+v-44);
      // A lit entrance under a canopy, set into the right-hand wall.
      for(let k=2;k<14;k++){
        const px=x+u+k,foot=y+v+14-round(k/2);
        rect(px,foot-11,1,12,edge);
        if(k>2&&k<13)rect(px,foot-10,1,10,k===8?edge:foot%9?'#ffd79a':'#fff0c4');
      }
      for(let k=2;k<17;k++){
        const top=y+v+4-round(k/2);
        rect(x+u+k,top,1,4,edge);rect(x+u+k,top,1,3,k%4<2?'#e79a77':'#ffe0b8');
      }
    }
    for(const [u,v] of [[-45,10],[-28,18],[5,27],[53,7]])tree(x+u,y+v,7,rand()<.28);
    streetLamp(x-9,y+20);person(x+33,y+24,0,cream);
  }
  function skyline(x,y,rand,lamps,spread){
    for(const [u,v,w] of [[-26,-7,24],[24,-4,20],[1,18,19]]){
      const h=round(40+rand()*spread),c=rand()>.5?'#83e5ff':'#ff94bc';
      tower(x+u,y+v,w,h,rand,true);
      if(h>70){
        slab(x+u,y+v-h-3,w-6,9,['#555d83','#464769','#2b3456']);
        ribbon(x+u,y+v-h-11,w-6,c,1);
        rect(x+u,y+v-h-31,2,19,edge);
        lamps.push([x+u,y+v-h-31,c]);
      }
    }
    pavement(x,y,rand,[false,true]);
  }
  // Street life below the towers: a row of trees, a taxi rank, a kiosk or a quiet bench.
  // The two fronts of a lot never show the same thing.
  function pavement(x,y,rand,sides){
    let n=Math.floor(rand()*pavements.length);
    for(const flip of sides){
      at(x,y,()=>staged(add=>pavements[n]((u,v,paint)=>{const [a,b]=iso(u,v);add(b,()=>paint(a,b));})),flip);
      n=(n+1+Math.floor(rand()*(pavements.length-1)))%pavements.length;
    }
  }
  const pavements=[
    put=>{
      for(const [k,size] of [7,6,7].entries())put(-32+k*14,32,(a,b)=>tree(a,b,size,k===1));
      for(const u of [-25,-11])put(u,35,(a,b)=>bush(a,b,4));
    },
    put=>{
      put(-21,29,(a,b)=>MotorPool.parked(a,b,1,1,'taxi'));put(-1,29,(a,b)=>MotorPool.parked(a,b,1,1,'hatch'));
      put(-35,31,(a,b)=>person(a,b,0,'#7fc0d8'));
    },
    put=>{
      put(-34,30,(a,b)=>tree(a,b,7));put(-3,33,(a,b)=>streetLamp(a,b));
      put(-14,30,()=>{
        block(-23,21,0,10,9,11,['#5d6d94','#c8697a','#7c3f58']);pane(-21,30,4,6,5,'u','#ffe3a4');
        for(let k=0;k<12;k++)for(let n=0;n<4;n++){const [a,b]=iso(-24+k,30+n,12-n);rect(a,b,1,2,Math.floor(k/2)%2?'#fff0d6':'#3f9c9a');}
      });
      put(-10,34,(a,b)=>person(a,b,0,'#ffd16a'));put(-26,36,(a,b)=>person(a,b,0,'#ff9b84'));
    },
    put=>{
      put(-20,28,(a,b)=>bench(a,b));put(-5,31,(a,b)=>streetLamp(a,b,false));
      put(-33,31,(a,b)=>bush(a,b,5,true));put(-28,35,(a,b)=>bush(a,b,4));put(-12,35,(a,b)=>person(a,b,0,'#c9a5f0'));
    }
  ];
  // Four cottages share a garden cross. Every plot has a fence with an open gate.
  function fence(u,v,length,side){
    for(let k=0;k<=length;k++){
      if(Math.abs(k-length/2)<4)continue;
      const [a,b]=side==='u'?iso(u+k,v):iso(u,v+k);
      rect(a,b-3,1,1,'#b99a92');if(k%3===0)rect(a,b-5,1,5,'#ecd6bd');
    }
  }
  function homes(x,y,rand,smoke){
    diamond(x,y,83,'#7e6f82');diamond(x,y,80,'#274f57');
    const flip=rand()>.5;
    at(x,y,()=>{
      for(let k=0;k<70;k++){
        const [a,b]=iso(rand()*76-38,rand()*76-38);rect(a,b,2+rand()*3,1,k%3?'#33675f':'#1b434e');
      }
      for(const w of [6,5]){
        const c=w===6?'#1b3c49':'#86707a';
        face(c,[-40,-w,0],[40,-w,0],[40,w,0],[-40,w,0]);face(c,[-w,-40,0],[w,-40,0],[w,40,0],[-w,40,0]);
      }
      for(let k=0;k<30;k++){const q=rand()*76-38,w=rand()*8-4,[a,b]=k%2?iso(q,w):iso(w,q);rect(a,b,2,1,'#9c848a');}
      oval(0,0,9,4,'#1b3c49');oval(0,0,8,3,'#a18b8d');
      staged(add=>{
        add(-1,()=>tree(0,0,7,rand()<.5));
        for(const [n,[u,v]] of [[-38,-38],[8,-38],[-38,8],[8,8]].entries()){
          const [roof,dark]=roofs[Math.floor(rand()*roofs.length)],[wall,side]=walls[Math.floor(rand()*walls.length)];
          const ridge=rand()<.5?'u':'v',[,front]=iso(u+18,v+16);
          add(front-6,()=>{
            const spot=house(u+1,v+1,18,16,13,10,{wall,side,roof,dark,ridge,flowers:null},rand);
            if(rand()<.55)smoke.push([x+(flip?-1:1)*spot[0],y+spot[1],rand()*2400,.55]);
          });
          const [a,b]=iso(u+25,v+5),[c,d]=iso(u+4,v+25);
          add(b,()=>tree(a,b,6+round(rand()*2),rand()<.35));
          add(d,()=>{
            if(n%2)bush(c,d,5,rand()<.5);
            else for(let k=0;k<9;k++){
              const [e,f]=iso(u+2+k%3*4,v+20+Math.floor(k/3)*3);
              rect(e,f,2,1,'#5a4152');rect(e,f-2,1,2,'#5fa777');rect(e,f-3,2,1,k%2?'#ff9b84':'#ffd98a');
            }
          });
          add(d+3,()=>{fence(u,v+30,30,'u');fence(u+30,v,30,'v');});
        }
        const [e,f]=iso(8,-9);add(f,()=>streetLamp(e,f));
        const [g,h]=iso(1,22);add(h,()=>person(g,h,0,'#ffb27c'));
      });
    },flip);
  }
  // The old tram terminus. Its platform runs along the only street with rails.
  // Local coordinates start in the lower lot, the second one lies at v = -112.
  function station(l,lamps){
    const x=l.ox-3*l.pitch,y=l.oy-4.5*l.pitch,r=rng(4417);
    at(x,y,()=>{
      const floor=(m,c)=>face(c,[-39-m,-151-m],[39+m,-151-m],[39+m,39+m],[-39-m,39+m]);
      floor(7,edge);floor(6,'#9e8283');floor(4,'#7a6070');floor(3,'#58435c');
      for(let v=-148;v<40;v+=6)seam('#64506a',1,[-39,v],[41,v]);
      for(let k=0;k<60;k++){const [a,b]=iso(r()*78-38,r()*188-150);rect(a,b,3,1,k%2?'#735c74':'#4d3a53');}
      face('#a08a92',[31,-151],[42,-151],[42,39],[31,39]);seam('#ffd98a',1,[34,-151],[34,39]);
      staged(add=>{
        // The hall. Its long front faces the platform, the gable looks down the street.
        add(-40,()=>{
          const u=-34,U=-9,v=-126,V=12,h=21,um=(u+U)/2,top=h+13;
          face('#c07a62',[u,V,0],[u,V,h],[um,V,top],[U,V,h],[U,V,0]);face('#7d4a58',[U,V,0],[U,V,h],[U,v,h],[U,v,0]);
          face('#5e3547',[U,V,0],[U,V,3],[U,v,3],[U,v,0]);
          seam(edge,1,[u,V,h],[u,V,0],[U,V,0],[U,v,0],[U,v,h]);seam(edge,1,[U,V,0],[U,V,h]);
          for(let k=0;k<11;k++){
            const q=v+4+k*12.3;
            pane(U,q,4,6,10,'v',k%4===2?'#8b6a72':'#ffc879');pane(U,q+1.5,14,3,2,'v','#ffe3a4',null);
            for(let n=0;n<10;n+=4)seam('#8a5a5c',1,[U,q,6+n],[U,q+6,6+n]);
          }
          seam('#e7a873',1,[U,V,18],[U,v,18]);
          pane(-26,V,2,8,13,'u','#ffd38a');pane(-24.5,V,16,5,3,'u','#ffe9b4');seam('#8a5a5c',1,[-22,V,2],[-22,V,18]);
          pane(-32,V,5,3,7,'u','#ffc879');pane(-14,V,5,3,7,'u','#ffc879');
          const A=[U+3,V+2,h-2],B=[U+3,v-2,h-2],C=[um,v-2,top+1],D=[um,V+2,top+1];
          face('#33707a',A,B,C,D);
          for(let k=4;k<138;k+=4)seam(k%8?'#3f838a':'#2a5d6b',1,[U+3,V+2-k,h-2],[um,V+2-k,top+1]);
          for(const q of [-104,-84,-22,-4]){
            face(edge,[U-3,q+5,h+4],[U-3,q-5,h+4],[U-4,q,h+15]);pane(U-3,q-2,h+4,4,5,'v','#ffe3a4',null);
          }
          seam(edge,1,A,B,C,D,A);seam('#f0b078',1,[U+3,V+2,h-3],[U+3,v-2,h-3]);
          seam(edge,2,[u-3,V+2,h-3],D);seam('#4a919a',2,[u-2,V+2,h-2],[um,V+2,top],[U+2,V+2,h-2]);
          seam('#ffd98a',1,[um,V+2,top+1],[um,v-2,top+1]);
        });
        add(-27,()=>at(...iso(-3,-56),()=>{
          slab(0,0,18,43,['#8d5e57','#b0715d','#774254']);
          for(const h of [0,3,22])ribbon(0,-41+h,17,'#ebae68',2);
          pane(9,-5,0,10,14,'v','#ffd38a');pane(-5,9,0,10,14,'u','#ffe3a4');
          poly(edge,-22,-43,0,-71,22,-43,0,-32);
          poly('#467e81',-19,-44,0,-69,0,-35);poly('#234257',0,-35,0,-69,20,-44);
          line(0,-85,0,-68,gold,2);poly('#e05e62',2,-84,2,-75,16,-81);
          oval(0,-21,11,11,edge);oval(0,-21,9,9,cream);
          for(let k=0;k<4;k++)rect(round(7*Math.sin(k*Math.PI/2)),-21-round(7*Math.cos(k*Math.PI/2)),1,1,'#b2715a');
          CityPaint.halo(0,-21,24,'#fbb165',.42);
        }));
        // Two glazed shelters keep the rain off the benches.
        for(const v of [-122,-38])add(iso(20,v+44)[1],()=>{
          for(const q of [v+3,v+23,v+43]){const [a,b]=iso(12,q);rect(a-1,b-20,2,20,edge);}
          for(const q of [v+10,v+32]){const [a,b]=iso(14,q);bench(a,b,true);}
          for(const q of [v+3,v+23,v+43]){const [a,b]=iso(28,q);rect(a-1,b-20,3,21,edge);rect(a,b-20,1,20,'#8c7f9c');}
          block(9,v,19,22,46,3,['#3c8089','#c98663','#8a5560']);
          for(let k=5;k<46;k+=6)seam('#57a0a2',1,[10,v+k,22],[30,v+k,22]);
          for(const q of [v+12,v+33]){const [a,b]=iso(20,q,15);rect(a-1,b-2,3,3,'#ffd98a');CityPaint.halo(a,b+6,20,'#ffb866',.5,.7);}
        });
        for(const [u,v,c] of [[34,-96,'#ffa471'],[33,-66,'#82daef'],[35,-60,cream],[33,-20,'#e8798c'],[34,-14,'#9ad48f'],[20,24,'#c9a5f0']]){
          const [a,b]=iso(u,v);add(b,()=>person(a,b,0,c));
        }
        {const [a,b]=iso(30,-46);add(b,()=>{slab(a,b,4,5,['#d79a6c','#a4604f','#6f3f48']);slab(a+6,b-2,3,4,['#7fb0c4','#4f7f9e','#38597a']);});}
        for(const [u,v] of [[33,-142],[33,-54],[33,30],[-28,30]]){
          const [a,b]=iso(u,v);add(b+1,()=>streetLamp(a,b));lamps.push([x+a,y+b-14,cream]);
        }
        for(const [u,v,size,pink] of [[16,-142,9,true],[2,-144,8],[-36,34,8],[-14,33,7,true],[4,34,8]]){
          const [a,b]=iso(u,v);add(b,()=>tree(a,b,size,pink));
        }
        for(const [u,v] of [[-25,35],[-4,35],[13,35]]){const [a,b]=iso(u,v);add(b,()=>bush(a,b,5,u===-4));}
      });
    });
  }
  // Rails run in a strip of grass down the street that starts below the station.
  const railway=-11;
  const track=(l,x)=>l.oy+(railway*l.pitch+l.ox)/2-x/2;
  function rails(l){
    const end=2*track(l,0)+40,r=rng(620);
    for(let x=-20;x<end;x++){
      const y=round(track(l,x)),m=((x-l.pitch/2)%l.pitch+l.pitch)%l.pitch,stop=Math.abs(x-616)<88;
      if(stop||m>25&&m<l.pitch-25){
        rect(x,y-9,1,19,'#15192e');rect(x,y-8,1,17,'#8183a1');rect(x,y-7,1,15,'#28585a');
        if(r()<.6)rect(x,y-6+r()*12,1,1,'#3d7c69');if(r()<.4)rect(x,y-6+r()*12,2,1,'#1f4850');
      }
      for(const d of [-4,4]){rect(x,y+d+1,1,1,'#171a30');rect(x,y+d,1,1,x%3?'#a9a7bd':'#cfcbd9');}
    }
  }
  // One tram shuttles across the old town. It keeps the pace of the green wave and
  // loses exactly one light cycle at the stop, so it never meets a car at a crossing.
  function tramway(l,t){
    const speed=.042,period=2*l.pitch/speed,leg=7*period,brake=40,stop=616;
    const way=Math.floor(t/leg)%2?-1:1,run=t%leg;
    const from=way>0?l.pitch/2-2*l.pitch:l.pitch/2+10*l.pitch,reach=Math.abs(stop-from);
    const slow=(reach-brake)/speed,ease=2*brake/speed,wait=period-ease;
    let d;
    if(run<slow)d=run*speed;
    else if(run<slow+ease){const q=run-slow;d=reach-brake+speed*q-speed*q*q/(2*ease);}
    else if(run<slow+ease+wait)d=reach;
    else if(run<slow+2*ease+wait){const q=run-slow-ease-wait;d=reach+speed*q*q/(2*ease);}
    else d=(run-period)*speed;
    const x=from+way*d;
    return {x,y:track(l,x),way,open:run>slow+ease+200&&run<slow+ease+wait-200};
  }
  function tram(l,t){
    hands(l.ox-283,l.oy-555,9,'#5a3345');
    const {x,y,way,open}=tramway(l,t);
    at(x,y,()=>{
      const b=Math.sin(t/190)>.93&&!open?1:0,n=22;
      face('#090e23a0',[-8,-n-2],[8,-n-2],[8,n+2],[-8,n+2]);
      for(const v of [-15,-8,7,14]){const [a,c]=iso(6,v,2);oval(a,c,3,3,edge);oval(a,c,1,1,'#8492ad');}
      block(-6,-n,3-b,12,2*n,14,['#e8d2b8','#d9564f','#b23f4b']);
      face('#8f3346',[6,n,3-b],[6,-n,3-b],[6,-n,6-b],[6,n,6-b]);
      seam('#ffe0a8',1,[6,n,9-b],[6,-n,9-b]);seam('#ffe0a8',1,[-6,n,9-b],[6,n,9-b]);
      for(let k=0;k<6;k++){
        const v=-n+3+k*7,door=k===1||k===4;
        if(door)pane(6,v,4-b,4,11,'v',open?'#fff3c4':'#7e5563');
        else{pane(6,v,10-b,5,5,'v','#ffd98f');if(k%2===0){const [a,c]=iso(6,v+2,10-b);rect(a,c-3,2,3,'#8a5a63');}}
      }
      pane(-4.5,n,10-b,9,5,'u','#a8dbe8');
      block(-3,-n+5,17-b,6,2*n-10,3,['#f6e7cd','#c69a87','#a8766f']);
      for(const u of [-4,4]){const [a,c]=iso(u,n,6-b);rect(a-1,c-1,3,2,way<0?cream:'#ff4a4f');}
      if(way<0){const [a,c]=iso(0,n+12);CityPaint.halo(a,c-3,17,'#ffe7a9',.6,.6);}
      else{const [a,c]=iso(0,-n-9);CityPaint.halo(a,c-3,14,'#ffe7a9',.5,.6);}
      const [a,c]=iso(8,0,8);CityPaint.halo(a,c,30,'#ffcf83',.3,.6);
    });
  }
  // A pitched house on plot coordinates. With ridge 'u' the eaves face the street,
  // with ridge 'v' the gable does. Windows, doors and awnings follow their wall.
  function house(u,v,w,d,h,rise,{wall,side,roof,dark,ridge='u',shop,door=true,chimney=true,flowers},rand){
    const U=u+w,V=v+d,um=u+w/2,vm=v+d/2,top=h+rise;
    const lit=(p=.55)=>rand()<p?(rand()<.75?'#ffce83':'#fff0b8'):rand()<.5?'#46476a':'#2f3557';
    if(ridge==='u'){
      face(wall,[u,V,0],[u,V,h],[U,V,h],[U,V,0]);
      face(side,[U,V,0],[U,V,h],[U,vm,top],[U,v,h],[U,v,0]);
    }else{
      face(wall,[u,V,0],[u,V,h],[um,V,top],[U,V,h],[U,V,0]);
      face(side,[U,V,0],[U,V,h],[U,v,h],[U,v,0]);
    }
    seam(edge,1,[u,V,h],[u,V,0],[U,V,0],[U,v,0],[U,v,h]);seam(edge,1,[U,V,0],[U,V,h]);
    // Upper floors, then the ground floor.
    const cols=Math.max(2,Math.floor((w-3)/6)),gap=(w-cols*3)/(cols+1);
    for(let z=12;z+7<h+1;z+=9){
      seam('#00000026',1,[u+1,V,z-3],[U-1,V,z-3]);
      for(let k=0;k<cols;k++)pane(u+gap+k*(3+gap),V,z,3,5,'u',lit());
      for(const k of [.24,.62])pane(U,v+d*k,z,3,5,'v',lit(.4));
      if(flowers&&z<20)for(let k=0;k<cols;k++){
        const [a,b]=iso(u+gap+k*(3+gap),V+1,z);
        rect(a-1,b,3,1,flowers);rect(a+1,b+1,3,1,flowers);
      }
    }
    if(ridge==='v'&&rise>9)pane(um-1.5,V,h+1,3,4,'u',lit(.8));
    if(ridge==='u'&&rise>9)pane(U,vm-1.5,h+1,3,4,'v',lit(.6));
    if(shop){
      pane(u+3,V,1,w-13,6,'u','#ffdf9b');
      for(let k=0;k<w-13;k+=4){const [a,b]=iso(u+4+k,V,2);rect(a,b-2,2,2,['#d8787a','#7fb58e','#b98bd0'][(k/4)%3]);}
      pane(U-8,V,0,4,8,'u','#fff0b8');
      for(let k=0;k<w-9;k++){
        const c=Math.floor(k/3)%2?'#fff0d0':shop;
        for(let n=0;n<4;n++){const [a,b]=iso(u+2+k,V+n,11-n);rect(a,b,1,2,c);}
        const [a,b]=iso(u+2+k,V+4,7);rect(a,b,1,1,k%3===1?c:edge);
      }
    }else if(door){
      pane(um-2,V,0,4,8,'u','#8a4b52');
      const [a,b]=iso(um-1,V,8);rect(a,b-1,3,2,'#ffd98d');
      if(cols>2)for(const k of [0,cols-1])pane(u+gap+k*(3+gap),V,2,3,5,'u',lit(.7));
      const [c,e]=iso(um-3,V+2,0);
      for(let k=0;k<7;k++)rect(c+k,e+round(k/2)-1,1,2,'#a59aa6');
    }
    for(const k of [.3,.66])if(h>14)pane(U,v+d*k,2,3,5,'v',lit(.35));
    // Overhanging roof with tile courses and a lit eave.
    if(ridge==='u'){
      const A=[u-1,V+2,h-1],B=[U+1,V+2,h-1],C=[U+1,vm,top+1],D=[u-1,vm,top+1];
      face(roof,A,B,C,D);
      for(let k=3;k<w;k+=4)seam('#ffffff24',1,[u-1+k,V+2,h-1],[u-1+k,vm,top+1]);
      seam(edge,1,A,D,C,B,A);seam('#f0a986',1,[u-1,V+2,h-2],[U+1,V+2,h-2]);
      seam(edge,1,C,[U+1,v-1,h-1]);seam('#f0b48e',1,[u,vm,top+1],[U,vm,top+1]);
    }else{
      const A=[U+2,V+1,h-1],B=[U+2,v-1,h-1],C=[um,v-1,top+1],D=[um,V+1,top+1];
      face(dark,A,B,C,D);
      for(let k=3;k<d;k+=4)seam('#ffffff1c',1,[U+2,V+1-k,h-1],[um,V+1-k,top+1]);
      seam(edge,1,A,B,C,D,A);
      seam(edge,2,[u-2,V+1,h-2],D);seam(roof,2,[u-1,V+1,h-1],[um,V+1,top],[U+1,V+1,h-1]);
      seam('#f0b48e',1,[u-1,V+1,h],[um,V+1,top+1],[U+1,V+1,h]);
    }
    if(chimney){
      const cu=ridge==='u'?u+4:um+1,cv=ridge==='u'?vm-1:v+5;
      block(cu,cv,top-6,4,4,11,['#e0a183','#8d4b52','#5e3247']);
      return iso(cu+2,cv+2,top+7);
    }
  }
  const roofs=[['#b4585a','#7d3a4b'],['#4f6d95','#364a70'],['#9d4f66','#6b3450'],['#46858a','#2d5b69'],['#c07a4e','#85503f']];
  const walls=[['#d3977a','#8a5a5f'],['#a98791','#6a5470'],['#c38a77','#7f5261'],['#b9a07f','#776269'],['#8f93ae','#585c7e']];
  // Late-night terraces in the old town with shops on the ground floor.
  function quarter(x,y,rand,smoke){
    diamond(x,y,83,'#876e7b');diamond(x,y,79,'#53485e');
    const flip=rand()>.5;
    at(x,y,()=>{
      for(let k=0;k<26;k++){
        const [a,b]=iso(rand()*74-37,rand()*30+9);
        rect(a,b,3,1,k%2?'#63566c':'#473d54');
      }
      const count=rand()>.34?3:2;
      let previous=-1;
      for(let i=0;i<count;i++){
        const w=23,u=-37+i*24+(count===2?4:0);
        let tone=Math.floor(rand()*roofs.length);if(tone===previous)tone=(tone+1)%roofs.length;previous=tone;
        const [wall,side]=walls[Math.floor(rand()*walls.length)],[roof,dark]=roofs[tone];
        const h=20+9*Math.floor(rand()*2.6),shop=rand()<.55?roof:null;
        const spot=house(u,-20,w,25,h,rand()<.5?12:13,{wall,side,roof,dark,ridge:rand()<.5?'u':'v',shop,
          flowers:rand()<.5?'#f47e8b':null},rand);
        if(spot&&rand()<.36)smoke.push([x+(flip?-1:1)*spot[0],y+spot[1],rand()*2400,.55]);
      }
      staged(add=>{
        const put=(u,v,paint)=>{const [a,b]=iso(u,v);add(b,()=>paint(a,b));};
        for(const [u,v,size] of [[-34,32,8],[35,12,7]])put(u,v,(a,b)=>tree(a,b,size,rand()<.4));
        put(33,27,(a,b)=>streetLamp(a,b));put(-34,14,(a,b)=>bush(a,b,5,rand()<.5));
        if(count===2){put(28,-12,(a,b)=>tree(a,b,9,true));put(33,-2,(a,b)=>bush(a,b,5));}
        // Counted along both street directions, so that neighbours never share a yard.
        const n=round(x/112)+2*round(y/56);
        yards[(n%5+5)%5](put);
      });
    },flip);
  }
  // The yard in front of the old houses is a café, a fountain, a flower garden,
  // a cart with bouquets or a playground.
  const yards=[
    put=>{
      for(const [u,v,c] of [[-17,20,'#e2605a'],[5,18,'#4fa294'],[-7,33,'#ffb85e']])put(u,v,(a,b)=>{
        oval(a+1,b+1,9,4,'#1119316e');person(a-8,b,0,'#7fc0d8');person(a+9,b+1,0,'#ffd98a');
        oval(a,b-5,6,3,edge);oval(a,b-6,5,2,'#d79a6c');rect(a,b-4,1,4,edge);parasol(a,b-5,c);
      });
      put(14,31,(a,b)=>bench(a,b));
    },
    put=>{
      put(-6,23,(a,b)=>{
        oval(a,b+2,16,8,edge);oval(a,b+1,15,7,'#b7a3ac');oval(a,b,12,5,'#256a90');oval(a,b,9,4,'#3a8fb0');
        for(const [k,n] of [[-7,1],[3,-2],[4,2]])rect(a+k,b+n,3,1,'#bdf1ff99');
        rect(a-2,b-9,5,9,edge);rect(a-1,b-9,3,8,'#cdbabb');oval(a,b-10,5,2,edge);oval(a,b-11,4,1,'#8fdcf2');
        for(const s of [-1,1])path('#c9f4ffb0',1,a,b-14,a+s*4,b-13,a+s*6,b-8);
      });
      put(12,17,(a,b)=>bench(a,b,true));put(-30,23,(a,b)=>bench(a,b,true));put(7,35,(a,b)=>person(a,b,0,'#ff9b84'));put(11,34,(a,b)=>person(a,b,0,cream));
    },
    put=>{
      const blooms=[['#ff9b84','#ffd98a'],['#c9a5f0','#fff0d6'],['#ffd16a','#ff9fc4'],['#ff9fc4','#8fd0f0']];
      for(const [n,[u,v]] of [[-24,13],[-6,13],[-24,26],[-6,26]].entries())put(u+12,v+9,()=>{
        block(u,v,0,14,9,2,['#3f5a4c','#a5623f','#7c4a3c']);
        for(let k=0;k<18;k++){const [a,b]=iso(u+2+k%6*2,v+2+Math.floor(k/6)*2.6,2);rect(a,b-2,1,2,'#5fa777');rect(a,b-3,2,1,blooms[n][k%2]);}
      });
      put(15,20,(a,b)=>bench(a,b,true));put(13,33,(a,b)=>person(a,b,0,'#7fc0d8'));
    },
    put=>{
      // A flower seller, a queue of two and a cat that waits for fish.
      put(-2,24,()=>{
        for(const k of [-13,-4]){const [a,b]=iso(k,25,2);oval(a,b,3,3,edge);oval(a,b,1,1,cream);}
        block(-17,14,3,17,10,6,['#8a5a5c','#e6a379','#a4604f']);
        for(let k=0;k<15;k++){const [a,b]=iso(-16+k%5*3.4,16+Math.floor(k/5)*3,9);oval(a,b-2,1,1,['#ff9b84','#ffd98a','#c9a5f0','#ff9fc4','#fff0d6'][(k*2)%5]);rect(a,b,1,1,'#5fa777');}
        for(const [u,v] of [[-17,24],[0,24],[0,14]]){const [a,b]=iso(u,v,9);rect(a,b-11,1,11,edge);}
        for(let k=0;k<=19;k++)for(let n=0;n<=12;n++){const [a,b]=iso(-18+k,13+n,21-n*.25);rect(a,b,1,2,Math.floor(k/3)%2?'#fff0d6':'#e2605a');}
      });
      put(6,19,(a,b)=>person(a,b,0,'#8fd0a8'));put(12,19,(a,b)=>person(a,b,0,'#7fc0d8'));put(18,18,(a,b)=>person(a,b,0,'#ffd16a'));
      put(6,31,(a,b)=>{rect(a-3,b-3,5,3,'#2a2540');rect(a+1,b-5,3,3,'#2a2540');rect(a-5,b-4,2,1,'#2a2540');rect(a+2,b-4,1,1,'#ffd98a');});
    },
    put=>{
      for(let k=0;k<6;k++){
        const u=-31+k*6;
        for(const v of k%2?[14,20]:[17])face(k%2?'#b98a77':'#a8748f',[u,v],[u+5,v],[u+5,v+5],[u,v+5]);
      }
      put(-10,20,(a,b)=>person(a,b-3,0,'#7fe0d0'));put(-20,31,(a,b)=>person(a,b,0,'#ff9b84'));
      put(-4,32,(a,b)=>{person(a,b,0,'#ffd16a');oval(a+6,b-1,2,2,edge);rect(a+5,b-2,2,2,'#ff6f5e');});
      put(13,16,(a,b)=>bench(a,b,true));
      put(18,32,(a,b)=>{
        // A bicycle.
        for(const k of [-5,5]){oval(a+k,b-3-k/3,3,3,edge);oval(a+k,b-3-k/3,2,2,'#5f5068');}
        path('#4fb8c4',1,a-5,b-2,a-1,b-8,a+4,b-9,a+5,b-5);path('#4fb8c4',1,a-1,b-8,a,b-3,a+4,b-9);rect(a-3,b-10,4,1,edge);rect(a+3,b-12,3,1,edge);
      });
    }
  ];
  function rotunda(x,y,rand){
    const h=round(44+rand()*45),c=rand()>.5?'#5ad9d7':'#ee9cb7';
    slab(x,y,42,9,['#515d88','#4a507e','#2f325c']);ribbon(x,y-7,42,c);
    for(let u=0;u<h;u++){
      const r=round(30+4*Math.sin(u*.08));
      oval(x,y-u-11,r,10,u%7<2?'#293153':'#355681');
      if(u%7===3)for(let m=-9;m<=9;m++){
        const a=m/6;
        rect(x+Math.sin(a)*(r-1),y-u-13+10*Math.cos(a),3,3,rand()>.64?c:'#618bb1');
      }
    }
    for(let j=0;j<4;j++){
      const u=-19+j*12;
      for(let a=0;a<h;a+=7)rect(x+u,y-a-7,2,6,j%2?'#ffffff52':'#162f53a8');
    }
    for(const [r,col] of [[32,edge],[30,c],[28,'#52658e'],[21,'#2c3a5f'],[14,'#365580']])oval(x,y-h-11,r,round(r*.34),col);
    roofVent(x-4,y-h-12,7);
    // The lit lobby opens onto the podium, where three steps lead down to the pavement.
    poly('#8d93b8',x-6,y,x+7,y,x+5,y+12,x-4,y+12);
    box(x-7,y-15,15,16,1,edge);rect(x-5,y-13,11,13,c);rect(x,y-13,1,13,edge);rect(x-5,y-13,11,2,'#f4fbff');
    box(x-9,y-17,19,4,1,edge);rect(x-8,y-16,17,2,c);
    for(let k=0;k<3;k++)rect(x-5-k*2,y+11+k*3,11+4*k,k<2?3:5,['#a6abc9','#7c83aa','#555c86'][k]);
    pavement(x,y+2,rand,[false,true]);
  }
  // An art deco hotel. Every setback is edged with light and a spire crowns the top.
  function deco(x,y,rand,smoke,lamps){
    const [roof,left,right]=[['#8b88a8','#6b5f92','#433d6c'],['#8d8197','#8a5f74','#573c5c'],['#7d93b3','#4f6d95','#334a72']][Math.floor(rand()*3)];
    const lit=()=>rand()<.46?(rand()<.7?'#ffd38a':'#fff0b8'):rand()<.5?'#3a3f68':'#2a3057';
    const tall=round(rand()*10),steps=[[42,0,22],[32,22,26],[22,48,20+tall],[12,68+tall,9]];
    at(x,y,()=>{
      for(const [w,z,h] of steps){
        const r=w/2,n=Math.floor((w-2)/6),gap=(w-2)/n;
        block(-r,-r,z,w,w,h,[roof,left,right]);
        for(let k=0;k<n;k++){
          const q=-r+1+gap*k+(gap-3)/2;
          for(let m=z+(z?3:10);m<z+h-5;m+=7){pane(q,r,m,3,4,'u',lit(),null);pane(r,q,m,3,4,'v',lit(),null);}
          if(k){seam('#ffffff30',1,[-r+1+gap*k,r,z+1],[-r+1+gap*k,r,z+h]);seam('#ffffff1c',1,[r,-r+1+gap*k,z+1],[r,-r+1+gap*k,z+h]);}
        }
        seam('#ffc98a',1,[-r,r,z+h],[r,r,z+h],[r,-r,z+h]);
      }
      const top=77+tall;
      rect(-1,-top-15,3,16,edge);rect(0,-top-15,1,15,'#ffd98a');rect(-2,-top-5,5,2,edge);
      // Revolving door under a marquee with running bulbs.
      pane(-8,21,0,14,8,'u','#ffe6a8');pane(21,-8,0,14,8,'v','#ffd38a');
      block(-10,21,8,18,5,3,['#8f3e55','#d8646a','#8f3e55']);block(21,-10,8,5,18,3,['#8f3e55','#b34a5c','#6f2f4c']);
      for(let k=0;k<6;k++){let [a,b]=iso(-9+k*3.2,26,9);rect(a,b,1,1,'#fff0b8');[a,b]=iso(26,-9+k*3.2,9);rect(a,b,1,1,'#fff0b8');}
      CityPaint.halo(...iso(24,24),26,'#ffbe7a',.35,.6);
    });
    lamps.push([x,y-93-tall,cream]);
    pavement(x,y+2,rand,[false,true]);
  }
  // Two towers of one company. A glazed bridge crosses between them on the same axis.
  function skyway(x,y,rand){
    diamond(x,y,80,'#4b557c');diamond(x,y,77,'#333c60');
    const flip=rand()>.5;
    at(x,y,()=>{
      const heights=[74+round(rand()*22),52+round(rand()*20)];
      const crown=(u,v,h)=>{for(let r=0;r<2;r++)ribbon(u,v-h+r*4,24,r===0?'#76c8db':'#464577',2);};
      staged(add=>{
        for(const [u,v] of [[-2,-30],[14,-30],[30,-28]]){const [a,b]=iso(u,v);add(b,()=>tree(a,b,7,u===14));}
        add(-12,()=>{tower(...iso(-23,-3),24,heights[0],rand,true);crown(...iso(-23,-3),heights[0]);});
        add(-1,()=>{
          block(-12,-9,33,25,12,12,['#6f86ab','#4e86a4','#35597e']);
          for(let k=0;k<6;k++)pane(-10+k*4,3,36,3,6,'u',k%3===1?'#ffe2a0':'#a7e4ec',null);
          seam('#ffac92',1,[-12,4,33],[12,4,33]);seam('#a9d4e4',1,[-12,3,45],[12,3,45]);
        });
        add(12,()=>{tower(...iso(24,-3),24,heights[1],rand,true);crown(...iso(24,-3),heights[1]);});
        for(const [u,v] of [[-22,28],[-6,30],[10,28],[26,29]]){const [a,b]=iso(u,v);add(b,()=>u%4?bush(a,b,6,u<0):tree(a,b,7,u===10));}
        const [c,d]=iso(-2,19);add(d,()=>streetLamp(c,d,false));add(d+2,()=>{person(c+9,d+2,0,'#ff9b84');person(c+13,d+4,0,cream);});
      });
    },flip);
  }
  function crystal(x,y,rand){
    for(const [r,c] of [[83,'#40527a'],[74,'#546583'],[65,'#38496d'],[55,'#5c6283']])diamond(x,y,r,c);
    for(const s of [-1,1]){
      for(let i=0;i<5;i++)tree(x+s*(22+10*i),y-20+i*5,6+round(rand()*3));
      streetLamp(x+28*s,y+17,false);
    }
    oval(x,y+5,31,13,edge);oval(x,y+3,29,12,'#7695a9');oval(x,y+2,26,10,'#286a91');
    for(const s of [-1,1]){
      poly('#236387',x,y+5,x+14*s,y-17,x,y-43);
      poly(s===1?'#7feef6':'#4bade6',x,y-11,x+12*s,y-17,x,y-41);
      line(x,y-11,x+s*13,y-17,'#aaf8ff');
      CityPaint.light(x+18*s,y+5,'#78ceff',18);
    }
    CityPaint.halo(x,y-20,36,'#63cffa',.43);
  }
  // What stands on an ordinary plot. Low lots keep the view open in front of the
  // offices, the observatory and the radio mast.
  const chosen={'6,-6':'garden','7,-7':'rotunda','5,-5':'gazebo','2,-2':'oak','4,-2':'tennis','4,-4':'crystal',
    '1,-5':'midrise','3,-3':'midrise','-7,-11':'oak','-4,-12':'gazebo','4,-6':'deco'};
  function kind(i,j){
    const fixed=chosen[i+','+j];
    if(fixed)return fixed;
    const k=((i*17+j*29+i*j*3)%13+13)%13;
    if(i>=1&&j<=-1){
      if(k===3)return 'garden';
      if(k===8)return 'deco';
      if(k===1||k===4)return 'rotunda';
      if(k===0||k===6)return 'skyway';
      return k===10?'flats':'skyline';
    }
    if(i<1&&j< -2)return {5:'flats',8:'flats',2:'market',11:'basketball',1:'fountain',10:'row'}[k]||'quarter';
    if(j>=3||i< -4)return k===1||k===6||k===10?'quarter':k===0?'garden':'homes';
    return k%3===0?'quarter':'flats';
  }
  const lots={
    crystal,rotunda,deco,skyway,flats,quarter,homes,
    skyline:(x,y,rand,smoke,lamps)=>skyline(x,y,rand,lamps,63),
    midrise:(x,y,rand,smoke,lamps)=>skyline(x,y,rand,lamps,20)
  };
  return {walks,lane,kind,lots,quarter,homes,grove,station,rails,tramway,tram,busker,behindTram:(i,j)=>i+j<railway};
})();
