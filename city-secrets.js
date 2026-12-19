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
    const margin=(l.padX||0)+31;
    const list=sites[plan].map(([i,j,dx=0,dy=0],k)=>{
      const [id,name,offset,w,h]=attractions[k];
      const x=Math.max(margin,Math.min(width-margin,ox+i*p+dx)),base=oy+j*p/2+dy;
      return {id,name,i,j,width,x,y:base-offset,base,w,h};
    });
    if(l.padX){
      const west=plan==='wide'?-4:-3,j=plan==='wide'?0:1;
      const step=plan==='narrow'?0:7;
      const wx=ox+west*p+step,wy=oy+j*p/2,ex=ox-west*p-step,ey=oy+(plan==='wide'?-2:-1)*p/2;
      list.push({id:'wheel',name:'Колесо обозрения',i:west,j,x:wx,base:wy,y:wy-41,w:72,h:76},
        {id:'stars',name:'Обсерватория',i:-west,j:plan==='wide'?-2:-1,x:ex,base:ey,y:ey-26,w:70,h:67});
    }
    list.push({id:'bridge',name:'Мост',x:bx,y:by,left:bx+3,top:by-35,w:Math.min(119,width-bx-4),h:82});
    return list;
  }
  function bounds(p,l,view){
    const x=p.left??p.x-p.w/2,y=p.top??p.y-p.h/2;
    const {scale,left,top}=view||{scale:l.scale,left:0,top:0};
    const a=Math.max(0,(x-left)/scale),b=Math.max(0,(y-top)/scale);
    const right=Math.min(view?l.viewWidth/l.scale:Infinity,(x+p.w-left)/scale);
    const bottom=Math.min(l.dock,(Math.min(l.bottom-1,y+p.h)-top)/scale);
    return [a,b,right-a,bottom-b];
  }
  function controls(l,view){
    for(const p of places(l)){
      const [x,y,w,h]=bounds(p,l,view);
      if(w<=0||h<=0)continue;
      target('secret-'+p.id,p.name+' · секрет города',x,y,w,h);
    }
  }
  function activate(id){
    const key=id.slice(7),old=taps.get(key);
    if(old?.count===3&&clock-old.at<3400)return;
    const count=old&&clock-old.at<2400?(old.count%3)+1:1;
    taps.set(key,{count,at:clock});dirty=true;
    const note={light:60,cinema:67,bridge:65,coffee:72,pool:69,vinyl:62,pizza:52,press:74,wheel:65,stars:72}[key];
    const f=tuneHz(note+[0,4,7][count-1]);
    audio.tone(f,f*1.01,.28,.123,0,'triangle');
    audio.tone(f*2,f*2,.16,.036,.04);
    if(count<3)return;
    const message={light:'В небе зажёгся знак босса!',cinema:'Премьера! Праздничный салют!',
      bridge:'Кот-курьер на бумажном самолёте!',pool:'Золотая рыбка вылетела из фонтана!',coffee:'Первый кофе на орбите!',
      pizza:'Межгалактическая доставка пиццы!',vinyl:'Винил! Весь квартал танцует.',press:'Новости разлетелись по городу!',
      wheel:'Над колесом взлетели воздушные шары!',stars:'На небе появилось созвездие Кота!'};
    live.textContent=message[key];
    if(key==='bridge'||key==='coffee')audio.tone(380,1990,.94,.12,.14,'noise');
    if(key==='light')audio.tone(164,329,.83,.135,.07,'triangle');
    if(key==='cinema')for(let i=0;i<3;i++)audio.tone(1600,140,.52,.14,.35+i*.49,'noise');
    if(key==='pizza'){
      audio.tone(105,834,1.15,.095,.61,'sine');audio.tone(705,180,.88,.083,2.1,'triangle');
    }
    if(key==='press')for(let j=0;j<5;j++)audio.tone(670,2120,.24,.06,.18*j,'noise');
    if(key==='stars'||key==='wheel'){
      const stars=key==='stars';
      const tune=stars?[0,7,12,14,16,19,24,19]:[0,4,7,12,9,7,4,2,0,4,7,12,16,12];
      tune.forEach((d,i)=>{
        const hz=tuneHz(note+d),delay=i*(stars?.18:.19);
        audio.tone(hz,hz,stars?.68:.28,stars?.08:.09,delay,stars?'sine':'triangle');
        if(!stars&&i%2===0)audio.tone(hz/4,hz/4,.31,.14,delay);
      });
      return;
    }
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
    if(id==='wheel'||id==='stars'){
      CityPaint.diamond(x,y,47,'#7486ad');CityPaint.diamond(x,y,44,'#294561');
      CityPaint.tree(x-37,y,7,true);CityPaint.tree(x+35,y-3,8);
      CityPaint.streetLamp(x+28,y+11,id==='wheel');
      CityPaint.streetLamp(x-28,y+11,id==='wheel');
      if(id==='wheel')CityPaint.slab(x,y+2,25,6,['#a3648e','#784777','#53375d']);
      return;
    }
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
    const wide=l.plan==='wide',dest=wide?Math.max(l.padX+l.scale*181+42,x-148):x-105;
    const u=round(x+(dest-x)*reach+Math.sin(t/440)*6);
    const top=wide?l.padY+38:Math.max(l.padY+51*l.scale+20,y-100);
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
      const bx=wide?Math.max(l.padX+l.scale*184+28,x+97)+i*25:x+52+i*28;
      const by=(wide?l.padY+34:Math.max(l.padY+54*l.scale+10,y-92))+(i%3)*18;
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
  // The cabins follow a tilted rim, but always hang vertically.
  function wheel(x,y,t,active){
    const bright=['#ff8382','#61efff','#ffcc64','#c093ff'];
    const spin=active?2*Math.PI*(1-Math.cos(Math.PI*Math.min(t/3200,1))):0;
    at(x,y,()=>{
      CityPaint.halo(0,0,53,active?'#ff738b':'#a761fc',active?.62:.32);
      for(const s of [-1,1]){
        line(s*19,38,0,0,ink,5);line(s*19,38,0,0,'#7290ba',3);
        line(s*19+1,38,1,0,'#ffcd8c');
      }
      const rim=(n,r=1)=>{
        const u=Math.PI*n/8+spin;
        return [round(29*r*Math.cos(u)),round((32*Math.sin(u)+6*Math.cos(u))*r)];
      };
      for(let k=0;k<16;k++){
        const [a,b]=rim(k),[c,d]=rim(k+1);
        line(a-3,b+1,c-3,d+1,'#382c5b',4);
        line(a,b,c,d,'#ec6695',3);line(a,b,c,d,'#ffba9f');
        line(...rim(k,.76),...rim(k+1,.76),'#9f86eb');
        if(k%2===0)line(0,0,a,b,'#a3aedb',1);
        if(active||k%4===0)CityPaint.light(a,b,bright[(k+Math.floor(t/135))%4],8);
      }
      for(let k=0;k<8;k++){
        const [a,b]=rim(2*k),c=bright[k%4];
        rect(a,b,1,4,ink);box(a-6,b+2,13,11,3,ink);
        box(a-4,b+3,9,8,2,c);rect(a-3,b+4,7,4,'#332958');
        rect(a-2,b+4,2,3,paper);rect(a+1,b+4,2,3,active?paper:c);
        if(active)CityPaint.halo(a,b+5,11,c,.7);
      }
      oval(0,0,9,9,ink);oval(0,0,7,7,'#eb507e');oval(0,0,5,5,gold);
      spark(0,0,paper,5);
      if(!active)return;
      for(let i=0;i<12;i++){
        const u=(t-132*i)/1800;
        if(u<0||u>1)continue;
        const a=round((i%2?-22:18)+u*(60+i*3)+10*Math.sin(i+u*8)),b=round(-8-u*(65+i*4));
        const c=bright[i%4];
        ctx.save();ctx.globalAlpha*=Math.min(1,u*6,(1-u)*6);
        line(a,b+4,a+2,b+15,'#ffe6be');
        oval(a,b,5,6,ink);oval(a,b-1,4,5,c);
        rect(a-2,b-4,2,3,paper);rect(a-1,b+5,3,2,c);
        if(i%3===0)spark(a-9,b+1,paper,3);
        ctx.restore();
      }
    });
  }
  function observatory(x,y,t,active,layout){
    at(x,y,()=>{
      CityPaint.slab(0,25,32,19,['#9196cf','#5c648f','#363669']);
      CityPaint.ribbon(0,8,32,'#72dbff',2);
      for(const s of [-1,1])for(let k=0;k<4;k++){
        const a=s*(6+7*k),b=24-3.5*k;
        rect(a-2,b,5,8,ink);rect(a-1,b+1,3,5,k%2?'#87dfff':paper);
      }
      oval(0,3,27,10,ink);oval(0,0,26,10,'#48c8f8');
      oval(0,-4,25,10,'#2c345d');
      for(let j=0;j<24;j++){
        const w=round(Math.sqrt(24*24-j*j));
        rect(-w,-5-j,2*w+1,1,'#576ca3');
        rect(-w+1,-5-j,round(w*1.35),1,'#8cb0dd');
        rect(-w+4,-5-j,round(w*.42),1,'#dae2ff');
        rect(round(-w*.35),-5-j,round(w*.58),1,'#25294e');
      }
      oval(0,-5,24,6,'#6575aa');
      poly(ink,-38,-30,-29,-41,5,-15,-4,-5);
      poly('#f4ab5c',-34,-30,-29,-37,1,-15,-4,-9);
      line(-29,-35,-2,-14,'#ffe2a1',2);
      line(-23,-31,-29,-23,'#885371',3);
      line(-14,-24,-20,-16,'#885371',3);
      line(-28,-41,-38,-29,ink,6);
      line(-28,-40,-37,-29,'#629bcf',4);
      line(-29,-40,-38,-29,'#7afaff',2);
      CityPaint.halo(-33,-34,active?32:14,'#6dfaff',active?.91:.49);
      if(!active)return;
      // Keep the cat under the header on short, wide screens.
      const dy=layout.plan==='wide'?Math.max(0,Math.min(30,round(37*CityCamera.view.scale+91-(y-CityCamera.view.top)))):0;
      ctx.translate(18,dy);
      // A shooting star draws a tiny cat constellation over the dome.
      const stars=[[-116,-59],[-125,-91],[-107,-80],[-81,-80],[-63,-91],[-72,-59],[-94,-49],[-116,-59]];
      const progress=Math.min(7,t/180);
      const [a,b]=stars[Math.floor(progress)];
      poly('#88ceff25',-52,-40-dy,-57,-30-dy,a-6,b+5,a+6,b-5);
      for(let i=0;i<progress;i++){
        const [u,v]=stars[i],[p,q]=stars[i+1],f=Math.min(1,progress-i);
        line(u,v,u+(p-u)*f,v+(q-v)*f,'#9cefff',2);
        CityPaint.light(u,v,'#50ffff',14);spark(u,v,paper,4);
      }
      if(progress===7){
        for(const s of [-1,1]){
          const u=-94+s*10;
          if(t>1730&&t<2170&&s===1)line(u-3,-67,u+3,-67,paper,2);
          else oval(u,-67,2,4,paper);
          line(-94,-60,-94+s*3,-63,'#ff92bc',2);
          for(let k=0;k<2;k++)line(-94+s*16,-62+k*3,-94+s*33,-64+8*k,'#adceff');
        }
      }
      for(let i=0;i<9;i++){
        const f=(t-220*i)/850;
        if(f<0||f>1)continue;
        const u=-8-12*i-76*f,v=-133-8*(i%3)+108*f;
        line(u,v,u+18,v-25,'#9cdeff8c',2);line(u,v,u+8,v-11,paper);
        spark(u,v,i%3?paper:gold,4);
      }
    });
  }
  function draw(l){
    const handlers={bridge:courier,light:beam,cinema:show,pool:fountain,coffee:liftoff,pizza:saucer,vinyl:concert,press:birds};
    for(const p of places(l)){
      const item=taps.get(p.id),on=hover==='secret-'+p.id;
      const u=p.x+(p.id==='bridge'?26:0),v=p.y-(p.id==='bridge'?24:9);
      if(on&&!careerOpen)CityPaint.halo(u,v,32,'#ffef9c',.75);
      const attraction=p.id==='wheel'?wheel:p.id==='stars'?observatory:null;
      if(attraction){
        const active=item?.count===3&&clock-item.at<3400;
        const t=active?(reduced.matches?1330:clock-item.at):reduced.matches?0:clock;
        attraction(p.x,p.y,t,active,l);
      }
      if(!item)continue;
      const {count,at}=item,dt=clock-at;
      if(dt>(count===3?3400:2400)){taps.delete(p.id);continue;}
      if(count<3){
        for(let k=0;k<3;k++){
          const px=u+(k-1)*10,py=v-21;
          oval(px,py,4,4,ink);oval(px,py,2,2,k<count?gold:'#65658a');
        }
        if(dt<420)spark(u,v,paper,reduced.matches?4:round(6*(1-dt/420)));
      }else if(!attraction){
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
