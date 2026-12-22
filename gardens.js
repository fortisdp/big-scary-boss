'use strict';

// The tea garden, the lakeshore and the west park are continuous pedestrian spaces.
// Their paths cross the former block boundaries, so the street grid stops at the gates.
const Gardens=(()=>{
  const {diamond,tree,bush,pine,willow,bench,footbridge,halo,light,edge,cream,person,streetLamp,
    iso,face,seam,block,staged}=CityPaint;
  // Upper left plot of the west park. The second plot lies one step down the street.
  const west=[-6,-2];
  function contains(i,j,{tea,lake}){
    const distance=([x,y])=>Math.abs(i-x)+Math.abs(j-y);
    return distance(tea)<=2||distance(lake)===1||i-west[0]===j-west[1]&&(i===west[0]||i===west[0]+1);
  }
  function site(l,[i,j],draw){
    at(l.ox+i*l.pitch,l.oy+j*l.pitch/2,draw);
  }
  // Paths stop at the kerb. half(y) is the width of the lawn on that row.
  function footpath(points,w,half){
    for(const [radius,c] of [[w+2,'#172e45'],[w+1,'#a78877'],[w,'#796573']])
      for(let k=1;k<points.length;k++){
        const [x,y]=points[k-1],[a,b]=points[k];
        const count=Math.ceil(Math.hypot(a-x,b-y));
        for(let i=0;i<=count;i++){
          const u=x+(a-x)*i/count,v=round(y+(b-y)*i/count),ry=round(radius/2);
          for(let d=-ry;d<=ry;d++){
            const r=radius*Math.sqrt(1-(d/(ry+.3))**2),[from,to]=half(v+d);
            const left=Math.max(from,round(u-r)),right=Math.min(to,round(u+r));
            if(right>=left)rect(left,v+d,right-left+1,1,c);
          }
        }
      }
  }
  const lawn=r=>y=>[2*Math.abs(y)-r,r-2*Math.abs(y)];
  function pond(lobes,r){
    for(const [n,c] of [[8,'#326464'],[6,'#152e40'],[4,'#70a68a'],[3,'#1b6981'],[0,'#214864'],[-5,'#246184']]){
      for(const [x,y,w,h] of lobes)oval(x,y,w+n,h+round(n/2),c);
    }
    for(const [x,y,w,h] of lobes){
      for(let i=0;i<w;i++){
        const a=r()*2*Math.PI,d=r()*.87;
        rect(x+Math.cos(a)*w*d,y+Math.sin(a)*h*d,r()*6+1,1,i%4?'#5896ac99':'#93d0c38c');
      }
    }
  }
  function lilies(points){
    for(const [i,[u,v]] of points.entries()){
      oval(u,v,4,2,'#16435a');oval(u,v-1,3,1,'#56a883');rect(u+1,v-1,2,1,'#214864');
      if(i%3===1){rect(u-2,v-3,3,2,'#ff99ab');rect(u-1,v-4,1,2,cream);}
    }
  }
  function grass(r,count,half,span){
    for(let n=0;n<count;n++){
      const y=round((r()*2-1)*span),[a,b]=half(y);
      if(b-a<12)continue;
      const x=round(a+4+r()*(b-a-12));
      rect(x,y,2+r()*4,1+r(),n%3?'#387365':'#163f4f');
    }
  }
  function flowers(r,x,y,w,h,count=16){
    for(let k=0;k<count;k++){
      const a=r()*2*Math.PI,d=Math.sqrt(r()),u=round(x+Math.cos(a)*w*d),v=round(y+Math.sin(a)*h*d);
      rect(u,v,1,2,'#3f8a6c');rect(u-1,v-1,2,1,['#ff9db0','#ffd98a','#f7eeda','#c4a3f5'][k%4]);
    }
  }
  // A red gate over the path. Its beam lies across the way, along the other street axis.
  function gate(x,y){
    at(x,y,()=>{
      const bar=(from,to,z,h,colours,curl=0)=>{
        for(let v=from;v<=to;v++){
          const lift=round(curl*Math.abs(v/to)**3),b=round(v/2-z)-lift;
          rect(-v,b-1,1,h+2,edge);
          let q=b;for(const [n,c] of colours){rect(-v,q,1,n,c);q+=n;}
        }
      };
      for(const v of [-15,15]){
        const a=-v,b=round(v/2);
        oval(a+2,b+1,7,3,'#1119318c');
        oval(a,b,6,3,edge);oval(a,b-1,5,2,'#8b8093');
        rect(a-3,b-37,7,36,edge);rect(a-2,b-37,5,35,'#b34141');rect(a-1,b-37,2,35,'#f2744c');
        rect(a-2,b-6,5,4,'#4c2f49');
        if(v<0){bar(-19,19,28,4,[[1,'#ff9160'],[3,'#b9393f']]);}
      }
      bar(-23,23,40,7,[[2,'#41334e'],[1,'#ffb36b'],[2,'#ee5f49'],[2,'#a4343f']],4);
      box(-4,-42,9,13,1,edge);rect(-2,-40,5,9,'#d1813d');rect(0,-38,1,5,cream);
      for(const v of [-9,9]){
        const a=-v,b=round(v/2)-24;
        rect(a,b-3,1,3,edge);box(a-3,b,7,8,2,edge);box(a-2,b+1,5,6,2,'#ff6b45');rect(a-1,b+2,3,4,'#ffd176');
        halo(a,b+4,17,'#ff8e49',.62);
      }
    });
  }
  function lamp(x,y){
    oval(x+2,y+1,6,2,'#11193180');
    oval(x,y,5,2,edge);rect(x-3,y-3,6,3,'#6d6078');rect(x-2,y-14,4,14,'#53384c');rect(x-4,y-15,9,9,edge);
    rect(x-3,y-14,7,6,'#fd9f51');rect(x-1,y-14,3,6,cream);
    poly('#33405a',x-6,y-15,x,y-20,x+6,y-15);light(x,y-11,'#ffb34f',16);
  }
  // Gravel raked in rings around three standing stones.
  function rocks(u,v){
    oval(u,v,28,11,'#193f4f');oval(u,v-1,26,10,'#658078');
    oval(u,v-2,22,8,'#b0967d');oval(u,v-2,18,6,'#887675');
    oval(u,v-2,15,5,'#c8a880');oval(u,v-3,10,3,'#867475');
    for(const a of [-8,0,7]){
      const h=round(8-Math.abs(a)*.5);
      oval(u+a,v-h+1,h,h,edge);
      oval(u+a,v-h,h-1,h,'#35415a');oval(u+a-1,v-h-2,h-2,h-3,'#68888d');rect(u+a-3,v-h*2+2,3,1,'#a9c4b8');
    }
  }
  // An eight-sided pavilion. The back posts stand behind the tea table, the front ones before it.
  function pavilion(x,y){
    at(x,y,()=>{
      oval(2,6,48,23,'#1119316e');
      oval(0,5,46,22,edge);oval(0,3,45,21,'#6b5067');oval(0,0,45,21,edge);oval(0,0,44,20,'#c49f7c');
      oval(0,0,40,18,'#63455a');
      for(let d=-15;d<=15;d+=5)rect(-38*Math.sqrt(1-(d/18)**2),d,77*Math.sqrt(1-(d/18)**2),1,'#553a51');
      for(let k=0;k<14;k++)rect(42*Math.cos(k*.45),19*Math.sin(k*.45),2,1,gold);
      const ring=(k,r,z)=>{
        const a=k*Math.PI/4;
        return [round(r*Math.cos(a)),round(r*.5*Math.sin(a)-z)];
      };
      const post=k=>{
        const [a,b]=ring(k+.5,28,0);
        rect(a-2,b-30,4,31,edge);rect(a-1,b-30,2,30,'#a5483f');rect(a-1,b-30,1,30,'#e2785a');
        rect(a-2,b-1,4,2,'#8b8093');
      };
      for(const k of [4,5,6,7])post(k);
      halo(0,-6,40,'#ffb262',.62,.6);
      oval(0,1,9,4,edge);oval(0,0,8,3,'#c7855c');rect(-2,-4,4,3,'#7bc2a5');rect(3,-1,2,1,cream);
      person(-17,3,0,'#7fb8e8');person(18,3,0,'#ffae76');
      for(const k of [0,3,1,2])post(k);
      const tones=['#1d5a70','#2b7480','#3a8c8a','#4fa294','#3a8c8a','#2b7480','#1f5f73','#184f68'];
      const eave=k=>ring(k,39,28),hem=[];
      for(let k=0;k<8;k++){const [a,b]=ring(k,40,25);hem.push(a,b);}
      poly(edge,...hem);
      for(const k of [4,5,6,7,3,0,2,1]){
        const [a,b]=eave(k),[c,d]=eave((k+1)%8);
        poly(tones[(k+2)%8],a,b,c,d,0,-50);
        line(a,b,0,-50,k<5?'#79c0a5':'#25647a');
      }
      for(const k of [0,1,2,3]){
        const [a,b]=eave(k),[c,d]=eave(k+1);
        line(a,b,c,d,'#b8564c',3);line(a,b,c,d,'#f7ac66');
      }
      for(const s of [-1,1]){rect(s*40-1,-31,3,4,edge);rect(s*40,-31,1,2,'#ffd98a');}
      rect(-2,-56,5,7,edge);rect(-1,-55,3,5,gold);light(0,-57,gold,13);
      for(const k of [.5,1.5,2.5,3.5]){
        const [a,b]=ring(k,35,26);
        rect(a,b,1,3,edge);box(a-2,b+3,5,6,1,edge);rect(a-1,b+4,3,4,'#ffa04d');rect(a,b+4,1,3,cream);
        halo(a,b+6,13,'#ff873e',.6);
      }
    });
  }
  function terrace(){
    // Stone apron of the tea house with clipped azaleas at the corners.
    for(const [r,c] of [[83,'#1c4d52'],[79,'#34635d'],[71,edge],[70,'#dac086'],[68,'#5b4a68'],[60,'#6b5876']])diamond(0,3,r,c);
    for(const s of [-1,1])for(const [u,v,pink] of [[56,-14,true],[66,-9,false],[46,20,true],[36,25,false]])
      bush(s*u,3+v,5,pink);
  }
  function park(){
    const r=rng(236),inside=lawn(305);
    for(const [w,c] of [[320,edge],[317,'#948b98'],[312,'#526c73'],[305,'#285554']])diamond(0,0,w,c);
    diamond(0,0,285,'#25525a');
    for(const [x,y,w,h] of [[70,-86,58,20],[24,72,70,22],[176,-6,60,24],[-108,72,44,10],[-238,-4,34,14]])
      oval(x,y,w,h,'#285c5e');
    grass(r,520,inside,148);
    const kerb=lawn(311);
    footpath([[-198,33],[-160,58],[-112,59],[-85,43]],7,kerb);
    footpath([[-198,33],[-229,5],[-219,-25],[-165,-49],[-105,-57],[-42,-83]],7,kerb);
    footpath([[-83,44],[-59,85],[-6,99],[64,86],[107,54],[168,26],[210,1],[207,-27],[136,-42]],7,kerb);
    footpath([[-94,-20],[-49,-42]],7,kerb);
    footpath([[0,-160],[-12,-107],[-42,-83],[-49,-42],[0,1],[61,25],[106,54],[176,89]],11,kerb);
    footpath([[-176,88],[-85,43],[-46,29],[0,0],[73,-44],[121,-46],[170,-93]],10,kerb);
    pond([[-173,-19,42,21],[-136,1,58,23],[-113,16,40,17]],r);
    lilies([[-186,-6],[-178,-1],[-199,-12],[-120,22],[-109,26],[-97,24],[-127,28],[-86,18],[-155,-24],[-146,-29]]);
    // Reeds and stones keep the shoreline from looking cut out.
    for(const [x,y] of [[-206,-29],[-201,-32],[-160,28],[-153,30],[-77,6],[-79,27],[-128,-26],[-216,-10]]){
      for(let k=0;k<4;k++)line(x+k*2,y,x+k*2+(k%2?1:-1),y-6-(k*3%4),k%2?'#5fa777':'#357a63');
      rect(x+1,y-9,1,3,'#b9805d');
    }
    for(const [x,y] of [[-147,30],[-206,4],[-88,30],[-118,-24]]){
      oval(x,y,5,3,edge);oval(x,y-1,4,2,'#7d8895');rect(x-2,y-3,3,1,'#b8c2c1');
    }
    flowers(r,62,-118,18,5);flowers(r,96,-84,22,8,20);flowers(r,60,64,22,6);flowers(r,184,44,20,6);
    flowers(r,-126,76,22,5);flowers(r,-250,14,16,6);flowers(r,28,118,18,6);
    for(let j=0;j<7;j++){
      const a=round(-4+j*7),b=round(-66+j*3.5);
      oval(a,b,3,2,'#142e41');oval(a,b-1,3,1,'#a98d7e');
    }
    staged(add=>{
      const T=(x,y,size,pink)=>add(y,()=>tree(x,y,size,pink));
      // A loose belt of trees along the street, open at the four entrances.
      for(const s of [-1,1])for(let i=0;i<17;i++){
        const x=s*(22+i*16+r()*5),y=Math.abs(x)*.5-142+r()*5;
        if(s>0&&Math.abs(x-148)<17)continue;
        T(x,y,round(9+r()*6),(i*5+(s>0?2:0))%7<2);
        if(i%3===1)add(y+11,()=>bush(x+s*7,y+11,6,i%2===0));
      }
      for(const s of [-1,1])for(let i=0;i<16;i++){
        const x=s*(15+i*17+r()*4),y=145-Math.abs(x)*.5-r()*4;
        if(Math.abs(Math.abs(x)-(s>0?146:158))<(s>0?42:21)||Math.abs(x+190)<13||Math.abs(x+236)<9)continue;
        if(i%3===2)add(y,()=>{bush(x-6,y,6,i%2>0);bush(x+5,y-s*3,5);});
        else T(x,y,round(7+r()*4),(i*3+(s>0?1:0))%8<2);
      }
      add(-60,()=>willow(-140,-60,15));add(9,()=>willow(-64,9,12));add(28,()=>willow(-234,28,11));
      add(-34,()=>pine(-254,-10,24));add(-6,()=>pine(-268,0,20));add(8,()=>pine(-248,14,18));
      for(const [x,y,size,pink] of [
        [-104,-74,10],[-86,-80,8,true],[-12,-122,9,true],[58,-62,8,true],[104,-58,9],[232,-10,10,true],[236,6,8],
        [88,34,8,true],[84,12,8],[206,24,8,true],[84,72,7],[-30,84,10,true],[-46,96,8],[44,108,9],[72,102,8,true],
        [-104,82,8,true],[-88,90,9],[-18,122,8]])T(x,y,size,pink);
      add(-88,()=>rocks(30,-88));add(66,()=>rocks(12,66));
      T(52,-90,7,true);T(33,64,7,true);add(60,()=>bush(-12,61,6));add(-94,()=>bush(6,-92,6,true));
      add(12,()=>footbridge(-134,0,44,12));
      add(14,()=>pavilion(134,-6));
      add(72,()=>gate(127,63));
      add(3,terrace);
      for(const [x,y,flip] of [[-60,-62,false],[58,46,true],[-30,60,true],[118,-60,true]])add(y,()=>bench(x,y,flip));
      for(const [u,v] of [[-214,30],[-101,66],[34,102],[56,-40],[88,56],[-120,-46],[-24,-88],[224,-12],[158,50],[-22,42],
        [-62,-30],[150,-62],[-186,60],[12,-128]])add(v,()=>lamp(u,v));
      add(48,()=>person(48,48,0,'#ffbc7f'));add(51,()=>person(44,51,0,'#80bbec'));
      add(-38,()=>person(-187,-38,0,'#ff8b81'));
    });
  }
  // A timber jetty. It leaves the bank and runs up to the left over the water.
  function jetty(x,y,length){
    at(x,y,()=>{
      for(let k=0;k<=length;k+=12)for(const v of [-4,4]){
        const [a,b]=iso(-k,v);rect(a-1,b-3,3,9,edge);rect(a,b-3,1,8,'#7d5359');
        rect(a-3,b+6,7,1,'#8fd0d066');
      }
      face('#0d2740a0',[-length,5],[0,5],[0,8],[-length,8]);
      block(-length,-5,2,length,10,2,['#c98f6d','#8a5557','#6b4153']);
      for(let k=3;k<length;k+=3)seam('#9b6558',1,[-k,-5,4],[-k,4,4]);
      for(const k of [0,length])for(const v of [-5,5]){
        const [a,b]=iso(-k,v,4);rect(a-1,b-6,3,7,edge);rect(a,b-6,1,6,'#d79a73');
      }
    });
  }
  function lake(){
    const r=rng(385);
    for(const [w,c] of [[209,edge],[207,'#948b98'],[203,'#526c73'],[198,'#205558']])diamond(0,0,w,c);
    grass(r,190,lawn(196),92);
    pond([[-99,-4,53,22],[-48,-16,64,31],[3,-5,73,51],[56,8,65,34],[117,4,38,18]],r);
    lilies([[-128,6],[-118,10],[-107,12],[-20,38],[-9,41],[6,42],[-84,14],[128,14],[121,-8],[-32,30],[-141,-8],[58,-20],[70,-17]]);
    for(const [x,y] of [[-144,8],[-66,20],[-60,22],[42,42],[-30,-47],[60,-28],[150,0],[-152,-6]]){
      for(let k=0;k<4;k++)line(x+k*2,y,x+k*2+(k%2?1:-1),y-6-(k*3%4),k%2?'#5fa777':'#357a63');
      rect(x+3,y-9,1,3,'#b9805d');
    }
    // The island keeps its own little beach.
    oval(-42,0,27,12,'#123a52');oval(-42,-2,25,11,'#c7a17c');oval(-42,-3,23,9,'#314c41');oval(-43,-4,19,7,'#3c6a55');
    staged(add=>{
      for(let k=-10;k<=10;k++){
        const x=k*17+r()*5,y=-80+Math.abs(k)*7.6+r()*4;
        if(k%5===3)add(y,()=>pine(x,y,20+round(r()*5)));
        else add(y,()=>tree(x,y,round(8+r()*5),((k*3)%7+7)%7===1));
      }
      for(let k=-10;k<=10;k++){
        const x=k*17+r()*4,y=88-Math.abs(k)*7.6-r()*3;
        if(k>3&&k<9)continue;
        if(((k%3)+3)%3===1)add(y,()=>{bush(x-4,y,6,k%2===0);bush(x+6,y-1,5);});
        else add(y,()=>tree(x,y,round(6+r()*4),((k*5)%8+8)%8===2));
      }
      add(-5,()=>pine(-50,-4,19));add(-2,()=>tree(-37,-1,8,true));
      add(58,()=>willow(-78,48,12));
      add(43,()=>jetty(113,43,50));
      add(60,()=>streetLamp(86,56));add(38,()=>streetLamp(140,29));
      add(56,()=>bench(62,57,true));add(57,()=>person(74,55,0,'#f7a072'));
    });
  }
  // Half pond, half playground. Two former blocks share one lawn.
  function playpark(){
    const r=rng(8207),n=39,far=151;
    const inside=y=>{
      // |v|<=39 and -39<=u<=151, turned into the visible width of one row.
      const a=Math.max(-n,2*y-n),b=Math.min(far,2*y+n);
      return b<a?[1,0]:[round(2*a-2*y),round(2*b-2*y)];
    };
    const floor=(m,c)=>face(c,[-n-m,-n-m],[far+m,-n-m],[far+m,n+m],[-n-m,n+m]);
    for(const [m,c] of [[7,edge],[6,'#948b98'],[3,'#526c73'],[0,'#25565a']])floor(m,c);
    for(let k=0;k<230;k++){
      const [x,y]=iso(-n+4+r()*(far+n-8),-n+4+r()*(2*n-8));
      rect(x,y,2+r()*3,1,k%3?'#387365':'#163f4f');
    }
    footpath([iso(14,-60),iso(14,60)],5,inside);
    footpath([iso(70,-60),iso(66,-20),iso(60,20),iso(66,60)],6,inside);
    footpath([iso(66,2),iso(96,2),iso(126,2),iso(170,0)],6,inside);
    pond([[-10,-2,42,15],[18,14,35,15]],r);
    lilies([[-36,-2],[-30,3],[-22,7],[20,24],[31,23],[38,18]]);
    // A soft rubber court under the swings and the roundabout.
    const [cx,cy]=iso(104,-19);
    oval(cx,cy,35,13,'#1c4450');oval(cx,cy-1,33,12,'#b7775f');oval(cx,cy-1,30,10,'#d1916c');
    for(let k=0;k<16;k++)rect(cx-26+r()*52,cy-7+r()*13,2,1,k%2?'#b7775f':'#e3aa7f');
    const [sx,sy]=iso(112,23);
    oval(sx,sy,19,8,edge);oval(sx,sy-1,18,7,'#a86f5c');oval(sx,sy-1,16,6,'#ecc88c');
    for(let k=0;k<9;k++)rect(sx-12+r()*24,sy-4+r()*7,2,1,'#d3a66f');
    poly('#d0a06c',sx-5,sy-1,sx,sy-6,sx+5,sy-1);rect(sx,sy-10,1,5,edge);rect(sx+1,sy-10,4,2,'#ff7b6b');
    staged(add=>{
      for(let k=0;k<11;k++){
        const [x,y]=iso(-28+k*17+r()*5,-33+r()*4);
        if(k===6||k===2||k===3)continue;
        add(y,()=>k%4===2?pine(x,y,19):tree(x,y,round(8+r()*4),k%5===1));
      }
      for(let k=0;k<3;k++){const [x,y]=iso(-34+r()*3,-10+k*17);add(y,()=>tree(x,y,round(7+r()*3),k===1));}
      for(const [u,big,pink] of [[-24,true,false],[-6,false,true],[32,false,false],[46,true,true]]){
        const [x,y]=iso(u,33);add(y,()=>big?tree(x,y,7,pink):bush(x,y,6,pink));
      }
      for(let k=0;k<4;k++){const [x,y]=iso(88+k*17,35);add(y,()=>k%2?tree(x,y,7,k===3):bush(x,y,6,k===0));}
      for(let k=0;k<3;k++){const [x,y]=iso(145,-22+k*22);add(y,()=>tree(x,y,8,k===1));}
      add(9,()=>footbridge(14,7,24,8,{wide:4,rail:6}));
      for(const [u,v] of [[74,-12],[52,26],[128,14]]){const [x,y]=iso(u,v);add(y,()=>lamp(x,y));}
      const [bx,by]=iso(82,14);add(by,()=>bench(bx,by));
      const [px,py]=iso(90,12);add(py,()=>person(px,py,0,'#ffb27c'));
    });
  }
  // The swings and the roundabout move, so their frames are painted with them.
  function playground(t){
    const [x,y]=iso(112,-20);
    at(x,y,()=>{
      const h=22;
      for(const u of [-11,11]){
        const [a,b]=iso(u,0);
        for(const v of [-5,5]){const [c,d]=iso(u,v);line(c,d,a,b-h,edge,2);line(c,d,a,b-h,'#f07f63');}
      }
      const [a,b]=iso(-11,0,h),[c,d]=iso(11,0,h);
      line(a,b-1,c,d-1,edge,3);line(a,b,c,d,'#ffc36f');
      for(const [i,u] of [-5,5].entries()){
        const swing=Math.sin(t/620+i*1.9)*.62,[e,f]=iso(u,0,h);
        const sx=round(e-13*Math.sin(swing)),sy=round(f+13*Math.cos(swing)+6*Math.sin(swing));
        line(e,f,sx,sy,'#d8d3e2');line(e+2,f+1,sx+2,sy+1,'#d8d3e2');rect(sx-1,sy,5,2,edge);
        rect(sx,sy-5,3,5,i?'#74cfe0':'#ff8f8f');rect(sx,sy-8,3,3,'#ffbe8a');rect(sx,sy-9,3,2,edge);
      }
    });
    const [u,v]=iso(88,-18);
    at(u,v,()=>{
      const spin=t/780;
      oval(0,1,13,6,edge);oval(0,-1,12,5,'#4d8fb0');oval(0,-2,12,5,'#77d0dd');
      for(let k=0;k<6;k++){
        const a=spin+k*Math.PI/3;
        line(0,-2,round(11*Math.cos(a)),round(-2+4*Math.sin(a)),k%2?'#fff0c0':'#f2745f');
      }
      for(let k=0;k<2;k++){
        const a=spin+k*Math.PI+.4,c=round(8*Math.cos(a)),d=round(-2+3*Math.sin(a));
        rect(c-1,d-6,3,5,k?'#ffd16a':'#b58ff0');rect(c-1,d-8,3,2,'#ffbe8a');rect(c-1,d-9,3,2,edge);
      }
      rect(0,-9,1,8,edge);rect(-1,-10,3,2,'#ffd16a');
    });
  }
  function draw(l){
    site(l,l.tea,park);
    site(l,l.lake,lake);
    site(l,west,playpark);
  }
  // A duck with a two-pixel wake. dir is the way it swims.
  function duck(x,y,dir,brown,t){
    x=round(x);y=round(y+Math.sin(t/420+x)*.6);
    rect(x-dir*4,y+1,3,1,'#a9dfe488');rect(x-dir*7,y+2,3,1,'#a9dfe455');
    rect(x-2,y-2,5,3,brown?'#c98a62':paper);rect(x-dir*3,y-2,1,2,brown?'#8f5a4c':'#d8c9c3');
    rect(x+dir*2,y-4,2,3,brown?'#3f8a6c':paper);rect(x+dir*(dir>0?4:3),y-3,1,1,'#ff9d4d');
  }
  function koi(x,y,t,k){
    const a=t/2600+k*2.1,u=round(x+Math.cos(a)*15),v=round(y+Math.sin(a)*6),dir=Math.sin(a)>0?-1:1;
    rect(u-2,v,4,1,k%2?'#ff9b5e':'#ffe3c2');rect(u-dir*3,v,1,1,'#ff7d54');
    rect(u+dir*2,v,1,1,'#fff2d2');
  }
  function animate(l,t){
    site(l,l.tea,()=>{
      for(let k=0;k<3;k++)koi(-112,24,t,k);
      const a=t/5200;
      for(let k=0;k<3;k++){
        const u=a-k*.17,x=-184+17*Math.cos(u),y=-24+7*Math.sin(u);
        duck(x,y,Math.sin(u)>0?-1:1,k>0,t);
      }
      for(let j=0;j<12;j++){
        const angle=j*1.73+t/2300,x=round(-144+77*Math.sin(angle)),y=round(-14+Math.cos(angle*.54)*27);
        const glow=Math.sin(angle*4);
        if(glow>.1){ctx.save();ctx.globalAlpha*=Math.min(1,glow*1.6);light(x,y,'#fdda83',7);ctx.restore();}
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
      const a=t/6400;
      for(let k=0;k<4;k++){
        const u=a-k*.12;
        duck(-86+30*Math.cos(u),5+7*Math.sin(u),Math.sin(u)>0?-1:1,k>0,t);
      }
      // The sailing boat tacks slowly between the island and the jetty.
      const drift=Math.sin(t/9000);
      at(30+round(16*drift),-24+round(5*Math.cos(t/9000))+round(Math.sin(t/640)*.8),()=>{
        for(let k=0;k<3;k++)rect(-14-k*5+round(Math.sin(t/300+k)*2),9+k,8,1,'#a4e3e98c');
        poly('#0d2740a0',-14,8,18,8,10,15,-8,15);
        poly(edge,-16,0,18,0,10,9,-9,9);rect(0,-31,1,32,edge);
        poly('#ff9575',-12,-2,-1,-26,-1,-4);poly('#ffc6a0',-7,-6,-1,-24,-1,-6);
        poly(cream,2,-2,2,-32,15,-6);poly('#d9c8c6',2,-2,2,-12,12,-5);
        rect(-13,1,27,2,'#ee9167');rect(-10,4,20,2,'#a84f55');
        rect(-6,-5,3,4,'#5fb8d6');rect(-6,-8,3,3,'#ffbe8a');rect(-6,-9,3,2,edge);
      });
      // Someone is always fishing at the end of the jetty.
      const [x,y]=iso(-46,0,4),bite=t%9000;
      at(113+x,43+y,()=>{
        rect(-2,-4,5,4,'#5a7fb5');rect(-2,-8,4,4,'#ffbe8a');rect(-3,-9,6,2,'#d8a35d');rect(-1,-11,3,2,'#d8a35d');
        const tug=bite>8200?round(Math.sin(bite/35)):0;
        line(1,-4,-15,-15+tug,'#e8c79a');line(-15,-15+tug,-20,2,'#cfe6ee88');
        rect(-21,2+tug+round(Math.sin(t/480)),2,2,'#ff5a4c');
        if(bite>8200){const w=round((bite-8200)/90);oval(-20,4,w,round(w/3),'#bfeff433');}
      });
    });
    site(l,west,()=>{
      for(let k=0;k<2;k++)koi(-16,0,t,k+1);
      playground(t);
    });
  }
  return {contains,draw,animate,west};
})();
