'use strict';
// Tea house, in local coordinates relative to the master's nose.
function teaHouse(){
  rect(-360,-490,940,920,'#66384a');
  for(let x=-350;x<580;x+=32){
    rect(x,-440,30,500,'#b56250');rect(x,-440,27,500,'#de875a');
    for(let j=0;j<6;j++)rect(x+3+j*4,-440,1,500,'#cc7353');
  }
  box(-166,-322,332,362,6,ink);rect(-160,-320,320,355,'#793952');
  for(const [y,c] of [[-310,'#6876b0'],[-123,'#e07b91'],[-79,'#ffab79'],[-47,'#ffda90']])rect(-154,y,308,32-y,c);
  oval(-96,-36,23,23,'#fff3b4');
  const rand=rng(65);
  for(let i=0;i<26;i++){
    const x=-154+i*12,h=16+round(rand()*53);
    rect(x,32-h,11,h,'#78517a');rect(x,32-h,3,h,'#b46478');
    for(let j=0;j<h-6;j+=6)rect(x+5,35-h+j,4,2,rand()>.4?gold:'#493657');
  }
  if(H>430){
    const rand=rng(621);
    for(let j=0;j<15;j++){
      const x=round(rand()*264)-132,y=round(rand()*106)-218;
      box(x-20,y,40,4,2,'#fce5d35c');box(x-13,y-4,14,6,3,'#fce5d35c');
    }
    for(const x of [-143,-73,0,73,143]){
      rect(x-2,-300,4,102,ink);
      box(x-15,-206,31,40,9,ink);box(x-13,-204,27,36,7,'#cf3741');
      box(x-8,-203,17,34,5,'#ff8145');rect(x-3,-202,6,32,gold);
      for(let j=-201;j<-168;j+=6)rect(x-12,j,25,1,'#aa3b40');
      rect(x-5,-168,11,6,ink);rect(x-1,-163,3,9,gold);rect(x-3,-156,7,5,red);
    }
  }
  for(const x of [-156,-66,61,151]){
    rect(x,-320,6,356,'#4b263f');rect(x,-320,2,356,'#a34b43');
  }
  for(const y of [-91,-22,23])rect(-158,y,316,5,'#542c3f');
  for(const x of [-137,126]){
    rect(x,-280,4,224,ink);
    box(x-15,-64,34,43,9,ink);box(x-13,-62,30,39,8,'#b52f40');
    box(x-10,-60,24,34,7,'#ff613b');box(x-6,-60,16,34,6,'#ffae43');
    for(let j=-56;j<-26;j+=6)rect(x-11,j,26,1,'#d34835');
    spark(x+2,-43,paper,5);rect(x-5,-23,14,5,ink);rect(x,-18,4,13,red);rect(x-2,-9,8,5,gold);
  }
  for(const x of [-224,172]){
    rect(x,-75,52,110,'#5a3240');rect(x+3,-73,46,106,'#336b67');rect(x+7,-63,38,86,paper);
    for(const y of [-76,31])box(x-4,y,60,6,2,ink);
    oval(x+26,-41,11,11,'#f55c44');
    poly('#458679',x+7,-9,x+26,-39,x+45,-9);poly('#204858',x+7,4,x+31,-28,x+45,-11,x+45,13);
    rect(x+11,14,25,2,'#759984');
  }
  rect(-340,43,920,450,'#dfab66');
  for(let i=0;i<400;i+=4)rect(-340,i+45,920,1,'#b38559');
  for(const x of [-333,-162,0,162,333])line(x,43,2*x,403,'#5d6548',4);
  for(const y of [45,126,242])rect(-340,y,920,4,'#5d6548');
  box(-173,49,346,43,6,ink);box(-169,52,338,33,4,'#ad5540');rect(-168,53,336,9,'#f5a353');
  for(const x of [-160,142])rect(x,91,17,27,'#622f36');
  at(-98,51,()=>{
    path(ink,8,-3,0,-11,-17,0,-30,-8,-40);path('#a15b37',4,-2,0,-9,-16,2,-30,-7,-40);
    path(ink,4,-6,-14,10,-20,18,-28);
    for(const [x,y,w] of [[-12,-41,22],[16,-29,14],[-18,-19,13]]){
      oval(x,y,w,9,ink);oval(x,y-1,w-2,7,'#236358');oval(x-3,y-4,w-6,5,'#6eaf52');rect(x-6,y-8,9,2,'#c8e170');
    }
    box(-21,-2,43,12,4,ink);rect(-16,0,33,6,'#477e88');rect(-21,-2,42,2,'#9bdcb6');
  });
}
function vapor(x,y,t){
  for(let i=0;i<3;i++){
    const dy=(t/104+i*7)%20;
    path('#fff6db98',2,x+Math.sin(dy)*2,y-dy,x+3,y-dy-3,x,y-dy-6);
  }
}
function teaPot(t){
  at(98,49,()=>{
    oval(0,8,28,4,'#723548');
    oval(13,-6,12,12,ink);oval(14,-6,8,8,'#f5a353');
    poly(ink,-12,-12,-32,-19,-33,-14,-19,1,-11,4);
    poly('#388c88',-12,-9,-29,-16,-21,-4,-14,1);
    box(-19,-18,38,29,11,ink);box(-16,-16,32,24,9,'#205364');box(-14,-15,25,19,7,'#3c9390');
    rect(-16,-6,32,3,gold);box(-12,-21,24,6,2,ink);rect(-9,-19,18,2,gold);oval(0,-23,4,3,ink);vapor(0,-28,t);
  });
}
function masterLi(t,mask=false,explain=false,nod=false,bright=false,studying=false,arrival=2000,talking=false){
  const bob=round(1.4*Math.sin(t/580)),lift=round(2*Math.cos(t/370));
  const skin='#ffb376',rose='#dd694d',snow='#fff5d5',shade='#92a6b6';
  const sip=!mask&&!explain&&!studying?Math.max(0,Math.sin(t/770))*22:0;
  both(()=>{
    box(-58,10,64,53,18,ink);box(-55,13,56,46,15,'#185061');
    poly('#28847b',-50,34,-36,16,-22,16,-7,53,-49,50);
    path(gold,3,-30,18,-5,46,-5,56);
  });
  at(0,bob+(nod?3:0),()=>{
    both(()=>{
      oval(-35,1,9,13,ink);oval(-35,0,6,10,skin);oval(-36,1,3,6,rose);
    });
    oval(0,-3,37,33,ink);oval(0,-4,34,30,rose);oval(0,-6,32,26,skin);
    // Pointed layers in the beard.
    for(const [n,c] of [[0,ink],[3,shade],[6,snow]])
      poly(c,-36+n,3,-20,13-n,-7,9,0,13,7,9,20,13-n,36-n,3,31-n,29,22,25,19,41-n,15,38,2+lift,60-n,-15,45-n,-24,27,-31+n,30);
    path('#d8daca',2,-10,30,-6,41,2,48,9,36);
    both(()=>{
      oval(-22,4,8,4,'#fa7b65');rect(-28,1,4,2,'#ffdab0');
      at(0,bright?-5:0,()=>{
        for(const [d,c] of [[0,ink],[2,shade],[4,snow]])
          poly(c,-38+d,-19,-26,-16,-18,-18,-5,-14-(mask?1:0),-2-d,-2,-14,-1-d,-19,3-d,-31,-1-d);
      });
    });
    if(talking){
      oval(0,18,8,10,ink);oval(0,24,5,2,red);
    }else{oval(0,17,10,6,ink);oval(0,20,6,2,red);}
    both(()=>{
      const m=mask?'#57293c':snow;
      poly(ink,1,9,-9,4,-17,8,-24,15,-32,14,-25,23,-13,22,0,16);
      poly(m,1,11,-10,7,-22,17,-27,17,-22,20,-14,19,1,13);
    });
    if(mask){rect(-37,8,74,2,'#8e4539');path(ink,3,-28,-13,-9,-6,-5,-6);path(ink,3,28,-13,9,-6,5,-6);}
    if(studying){
      // A pair of round reading glasses unfolds in front of the eyebrows.
      const a=between(arrival,250,610);
      const settle=Math.sin(Math.PI*between(arrival,610,790))*3;
      if(a>0)at(0,round((1-a)*-52+settle),()=>{
        ctx.globalAlpha*=a;
        path(ink,5,-33,-3,0,-6,33,-3);
        path(gold,2,-33,-3,0,-6,33,-3);
        both(()=>{
          oval(-16,-3,15,14,ink);oval(-16,-3,13,12,gold);
          oval(-16,-3,11,10,'#24304c');
          oval(-16,-4,9,8,'#417593');
          rect(-16,-6,3,7,ink);rect(-16,-6,2,2,paper);
          path('#b9ffff',2,-23,-4,-19,-8,-17,-8);
          if(arrival>610&&arrival<1130){
            spark(-24+round((arrival-610)/34),-7,paper,4);
          }
        });
      });
    }
    oval(0,5,10,8,ink);oval(0,4,8,6,rose);oval(-1,2,7,4,'#ff9754');rect(-4,0,5,2,paper);
    poly(ink,-60,-16,-54,-24,-5,-55,5,-55,54,-24,60,-16,57,-12,32,-15,0,-18,-32,-15,-57,-12);
    poly('#ad5438',-56,-17,-4,-52,4,-52,56,-17,0,-21);
    poly('#ef9e3f',-53,-19,-4,-52,3,-52,36,-23,-16,-22);
    for(let j=-4;j<=4;j++)line(j,-50,j*11,-22,j<1?'#ffce60':'#bf6531',2);
    path('#ffe481',2,-54,-18,-27,-21,0,-22,27,-21,53,-18);
    box(-7,-54,15,6,2,ink);rect(-4,-53,9,3,red);
  });
  both(side=>{
    const point=side>0?0:studying?1-between(arrival,20,420):explain?1:0;
    const ax=round(-20-29*point),ay=side>0?48-sip:round(23*point+(39+lift*2)*(1-point));
    const ex=round(-47-8*point);
    oval(-47,45,16,16,ink);oval(-47,45,13,13,'#164a5a');
    path(ink,22,ex-11,33,ax-17,ay-11);
    path('#277977',17,ex-9,36,ax-15,ay-8);
    path('#51af91',2,ex-6,38,ax-15,ay-6);
    box(ax-11,ay-4,15,17,4,ink);rect(ax-8,ay-2,10,12,gold);
    if(point>.2){
      const reach=round(16*point)+7;
      box(ax-3,ay-reach,10,reach+1,4,ink);box(ax-1,ay-reach+2,6,reach-1,3,skin);
    }
    box(ax-6,ay-8,19,19,6,ink);box(ax-4,ay-6,15,15,4,rose);
    for(let k=0;k<3;k++)box(ax-4,ay-6+k*4,12-k,3,1,skin);
  });
  at(20,44-sip,()=>{
    box(-13,-5,27,17,7,ink);box(-11,-3,23,12,5,paper);rect(-9,2,19,3,'#21868b');
    oval(0,-4,12,3,ink);oval(0,-4,10,1,'#cc7a32');vapor(2,-8,t);
  });
}

let lesson,studyJob,studyTime=0;
const checkDuration=2130;
const lessonTitles={explain:'Знакомство',check:'Проверка',drill:'Закрепление',mock:'Репетиция',done:'Итоги'};
function studyLayout(){
  if(mode==='school'){
    const side=W>=407;
    const width=side?Math.min(420,Math.max(293,round(W*.707))):W-14;
    const height=side?Math.min(H-53,241):Math.min(294,Math.max(215,H-134));
    const top=side?round((H+29-height)/2):H-height-7;
    const cy=side?round(H*.55):round((top+32)/2);
    const scale=side?Math.min(1.48,(W-width-13)/140):Math.min(W/195,1.75,(top-34)/125);
    return {top,height,width,scale,cy,side,sx:side?round((W-width-7)/2):round(W/2)};
  }
  const drill=mode==='lesson'&&['drill','mock'].includes(lesson.step);
  const base=H-(touchKeys&&drill?Math.min(175,H-347):0);
  const height=lesson.step==='done'?149:drill?125:132;
  const top=base-height-7;
  const scale=Math.min(W/195,1.75,(top-36)/125);
  return {top,height,scale,cy:round((top+32)/2)};
}
let masterSprite;
if(typeof module!=='undefined')module.exports={answerRows};
function studyArt(t){
  const {scale,cy,sx=W/2,side}=studyLayout();
  at(sx,cy,()=>teaPot(t));
  at(sx,cy+(side?round(54*(1-scale)):0),()=>{
    ctx.imageSmoothingEnabled=false;
    if(!masterSprite){
      masterSprite=document.createElement('canvas');
      masterSprite.width=166;masterSprite.height=136;
    }
    const previous=ctx;
    ctx=masterSprite.getContext('2d');ctx.clearRect(0,0,166,136);
    const teaching=mode==='lesson';
    const nod=teaching&&lesson.phase==='correct'&&(reduced.matches||clock-studyTime<420);
    const checking=teaching&&lesson.step==='check';
    const age=checking&&!reduced.matches?clock-studyTime:2000;
    const tilt=checking?round(4*Math.sin(Math.PI*between(age,140,660))):0;
    at(83,66+tilt,()=>masterLi(t,teaching&&lesson.mask,teaching&&lesson.step==='explain',nod,
      teaching&&lesson.streak>=12||checking,checking||teaching&&lesson.step==='drill',age,!reduced.matches&&audio.effectVolume>0&&audio.speaking()));
    if(checking&&age>590&&age<1480){
      const u=between(age,590,1480);
      for(let k=0;k<10;k++){
        const a=k*.63,r=49+u*27;
        spark(83+round(r*Math.cos(a)),62+round(.75*r*Math.sin(a)),k%2?paper:gold,round(1+5*Math.sin(Math.PI*u)));
      }
    }
    ctx=previous;
    ctx.drawImage(masterSprite,round(-83*scale),round(-66*scale),round(166*scale),round(136*scale));
  });
}
function centerText(text,cx,y,w,h,color=paper,maxSize=1.5,weight=.5){
  let s=maxSize,rows=wrap(text,w,s,weight);
  while(s>1&&rows.length*(s*8+3)>h){s-=.5;rows=wrap(text,w,s,weight);}
  const dy=s*8+3;
  rows.forEach((row,i)=>label(row,cx,y+(h-rows.length*dy)/2+1+i*dy,color,s,'center',weight));
}
// Reflow whole words, reserving a maximum of two rows even for EBITDA.
function answerRows(words,w){
  const gap=5,length=words.reduce((a,b)=>a+b);
  const single=Math.min(17,Math.floor((w-gap*(words.length-1))/length));
  if(single>=8)return {rows:[words],cell:single,dense:false,gap};
  let best={cell:0};
  for(let i=1;i<words.length;i++){
    const rows=[words.slice(0,i),words.slice(i)];
    const cell=Math.min(10,...rows.map(row=>Math.floor((w-gap*(row.length-1))/row.reduce((a,b)=>a+b))));
    if(cell>best.cell)best={rows,cell,dense:true,gap};
  }
  return best;
}
function slots(g,cx,y,w,miss=false){
  const {cell,dense,rows,gap}=answerRows(g.question.words,w);
  const size=dense?1:cell>=14?2:cell>=10?1.5:1;
  let k=0;
  rows.forEach((row,i)=>{
    let x=cx-(row.reduce((a,b)=>a+b)*cell+gap*(row.length-1))/2;
    row.forEach((n,j)=>{
      const baseline=round(y+(dense?4:5)+(i-(rows.length-1)/2)*12+(dense?0:(row.length-1)*1.5-j*3));
      for(let a=0;a<n;a++,k++,x+=cell){
        const filled=k<g.pos,now=k===g.pos;
        if(now)box(x,baseline-size*7-3,cell-1,size*7+6,1,miss?'#74273c':'#654839');
        rect(x+1,baseline,cell-3,2,filled?'#47b783':now?(miss?red:gold):'#9cadd2');
        const ch=filled?g.revealed[k]:now?(g.hint||(miss?'!':'')):'';
        if(ch)label(ch,x+cell/2,baseline-7*size-2,filled?mint:miss?red:gold,size,'center');
      }
      x+=gap;
    });
  });
}
function catalogue(){
  const {top:y,side,height:h,width:w}=studyLayout();
  const x=side?W-w-7:round((W-w)/2),cx=x+w/2;
  const state=Progress.status(save,studyJob.id),locked=state==='locked';
  const complete=save.lessons[studyJob.id],pad=10,inner=w-2*pad;
  const roomy=h>=265;
  const tabH=roomy?30:23,rowH=round((h-(roomy?146:120))/3);
  panel(x,y,w,h,true);
  function cell(id,caption,alt,a,b,c,d,style){
    const on=hover===id,active=style==='active',dim=style==='locked';
    const fill=active?gold:on?'#566aa1':dim?'#282f4e':style==='done'?'#204c50':style==='start'?'#654550':'#343f67';
    const text=active?ink:dim?ice:style==='done'?mint:style==='start'?gold:paper;
    box(a,b+2,c,d-2,3,ink);box(a,b,c,d-2,3,fill);
    rect(a+3,b,c-6,1,active?'#fff6b5':on?'#b4e0ff':'#ffffff31');
    if(on)rect(a+3,b+d-4,c-6,2,active?paper:gold);
    const size=!id.startsWith('topic')&&measure(caption,1.5,.5)<c-4&&d>=26?1.5:1;
    label(caption,a+c/2,b+round((d-3-size*7)/2),text,size,'center',.5);
    target(id,alt,a,b,c,d);
  }
  for(const [i,job] of companies.entries()){
    const row=i<4?0:1,j=i<4?i:i-4,n=row?3:4;
    const a=round(inner*j/n),c=round(inner*(j+1)/n)-a-2;
    const status=Progress.status(save,job.id),dim=status==='locked';
    const s=job===studyJob?'active':dim?'locked':status==='passed'?'done':'';
    cell('topic'+i,job.topic,job.topic+' · '+job.company+(dim?' · только просмотр':''),x+pad+a+1,y+10+row*(tabH+2),c,tabH,s);
  }
  const head=y+18+2*tabH;
  const title=studyJob.company;
  const level=locked?'Обзор':complete.filter(Boolean).length+' / 3';
  label(title,x+pad+2,head+3,gold,measure(title,1.5,.5)<inner-60?1.5:1,'left',.5);
  label(level,x+w-pad-2,head+5,locked?'#ffa690':mint,1,'right',.5);
  const labelW=Math.max(62,round(inner*.21));
  const cellW=(inner-labelW)/5;
  studyJob.lessons.forEach((codes,i)=>{
    const v=head+(roomy?32:24)+rowH*i,done=complete[i];
    const caption='Урок '+(i+1);
    cell('study'+i,caption,caption+' · '+codes.join(', '),x+pad,v,labelW-3,rowH-4,locked?'locked':done?'done':'start');
    if(done)path(mint,1,x+pad+3,v+4,x+pad+5,v+6,x+pad+9,v+2);
    codes.forEach((code,k)=>{
      const id='term-'+i+'-'+k,a=round(k*cellW),b=round((k+1)*cellW);
      cell(id,code,code+' · '+caption,x+pad+labelW+a,v,b-a-2,rowH-4,locked?'locked':'');
    });
  });
  if(locked){
    centerText('Можно читать. Для проверки пройди офис '+studyJob.index+' · '+companies[studyJob.index-1].company,cx,y+h-39,inner,32,'#ffbf97',1);
  }else if(state==='interview'||state==='passed'){
    action('office','На собеседование',cx-85,y+h-34,170,true);
  }else centerText('Выбери урок или отдельный термин',cx,y+h-38,inner,30,ice,1);
}
function studyUI(){
  const {top:y,height:h}=studyLayout(),cx=round(W/2),w=Math.min(448,W-14),x=round((W-w)/2);
  const book=mode==='school',l=lesson;
  if(book)action('menu','Карта',7,7,58);
  else if(l.step==='drill'&&l.canReview)action('backCard','Назад',7,7,58);
  else if(l.step!=='done')action('catalogue','Уроки',7,7,58);
  soundControl(W-34,6,audio.muted);
  const header=book?'МАСТЕР ЛИ':('УРОК '+(l.number+1)+' · '+lessonTitles[l.step].toUpperCase());
  const hw=Math.min(W-142,measure(header,1.5,.5)+24);
  panel(cx-round(hw/2),5,hw,26);centerText(header,cx,6,hw-12,23,gold);
  if(book){catalogue();return;}
  if(y>430&&l.step!=='check'){
    const saying=l.step==='done'?'Знаниям тоже нужно настояться.':
      ['Клик без конверсии — как чай без воды. Вроде налил, а пить нечего.',
       'Чай заваривают по листочку, а слова собирают по буквам.',
       'Не спеши. Хорошему ответу нужно время.',
       'Если забыл слово, вспомни пример.',
       'Сделаем глоток чая и попробуем сами.'][l.index%5];
    bubbleFrame(cx-126,56,252,62,true);centerText(saying,cx,61,228,47,ink);
  }
  panel(x,y,w,h,true);
  if(l.step==='check'){
    const age=reduced.matches?1250:clock-studyTime;
    const pulse=1+Math.sin(Math.PI*between(age,560,1090))*.075;
    at(cx,y+26,()=>{
      ctx.scale(pulse,pulse);
      label('ВРЕМЯ ПРОВЕРКИ',0,-8,gold,2,'center',1);
      for(const s of [-1,1])spark(s*108,0,mint,round(3+30*(pulse-1)));
    });
    centerText('Теперь твоя очередь! Вспомни все пять терминов. Время не ограничено.',cx,y+44,w-32,40,paper,1);
    action('backCard','Назад',x+12,y+95,81);
    action('forward','Начать',x+w-116,y+95,104,true);
    for(let j=0;j<5;j++)box(cx-25+10*j,y+104,7,5,1,age>j*330?mint:'#46587c');
  }else if(l.step==='done'){
    centerText('УРОК ПРОЙДЕН!',cx,y+5,w-20,21,mint,2);
    l.codes.forEach((code,i)=>{
      const lineY=y+29+16*i;
      label(code,x+16,lineY,gold,1,'left',.5);
      const full=l.job.terms[code].full;
      const rows=wrap(full,w-68,1,0);
      rows.forEach((row,r)=>label(row,cx+16,lineY+8*r-(rows.length>1?4:0),paper,1,'center'));
    });
    action('menu','На карту',cx-120,y+115,106);
    action('catalogue','К урокам',cx+5,y+115,115,true);
  }else if(l.step==='explain'){
    const t=l.term;
    label(l.preview?'ОБЗОР':'МАСТЕР ЛИ',x+13,y+10,gold,1,'left',.5);
    label('ТЕРМИН '+(l.index+1)+'/5',x+w-13,y+10,ice,1,'right',.5);
    label(l.code,cx,y+8,mint,2,'center',1);
    if(!l.card){
      let s=2,rows=wrap(t.full,w-36,s,.5);
      if(rows.length>2){s=1.5;rows=wrap(t.full,w-36,s,.5);}
      rows.forEach((r,i)=>{
        let left=cx-measure(r,s,.5)/2;
        for(const word of r.split(' ')){
          label(word,left,y+52+(i-(rows.length-1)/2)*19,paper,s,'left',.5);
          label(word[0],left,y+52+(i-(rows.length-1)/2)*19,gold,s,'left',.5);
          left+=measure(word+' ',s,.5)+s;
        }
      });
    }else{
      label(['','ЧТО ЭТО','КАК РАБОТАЕТ','ПРИМЕР'][l.card],cx,y+30,gold,1,'center',.5);
      centerText([null,t.what,t.tracks,t.example][l.card],cx,y+41,w-30,45);
    }
    for(let i=0;i<4;i++)box(cx-22+12*i,y+104,9,6,1,i<=l.card?gold:'#545d86');
    action('backCard','Назад',x+12,y+96,81);
    action('forward',l.lastCard?(l.preview?'К урокам':'К проверке'):'Далее',x+w-118,y+96,106,true);
  }else{
    const q=l.question,correct=l.phase==='correct';
    label((l.index+1)+' / '+l.queue.length,x+13,y+10,ice,1,'left',.5);
    label('СЕРИЯ '+l.streak,x+w-13,y+10,l.streak?mint:ice,1,'right',.5);
    label(q.kind==='calc'?'ВВЕДИ ЧИСЛО':q.kind==='name'?'СОКРАЩЕНИЕ':q.code,cx,y+8,gold,1.5,'center',.5);
    const rolePlay=l.step==='mock'&&W>=407;
    if(rolePlay){
      const bw=Math.min(146,round(W/2)-88),bx=cx-bw-78,by=round(y/2)-30;
      bubbleFrame(bx,by,bw,88,false);
      centerText(q.clue,bx+bw/2,by+5,bw-18,77,ink);
      label(l.mask?'BIG SCARY BOSS':'МАСТЕР ЛИ',cx,y+30,l.mask?paper:mint,1.5,'center',.5);
      for(let j=0;j<6;j++)box(cx-42+j*14,y+48,12,4,1,j<l.streak%6||l.streak>0&&l.streak%6===0?mint:'#545d86');
    }else centerText(q.clue,cx,y+23,w-22,34);
    slots(l,cx,y+76,w-26);
    const caption=correct?'Верно! Идём дальше.':l.hint?'Здесь нужна '+l.hint+'. Попробуй ещё раз.':l.misses?'Почти. Попробуй ещё раз.':l.mask?'Кхм! Я очень грозный босс.':q.kind==='full'?'Напечатай расшифровку по-английски.':'Не спеши. Я подожду.';
    centerText(caption,cx,y+98,w-20,19,correct?mint:l.hint?gold:ice,1);
    if(touchKeys)keypad(W,H,y+h-68,l,clock<keyUntil?pressedKey:'',false);
    else target('type','Ввести ответ',x,y+54,w,43);
  }
}
function openSchool(job){
  const entering=mode!=='school'&&mode!=='lesson';
  studyJob=job;audio.stopVoice();changeMode('school');
  if(entering){
    audio.tone(880,878,.36,.075);audio.tone(1319,1314,.49,.041,.09);
    audio.mentor(5,true);
  }
}
function startLesson(n,index=0){
  lesson=new Lesson(studyJob,n);
  lesson.preview=Progress.status(save,studyJob.id)==='locked';
  lesson.seek(index);changeMode('lesson');audio.tone(440,660,.21,.16);audio.mentor(4);
}
function studyBack(){
  if(!lesson.back()){openSchool(studyJob);return;}
  keys.blur();audio.stopVoice();audio.tone(526,392,.12,.09);makeRoom();dirty=true;announce();
}
function studyNext(){
  if(lesson.lastCard&&lesson.preview){openSchool(studyJob);return;}
  if(lesson.step==='done'){openSchool(studyJob);return;}
  if(!['explain','check'].includes(lesson.step)&&lesson.phase!=='correct')return;
  lesson.advance();
  if(lesson.step==='check'){
    studyTime=clock;
    if(reduced.matches)lesson.advance();
    else audio.tone(290,720,.25,.09,0,'noise');
  }
  if(lesson.step==='done'){
    audio.flourish();audio.mentor(4,true);
  }else{
    audio.tone(445,540,.12,.11);
    if(lesson.step==='explain'&&!lesson.card)audio.mentor(3);
    else if(lesson.step==='check'||(lesson.step==='mock'&&!lesson.index))audio.mentor(4,true);
  }
  makeRoom();dirty=true;announce();
}
function studyKey(key){
  const result=lesson.type(key);
  if(!result)return;
  audio.start();pressedKey=letterFor(key);keyUntil=clock+104;
  if(result!=='hint')audio.key(result==='correct');
  if(result==='correct'||result==='bonus')audio.tone(660,880,.27,.18);
  if(result==='correct')audio.mentor(2,true);
  if(result==='hint'&&lesson.misses===2)audio.mentor(2);
  if(result==='correct'&&lesson.step==='mock'&&lesson.index===lesson.queue.length-1)
    Progress.recordLesson(save,studyJob.id,lesson.number);
  studyTime=clock;dirty=true;
  live.textContent=lesson.hint?'Попробуй '+lesson.hint:lesson.revealed;
}
function studyAnnouncement(){
  if(mode==='school')return 'Мастер Ли. '+studyJob.company+'. '+(Progress.status(save,studyJob.id)==='locked'?'Доступен только просмотр.':'Выбери урок или термин.');
  if(lesson.step==='check')return 'Время проверки. Вспомни пять терминов. Время не ограничено.';
  if(lesson.step==='done')return 'Урок пройден. '+lesson.codes.join(', ');
  const t=lesson.term;
  if(lesson.step==='explain')return lesson.code+'. '+[t.full,t.what,t.tracks,t.example][lesson.card];
  const q=lesson.question;
  return (q.kind==='full'?q.code:q.kind==='name'?'Сокращение':'Число')+'. '+q.clue;
}
