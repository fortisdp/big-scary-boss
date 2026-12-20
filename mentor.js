'use strict';

// Timings are independent of speech volume. A silent lesson still has gestures.
function mentorPose(t,pose='idle',age=2000,success=-1){
  const breath=round(1.5*Math.sin(t/690));
  const sip=pose==='idle'?pulse(t%9300,2750,3760,4540,5590):0;
  const drink=pose==='idle'?pulse(t%9300,3650,3980,4350,4620):0;
  const point=pose==='teach'?pulse(age,40,460,1830,2430):pose==='check'?pulse(age,45,360,535,865):0;
  const think=pose==='idle'?pulse(t%9300,6420,6950,7770,8240):0;
  const nod=success<0?0:pulse(success,0,190,260,510);
  const blink=pulse(t%4700,1630,1690,1750,1840)+pulse(t%4700,3950,4010,4040,4120);
  return {breath,sip,drink,point,think,nod,blink};
}

function strawHat(t){
  // Alternating ribs, a braided edge and a tiny tea shoot.
  poly(ink,-63,-14,-59,-21,-9,-53,0,-55,9,-53,59,-21,63,-14,57,-11,27,-14,0,-15,-27,-14,-57,-11);
  poly('#754044',-58,-17,-6,-51,6,-51,58,-17,0,-19);
  poly('#b8623d',-56,-18,-5,-51,3,-51,47,-18,0,-20);
  poly('#de8e49',-54,-19,-6,-51,3,-51,24,-19,-6,-21);
  poly('#efaf5b',-43,-20,-6,-50,-2,-50,-10,-22);
  for(let j=-5;j<=5;j++){
    const x=j*10,b=-20+round(Math.abs(j)*.5);
    line(j,-49,x,b,j<0?'#c4793f':'#9b503b');
    line(j+1,-48,x+2,b,j<1?'#ffca6c':'#d88944');
    for(let k=0;k<3;k++){
      const f=.34+.2*k;
      rect(j+(x-j)*f,-49+(b+49)*f,3,1,j<1?'#ffdd85':'#efaa59');
    }
  }
  path('#ffe092',2,-57,-17,-34,-19,-1,-20,34,-19,57,-17);
  path('#a65439',1,-57,-14,-30,-16,0,-17,30,-16,57,-14);
  box(-7,-54,15,6,2,ink);rect(-4,-53,9,3,'#c75743');rect(-2,-53,4,1,gold);
  const bend=round(1.4*Math.sin(t/720));
  path(ink,3,32,-32,35+bend,-43,42+bend,-49);
  poly(ink,34+bend,-39,37+bend,-50,51+bend,-52,47+bend,-43);
  poly('#489276',36+bend,-42,39+bend,-49,48+bend,-50,45+bend,-45);
  line(37+bend,-43,46+bend,-49,'#a3cd78');
  poly(ink,35+bend,-38,28+bend,-43,28+bend,-52,36+bend,-47);
  poly('#72ae68',34+bend,-42,30+bend,-45,30+bend,-49,34+bend,-46);
  oval(32,-32,5,5,ink);oval(32,-32,3,3,gold);oval(32,-32,2,2,'#408b83');rect(31,-34,2,2,paper);
}

function masterLi(t,options={}){
  const {mask=false,explain=false,nod=false,bright=false,studying=false,
    arrival=2000,talking=false,age=2000,success=-1}=options;
  const pose=explain?'teach':studying?'check':mask?'mock':'idle';
  const m=mentorPose(t,pose,studying?arrival:age,success);
  const {breath,sip,drink,point,think}=m;
  const skin='#ffb47b',rose='#cb6052',snow='#fff0cb',shade='#a8a4af';
  const smile=nod||m.nod>.2||sip>.75||bright||think>.9;
  const shut=nod||m.nod>.2||sip>.75||think>.9||bright&&arrival<1500||m.blink>.52;
  const headY=breath+round((nod&&success<0?3:5*m.nod)+2*sip-3*drink);
  const headX=round(Math.sin(t/1410)*1.3+2*sip-2*think);
  const sway=round(2*Math.cos(t/730));
  both(()=>{
    box(-56,11+breath,61,52-breath,18,ink);box(-53,14+breath,56,46-breath,15,'#174152');
    poly('#23706a',-50,35,-37,18+breath,-17,16,-4,59,-46,55);
    poly('#37917b',-47,30,-34,17+breath,-25,15,-40,32);
    path('#15384b',9,-30,18,-5,46,-5,56);
    path('#d18c49',3,-30,18,-5,46,-5,56);
    path('#ffd67a',1,-29,18,-4,46,-4,55);
  });
  at(headX,headY,()=>{
    both(()=>{
      oval(-35,1,9,12,ink);oval(-35,0,6,9,skin);oval(-36,1,3,5,rose);
      oval(-38,10,3,4,ink);oval(-38,10,2,2,gold);
    });
    oval(0,-3,37,33,ink);oval(0,-4,34,30,rose);oval(0,-6,32,26,skin);
    // Layers of beard follow the chin with a small delay.
    const tip=sway+round(4*think),length=round(54+Math.sin(t/580)*2+(talking?2:0));
    for(const [n,c] of [[0,ink],[3,shade],[6,snow]])
      poly(c,-36+n,3,-20,13,-7,9,0,13,7,9,20,13,36-n,3,31-n,30,25,26,19,41-n,15,38,tip,length-n,-15,42-n,-22,31,-31+n,30);
    path('#d5c5b3',2,-12,30,-6,39,tip,44,7,38);path('#e1d0bb',2,16,27,12,34,9,34);
    both(()=>{
      oval(-23,5,8,4,'#ed7c61');rect(-27,3,4,2,'#ffc481');
      const look=t%7900>5700?-2:t%7900<1600?1:0;
      if(shut){
        path(ink,2,-24,1,-21,-2,-15,-2,-12,1);
      }else{
        oval(-17,-2,4,6,ink);rect(-19+look,-5,2,3,paper);
        rect(-18,1,3,1,'#80514c');
      }
      path('#b35246',1,-29,-1,-25,0,-28,1);
      at(0,mask?4:bright?-3:talking?-2:-1,()=>{
        poly(ink,-37,-15,-29,-11,-21,-15,-11,-14,-4,-9,-6,-4,-16,-6,-27,-4,-33,-7);
        poly(shade,-34,-12,-25,-10,-17,-13,-10,-11,-7,-7,-17,-8,-26,-6,-31,-8);
        poly(snow,-34,-13,-25,-10,-16,-13,-9,-10,-17,-10,-25,-8);
      });
    });
    if(talking){
      const jaw=round(Math.sin(t/50)*2);
      oval(0,18,7,7+jaw,ink);oval(0,21+jaw,4,2,'#e87b69');
    }else if(smile){
      oval(0,16,9,7,ink);oval(0,19,5,2,'#ef886b');
    }else path(ink,2,-6,16,-3,19,3,19,6,16);
    both(()=>{
      at(0,talking?-1:0,()=>{
        const m=mask?'#57293c':snow;
        poly(ink,1,10,-8,5,-17,8,-24,15,-32,13,-28,21,-19,23,-10,20,0,14);
        poly(m,1,11,-10,8,-21,16,-28,16,-24,19,-17,20,-7,15,1,13);
      });
    });
    if(mask){
      rect(-37,8,74,2,'#8e4539');path(ink,3,-28,-13,-9,-6,-5,-6);path(ink,3,28,-13,9,-6,5,-6);
    }
    if(studying){
      const a=between(arrival,250,610);
      const settle=Math.sin(Math.PI*between(arrival,610,790))*3;
      if(a>0)at(0,round((1-a)*-52+settle),()=>{
        ctx.globalAlpha*=a;
        path(ink,5,-33,-3,0,-6,33,-3);
        path(gold,2,-33,-3,0,-6,33,-3);
        both(()=>{
          oval(-16,-3,15,14,ink);oval(-16,-3,13,12,'#eeb462');
          oval(-16,-3,11,10,'#24304c');oval(-16,-4,9,8,'#417593');
          if(shut)path('#b0e4df',2,-21,-2,-18,-5,-14,-5,-11,-2);
          else{rect(-16,-6,3,7,ink);rect(-16,-6,2,2,paper);}
          path('#b9ffff',2,-23,-4,-19,-8,-17,-8);
          if(arrival>610&&arrival<1130)spark(-24+round((arrival-610)/34),-7,paper,4);
        });
      });
    }
    oval(0,6,10,8,ink);oval(0,5,8,6,rose);oval(-1,3,7,4,'#ff945a');rect(-4,1,5,2,'#ffdb98');
    strawHat(t);
  });
  // Articulate each forearm from an elbow on the table. The hand travels
  // with the porcelain bowl and supports the base during the sip.
  const cupX=round(29-(25-headX)*sip),cupY=round(45-(20-headY)*sip-drink*2);
  function sleeve(ax,ay,side){
    at(0,0,()=>{
      const ex=-49,ey=47;
      oval(ex,ey,16,16,ink);oval(ex,ey,13,13,'#184358');
      path(ink,23,ex-11,ey-11,ax-13,ay-10);
      path('#276d69',17,ex-8,ey-8,ax-10,ay-7);
      path('#47947d',2,ex-6,ey-5,ax-6,ay-6);
      box(ax-12,ay-9,15,19,4,ink);box(ax-10,ay-7,10,15,3,'#dda252');
      rect(ax-8,ay-6,2,13,'#ffdb7d');
    },side);
  }
  let ax=round(-28-(studying?5:18)*point+14*think),ay=round(46-(studying?23:21)*point-12*think+Math.sin(t/490)*1.2);
  if(options.practice>=0){
    const beat=Math.sin(t/[620,310,810][options.practice]);
    ax=round(-42-6*point+beat*4);
    ay=round(43-point*10+beat*(options.practice===1?5:2)-m.nod*6);
  }
  sleeve(ax,ay,false);
  at(ax,ay,()=>{
    if(options.practice>=0)WorkshopArt.tool(options.practice,t,point);
    else if(point>.05){
      const h=round(point*17);
      box(-3,-10-h,10,h+12,5,ink);box(-1,-8-h,6,h+8,3,skin);
      rect(0,-6-h,2,3,'#ffd990');
    }
    box(-7,-9,20,20,7,ink);box(-5,-7,16,16,5,rose);
    for(let i=0;i<3;i++)box(-3,-6+i*4,13-i*2,3,1,skin);
    box(-6,-6,6,10,3,'#ef915a');rect(-5,-5,3,4,skin);
  });
  sleeve(-cupX-11,cupY+3,true);
  at(cupX,cupY,()=>{
    box(-9,1,25,12,5,ink);box(-7,3,20,8,4,rose);rect(-4,8,13,2,skin);
    oval(0,5,10,5,ink);rect(-6,6,13,3,'#70aa98');
    box(-14,-6,29,14,6,ink);box(-12,-4,25,10,5,'#ead9b9');
    rect(-11,1,23,2,'#398381');rect(-7,4,15,1,'#9f8276');
    oval(0,-5,14,4,ink);oval(0,-5,12,3,'#fff1cb');oval(0,-5,10,2,'#a85631');
    rect(-7,-6,8,1,'#e79948');box(9,-2,9,8,4,ink);box(11,0,5,4,2,skin);
    TeaRoom.vapor(1,-9,t);
  });
}

let lesson,studyJob,studyTime=0;
const checkDuration=2130;
const lessonTitles={explain:'Знакомство',check:'Проверка',drill:'Закрепление',mock:'Репетиция',done:'Итоги'};
function studyLayout(){
  if(mode==='school'||mode==='course'){
    const course=mode==='course',side=W>=407;
    const width=side?Math.min(420,Math.max(293,round(W*.707))):W-14;
    const height=course?(side?Math.min(H-46,300):Math.min(325,Math.max(222,H-123))):
      side?Math.min(H-53,241):Math.min(294,Math.max(215,H-134));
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
let masterSprite,cardTime=0,teaArrival=0;
if(typeof module!=='undefined')module.exports={answerRows,mentorPose};
function studyArt(t){
  const {scale,cy,sx=W/2}=studyLayout();
  at(sx,cy,()=>{
    TeaRoom.animate(t);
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
    at(83,66+tilt,()=>masterLi(reduced.matches?600:t-teaArrival,{
      mask:teaching&&lesson.mask,explain:teaching&&lesson.step==='explain',nod,
      bright:teaching&&lesson.streak>=12||checking,studying:checking||teaching&&lesson.step==='drill',
      arrival:age,talking:!reduced.matches&&audio.effectVolume>0&&audio.speaking(),
      age:reduced.matches?800:clock-cardTime,
      success:teaching&&lesson.phase==='correct'&&!reduced.matches?clock-studyTime:-1,
      ...(mode==='course'?LiCourse.pose():{})
    }));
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
function studyBubble(x,y,w,h,text,side=false){
  box(x,y,w,h,7,'#17172aec');box(x+2,y+2,w-4,h-4,6,'#a27970');
  box(x+3,y+3,w-6,h-6,5,'#29273c');
  const u=x+w/2,v=y+h/2;
  if(side){
    poly('#a27970',x+w-2,v-9,x+w-2,v+9,x+w+9,v);
    poly('#29273c',x+w-4,v-9,x+w-4,v+9,x+w+7,v);
  }else{
    poly('#a27970',u-9,y+h-2,u+9,y+h-2,u,y+h+7);
    poly('#29273c',u-8,y+h-4,u+8,y+h-4,u,y+h+5);
  }
  centerText(text,u,y+5,w-18,h-11,paper);
}
function studyUI(){
  const {top:y,height:h}=studyLayout(),cx=round(W/2),w=Math.min(448,W-14),x=round((W-w)/2);
  const book=mode==='school',l=lesson;
  if(book)action('menu','Карта',7,7,58);
  else if(l.step==='drill'&&l.canReview)action('backCard','Назад',7,7,58);
  else if(l.step!=='done')action('catalogue','Уроки',7,7,58);
  soundControl(W-34,6,audio.muted);
  if(book){LiCourse.tabs(false);catalogue();return;}
  const link=l.step==='explain';
  if(link)action('teaCourse','Кейс',W-92,6,54,false,'Разобрать кейс по этому уроку');
  const header='УРОК '+(l.number+1)+' · '+lessonTitles[l.step].toUpperCase();
  const hw=Math.min(W-(link?175:142),measure(header,1.5,.5)+24),mid=link?cx-14:cx;
  panel(mid-round(hw/2),5,hw,26);centerText(header,mid,6,hw-12,23,gold);
  if(y>430&&l.step!=='check'){
    const saying=l.step==='done'?'Знаниям тоже нужно настояться.':
      link&&DayStory.earned(save.firstDay)&&l.job.id==='ads'&&!l.number&&!l.index?
        'Заказ мы сдали. Теперь разберём, за что именно я заплатил.':
      ['Клик без конверсии — как чай без воды. Вроде налил, а пить нечего.',
       'Чай заваривают по листочку, а слова собирают по буквам.',
       'Не спеши. Хорошему ответу нужно время.',
       'Если забыл слово, вспомни пример.',
       'Сделаем глоток чая и попробуем сами.'][l.index%5];
    studyBubble(cx-126,56,252,62,saying);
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
    action('menu','На карту',cx-136,y+115,84);
    action('catalogue','К урокам',cx-47,y+115,84);
    action('teaCourse','Кейс',cx+42,y+115,94,true,'Разобрать кейс по этому уроку');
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
      centerText([null,t.what,t.tracks,DayStory.exampleFor(save.firstDay,l)][l.card],cx,y+41,w-30,45);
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
      studyBubble(bx,by,bw,88,q.clue,true);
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
  if(mode!=='school')teaArrival=clock;
  studyJob=job;audio.stopVoice();changeMode('school');
  if(entering){
    audio.tone(880,878,.36,.075);audio.tone(1319,1314,.49,.041,.09);
    audio.mentor(5,true);
  }
}
function startLesson(n,index=0){
  if(mode!=='school')teaArrival=clock;
  lesson=new Lesson(studyJob,n);
  lesson.preview=Progress.status(save,studyJob.id)==='locked';
  cardTime=clock;lesson.seek(index);changeMode('lesson');audio.tone(440,660,.21,.16);audio.mentor(4);
}
function studyBack(){
  if(!lesson.back()){openSchool(studyJob);return;}
  if(clock-cardTime>2430)cardTime=clock;
  keys.blur();audio.stopVoice();audio.tone(526,392,.12,.09);makeRoom();dirty=true;announce();
}
function studyNext(){
  if(lesson.lastCard&&lesson.preview){openSchool(studyJob);return;}
  if(lesson.step==='done'){openSchool(studyJob);return;}
  if(!['explain','check'].includes(lesson.step)&&lesson.phase!=='correct')return;
  if(clock-cardTime>2430)cardTime=clock;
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
  if(mode==='school')return 'Мастер Ли. Термины и курс. '+studyJob.company+'. '+(Progress.status(save,studyJob.id)==='locked'?'Доступен только просмотр.':'Выбери урок или термин.');
  if(lesson.step==='check')return 'Время проверки. Вспомни пять терминов. Время не ограничено.';
  if(lesson.step==='done')return 'Урок пройден. '+lesson.codes.join(', ');
  const t=lesson.term;
  if(lesson.step==='explain')return lesson.code+'. '+[t.full,t.what,t.tracks,DayStory.exampleFor(save.firstDay,lesson)][lesson.card];
  const q=lesson.question;
  return (q.kind==='full'?q.code:q.kind==='name'?'Сокращение':'Число')+'. '+q.clue;
}
