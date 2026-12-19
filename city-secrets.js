'use strict';

// Secret spots use the same world coordinates as the art, even after a resize.
const CitySecrets=(()=>{
  const taps=new Map();
  // Each attraction shares one plot definition with its drawing and its hit area.
  const sites={
    wide:[[-1,-1],[-2,-2],[-2,0],[0,2],[1,-1],[2,0],[-1,3,0,-7]],
    square:[[1,-1],[-1,-1,0,-20],[1,3],[-1,3],[2,-2],[2,0],[0,4,0,-40]],
    narrow:[[2,-2],[-1,-3],[-2,2],[0,4],[-2,0],[2,0],[2,2]]
  };
  const attractions=[
    ['light','Прожектор',55,42,38],['cinema','Кинотеатр',35,58,36],
    ['pool','Фонтан',9,50,42],['coffee','Кафе 24/7',24,60,55],
    ['pizza','Пиццерия',24,46,36],['vinyl','Магазин пластинок',25,46,38],
    ['press','Газетный киоск',21,46,36]
  ];
  function places(l){
    const {ox,oy,pitch:p,plan,width,bridgeX:bx,bridgeY:by}=l;
    const list=sites[plan].map(([i,j,dx=0,dy=0],k)=>{
      const [id,name,offset,w,h]=attractions[k];
      const x=Math.max(31,Math.min(width-31,ox+i*p+dx)),base=oy+j*p/2+dy;
      return {id,name,i,j,width,x,y:base-offset,base,w,h};
    });
    list.push({id:'bridge',name:'Мост',x:bx,y:by,left:bx+3,top:by-35,w:Math.min(119,width-bx-4),h:82});
    return list;
  }
  function bounds(p,l){
    const x=p.left??p.x-p.w/2,y=p.top??p.y-p.h/2;
    return [x/l.scale,y/l.scale,p.w/l.scale,(Math.min(l.bottom-1,y+p.h)-y)/l.scale];
  }
  function controls(l){
    for(const p of places(l)){
      const [x,y,w,h]=bounds(p,l);
      target('secret-'+p.id,p.name+' · секрет города',x,y,w,h);
    }
  }
  function activate(id){
    const key=id.slice(7),old=taps.get(key);
    if(old?.count===3&&clock-old.at<3400)return;
    const count=old&&clock-old.at<2400?(old.count%3)+1:1;
    taps.set(key,{count,at:clock});dirty=true;
    const note={light:60,cinema:67,bridge:65,coffee:72,pool:69,vinyl:62,pizza:52,press:74}[key];
    const f=tuneHz(note+[0,4,7][count-1]);
    audio.tone(f,f*1.01,.28,.123,0,'triangle');
    audio.tone(f*2,f*2,.16,.036,.04);
    if(count<3)return;
    const message={light:'В небе зажёгся знак босса!',cinema:'Премьера! Праздничный салют!',
      bridge:'Кот-курьер на бумажном самолёте!',pool:'Золотая рыбка вылетела из фонтана!',coffee:'Первый кофе на орбите!',
      pizza:'Межгалактическая доставка пиццы!',vinyl:'Винил! Весь квартал танцует.',press:'Новости разлетелись по городу!'};
    live.textContent=message[key];
    if(key==='bridge'||key==='coffee')audio.tone(380,1990,.94,.12,.14,'noise');
    if(key==='light')audio.tone(164,329,.83,.135,.07,'triangle');
    if(key==='cinema')for(let i=0;i<3;i++)audio.tone(1600,140,.52,.14,.35+i*.49,'noise');
    if(key==='pizza'){
      audio.tone(105,834,1.15,.095,.61,'sine');audio.tone(705,180,.88,.083,2.1,'triangle');
    }
    if(key==='press')for(let j=0;j<5;j++)audio.tone(670,2120,.24,.06,.18*j,'noise');
    if(key==='vinyl'){
      [0,7,12,10,7,3,5,7].forEach((d,i)=>{
        const hz=tuneHz(note+d);
        audio.tone(hz,hz,.22,.113,.375*i,'triangle');
        audio.tone(hz/4,hz/4,.33,.174,.375*i,'sine');
      });
      return;
    }
    const run=key==='pool'?[0,4,7,11,14,11,7,4]:[0,4,7,12];
    run.forEach((d,i)=>audio.tone(tuneHz(note+d),tuneHz(note+d),.31,.08,.13+i*.094));
  }
  function kiosk(spot){
    const {id,x,base:y}=spot;
    if(id==='light')return;
    const record=id==='vinyl',pizza=id==='pizza',c=record?'#ff89dd':pizza?'#ff8646':'#6edff1';
    const radius=id==='vinyl'?43:40;
    CityPaint.diamond(x,y+2,radius+3,'#1e2743');
    CityPaint.diamond(x,y,radius+2,'#647299');
    CityPaint.diamond(x,y,radius,'#414d74');
    const side=x<65?1:x>spot.width-65?-1:0;
    for(const s of [-1,1]){
      if(s===-side)continue;
      CityPaint.tree(x+s*37,y-8,7,record);
      CityPaint.tree(x+s*49,y-3,6);
      CityPaint.streetLamp(x+s*33,y+13,!!pizza);
      rect(x+s*32-4,y+9,10,3,'#222138');
      rect(x+s*32-4,y+7,10,2,'#b57d6b');
    }
    CityPaint.halo(x,y+12,32,c,.27,.56);
    at(x,y,()=>{
      CityPaint.slab(0,0,26,16,['#78588a','#674f74','#40365b']);
      for(const s of [-1,1])for(let j=0;j<3;j++){
        const u=s*(6+7*j),v=-4-j*3;
        rect(u-3,v,6,10,ink);rect(u-2,v+1,4,7,j===1?paper:c);
        rect(u-2,v+5,4,2,'#5c5374');
      }
      CityPaint.ribbon(0,-15,27,c,2);
      CityPaint.diamond(0,-17,23,'#323455');
      if(pizza){
        poly(ink,-17,-29,-5,-42,18,-36,3,-9);
        poly(gold,-14,-29,-4,-39,14,-34,2,-13);
        path('#ff7736',4,-13,-28,-5,-38,14,-33);
        for(const [u,v] of [[0,-30],[7,-29],[1,-22]])oval(u,v,3,3,'#ec3c3e');
      }else if(record){
        oval(0,-26,17,17,ink);oval(0,-26,15,15,c);oval(0,-26,13,13,'#302253');
        oval(0,-26,5,5,'#ff4778');oval(0,-26,2,2,paper);
        path(paper,2,-11,-27,-10,-32,-6,-36);path('#68fbfa',2,11,-25,10,-20,6,-17);
      }else{
        box(-20,-34,41,24,3,ink);box(-18,-32,37,20,2,paper);
        rect(-16,-30,33,3,'#d75253');rect(-16,-25,12,10,'#437bc1');
        for(let j=0;j<4;j++)rect(-2,-25+3*j,j===3?12:17,1,ink);
      }
      CityPaint.halo(0,-24,32,c,.46);
    });
  }
  function fixture(l){
    const {x,y}=places(l).find(p=>p.id==='light');
    CityPaint.tower(x,y+55,21,44,rng(661),false);
    CityPaint.ribbon(x,y+14,21,'#f1b061');
    CityPaint.slab(x,y+11,11,4,['#8c8aa4','#574b77','#38395b']);
    rect(x-2,y,5,9,ink);
    poly(ink,x-13,y-2,x-6,y-11,x+10,y-1,x+4,y+7);
    poly('#8d8ba3',x-10,y-2,x-5,y-9,x+8,y-1,x+3,y+5);
    line(x-4,y-6,x+6,y,'#c2cadd',2);
    line(x-11,y-3,x-6,y-10,gold,3);line(x-12,y-3,x-7,y-10,paper,2);
    CityPaint.halo(x-8,y-7,19,'#ffcd75',.83);
  }
  function beam(x,y,t,l){
    const reach=Math.min(1,t/510);
    const wide=l.plan==='wide',dest=wide?Math.max(l.scale*181+42,x-148):x-105;
    const u=round(x+(dest-x)*reach+Math.sin(t/440)*6);
    const top=wide?38:Math.max(51*l.scale+20,y-100);
    const v=round(y+(top-y)*reach);
    const strength=Math.min(1,t/400);
    poly('#fff09737',x-8,y-5,u-29,v+16,u+17,v-18,x-6,y-9);
    poly('#fffad523',x-10,y-5,u-16,v+11,u+7,v-16,x-6,y-8);
    at(u,v,()=>{
      CityPaint.halo(0,0,75,'#ffcd4e',.89);
      if(strength<.6)return;
      oval(0,0,32,22,'#ffc255');oval(0,0,30,20,'#fff59e');oval(0,0,28,18,'#ffe382');
      // Glasses and the director's unmistakable moustache.
      rect(-17,-7,35,3,ink);
      both(()=>{
        box(-19,-9,17,11,3,ink);box(-16,-7,11,7,2,'#ffe382');
        rect(-13,-6,4,6,ink);
        poly(ink,0,5,-7,1,-15,7,-21,6,-16,11,-8,12,0,9);
        line(-17,-12,-4,-8,ink,2);
      });
      spark(19,-8,paper,4);
    });
  }
  let sprite;
  function angled(x,y,angle,paint){
    if(!sprite){sprite=document.createElement('canvas');sprite.width=sprite.height=72;}
    const scene=ctx;ctx=sprite.getContext('2d');ctx.clearRect(0,0,72,72);
    at(36,36,paint);
    ctx=scene;at(x,y,()=>{ctx.rotate(angle);ctx.imageSmoothingEnabled=false;ctx.drawImage(sprite,-36,-36);});
  }
  function courier(x,y,t,l){
    // A paper glider catches an updraft off the bridge and banks across town.
    const a=Math.min(1,t/3160);
    const u=x+44-(x+105)*a,v=y-27-127*Math.sin(a*Math.PI)-55*a;
    for(let j=1;j<29;j++){
      const lag=a-j*.008;if(lag<0)continue;
      const px=x+44-(x+105)*lag,py=y-27-127*Math.sin(lag*Math.PI)-55*lag;
      rect(px,py+4+j*.24,3,1,j%3?'#ffcf78ab':'#f7ffda');
      if(j%7===0)spark(px+3,py+9,gold,1);
    }
    angled(u,v,.28*Math.cos(a*Math.PI),()=>{
      poly(ink,-32,0,22,-12,18,8,0,14);
      poly('#bed7fa',-28,0,20,-10,12,6,1,11);
      poly('#5874a9',-28,0,11,0,1,12);
      const flap=round(2*Math.sin(t/80));
      path(ink,5,7,-4,17,-1,24,-7,28,-6+flap);
      path('#ff953a',2,8,-4,18,0,25,-6,29,-5+flap);
      poly('#ff5247',4,-13,25,-21+flap,20,-15,30,-17,18,-10,3,-9);
      poly(ink,-13,-5,-13,-25,-5,-20,4,-20,12,-25,11,-6,6,-1,-6,-1);
      poly('#ffa440',-11,-6,-11,-21,-5,-17,4,-17,10,-21,9,-6,5,-3,-5,-3);
      box(-14,-16,23,9,3,ink);rect(-11,-14,6,5,'#66e8ee');rect(-2,-14,8,5,'#66e8ee');
      rect(-10,-14,3,2,paper);rect(0,-14,3,2,paper);
      box(-7,-8,9,5,2,paper);rect(-4,-8,3,2,ink);
      poly(ink,-32,0,26,-3,11,11);
      poly('#fffae1',-28,0,21,-1,10,8);line(10,8,20,0,'#f2ac62');
      box(-8,-4,6,6,2,'#ffb85e');box(3,-4,6,6,2,'#ffb85e');
    });
  }
  function show(x,y,t,l){
    const colors=['#ffc24e','#6af3ff','#fc6eac','#9affbc'];
    for(let i=0;i<6;i++){
      const dt=t-i*394;if(dt<0||dt>1050)continue;
      const a=dt/1050,wide=l.plan==='wide';
      const bx=wide?Math.max(l.scale*184+28,x+97)+i*25:x+52+i*28;
      const by=(wide?34:Math.max(54*l.scale+10,y-92))+(i%3)*18;
      const c=colors[i%4];
      if(a<.2){line(x,y,bx*(a*5)+x*(1-a*5),y+(by-y)*a*5,c);continue;}
      CityPaint.halo(bx,by,45,c,.8*(1-a));
      for(let k=0;k<23;k++){
        const r=(1-(1-a)**3)*(k%2?35:24),ang=k*2.4;
        const u=bx+r*Math.cos(ang),v=by+r*Math.sin(ang)+22*a*a;
        rect(u,v,2,2,c);if(k%4===0)spark(u,v,paper,2);
      }
    }
  }
  function fountain(x,y,t){
    for(let j=0;j<6;j++){
      const v=((t+180*j)%1010)/1010;
      for(const s of [-1,1])for(let k=0;k<14;k++){
        const a=v-.012*k;if(a<0)continue;
        rect(x+s*34*a,y+8-223*a*(1-a),2,3,k%2?'#93efff':'#fffdcf');
      }
    }
    const a=(t%1500)/1500;
    angled(x+50*a-25,y+7-358*a*(1-a),(a-.48)*2.65,()=>{
      CityPaint.halo(0,0,24,'#ffb549',.79);
      poly('#fe7935',-6,0,-17,-8,-15,0,-17,8);
      oval(0,0,10,7,ink);oval(0,0,9,6,gold);oval(4,-2,3,3,paper);rect(5,-3,2,3,ink);
      line(-4,-3,0,-3,'#ff8d49',2);spark(-4,5,paper,3);
    });
  }
  function liftoff(x,y,t){
    const p=t/3150,h=round(175*(1-(2*p-1)**2));
    at(x+round(Math.sin(p*11)*9),y-h,()=>{
      for(let j=0;j<8;j++){
        const d=((t/26+8*j)%52);
        oval(round(Math.sin(t/270+j*5)*d*.3),17+round(d),3+round(d/9),4,'#ffe7db76');
      }
      poly('#ff6b39',-11,8,0,32,11,8);poly('#fff8a5',-6,9,0,24,6,9);
      box(10,-10,14,18,4,ink);box(12,-8,10,14,3,paper);box(14,-6,6,9,1,ink);
      box(-16,-14,33,27,5,ink);box(-14,-12,29,22,4,paper);
      oval(0,-12,14,4,'#ad6860');oval(0,-12,12,3,'#522840');
      label('#1',0,-5,'#e84443',1.5,'center',.5);
    });
  }
  function saucer(x,y,t,l){
    const clamp=v=>Math.min(1,Math.max(0,v));
    const travel=(t<760?1-clamp(t/760):clamp((t-2220)/950));
    const side=x<l.width/2?1:-1;
    const lift=clamp((t-1020)/980),h=Math.min(95,y-36);
    const dx=round(side*travel*travel*190),dy=round(-h-travel*70+4*Math.sin(t/145));
    at(x,y,()=>{
      if(t>=760&&t<2220){
        const spread=round(25*Math.min(1,(t-760)/245,(2220-t)/240));
        poly('#70ffce66',-6,dy,6,dy,spread,6,-spread,6);
        CityPaint.halo(0,-2,30,'#53ffef',.77);
        for(let j=0;j<9;j++){
          const v=(t/23+j*13)%h;
          rect(Math.sin(j*3+t/260)*(1-v/h)*18,-v,2,2,'#dcfff5');
        }
        if(lift<1){
          const u=round(Math.sin(lift*10)*5),v=round(-9-lift*(h-8));
          poly(ink,u-14,v-6,u+13,v-6,u,v+12);
          poly(gold,u-10,v-4,u+9,v-4,u,v+9);
          rect(u-12,v-6,24,4,'#ff8241');oval(u-3,v,2,2,red);oval(u+4,v-1,2,2,red);
        }
      }
      at(dx,dy,()=>{
        oval(0,0,33,11,ink);oval(0,0,30,8,'#796aca');
        oval(0,-3,29,6,'#a590ff');oval(0,-7,16,15,ink);oval(0,-7,14,13,'#6debff');
        oval(-6,-14,4,2,paper);oval(1,-7,10,9,'#65ef84');
        for(const s of [-1,1])oval(1+s*4,-9,2,3,ink);
        oval(0,-1,31,6,ink);oval(0,-3,29,4,'#504fa1');
        for(let i=-2;i<=2;i++)CityPaint.light(11*i,1-i*i*.65,(i+Math.floor(t/170))%2?gold:mint,9);
      });
    });
  }
  function concert(x,y,t,l){
    const beat=t/375,amp=.55+.45*Math.cos(Math.PI*2*beat);
    const toward=x<l.width/2?1:-1;
    at(x,y,()=>{
      for(const [s,c] of [[-1,'#43fff2'],[1,'#ff69cc']]){
        const dx=round(46*Math.sin(beat*.82+s)+27*toward);
        poly(c+'47',s*15,12,dx-15,-93,dx+15,-93,s*18,12);
        CityPaint.halo(15*s,2,42,c,.6+amp*.42);
      }
      for(let j=-6;j<=6;j++){
        const h=round((3+2.5*Math.sin(beat*3+j))*amp+1);
        for(let k=0;k<h;k++)rect(j*5-2,35-3*k,4,2,[mint,mint,'#49cbff',gold,'#ff6589','#fc709a','#fd9ae9'][k]);
      }
      for(let i=0;i<6;i++){
        const p=(t+i*367)%1760/1760;
        const a=round(Math.sin(p*6+i*3.5)*22+toward*p*30),b=round(-14-p*78);
        const c=[gold,mint,'#ff9bd9'][i%3];
        oval(a,b,5,4,ink);oval(a,b,4,3,c);rect(a+2,b-13,2,13,c);rect(a+3,b-13,6,4,c);
      }
    });
  }
  function birds(x,y,t,l){
    const side=x>l.width/2?-1:1;
    for(let i=0;i<7;i++){
      const u=(t-i*154)/2080;
      if(u<0||u>1)continue;
      const a=round(u*(166+12*i)+Math.sin(u*10+i)*10),b=round((94+12*i)*Math.sin(u*2.13));
      const wing=round(Math.sin(t/88+i)*13);
      at(x+side*a,y-b,()=>{
        ctx.scale(side,1);ctx.globalAlpha*=Math.min(1,8*u,6-6*u);
        poly('#ffbb7b',-6,0,0,-wing-4,4,1);
        poly(ink,-16,-6,-6,-2,4,-2,9,-9,16,-6,10,-5,6,4,-3,6);
        poly(paper,-12,-4,1,0,9,-7,12,-6,9,-6,4,3,-3,4);
        poly(i%2?'#8cfafa':'#ff9799',-5,2,-15,wing-2,3,1);
        line(-5,2,-14,wing-2,paper);
        if(i%2)spark(-17,6,gold,2);
      });
    }
  }
  function draw(l){
    const handlers={bridge:courier,light:beam,cinema:show,pool:fountain,coffee:liftoff,pizza:saucer,vinyl:concert,press:birds};
    for(const p of places(l)){
      const item=taps.get(p.id),on=hover==='secret-'+p.id;
      const u=p.x+(p.id==='bridge'?26:0),v=p.y-(p.id==='bridge'?24:9);
      if(on&&!careerOpen)CityPaint.halo(u,v,32,'#ffef9c',.75);
      if(!item)continue;
      const {count,at}=item,dt=clock-at;
      if(dt>(count===3?3400:2400)){taps.delete(p.id);continue;}
      if(count<3){
        for(let k=0;k<3;k++){
          const px=u+(k-1)*10,py=v-21;
          oval(px,py,4,4,ink);oval(px,py,2,2,k<count?gold:'#65658a');
        }
        if(dt<420)spark(u,v,paper,reduced.matches?4:round(6*(1-dt/420)));
      }else{
        ctx.save();
        if(!reduced.matches)ctx.globalAlpha=Math.min(1,(3400-dt)/400);
        handlers[p.id](p.x,p.y,reduced.matches?1330:dt,l);
        ctx.restore();
      }
    }
  }
  return {places,bounds,controls,activate,kiosk,fixture,draw,active:()=>taps.size>0};
})();
if(typeof module!=='undefined')module.exports=CitySecrets;
