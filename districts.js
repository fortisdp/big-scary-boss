'use strict';

// Small civic landmarks occupy ordinary blocks. Only workplaces and secrets
// have hit areas. Keep the low roofs clear of the numbered office markers.
const Districts=(()=>{
  const sites={
    wide:{museum:[1,-3],plaza:[-1,-3],garden:[-3,3],market:[-4,2],glass:[-4,-2],court:[-3,-3]},
    square:{museum:[1,-3],plaza:[-1,-3],garden:[-3,3],market:[-2,4],glass:[-3,-1],court:[3,-3]},
    narrow:{museum:[1,-5],plaza:[0,-6],garden:[-1,-5],market:[-2,4],glass:[2,-4],court:[-2,-2]}
  };
  function site(plan,i,j){
    for(const [name,[a,b]] of Object.entries(sites[plan]))if(a===i&&b===j)return name;
    // Outlying districts repeat in small, staggered clusters.
    if(Math.abs(i)<4&&j>-5&&j<4)return null;
    const k=((i*7+j*11)%23+23)%23;
    if(k===2||k===11||k===18)return 'orchard';
    if(k===6||k===13)return 'depot';
    if(k===3||k===9||k===15||k===22)return 'row';
    if(k===4)return 'glass';
    return null;
  }
  function draw(kind,x,y,lights){
    const {diamond,slab,ribbon,tree,streetLamp,halo,edge,cream,light,person}=CityPaint;
    const glow='#ffb268',tile='#a78281',blue='#74d8f0',rose='#dc7181';
    const rand=rng(1907+Math.abs(x*7+y*11));
    const lamp=(u,v,c)=>lights.push([x+u,y+v,c]);
    function bench(a,b){
      path(edge,2,a-6,b-3,a-6,b,a+6,b+6,a+6,b+3);
      for(let i=0;i<3;i++)line(a-6,b-5+i*2,a+6,b+1+i*2,i===0?'#ecac7c':'#9a6263');
    }
    function ground(c){
      diamond(0,0,85,'#66698b');diamond(0,-1,81,c);
      for(const s of [-1,1]){
        line(0,37,72*s,1,'#9f96aa73');
        streetLamp(46*s,13,s<0);
      }
    }
    function garden(){
      ground('#1f5256');
      diamond(0,0,64,'#806c77');diamond(0,0,56,'#276361');
      for(const [x,y,r] of [[-13,6,24],[12,-6,23],[0,-1,20]]){
        oval(x,y,r+3,round(r*.45)+2,'#112f46');
        oval(x,y,r,round(r*.45),'#318391');
        oval(x+1,y+1,r-2,round(r*.4),'#235675');
      }
      for(let i=0;i<26;i++)rect(rand()*41-21,rand()*13-7,rand()*5+1,1,i%3?'#55b9bf':'#88efde');
      for(let i=-3;i<=3;i++)tree(i*15,-32+Math.abs(i)*7,10+round(rand()*4),i%3===0);
      // The arched footbridge is reflected in the two pools.
      for(let a=-17;a<=17;a++){
        const b=round(a/2-8+a*a/34);
        rect(a,b,1,8,'#ed9d66');rect(a,b+7,1,4,'#883d53');
        for(const v of [-5,2]){
          if((a+17)%5===0)rect(a,b+v,2,7,'#ae3d48');
          rect(a,b+v,1,2,'#fb6e54');
        }
      }
      for(const s of [-1,1]){
        tree(54*s,0,9);tree(35*s,17,8,true);
        light(17*s,8*s-5,glow,11);lamp(17*s,8*s-5,glow);
        for(let k=0;k<4;k++)oval(s*(15+rand()*8),-7*s+rand()*4,2,1,'#77aa78');
      }
      bench(-14,27);person(12,26,0,'#feae7c');
    }
    function orchard(){
      ground('#204c55');
      for(const s of [-1,1]){
        line(-57,-28*s,57,28*s,'#886f72',4);
        line(-57,-28*s,57,28*s,'#b4968c',1);
        for(let i=0;i<7;i++){
          const a=s*(54-i*6),b=-6-i*3;
          tree(a,b,7+round(rand()*5),rand()>.63);
          tree(s*(39-i*4),b+18,5+round(rand()*4));
        }
        bench(9*s,23);light(s*29,16,glow,10);
      }
      slab(0,0,16,4,['#ca9682','#816472','#634c69']);
      for(const s of [-1,1]){
        rect(12*s,-17,2,17,'#8c4751');rect(9*s,-14,2,10,glow);
        poly('#35436a',0,-29,21*s,-13,0,-8);
        path('#efa981',1,0,-8,17*s,-14,20*s,-16);
      }
      light(0,-7,gold,21);rect(0,-32,1,6,'#db9283');
    }
    function depot(){
      ground('#414966');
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
      at(22,-20,()=>{
        path(edge,3,-9,11,-8,-13,7,-13,9,11);
        line(-9,9,7,-9,'#957584',2);line(-9,-9,8,9,'#957584',2);
        rect(-12,-31,25,23,edge);rect(-10,-29,21,20,'#90546b');
        rect(-6,-29,4,19,'#d77871');rect(-11,-17,23,3,'#e6a379');
        poly('#313656',-15,-29,0,-38,15,-29);
        light(0,-38,rose,8);lamp(22,-58,rose);
      });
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
      ground('#524b6c');
      for(const [r,c] of [[61,'#77748c'],[55,'#595977'],[43,tile],[40,'#433e63']])diamond(0,0,r,c);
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
      path(edge,2,-1,-49,-1,-42,4,-40);
      poly(edge,-18,-54,0,-77,18,-54);
      poly('#367c88',-14,-56,0,-73,13,-56);poly('#1b475e',0,-73,13,-56,0,-56);
      rect(-16,-56,33,2,'#ecab73');light(0,-75,gold,11);lamp(0,-75,gold);
      halo(0,-42,25,glow,.45);person(-15,20,0,rose);person(17,10,1,blue);
    }
    function market(){
      ground('#4a415e');
      for(const s of [-1,1])tree(s*58,1,8);
      for(const [a,b,c] of [[0,-20,'#2c898c'],[-33,-2,'#b84b67'],[34,-2,'#dc7048'],[0,14,'#665ab6']]){
        box(a-19,b-20,39,24,3,edge);
        slab(a,b,16,10,['#6e5279','#89465b','#572e54']);
        rect(a-10,b-10,21,9,'#d28962');rect(a-4,b-10,9,7,'#8b5261');
        for(let i=-3;i<=3;i++){
          const u=a+i*5;
          rect(u-2,b-18,5,10,Math.abs(i)%2?c:'#efb78f');
          rect(u-2,b-9,5,3,Math.abs(i)%2?'#663950':'#c68679');
          oval(u,b,2,2,[rose,'#8cc477',glow][(i+3)%3]);
        }
        halo(a,b-4,22,glow,.25);person(a+13,b+7,0,blue);
      }
      for(const s of [-1,1])rect(s*47,-33,2,35,edge);
      for(let i=-47;i<=47;i++){
        const j=round(-20-i*i/165);
        rect(i,j,1,1,edge);
        if(i%9===0){light(i,j+2,i%2?rose:gold,8);lamp(i,j+2,glow);}
      }
    }
    function glass(){
      ground('#2f505f');
      for(const s of [-1,1]){
        tree(s*53,2,10,true);tree(s*40,12,8);tree(s*29,18,7);
      }
      slab(0,3,39,10,['#407f82','#345a78','#264861']);
      for(const s of [-1,1])for(let k=0;k<4;k++){
        const u=s*(6+k*9);
        rect(u-3,10-k*4.5,5,8,'#7ad8a3');
      }
      // Segmented greenhouses with a pink blossom lit from below.
      for(const [u,v,r] of [[-24,-8,15],[24,-8,15],[0,0,23]]){
        oval(u,v-8,r+2,r+1,edge);oval(u,v-8,r,r,'#327581');
        oval(u-2,v-10,r-3,r-2,'#489c9b');
        for(let j=0;j<=r;j++){
          const w=round(Math.sqrt(r*r-j*j));
          for(const f of [-.85,-.4,.4,.85])rect(u+w*f,v-8-j,1,1,'#a7e2c3');
        }
        for(const s of [-1,1]){
          oval(u+5*s,v-7,5,3,'#1e634e');oval(u+3*s,v-13,3,4,'#f887ac');
        }
        rect(u-1,v-14,3,4,'#fee795');oval(u,v-5,r,3,'#29446a');
        halo(u,v-10,r+6,'#65ffb5',.44);
      }
      box(-5,8,11,14,2,edge);rect(-3,10,7,11,'#ffe89b');
    }
    function court(){
      ground('#294c63');
      const p=(a,b)=>[a-b,(a+b)/2];
      const field=(a,b,c,d,color)=>poly(color,...p(a,b),...p(c,b),...p(c,d),...p(a,d));
      field(-39,-21,39,21,edge);field(-37,-19,37,19,'#e9af89');field(-36,-18,36,18,'#995b6f');
      for(const s of [-1,1]){
        field(36*s,-9,20*s,9,'#438199');
        const [u,v]=p(36*s,0);
        rect(u,v-20,2,20,edge);box(u-5,v-22,11,8,1,'#ead2ac');rect(u-3,v-20,7,4,'#975b68');
        oval(u-s*3,v-14,4,2,glow);
        tree(54*s,1,9);tree(21*s,-26,9,true);
        rect(38*s,-40,2,28,edge);rect(38*s-4,-42,10,4,cream);halo(38*s,-40,21,blue,.4);
      }
      line(...p(0,-18),...p(0,18),'#f6b690');oval(0,0,10,5,'#e6b282');oval(0,0,8,4,'#995b6f');
      person(0,3,0,cream);person(12,7,1,blue);oval(4,1,2,2,'#ff813e');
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
      tree(-52,1,9);tree(56,-1,8,true);person(-8,21,1,rose);
    }
    at(x,y,{garden,museum,plaza,market,glass,court,row,orchard,depot}[kind]);
  }
  return {site,draw,sites};
})();
if(typeof module!=='undefined')module.exports=Districts;
