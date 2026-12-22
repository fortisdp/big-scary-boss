'use strict';

// «Лента лайков»: an evening square with a big screen. The trainee runs with a basket,
// likes and dislikes fly out of the feed. The rules are in likes.js, the lot on the map
// is in pastimes.js.
const LikeStage=(()=>{
  const {halo}=CityPaint,{edge,jade,sky}=Learn;
  const pink='#ff9fc4',store='boss-likes-v1';
  let match=null,phase='ready',record=0,fresh=false;
  let facing=1,walked=0,hurtAt=-9e3,shownAt=0,overAt=0,frameKey='',radio=null;
  let pops=[],falling=[];
  const held=new Set();
  try{record=LikeRules.record(JSON.parse(localStorage.getItem(store))?.best);}catch{}

  // The stage has its own pixel grid. A low window sees a wider square, so the trainee
  // keeps one size and always has room above the head.
  function view(){
    const k=Math.max(1,430/H),width=round(W*k),height=round(H*k),tall=height>520;
    const field=Math.min(width,430),left=round((width-field)/2);
    const ground=height-(tall?100:42),rim=ground-49;
    const sw=tall?178:236,sh=tall?192:124,sx=round((width-sw)/2),sy=tall?74:58;
    return {k,width,height,tall,field,left,ground,rim,screen:{x:sx,y:sy,w:sw,h:sh}};
  }

  // A running game keeps its own width. When the window changes, places are only rescaled.
  function place(x){const {left,field}=view();return left+x*field/match.width;}

  // ---------- Things that fall. The outline alone tells a like from a dislike ----------
  const art={
    like(){
      oval(0,1,14,14,edge);oval(0,0,13,13,'#1f8d72');oval(0,-1,12,12,'#35bd8e');
      path('#a5f3cf',1,-9,-6,-5,-10,1,-11);
      sprite(-6,-7,Pastimes.thumb,{w:'#fffbe6',g:'#c9f2da'});
    },
    dislike(){
      const star=(r,q,c)=>poly(c,...Array.from({length:20},(_,i)=>{const a=i*Math.PI/10,d=i%2?q:r;return [round(d*Math.sin(a)),round(d*Math.cos(a))];}).flat());
      star(18,14,edge);star(16,12,'#a02b46');star(14,11,'#e14b55');
      sprite(-6,-5,Pastimes.thumb.slice().reverse(),{w:'#fff1e4',g:'#ffc3b4'});
    },
    heart(){
      const rows=['..ooo...ooo..','.oyyyo.oyyyo.','oywyyyoyyyyyo','oywyyyyyyyyyo','oyyyyyyyyyyyo','.oyyyyyyyyyo.','..oyyyyyyyo..','...oyyyyyo...','....oyyyo....','.....oyo.....','......o......'];
      sprite(-13,-11,rows,{o:'#8a4a2c',y:gold,w:'#fffbe0'},2);
      rect(-9,3,2,2,'#f09a3a');rect(-7,5,14,2,'#f09a3a');rect(-3,7,8,2,'#f09a3a');
    },
    tea(){Learn.cup(0,1,reduced.matches?0:clock);}
  };
  const painted=new Map();
  // Every shape is painted once and then copied, so forty of them cost nothing.
  function piece(kind,x,y){
    if(ctx===crisp||kind==='tea'){at(x,y,art[kind]);return;}
    if(!painted.has(kind)){
      const c=Object.assign(document.createElement('canvas'),{width:44,height:44}),scene=ctx;
      ctx=c.getContext('2d');at(22,22,art[kind]);ctx=scene;painted.set(kind,c);
    }
    ctx.drawImage(painted.get(kind),round(x)-22,round(y)-22);
  }

  // ---------- The square ----------
  function backdrop(){
    const {width:w,height:h,tall,ground,screen:s}=view(),r=rng(2217),base=ground-34;
    const tones=['#12143a','#171a45','#201f52','#2c265f','#3d2e6c','#553775','#72427c','#94507f'];
    tones.forEach((c,i)=>{
      const y=round(base*i/tones.length);rect(0,y,w,h-y,c);
      for(let k=0;k<w/24;k++)rect(r()*w,y-1-r()*4,8+r()*26,1,c);
    });
    for(let i=0;i<w*base/2600;i++){const x=r()*w,y=r()*base*.62;rect(x,y,1,1,i%4?'#8f8fca':'#fff3cb');if(i%17===0)spark(round(x),round(y),'#fff3cb',2);}
    const mx=round(tall?w*.86:w*.12),my=tall?52:60;
    halo(mx,my,64,'#ffd9a0',.6);oval(mx,my,15,15,'#ffe9bd');oval(mx-5,my-3,3,3,'#eccb9e');oval(mx+5,my+5,4,3,'#eccb9e');oval(mx+4,my-7,2,2,'#eccb9e');
    // Far blocks with a few lit windows.
    for(const [c,lit,low,high,step] of [['#2a2560','#8a6a9a',.2,.36,26],['#1f1d4c','#d99a7a',.12,.25,34]])
      for(let x=-10;x<w;){
        const b=round(step*(.7+r()*.6)),t=round(base-(tall?300:base)*(low+r()*(high-low))*1.5);
        rect(x,t,b-1,base-t,c);if(r()>.6)rect(x+b*.5,t-9,1,9,c);
        for(let y=t+5;y<base;y+=7)for(let u=x+3;u<x+b-5;u+=5)if(r()<.17)rect(u,y,2,3,lit);
        x+=b;
      }
    // The screen stands on two legs behind the houses.
    for(const x of [s.x+22,s.x+s.w-30]){rect(x-1,s.y+s.h,10,base-s.y-s.h,edge);rect(x+1,s.y+s.h,6,base-s.y-s.h,'#3b3a66');rect(x+1,s.y+s.h,1,base-s.y-s.h,'#6f6a9c');}
    for(let y=s.y+s.h+4;y<base-20;y+=26){line(s.x+30,y,s.x+s.w-31,y+24,'#3b3a66',2);line(s.x+s.w-31,y,s.x+30,y+24,'#3b3a66',2);}
    halo(s.x+s.w/2,s.y+s.h/2,s.w*.85,'#7a6bff',.55,.9);
    box(s.x-8,s.y-8,s.w+16,s.h+16,8,edge);box(s.x-6,s.y-6,s.w+12,s.h+12,7,'#5a5688');box(s.x-4,s.y-4,s.w+8,s.h+8,5,'#2c2a55');
    rect(s.x+2,s.y-6,s.w-4,1,'#a9a2d8');
    // Ordinary houses of the old street. The strip is long enough for the widest window.
    const street=DaySets.avenue(true),from=tall?90:Math.max(0,round((790-w)/2)),top=base-176;
    ctx.drawImage(street,from,60,Math.min(w,1160-from),117,0,top+60,Math.min(w,1160-from),117);
    if(tall)rect(0,base,w,1,'#6f7fb0');
    // Pavement, kerb and the wooden stage.
    rect(0,base,w,h-base,'#2a315c');rect(0,base,w,2,'#7d86b8');rect(0,base+2,w,1,edge);
    for(let y=base+9,k=0;y<ground-6;y+=9,k++){rect(0,y,w,1,'#232a50');for(let x=-20+(k%2)*17;x<w;x+=34)rect(x,y-8,1,8,'#232a50');}
    for(let i=0;i<w/16;i++)halo(r()*w,base+6+r()*20,18,'#ffb35e',.12,.4);
    const {field,left}=view(),a=tall?-4:left-34,b=tall?w+4:left+field+34,t=ground-12;
    if(!tall)for(let k=0;k<4;k++){rect(a-10-k*4,ground+6+k*8,b-a+20+k*8,1,'#1d2448');}
    rect(a-2,t-2,b-a+4,h-t+2,edge);rect(a,t,b-a,h-t,'#8a5560');
    const rows=tall?[10,13,17,22,28,34]:[9,12,16,20,26];
    let y=t;
    ctx.save();ctx.beginPath();ctx.rect(a,t,b-a,h-t);ctx.clip();
    rows.forEach((d,k)=>{
      rect(a,y,b-a,d,['#b5746a','#ad6c66','#a56462','#9a5b5f','#8d525b','#80495a'][k]);rect(a,y,b-a,1,'#d99a80');rect(a,y+d-1,b-a,1,'#6b3c4f');
      for(let x=a+((k*67)%90)-40;x<b;x+=96){rect(x,y+1,1,d-1,'#6b3c4f');rect(x+4,y+round(d/2),1,1,'#5b3448');rect(x-4,y+round(d/2),1,1,'#5b3448');}
      for(let i=0;i<(b-a)/36;i++)rect(a+r()*(b-a-20),y+2+r()*(d-4),6+r()*16,1,i%2?'#c4836f66':'#7a465666');
      y+=d;
    });
    ctx.restore();
    if(!tall){rect(a-2,t-2,2,h-t+2,edge);rect(b,t-2,2,h-t+2,edge);}
    // Lamps mark both ends of the running stretch.
    for(const x of tall?[]:[a+10,b-10]){
      rect(x-5,ground-10,11,6,edge);rect(x-1,ground-96,4,90,edge);rect(x,ground-96,1,86,'#7b6e98');
      box(x-6,ground-114,14,19,3,edge);rect(x-4,ground-111,10,13,'#ffd68a');rect(x-4,ground-111,10,4,'#fff3cb');poly(edge,x-9,ground-111,x+1,ground-119,x+11,ground-111);
      halo(x+1,ground-104,60,'#ffb35e',.75);
    }
    halo(w/2,ground+8,tall?190:260,'#ffc58a',.28,.2);
  }
  function garland(t){
    const {width:w,screen:s,tall}=view(),y=s.y+s.h+(tall?46:26),n=tall?9:17,colors=['#ff8d71','#ffd98a','#7fe0d0',pink];
    let px=0,py=y-10;
    for(let k=1;k<=n;k++){
      const q=k/n,x=round(w*q),v=round(y-10+(tall?18:14)*Math.sin(q*Math.PI*(tall?1:2))**2);
      line(px,py,x,v,'#1a1838');px=x;py=v;
      if(k===n)break;
      ctx.save();ctx.globalAlpha=.65+.35*Math.sin(t/700+k*1.8);rect(x-1,v+1,3,4,colors[k%4]);halo(x,v+3,13,colors[k%4],.5);ctx.restore();
    }
  }
  // The post of the current wave: a boss, the name and a counter that you fill.
  function post(k){
    const {x,y,w,h}=view().screen,n=(k+1)%companies.length,wide=w>h,name=cityBosses[n+1];
    const pic=wide?h-12:w-52,px=wide?x+6:x+26,py=y+(wide?6:24),cx=wide?x+pic+(w-pic)/2+4:x+w/2;
    const text=(msg,v,c,size)=>label(msg,cx,y+v,c,size,'center',.5);
    rect(x,y,w,h,'#1b1a3c');
    ctx.save();ctx.imageSmoothingEnabled=false;ctx.globalAlpha=.72;
    ctx.drawImage(portrait(companies[n].art,phase==='play'&&match.combo>=10?1:0),0,4,132,132,px,py,pic,pic);ctx.restore();
    if(wide){
      text('Лента',12,'#a9a2d8',1);
      name.split(' ').forEach((s,i)=>text(s,27+i*13,'#f3e4d0',1.5));
      sprite(round(cx)-13,y+66,Pastimes.thumb,{w:jade,g:'#3f9f83'},2);
      text(String(match.caught),98,jade,2);
    }else{
      text(name,9,'#f3e4d0',1.5);
      const count=String(match.caught),half=measure(count,2,.5)/2;
      sprite(round(cx-half)-18,y+h-22,Pastimes.thumb,{w:jade,g:'#3f9f83'});
      label(count,cx-half+3,y+h-22,jade,2,'left',.5);
    }
  }
  // The feed scrolls up to the next post.
  function feed(t){
    const {x,y,w,h}=view().screen,age=clock-shownAt;
    const slide=!shownAt||reduced.matches?0:round(h*(1-between(age,0,420)));
    ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
    if(slide)at(0,slide-h,()=>post(match.wave-1));
    at(0,slide,()=>post(match.wave));
    // Scan lines keep the picture behind the falling things.
    for(let v=y+(round(t/90)%3);v<y+h;v+=3)rect(x,v,w,1,'#0d0c2838');
    ctx.restore();
  }

  // ---------- The trainee and the basket ----------
  const heap=[[-13,-1],[12,-1],[0,0],[-7,-5],[7,-5],[-14,-7],[14,-7],[0,-9],[-6,-13],[7,-13],[0,-17]];
  function basket(){
    // Local origin is the middle of the rim. The far half goes first, then the catch, then the weave.
    oval(0,0,26,6,edge);oval(0,0,24,4,'#5b3340');
    const n=Math.min(heap.length,Math.ceil(match.caught/4));
    ctx.save();ctx.beginPath();ctx.rect(-26,-40,52,46);ctx.clip();
    for(let i=n-1;i>=0;i--){const [x,y]=heap[i];oval(x,y,7,7,edge);oval(x,y,6,6,i%5===4?gold:'#35bd8e');oval(x-1,y-1,4,4,i%5===4?'#ffe9a0':'#6fdcb0');}
    for(const f of falling){
      const q=(clock-f.at)/150;
      if(q<1)piece(f.kind,round(f.dx*(1-q)),round(-6+q*20));
    }
    ctx.restore();
    poly(edge,-26,1,-16,5,0,7,16,5,26,1,22,26,-22,26);
    poly('#b06a42',-24,3,-15,7,0,9,15,7,24,3,20,24,-20,24);
    for(let y=8;y<24;y+=4)for(let x=-22;x<22;x+=6){
      const u=x+(y%8?3:0),lim=23-(y-4)*.18;
      if(Math.abs(u)<lim-2)rect(u,y,4,2,y%8?'#d98f55':'#c97d4b');
    }
    for(const x of [-14,0,14])rect(x,9,1,15,'#7e4636');
    path(edge,5,-25,1,-15,5,0,7,15,5,25,1);path('#eab072',3,-25,1,-15,5,0,7,15,5,25,1);path('#ffd9a0',1,-24,1,-15,5,0,7);
    rect(-18,23,36,2,'#7e4636');
  }
  function runner(t){
    const {ground}=view(),v=match.v,run=Math.min(1,Math.abs(v)/170);
    const x=place(match.x),hurt=clock-hurtAt;
    const mood=phase==='over'?'sad':hurt<750?'panic':match.lives===1?'worry':'calm';
    const jolt=hurt<260&&!reduced.matches?round(2*Math.sin(hurt*.09)):0;
    const side=facing<0?-1:1;
    at(x-28*facing+jolt,ground,()=>{
      DayCast.side(0,0,t,{gait:'run',distance:walked,amount:run,carry:false,mood,look:phase==='play'?2:3,lookUp:phase==='play'?1:0,
        hold:{x:13,y:-34,paint:()=>at(28*Math.abs(facing),-49,basket)}});
    },side<0);
  }

  // ---------- Effects ----------
  function effects(){
    const {rim}=view();
    pops=pops.filter(p=>clock-p.at<750);
    for(const p of pops){
      const age=clock-p.at,x=place(p.x),bad=p.type==='hurt';
      if(p.type==='miss'){
        if(age<420){ctx.save();ctx.globalAlpha=1-age/420;label('мимо',x,rim-70-age/30,'#c9b7d8',1,'center',.5);ctx.restore();}
        continue;
      }
      if(!reduced.matches){
        const r=round(12+age*.09);
        if(age<230)for(let i=0;i<8;i++){const a=i*Math.PI/4+.3;rect(x+Math.cos(a)*r,rim-4+Math.sin(a)*r*.7,bad?4:3,3,bad?'#ff6a5e':i%2?gold:'#c6ffe3');}
      }
      const text=p.type==='hurt'?'-1 сердце':p.type==='tea'?'+1 сердце':'+'+p.points;
      ctx.save();ctx.globalAlpha=Math.min(1,(750-age)/250);
      const y=rim-76-round(age*.05),size=p.type==='heart'?2:1.5;
      label(text,x+1,y+1,edge,size,'center',.5);
      label(text,x,y,bad?'#ff9c80':p.type==='like'?jade:gold,size,'center',.5);
      ctx.restore();
    }
  }
  function things(){
    const {rim}=view(),from=-26,basketX=place(match.x);
    for(const item of match.items){
      const p=(match.time-(item.at-item.fall))/item.fall;
      if(p<0)continue;
      const x=place(item.x),y=from+(rim-from)*p,late=p>1;
      // Whatever has missed the basket fades above the boards.
      ctx.save();
      if(late)ctx.globalAlpha=Math.max(0,1-(y-rim)/58);
      if(item.kind==='heart')halo(x,y,34,'#ffd36a',.6);
      // It slides off the side of the basket rather than through it.
      const away=x-basketX,push=late&&Math.abs(away)<40?Math.sign(away||1)*(40-Math.abs(away))*Math.min(1,(y-rim)/14):0;
      piece(item.kind,x+push,y);
      ctx.restore();
    }
  }

  // ---------- Panels ----------
  function hearts(x,y){
    for(let i=0;i<LikeRules.lives;i++){
      const on=i<match.lives;
      sprite(x+i*15,y,['.oo.oo.','orrorro','orwrrro','orrrrro','.orrro.','..oro..','...o...'],{o:edge,r:on?'#ff5a68':'#4b4168',w:on?'#ffd0cc':'#5d5280'},1.75);
    }
  }
  function header(){
    // The pause and the results have a button of their own that leads to the map.
    if(phase==='play'&&!paused)Learn.button('likes-pause','Пауза',6,6,61);
    else if(phase==='ready')Learn.button('likes-exit','Карта',6,6,61);
    soundControl(W-33,6,audio.muted);
    const w=Math.min(190,W-116),x=round(67+(W-100-w)/2);
    Learn.frame(x,6,w,27,pink);
    hearts(x+9,13);
    label(String(match.score),x+w-10,13,gold,2,'right',.5);
    if(match.factor>1&&phase==='play')label('×'+match.factor,x+w-16-measure(String(match.score),2,.5),16,jade,1.25,'right',.5);
  }
  function card(want,tallest){
    const w=Math.min(want,W-16),h=Math.min(tallest,H-48),x=round((W-w)/2),y=Math.max(39,round((H-h)*.42));
    Learn.frame(x,y,w,h,pink);
    return {x,y,w,h,cx:x+w/2};
  }
  const rules=[['like','Лови лайки'],['dislike','Уводи корзинку от дизлайков'],['heart','Золотое сердце даёт 50 очков'],['tea','Чай возвращает сердце']];
  function intro(){
    const {x,y,w,h,cx}=card(296,246),big=h>=230,bh=big?34:27,{title,note,button}=Learn;
    const top=big?44:34,step=(h-top-bh-(big?38:29))/4;
    note(x+9,y+8,w-18,top-9,pink);
    title('Лента лайков',cx,y+8+round((top-12)/2),w-60,ink,2);
    rules.forEach(([kind,text],i)=>{
      const v=round(y+top+4+step*(i+.5));
      at(x+31,v,()=>{const s=big?.95:.72;ctx.scale(s,s);art[kind]();});
      title(text,x+56,v,w-66,i===1?'#ffb19c':paper,1.5,'left');
    });
    const touch=matchMedia('(pointer: coarse)').matches;
    title(touch?'Веди пальцем влево и вправо':'Мышь или стрелки влево и вправо',cx,y+h-bh-19,w-20,sky,1.25);
    button('likes-go',record?'Играть · рекорд '+record:'Играть',x+10,y+h-bh-9,w-20,bh,true,undefined,1);
  }
  function results(){
    const {x,y,w,h,cx}=card(296,236),big=h>=220,bh=big?34:27,{title,note,button,star}=Learn;
    const foot=y+h-bh-9,top=big?96:72;
    note(x+9,y+8,w-18,top-6,fresh?jade:gold);
    title(fresh?'Новый рекорд!':'Пост набрал',cx,y+(big?25:21),w-60,ink,fresh?2:1.5);
    title(match.score+' очков',cx,y+(big?58:46),w-60,Learn.berry,big?3:2);
    if(fresh){star(x+34,y+(big?56:44));star(x+w-34,y+(big?56:44));}
    const rows=[['Поймано лайков',match.caught+' из '+(match.caught+match.missed)+' · '+match.share+'%'],['Лучшая серия',String(match.best)],['Рекорд',String(record)]];
    const step=(foot-y-top-8)/3;
    rows.forEach(([name,value],i)=>{
      const v=y+top+5+step*(i+.5);
      title(name,x+16,v,w*.5,Learn.text,1.25,'left');title(value,x+w-16,v,w*.45,i?paper:jade,1.5,'right');
      if(i<2)rect(x+14,round(y+top+5+step*(i+1)),w-28,1,'#4a4066');
    });
    const half=round((w-26)*.42);
    button('likes-exit','Карта',x+10,foot,half,bh);
    button('likes-go','Ещё раз',x+16+half,foot,w-26-half,bh,true);
  }
  function rest(){
    const {x,y,w,h,cx}=card(240,136),{title,button}=Learn;
    title('Пауза',cx,y+24,w-20,paper,2);
    button('likes-resume','Продолжить',x+10,y+h-83,w-20,34,true);
    button('likes-exit','Карта',x+10,y+h-43,w-20,33);
  }
  function banner(){
    const age=clock-shownAt;
    if(phase!=='play'||!shownAt||age>1500)return;
    const {screen:s,tall,height}=view(),w=170,x=round((W-w)/2),y=round((s.y+s.h+(tall?18:8))*H/height);
    Learn.frame(x,y,w,25,gold);
    Learn.title('Быстрее! Пост '+(match.wave+1),W/2,y+12,w-14,gold,1.5);
  }

  // ---------- Loop ----------
  function react(e){
    const {type,x}=e;
    if(type==='wave'){shownAt=clock;audio.tone(523,523,.16,.12,0,'triangle');audio.tone(784,784,.24,.12,.11,'triangle');return;}
    if(type==='over'){finish();return;}
    if(type==='dodge')return;
    pops.push({...e,at:clock});
    if(['like','heart','tea'].includes(type))falling.push({kind:type,dx:Math.max(-14,Math.min(14,x-match.x))*(facing<0?-1:1),at:clock});
    if(type==='like'){
      // The pitch climbs a pentatonic scale with the combo and starts over after a miss.
      const n=(match.combo-1)%15,f=tuneHz(67+[0,2,4,7,9][n%5]+12*Math.floor(n/5));
      audio.tone(f,f*1.01,.13,.13,0,'triangle');audio.tone(f*2,f*2,.07,.03,.02);
      if(match.combo%10===0&&match.combo<=30)audio.reward();
    }else if(type==='heart')audio.flourish();
    else if(type==='tea'){[523,659,784].forEach((f,i)=>audio.tone(f,f,.26,.12,i*.09,'triangle'));}
    else if(type==='hurt'){
      hurtAt=clock;audio.tone(190,62,.26,.3,0,'triangle');audio.tone(900,220,.12,.13,0,'noise');
      live.textContent='Дизлайк. Осталось сердец '+match.lives+'.';
    }
  }
  function finish(){
    phase='over';overAt=clock;held.clear();
    fresh=match.score>record;
    if(fresh){
      record=match.score;
      if(!save.playtest)try{localStorage.setItem(store,JSON.stringify({best:record}));}catch{}
    }
    if(fresh)audio.flourish();
    else [392,330,262].forEach((f,i)=>audio.tone(f,f*.98,.3,.14,.14*i,'triangle'));
    announce();dirty=true;
  }
  function start(){
    match=new LikeRules.Round(view().field);phase='play';paused=false;fresh=false;
    pops=[];falling=[];held.clear();facing=1;hurtAt=-9e3;shownAt=0;
    audio.tone(392,392,.12,.12,0,'triangle');audio.tone(587,587,.2,.12,.1,'triangle');
    announce();dirty=true;
  }
  function enter(){
    match=new LikeRules.Round(view().field);phase='ready';
    pops=[];falling=[];held.clear();facing=1;walked=0;shownAt=0;hurtAt=-9e3;
    changeMode('likes');
  }
  function halt(on){
    if(phase!=='play'||paused===on)return;
    paused=on;held.clear();match.direction=0;match.target=null;announce();dirty=true;
  }
  function tick(ms){
    if(phase!=='play')return;
    match.direction=(held.has('right')?1:0)-(held.has('left')?1:0);
    const before=match.x,body=facing;
    match.tick(ms/1000);
    // The basket leads. The body swings behind it when the direction changes.
    const want=Math.abs(match.v)>25?Math.sign(match.v):facing<0?-1:1;
    facing+=Math.max(-ms/65,Math.min(ms/65,want-facing));
    walked+=Math.abs(match.x-before-28*(facing-body));
    match.drain().forEach(react);
    falling=falling.filter(f=>clock-f.at<150);
  }
  function draw(){
    const t=reduced.matches?600:clock;
    const lively=phase==='play'&&!paused;
    if(!dirty&&!lively&&clock-prevArt<60)return;
    prevArt=clock;
    ctx=scene.getContext('2d');ctx.drawImage(room,0,0);
    const hurt=clock-hurtAt,{width,height}=view();
    feed(t);garland(t);runner(t);things();effects();
    if(hurt<300){ctx.save();ctx.globalAlpha=.5*(1-hurt/300);for(const [x,w] of [[0,14],[width-14,14]])rect(x,0,w,height,'#ff3b4d');ctx.restore();}
    const key=[W,H,phase,ended(),paused,match.score,match.lives,match.factor,hover,audio.muted,record,shownAt&&clock-shownAt<1500,phase==='ready'?Math.floor(clock/90):0].join();
    if(!dirty&&key===frameKey)return;
    frameKey=key;used.clear();ctx=sharpen(ui,W,H);
    panels();finishUI();
  }
  const ended=()=>phase==='over'&&clock-overAt>700;
  function panels(){
    header();banner();
    if(paused)rest();
    else if(phase==='ready')intro();
    else if(ended())results();
  }
  function chooseItem(id){
    if(id==='likes-enter')enter();
    else if(id==='likes-go'&&phase!=='play')start();
    else if(id==='likes-pause')halt(true);
    else if(id==='likes-resume')halt(false);
    else if(id==='likes-exit'){
      phase='ready';changeMode('lobby');
      const p=Pastimes.list.find(p=>p.kind==='arcade');
      live.textContent='Карта города. '+p.name;
    }
  }
  const sides={ArrowLeft:'left',a:'left','ф':'left',ArrowRight:'right',d:'right','в':'right'};
  const sideOf=key=>sides[key]||sides[key.toLowerCase()];
  function keypress(key){
    if(key==='Escape'){choose(phase!=='play'?'likes-exit':paused?'likes-resume':'likes-pause');return true;}
    if(key==='Enter'||key===' '){
      if(phase==='play'){if(paused)choose('likes-resume');}
      else if(phase==='ready'||ended())choose('likes-go');
      return true;
    }
    if(!sideOf(key)||phase!=='play'||paused)return false;
    held.add(sideOf(key));match.target=null;
    return true;
  }
  function bind(){
    const follow=e=>{
      if(mode!=='likes'||phase!=='play'||paused||Volume.open)return;
      if(e.pointerType!=='mouse'&&e.type==='pointermove'&&!e.buttons)return;
      const r=stage.getBoundingClientRect(),{left,width,field}=view();
      match.target=((e.clientX-r.left)/r.width*width-left)*match.width/field;
    };
    stage.addEventListener('pointerdown',follow);
    window.addEventListener('pointermove',follow);
    window.addEventListener('keyup',e=>held.delete(sideOf(e.key)));
    window.addEventListener('blur',()=>held.clear());
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='likes')halt(true);});
  }
  function resized(){
    // The address bar of a phone changes the window a little, turning the phone a lot.
    if(match&&Math.abs(view().field/match.width-1)>.12)halt(true);
  }
  function description(){
    if(phase==='ready')return 'Лента лайков. Лови лайки в корзинку и уводи её от дизлайков. Стрелки влево и вправо. Enter начинает игру.';
    if(phase==='over')return (fresh?'Новый рекорд! ':'')+match.score+' очков. Поймано лайков '+match.caught+', это '+match.share+' процентов. Лучшая серия '+match.best+'.';
    return paused?'Пауза.':'Игра началась.';
  }
  function music(active){
    const on=active&&audio.ctx?.state==='running'&&!audio.muted&&audio.music&&audio.musicVolume>0;
    if(on&&!radio)radio=CityRadio.create(audio.ctx,audio.songs,LikeMusic);
    radio?.update(!!on);
  }
  return {view,backdrop,draw,panels,tick,enter,chooseItem,keypress,bind,resized,description,music,get phase(){return phase;},get match(){return match;}};
})();

// «Сто лайков»: a brisk two-step for the square, sixteen bars in F.
const LikeMusic=(()=>{
  const step=60/116/4,slots=16,bars=16;
  const chords=[[41,57,60,64,67],[38,57,60,62,65],[34,53,58,62,65],[36,55,58,60,64]];
  const order=[0,1,2,3,0,1,2,3,2,3,0,1,2,3,0,3];
  const tune=[
    [[0,72,2],[3,76,2],[6,77,2],[10,76,1],[12,72,3]],[[2,69,2],[6,72,2],[8,74,4]],[[0,74,2],[3,77,2],[6,74,2],[10,72,1],[12,70,3]],[[2,67,2],[6,70,2],[8,72,5]],
    [[0,72,2],[3,76,2],[6,79,2],[10,77,1],[12,76,3]],[[2,74,2],[6,72,2],[8,69,4]],[[0,70,2],[3,74,2],[6,77,3],[12,79,3]],[[0,76,3],[6,74,2],[8,72,6]]
  ];
  function arrange(index,play){
    const bar=Math.floor(index/slots)%bars,i=index%slots,[root,...notes]=chords[order[bar]];
    const note=(id,n,len,vol,pan=0,late=0)=>play(id,n,len*step,vol,pan,late+(i%4===2?step*.22:0));
    if(i===0||i===8)note('kick',0,3,.36);
    if(i===4||i===12)note('snare',1,2,.15,-.05);
    if(i%2===0)note(i===14&&bar%4===3?'open':'hat',1,1,i%4?.075:.045,i%4?.25:-.25);
    if([0,6,10].includes(i))note('bass',i===6?root+12:i===10?root+7:root,i?1.8:4,.22);
    if(i===2||i===7||i===10)notes.forEach((n,k)=>note('keys',n,1.6,.058,-.3+.2*k,k*.006));
    if(!i&&bar>7)note('cloud',notes[1],15,.04,.2);
    if(bar>=2)for(const [at,n,len] of tune[bar%8])if(at===i)note(bar>7&&bar<12?'plink':'chip',n,len,.088,.12);
  }
  return {step,bars,slots,arrange};
})();
