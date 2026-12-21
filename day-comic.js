'use strict';

// The story borrows the actual interview and tea-house sets. Compose a shot
// on their native grid, then crop it into a portrait or a landscape panel.
const DayComic=(()=>{
  let day,replay,entered,feedback,wrong,hitTime,plate,shot,facade;
  const night='#17182f',peach='#ff9b76',jade='#7ce4bd',blue='#93dbfc';
  const tea=()=>['tea','count','sign'].includes(day.step);
  const company=()=>companies[0];
  const chapter=()=>day.step==='bus'?0:tea()?2:['return','orders','award'].includes(day.step)?3:1;
  const age=()=>reduced.matches?1960:clock-entered;
  const accent=()=>[gold,peach,jade,gold][chapter()];
  const ads=()=>DayStory.ads[day.step==='return'?1:0];
  function page(){
    const {step,trial,typed}=day;
    const boss='BIG SCARY BOSS',li='МАСТЕР ЛИ',me='КАНДИДАТ';
    switch(step){
      case 'bus':return ['08:57','Первый день',me,'Только приехал. До собеседования три минуты. А где моя остановка?!','На собеседование'];
      case 'interview':return ['09:00','Пинг-Понг Медиа',boss,'Чайная запустила две рекламы. У какой клик дешевле?'];
      case 'offer':return trial?
        ['09:01','Пробная смена',boss,'У кота клик вдвое дешевле. Беру тебя на пробную смену!','За рабочий стол']:
        ['09:01','Второй шанс',boss,'Отказ! На чайник потратили меньше, но клик дороже. Сходи к Ли и возвращайся.','В чайную к Ли'];
      case 'desk':return ['09:15','Первый отчёт',me,'Босс ждёт отчёт. CPC? Кажется, пора познакомиться с хозяином чайной.','В чайную к Ли'];
      case 'tea':return ['09:30','Чайная',li,trial?
        'CPC — это цена клика. Делим расходы на число кликов. Давай проверим кота.':
        'Кота ты недооценил! Раздели расходы на число кликов. Получишь цену клика — CPC.','Попробовать'];
      case 'count':return ['09:35','Чайная',li,'Вчера я потратил 90 монет и получил 6 кликов. Сколько стоил один клик?'];
      case 'sign':return ['09:40','Чайная',li,typed===DayStory.code.length?
        'Отчёт готов. Кстати, кот за съёмку получил две рыбки. Это мы в расходы не включали.':
        'Верно, 15 монет! Впиши первые буквы слов Cost Per Click в отчёт.','К боссу'];
      case 'return':return ['10:00',trial?'Сдача отчёта':'Новая попытка',boss,trial?
        'Новые цифры от Ли! Оставляем рекламу с меньшим CPC. Какую?':
        'Вернулся? Вот новые цифры от Ли. У какой рекламы теперь ниже CPC?'];
      case 'orders':return ['10:01','Вопрос босса',boss,'У чайника 15 монет за клик, у кота 20. Значит, чайник точно продаст больше чая?'];
      case 'award':return ['10:02','Заказ выполнен',boss,
        'Именно! Клик ещё не покупка. Принимаю отчёт! Хочешь в штат? Пройди три урока у Ли.'];
    }
  }
  function description(){
    const [,where,who,text]=page();
    const details={
      bus:company().company+'. Вакансия стажёра.',
      tea:'Кот. 120 разделить на 12 равно 10. Чайник. 80 разделить на 4 равно 20.',
      sign:'Введено '+day.typed+' из 3. '+DayStory.code.slice(0,day.typed),
      award:'Получен значок «Первый заказ».'
    };
    return [where,who,feedback||text,details[day.step]].filter(Boolean).join('. ');
  }
  function savePoint(){
    if(replay){
      if(day.step==='done'&&!DayStory.earned(save.firstDay))Progress.recordDay(save,day);
      return;
    }
    Progress.recordDay(save,day);
  }
  function voice(){
    audio.stopVoice();
    switch(day.step){
      case 'bus':audio.play('nerves',0);break;
      case 'interview':
        audio.tone(523,523,.29,.1);audio.tone(784,784,.35,.08,.12);
        audio.mumble(0,6,0,reduced.matches?0:1.51);break;
      case 'offer':audio.play(day.trial?'correct':'miss',0);break;
      case 'desk':audio.clip('switch',.4);audio.mumble(8,5,0,.1);break;
      case 'award':audio.play('hired',0);break;
      case 'orders':case 'return':audio.mumble(0,5);break;
      default:audio.mentor(5,day.step!=='count');
    }
  }
  function enter(next){
    day=next;feedback=wrong='';entered=clock;hitTime=-1000;
    savePoint();changeMode('prologue');voice();
  }
  function start(repeat){
    replay=repeat;
    enter(!repeat&&DayStory.pending(save.firstDay)?save.firstDay:DayStory.restore({step:'bus'}));
  }
  function leave(lesson){
    audio.stopVoice();
    selection=replay?Progress.ids.indexOf(save.current)+1:0;
    plate=shot=facade=undefined;
    if(lesson){studyJob=company();startLesson(0);return;}
    changeMode('lobby');CityCamera.arrive(selection);
  }
  function chooseItem(id){
    if(!id.startsWith('day-'))return;
    const move=id.slice(4);
    if(move==='skip'){
      if(!DayStory.earned(day))day={step:'skip'};
      else day={step:'done'};
      savePoint();leave(false);return;
    }
    const result=DayStory.turn(day,move);
    if(!result)return;
    if(result.hint){
      wrong=move;feedback=result.hint;hitTime=clock;
      audio.stopVoice();audio.tone(232,174,.16,.14,0,'triangle');
      if(tea())audio.mentor(3);else audio.mumble(0,3,-1);
      announce();return;
    }
    const next=result.day;
    if(next.step==='done'){
      day=next;savePoint();leave(move==='lesson');return;
    }
    if(next.step===day.step){
      day=next;hitTime=clock;wrong=feedback='';hover='';
      audio.key(day.typed===DayStory.code.length);
      if(day.typed===DayStory.code.length){StudyFX.earn();audio.mentor(4,true);}
      savePoint();announce();return;
    }
    if(next.step==='sign'||next.step==='orders')StudyFX.earn();
    enter(next);
  }
  function keypress(key){
    const ids=DayStory.options(day).map(x=>'day-'+x);
    if(key==='Escape'){choose('day-skip');return true;}
    if(key.startsWith('Arrow')){
      const dir=key==='ArrowRight'||key==='ArrowDown'?1:-1,i=ids.indexOf(hover);
      controls.get(ids[i===-1?(dir>0?0:ids.length-1):(i+dir+ids.length)%ids.length])?.focus();
      return true;
    }
    if(key===' '||key==='Enter'){
      if(ids.includes(hover)||ids.length===1||day.step==='award')choose(ids.includes(hover)?hover:ids[0]);
      else controls.get(ids[0])?.focus();
      return true;
    }
    const letter=letterFor(key).toUpperCase();
    const id=day.step==='sign'?'day-'+letter:/^[123]$/.test(key)?ids[Number(key)-1]:'';
    if(ids.includes(id)){choose(id);return true;}
    return false;
  }

  // Miniature poster illustrations, also used on the desk and the pin.
  function cat(blink=false){
    poly(ink,-15,-15,-6,-10,5,-10,15,-15,14,3,11,10,5,13,-6,13,-12,10,-15,4);
    poly('#f69341',-13,-12,-6,-8,6,-8,13,-12,12,3,9,8,4,11,-5,11,-11,8,-13,3);
    both(()=>{
      poly('#bf5353',-11,-9,-6,-6,-11,-3);
      rect(-12,-1,4,2,'#bb4e2d');rect(-12,3,3,2,'#bb4e2d');
      oval(-5,5,5,4,paper);
      if(blink)path(ink,2,-8,1,-6,-1,-4,1);
      else{oval(-6,0,2,3,ink);rect(-6,-2,1,2,paper);}
      rect(-11,3,3,1,'#f56d62');line(-10,5,-16,4,ink);line(-10,7,-15,8,ink);
    });
    poly('#bf5353',-3,-8,2,-8,0,-3);rect(-2,3,4,2,'#c24949');
    path(ink,1,-3,6,-2,7,0,5,2,7,3,6);
    rect(-5,11,11,2,'#d73c58');oval(0,13,2,2,gold);rect(0,12,1,1,paper);
  }
  function kettle(t){
    oval(9,1,7,8,ink);oval(9,1,5,6,'#e9a349');oval(9,1,3,4,'#494879');
    poly(ink,-9,-2,-16,-7,-20,-7,-15,5,-6,10);poly(jade,-10,1,-17,-5,-14,3,-8,7);
    oval(-1,3,12,11,ink);oval(-1,3,10,9,'#329b9c');oval(-3,1,8,7,'#68d8bc');
    rect(-8,11,14,3,ink);rect(-6,11,10,1,gold);
    box(-10,-9,18,5,2,ink);rect(-8,-7,14,2,'#ffe199');oval(-1,-11,3,3,ink);oval(-1,-11,2,2,gold);
    spark(-5,0,paper,3);path('#13717f',1,-4,5,0,1,3,4);
    for(let i=0;i<7;i++)rect(-17+Math.sin(t/200+i*.8),-10-i,2,1,paper);
  }
  // Scale finished sprites, never their individual one-pixel scanlines.
  const sprites=new Map();
  function icon(key,draw,x,y,scale){
    if(!sprites.has(key)){
      const c=document.createElement('canvas'),prev=ctx;
      c.width=c.height=68;ctx=c.getContext('2d');at(34,34,draw);ctx=prev;
      sprites.set(key,c);
    }
    const r=round(34*scale);
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(sprites.get(key),round(x-r),round(y-r),r*2,r*2);
  }
  function medal(x,y,t,scale=1){
    const blink=t%3100>2900;
    icon('badge'+blink,()=>drawMedal(blink),x,y,scale);
    spark(x+14*scale,y-14*scale,paper,round((3+Math.sin(t/110)*1.5)*scale));
  }
  function drawMedal(blink){
      poly(ink,-17,10,17,10,20,31,0,24,-20,31);
      poly('#e64455',-15,10,15,10,18,27,0,21,-18,27);
      for(const [r,c] of [[23,ink],[21,'#b46334'],[20,gold],[18,paper],[16,'#95512e'],[15,'#4e3757']])oval(0,0,r,r,c);
      cat(blink);
  }
  // An old agency computer left on the applicant's desk.
  function workstation(){
    floorArt(0);
    rect(0,-20,480,275,'#44283e61');
    at(240,101,()=>{
      oval(0,79,105,9,'#4421389e');
      box(-78,47,156,28,4,ink);box(-75,50,150,22,3,'#a6715c');
      rect(-71,50,142,17,'#ffd19a');rect(-64,58,24,4,ink);rect(13,56,48,6,'#764251');
      for(let i=0;i<3;i++)rect(-31+i*7,58,4,3,'#b37450');
      box(-82,-67,164,120,11,ink);box(-79,-64,158,114,9,'#b87b66');box(-79,-64,155,106,9,'#f4bd83');
      rect(-71,-63,136,3,'#fff2b4');
      box(-70,-55,138,89,7,'#785060');box(-67,-51,132,83,7,ink);box(-63,-47,124,74,6,'#18434a');
      for(let j=-43;j<24;j+=3)rect(-60,j,118,1,'#122c3b84');
      label('ОТЧЁТ  01',0,-34,jade,1,'center');rect(-46,-21,92,1,'#3d8e86');
      label('CPC = ?',0,-11,'#c4ffb3',2,'center',1);
      for(let i=0;i<5;i++)rect(-63+i*6,38,3,3,'#935851');
      box(48,37,15,6,2,ink);rect(51,38,9,2,mint);
      poly(ink,-64,69,64,69,79,95,-79,95);poly('#ffc684',-63,71,63,71,74,92,-74,92);
      for(let j=0;j<3;j++)for(let i=-7;i<=7;i++)box(i*(8+j*.5)-3,73+j*6,7,5,1,i===7?'#cf534b':'#754354');
      rect(-21,85,43,5,'#915748');rect(-21,85,43,3,paper);
      rect(49,-66,34,30,'#783c48');rect(48,-68,34,30,'#ffdd65');rect(56,-71,18,6,'#e7975d');
      icon('cat',()=>cat(),65,-52,.79);
    });
  }
  function canvas(paint){
    const c=document.createElement('canvas'),prev=ctx;
    c.width=480;c.height=264;ctx=c.getContext('2d');
    at(0,28,paint);ctx=prev;return c;
  }
  function backdrop(){
    const tint=accent(),step=day.step;
    rect(0,0,W,H,night);
    poly('#262444',0,H,W,0,W,H);
    for(let j=0;j<H;j+=5)for(let i=(j%10?3:0);i<W;i+=5)rect(i,j,1,1,'#ffffff15');
    rect(0,0,W,3,tint);
    if(!shot)shot=canvas(()=>{});
    if(step==='interview'&&!reduced.matches)facade=canvas(()=>Commute.facade(company()));
    plate=canvas(()=>{
      if(step==='bus')Ride.paint('bus');
      else if(step==='desk')workstation();
      else if(tea())at(240,103,TeaRoom.backdrop);
      else floorArt(0);
    });
  }

  function layout(){
    const wide=W>=410&&W/H>=1.29;
    const w=wide?Math.max(201,Math.min(256,round(W*.445))):W-24;
    const h=wide?Math.min(237,H-59):Math.max(152,Math.min(250,round(H*.412)));
    const y=wide?round((H+36-h)/2):H-h-10;
    const x=wide?W-w-11:12;
    const panel={x:9,y:10,w:wide?x-22:W-18,h:wide?H-20:y-23};
    return {x,y,w,h,wide,panel};
  }
  function art(){
    const {panel:p,wide}=layout(),t=age(),step=day.step;
    const arriving=step==='interview'&&t<1480&&facade;
    const pop=step==='award',cheer=pop||step==='offer'&&day.trial;
    const miss=step==='offer'&&!day.trial||wrong&&clock-hitTime<440;
    const prev=ctx;
    ctx=shot.getContext('2d');
    ctx.drawImage(arriving?facade:plate,0,0);
    at(0,28,()=>{
      if(arriving){
        Commute.doors(t*1.8,company());
        if(t>1000){rect(0,-28,480,264,'#0c0919');redEyes((t-1000)*1.5,0);}
      }else if(step==='bus'){
        Ride.draw('bus',company(),t%6250);
        const a=round(2*Math.sin(t/165));
        for(const [x,y] of [[298,47],[305,57],[309,70]])line(x,y+a,x+5+(y-59)/6,y-7+(y-59)/3+a,gold,3);
      }else if(step==='desk'){
        if(t%1000<640)rect(284,108,9,2,mint);
        CityPaint.halo(240,98,81,'#69efb1',.15);
      }else if(tea()){
        at(240,103,()=>{
          TeaRoom.animate(t);
          masterLi(t,{explain:step==='tea',studying:step==='count',arrival:t,age:t,
            talking:!reduced.matches&&audio.speaking(),bright:step==='sign'&&day.typed===3,
            success:step==='sign'&&!wrong&&!reduced.matches?clock-hitTime:-1});
        });
      }else{
        floorDetail(0,t);
        character(t,{id:0,talking:audio.speaking(),mood:miss?-2:cheer?2:0,
          correct:cheer&&t<1550,miss:miss&&t<660,gestureAge:t,still:reduced.matches});
        if(step==='interview'&&t<1650)rect(0,-28,480,264,'#fff5bf'+(t<1540?'62':'25'));
      }
    });
    ctx=prev;ctx.imageSmoothingEnabled=false;
    const ratio=p.w/p.h;
    const open=between(t,0,750),z=arriving?1.09-.09*open:1+.04*(1-open);
    const height=Math.min(262,472/ratio,Math.max(tea()?201:215,175/ratio))*z;
    const sw=Math.min(480,round(height*ratio)),sh=Math.min(264,round(height));
    const cx=step==='bus'?229+7*open:tea()||arriving||step==='desk'?240:245;
    const cy=(tea()?100:step==='bus'?97:102)+(wide?0:10);
    const sx=Math.max(0,Math.min(480-sw,round(cx-sw/2)));
    const sy=Math.max(0,Math.min(264-sh,round(cy+28-sh/2)));
    rect(p.x-4,p.y-4,p.w+8,p.h+10,'#0c0e22');
    rect(p.x-2,p.y-2,p.w+4,p.h+4,paper);
    ctx.drawImage(shot,sx,sy,sw,sh,p.x,p.y,p.w,p.h);
    if(pop){
      const rand=rng(317);
      for(let i=0;i<36;i++){
        const x=rand(),k=rand();
        const y=(k+t*(.00018+rand()*.00017))%1;
        if(y>.21&&y<.6&&x>.24&&x<.76)continue;
        const u=p.x+4+x*(p.w-9),v=p.y+5+y*(p.h-10);
        if(i%4)rect(u,v,2+round(2*Math.cos(k*23+t/170)),3,[mint,peach,gold,blue][i%4]);
        else spark(u,v,paper,3);
      }
    }
  }
  function ribbon(x,y,stamp,where){
    const w=measure(stamp+'   '+where,1,.5)+14;
    poly(ink,x,y,x+w+6,y,x+w,y+20,x,y+20);
    poly(gold,x,y,x+42,y,x+37,y+16,x,y+16);
    label(stamp,x+5,y+5,ink,1,'left',.5);
    label(where,x+45,y+5,paper,1,'left',.5);
  }
  function header(l,stamp,where){
    const {panel:p,x,w,wide}=l;
    const y=wide?11:p.y+5;
    ribbon(p.x,p.y,stamp,where);
    if(wide){
      // Four linked stops: arrival, agency, tea and the second meeting.
      const span=w-126;
      for(let i=0;i<4;i++){
        const a=x+6+round(i*span/3);
        if(i<3)rect(a,y+10,round(span/3)+1,2,i<chapter()?gold:'#525073');
        poly(ink,a,y+4,a+7,y+11,a,y+18,a-7,y+11);
        const col=i===chapter()?accent():i<chapter()?gold:'#625d82';
        poly(col,a,y+6,a+5,y+11,a,y+16,a-5,y+11);
        if(i===chapter())rect(a-1,y+10,2,2,ink);
      }
    }
    const right=wide?x+w:p.x+p.w-5;
    if(day.step!=='award')action('day-skip','Пропустить',right-103,y,71,false,'Пропустить первый день и открыть город');
    soundControl(right-26,y,audio.muted);
  }
  function talk(l,who,text){
    const {x,y,w,h,wide}=l;
    const max=h<180?63:h<210?80:94;
    const size=wrap(text,w-21,1.5,.5).length*15+22<=max?1.5:1;
    const rows=wrap(text,w-21,size,.5),dy=8*size+3;
    const height=Math.max(h<180?48:63,rows.length*dy+21);
    const yy=y+4;
    const tint=feedback?peach:accent();
    box(x-2,yy-1,w+4,height+5,7,'#0e1026');
    box(x,yy,w,height,6,feedback?'#ffdfb8':paper);
    if(wide){
      poly('#0e1026',x-1,yy+16,x-14,yy+18,x,yy+33);
      poly(feedback?'#ffdfb8':paper,x+1,yy+18,x-10,yy+19,x+1,yy+31);
    }else{
      poly('#0e1026',x+w-43,yy+2,x+w-30,yy-12,x+w-26,yy+2);
      poly(feedback?'#ffdfb8':paper,x+w-41,yy+3,x+w-31,yy-8,x+w-28,yy+3);
    }
    const head=feedback?'ПОДСКАЗКА':who;
    const width=measure(head,1,.5)+16;
    box(x+9,yy-6,width+2,17,3,ink);box(x+10,yy-5,width,14,2,tint);
    label(head,x+17,yy-2,ink,1,'left',.5);
    rows.forEach((row,i)=>label(row,x+w/2,yy+5+round((height-rows.length*dy)/2)+i*dy,ink,size,'center',.5));
    return yy+height+7;
  }
  function ticket(x,y,w,h){
    // Invitation printed on a perforated bus ticket.
    const tall=h>=53,large=h>=90;
    y+=round((h-Math.min(h,107))/2);h=Math.min(h,107);
    box(x,y+3,w,h,3,'#0d1026');
    box(x,y,w,h,3,'#efaa61');box(x,y,w,h-3,3,'#ffdf9c');
    const seam=x+(large?54:43);
    for(let j=4;j<h-3;j+=5)rect(seam,y+j,1,2,'#b66d52');
    for(const dy of [0,h-2])oval(seam,y+dy,3,3,night);
    if(large){
      label('01',x+27,y+9,'#a14f38',1.5,'center',.5);
      for(let i=0;i<34;i++)if(i%3!==0&&i%7!==2)rect(x+10+i,y+h-22,1,11,'#863f42');
      for(const dy of [10,h-14])rect(seam+11,y+dy,w-76,1,'#d18451');
    }
    at((seam+x)/2,y+h/2-1,()=>{
      line(-5,-4,7,8,ink,5);line(-5,-4,8,9,'#c35b33',2);
      oval(-4,-3,8,8,ink);oval(-4,-4,7,7,'#ec4943');rect(-9,-7,4,2,'#ff9471');
      oval(7,-8,4,4,ink);oval(7,-8,3,3,paper);
    });
    const cx=(seam+x+w)/2;
    if(tall)label('ПРИГЛАШЕНИЕ',cx,y+h/2-22,'#9f4540',1,'center',.5);
    const size=measure(company().company,1.5,.5)<x+w-seam-7?1.5:1;
    label(company().company,cx,y+h/2-(tall?8:12),ink,size,'center',.5);
    label('Стажёр · 09:00',cx,y+h/2+(tall?8:2),'#833547',1,'center',.5);
  }
  function poster(id,ad,x,y,w,h,i){
    const active=hover===id,selected=wrong===id.slice(4);
    const lift=active&&!reduced.matches?2:0;
    y-=lift;
    const theme=i?blue:peach,light=active?gold:selected?'#ff9075':theme;
    box(x,y+3,w,h,5,'#0f0e24');
    box(x,y,w,h,5,light);box(x+2,y+2,w-4,h-5,4,active?'#fff2b0':paper);
    const band=Math.floor(h*.47),small=h<85;
    box(x+2,y+2,w-4,band,3,i?'#434071':'#9e3e53');
    const v=y+2+round(band/2),a=x+w/2;
    for(const side of [-1,1]){
      const b=a+side*round(w*.31);
      spark(b,v-4,theme,2);spark(b-side*6,v+5,paper,1);
    }
    const scale=Math.min((band-3)/33,1.65)*(1+.12*pulse(age(),90+i*80,210+i*80,230+i*80,430+i*80));
    const tick=Math.floor(age()/160)%8,blink=age()%3100>2910;
    if(i)icon('pot'+tick,()=>kettle(tick*157),a,v,scale);
    else icon('cat'+blink,()=>cat(blink),a,v,scale);
    const end=y+band+3;
    const gap=(h-band-5)/3;
    const text=(str,j,col,size=1)=>label(str,a,end+(j+.5)*gap-4*size,col,size,'center',.5);
    text(ad.name,0,i?'#494387':'#a03541',small?1:1.5);
    text(ad.cost+' монет',1,ink,h>=116?1.5:1);
    const clicks=ad.clicks+(ad.clicks===4?' клика':' кликов');
    text(clicks,2,ink,h>=116?1.5:1);
    target(id,ad.name+'. '+ad.cost+' монет за '+clicks,x,y,w,h);
  }
  function report(x,y,w,h){
    const mid=x+w/2;
    const tall=h>=66;
    box(x,y,w,h,4,'#101627');
    if(tall)label('CPC = расходы / клики',mid,y+6,jade,h>=90?1.5:1,'center',.5);
    const dy=(h-(tall?20:0))/2;
    DayStory.ads[0].forEach((ad,i)=>{
      const cy=y+(tall?18:0)+(i+.5)*dy;
      const s=dy>=20?1.5:1;
      if(dy>34){
        const cost=DayStory.price(ad),len=(w-22)*cost/20*between(age(),220,890);
        rect(x+10,cy+10,w-22,3,'#303552');
        if(len)rect(x+10,cy+10,len,3,i?blue:peach);
      }
      label(ad.name,x+9,cy-4*s,i?blue:peach,s,'left',.5);
      label(ad.cost+' / '+ad.clicks+' =',x+w-46,cy-4*s,paper,s,'right',.5);
      label(''+DayStory.price(ad),x+w-10,cy-4*s,i?paper:mint,s,'right',.5);
    });
  }
  function receipt(x,y,w,h){
    const mid=x+w/2,step=day.step;
    const tall=h>=58;
    if(step==='count'){
      label('90 / 6 = ?',mid,y+h/2-9,gold,2,'center',1);
      return;
    }
    if(step==='sign'){
      const s=w>229&&h>=52?2:1.5;
      const words=company().terms.CPC.full.split(' ');
      let left=mid-measure(words.join(' '),s,.5)/2;
      const cy=y+h/2-(tall?12:5);
      words.forEach(([ch,...rest],i)=>{
        const lit=day.typed>i,here=day.typed===i;
        const col=lit?mint:here?gold:ice;
        box(left-2,cy-3,advance(ch,s,.5)+3,7*s+6,2,lit?'#284c49':'#0e1025');
        if(lit)label(ch,left,cy,col,s,'left',.5);
        else rect(left,cy+6*s,5*s,2,col);
        left+=advance(ch,s,.5);
        label(rest.join(''),left,cy,paper,s,'left',.5);
        left+=measure(rest.join('')+' ',s,.5)+s;
      });
      if(tall)label('Цена клика · 15 монет',mid,y+h/2+10,ice,1,'center',.5);
      return;
    }
    if(step==='award'){
      const s=Math.min(h/57,1.23),left=mid-62;
      medal(left,y+h/2-3,age(),s);
      label('ЗНАЧОК',mid+26,y+h/2-14,mint,1,'center',.5);
      label('Первый заказ',mid+26,y+h/2+1,gold,1.5,'center',.5);
      return;
    }
    const title=step==='desk'?'КЛИЕНТ · ЛИ':day.trial?'ПРИНЯТ НА ДЕНЬ':'ОТКАЗ';
    const tint=step==='offer'&&!day.trial?peach:jade;
    const width=measure(title,1.5,1)+31;
    at(mid,y+h/2,()=>{
      const zoom=1+.3*(1-between(age(),0,160));ctx.scale(zoom,zoom);
      box(-width/2,-14,width,28,3,tint);box(-width/2+2,-12,width-4,24,2,night);
      label(title,0,-5,tint,1.5,'center',1);
    });
  }
  function ui(){
    const l=layout(),{x,y,w,h}=l,step=day.step;
    const [stamp,where,who,text,button]=page();
    header(l,stamp,where);
    StudyFX.draw(l.panel.x+l.panel.w/2,l.panel.y+l.panel.h/2,Math.min(l.panel.h,l.panel.w)/178);
    const top=talk(l,who,feedback||text);
    const ids=DayStory.options(day),bottom=y+h;
    if(step==='interview'||step==='return'){
      const width=Math.floor((w-9)/2);
      ads().forEach((ad,i)=>poster('day-'+ids[i],ad,x+(width+9)*i,top+2,width,bottom-top-4,i));
      return;
    }
    const buttonH=!l.wide&&H>=480?35:25;
    function control(move,caption,left,width,primary=false,atY=bottom-buttonH){
      Learn.button('day-'+move,caption,left,atY,width,buttonH,primary,caption,primary?1:0);
    }
    if(step==='orders'){
      const gap=Math.min(43,Math.floor((bottom-top)/2));
      const u=round(top+(bottom-top-2*gap)/2);
      control('yes','Да, клик дешевле',x,w,false,u+round((gap-buttonH)/2));
      control('sales','А сколько покупок?',x,w,false,u+gap+round((gap-buttonH)/2));
      return;
    }
    const room=bottom-top-buttonH-6;
    if(step==='tea')report(x,top,w,room);
    else if(step==='bus')ticket(x,top+1,w,room-2);
    else receipt(x,top,w,room);
    if(ids.length===3){
      const width=Math.floor((w-14)/3);
      ids.forEach((move,i)=>control(move,move,x+i*(width+7),width));
    }else if(step==='award'){
      control('city','В город',x,69);
      control('lesson','К уроку 1',x+75,w-75,true);
    }else control('next',button,x,w,true);
  }
  return {start,tea,description,backdrop,art,ui,chooseItem,keypress,medal};
})();
