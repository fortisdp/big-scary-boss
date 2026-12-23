'use strict';

// A painted dusk skyline. The foreground, lit windows and cast animate separately.
const TitleScreen=(()=>{
  const settingsKey='big-scary-boss-settings',startedKey='big-scary-boss-started';
  const options=['begin','settings','about'];
  let menu='main',focusIndex=0,opened=0,stars=[],windows=[];
  let started=false;
  // Only the cold start is staged. Back from the city or a submenu goes
  // straight to live controls. A blocked Web Audio context gets a tap prompt.
  let phase='checking',age=0,peek=false,score=null;
  function startScore(withSting){
    score?.stop();score=null;
    if(!audio.ctx||audio.muted)return;
    score=OpeningScore.create(audio.ctx,audio.songs,audio.effects);
    score.start(withSting);
  }
  function playIntro(fromPeek=false){
    peek=fromPeek;opened=clock;age=0;phase='opening';hover='';dirty=true;
    live.textContent='BIG SCARY BOSS. Заставка. Нажмите, чтобы пропустить.';
    startScore(true);
  }
  function showMenu(skip=false){
    if(skip)startScore(false);
    phase='ready';age=OpeningScore.leadIn;dirty=true;hover='';
    announce();
  }
  function update(){
    if(mode!=='title'||document.hidden)return;
    const running=audio.ctx?.state==='running';
    if(phase==='checking'){
      if(reduced.matches)showMenu(true);
      else if(running||!audio.ctx||audio.muted)playIntro();
      else if(clock-opened>135){
        phase='waiting';dirty=true;
        live.textContent='BIG SCARY BOSS. Нажмите на экран или Enter для старта.';
      }
    }else if(phase==='waiting'){
      if(reduced.matches)showMenu(true);
      else if(running||audio.muted)playIntro(true);
    }
    if(phase==='opening'){
      // Keep the syllables on the sample clock even when rendering slows down.
      age=score&&running?score.elapsed:(clock-opened)/1000;
      if(reduced.matches)showMenu(true);
      else if(age>=OpeningScore.leadIn)showMenu();
    }
    if(phase==='ready'&&!score&&running&&!audio.muted)startScore(false);
    score?.update();
  }
  function boot(){
    opened=clock;
    if(!audio.muted&&(audio.effectVolume||audio.music&&audio.musicVolume))audio.start(false);
    update();
  }
  function advance(){
    if(phase==='opening')showMenu(true);
    else if(phase!=='ready')playIntro(true);
  }
  function restore(){
    try{
      started=!save.preview&&(save.playtest||!!save.firstDay||localStorage.getItem(startedKey)==='1');
      const data=JSON.parse(localStorage.getItem(settingsKey));
      if(!data)return;
      audio.muted=data.muted===true;
      audio.music=data.music!==false;
      for(const k of ['musicVolume','effectVolume'])if(Number.isFinite(data[k])&&data[k]>=0&&data[k]<=10)audio[k]=data[k];
      if(typeof data.calm==='boolean')reduced.manual=data.calm;
    }catch{}
  }
  function persist(){
    if(save.playtest)return;
    const {musicVolume,effectVolume,music,muted}=audio;
    try{localStorage.setItem(settingsKey,JSON.stringify({musicVolume,effectVolume,music,muted,calm:reduced.manual}));}catch{}
  }
  function continuing(){return started||Object.values(save.lessons).some(a=>a.some(Boolean));}
  function layout(){
    const stack=H>W*1.03;
    const mid=round(stack?W/2:W*.252);
    const w=Math.min(stack?222:202,round(W*(stack?.72:.415)));
    const gap=stack?Math.max(30,Math.min(46,round(H*.079))):Math.min(39,round(H*.126));
    const extra=continuing()?9:0;
    const buttons=round(stack?H-3*gap-23:H*.532)-extra;
    const x=round(stack?W/2:W*.744);
    const rail=round(stack?buttons-14:H*.755);
    const size=stack?Math.min(W/201,(rail-H*.335-14)/130):Math.min(W*.49/180,H*.677/132);
    const top=round(stack?Math.min(rail-131*size-50,H*.31):H*.146);
    const lw=round(stack?Math.min(W*.83,top*2.05):Math.min(W*.423,H*.753));
    return {stack,mid,w,gap,buttons,x,rail,size,lw,extra};
  }
  function skyline(){
    const {x,rail,size}=layout();
    stars=[];windows=[];
    const rand=rng(9213);
    const r=round(size*89),cy=rail-round(size*65);
    const colors=['#131438','#1b1c4b','#28225c','#412a74','#663880','#994982','#cc5783','#f57378','#ff936b','#ffcd86'];
    for(let i=0;i<colors.length;i++){
      const y=round(i*rail/colors.length);
      rect(0,y,W,H-y,colors[i]);
      for(let k=0;k<14;k++)rect(rand()*W,y-rand()*4,rand()*22,1,colors[i]);
    }
    for(let i=0;i<90;i++)stars.push([round(rand()*W),round(rand()*rail*.7),rand()*7]);
    CityPaint.halo(x,cy,r*1.68,'#ff7648',.75);
    for(let j=-r;j<=r;j++){
      const width=round(Math.sqrt(r*r-j*j));
      const a=(j+r)/r;
      if(a>1&&(j%9)<Math.floor((a-1)*7))continue;
      rect(x-width,cy+j,2*width,1,['#fff7ae','#ffec93','#ffe784','#ffda70','#ffc661','#ffaf63','#ff9862','#ff7d62','#ff6767','#ff6462'][Math.min(9,Math.floor(5*a))]);
    }
    for(let j=0;j<26;j++){
      const u=rand()*W,v=rail*(.24+rand()*.61),len=rand()*66+8;
      if(Math.abs(v-cy)<r&&Math.abs(u-x)<r)continue;
      rect(u,v,len,1,'#ffaca24d');rect(u+10,v-3,len*.42,2,'#ffaca23b');
      if(j%3===0)rect(u+24,v+4,len*.6,1,'#ffe0ae73');
    }
    const layers=[['#91447a','#c9587b','#ffca89'],['#573467','#854574','#ffa067'],['#302751','#463265','#ffbe87'],['#141831','#232148','#72afdf']];
    for(let i=0;i<4;i++){
      const [dark,light,lamp]=layers[i];
      for(let u=-12;u<W;){
        const w=round(9+rand()*13+i*5),side=round(w*.29);
        const h=round((.08+rand()*.32-i*.073)*rail),y=rail-h;
        if(rand()>.46){
          rect(u+w*.18,y-4,w*.57,6,dark);
          rect(u+w*.35,y-8,w*.34,4,dark);
          if(rand()>.5){
            rect(u+w*.46,y-21,1,16,dark);windows.push([u+round(w*.46),y-22,'#ff685e']);
          }
        }
        rect(u,y,w,H,dark);rect(u+(u<x?w-side:0),y,side,H,light);
        rect(u,y,w,1,i===3?'#895477':'#eb7980');
        const skip=i<2?4:6;
        for(let v=y+4;v<H;v+=skip+1)for(let a=3;a<w-2;a+=skip){
          const b=rand();
          if(b>.68)rect(u+a,v,skip-2,2,b>.89?'#ffcd83':lamp);
          else if(b<.05)windows.push([u+a,v,lamp]);
          else if(b<.27)rect(u+a,v,skip-2,2,'#7e75c645');
        }
        if(i===2&&rand()>.62)rect(u+w-3,y+3,1,h,'#ff779e');
        u+=w+round(rand()*5);
      }
    }
    const shade=ctx.createLinearGradient(0,rail-8,0,H);
    shade.addColorStop(0,'#0c103100');shade.addColorStop(1,'#0c0e28df');
    rect(0,rail-8,W,H-rail+8,shade);
  }
  const art=document.createElement('canvas');
  art.width=200;art.height=156;
  // Draw the character on its own integer grid before scaling into the skyline.
  function sharp(x,y,size,render){
    const scene=ctx;
    ctx=art.getContext('2d');ctx.clearRect(0,0,200,156);at(100,136,render);
    ctx=scene;ctx.imageSmoothingEnabled=false;
    ctx.drawImage(art,round(x-100*size),round(y-136*size),round(200*size),round(156*size));
  }
  function titan(t){
    const {rail,size,x,stack}=layout();
    const ready=phase==='ready',waiting=phase==='waiting';
    const open=OpeningScore.jaw(age);
    const rise=between(age,1.05,1.34);
    const snap=pulse(age,1.20,1.34,1.34,1.47);
    const breath=pulse(age,1.15,1.31,1.32,1.41);
    const snarl=pulse(age,1.34,1.48,2.22,2.43);
    const duck=waiting?1:peek?1-between(age,.57,.86):0;
    const lift=round((1-rise)*(144-duck*78)-snap*5+snarl*2);
    ctx.save();ctx.beginPath();ctx.rect(0,0,W,rail+3);ctx.clip();
    sharp(x,rail,size,()=>{
      at(0,-69+lift,()=>{
        const bob=round(Math.sin(t/480)*1.6);
        jacket(false);
        both(()=>{
          poly(ink,-78,46,-69,33,-54,36,-30,66,-24,79,-91,79);
          poly('#313862',-77,49,-68,36,-54,41,-38,68,-85,68);
          path('#626fa6',3,-79,50,-70,40,-61,40);
        });
        const tilt=round(-3*snarl+open*1.65*Math.sin(age*73));
        const nod=round(bob-2*breath+snarl*3-3*open+open*Math.cos(age*64));
        at(tilt,nod,()=>{
          faceBase(true);
          eyes(false,-1,breath>.76||(!snarl&&t%3910<105),snarl>.15,false);
          mouth(false,-1,open>.06,open);
          const shine=(t%5200-3350)/6;
          if(ready&&shine>-35&&shine< -11)both(()=>poly('#ffffffce',shine,-10,shine+3,-10,shine+8,2,shine+5,2));
          at(40+open*3,-42+round(2*Math.sin(t/235)-open*3),()=>{
            for(let i=0;i<4;i++){
              ctx.rotate(Math.PI/2);
              path(ink,5,0,-10,1,-5,5,-1,9,0);
              path('#ff5044',2,1,-9,2,-4,6,0,10,1);
            }
          });
          if(open>.35)both(()=>{
            const d=round(3*open);
            poly('#fff4ba',-58,-8,-68-d,-16,-66-d,-10);
            poly('#fff4ba',-59,-3,-75-d,-3,-73-d,1);
          });
        });
      });
    });
    ctx.restore();
    const length=round(94*size);
    box(x-length,rail-2,length*2,12,2,ink);
    rect(x-length+2,rail,length*2-4,3,'#e37a6d');
    rect(x-length+2,rail+3,length*2-4,4,'#734061');
    rect(x-length+6,rail+9,length*2-12,Math.max(1,H-rail),'#191937');
    for(let u=x-length+12;u<x+length-12;u+=10){
      for(let v=rail+14;v<H-3;v+=10){
        rect(u,v,6,6,'#36365c');
        if((u+v*3)%7<2)rect(u,v,6,5,(u+v)%4?'#e38c6b':'#ecc16f');
      }
    }
    sharp(x,rail,size,()=>{
      both(side=>{
        const hit=side===-1?.930:1.038;
        const grip=waiting||peek?1:between(age,hit-.10,hit);
        if(grip===0)return;
        const slap=pulse(age,hit-.02,hit+.04,hit+.04,hit+.15);
        at(-58+round(1.5*snarl),round((1-grip)*9+2*slap-2*open),()=>{
          ctx.save();
          // The fingers curl over the far edge before the knuckles settle.
          ctx.beginPath();ctx.rect(-24,-16,48,round(32*grip));ctx.clip();
          box(-21,-13,42,18,8,ink);box(-18,-11,37,12,6,'#e06b4b');
          for(let i=0;i<4;i++){
            const tap=i===3&&side===1?round(pulse(t%3600,500,620,665,745)*4):0;
            const a=-19+i*9,b=[-6,-10,-12,-9][i]-tap;
            box(a,b-2,13,20,5,ink);box(a+2,b,9,16,3,'#d85842');
            box(a+2,b,9,13,3,'#ffa46b');box(a+4,b+2,6,4,2,'#ffda90');
            rect(a+4,b+9,5,1,'#ec8156');
          }
          ctx.restore();
          if(slap>.2){
            poly('#fff8bf',-22,0,-28,-9,-26,-11);
            poly('#fff8bf',-24,2,-32,-2,-33,1);
          }
        });
      });
    });
    if(!stack){
      const y=rail+round((H-rail)*.47);
      at(x,y,()=>{
        box(-72,-11,144,24,4,'#0e1129');box(-70,-9,140,20,3,'#e06675');box(-69,-8,138,18,2,'#331e43');
        label('ОТДЕЛ КАДРОВ',0,-5,'#ff9a7e',1.5,'center',.5);
        for(const s of [-1,1]){rect(60*s-2,0,5,1,'#ffd593');rect(60*s,-2,1,5,'#ffe3a1');}
        CityPaint.halo(0,1,87,'#f04051',.35,.23);
      });
    }
  }
  function draw(t){
    const {rail,x,size}=layout();
    for(const [u,v,d] of stars){
      if(Math.hypot(u-x,v-(rail-size*65))<size*90)continue;
      const glow=Math.sin(d+t/590);
      if(glow>.91&&d<2)spark(u,v,'#fff3b9',2);
      else rect(u,v,1,1,glow>.2?paper:'#8282ba');
    }
    for(const [i,[u,v,c]] of windows.entries())if(Math.sin(t/1000+i*62)>.27)rect(u,v,2,2,c);
    const px=W-((t/100+50)%(W+35));
    line(px,round(rail*.16),px+23,round(rail*.16)-5,'#fcaabb7a');
    rect(px,rail*.16,3,1,paper);
    titan(t);
  }
  const letters={
    B:[126,127,99,126,99,127,126],I:[63,63,12,12,12,63,63],G:[62,127,96,111,99,127,62],
    S:[63,127,96,62,3,127,126],C:[63,127,96,96,96,127,63],A:[62,127,99,99,127,99,99],
    R:[126,127,99,126,124,110,103],Y:[99,99,119,62,28,28,28],O:[62,127,99,99,99,127,62]
  };
  function lettering(text,x,y,width,large){
    const spacing=large?1:1.65;
    const units=large?31:65+7*(spacing-1),s=width/units;
    const cells=[];
    let u=0;
    for(const [i,ch] of [...text].entries()){
      if(ch===' '){u+=4;continue;}
      const n=ch==='I'?6:7;
      const hit=OpeningScore.logo[large?2:i<3?0:1],dt=age-hit;
      const fall=peek?-10*pulse(dt,-.145,-.084,-.084,0):-H*(1-between(dt,-.142,0));
      const drop=phase==='waiting'?0:fall+4*pulse(dt,-.037,0,0,.105);
      const left=x-width/2+u*s,top=y+drop;
      letters[ch].forEach((mask,k)=>{
        for(let j=0;j<n;j++)if(mask&(1<<(n-1-j))){
          const x0=round(left+j*s),x1=round(left+(j+1)*s),y0=round(top+k*s),y1=round(top+(k+1)*s);
          cells.push([x0,y0,x1-x0,y1-y0,k,k===0||!(letters[ch][k-1]&(1<<(n-1-j)))]);
        }
      });
      u+=n+spacing;
    }
    const d=large?6:4;
    for(const [rim,dy,c] of [[3,d+2,'#150f2b'],[3,1,'#150f2b'],[1,d,'#8e2243'],[1,d-2,'#e84040'],[1,0,'#ff7438']]){
      for(const [a,b,w,h] of cells)rect(a-rim,b+dy-rim,w+rim*2,h+rim*2,c);
    }
    const palette=large?['#fff8ad','#ffed88','#ffde68','#ffcc4a','#ffb138','#ff8834','#ff7336']:
      ['#fffdea','#fff9cc','#fff6bb','#ffefa1','#ffdf79','#ffd35c','#ffc24d'];
    for(const [a,b,w,h,k,top] of cells){
      rect(a,b,w,h,palette[k]);if(top)rect(a,b,w,large?2:1,'#fffde1');
    }
  }
  function button(id,caption,x,y,w,on,extra=0){
    const primary=id==='begin',h=primary?29+extra:25;
    box(x-2,y-2,w+4,h+6,5,'#120f28');
    box(x,y,w,h+2,4,primary?'#9f3440':'#141c39');
    box(x,y,w,h-1,3,primary?'#e98138':on?'#738ed1':'#53639a');
    box(x+1,y+1,w-2,h-5,3,primary?on?'#ffdf68':'#ffc54e':on?'#384d88':'#242b51');
    rect(x+4,y+1,w-8,1,primary?'#fff5ad':'#9199cf');
    if(on)for(const s of [-1,1]){
      const a=s<0?x-4:x+w+4;
      const k=round(Math.sin((reduced.matches?0:clock)/160)*2);
      poly(ink,a+s*(10+k),y+3,a+s*(10+k),y+h-3,a-2*s,y+h/2);
      poly('#ffe78a',a+s*(8+k),y+7,a+s*(8+k),y+h-7,a+1*s,y+h/2);
    }
    const fontSize=primary&&measure(caption,2,.5)<w-13?2:1.5;
    const top=extra?4:primary?(fontSize===2?6:8):5;
    label(caption,x+w/2,y+top,primary?ink:on?gold:paper,fontSize,'center',.5);
    const role=extra?Career.role(save):'';
    if(role){
      const half=round(measure(role,1,.5)/2);
      for(const side of [-1,1])rect(x+w/2+side*(half+11)-4,y+26,8,1,'#c47a34');
      label(role,x+w/2,y+23,'#633047',1,'center',.5);
    }
    if(age>=OpeningScore.buttons[options.indexOf(id)]){
      target(id,caption,x,y,w,h+2);
      if(primary){
        const btn=controls.get(id),description=role?'Текущая должность · '+role:'';
        if(btn.ariaDescription!==description)btn.ariaDescription=description;
      }
    }
  }
  // Original comic lettering on a small, hard-edged speech balloon.
  const balloon=document.createElement('canvas');
  balloon.width=230;balloon.height=118;
  function grawlix(mid,cy,w,stack,rail,size){
    const p=between(age,1.36,1.485)*(1-between(age,2.29,2.46));
    if(!p)return;
    const level=OpeningScore.jaw(age);
    const display=ctx;
    ctx=balloon.getContext('2d');ctx.clearRect(0,0,230,118);
    at(97,71,()=>{
      for(const [d,c] of [[4,'#301e3d'],[0,ink],[3,'#ef9967'],[0,paper]]){
        const inner=c===paper||c==='#ef9967';
        const r=inner?0:3;
        at(0,d,()=>{
          const tail=stack?
            (inner?[27,-20,9,-53,54,-20]:[23,-20,4,-60,60,-20]):
            (inner?[63,-22,113,-36,69,-3]:[61,-25,122,-42,72,0]);
          poly(c,...tail);
          box(-77-r,-28-r,155+2*r,56+2*r,13+r,c);
        });
      }
      // Bolt, hash, at sign, percent and exclamation.
      const marks=[
        ()=>poly('#f66731',-8,-14,8,-14,0,-3,10,-3,-7,17,-3,4,-13,4),
        ()=>{
          for(const d of [-4,4]){
            line(d+1,-12,d-3,9,ink,4);rect(-12,d-2,24,4,ink);
          }
        },
        ()=>{
          oval(0,0,14,14,ink);oval(0,0,10,10,paper);
          rect(5,5,12,9,paper);oval(0,0,7,7,ink);oval(0,0,3,3,paper);
          path(ink,4,4,-7,4,4,8,5,11,3,11,-2);
        },
        ()=>{
          line(-10,9,6,-12,ink,4);
          for(const s of [-1,1]){oval(7*s,7*s,5,5,ink);oval(7*s,7*s,2,2,paper);}
        },
        ()=>{poly('#e44439',-5,-15,6,-15,3,4,-3,4);box(-4,7,9,8,2,'#e44439');}
      ];
      const times=[1.38,1.48,1.59,1.70,1.77];
      marks.forEach((draw,i)=>{
        if(age>=times[i])at(-57+29*i,round((1-between(age,times[i],times[i]+.075))*-5),draw);
      });
    });
    ctx=display;ctx.imageSmoothingEnabled=false;
    const zoom=Math.min(w/179,stack?(cy-rail+size*15)/64:Infinity)*(.76+.24*p+.035*level);
    const dx=mid+round(Math.sin(age*48)*level),dy=cy-round(2*level);
    ctx.globalAlpha=p;
    ctx.drawImage(balloon,round(dx-97*zoom),round(dy-71*zoom),round(230*zoom),round(118*zoom));
    ctx.globalAlpha=1;
  }
  function home(t){
    const {stack,mid,w,buttons,lw,gap,rail,x:bossX,size,extra}=layout();
    const ready=phase==='ready',waiting=phase==='waiting';
    if(phase==='checking')return;
    const titleH=round(lw*(7/65+7/31))+10;
    const y=round(stack?Math.max(27,H*.065):(buttons-titleH)*.45);
    const y2=y+round(lw*7/65)+9;
    lettering('BIG SCARY',mid,y,lw,false);
    lettering('BOSS',mid,y2,lw,true);
    if(!ready&&!waiting){
      for(const [i,hit] of OpeningScore.logo.entries()){
        const flash=pulse(age,hit-.02,hit+.03,hit+.03,hit+.18);
        if(!flash)continue;
        spark(mid+lw*[-.46,.46,.37][i],(i===2?y2:y)-2,paper,round(flash*5));
      }
    }
    if(ready||waiting){
      for(const [i,[u,v]] of [[-.48,.08],[.47,.51],[-.22,.82],[.27,.14]].entries()){
        const f=Math.sin(t/370+i*1.6);
        if(f>.35)spark(mid+u*lw,y+v*titleH,'#ffffdd',round(2+f*3));
      }
    }
    if(!ready){
      const cy=buttons+gap;
      if(waiting){
        const s=measure('Нажми для старта',1.5,.5)<w-22?1.5:1;
        box(mid-w/2-2,cy-18,w+4,39,6,ink);
        box(mid-w/2,cy-16,w,35,4,'#a34539');
        box(mid-w/2,cy-16,w,31,4,gold);
        rect(mid-w/2+5,cy-15,w-10,2,'#fff2a8');
        label('Нажми для старта',mid+5,cy-(s===1?4:6),ink,s,'center',.5);
        const a=round(mid-measure('Нажми для старта',s,.5)/2-8+Math.sin(t/170));
        poly(ink,a-2,cy-6,a+5,cy,a-2,cy+6);
      }else grawlix(mid,cy+(stack?9:0),w,stack,rail,size);
      const bottom=age>=OpeningScore.buttons[0]?buttons-3:H;
      target('opening',waiting?'Нажми для старта':'Пропустить заставку',0,34,W,bottom-34);
      if(waiting)return;
    }
    const captions=[extra?'Продолжить':'Начать игру','Настройки','Об игре'];
    const index=options.includes(hover)?options.indexOf(hover):focusIndex;
    options.forEach((id,i)=>{
      const x=mid-w/2,y=buttons+i*gap+(i?3+extra:0);
      const dt=age-OpeningScore.buttons[i];
      if(dt<-.131)return;
      const p=between(dt,-.13,0);
      ctx.save();ctx.globalAlpha=p;
      ctx.translate(round((p-1)*(stack?0:44)+3*pulse(dt,-.04,0,0,.09)),round((1-p)*(stack?12:0)));
      button(id,captions[i],x,y,w,index===i,i?0:extra);
      ctx.restore();
    });
    if(!ready)return;
    if(!reduced.matches){
      target('replayOpening','Повторить заставку',bossX-54*size,rail-127*size,108*size,96*size);
    }
    if(H>405&&stack){
      label('Маркетинг и аналитика',mid,buttons+extra+gap*3+2,ice,1,'center',.5);
    }
  }
  function screen(){
    const mid=round(W/2),x=mid-145,y=round((H-236)/2);
    rect(0,0,W,H,'#090e25c7');cityPanel(x,y,290,236,'#978cb9');
    const config=menu==='settings',says=config&&Keep.note;
    label(says||(config?'НАСТРОЙКИ':menu==='restore'?'ДРУГОЙ ПРОГРЕСС':'ОБ ИГРЕ'),mid,y+(says?16:13),says?mint:gold,says?1:2,'center',.5);
    rect(x+16,y+36,258,1,'#4e4b72');
    if(config){
      Volume.rows(x,y+41);
      action('calm',reduced.matches?'Анимация · минимум':'Анимация · полная',x+15,y+(save.playtest?148:141),260);
      if(!save.playtest){
        action('keep-save','Прогресс в файл',x+15,y+170,127,false,'Сохранить прогресс в файл',25,1);
        action('keep-load','Загрузить файл',x+148,y+170,127,false,'Загрузить прогресс из файла',25,1);
      }
    }else if(menu==='restore'){
      const {progress,saved}=Keep.found,lines=[['В файле'+(saved?' от '+Keep.days(saved):''),progress,mint],['Сейчас в игре',save,ice]];
      lines.forEach(([name,own,c],i)=>{
        label(name,x+20,y+50+i*34,paper,1.25,'left',.5);
        label(Career.role(own)+' · '+Skills.ready(own)+'%',x+20,y+65+i*34,c,1,'left',.5);
      });
      label('Прогресс из файла встанет на место',mid,y+124,paper,1,'center',.5);
      label('нынешнего. Заменить?',mid,y+138,paper,1,'center',.5);
      action('keep-yes','Заменить',x+15,y+166,260);
    }else{
      const lines=[
        ['BIG SCARY BOSS',mint],['Первое собеседование в маркетинге.',paper],
        ['Выучи 105 терминов у Мастера Ли.',paper],['На каждом собеседовании нужно',paper],
        ['расшифровать 15 сокращений.',paper],['Вводи ответ по буквам на английском.',paper],
        ['Семь боссов ждут тебя в городе.',gold]];
      lines.forEach(([line,c],i)=>label(line,mid,y+(i?48:43)+i*16,c,i?1:1.5,'center',.5));
      action('day-replay','Смотреть «Первый день»',x+15,y+166,260);
    }
    action('backTitle',menu==='restore'?'Оставить как есть':'Назад',x+15,y+198,260,true);
  }
  function ui(t){
    if(menu==='main'){
      home(t);soundControl(W-34,7,audio.muted);
    }else{
      screen();
      if(menu==='about')soundControl(round(W/2)+109,round((H-236)/2)+6,audio.muted);
    }
  }
  function enter(){
    menu='main';focusIndex=0;changeMode('title');showMenu(true);
  }
  function chooseItem(id){
    if(id==='opening'){advance();return;}
    if(id==='replayOpening'){playIntro();return;}
    if(id==='begin'||id==='day-replay'){
      score?.stop();score=null;
      const resume=continuing();
      if(!started&&id!=='day-replay'){
        started=true;
        if(!save.playtest)try{localStorage.setItem(startedKey,'1');}catch{}
      }
      menu='main';
      if(id==='day-replay'||!resume||DayStory.pending(save.firstDay)){
        DayComic.start(id==='day-replay');return;
      }
      selection=Progress.ids.indexOf(save.current)+1;
      audio.tone(440,661,.22,.13,0,'triangle');audio.tone(880,880,.32,.094,.095);
      changeMode('lobby');CityCamera.arrive(selection);return;
    }
    if(id==='keep-save'){Keep.download();audio.tone(590,716,.13,.14,0,'triangle');return;}
    if(id==='keep-load'){Keep.pick(()=>{menu='restore';hover='';dirty=true;announce();});return;}
    if(id==='keep-yes'){if(!Keep.load()){menu='settings';hover='';}return;}
    if(id==='settings'||id==='about'||id==='backTitle'){
      Keep.clear();
      if(phase==='opening')showMenu(true);
      menu=id==='backTitle'?'main':id;hover='';announce();
    }
    else if(id==='calm'){reduced.manual=!reduced.matches;}
    audio.mix();persist();audio.tone(590,716,.13,.14,0,'triangle');
  }
  function keypress(key){
    if(phase!=='ready'){
      if(key==='Escape'||key.startsWith('Arrow')){
        audio.start();showMenu(true);return true;
      }
      if(key==='Enter'||key===' '){choose('opening');return true;}
      return false;
    }
    if(key==='Escape'&&menu!=='main'){choose('backTitle');return true;}
    if(menu!=='main'){
      if(key.startsWith('Arrow')){
        const list=[...used].map(k=>controls.get(k));
        const direction=key==='ArrowDown'||key==='ArrowRight'?1:-1;
        const index=list.indexOf(document.activeElement);
        list[index<0?(direction>0?0:list.length-1):(index+direction+list.length)%list.length]?.focus();
        return true;
      }
      if(key==='Enter'||key===' '){choose('backTitle');return true;}
      return false;
    }
    if(key.startsWith('Arrow')){
      const step=key==='ArrowDown'||key==='ArrowRight'?1:-1;
      const old=options.indexOf(hover);
      focusIndex=((old<0?focusIndex:old)+step+3)%3;
      controls.get(options[focusIndex]).focus({preventScroll:true});dirty=true;return true;
    }
    if(key==='Enter'||key===' '){choose(options.includes(hover)?hover:options[focusIndex]);return true;}
    return false;
  }
  return {restore,persist,boot,update,skyline,draw,ui,enter,chooseItem,keypress,continuing,
    get menu(){return menu;},get phase(){return phase;},get age(){return age;}};
})();
