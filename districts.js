'use strict';

// Small civic landmarks occupy ordinary blocks. Only workplaces and secrets
// have hit areas. Keep the low roofs clear of the numbered office markers.
const Districts=(()=>{
  const sites={museum:[-4,-8],plaza:[1,1],garden:[-6,-2],market:[-1,5],glass:[-6,0],football:[-2,4]};
  function site(i,j){
    for(const [name,[a,b]] of Object.entries(sites))if(a===i&&b===j)return name;
    if(i>0&&j<0)return null;
    if(i<1&&j< -2)return null;
    const k=((i*7+j*11)%23+23)%23;
    if(k===2)return 'gazebo';
    if(k===11)return 'fountain';
    if(k===18)return 'oak';
    if(k===13)return 'depot';
    if(k===6)return 'works';
    if(k===3||k===9||k===15||k===22)return 'row';
    if(k===4)return 'glass';
    return null;
  }
  function draw(kind,x,y,lights){
    const {diamond,slab,ribbon,tree,streetLamp,halo,edge,cream,light,person,
      iso,face,seam,block,pane,staged,bush,willow,footbridge,parasol,grass,bench:seat}=CityPaint;
    const glow='#ffb268',tile='#a78281',blue='#74d8f0',rose='#dc7181';
    const rand=rng(1907+Math.abs(x*7+y*11));
    const lamp=(u,v,c)=>lights.push([x+u,y+v,c]);
    function bench(a,b){
      path(edge,2,a-6,b-3,a-6,b,a+6,b+6,a+6,b+3);
      for(let i=0;i<3;i++)line(a-6,b-5+i*2,a+6,b+1+i*2,i===0?'#ecac7c':'#9a6263');
    }
    function ground(c,lamps=true){
      diamond(0,0,85,'#66698b');diamond(0,-1,81,c);
      for(const s of [-1,1]){
        line(0,37,72*s,1,'#9f96aa73');
        if(lamps)streetLamp(46*s,13,s<0);
      }
    }
    function garden(){
      ground('#1f5256');grass(rand,80);
      // A pond with a real bridge: both abutments stand on the grass.
      for(const [n,c] of [[5,'#152e40'],[3,'#70a68a'],[2,'#1b6981'],[0,'#214864'],[-4,'#246184']])
        for(const [x,y,w] of [[-18,3,26],[14,2,27]])oval(x,y,w+n,round(w*.42)+round(n/2),c);
      for(let i=0;i<22;i++)rect(rand()*70-36,rand()*14-5,rand()*5+1,1,i%3?'#55b9bf99':'#88efde99');
      for(const [x,y] of [[-32,0],[-27,5],[22,8],[31,1],[27,-3]]){oval(x,y,3,1,'#56a883');if(x>25)rect(x-1,y-2,2,2,'#ff99ab');}
      staged(add=>{
        for(const [u,v,s,p] of [[-36,-36,10],[-22,-37,8,true],[-6,-37,9],[10,-37,8],[-37,-20,9,true],[-37,-4,8],[36,-30,9,true],[-36,34,8,true],[36,34,7]]){
          const [x,y]=iso(u,v);add(y,()=>tree(x,y,s,p));
        }
        add(6,()=>footbridge(-2,2,24,9,{wide:4,rail:6}));
        {const [x,y]=iso(36,-8);add(y,()=>willow(x,y,9));}
        for(const [u,v,p] of [[20,37,true],[-16,37,false],[37,16,false],[4,37,true]]){const [x,y]=iso(u,v);add(y,()=>bush(x,y,5,p));}
        {const [x,y]=iso(24,26);add(y,()=>{seat(x,y);person(x-9,y+3,0,'#feae7c');});}
      });
    }
    // Four paths lead to a bandstand, a fountain or an old oak.
    function square(variant){
      ground('#204c55',false);grass(rand,80);
      // Two paths meet in the middle and stop at the pavement.
      for(const [w,c] of [[6,'#17363f'],[5,'#86707a']]){
        face(c,[-40,-w],[40,-w],[40,w],[-40,w]);face(c,[-w,-40],[w,-40],[w,40],[-w,40]);
      }
      oval(0,1,25,12,'#17363f');oval(0,0,24,11,'#86707a');oval(0,0,20,9,'#9a838a');
      for(let k=0;k<26;k++){const q=rand()*72-36,w=rand()*7-3.5,[a,b]=k%2?iso(q,w):iso(w,q);rect(a,b,2,1,'#a48d90');}
      staged(add=>{
        for(const [n,[u,v]] of [[-28,-28],[-13,-32],[-32,-13],[28,-28],[14,-31],[31,-14],[-28,28],[-31,14],[-14,31]].entries()){
          const [a,b]=iso(u+rand()*4-2,v+rand()*4-2);add(b,()=>tree(a,b,8+round(rand()*3),(n+variant.length)%4===1));
        }
        for(const [u,v,p] of [[30,28,variant==='fountain'],[18,33,true],[34,14,false],[15,20,variant==='oak']]){const [a,b]=iso(u,v);add(b,()=>bush(a,b,5,p));}
        for(const [u,v,flip] of [[11,24,false],[24,11,true]]){const [a,b]=iso(u,v);add(b,()=>seat(a,b,flip));}
        for(const s of [-1,1])add(24,()=>streetLamp(28*s,24,s<0));
        {const [a,b]=iso(0,25);add(b,()=>person(a,b,0,{gazebo:glow,fountain:'#7fc0d8',oak:'#ff9fc4'}[variant]));}
        if(variant==='gazebo')add(8,()=>{
          oval(0,5,19,9,edge);oval(0,2,19,9,'#6b5067');oval(0,1,18,8,'#c49f7c');oval(0,1,15,6,'#8a6070');
          for(const [a,b] of [[-13,-2],[13,-2],[-7,6],[7,6]]){rect(a-1,b-21,3,21,edge);rect(a,b-21,1,20,'#e2785a');}
          person(-3,2,0,blue);halo(0,-4,24,glow,.6,.7);
          poly(edge,-19,-17,-10,-22,10,-22,19,-17,8,-10,-8,-10);
          poly('#2b7480',-17,-17,-8,-11,0,-33);poly('#4fa294',-8,-11,8,-11,0,-33);poly('#1f5f73',8,-11,17,-17,0,-33);
          path('#f7ac66',1,-17,-17,-8,-11,8,-11,17,-17);rect(-1,-37,3,5,edge);light(0,-37,gold,9);
        });
        if(variant==='fountain')add(6,()=>{
          oval(0,2,17,8,edge);oval(0,1,16,7,'#b7a3ac');oval(0,0,13,5,'#256a90');oval(0,0,10,4,'#3a8fb0');
          slab(0,-2,5,7,['#d9c6c0','#a58d9c','#75647f']);oval(0,-11,7,3,edge);oval(0,-12,6,2,'#4fa8c4');
          halo(0,-8,22,'#58dbff',.45);
        });
        if(variant==='oak')add(7,()=>{
          oval(0,4,15,6,edge);oval(0,2,14,5,'#a5623f');oval(0,1,10,3,'#6f4038');
          poly(edge,-6,4,-3,-3,-3,-14,4,-14,4,-3,7,4);poly('#8a5546',-4,3,-2,-3,-2,-14,1,-14,1,3);poly('#603c48',1,3,1,-14,3,-14,3,-3,5,3);
          // The crown is built of clumps, and every clump is lit from above.
          const clumps=[[-11,-19,8,7],[11,-19,8,7],[0,-17,9,7],[-7,-28,9,8],[7,-28,9,8],[0,-34,8,6]];
          for(const [u,v,a,b] of clumps)oval(u,v,a+1,b+1,edge);
          for(const [color,rise,trim] of [['#102941',0,0],['#164457',1,1],['#24706c',2,3],['#459273',3,5]])
            for(const [u,v,a,b] of clumps)if(a-trim>1&&b-trim>1)oval(u-round(trim/3),v-rise,a-trim,b-trim,color);
        });
      });
    }
    function depot(){
      ground('#414966',false);streetLamp(-46,13);
      for(const s of [-1,1]){
        const u=18*s,v=9*s;
        slab(u,v,30,18,['#77657a','#8c5365','#4c4463']);
        for(let j=-2;j<=2;j++){
          const a=u+j*6,b=v+j*3;
          line(a-15,b-11,a+14,b-26,'#c5827b',3);
          line(a-15,b-10,a+14,b-25,'#815870');
        }
        for(let j=0;j<3;j++){
          const a=u-25+j*9,b=v-11+4.5*j;
          rect(a,b,6,9,'#3c3554');rect(a,b,6,2,j===0?glow:'#a7776c');
        }
      }
      for(let i=0;i<3;i++)slab(43-i*10,8+i*5,8,7,['#a18a78','#724c5c','#463957']);
      streetLamp(27,24,false);
      at(22,-20,()=>{
        path(edge,3,-9,11,-8,-13,7,-13,9,11);
        line(-9,9,7,-9,'#957584',2);line(-9,-9,8,9,'#957584',2);
        rect(-12,-31,25,23,edge);rect(-10,-29,21,20,'#90546b');
        rect(-6,-29,4,19,'#d77871');rect(-11,-17,23,3,'#e6a379');
        poly(edge,-16,-29,0,-40,17,-29);poly('#c98473',-13,-30,0,-38,1,-30);poly('#8a5268',0,-30,0,-38,14,-30);
        rect(0,-46,1,7,edge);lamp(22,-67,rose);
      });
    }
    // A repair shop. The glass of its saw-tooth roof stays lit all night.
    function works(){
      ground('#434a69',false);
      for(let k=0;k<26;k++){const [a,b]=iso(rand()*76-38,rand()*76-38);rect(a,b,4,1,k%2?'#4f5677':'#383e5b');}
      staged(add=>{
        for(const [u,v,s,p] of [[-37,-37,8],[37,-37,9,true],[-37,33,8,true]]){const [a,b]=iso(u,v);add(b,()=>tree(a,b,s,p));}
        add(-2,()=>{
          block(-34,-30,0,48,32,14,['#77657a','#9a5b69','#5b4260']);
          for(let k=0;k<3;k++){
            const u=-34+k*16,U=u+16,V=2,v=-30;
            face('#a8646f',[u,V,14],[U,V,14],[U,V,25]);
            face('#ffce83',[U,V,14],[U,V,25],[U,v,25],[U,v,14]);
            for(let q=v+4;q<V;q+=5)seam('#8a5a4c',1,[U,q,14],[U,q,25]);seam('#8a5a4c',1,[U,V,19],[U,v,19]);
            face('#7d6d86',[u,V,14],[U,V,25],[U,v,25],[u,v,14]);
            for(let q=v+5;q<V;q+=6)seam('#93839a',1,[u+1,q,14],[U-1,q,24]);
            seam(edge,1,[u,V,14],[U,V,25],[U,v,25],[u,v,14]);seam(edge,1,[U,V,14],[U,V,25]);seam('#e7ac89',1,[u,V,13],[U,V,24]);
          }
          pane(-29,2,0,11,10,'u','#ffdc9a');for(const z of [3,6])seam('#c98a62',1,[-29,2,z],[-19,2,z]);
          for(const q of [-12,-4,4])pane(q,2,4,4,5,'u',q===4?'#3a3660':'#ffce83');
          pane(14,-22,0,8,9,'v','#3c3554');for(const q of [-10,-3])pane(14,q,4,4,5,'v','#ffce83');
        });
        {const [a,b]=iso(-24,14);add(b,()=>person(a,b,0,'#ffb85e'));}
        {const [a,b]=iso(26,-10);add(b,()=>MotorPool.parked(a,b,-1,1,'van'));}
        // Tyres, crates and a barrel wait in the yard.
        for(const [u,v,n] of [[-4,14,3],[3,16,2]])add(iso(u,v)[1],()=>{for(let k=0;k<n;k++){const [a,b]=iso(u,v,k*3);oval(a,b,6,3,edge);oval(a,b-1,5,2,'#3b4060');oval(a,b-1,3,1,'#6d7397');oval(a,b-1,2,1,edge);}});
        for(const [u,v,warm] of [[-10,33,true],[36,12,false]]){const [a,b]=iso(u,v);add(b,()=>streetLamp(a,b,warm));}
        for(const [u,v,n] of [[12,22,2],[21,22,1],[16,31,1]])add(iso(u+8,v+8)[1],()=>{for(let k=0;k<n;k++)block(u,v,k*7,8,8,7,['#c98a62','#a05f4c','#6d4049']);});
        for(const [u,v,p] of [[36,34,true],[-26,36,false]]){const [a,b]=iso(u,v);add(b,()=>bush(a,b,5,p));}
      });
      halo(...iso(-20,12),24,'#ffc27a',.4,.6);
    }
    function museum(){
      ground('#545475');
      for(const s of [-1,1]){
        tree(50*s,-6,11);tree(60*s,1,7,true);
      }
      slab(0,2,44,5,['#c6a592','#978492','#575775']);
      slab(0,-2,39,22,['#bc9291','#735063','#493957']);
      for(const s of [-1,1])for(let i=0;i<5;i++){
        const u=s*(5+i*7),v=-i*3.5;
        box(u-2,v-3,5,11,2,'#2d2549');rect(u-1,v-1,3,6,i%2?glow:'#ffdc94');
        rect(u-2,v+1,5,1,'#884c53');
      }
      slab(0,-23,42,4,['#a4898e','#e6ba92','#95717f']);
      ribbon(0,-26,42,cream);
      // Copper rotunda with a glazed lantern and a gilded finial.
      oval(0,-31,24,10,edge);oval(0,-31,22,9,'#d79973');
      for(let i=0;i<7;i++)rect(-18+6*i,-33,3,9-round(Math.abs(i-3)*1.3),'#694763');
      oval(0,-35,24,10,edge);oval(0,-35,22,9,'#478486');
      for(let j=0;j<=20;j++){
        const r=round(22*Math.sqrt(1-j*j/427));
        rect(-r,-35-j,r*2+1,1,'#245269');rect(-r+1,-35-j,r+2,1,'#34747b');
        for(const f of [-.78,-.32,.25,.76])rect(r*f,-35-j,2,1,f<0?'#79b8a6':'#4f9992');
      }
      box(-4,-62,9,9,2,edge);rect(-2,-61,5,6,glow);line(0,-67,0,-61,glow);
      light(0,-66,gold,13);lamp(0,-66,cream);
      // Stone portico. The fanlight and steps face the central path.
      for(let i=0;i<5;i++){
        rect(-14-i,17+i*2,29+i*2,2,i%2?'#8b798e':'#dfb394');
      }
      rect(-15,-5,31,23,'#483651');box(-5,1,11,17,4,glow);rect(0,3,1,15,'#78445c');
      for(const a of [-15,-8,8,15]){
        rect(a-2,-4,5,23,'#ab7775');rect(a-2,-4,3,22,'#ffe0ab');
        rect(a-3,15,7,3,'#dfac88');rect(a-3,-3,7,3,cream);
      }
      poly(edge,-25,-3,0,-19,25,-3,21,1,-21,1);
      poly('#e8ad85',-21,-4,0,-16,21,-4);poly('#664665',-14,-5,0,-13,14,-5);
      rect(-20,-4,41,2,'#ffdc9e');spark(0,-9,gold,3);halo(0,4,30,glow,.35);
      for(const s of [-1,1]){
        slab(s*27,13,5,4,['#dbb298','#937884','#564968']);
        oval(s*27,6,4,5,'#c0a29b');rect(s*27-2,2,4,2,cream);
        rect(s*34,-20,5,13,'#c64b5a');rect(s*34,-10,5,2,gold);
      }
      person(9,28,0,blue);person(15,27,1,rose);
    }
    function plaza(){
      for(const [r,c] of [[48,'#aa7e80'],[44,'#ecc192'],[41,'#775776'],[32,'#433e63']])oval(0,0,r,round(r/2),c);
      for(const s of [-1,1]){
        for(let i=0;i<4;i++)tree(s*(18+11*i),-25+i*5,7,i===1);
        bench(s*38,9);streetLamp(s*26,15,true);
        path('#bfa794',1,s*14,5,s*27,0,s*15,-6);
      }
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6;
        rect(34*Math.cos(a),16*Math.sin(a),2,1,'#ffa675');
      }
      slab(0,3,18,6,['#d9a786','#79617d','#5b4966']);
      slab(0,-4,12,30,['#79617d','#b27468','#734761']);
      for(const s of [-1,1]){
        rect(6*s-1,-25,3,20,'#422f53');rect(6*s,-23,1,15,glow);
      }
      slab(0,-32,16,5,['#966278','#efac72','#af6a69']);
      box(-14,-56,29,28,5,edge);box(-12,-54,25,24,4,'#885373');
      oval(0,-42,11,11,'#4e314f');oval(0,-42,9,9,'#ffe1a0');
      for(let i=0;i<4;i++)rect(7*Math.cos(i*Math.PI/2),-42+7*Math.sin(i*Math.PI/2),1,1,'#894b5d');
      poly(edge,-18,-54,0,-77,18,-54);
      poly('#367c88',-14,-56,0,-73,13,-56);poly('#1b475e',0,-73,13,-56,0,-56);
      rect(-16,-56,33,2,'#ecab73');light(0,-75,gold,11);lamp(0,-75,gold);
      halo(0,-42,25,glow,.45);person(-15,20,0,rose);person(17,10,1,blue);
    }
    function market(){
      ground('#4a415e');
      for(let k=0;k<40;k++){const [a,b]=iso(rand()*76-38,rand()*76-38);rect(a,b,3,1,k%2?'#5a4f6c':'#40385440');}
      // Eight stalls in two rows leave an aisle in the middle.
      const goods=[[rose,'#ffb85e'],['#8cc477','#5f9f58'],[glow,'#e2605a'],['#c9a5f0','#8f6bd0'],['#7fc0d8','#e6eef8'],['#ffd98a','#d98a4a'],['#ff9fc4','#e2788c'],['#8cc477','#e2605a']];
      const cloth=['#c94b56','#2c898c','#dc7048','#665ab6'];
      staged(add=>{
        for(const [u,v,s,p] of [[-37,-37,9],[37,-37,8,true],[-37,37,8,true]]){const [x,y]=iso(u,v);add(y,()=>tree(x,y,s,p));}
        for(const [row,v] of [[0,-26],[1,8]])for(let k=0;k<4;k++){
          const u=-34+k*18,c=cloth[(k+row*2)%4],[ga,gb]=goods[(k*3+row*5)%8],[,depth]=iso(u+15,v+13);
          add(depth,()=>{
            for(const [a,b] of [[u,v],[u+14,v]]){const [x,y]=iso(a,b);rect(x,y-17,1,17,edge);}
            block(u,v+3,0,14,9,6,['#8a5a5c','#a4604f','#6f3f48']);
            // Crates of fruit on a sloping counter.
            for(let m=0;m<3;m++)for(let n=0;n<7;n++){const [x,y]=iso(u+1+m*4.5+n%3*1.3,v+6+Math.floor(n/3)*2,7);rect(x,y-1,2,2,(m+n)%2?ga:gb);}
            const [px,py]=iso(u+7,v+2,3);rect(px-1,py-9,4,6,['#7fc0d8','#ffd16a','#8fd0a8'][k%3]);rect(px,py-12,3,3,'#ffbe8a');rect(px-1,py-13,5,2,edge);
            for(const [a,b] of [[u,v+13],[u+14,v+13]]){const [x,y]=iso(a,b);rect(x,y-14,1,14,edge);}
            // Striped canvas falls towards the customers.
            for(let a=-1;a<=15;a++){
              const s=Math.floor((a+1)/3)%2;
              for(let b=0;b<=14;b++){const [x,y]=iso(u+a,v+b,19-b*.36);rect(x,y,1,2,s?'#fff0d6':c);}
              const [x,y]=iso(u+a,v+15,13);rect(x,y,1,s?2:3,s?'#d9c3ae':'#00000040');rect(x,y,1,2,s?'#e3cdb8':c);
            }
            seam(edge,1,[u-1,v,20],[u+15,v,20]);
            const [x,y]=iso(u+7,v+10,8);halo(x,y,17,glow,.3);
          });
        }
        for(const [u,v,c] of [[-20,-4,'#7fc0d8'],[-14,-6,rose],[4,-5,'#ffd16a'],[22,-3,'#8fd0a8'],[-6,31,'#c9a5f0'],[16,30,cream],[28,33,blue]]){const [x,y]=iso(u,v);add(y,()=>person(x,y,0,c));}
        for(const [u,v] of [[38,-2],[-38,2]]){const [x,y]=iso(u,v);add(y,()=>{rect(x-1,y-32,2,33,edge);rect(x,y-31,1,31,'#8c7f9c');});}
      });
      // One garland runs along the aisle between two poles.
      const [ax,ay]=iso(-38,2,32),[bx,by]=iso(38,-2,32);
      for(let k=0;k<=12;k++){
        const q=k/12,p=(k+1)/12,sag=n=>round(34*n*(1-n));
        if(k<12)line(ax+(bx-ax)*q,ay+(by-ay)*q+sag(q),ax+(bx-ax)*p,ay+(by-ay)*p+sag(p),edge);
        if(k&&k<12){const u=round(ax+(bx-ax)*q),v=round(ay+(by-ay)*q+sag(q))+2;light(u,v,[rose,gold,'#7fe0d0'][k%3],6);if(k%3===0)lamp(u,v,glow);}
      }
    }
    function glass(){
      ground('#2f505f');grass(rand,60);
      face('#17363f',[12,11],[41,11],[41,25],[12,25]);face('#86707a',[12,12],[41,12],[41,24],[12,24]);
      for(let k=0;k<16;k++){const [a,b]=iso(18+rand()*21,13+rand()*9);rect(a,b,2,1,'#a48d90');}
      staged(add=>{
        for(const [u,v,s,p] of [[-37,-37,9],[-37,-14,8,true],[-14,-37,8],[37,-37,8,true],[-37,37,9]]){const [a,b]=iso(u,v);add(b,()=>tree(a,b,s,p));}
        for(const [u,v,p] of [[29,30,true],[14,36,false],[37,34,false],[-24,36,true],[38,-20,false]]){const [a,b]=iso(u,v);add(b,()=>bush(a,b,5,p));}
        // Three glass domes on one stone ring. Every house has its own plants.
        const dome=(u,v,r,plants)=>{
          const d=round(r*.46),wide=j=>round(Math.sqrt(r*r-j*j));
          oval(u,v+1,r+4,d+3,edge);oval(u,v-1,r+3,d+2,'#4f6f84');oval(u,v-2,r+2,d+1,'#a9b7bd');
          oval(u,v-4,r+1,d+1,edge);for(let j=0;j<=r+1;j++){const w=round(Math.sqrt((r+1)**2-j*j));rect(u-w,v-4-j,2*w+1,1,edge);}
          oval(u,v-4,r,d,'#1f5560');
          for(let j=0;j<=r;j++)rect(u-wide(j),v-4-j,2*wide(j)+1,1,j>r*.62?'#3a8a8d':'#2b6f79');
          halo(u,v-r*.45,r,'#8dffb8',.42);
          plants(u,v-4);
          // Glazing bars run from the ring to the crown.
          for(const f of [-.94,-.5,.12,.68]){
            let px,py;
            for(let k=0;k<=9;k++){
              const q=k/9*Math.PI/2,a=round(u+r*f*Math.cos(q)),b=round(v-4+d*Math.sqrt(1-f*f)*Math.cos(q)-r*Math.sin(q));
              if(k)line(px,py,a,b,'#9fe3cfb0');px=a;py=b;
            }
          }
          for(let k=0;k<=16;k++){const q=k/16*Math.PI;rect(u+Math.cos(q)*r*.86,v-4-r*.5+Math.sin(q)*d*.86,2,1,'#9fe3cf80');}
          rect(u-round(r*.6),v-4-round(r*.62),round(r*.3),2,'#e4fff0c0');rect(u-round(r*.68),v-4-round(r*.5),2,3,'#e4fff080');
          rect(u-1,v-6-r,3,3,edge);rect(u,v-6-r,1,2,'#ffe89b');
        };
        const leaf=(u,v,c)=>{oval(u,v,2,1,c);};
        add(-9,()=>dome(-24,-4,14,(u,v)=>{
          line(u+1,v+3,u-1,v-6,'#7c5a52',2);
          for(const [a,b] of [[-6,-3],[5,-4],[-3,-7],[4,-8],[-7,1],[7,0]])line(u-1,v-6,u-1+a,v-6+b*.7,'#7fd694');
        }));
        add(-8,()=>dome(24,-4,14,(u,v)=>{
          for(let n=0;n<3;n++)for(let k=0;k<5;k++){rect(u-9+k*4+n,v-4+n*3,2,2,'#4fae78');rect(u-9+k*4+n,v-5+n*3,1,1,['#ffd98a','#ff9fb4','#fff0d0'][n]);}
        }));
        add(4,()=>dome(0,6,21,(u,v)=>{
          // A lemon tree between ferns, under one warm lamp.
          rect(u+5,v-9,2,13,'#7c5a52');oval(u+6,v-11,7,5,'#256b52');oval(u+4,v-12,5,3,'#4fae78');
          for(const [a,b] of [[2,-10],[6,-8],[9,-12],[5,-14]])rect(u+a,v+b,2,2,'#ffe07a');
          for(const [a,b] of [[-12,2],[-7,5],[-15,-1],[12,3],[0,6]])for(const k of [-3,0,3])line(u+a,v+b,u+a+k,v+b-5+Math.abs(k)*.6,'#5fc487');
          leaf(u-9,v-4,'#e8788f');leaf(u-6,v-6,'#ffb0bd');rect(u-8,v-3,1,6,'#4fae78');
          rect(u-5,v-17,1,5,edge);rect(u-6,v-12,3,2,'#ffe89b');halo(u-5,v-10,9,'#ffd98a',.6);
        }));
        add(19,()=>{const y=18;box(-6,y-13,13,14,2,edge);rect(-4,y-11,9,12,'#ffe3a0');rect(0,y-11,1,12,'#7d6a62');rect(-7,y-14,15,2,'#a9b7bd');halo(0,y-4,16,glow,.45);});
        {const [a,b]=iso(34,5);add(b,()=>seat(a,b,true));}
        {const [a,b]=iso(33,18);add(b,()=>{person(a,b,0,rose);person(a+4,b+2,0,'#7fc0d8');});}
      });
      lamp(0,-21,cream);
    }
    // Three sports grounds. Their players move, so animate() paints them.
    function court(game){
      const turf={basketball:['#294c63','#995b6f','#b26d78'],football:['#24505a','#2f7a58','#378763'],tennis:['#3a4a6c','#3f7f8f','#d0785c']}[game];
      ground(turf[0]);
      const line2=(...p)=>seam('#f2e0cc',1,...p);
      face(edge,[-37,-23],[37,-23],[37,23],[-37,23]);face('#c9b3ad',[-36,-22],[36,-22],[36,22],[-36,22]);
      if(game==='football')for(let k=0;k<8;k++)face(turf[k%2?1:2],[-35+k*8.75,-21],[-26.25+k*8.75,-21],[-26.25+k*8.75,21],[-35+k*8.75,21]);
      else face(turf[1],[-35,-21],[35,-21],[35,21],[-35,21]);
      if(game==='tennis')face(turf[2],[-26,-13],[26,-13],[26,13],[-26,13]);
      if(game==='basketball')for(const s of [-1,1])face('#438199',[s*34,-7],[s*21,-7],[s*21,7],[s*34,7]);
      if(game==='tennis'){line2([-26,-13],[26,-13],[26,13],[-26,13],[-26,-13]);line2([-14,-13],[-14,13]);line2([14,-13],[14,13]);line2([-14,0],[14,0]);}
      else{
        line2([-34,-20],[34,-20],[34,20],[-34,20],[-34,-20]);line2([0,-20],[0,20]);oval(0,0,12,6,'#f2e0cc');oval(0,0,11,5,game==='basketball'?turf[1]:turf[2]);
        line(0,0,0,0,'#f2e0cc');const [a,b]=iso(0,-6),[c,d]=iso(0,6);line(a,b,c,d,'#f2e0cc');
        const w=game==='basketball'?7:11,l=game==='basketball'?21:26;for(const s of [-1,1])line2([s*34,-w],[s*l,-w],[s*l,w],[s*34,w]);
      }
      staged(add=>{
        for(const [u,v,s,p] of [[-37,-37,9],[-20,-38,8,true],[-3,-38,8],[14,-38,9,true],[37,-37,8],[-37,36,8,true]]){const [x,y]=iso(u,v);add(y,()=>tree(x,y,s,p));}
        for(const s of [-1,1]){
          const u=s*36,[,d]=iso(u,4);
          if(game==='basketball')add(d,()=>{
            // Post outside the line, board above it and the ring facing the court.
            const [x,y]=iso(u,0),[a,b]=iso(u-s*4,0);
            rect(x-1,y-20,3,21,edge);rect(x,y-20,1,20,'#8c7f9c');
            face(edge,[u-s*2,-6,14],[u-s*2,6,14],[u-s*2,6,25],[u-s*2,-6,25]);face('#fff0dc',[u-s*2,-5,15],[u-s*2,5,15],[u-s*2,5,24],[u-s*2,-5,24]);
            if(s<0)seam('#e2605a',1,[u+2,-2,17],[u+2,2,17],[u+2,2,21],[u+2,-2,21],[u+2,-2,17]);
            oval(a-s,b-15,4,2,'#ff813e');oval(a-s,b-15,2,1,s<0?'#fff0dc':'#995b6f');
            for(const k of [-3,-1,1,3])line(a-s+k,b-14,a-s+round(k*.5),b-9,'#ffffff99');
          });
          if(game==='football')add(d,()=>{
            const p=s*34,q=s*39;
            for(let k=-6;k<=6;k+=2)seam('#ffffff66',1,[p,k,10],[q,k,0]);for(let k=0;k<=10;k+=3)seam('#ffffff55',1,[p+s*k*.5,-7,10-k],[p+s*k*.5,7,10-k]);
            seam(paper,2,[p,-7,0],[p,-7,10],[p,7,10],[p,7,0]);
          });
        }
        if(game==='tennis')add(8,()=>{
          face('#1d2946b0',[0,-15,0],[0,15,0],[0,15,7],[0,-15,7]);for(let k=-14;k<15;k+=2)seam('#ffffff33',1,[0,k,0],[0,k,7]);
          seam(paper,2,[0,-15,7],[0,15,7]);for(const v of [-16,16]){const [x,y]=iso(0,v);rect(x-1,y-9,2,10,edge);}
          const [x,y]=iso(0,19);rect(x-1,y-15,1,15,edge);rect(x+5,y-13,1,15,edge);rect(x-2,y-16,9,3,'#d98a4a');rect(x+1,y-21,4,5,'#7fc0d8');rect(x+1,y-24,3,3,'#ffbe8a');
        });
        // Floodlights and a bench for the substitutes.
        for(const [u,v] of [[-37,-27],[37,-27]]){const [x,y]=iso(u,v);add(y,()=>{rect(x-1,y-38,2,39,edge);rect(x,y-37,1,37,'#8c7f9c');rect(x-5,y-42,11,5,edge);for(const k of [-4,0,3])rect(x+k,y-41,3,3,cream);halo(x,y-39,20,blue,.4);});}
        for(const [u,v,flip] of [[-14,30,false],[12,30,false]]){const [x,y]=iso(u,v);add(y,()=>seat(x,y,flip));}
        for(const [u,v,c] of [[-22,30,rose],[4,31,'#ffd16a'],[22,32,blue]]){const [x,y]=iso(u,v);add(y,()=>person(x,y,0,c));}
        for(const [u,v,p] of [[37,34,false],[24,37,true],[37,20,true]]){const [x,y]=iso(u,v);add(y,()=>bush(x,y,5,p));}
      });
    }
    function row(){
      ground('#4a4c6b');
      for(const [i,a] of [-1,0,1].entries()){
        const u=a*30,v=a*15,h=22+round(rand()*15),r=26;
        const wall=['#824f65','#886051','#566384'][i];
        slab(u,v,r,h,['#686687',wall,'#363454']);
        for(let j=0;j<2;j++)CityPaint.windowRow(u,v-h+3+j*7,r,4,4,[glow,'#292f53',cream],rand);
        slab(u,v-h,r+1,3,['#8982a1','#564f68','#363554']);
        CityPaint.roofVent(u-3,v-h-4,5);
        for(let k=0;k<5;k++){
          const b=v-4+2*k;
          rect(u-22+4*k,b,4,5,k===2?glow:'#56384c');
          rect(u-23+4*k,b-4,5,6,k%2?'#b64a68':'#f9c692');
        }
        lamp(u-13,v+5,glow);
      }
      tree(-66,1,8);tree(62,-2,8,true);person(-8,21,1,rose);
    }
    at(x,y,()=>({garden,museum,plaza,market,glass,row,depot,works,basketball:court,football:court,tennis:court,
      gazebo:square,fountain:square,oak:square}[kind](kind)));
  }
  // Sports grounds. Passes are measured between the players where they stand now,
  // so the ball always leaves from one of them and reaches the next.
  function play(game,t){
    const {iso,edge,person}=CityPaint,teams=['#ffe3a4','#63c2dc'],list=[];
    const man=(u,v,coat,leap=0,arm=false)=>list.push([...iso(u,v),coat,leap,arm]);
    let ball;
    if(game==='tennis'){
      // After a hit the player drifts back to the middle, then runs to the next ball.
      const n=Math.floor(t/1500),p=t/1500-n,s=n%2?-1:1,aim=k=>9*Math.sin(k*2.4),rest=aim(n-1)*.5;
      man(-s*27,aim(n)*(1-.5*p),teams[s>0?1:0],0,p<.16);
      man(s*27,rest+(aim(n+1)-rest)*Math.min(1,p*1.25),teams[s>0?0:1],0,p>.86);
      ball=[s*48*(p-.5),aim(n)+(aim(n+1)-aim(n))*p,6+34*p*(1-p),'#e6f27a'];
    }else{
      const hoop=game==='basketball',home=hoop?[[-16,-9],[4,10],[19,-7]]:[[-20,8],[-3,-12],[14,9]];
      const [A,B,C]=home.map(([u,v],i)=>[u+4*Math.sin(t/900+i*2.1),v+3*Math.cos(t/1125+i*1.7)]);
      const K=hoop?[25+2*Math.sin(t/800),7]:[31,4*Math.sin(t/700)],ring=[31,0],floor=[30,1];
      // From, to, duration, arc, height at both ends.
      const steps=hoop?[[A,A,500],[A,B,900,4,7,7],[B,B,500],[B,C,900,4,7,7],[C,C,300],[C,ring,900,12,8,17],
        [ring,floor,260,0,17,1],[floor,K,400,4,1,7],[K,K,600],[K,A,1500,16,7,7]]:
        [[A,A,300],[A,B,1000,1],[B,B,300],[B,C,1000,1],[C,C,250],[C,K,650,3,0,4],[K,K,900,0,5,5],[K,A,1700,20,5,0]];
      let time=t%steps.reduce((sum,q)=>sum+q[2],0),n=0;
      while(time>=steps[n][2])time-=steps[n++][2];
      const [from,to,span,arc=0,low=0,high=0]=steps[n],p=time/span,shot=hoop&&n===5&&p<.4;
      for(const [i,[u,v]] of [A,B,C].entries()){
        man(u,v,teams[0],i===2&&shot?round(5*Math.sin(p/.4*Math.PI)):0,hoop&&from===[A,B,C][i]);
        man(u+7+2*Math.sin(t/640+i),v-6+2*Math.cos(t/770+i),teams[1]);
      }
      man(...K,hoop?teams[0]:'#ff8d6f',0,from===K);
      const z=from===to&&hoop?7*Math.abs(Math.cos(p*Math.PI*2)):low+(high-low)*p+4*arc*p*(1-p);
      ball=[from[0]+(to[0]-from[0])*p,from[1]+(to[1]-from[1])*p,z,hoop?'#ff813e':'#fff7e0'];
    }
    list.sort((a,b)=>a[1]-b[1]).forEach(([a,b,coat,leap,arm])=>{
      oval(a,b,3,1,'#11193166');person(a,b-leap,t*1.7+a*31,coat);
      if(!arm)return;
      rect(a+2,b-leap-7,3,1,'#ffbe8a');if(game==='tennis')oval(a+5,b-leap-8,2,2,'#f2e0cc');
    });
    const [u,v,z,c]=ball,[a,b]=iso(u,v);
    rect(a-1,b,3,1,'#11193180');oval(a,round(b-z)-2,2,2,edge);rect(a-1,round(b-z)-3,3,3,c);
  }
  // Moving details of an ordinary lot, painted over the cached map.
  const lively=new Set(['basketball','football','tennis','garden','gazebo','fountain','oak','works']);
  function animate(kind,x,y,t){
    if(kind==='basketball'||kind==='football'||kind==='tennis'){at(x,y,()=>play(kind,t));return;}
    const glow=(u,v,c,r,power)=>{ctx.save();ctx.globalAlpha*=power;CityPaint.light(u,v,c,r);ctx.restore();};
    at(x,y,()=>{
      if(kind==='works'){
        // Somebody is welding behind the open gate.
        const q=t%6400;
        if(q>2600||q>1100&&q<1500||reduced.matches)return;
        const [u,v]=CityPaint.iso(-24,3,3),on=Math.sin(t/31)+Math.sin(t/17)>-.3;
        if(on)glow(u,v,'#9fe4ff',15,.9);
        for(let k=0;k<4;k++){const p=(t/420+k/4)%1;rect(u+(k%2?1:-1)*(1+k)*p*3,v-4*p*(1-p)*(5+k)+p*4,1,1,k%2?'#fff3c4':'#ffc46b');}
        return;
      }
      if(kind==='fountain')Pastimes.jets(0,-13,t,12,9,7);
      if(kind==='gazebo')Pastimes.notes(5,-36,t,7);
      if(kind==='oak')for(let k=0;k<13;k++){
        const a=k*2.4,r=3+k*.95;
        glow(round(r*Math.cos(a)),round(-24+r*.8*Math.sin(a)),['#ffd16a','#ff9fc4','#8fe6d8'][k%3],5,.55+.45*Math.sin(t/900+k*1.9));
      }
      // Fireflies wander over the grass and fade in and out.
      for(let k=0;k<6;k++){
        const power=Math.sin(t/820+k*1.9);
        if(power<.1)continue;
        glow(round(44*Math.sin(k*2.2+t/6100)),round(6+18*Math.sin(k*1.3+t/4700)),kind==='garden'?'#d9f58c':'#fdda83',6,Math.min(1,power*1.5));
      }
    });
  }
  return {site,draw,animate,lively,sites};
})();
if(typeof module!=='undefined')module.exports=Districts;
