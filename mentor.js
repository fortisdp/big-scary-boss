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

// `desk` is the far edge of the table in his own coordinates. The robe ends behind
// it, and only the sleeves and the beard lie on the wood with a contact shadow.
function masterLi(t,options={}){
  const {mask=false,explain=false,nod=false,bright=false,studying=false,
    arrival=2000,talking=false,age=2000,success=-1,desk=Infinity,seated=1}=options;
  const pose=explain?'teach':studying?'check':mask?'mock':'idle';
  const m=mentorPose(t,pose,studying?arrival:age,success);
  const {breath,sip,drink,point,think}=m;
  const skin='#ffb47b',rose='#cb6052',snow='#fff0cb',shade='#a8a4af';
  const smile=nod>.6||m.nod>.2||sip>.75||bright||think>.9;
  const shut=nod>.6||m.nod>.2||sip>.75||think>.9||bright&&arrival<1500||m.blink>.52;
  const headY=breath+round((nod&&success<0?3*nod:5*m.nod)+2*sip-3*drink);
  const headX=round(Math.sin(t/1410)*1.3+2*sip-2*think);
  const sway=round(2*Math.cos(t/730));
  ctx.save();
  if(desk<Infinity){ctx.beginPath();ctx.rect(-114,-90,228,90+round(desk));ctx.clip();}
  both(()=>{
    box(-56,11+breath,61,52-breath,18,ink);box(-53,14+breath,56,46-breath,15,'#174152');
    poly('#23706a',-50,35,-37,18+breath,-17,16,-4,59,-46,55);
    poly('#37917b',-47,30,-34,17+breath,-25,15,-40,32);
    path('#15384b',9,-30,18,-5,46,-5,56);
    path('#d18c49',3,-30,18,-5,46,-5,56);
    path('#ffd67a',1,-29,18,-4,46,-4,55);
  });
  ctx.restore();
  if(desk<Infinity){
    // The raised forearm keeps only its elbow on the table.
    const near=1-Math.min(1,point*1.5),far=1-Math.min(1,sip*1.5);
    for(const [x,w,a] of [[-51,19,1],[51,19,1],[-25,22,near],[27,22,far]]){
      if(a<=0)continue;
      ctx.save();ctx.globalAlpha*=.8*a*seated;oval(x,62,w,4,'#24101f');ctx.restore();
    }
  }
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
  // In the pouring shot the near arm follows the handle of the pot.
  if(options.serving){
    sleeve(-39,45,true);
    box(24,39,19,14,5,ink);box(26,41,15,10,4,rose);
    for(let i=0;i<3;i++)box(28+i*4,41,4,7,2,skin);
    return;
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
    const height=course?(side?Math.min(H-46,300):Math.min(363,Math.max(222,H-123))):
      side?Math.min(H-53,241):Math.min(342,Math.max(215,H-134));
    const top=side?round((H+29-height)/2):H-height-7;
    const cy=side?round(H*.55):round((top+32)/2);
    const scale=side?Math.min(1.48,(W-width-13)/140):Math.min(W/195,1.75,(top-34)/125);
    return {top,height,width,scale,cy,side,sx:side?round((W-width-7)/2):round(W/2)};
  }
  const drill=mode==='lesson'&&['drill','mock'].includes(lesson.step);
  const base=H-(touchKeys&&drill?Math.min(175,H-347):0);
  const extra=Math.min(72,Math.max(0,round((base-332)*.315)));
  const height=(lesson.step==='done'?154:drill?128:136)+extra;
  const top=base-height-7;
  const scale=Math.min(W/195,1.75,(top-36)/125);
  return {top,height,scale,cy:round((top+32)/2)};
}
let masterSprite,cardTime=0,teaArrival=0;
// Where TeaRoom paints the far edge of the table, in Li's coordinates.
const tableTop=scale=>(round(scale*55)-13)/scale;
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
      desk:tableTop(scale)-tilt,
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
  while(s>1&&(rows.length*(s*8+3)>h||rows.some(row=>measure(row,s,weight)>w))){s-=.25;rows=wrap(text,w,s,weight);}
  rows=balanced(text,w,s,weight);
  const dy=s*8+3;
  rows.forEach((row,i)=>richLabel(row,cx,y+(h-rows.length*dy)/2+1+i*dy,color,s,'center',weight));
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
  const correct=g.phase==='correct'||g.phase==='hired';
  // Letters that form the abbreviation keep the term colour, so it can be read back.
  const key=new Set();
  if(g.question.kind==='full'){
    const spaced=[];
    let from=0;
    for(const n of g.question.words){spaced.push(g.question.letters.slice(from,from+n));from+=n;}
    const phrase=spaced.join(' ');
    for(const at of termMarks(g.question.code,phrase))key.add(at-phrase.slice(0,at).split(' ').length+1);
  }
  let k=0;
  rows.forEach((row,i)=>{
    let x=cx-(row.reduce((a,b)=>a+b)*cell+gap*(row.length-1))/2;
    const base=round(y+(i-(rows.length-1)/2)*14);
    row.forEach(n=>{
      for(let a=0;a<n;a++,k++,x+=cell){
        const filled=k<g.pos,now=k===g.pos,lit=filled&&k===g.pos-1&&clock<keyUntil&&!reduced.matches;
        const ch=filled?g.revealed[k]:now?(g.hint||(miss?'!':'')):'';
        const tint=now?(miss?Learn.coral:gold):filled?key.has(k)?gold:Learn.jade:'#9d92bb';
        const height=round(7*size)+(dense?5:8),top=base-Math.floor(height/2)-(lit?1:0);
        box(x,top,cell-1,height,cell>9?2:1,now?tint:filled?key.has(k)?'#5a3f3c':correct?'#22534f':'#284249':'#3b345a');
        rect(x+1,top+height-2,cell-3,1,now?'#b56546':tint);
        if(ch)label(ch,x+(cell-1)/2,top+round(height/2-3.5*size)-1,now?ink:tint,size,'center',.5);
      }
      x+=gap;
    });
  });
}
// This tab keeps just the last reading position for each subject.
// Tests and demos use private memory and never replace the player's bookmarks.
const LessonMark=(()=>{
  const marks=new Map();
  const key=job=>'big-scary-boss-reader-'+job.id;
  function get(job){
    if(marks.has(job.id))return marks.get(job.id);
    if(!save.playtest)try{
      const v=JSON.parse(sessionStorage.getItem(key(job)));
      if(v&&Number.isInteger(v.number)&&Number.isInteger(v.index)&&Number.isInteger(v.card)&&
        job.lessons[v.number]?.[v.index]&&v.card>=0&&v.card<4){
        marks.set(job.id,v);return v;
      }
    }catch{}
  }
  function update(l){
    if(l.preview||l.step!=='explain'&&l.step!=='done')return;
    const {job,number,index,card}=l;
    const v=l.step==='done'?null:{number,index,card};
    marks.set(job.id,v);
    if(!save.playtest)try{
      if(v)sessionStorage.setItem(key(job),JSON.stringify(v));
      else sessionStorage.removeItem(key(job));
    }catch{}
  }
  function resume(job){
    const v=get(job);
    if(!v){startLesson(Math.max(0,save.lessons[job.id].indexOf(false)));return;}
    startLesson(v.number,v.index,v.card);
  }
  return {get,update,resume};
})();

let topicPicker=false;
function catalogue(){
  const {top:y,side,height:h,width:w}=studyLayout();
  const x=side?W-w-7:round((W-w)/2),a=x+10,inner=w-20,cx=x+w/2;
  const state=Progress.status(save,studyJob.id),locked=state==='locked';
  const complete=save.lessons[studyJob.id],next=complete.indexOf(false);
  const tall=h>=280,accent=LiCourse.colors[studyJob.index],foot=y+h-(tall?44:37);
  const {frame,button,title,tick,jade,coral,text,edge}=Learn;
  frame(x,y,w,h,accent);
  if(topicPicker){
    title('Выбери тему',a+3,y+21,inner-91,gold,1.5,'left');
    button('chooseTopic','Закрыть',x+w-88,y+8,78);
    const dy=Math.floor((h-45)/7);
    companies.forEach((job,i)=>{
      const active=job===studyJob,cy=y+37+dy*i+round(dy/2);
      const c=LiCourse.colors[i],id='topic'+i;
      Learn.row(id,a,y+37+dy*i,inner,dy-1,c,active);
      LiCourse.emblem(i,a+16,cy-1);
      title(job.topic,a+33,cy-1,inner-116,active?jade:paper,1.5,'left');
      const status=Progress.status(save,job.id),dim=status==='locked';
      const right=a+inner-12;
      if(dim)title('Обзор',right,cy-1,55,text,1,'right');
      else if(status==='passed')tick(right-5,cy-1);
      else title(Progress.skill(save,job.id).level+' / 3',right,cy-1,43,jade,1,'right');
      target(id,job.topic+' · '+job.company+(dim?' · только просмотр':''),a,y+37+dy*i,inner,dy-1);
    });
    return;
  }
  const banner=tall?62:46;
  const top=y+9;
  Learn.note(a,top,inner,banner,accent);
  Learn.hills(a+inner-110,top+2,107,banner-6,reduced.matches?0:clock);
  const hot=hover==='chooseTopic';
  const size=measure(studyJob.topic,2,.5)<inner-123?2:1.5;
  const u=a+11,cy=top+(tall?21:14);
  label(studyJob.topic,u,cy-size*3.5,hot?Learn.berry:ink,size,'left',.5);
  const tip=u+measure(studyJob.topic,size,.5)+11;
  poly(Learn.berry,tip-4,cy-2,tip+5,cy-2,tip,cy+3);
  title(studyJob.company,u,top+banner-(tall?17:13),inner-93,Learn.berry,1,'left');
  if(hot)rect(u,cy+10,tip-u+5,1,'#af5945');
  target('chooseTopic',studyJob.topic+' · Сменить тему',a,top,inner,banner);
  const lead=top+banner+5,dy=(foot-4-lead)/3;
  studyJob.lessons.forEach((codes,i)=>{
    const v=round(lead+i*dy),d=round(lead+(i+1)*dy)-v-3;
    const id='study'+i,done=complete[i],first=!locked&&i===next;
    const c=done?jade:first?gold:locked?text:accent;
    const labelH=round(d*.49);
    Learn.row(id,a,v,inner,d,c,done);
    const head='Урок '+(i+1),caption=TeaCases[studyJob.index].units[i].title;
    const line=v+round(labelH/2);
    title(head,a+10,line,64,c,d>=48?1.5:1,'left');
    const left=a+(d>=48?78:59);
    title(caption,left,line,a+inner-left-25,paper,1,'left');
    if(done)tick(a+inner-15,line,c);else Learn.arrow(a+inner-14,line,c);
    target(id,head+' · '+caption+'. '+codes.join(', '),a,v,inner,labelH);
    const row=v+labelH;
    codes.forEach((code,k)=>{
      const key='term-'+i+'-'+k,xx=a+5+round(k*(inner-10)/5),end=a+5+round((k+1)*(inner-10)/5);
      const h=d-labelH-3,on=hover===key;
      box(xx+1,row,end-xx-2,h,2,on?gold:edge+'8c');
      title(code,(xx+end)/2,row+h/2,end-xx-4,on?ink:text,h>=18?1.5:1,'center');
      target(key,code+' · '+head,xx,row,end-xx,h+2);
    });
  });
  if(locked){
    centerText('Можно читать. Для проверки пройди офис '+studyJob.index+' · '+companies[studyJob.index-1].company,cx,foot,inner,30,coral,1);
  }else{
    const used=complete.filter(Boolean).length;
    title('Уроки '+used+' / 3',a+36,foot+8,80,text,1);
    Learn.bar(a+2,foot+18,69,used,3,jade,5);
    const bookmark=LessonMark.get(studyJob);
    if(DayStory.ready(save,studyJob)){
      button('day-exercise','Задача Ли',a+83,foot,inner-83,tall?34:27,true,'Задача Ли',1);
      return;
    }
    const caption=next<0?'На собеседование':bookmark?'Дальше · '+studyJob.lessons[bookmark.number][bookmark.index]:'Начать урок '+(next+1);
    button(next<0?'office':'studyStart',caption,a+83,foot,inner-83,tall?34:27,true,caption,1);
  }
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
  const {top:y,height:h}=studyLayout(),cx=round(W/2),w=Math.min(440,W-14),x=round((W-w)/2);
  const book=mode==='school',l=lesson;
  const {button,title,jade,coral,text,note,bar,tick}=Learn;
  if(book)button('menu','Карта',7,7,58);
  else if(l.step==='drill'&&l.canReview)button('backCard','Назад',7,7,58);
  else if(l.step!=='done')button('catalogue','Уроки',7,7,58);
  soundControl(W-34,6,audio.muted);
  if(book){LiCourse.tabs(false);catalogue();return;}
  const link=l.step==='explain',large=h>=175;
  if(link)button('teaCourse','Кейс',W-94,6,55,26,false,'Разобрать кейс по этому уроку');
  const header='Урок '+(l.number+1)+' · '+lessonTitles[l.step];
  const hw=Math.min(W-(link?174:142),measure(header,1.5,.5)+24),mid=link?cx-14:cx;
  Learn.frame(mid-round(hw/2),5,hw,28);
  title(header,mid,18,hw-10,gold);
  if(y>430&&l.step!=='check'){
    const saying=l.step==='done'?'Знаниям тоже нужно настояться.':
      link&&DayStory.exercise(save.firstDay,l)&&!l.index?
        'Клик — это нажатие на объявление. Разберём рекламу чайной.':
      ['Клик без конверсии — как чай без воды. Вроде налил, а пить нечего.',
       'Чай заваривают по листочку, а слова собирают по буквам.',
       'Не спеши. Хорошему ответу нужно время.',
       'Если забыл слово, вспомни пример.',
       'Сделаем глоток чая и попробуем сами.'][l.index%5];
    studyBubble(cx-126,56,252,62,saying);
  }
  const a=x+10,inner=w-20,bh=large?35:26,foot=y+h-bh-9,accent=LiCourse.colors[studyJob.index];
  Learn.frame(x,y,w,h,accent);
  if(l.step==='check'){
    const age=reduced.matches?1250:clock-studyTime;
    note(a,y+9,inner,foot-y-15);
    title('Время проверки',cx,y+31,w-64,ink,2);
    for(const s of [-1,1])spark(cx+s*Math.min(113,w/2-23),y+29,'#dd7640',round(3+3*pulse(age,380,580,760,1130)));
    centerText('Вспомни пять терминов. Можно ошибаться, таймера нет.',cx,y+45,w-42,foot-y-58,Learn.berry);
    button('backCard','Назад',a,foot,80,bh);
    button('forward','Начать',x+w-116,foot,106,bh,true);
    bar(a+91,foot+bh/2-2,w-228,Math.min(checkDuration,age),checkDuration);
  }else if(l.step==='done'){
    const passed=save.lessons[studyJob.id].filter(Boolean).length;
    const next=l.opened?'Открыто · '+l.opened:passed===3?'Собеседование доступно':'Уроков по теме · '+passed+' / 3';
    const ht=large?78:58;
    note(a,y+8,inner,ht);
    Learn.star(a+21,y+25);Learn.star(a+inner-22,y+25);
    title('Урок пройден!',cx,y+24,w-86,ink,2);
    title(l.newCredit?'+5 терминов · '+Career.knowledge(save).learned+' / 105':'Повторение завершено',cx,y+(large?46:40),w-38,Learn.berry,large?1.5:1);
    title(next,cx,y+(large?66:54),w-34,'#1f6156',1);
    const cell=inner/5,cy=(y+8+ht+foot)/2;
    l.codes.forEach((code,i)=>{
      const u=a+cell*(i+.5);
      title(code,u,cy-4,cell-4,jade,1.5);
      tick(u,cy+9);
    });
    const third=(inner-10)/3;
    if(l.opened)button('locateLesson','На карте',a,foot,third,bh,false,'Показать на карте · '+l.opened);
    else button('menu','Карта',a,foot,third,bh);
    button('catalogue','К урокам',a+5+third,foot,third,bh);
    if(DayStory.exercise(save.firstDay,l))button('day-exercise','Задача Ли',a+10+third*2,foot,third,bh,true);
    else button('teaCourse','Кейс',a+10+third*2,foot,third,bh,true,'Разобрать кейс по этому уроку');
    StudyFX.sweep(a,y+8,inner,ht);
  }else if(link){
    const t=l.term,code=l.code;
    const tag=['Расшифровка','Что это','Как работает','Пример'][l.card];
    Learn.pill(l.preview?'Обзор':tag,a+2,y+8,accent);
    title('Термин '+(l.index+1)+' / 5',x+w-13,y+16,104,text,1,'right');
    for(let n=0;n<5;n++)bar(a+n*(inner+4)/5,y+27,(inner-16)/5,Math.max(0,(l.index-n)*4+l.card+1),4,n===l.index?gold:jade);
    const pageY=y+36,ph=foot-pageY-6,cy=pageY+ph/2;
    note(a,pageY,inner,ph,accent);
    if(!l.card){
      const lines=wrap(t.full,inner-24,2,.5);
      if(ph>94&&lines.length<3){
        Learn.cup(a+21,pageY+23,reduced.matches?0:clock);
        Learn.leaf(a+inner-28,pageY+ph-23,'#489581');
      }
      const s=lines.length>1&&ph<73?1.5:2;
      const rows=wrap(t.full,inner-22,s,.5);
      const codeSize=ph>=85?3:2;
      title(code,cx,cy-rows.length*s*5-2,w-40,markers.paper.term,codeSize);
      const marks=termMarks(code,t.full);
      const off=cy+round(codeSize*4)-(rows.length-1)*s*5;
      rows.forEach((r,i)=>{
        const left=cx-measure(r,s,.5)/2;
        const top=off+i*s*10-round(s*3.5);
        const before=rows.slice(0,i).join(' ').length+(i?1:0);
        richLabel(r,left,top,ink,s,'left',.5,marks.filter(n=>n>=before&&n<before+r.length)
          .map(n=>({kind:'term',start:n-before,end:n-before+1})));
      });
    }else{
      const msg=[null,t.what,t.tracks,DayStory.exampleFor(save.firstDay,l)][l.card];
      const offset=inner>=350?78:0;
      if(offset){
        title(code,a+40,cy-1,68,markers.paper.term,2);
        rect(a+offset,pageY+11,1,ph-24,'#dfac80');
      }else title(code,cx,pageY+13,inner-22,markers.paper.term,2);
      centerText(msg,cx+offset/2,pageY+(offset?4:23),inner-offset-22,ph-(offset?9:29),ink);
    }
    for(let i=0;i<4;i++)box((a+82+x+w-122)/2-23+13*i,foot+bh/2-4,8,5,2,i<=l.card?gold:'#635579');
    button('backCard','Назад',a,foot,82,bh,false,'Назад',-1);
    const next=l.lastCard?(l.preview?'К урокам':'К проверке'):'Дальше';
    button('forward',next,x+w-122,foot,112,bh,true,next,1);
  }else{
    const q=l.question,correct=l.phase==='correct';
    const s=q.kind==='calc'?'Число':q.kind==='name'?'Сокращение':q.code;
    title((l.index+1)+' / '+l.queue.length,a+2,y+16,65,text,1,'left');
    const pill=measure(s,1,.5)+14;
    bar(a+50,y+14,Math.min(64,round(w*.17),Math.floor(cx-pill/2-a-58)),l.index+(correct?1:0),l.queue.length);
    title('Серия '+l.streak,x+w-13,y+16,85,l.streak?gold:text,1,'right');
    const v=y+28,ph=h-86;
    note(a,v,inner,ph,correct?jade:gold);
    Learn.pill(s,cx-pill/2,y+9,correct?jade:gold);
    centerText(q.clue,cx,v+1,inner-20,ph-5,ink);
    const sy=y+h-36;
    slots(l,cx,sy,w-27,l.misses>0);
    const caption=correct?'Верно!':l.hint?'Здесь '+l.hint:l.misses?'Попробуй ещё раз':l.mask?'Репетиция с боссом':q.kind==='full'?'Введи по-английски':'Введи ответ';
    title(caption,cx,y+h-13,w-30,correct?jade:l.misses?coral:text,1);
    if(correct){tick(cx-30,y+h-13);StudyFX.sweep(a,v,inner,ph);}
    if(touchKeys)keypad(W,H,y+h-68,l,clock<keyUntil?pressedKey:'',l.misses>0);
    else target('type','Ввести ответ',x,y+h-58,w,49);
  }
}
function openSchool(job){
  const entering=mode!=='school'&&mode!=='lesson';
  if(mode!=='school')teaArrival=clock;
  topicPicker=false;studyJob=job;audio.stopVoice();changeMode('school');
  if(entering){
    audio.tone(880,878,.36,.075);audio.tone(1319,1314,.49,.041,.09);
    audio.mentor(5,true);
  }
}
function startLesson(n,index=0,card=0){
  if(mode!=='school')teaArrival=clock;
  lesson=new Lesson(studyJob,n);
  lesson.preview=Progress.status(save,studyJob.id)==='locked';
  cardTime=clock;lesson.seek(index);lesson.card=card;LessonMark.update(lesson);changeMode('lesson');audio.tone(440,660,.21,.16);audio.mentor(4);
}
function studyBack(){
  if(!lesson.back()){openSchool(studyJob);return;}
  LessonMark.update(lesson);
  if(clock-cardTime>2430)cardTime=clock;
  keys.blur();audio.stopVoice();audio.tone(526,392,.12,.09);makeRoom();dirty=true;announce();
}
function studyNext(){
  if(lesson.lastCard&&lesson.preview){openSchool(studyJob);return;}
  if(lesson.step==='done'){
    if(DayStory.exercise(save.firstDay,lesson))DayComic.exercise();
    else openSchool(studyJob);
    return;
  }
  if(!['explain','check'].includes(lesson.step)&&lesson.phase!=='correct')return;
  if(clock-cardTime>2430)cardTime=clock;
  lesson.advance();
  LessonMark.update(lesson);
  if(lesson.step==='check'){
    studyTime=clock;
    if(reduced.matches)lesson.advance();
    else audio.tone(290,720,.25,.09,0,'noise');
  }
  if(lesson.step==='done'){
    StudyFX.earn(true);audio.mentor(4,true);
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
  if(result==='correct'||result==='bonus')StudyFX.earn();
  if(result==='correct')audio.mentor(2,true);
  if(result==='hint'&&lesson.misses===2)audio.mentor(2);
  if(result==='correct'&&lesson.step==='mock'&&lesson.index===lesson.queue.length-1){
    const locks=Practice.rooms.map((_,i)=>Practice.status(save,i));
    lesson.newCredit=!save.lessons[studyJob.id][lesson.number];
    Progress.recordLesson(save,studyJob.id,lesson.number);
    lesson.newRoom=Practice.rooms.findIndex((_,i)=>locks[i]==='locked'&&Practice.status(save,i)==='training');
    lesson.opened=Practice.rooms[lesson.newRoom]?.title;
  }
  studyTime=clock;dirty=true;
  live.textContent=lesson.hint?'Попробуй '+lesson.hint:lesson.revealed;
}
function studyAnnouncement(){
  if(mode==='school'&&topicPicker)return 'Выбери тему. Стрелки или цифры от 1 до 7.';
  if(mode==='school')return 'Мастер Ли. Термины и курс. '+studyJob.company+'. '+(Progress.status(save,studyJob.id)==='locked'?'Доступен только просмотр.':'Выбери урок или термин.');
  if(lesson.step==='check')return 'Время проверки. Вспомни пять терминов. Время не ограничено.';
  if(lesson.step==='done')return 'Урок пройден. '+lesson.codes.join(', ')+(lesson.newCredit?'. Изучено терминов '+Career.knowledge(save).learned:'')+(lesson.opened?'. Открыто '+lesson.opened:'');
  const t=lesson.term;
  if(lesson.step==='explain')return lesson.code+'. '+[t.full,t.what,t.tracks,DayStory.exampleFor(save.firstDay,lesson)][lesson.card];
  const q=lesson.question;
  return (q.kind==='full'?q.code:q.kind==='name'?'Сокращение':'Число')+'. '+q.clue;
}
