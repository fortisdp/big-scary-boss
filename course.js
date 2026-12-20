'use strict';

// Course progress is deliberately separate from the interview and typing gates.
const TeaJournal=(()=>{
  const cases=typeof module!=='undefined'?require('./tea-cases.js'):TeaCases;
  const units=cases.flatMap(c=>c.units),key='big-scary-boss-tea-course-v1';
  const valid=i=>Number.isInteger(i)&&i>=0&&i<units.length;
  return class TeaJournal{
    constructor(preview=false,storage){
      this.preview=preview;this.storage=storage;
      let data;
      if(!preview)try{data=JSON.parse((storage??localStorage).getItem(key));}catch{}
      this.done=new Set(preview?units.map((_,i)=>i):Array.isArray(data?.done)?data.done.filter(valid):[]);
      this.resume=valid(data?.unit)?data.unit:0;
      this.page=valid(data?.unit)&&Number.isInteger(data.page)&&data.page>=0&&data.page<=units[this.resume].pages.length?data.page:0;
      this.unit=this.resume;this.screen='index';this.word=-1;this.answer=-1;
    }
    get chapter(){return Math.floor(this.unit/3);}
    get current(){return units[this.unit];}
    get quiz(){return this.step===this.current.pages.length;}
    get passed(){return this.answer===this.current.correct;}
    get complete(){return this.done.size===units.length;}
    count(c){return cases[c].units.filter((_,i)=>this.done.has(3*c+i)).length;}
    next(c){
      const n=cases[c].units.findIndex((_,i)=>!this.done.has(3*c+i));
      return 3*c+Math.max(0,n);
    }
    mark(unit,page){
      this.resume=unit;this.page=page;
      if(this.preview)return;
      try{(this.storage??localStorage).setItem(key,JSON.stringify({unit,page,done:[...this.done]}));}catch{}
    }
    read(unit,step=0){
      if(!valid(unit)||!Number.isInteger(step)||step<0||step>units[unit].pages.length)return;
      this.unit=unit;this.step=step;this.screen='read';this.word=this.answer=-1;
      this.mark(unit,step);
    }
    pick(n){
      if(this.screen!=='read'||!this.quiz||this.answer>=0||!Number.isInteger(n)||!this.current.answers[n])return;
      this.answer=n;
      if(this.passed){
        const fresh=!this.done.has(this.unit);
        this.done.add(this.unit);
        this.ending=this.complete&&(fresh||this.unit===units.length-1);
        let next=(this.unit+1)%units.length;
        if(!this.complete)while(this.done.has(next))next=(next+1)%units.length;
        this.mark(next,0);
      }
    }
    back(){
      if(this.word>=0)this.word=-1;
      else if(this.screen==='read'&&this.answer>=0)this.answer=-1;
      else if(this.screen==='read'&&this.step>0)this.read(this.unit,this.step-1);
      else if(this.screen==='read')this.screen='chapter';
      else this.screen='index';
    }
    forward(){
      if(this.word>=0)this.word=-1;
      else if(this.screen==='index')this.read(this.resume,this.page);
      else if(this.screen==='chapter')this.read(this.next(this.chapter));
      else if(this.screen==='finish')this.screen='index';
      else if(!this.quiz)this.read(this.unit,this.step+1);
      else if(this.passed){
        if(this.ending){this.screen='finish';this.answer=-1;}
        else this.read(this.resume);
      }else this.answer=-1;
    }
  };
})();
if(typeof module!=='undefined')module.exports=TeaJournal;

const LiCourse=(()=>{
  let book,linked=false;
  const section=['Принцип','Задача','Разбор','Пример','Вывод','Практика'];
  const colors=['#ffbd70','#f89caa','#c5a5ff','#77ddff','#74e4ca','#ffd463','#a7e58c'];
  const entries=()=>companies[book.chapter].lessons[book.unit%3];
  function title(){
    const c=TeaCases[book.chapter];
    if(book.screen==='index')return 'Маркетинг и аналитика. '+book.done.size+' из 21. Выбери главу.';
    if(book.screen==='chapter')return c.title+'. '+c.goal;
    if(book.screen==='finish')return 'Курс пройден! Все задания выполнены.';
    const u=book.current;
    if(book.word>=0){
      const code=entries()[book.word],t=companies[book.chapter].terms[code];
      return [code,t.full,t.what,t.tracks,t.example].join(' ');
    }
    if(book.answer>=0)return (book.passed?'Верно. ':'Попробуй снова. ')+u.answers[book.answer][1];
    return u.title+'. '+section[book.step]+'. '+(book.quiz?u.question:u.pages[book.step])+
      (book.step===0?' '+u.flow.join(', '):book.step===u.pages.length-1?' '+u.rule:'');
  }
  function display(){
    audio.stopVoice();cardTime=clock;
    if(mode!=='course')changeMode('course');
    else{hover='';dirty=true;announce();}
    if(book.screen==='read'&&book.word<0&&book.passed)audio.flourish();
    else audio.tone(490,620,.12,.09,0,'triangle');
    audio.mentor(book.screen==='read'?4:3,book.passed);
  }
  function open(fromLesson){
    if(!book){
      book=new TeaJournal(save.playtest);
      // Both demos are temporary. Only the all-access demo starts with every case complete.
      if(save.preview)book.done.clear();
    }
    linked=fromLesson;
    if(linked){
      const unit=studyJob.index*3+lesson.number;
      book.read(unit,unit===book.resume?book.page:0);
    }
    else{book.screen='index';book.word=book.answer=-1;}
    display();
  }
  function leave(){
    if(linked){audio.stopVoice();cardTime=clock;changeMode('lesson');}
    else openSchool(studyJob);
  }
  function chooseItem(id){
    if(id==='teaTerms'){leave();return;}
    if(id==='teaMap'){changeMode('lobby');audio.stopVoice();return;}
    if(id==='teaIndex'||id==='teaCourse'){book.screen='index';book.word=book.answer=-1;}
    else if(id==='teaChapter'){book.screen='chapter';book.word=book.answer=-1;}
    else if(id==='teaPractice'){openSchool(companies[book.chapter]);return;}
    else if(id.startsWith('chapter-')){
      book.unit=Number(id.slice(8))*3;book.screen='chapter';
    }else if(id.startsWith('case-'))book.read(Number(id.slice(5)));
    else if(id.startsWith('answer-'))book.pick(Number(id.slice(7)));
    else if(id.startsWith('word-')){
      const n=Number(id.slice(5));book.word=book.word===n?-1:n;
    }else if(id==='teaNext')book.forward();
    else if(id==='teaBack')book.back();
    else return;
    display();
  }
  function keypress(key){
    if(key==='Escape'){
      if(book.word>=0)choose('teaBack');
      else if(book.screen==='index'||linked)choose('teaTerms');
      else choose(book.screen==='read'?'teaChapter':'teaIndex');
    }else if(key==='ArrowLeft'||key==='Backspace')choose(book.screen==='index'?'teaTerms':'teaBack');
    else if(['Enter',' ','ArrowRight'].includes(key)){
      if(book.screen!=='read'||!book.quiz||book.answer>=0||book.word>=0)choose('teaNext');
    }else if(/^[1-7]$/.test(key)){
      const i=Number(key)-1;
      if(book.screen==='index')choose('chapter-'+i);
      else if(book.screen==='chapter'&&i<3)choose('case-'+(book.chapter*3+i));
      else if(book.screen==='read'&&book.quiz&&i<3&&book.answer<0&&book.word<0)choose('answer-'+i);
    }else return false;
    return true;
  }
  function pose(){
    const reading=book.screen==='read',happy=reading&&book.passed||book.screen==='finish';
    return {explain:reading&&!book.quiz,studying:reading&&book.quiz&&!happy,bright:happy,
      arrival:reduced.matches?2000:clock-cardTime,success:happy&&!reduced.matches?clock-cardTime:-1};
  }
  // Seven emblems for the chapter tabs, also stamped on each case.
  function emblem(n,x,y,scale=1){
    const c=colors[n];
    at(x,y,()=>{
      ctx.scale(scale,scale);
      box(-9,-9,18,18,4,'#15192e');box(-8,-8,16,16,3,c+'26');
      if(n===0){
        poly(c,-6,-2,0,-2,4,-5,4,5,0,2,-6,2);rect(-4,1,2,5,paper);
        rect(3,-5,1,10,paper);rect(5,-1,2,2,c);
      }else if(n===1){
        for(const i of [-3,3]){oval(i,-2,2,2,i>0?paper:c);box(i-3,1,6,4,2,i>0?paper:c);}
      }else if(n===2){
        for(let i=0;i<3;i++)rect(-6+i*2,-5+i*3,12-i*4,2,i?c:paper);
        rect(-1,4,2,2,c);
      }else if(n===3){
        for(let i=0;i<3;i++)rect(i*4-5,3-i*3,3,3+i*3,i===2?paper:c);
        path(c,1,-6,-1,-3,-4,0,-3,3,-6);
      }else if(n===4){
        line(1,1,4,4,paper,2);oval(-2,-2,4,4,c);oval(-2,-2,2,2,'#293a50');rect(-4,-4,2,1,paper);
      }else if(n===5){
        for(let i=0;i<3;i++){oval(0,4-3*i,5,2,'#b76838');oval(0,3-3*i,5,2,c);}
        rect(-2,-4,4,2,paper);
      }else{
        oval(0,0,6,6,c);oval(0,0,5,5,'#244255');poly(paper,-4,4,-1,-1,4,-4,1,1);rect(-1,-1,2,2,gold);
      }
    });
  }
  function tabs(course){
    const w=Math.min(112,Math.floor((W-144)/2)),x=round(W/2)-w;
    action(course?'teaTerms':'catalogue',course&&linked?'К уроку':'Термины',x,6,w-2,!course);
    action('teaCourse','Курс Ли',x+w+2,6,w-2,course);
    if(!course){
      const a=x+2*w-8;
      rect(a-1,6,5,10,ink);rect(a,6,3,8,'#ef7b64');
    }
  }
  function row(id,text,x,y,w,h,on=false,alt=text){
    const hot=hover===id;
    box(x,y+1,w,h-1,3,'#13162a');
    box(x,y,w,h-2,3,hot?'#495c89':on?'#214951':'#303955');
    rect(x+3,y,w-6,1,hot?gold:on?'#468579':'#485576');
    target(id,alt,x,y,w,h);
  }
  function fit(text,x,y,w,h,color=paper,max=1.5,align='left',codes){
    // Work on the doubled UI pixel grid. Never squeeze the font horizontally.
    for(let size=max;size>=1;size-=.5){
      const weight=size>1?0:.5,lines=wrap(text,w,size,weight);
      const dy=Math.min(size*10+2,Math.floor(h/lines.length));
      if(size>1&&dy<9*size+1)continue;
      const start=y+round((h-lines.length*dy)/2+(dy-8*size)/2);
      lines.forEach((s,i)=>{
        const top=start+i*dy;
        label(s,align==='left'?x:x+w/2,top,color,size,align,weight);
        if(codes)for(const m of s.matchAll(/[A-Za-z0-9]+/g)){
          if(codes.includes(m[0]))label(m[0],x+measure(s.slice(0,m.index),size,weight)+size,top,mint,size,'left',weight);
        }
      });
      return;
    }
  }
  function heading(text,x,y,width,color=paper,size=1.5){
    const s=measure(text,size,.5)<=width?size:1;
    label(text,x,y+(size===s?0:2),color,s,'left',.5);
  }
  function indexView(x,y,w,h){
    const n=book.done.size;
    heading('Маркетинг и аналитика',x,y+3,w-58,gold);
    label(n+' / 21',x+w,y+5,mint,1,'right',.5);
    const step=Math.floor((h-53)/7),top=y+22;
    TeaCases.forEach((c,i)=>{
      const a=top+i*step,b=book.count(i),id='chapter-'+i;
      row(id,c.title,x,a,w,step-1,b===3,'Глава '+(i+1)+'. '+c.title+'. Пройдено '+b+' из 3');
      emblem(i,x+12,a+round(step/2)-1);
      label(String(i+1),x+26,a+round(step/2)-5,colors[i],1,'left',.5);
      const size=step>=22&&measure(c.title,1.5,0)<w-90?1.5:1;
      label(c.title,x+39,a+round((step-size*8)/2)-1,paper,size,'left',size>1?0:.5);
      for(let k=0;k<3;k++)box(x+w-39+k*9,a+round(step/2)-4,7,6,1,book.done.has(i*3+k)?mint:'#626d8b');
      label('>',x+w-10,a+round(step/2)-5,hover===id?gold:ice,1,'left',.5);
    });
    const resume=book.resume||book.page||n;
    action('teaNext',book.complete?'Повторить':resume?'Продолжить':'Начать курс',x,y+h-26,w,true);
  }
  function chapterView(x,y,w,h){
    const i=book.chapter,c=TeaCases[i];
    emblem(i,x+14,y+14,1.5);
    heading(c.title,x+35,y+2,w-37,colors[i]);
    label('ГЛАВА '+(i+1)+' / 7',x+35,y+18,ice,1,'left',.5);
    const space=h>=235?49:34;
    fit(c.goal,x,y+31,w,space,paper);
    const first=y+33+space,step=Math.floor((h-space-67)/3);
    c.units.forEach((u,k)=>{
      const no=i*3+k,done=book.done.has(no),a=first+step*k;
      const words=companies[i].lessons[k].join(' · ');
      row('case-'+no,u.title,x,a,w,step-3,done,u.title+'. '+words+(done?'. Пройдено':''));
      const cy=a+round(step/2)-2;
      box(x+6,cy-9,18,18,4,done?mint:colors[i]);
      label(String(k+1),x+15,cy-6,ink,1.5,'center',.5);
      heading(u.title,x+30,cy-12,w-52,paper);
      label(words,x+30,cy+3,ice,1,'left',0);
      if(done)path(mint,2,x+w-17,cy-1,x+w-14,cy+2,x+w-9,cy-4);
      else label('>',x+w-14,cy-5,gold,1,'left',.5);
    });
    const half=round(w*.51);
    action('teaPractice','К терминам',x,y+h-26,half-3);
    action('teaNext',book.count(i)===3?'Повторить':'Начать',x+half+3,y+h-26,w-half-3,true);
  }
  function reader(x,y,w,h){
    const u=book.current,c=colors[book.chapter],codes=entries();
    const word=book.word>=0,review=book.answer>=0;
    const question=book.quiz&&!word&&!review;
    const kicker=word?'Словарь':review?book.passed?'Верно!':'Ещё попытка':section[book.step];
    const title=word?codes[book.word]:u.title;
    emblem(book.chapter,x+12,y+12,1.25);
    heading(title,x+31,y+1,w-72,word?mint:paper);
    label(kicker,x+31,y+17,review&&!book.passed?'#ffa585':c,1,'left',.5);
    const total=u.pages.length+1;
    label((book.step+1)+' / '+total,x+w,y+4,ice,1,'right',.5);
    for(let i=0;i<total;i++)rect(x+w-46+8*i,y+19,6,4,i<=book.step?c:'#465270');
    rect(x,y+31,w,1,'#526080');
    const footer=y+h-26,wordsY=footer-30;
    if(question){
      const lines=wrap(u.question,w-4,1.5,0).length;
      const dh=Math.max(26,Math.min(41,Math.floor((h-70-lines*15)/3)));
      const first=footer-6-dh*3;
      fit(u.question,x+2,y+34,w-4,first-y-36);
      u.answers.forEach(([text],i)=>{
        const a=first+i*dh;
        row('answer-'+i,text,x,a,w,dh-3,false,(i+1)+'. '+text);
        label(String(i+1),x+9,a+round(dh/2)-6,gold,1,'left',.5);
        fit(text,x+24,a,w-30,dh-5,paper,1.5);
      });
      action('teaBack','Назад',x,footer,81);
      fit('Выбери ответ',x+89,footer,w-92,24,ice,1,'center');
      return;
    }
    let a=y+36,b=wordsY-5;
    if(word){
      const t=companies[book.chapter].terms[title];
      const lines=wrap(t.full,w,1.5,0).length;
      const band=Math.min(44,lines*15+5);
      fit(t.full,x,a,w,band,gold,1.5);
      fit(t.what+' '+t.tracks+' '+t.example,x,a+band,w,b-a-band);
    }else{
      const note=review?u.answers[book.answer][0]:book.step===u.pages.length-1?u.rule:'';
      if(!book.step){
        b-=30;
        const size=Math.floor((w-22)/3);
        u.flow.forEach((part,i)=>{
          const left=x+i*(size+11),active=reduced.matches||clock-cardTime>i*230;
          box(left,b,size,26,3,active?['#334563','#3c405e','#1d484a'][i]:'#2b314e');
          fit(part,left+1,b,size-2,25,active?[ice,gold,mint][i]:'#747c9d',1,'center');
          if(i<2)label('>',left+size+3,b+9,ice,1);
        });
      }
      if(note){
        const hue=review&&!book.passed?'#ffad93':mint;
        b-=30;box(x,b,w,27,3,review&&!book.passed?'#482d40':'#193c45');
        fit(note,x+4,b,w-8,27,hue,1.5,'center');
      }
      const paragraph=review?u.answers[book.answer][1]:u.pages[book.step];
      fit(paragraph,x+1,a,w-2,b-a-2,paper,1.5,'left',codes);
    }
    codes.forEach((code,i)=>{
      const start=round(i*(w+3)/5),end=round((i+1)*(w+3)/5),width=end-start-3;
      row('word-'+i,code,x+start,wordsY,width,24,book.word===i,'Определение '+code);
      fit(code,x+start,wordsY,width,22,book.word===i?mint:ice,code.length>4&&width<55?1:1.5,'center');
    });
    if(word){action('teaBack','Вернуться к разбору',x,footer,w,true);return;}
    action('teaBack','Назад',x,footer,78);
    const next=review?book.passed?(book.ending?'Итоги':'Следующий кейс'):'Ещё раз':book.step===u.pages.length-1?'К заданию':'Далее';
    const width=Math.min(w-86,Math.max(102,measure(next,1.5,.5)+22));
    action('teaNext',next,x+w-width,footer,width,true);
  }
  function finish(x,y,w,h){
    for(let i=0;i<7;i++)emblem(i,x+w/2+(i-3)*32,y+19,1.5);
    centerText('КУРС ПРОЙДЕН!',x+w/2,y+39,w,27,gold,2);
    centerText('21 кейс · 105 терминов',x+w/2,y+67,w,23,mint,1.5);
    fit('Дегустация удалась! Теперь выбери свой продукт. Кому он нужен? Какое действие покажет, что идея сработала? Запиши цель, срок и способ проверки.',x+4,y+94,w-8,h-130,paper,1.5,'center');
    action('teaNext','К программе',x,y+h-26,w,true);
  }
  function draw(){
    const {top,side,width,height}=studyLayout(),left=side?W-width-7:round((W-width)/2);
    const menu=book.screen==='index',reading=book.screen==='read';
    action(menu?'teaMap':reading?'teaChapter':'teaIndex',menu?'Карта':reading?'Глава':'Курс',6,6,60);
    tabs(true);soundControl(W-34,6,audio.muted);
    panel(left,top,width,height,true);
    const view={index:indexView,chapter:chapterView,read:reader,finish}[book.screen];
    view(left+11,top+10,width-22,height-20);
  }
  return {draw,open,chooseItem,keypress,title,tabs,pose};
})();
