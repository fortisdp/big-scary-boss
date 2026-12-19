'use strict';

// A painted dusk skyline. The foreground, lit windows and cast animate separately.
const TitleScreen=(()=>{
  const settingsKey='big-scary-boss-settings',startedKey='big-scary-boss-started';
  const options=['begin','settings','about'];
  let menu='main',focusIndex=0,opened=1000,stars=[],windows=[];
  let started=false;
  function restore(){
    try{
      started=localStorage.getItem(startedKey)==='1';
      const data=JSON.parse(localStorage.getItem(settingsKey));
      if(!data)return;
      audio.muted=data.muted===true;
      audio.music=data.music!==false;
      for(const k of ['musicVolume','effectVolume'])if(Number.isInteger(data[k])&&data[k]>=0&&data[k]<=10)audio[k]=data[k];
      if(typeof data.calm==='boolean')reduced.manual=data.calm;
    }catch{}
  }
  function persist(){
    const {musicVolume,effectVolume,music,muted}=audio;
    try{localStorage.setItem(settingsKey,JSON.stringify({musicVolume,effectVolume,music,muted,calm:reduced.manual}));}catch{}
  }
  function continuing(){return started||Object.values(save.lessons).some(a=>a.some(Boolean));}
  function layout(){
    const stack=H>W*1.03;
    const mid=round(stack?W/2:W*.252);
    const w=Math.min(stack?222:202,round(W*(stack?.72:.415)));
    const gap=stack?Math.min(46,round(H*.079)):Math.min(39,round(H*.126));
    const buttons=round(stack?H-3*gap-23:H*.532);
    const x=round(stack?W/2:W*.744);
    const rail=round(stack?buttons-14:H*.755);
    const size=stack?Math.min(W/201,(rail-H*.335-14)/130):Math.min(W*.49/180,H*.677/132);
    const top=round(stack?Math.min(rail-131*size-50,H*.31):H*.146);
    const lw=round(stack?Math.min(W*.83,top*2.05):Math.min(W*.423,H*.753));
    return {stack,mid,w,gap,buttons,x,rail,size,lw};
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
  function titan(t,rise){
    const {rail,size,x,stack}=layout();
    const lift=round((1-rise)*145);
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
        at(0,bob,()=>{
          bossHead(0,-1,t%3910<105,false,false,false,t);
          const shine=(t%5200-3350)/6;
          if(shine>-35&&shine< -11)both(()=>poly('#ffffffce',shine,-10,shine+3,-10,shine+8,2,shine+5,2));
          at(40,-42+round(2*Math.sin(t/235)),()=>{
            for(let i=0;i<4;i++){
              ctx.rotate(Math.PI/2);
              path(ink,5,0,-10,1,-5,5,-1,9,0);
              path('#ff5044',2,1,-9,2,-4,6,0,10,1);
            }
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
        at(-58,round(lift*.14),()=>{
          if(rise<.45)return;
          box(-21,-13,42,18,8,ink);box(-18,-11,37,12,6,'#e06b4b');
          for(let i=0;i<4;i++){
            const tap=i===3&&side===1?round(pulse(t%3600,500,620,665,745)*4):0;
            const a=-19+i*9,b=[-6,-10,-12,-9][i]-tap;
            box(a,b-2,13,20,5,ink);box(a+2,b,9,16,3,'#d85842');
            box(a+2,b,9,13,3,'#ffa46b');box(a+4,b+2,6,4,2,'#ffda90');
            rect(a+4,b+9,5,1,'#ec8156');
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
    const age=reduced.matches?2350:t-opened,{rail,x,size}=layout();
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
    titan(t,between(age,40,620));
  }
  const letters={
    B:[126,127,99,126,99,127,126],I:[63,63,12,12,12,63,63],G:[62,127,96,111,99,127,62],
    S:[63,127,96,62,3,127,126],C:[63,127,96,96,96,127,63],A:[62,127,99,99,127,99,99],
    R:[126,127,99,126,124,110,103],Y:[99,99,119,62,28,28,28],O:[62,127,99,99,99,127,62]
  };
  function lettering(text,x,y,width,age,large){
    const spacing=large?1:1.65;
    const units=large?31:65+7*(spacing-1),s=width/units;
    const cells=[];
    let u=0;
    for(const [i,ch] of [...text].entries()){
      if(ch===' '){u+=4;continue;}
      const n=ch==='I'?6:7;
      const dt=age-i*(large?48:28);
      const drop=-H*(1-between(dt,0,360))+4*pulse(dt,310,360,360,444);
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
  function button(id,caption,x,y,w,on){
    const primary=id==='begin',h=primary?29:25;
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
    label(caption,x+w/2,y+(primary?fontSize===2?6:8:5),primary?ink:on?gold:paper,fontSize,'center',.5);
    target(id,caption,x,y,w,h+2);
  }
  function home(t){
    const {stack,mid,w,buttons,lw,gap}=layout(),age=reduced.matches?2400:t-opened;
    const titleH=round(lw*(7/65+7/31))+10;
    const y=round(stack?Math.max(27,H*.065):(buttons-titleH)*.45);
    const y2=y+round(lw*7/65)+9;
    lettering('BIG SCARY',mid,y,lw,age,false);
    lettering('BOSS',mid,y2,lw,age-249,true);
    if(age>850){
      for(const [i,[u,v]] of [[-.48,.08],[.47,.51],[-.22,.82],[.27,.14]].entries()){
        const f=Math.sin(t/370+i*1.6);
        if(f>.35)spark(mid+u*lw,y+v*titleH,'#ffffdd',round(2+f*3));
      }
    }
    const captions=[continuing()?'Продолжить':'Начать игру','Настройки','Об игре'];
    const index=options.includes(hover)?options.indexOf(hover):focusIndex;
    options.forEach((id,i)=>{
      const x=mid-w/2,y=buttons+i*gap+(i?3:0);
      const p=between(age,470+i*65,765+i*65);
      ctx.save();ctx.globalAlpha=p;ctx.translate(round((p-1)*42),0);
      button(id,captions[i],x,y,w,index===i);
      ctx.restore();
    });
    if(H>405&&stack){
      const c=continuing()?('Изучено терминов  '+Object.values(save.lessons).flat().filter(Boolean).length+' / 105'):'Маркетинг и аналитика';
      label(c,mid,buttons+gap*3+2,ice,1,'center',.5);
    }
  }
  function screen(){
    const mid=round(W/2),x=mid-145,y=round((H-236)/2);
    rect(0,0,W,H,'#090e25c7');cityPanel(x,y,290,236,'#978cb9');
    const config=menu==='settings';
    label(config?'НАСТРОЙКИ':'ОБ ИГРЕ',mid,y+13,gold,2,'center',.5);
    rect(x+16,y+36,258,1,'#4e4b72');
    if(config){
      const controls=[['musicVolume','Музыка'],['effectVolume','Эффекты']];
      controls.forEach(([key,name],i)=>{
        const v=y+45+i*35,level=key==='musicVolume'&&!audio.music?0:audio[key];
        label(name,x+15,v+8,paper,1.5,'left',.5);
        for(let j=0;j<10;j++){
          rect(x+126+j*11,v+7,9,11,'#0e1226');
          if(j<level)rect(x+127+j*11,v+8,7,9,audio.muted?'#687594':i?gold:mint);
        }
        for(const s of [-1,1]){
          const a=x+(s<0?94:244),id=key+(s<0?'Down':'Up');
          action(id,s<0?'-':'+',a,v,28,false,name+' '+level+' из 10, '+(s<0?'тише':'громче'));
        }
      });
      action('master',audio.muted?'Звук выключен':'Звук включён',x+15,y+116,260);
      action('calm',reduced.matches?'Анимация · минимум':'Анимация · полная',x+15,y+148,260);
      label('Изменения сохраняются автоматически',mid,y+181,ice,1,'center',.5);
    }else{
      const lines=[
        ['BIG SCARY BOSS',mint],['Первое собеседование в маркетинге.',paper],
        ['Выучи 105 терминов у Мастера Ли.',paper],['В каждом офисе пройди три урока,',paper],
        ['затем расшифруй 15 сокращений.',paper],['Вводи ответ по буквам на английском.',paper],
        ['Семь боссов ждут тебя в городе.',gold],['Поищи секреты на карте. Иногда',ice],
        ['одного нажатия недостаточно.',ice]];
      lines.forEach(([line,c],i)=>label(line,mid,y+46+i*16,c,i?1:1.5,'center',.5));
    }
    action('backTitle','Назад',x+15,y+198,260,true);
  }
  function ui(t){
    if(menu==='main'){
      home(t);soundControl(W-34,7,audio.muted);
    }else screen();
  }
  function enter(){
    menu='main';opened=clock;focusIndex=0;changeMode('title');
  }
  function chooseItem(id){
    if(id==='begin'){
      const resume=continuing();
      if(!started){
        started=true;try{localStorage.setItem(startedKey,'1');}catch{}
      }
      selection=resume?Progress.ids.indexOf(save.current)+1:0;
      audio.tone(440,661,.22,.13,0,'triangle');audio.tone(880,880,.32,.094,.095);
      changeMode('lobby');return;
    }
    if(id==='settings'||id==='about'||id==='backTitle'){
      menu=id==='backTitle'?'main':id;hover='';opened=clock-2500;announce();
    }else if(id==='master'){audio.toggle();}
    else if(id==='calm'){reduced.manual=!reduced.matches;}
    else for(const k of ['musicVolume','effectVolume'])if(id.startsWith(k)){
      if(k==='musicVolume'&&!audio.music){audio.music=true;audio.musicVolume=0;}
      audio[k]=Math.min(10,Math.max(0,audio[k]+(id.endsWith('Up')?1:-1)));
      if(audio.muted&&audio[k])audio.toggle();
    }
    audio.mix();persist();audio.tone(590,716,.13,.14,0,'triangle');
  }
  function keypress(key){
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
  return {restore,persist,skyline,draw,ui,enter,chooseItem,keypress,continuing,get menu(){return menu;}};
})();
