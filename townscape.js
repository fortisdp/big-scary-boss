'use strict';

const Townscape=(()=>{
  const {diamond,slab,tree,tower,person,streetLamp,ribbon,cream,edge,roofVent}=CityPaint;
  // Two joined blocks make each public space. Reserve their shared streets
  // for pedestrians, leaving the other lanes on the original traffic clock.
  const gardens=Districts.sites.garden;
  function lane(l,s,b){
    const [i,j]=gardens;
    const d=round((2*(b-l.oy)+s*l.ox)/l.pitch);
    // Through streets stop at the continuous park, lake and public squares.
    const diagonal=([u,v])=>v-s*u;
    return Math.abs(d-diagonal(l.tea))===1||d===diagonal(l.lake)||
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
  function walks(l,lights,rand){
    const [a,b]=gardens,start=Districts.sites.plaza;
    for(const park of [true,false]){
      const i=park?a:start[0]-1;
      const j=park?b:start[1]+(start[0]-i);
      const x=l.ox+i*l.pitch,y=l.oy+j*l.pitch/2,s=park?1:-1;
      at(x,y,()=>{
        const p=(u,v)=>[u-v,s*(u+v)*.5];
        const floor=(u,v,w,h,color)=>poly(color,...p(u,v),...p(u+w,v),...p(u+w,v+h),...p(u,v+h));
        for(const [m,c] of [[0,edge],[2,'#ada0ab'],[5,park?'#376c6d':'#d99c86'],[7,park?'#164b52':'#78586c']])
          floor(-46+m,-46+m,204-2*m,92-2*m,c);
        if(park){
          // One long, irregular shoreline winds between the two plots.
          for(const [r,color] of [[5,'#21414c'],[3,'#598589'],[1,'#22537a'],[0,'#267891']]){
            for(const [px,py,w] of [[30,16,18],[48,20,19],[58,28,21],[70,37,22],[90,42,15]])
              oval(px,py,w+r,round((w+r)*.55),color);
          }
          for(let n=0;n<36;n++)rect(24+2*n,round(11+n*.95+rand()*9),2+rand()*5,1,'#89dfd68c');
          for(let k=0;k<18;k++){
            const u=k*9-24,v=rand()*10+26;
            tree(...p(u,-v),6+round(rand()*6),k%5===1);
          }
          for(let k=0;k<9;k++)tree(...p(18+k*11,33),6+round(rand()*4),k%4===0);
          for(let n=-5;n<=5;n++)line(97+n,12,59+n,52,'#b27668');
          path('#ffcf86',2,91,12,76,21,54,52);
          path('#7f4448',2,102,12,88,21,65,52);
          for(let n=0;n<5;n++){const v=10*n;rect(64+v,48-v,2,7,edge);rect(64+v,47-v,2,2,cream);}
          for(const [u,v] of [[34,39],[89,15],[96,58],[138,51]]){
            streetLamp(u,v);lights.push([x+u,y+v-13,cream]);
          }
          person(83,29,0,'#ffae76');
          for(let k=0;k<7;k++)tree(118+8*k,61-k*3,7+k%4,k%3===1);
        }else{
          // Mosaic and café terraces, in front of the clock.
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
        }
      });
    }
  }
  function grove(i,j){
    const [u,v]=gardens;
    const [a,b]=Districts.sites.plaza;
    return i===u+1&&j===v+1||i===a-1&&j===b+1||i===-3&&j===-9||i===-2&&j===-10;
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
      box(x+u-6,y+v+3,12,12,2,edge);rect(x+u-4,y+v+5,8,9,'#e9ac78');rect(x+u,y+v+5,1,9,shade);
    }
    for(const [u,v] of [[-45,10],[-28,18],[5,27],[53,7]])tree(x+u,y+v,7,rand()<.28);
    streetLamp(x-9,y+20);person(x+5,y+29,0,cream);
  }
  function skyline(x,y,rand,lamps){
    for(const [u,v,w] of [[-26,-7,24],[24,-4,20],[1,18,19]]){
      const h=round(40+rand()*63),c=rand()>.5?'#83e5ff':'#ff94bc';
      tower(x+u,y+v,w,h,rand,true);
      if(h>70){
        slab(x+u,y+v-h-3,w-6,9,['#555d83','#464769','#2b3456']);
        ribbon(x+u,y+v-h-11,w-6,c,1);
        rect(x+u,y+v-h-31,2,19,edge);
        lamps.push([x+u,y+v-h-31,c]);
      }
    }
  }
  function homes(x,y,rand,cottage){
    diamond(x,y,84,'#233d53');diamond(x,y,74,'#295158');
    for(let i=-3;i<=3;i++)line(x-55,y-27+i,x+55,y+27+i,'#89717b');
    for(const [a,b] of [[-7,-20],[-43,0],[38,1],[0,19]]){
      const r=16+round(rand()*4);
      cottage(x+a,y+b,r,rand);tree(x+a+20,y+b+5,6,rand()<.28);
      if(rand()<.6){
        rect(x+a+7,y+b-29,3,12,'#533047');rect(x+a+6,y+b-30,5,3,'#e0806f');
      }
      path('#c39584',1,x+a-21,y+b+2,x+a-6,y+b+10);
      for(let j=0;j<5;j++)rect(x+a-21+j*3,y+b+j*1.5,1,5,'#e8bc94');
    }
    streetLamp(x-30,y+17,true);
  }
  function station(l,lamps){
    const x=l.ox-3*l.pitch,y=l.oy-4.5*l.pitch;
    at(x,y,()=>{
      const lot=(v,c)=>poly(c,-v,0,0,v/2,112+v,-56,112,-56-v/2);
      lot(93,edge);lot(91,'#9e8283');lot(86,'#58435c');
      // End-of-line tram stop. The brass canopy faces the museum.
      for(let i=0;i<38;i++){
        const a=-17+i*5,b=-a/2;
        line(a,b-5,a+11,b,'#392e42',2);
      }
      for(const d of [-7,1]){
        line(-15,8+d,176,-88+d,edge,3);line(-15,8+d,176,-88+d,'#af95a0');
      }
      for(const s of [1,0]){
        const a=s*71-16,b=-s*35-14;
        slab(a,b,28,21,['#998b99','#9e6655','#60384a']);
        slab(a,b-21,30,4,['#428488','#2a475a','#1a3048']);
        ribbon(a,b-22,30,gold);
        for(let j=0;j<4;j++){
          box(a+2+6*j,b-4-3*j,5,14,2,edge);rect(a+3+6*j,b-2-3*j,3,9,'#ffb35e');
        }
      }
      at(9,-37,()=>{
        slab(0,0,18,43,['#8d5e57','#b0715d','#774254']);
        for(const h of [0,3,22])ribbon(0,-41+h,17,'#ebae68',2);
        poly(edge,-22,-43,0,-71,22,-43,0,-32);
        poly('#467e81',-19,-44,0,-69,0,-35);poly('#234257',0,-35,0,-69,20,-44);
        line(0,-85,0,-68,gold,2);poly('#e05e62',2,-84,2,-75,16,-81);
        oval(0,-21,11,11,edge);oval(0,-21,9,9,cream);
        path(edge,2,-4,-26,0,-21,4,-24);
        CityPaint.halo(0,-21,24,'#fbb165',.42);
      });
      for(let i=0;i<16;i++){
        const a=i*10-12;
        line(a,-a/2+12,a+18,-a/2+21,'#96757a',6);
        if(i%4===0){
          streetLamp(a+15,-a/2+20);lamps.push([a+15+x,y-a/2+7,cream]);
        }
      }
      person(33,-2,1,'#ffa471');person(56,-13,1,'#82daef');
    });
  }
  function tram(l,t){
    const d=round(55+55*Math.cos(t/4300));
    at(l.ox-3*l.pitch+d,l.oy-4.5*l.pitch-d/2,()=>{
      poly(edge,-20,-12,22,-33,36,-27,36,-10,-6,11,-20,5);
      poly('#cf5457',-6,-5,34,-25,34,-11,-6,9);
      poly('#993951',-18,-10,-7,-5,-7,8,-18,3);
      for(let j=0;j<5;j++){
        const a=-4+j*8;rect(a,-4-j*4,6,6,edge);rect(a+1,-3-j*4,4,4,'#ffd380');
      }
      line(-6,3,33,-16,'#ffe299',2);
      rect(-17,-7,7,5,'#79afc1');CityPaint.light(-14,1,cream,13);
      poly('#fb9c69',-18,-12,22,-31,34,-26,-6,-6);
      path(edge,2,1,-17,6,-26,14,-23,10,-16);line(0,-24,13,-30,ink);
    });
  }
  // Late-night terraces in the old town. Brick, narrow shopfronts and
  // illuminated dormers follow the same two-to-one projection as the road.
  function quarter(x,y,rand){
    const tile=['#ad5e52','#51668a','#944b5b','#45777c'][Math.floor(rand()*4)];
    const faces=['#c18469','#977174','#a3705c','#ab8a6c'];
    diamond(x,y,83,'#876e7b');diamond(x,y,79,'#53485e');
    const along=rand()>.5;
    at(x,y,()=>{
      const count=rand()>.38?3:2;
      for(let i=0;i<count;i++){
        const r=18+Math.floor(rand()*4);
        const u=round((i-(count-1)*.5)*27),v=u/2;
        const h=22+Math.floor(rand()*3)*8,c=faces[Math.floor(rand()*faces.length)];
        at(u,v,()=>{
          slab(0,0,r,h,[c,c,'#69405a']);
          for(let col=0;col<3;col++){
            const x=round(-r+3+col*6),y=round(-h+4+col*3);
            for(let z=0;z<h-12;z+=8){
              rect(x-1,y+z-1,6,7,edge);
              rect(x,y+z,4,5,rand()>.47?'#ffce83':'#52506b');
              rect(x+2,y+z,1,5,'#613b55');rect(x-1,y+z+5,6,1,'#d89a7b');
            }
          }
          // Pitched tile roof with the ridge parallel to the storefront.
          const roof=-h-17;
          poly(edge,-r-3,-h,-12,roof-6,10,roof+4,r+3,-h,1,-h+r/2+3);
          poly(tile,-r-1,-h,-11,roof-4,10,roof+6,0,-h+r/2+1);
          poly('#563753',1,-h+r/2,10,roof+6,r+1,-h);
          for(let m=0;m<4;m++)line(-17+m*5,-h+m*2.5,-9+m*5,roof-3+m*2.5,'#fff7b640');
          line(-11,roof-4,10,roof+6,'#f4ab73');
          rect(-7,roof-10,5,12,'#753f50');rect(-8,roof-11,7,3,'#dea26d');
          rect(7,-h+1,6,7,edge);rect(8,-h+2,4,5,gold);
          line(-r,-8,0,-8+r/2,edge,5);
          for(let k=0;k<5;k++)line(-r+k*4,-8+k*2,-r+2+k*4,-7+k*2,k%2?cream:tile,3);
          rect(-10,-3,7,8,edge);rect(-9,-2,5,6,'#ffd288');
        });
      }
      tree(-51,6,9,rand()>.5);tree(47,-6,9);streetLamp(-17,19);
      if(count===2){
        tree(28,18,7,true);oval(3,17,6,3,'#ffb46e');person(12,22,0,cream);
      }
    },along);
  }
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
    for(const s of [-1,1])tree(x+s*36,y+7,8);
    box(x-7,y+4,14,15,1,edge);rect(x-5,y+6,10,11,c);rect(x,y+6,1,11,edge);
  }
  function skyway(x,y,rand){
    for(const s of [-1,1]){
      const h=(s===1?50:72)+round(rand()*23),u=x+29*s;
      tower(u,y,24,h,rand,true);
      for(let r=0;r<3;r++){
        ribbon(u,y-h+r*4,24,r===0?'#76c8db':'#464577',2);
      }
    }
    box(x-26,y-39,53,14,2,edge);rect(x-24,y-37,49,10,'#5087a8');
    for(let i=-22;i<24;i+=5)rect(x+i,y-35,3,7,i%2?'#a3e0ea':'#5eacd1');
    rect(x-25,y-27,51,1,'#ffac92');
    for(let i=-2;i<=2;i++)tree(x+9*i,y+17-Math.abs(i)*3,5);
  }
  function plaza(x,y,rand){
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
  function neighbourhood(i,j,x,y,rand,lamps,cottage){
    const k=((i*17+j*29+i*j*3)%13+13)%13;
    if(i>=1&&j<=-1){
      if(i===4&&j===-4)plaza(x,y,rand);
      else if(k===3)Districts.draw(j%2?'garden':'court',x,y,lamps);
      else if(k===1||k===4||k===8)rotunda(x,y,rand);
      else if(k===0||k===6)skyway(x,y,rand);
      else if(k===10)flats(x,y,rand);
      else skyline(x,y,rand,lamps);
    }else if(i<1&&j< -2){
      if(k===5||k===8)flats(x,y,rand);
      else if(k===2||k===11)Districts.draw(k===2?'market':'court',x,y,lamps);
      else if(k===1)Districts.draw('orchard',x,y,lamps);
      else if(k===10)Districts.draw('row',x,y,lamps);
      else quarter(x,y,rand);
    }else if(j>=3||i< -4){
      if(k===1||k===6||k===10)quarter(x,y,rand);
      else if(k===0)Districts.draw('garden',x,y,lamps);
      else homes(x,y,rand,cottage);
    }else if(k%3===0)quarter(x,y,rand);
    else flats(x,y,rand);
  }
  return {walks,lane,neighbourhood,grove,station,tram,busker};
})();
