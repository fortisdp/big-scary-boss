'use strict';

const Townscape=(()=>{
  const {diamond,slab,tree,tower,person,streetLamp,ribbon,cream,edge,roofVent}=CityPaint;
  // Two joined blocks make each public space. Reserve their shared streets
  // for pedestrians, leaving the other lanes on the original traffic clock.
  const gardens={wide:[-4,0],square:[-4,0],narrow:[-1,-5]};
  function lane(l,s,b){
    const [i,j]=gardens[l.plan];
    const d=round((2*(b-l.oy)+s*l.ox)/l.pitch);
    return s===1?d===1:d===i+j+1;
  }
  function walks(l,lights,rand){
    const [a,b]=gardens[l.plan],start=Districts.sites[l.plan].plaza;
    for(const park of [true,false]){
      const i=park?a:(l.plan==='narrow'?start[0]:start[0]-1);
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
  function grove(plan,i,j){
    const [u,v]=gardens[plan];
    return plan==='square'?i===u&&j===v:i===u+1&&j===v+1;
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
  function neighbourhood(i,j,x,y,rand,lamps,cottage){
    if(j<=-4||i>=3&&j<0)skyline(x,y,rand,lamps);
    else if(j>=2||i< -3&&j>=-2)homes(x,y,rand,cottage);
    else flats(x,y,rand);
  }
  return {walks,lane,neighbourhood,grove};
})();
