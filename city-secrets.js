'use strict';

// Secret spots use the same world coordinates as the art, even after a resize.
const CitySecrets=(()=>{
  const taps=new Map();
  function places(l){
    const {ox,oy,pitch:p,plan,width,bridgeX:bx,bridgeY:by}=l;
    const wide=plan==='wide',phone=plan==='narrow';
    const spots=[
      {id:'bridge',name:'Мост',x:bx,y:by,left:bx+3,top:by-35,w:Math.min(119,width-bx-4),h:82},
      {id:'light',name:'Прожектор',x:wide?ox+8:ox+p,y:wide?oy-139:phone?oy-p*1.5-39:oy-119,w:49,h:44},
      {id:'cinema',name:'Кинотеатр',x:phone?ox-p:ox-2*p+1,y:phone?oy-p*1.5-33:oy-p-19,w:57,h:34}
    ];
    spots.push({id:'pool',name:'Фонтан',x:wide?ox-2*p:phone?ox:ox+p,
      y:oy-9+(wide?0:phone?2*p:1.5*p),w:56,h:44});
    spots.push({id:'coffee',name:'Кафе 24/7',x:plan==='square'?ox-p:ox,
      y:oy+(plan==='square'?1.5*p:p)-24,w:67,h:60});
    return spots;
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
    const note={light:60,cinema:67,bridge:65,coffee:72,pool:69}[key];
    const f=tuneHz(note+[0,4,7][count-1]);
    audio.tone(f,f*1.01,.28,.123,0,'triangle');
    audio.tone(f*2,f*2,.16,.036,.04);
    if(count<3)return;
    const message={light:'В небе зажёгся знак босса!',cinema:'Премьера! Праздничный салют!',
      bridge:'Кот-курьер на бумажном самолёте!',pool:'Золотая рыбка вылетела из фонтана!',coffee:'Первый кофе на орбите!'};
    live.textContent=message[key];
    if(key==='bridge'||key==='coffee')audio.tone(380,1990,.94,.12,.14,'noise');
    if(key==='light')audio.tone(164,329,.83,.135,.07,'triangle');
    if(key==='cinema')for(let i=0;i<3;i++)audio.tone(1600,140,.52,.14,.35+i*.49,'noise');
    const run=key==='pool'?[0,4,7,11,14,11,7,4]:[0,4,7,12];
    run.forEach((d,i)=>audio.tone(tuneHz(note+d),tuneHz(note+d),.31,.08,.13+i*.094));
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
  function draw(l){
    const handlers={bridge:courier,light:beam,cinema:show,pool:fountain,coffee:liftoff};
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
  return {places,bounds,controls,activate,fixture,draw,active:()=>taps.size>0};
})();
if(typeof module!=='undefined')module.exports=CitySecrets;
