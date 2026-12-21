'use strict';

// The tea garden and lakeshore are continuous pedestrian spaces. Their paths
// cross the former block boundaries, so the street grid stops at the gates.
const Gardens=(()=>{
  const {diamond,tree,halo,light,edge,cream,person,streetLamp}=CityPaint;
  function contains(i,j,{tea,lake}){
    const distance=([x,y])=>Math.abs(i-x)+Math.abs(j-y);
    return distance(tea)<=2||distance(lake)===1;
  }
  function site(l,[i,j],draw){
    at(l.ox+i*l.pitch,l.oy+j*l.pitch/2,draw);
  }
  function footpath(points,w){
    for(const [radius,c] of [[w+2,'#172e45'],[w+1,'#a78877'],[w,'#796573']]){
      for(let k=1;k<points.length;k++){
        const [x,y]=points[k-1],[a,b]=points[k];
        const count=Math.ceil(Math.hypot(a-x,b-y));
        for(let i=0;i<=count;i++)oval(x+(a-x)*i/count,y+(b-y)*i/count,radius,round(radius/2),c);
      }
    }
  }
  function pond(lobes,r){
    for(const [n,c] of [[8,'#326464'],[6,'#152e40'],[4,'#70a68a'],[3,'#1b6981'],[0,'#214864'],[-5,'#246184']]){
      for(const [x,y,w,h] of lobes)oval(x,y,w+n,h+round(n/2),c);
    }
    for(const [x,y,w,h] of lobes){
      for(let i=0;i<50;i++){
        const a=r()*2*Math.PI,d=r()*.87;
        rect(x+Math.cos(a)*w*d,y+Math.sin(a)*h*d,r()*6+1,1,i%4?'#5896ac99':'#93d0c38c');
      }
      for(let i=0;i<6;i++){
        const a=i*.3+.5,u=x+w*Math.cos(a)*.8,v=y+h*Math.sin(a)*.75;
        oval(u,v,4,2,'#16435a');oval(u,v-1,3,1,'#56a883');
        if(i%4===1){rect(u-1,v-3,3,2,'#ff99ab');rect(u,v-4,1,2,cream);}
      }
    }
  }
  function bridge(x,y){
    at(x,y,()=>{
      for(let i=-41;i<=41;i++){
        const h=round(-i/2-13+i*i/130);
        rect(i,h-5,1,19,'#41293d');
        rect(i,h-7,1,13,i%4?'#d7875b':'#833c45');
        for(const d of [-7,6]){
          if(i%7===0)rect(i,h+d-8,2,10,'#842b3e');
          rect(i,h+d-9,1,3,'#992540');rect(i,h+d-10,1,1,'#ff9863');
          rect(i,h+d,1,2,'#a53638');
        }
      }
      for(const s of [-1,1]){
        rect(s*39-1,-20*s-19,3,29,edge);
        light(39*s,-20*s-19,cream,14);
      }
    });
  }
  function gate(x,y){
    at(x,y,()=>{
      for(const s of [-1,1]){
        const a=s*15,b=-s*7;
        rect(a-5,b-5,11,7,edge);rect(a-3,b-39,7,37,edge);
        rect(a-2,b-38,5,31,'#b34141');rect(a-1,b-37,1,30,'#fc8f54');
        box(a-3,b-26,7,10,2,'#fa614d');rect(a-2,b-24,4,6,'#ffd176');halo(a,b-21,19,'#ff8e49',.6);
      }
      line(-19,-25,19,-44,edge,5);line(-18,-24,19,-43,'#ed6843',2);
      path(edge,5,-25,-37,-17,-35,17,-52,23,-61);
      path('#ea6b48',2,-23,-33,-17,-32,17,-49,24,-57);
      path('#ffcf82',1,-22,-36,-16,-35,17,-52,25,-61);
      box(-4,-43,10,13,1,edge);rect(-2,-41,6,9,'#d1813d');rect(0,-39,2,5,cream);
    });
  }
  function lamp(x,y){
    oval(x,y,5,2,edge);rect(x-2,y-14,4,14,'#53384c');rect(x-4,y-15,9,9,edge);
    rect(x-3,y-14,7,6,'#fd9f51');rect(x-1,y-14,3,6,cream);
    poly('#33405a',x-6,y-15,x,y-20,x+6,y-15);light(x,y-11,'#ffb34f',16);
  }
  function park(){
    const r=rng(236);
    for(const [w,c] of [[320,edge],[317,'#948b98'],[312,'#526c73'],[305,'#285554'],[278,'#24545a']])diamond(0,0,w,c);
    for(let n=0;n<470;n++){
      const x=r()*279-140,y=r()*279-140;
      rect(x+y,(x-y)/2,2+r()*4,1+r(),n%3?'#387365':'#163f4f');
    }
    for(const side of [-1,1])for(let i=0;i<24;i++){
      const u=side*(25+11*i),v=round(Math.abs(u)*.5)-142;
      tree(u,v,9+round(r()*8),i%6===0||i%5===1);
    }
    footpath([[0,-146],[-12,-107],[-42,-83],[-49,-42],[0,1],[61,25],[106,54],[160,80]],11);
    footpath([[-157,78],[-85,43],[-46,29],[0,0],[73,-44],[121,-46],[152,-80]],10);
    footpath([[-199,38],[-226,5],[-216,-25],[-165,-47],[-105,-54],[-42,-83]],7);
    footpath([[-83,44],[-59,85],[-6,99],[64,86],[107,54],[168,26],[210,1],[207,-27],[136,-42]],7);
    pond([[-173,-19,42,21],[-136,1,58,23],[-113,16,40,17]],r);
    bridge(-134,0);
    for(const [x,y] of [[-224,9],[-103,-33],[-66,-5],[-28,-77],[103,42],[121,-17],[167,17],[190,-23],[-25,82],[-47,100]]){
      for(let i=0;i<3;i++)tree(x-17+i*17,y+r()*9,8+round(r()*9),i%2===1);
    }
    // A stone lantern garden and an open-air music pavilion.
    at(132,-9,()=>{
      for(const [d,c] of [[48,'#153749'],[44,'#bb9972'],[39,'#63455a']])oval(0,0,d,round(d/2),c);
      for(let i=0;i<14;i++)rect(35*Math.cos(i*.45),17*Math.sin(i*.45),2,1,gold);
      for(let j=-2;j<=2;j++)rect(j*10,-24,3,28,'#743647');
      poly(edge,-36,-19,-16,-27,0,-45,16,-27,36,-19,0,-9);
      poly('#286679',-31,-19,0,-42,30,-19,0,-12);
      for(let j=-3;j<=3;j++)line(0,-40,j*10,-14-Math.abs(j)*2,'#478e89');
      path('#f3955a',2,-32,-20,0,-11,32,-20);
      light(0,-43,gold,11);
      for(let i=-2;i<=2;i++)light(i*10,-8-Math.abs(i)*3,'#ff873e',11);
    });
    for(const s of [-1,1])for(let i=0;i<20;i++){
      const x=s*(12+i*14),y=round(147-Math.abs(x)*.5);
      if(Math.abs(Math.abs(x)-150)>25&&i!==10)tree(x,y,7+round(r()*6),i%5===1);
    }
    for(const [u,v] of [[-195,35],[-88,57],[22,96],[48,-40],[87,22],[-94,-56],[-37,-89],[211,5],[172,47],[-30,34]])lamp(u,v);
    // Small gravel beds and stepping stones break up the two open lawns.
    for(const [u,v] of [[27,-94],[9,65]]){
      oval(u,v,28,11,'#193f4f');oval(u,v-1,26,10,'#658078');
      oval(u,v-2,22,8,'#b0967d');oval(u,v-2,18,6,'#887675');
      oval(u,v-2,15,5,'#c8a880');oval(u,v-3,10,3,'#867475');
      for(const a of [-8,0,7]){
        const h=round(8-Math.abs(a)*.5);
        oval(u+a,v-h,h-1,h,'#35415a');oval(u+a-1,v-h-3,h-2,h-3,'#68888d');
      }
      tree(u+17,v-5,8,true);tree(u-19,v+1,6);
    }
    for(let j=0;j<8;j++){
      const a=round(-6+j*7),b=round(-69+j*3.5);
      oval(a,b,3,2,'#142e41');oval(a,b-1,3,1,'#a98d7e');
    }
    gate(127,62);
    person(75,35,0,'#ffbc7f');person(71,38,0,'#80bbec');person(-185,-35,0,'#ff8b81');
  }
  function lake(){
    const r=rng(385);
    diamond(0,0,207,'#647e7d');diamond(0,0,200,'#1f5453');
    for(let k=-12;k<=12;k++)tree(k*14,-74+Math.abs(k)*6,9+round(6*r()),k%6===1);
    pond([[-99,-4,53,22],[-48,-16,64,31],[3,-5,73,51],[56,8,65,34],[117,4,38,18]],r);
    for(let k=-8;k<=8;k++)tree(k*16,84-Math.abs(k)*7,6+round(7*r()),k%7===1);
    oval(-42,-4,24,12,'#314c41');tree(-50,-5,10);tree(-38,-3,9,true);
    for(let i=0;i<57;i++)rect(99-i,26+i*.52,2,10,i%4?'#c89574':'#925268');
    streetLamp(43,60);streetLamp(97,34);
    at(44,-18,()=>{
      poly(edge,-15,0,17,0,9,8,-8,8);rect(0,-31,1,32,edge);
      poly('#ff9575',-12,-2,-1,-26,-1,-4);poly(cream,2,-2,2,-32,15,-6);
      rect(-10,1,22,2,'#ee9167');
    });
  }
  function draw(l){
    site(l,l.tea,park);
    site(l,l.lake,lake);
  }
  function animate(l,t){
    site(l,l.tea,()=>{
      for(let j=0;j<12;j++){
        const angle=j*1.73+t/2300,x=round(-144+77*Math.sin(angle)),y=round(-14+Math.cos(angle*.54)*27);
        if(Math.sin(angle*4)>.3)light(x,y,'#fdda83',7);
      }
      for(let k=0;k<13;k++){
        const u=((t+397*k)%5220)/5220;
        const x=round(k*41%366-205+u*57+Math.cos(u*9)*6);
        rect(x,round(u*64-61+k%3*57),3,2,k%2?'#ffa8a4':'#e47297');
      }
    });
    site(l,l.lake,()=>{
      for(let i=0;i<23;i++){
        const v=round(3+Math.sin(i*24+t/357)*2);
        rect(i*11-116+v,i*29%23-12,v,1,'#86e3eeab');
      }
    });
  }
  return {contains,draw,animate};
})();
