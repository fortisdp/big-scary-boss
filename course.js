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
  // 'linked' is the lesson this case was opened from, or -1.
  let book,linked=-1;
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
    if(book.screen==='finish')StudyFX.earn(true);
    else if(book.screen==='read'&&book.word<0&&book.passed)StudyFX.earn(book.count(book.chapter)===3);
    else audio.tone(490,620,.12,.09,0,'triangle');
    audio.mentor(book.screen==='read'?4:3,book.passed);
  }
  function journal(){
    if(!book){
      book=new TeaJournal(save.playtest);
      // The demos are temporary: they have read the cases of the lessons they have passed.
      if(save.playtest)book.done=new Set(Skills.list.flatMap(({n})=>save.skills[n].words?[n]:[]));
    }
    return book;
  }
  const seen=unit=>journal().done.has(unit);
  function open(unit=-1){
    journal();linked=unit;
    if(unit>=0)book.read(unit,unit===book.resume?book.page:0);
    else{book.screen='index';book.word=book.answer=-1;}
    display();
  }
  function leave(){
    if(linked>=0)Path.open(linked);
    else openSchool(studyJob);
  }
  // The case of a lesson leads to the player's own task.
  const solved=()=>linked>=0&&book.screen==='read'&&book.passed&&book.word<0;
  const taskNext=()=>save.skills[linked].words&&Path.next(linked)==='task'&&Progress.status(save,companies[Math.floor(linked/3)].id)!=='locked';
  function chooseItem(id){
    if(id==='teaNext'&&solved()){
      if(taskNext())Path.go(linked,'task');else Path.open(linked,'case');
      return;
    }
    if(id==='teaTerms'){leave();return;}
    if(id==='teaMap'){choose('menu');return;}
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
      else if(book.screen==='index'||linked>=0)choose('teaTerms');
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
  const {button,title:caption,bar,tick,note,jade,text:muted,berry}=typeof module!=='undefined'?require('./study-kit.js'):Learn;
  // Three rooms of the tea house: the lessons, the cases on their own and the repetition.
  function tabs(active){
    const w=Math.min(104,Math.floor((W-134)/3)),x=round(W/2-w*1.5)+(W<407?14:0);
    const names=['Уроки','Разборы','Повтор'],icon=w>=100,size=[1.5,1.25].find(n=>names.every(s=>measure(s,n,.5)<=w-(icon?26:6)))||1;
    names.forEach((s,i)=>{
      const a=x+i*w,id=i===active?['catalogue','teaCourse','teaReview'][i]:['teaTerms','teaCourse','teaReview'][i],now=active===i;
      const c=now?gold:hover===id?paper:muted;
      box(a,6,w-1,27,4,Learn.edge);
      box(a+1,7,w-3,24,3,now?'#5a3745':hover===id?'#4d4365':Learn.plum);
      rect(a+4,now?28:7,w-9,now?3:1,now?c:'#827190');
      if(icon)at(a+15,18,()=>{ctx.scale(.5,.5);if(i===2)Learn.cup(0,2);else if(i)Learn.book(0,0);else Learn.leaf(0,0);});
      caption(s,a+(w+(icon?15:0))/2,18,w-(icon?26:6),c,size);
      // How much is waiting to be repeated today.
      const count=i===2&&!now?Homework.waiting():0;
      if(count)Learn.count(a+w-6,9,count);
      target(id,s+(count?' · '+count:''),a,6,w-1,27);
    });
  }
  // The name of the page over the scene, when it is a part of a lesson.
  function heading(str){
    const room=W-142,w=Math.min(room,measure(str,1.5,.5)+24),mid=W/2;
    Learn.frame(mid-round(w/2),5,w,28);
    caption(str,mid,18,w-10,gold);
  }
  function fit(str,x,y,w,h,c=paper,max=1.5,align='left'){
    for(let size=max;size>=1;size-=.25){
      const weight=size>1?.25:.5,lines=wrap(str,w,size,weight);
      const dy=Math.min(size*10+2,Math.floor((h-4)/lines.length));
      if(size>1&&(dy<9*size||lines.some(s=>measure(s,size,weight)>w)))continue;
      const start=y+round((h-lines.length*dy)/2+(dy-8*size)/2);
      lines.forEach((s,i)=>richLabel(s,align==='left'?x:x+w/2,start+i*dy,c,size,align,weight));
      return;
    }
  }
  function indexView(x,y,w,h){
    const n=book.done.size,big=h>=277,bh=big?34:26;
    Learn.book(x+14,y+13);
    caption('Программа курса',x+35,y+13,w-108,paper,1.5,'left');
    caption(n+' / 21',x+w-3,y+9,64,jade,1,'right');
    bar(x+w-62,y+18,59,n,21);
    const top=y+30,step=(h-bh-34)/7;
    TeaCases.forEach((c,i)=>{
      const a=round(top+i*step),b=book.count(i),id='chapter-'+i;
      const d=Math.floor(step)-1,cy=a+round(d/2)-1;
      Learn.row(id,x,a,w,d,colors[i]);
      emblem(i,x+16,cy,big?1.5:1);
      caption(c.title,x+35,cy,w-91,paper,1.5,'left');
      if(b===3)tick(x+w-33,cy);
      else for(let k=0;k<3;k++){
        const u=x+w-46+k*10;
        box(u-3,cy-3,7,7,2,book.done.has(i*3+k)?jade:'#675b82');
      }
      Learn.arrow(x+w-11,cy,hover===id?gold:muted);
      target(id,'Глава '+(i+1)+'. '+c.title+'. Пройдено '+b+' из 3',x,a,w,d);
    });
    const resume=book.resume||book.page||n;
    button('teaNext',book.complete?'Повторить':resume?'Продолжить':'Начать курс',x,y+h-bh,w,bh,true,undefined,1);
  }
  function chapterView(x,y,w,h){
    const i=book.chapter,c=TeaCases[i],big=h>=260,bh=big?34:26;
    emblem(i,x+14,y+14,1.5);
    caption(c.title,x+35,y+9,w-98,colors[i],1.5,'left');
    caption('Глава '+(i+1)+' / 7',x+35,y+24,w-50,muted,1,'left');
    caption(book.count(i)+' / 3',x+w-2,y+10,54,jade,1,'right');
    const space=big?64:h>=220?45:38;
    note(x,y+34,w,space,colors[i]);
    fit(c.goal,x+9,y+35,w-19,space-6,ink);
    const first=y+40+space,step=(y+h-bh-first-5)/3;
    c.units.forEach((u,k)=>{
      const no=i*3+k,done=book.done.has(no),a=round(first+step*k);
      const words=companies[i].lessons[k].join(' · '),id='case-'+no,d=Math.floor(step)-2;
      Learn.row(id,x,a,w,d,colors[i],done);
      const cy=a+round(d/2)-1;
      box(x+7,cy-9,18,18,4,done?jade:colors[i]);
      if(done)tick(x+16,cy,ink);else label(String(k+1),x+16,cy-5,ink,1.5,'center',.5);
      caption(u.title,x+32,cy-6,w-52,paper,d<30?1:1.5,'left');
      label(words,x+32,cy+3,muted,1,'left');
      Learn.arrow(x+w-12,cy,hover===id?gold:muted);
      target(id,u.title+'. '+words+(done?'. Пройдено':''),x,a,w,d);
    });
    const half=round(w*.48);
    button('teaPractice','К терминам',x,y+h-bh,half-3,bh);
    button('teaNext',book.count(i)===3?'Повторить':'Начать',x+half+3,y+h-bh,w-half-3,bh,true,undefined,1);
  }
  function reader(x,y,w,h){
    const u=book.current,c=colors[book.chapter],codes=entries();
    const word=book.word>=0,review=book.answer>=0&&!word;
    const question=book.quiz&&!word&&!review,big=h>=275;
    const kicker=word?'Словарь':review?book.passed?'Верно!':'Ещё попытка':section[book.step];
    const heading=word?codes[book.word]:u.title;
    const hue=review?book.passed?jade:Learn.coral:c;
    emblem(book.chapter,x+13,y+14,1.5);
    caption(heading,x+33,y+8,w-92,word?gold:paper,1.5,'left');
    caption(kicker,x+33,y+23,w-92,hue,1,'left');
    const total=u.pages.length+1;
    caption((book.step+1)+' / '+total,x+w-1,y+8,48,muted,1,'right');
    bar(x+w-46,y+19,45,book.step+1,total,hue);
    const bh=big?34:26,footer=y+h-bh,wh=big?32:24,wordsY=footer-wh-5;
    const start=y+34;
    if(question){
      const lines=wrap(u.question,w-22,1.5,.25).length;
      const dy=Math.max(27,Math.min(big?53:42,Math.floor((h-bh-52-lines*15)/3)));
      const first=footer-4-dy*3;
      note(x,start,w,first-start-5,c);
      fit(u.question,x+9,start+1,w-18,first-start-11,ink);
      u.answers.forEach(([str],i)=>{
        const a=first+i*dy,id='answer-'+i;
        Learn.row(id,x,a,w,dy-2,c);
        box(x+8,a+round(dy/2)-10,17,17,3,hover===id?gold:Learn.edge);
        caption(String(i+1),x+16,a+round(dy/2)-1,14,hover===id?ink:gold,1);
        fit(str,x+31,a,w-39,dy-4,paper);
        target(id,(i+1)+'. '+str,x,a,w,dy-2);
      });
      button('teaBack','Назад',x,footer,81,bh);
      caption('Выбери ответ',x+w-4,footer+bh/2,w-94,muted,1,'right');
      return;
    }
    let b=wordsY-6;
    if(!word&&!book.step){
      const size=Math.floor((w-23)/3);
      b-=32;
      u.flow.forEach((part,i)=>{
        const left=x+i*(size+11),active=reduced.matches||clock>=cardTime+i*155;
        box(left,b+4,size,27,3,active?['#334563','#54405a','#1e4b4b'][i]:'#2b314e');
        fit(part,left+2,b+4,size-4,26,active?[Learn.sky,gold,jade][i]:muted,1,'center');
        if(i<2)Learn.arrow(left+4+size,b+16,muted);
      });
    }
    const callout=word?'':review?u.answers[book.answer][0]:book.step===u.pages.length-1?u.rule:'';
    if(callout){
      b-=32;box(x,b+4,w,27,3,review&&!book.passed?'#582f43':'#1e494b');
      fit(callout,x+4,b+4,w-8,27,review&&!book.passed?Learn.coral:jade,1.5,'center');
    }
    note(x,start,w,b-start,hue);
    const area=b-start-11;
    if(word){
      const t=companies[book.chapter].terms[heading];
      const band=Math.min(37,wrap(t.full,w-20,1.5,.25).length*16+5);
      const body=t.what+' '+t.tracks+' '+t.example;
      const usedHeight=Math.min(area-band,wrap(body,w-20,1.5,.25).length*17+6);
      const top=start+4+Math.floor((area-band-usedHeight)/2);
      fit(t.full,x+10,top,w-20,band,berry);
      fit(body,x+10,top+band,w-20,usedHeight,ink);
    }else{
      const paragraph=review?u.answers[book.answer][1]:u.pages[book.step];
      fit(paragraph,x+10,start+4,w-20,area,ink);
      if(review&&book.passed)StudyFX.sweep(x,start,w,b-start);
    }
    codes.forEach((code,i)=>{
      const left=round(i*(w+4)/5),end=round((i+1)*(w+4)/5);
      const active=book.word===i;
      button('word-'+i,code,x+left,wordsY,end-left-4,wh,active,'Определение '+code);
    });
    if(word){button('teaBack','К разбору',x,footer,w,bh,true,undefined,-1);return;}
    button('teaBack','Назад',x,footer,83,bh,false,undefined,-1);
    const next=review?book.passed?(linked>=0?taskNext()?'Своя задача':'К уроку':book.ending?'Итоги':'Следующий кейс'):'Ещё раз':book.step===u.pages.length-1?'К заданию':'Дальше';
    const width=Math.min(w-88,Math.max(113,measure(next,1.5,.5)+32));
    button('teaNext',next,x+w-width,footer,width,bh,true,undefined,1);
  }
  function finish(x,y,w,h){
    for(let i=0;i<7;i++)emblem(i,x+w/2+(i-3)*32,y+19,1.5);
    note(x,y+37,w,51);
    centerText('Курс пройден!',x+w/2,y+39,w,27,ink,2);
    centerText('21 кейс · 105 терминов',x+w/2,y+63,w,20,berry,1.5);
    fit('Дегустация удалась! Теперь выбери свой продукт. Кому он нужен? Какое действие покажет, что идея сработала? Запиши цель, срок и способ проверки.',x+4,y+94,w-8,h-130,paper,1.5,'center');
    button('teaNext','К программе',x,y+h-26,w,true);
  }
  function draw(){
    const {top,side,width,height}=studyLayout(),left=side?W-width-7:round((W-width)/2);
    const menu=book.screen==='index',reading=book.screen==='read';
    if(linked>=0){
      button('teaTerms','Урок',7,7,58);
      heading('Урок '+(linked%3+1)+' · Разбор');
    }else{
      button(menu?'teaMap':reading?'teaChapter':'teaIndex',menu?'Карта':reading?'Глава':'Курс',7,7,58);
      tabs(1);
    }
    soundControl(W-34,6,audio.muted);
    Learn.frame(left,top,width,height,menu?gold:colors[book.chapter]);
    const view={index:indexView,chapter:chapterView,read:reader,finish}[book.screen];
    view(left+11,top+10,width-22,height-20);
  }
  function canSwipe(){return book.screen==='read'&&book.word<0&&!book.quiz;}
  return {draw,open,seen,chooseItem,keypress,title,tabs,heading,pose,emblem,colors,canSwipe};
})();
