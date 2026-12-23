'use strict';

// The computer on the player's own desk. Every company sends five letters. A letter asks
// for one thing, teaches one new move and leads to a task on real figures. Some letters
// also ask what to do with the answer. The boss watches over the shoulder and replies.
const Work=(()=>{
  let job=null,page='inbox',stage='task',place=0,sheet=null,solved=null,tries=0,clean=true,invalid=false,told=false,words='',since=0,out=[];
  const shift=()=>Tools.list[job.index],letter=()=>shift().tasks[place],marks=()=>save.work[job.index],number=()=>Skills.tool(job.index);
  const color=()=>LiCourse.colors[job.index],boss=()=>HiringStory.bosses[job.index];
  const host={id:'work-',get sheet(){return sheet;},get color(){return color();},get invalid(){return invalid;},get out(){return out;}},board=Board(host);
  // Letters of a company come one after another, the finished trial game has them all.
  const arrived=i=>!i||marks()[i]>0||marks()[i-1]>0||Progress.complete(save);
  const unread=()=>marks().findIndex((mark,i)=>!mark&&arrived(i));
  const waiting=level=>save.interviews[companies[level].id].passed?save.work[level].filter(mark=>!mark).length:0;
  function turn(next){
    page=next;invalid=false;since=clock;hover='';dirty=true;
    if(next==='task'||next==='question')stage=next;
    if(mode!=='work')changeMode('work');
    else{makeRoom();announce();}
  }
  function open(company){
    if(job!==company)sheet=null;
    job=company;selection=job.index+1;audio.stopVoice();
    audio.tone(330,440,.09,.07);audio.tone(660,660,.12,.05,.09);
    turn('inbox');
  }
  // ---------- One letter ----------
  function read(i){
    if(!arrived(i))return;
    // An unfinished task waits for the player to come back to it.
    if(i!==place||!sheet?.waiting){sheet=null;tries=0;clean=true;told=false;words='';}
    place=i;turn('letter');
    audio.tone(900,1500,.07,.07,0,'noise');audio.tone(587,784,.16,.06,.05);
  }
  function deal(){
    sheet=new Sheet(Tools.task(job.index,place));stage='task';tries=0;out=[];
    // The very first line explains itself once.
    words=job.index||place||marks()[0]?letter().letter:'Слова снизу встают в пропуски. Заполни все и жми «Посчитать».';
  }
  function check(answer){
    const good=sheet.submit(answer);
    invalid=good===undefined;
    if(invalid)audio.tone(200,150,.12,.07);
    else if(good){
      words=dialogue[job.art].next('correct');
      const last=page==='question'||!letter().next;
      turn(page==='question'?'decided':'answer');
      if(last)settle();
      StudyFX.earn();
    }else{
      tries++;clean=false;words=sheet.trap||sheet.task.hint;
      if(sheet.task.items)out.push(sheet.picked);
      sheet.again();since=clock;audio.tone(250,190,.14,.08);
    }
    dirty=true;announce();
  }
  // After three misses the boss does it himself, but such a letter has to be solved again.
  function show(){
    if(page!=='task'||tries<3)return;
    const right=Line.right(sheet.task.line);
    right.forEach((word,gap)=>{sheet.open(gap);sheet.fill(sheet.words[gap].indexOf(word));});
    sheet.submit();told=true;words='Смотри, как надо. Потом повторишь.';turn('answer');audio.tone(445,540,.12,.11);
  }
  function settle(){
    const done=Progress.recordWork(save,job.index,place,clean);
    if(done){Review.start(save,number(),Review.today());Progress.write(save);}
    ended=done;
  }
  let ended=false;
  function next(){
    if(page==='letter'){if(!sheet)deal();turn(stage);audio.tone(445,540,.12,.11);return;}
    if(page==='answer'&&told){told=false;deal();turn('task');return;}
    if(page==='answer'&&letter().next){
      solved=sheet;sheet=new Sheet(Tools.verdict(job.index,place));tries=0;out=[];words='Цифры есть. Что решаем?';
      turn('question');audio.tone(445,540,.12,.11);return;
    }
    sheet=null;
    if(ended){ended=false;turn('end');StudyFX.earn(true);audio.reward(true);return;}
    const i=unread();
    if(i<0)turn('inbox');else read(i);
  }
  function chooseItem(id){
    const own=id.slice(5);
    if(id==='desk-map'){changeMode('lobby');return;}
    if(own==='back'){
      audio.tone(420,330,.1,.07);
      if(page==='inbox'||page==='end')Desk.open(job);else if(ended)next();else turn('inbox');
    }
    else if(own==='desk')Desk.open(job);
    else if(own==='solo')Solo.open(job);
    else if(own.startsWith('mail-'))read(Number(own.slice(5)));
    else if(own==='read'){const i=unread();if(i<0)Solo.open(job);else read(i);}
    else if(own==='letter'){turn('letter');audio.tone(900,1500,.07,.07,0,'noise');}
    else if(own==='next')next();
    else if(own==='show')show();
    else if(!['task','question'].includes(page))return;
    else if(board.press(own)){invalid=false;dirty=true;}
    else check(own==='check'?undefined:board.picked(own));
  }
  function keypress(key){
    if(key==='Escape'){choose('work-back');return true;}
    if(page==='inbox'&&/^[1-5]$/.test(key)){choose('work-mail-'+(Number(key)-1));return true;}
    if(page==='task'||page==='question'){
      const id=board.keyboard(key);
      if(id)choose('work-'+id);
      return !!id;
    }
    if(!['Enter',' ','ArrowRight'].includes(key))return false;
    choose(page==='inbox'?'work-read':page==='end'?'work-solo':'work-next');
    return true;
  }
  // ---------- Words for a screen reader ----------
  const total=()=>marks().filter(Boolean).length;
  function description(){
    const {title,can}=shift(),q=sheet?.task;
    if(page==='inbox')return 'Почта. '+job.company+'. '+title+'. Решено писем: '+total()+' из 5.';
    if(page==='end')return 'Все письма разобраны. Теперь ты умеешь '+can+'.';
    if(page==='letter'){const {title:name,letter:text,learn}=letter();return 'Письмо '+(place+1)+'. '+name+'. '+boss()+': '+text+' Новое: '+learn.filter(Boolean).join('. ');}
    if(page==='answer'||page==='decided')return (told?'Решение. ':'Верно. ')+q.why;
    return [words,q.text,board.facts(q),board.entry()].filter(Boolean).join('. ');
  }
  // ---------- Pictures ----------
  // A tall phone keeps the workplace over the screen of the computer, any other window
  // gives almost everything to the screen.
  function layout(){
    const tall=H>W*1.24,w=tall?Math.min(W-14,440):Math.min(W-10,600),h=tall?Math.min(412,Math.max(320,H-152)):Math.min(H-10,376);
    const x=round((W-w)/2),y=tall?H-h-7:round((H-h)/2);
    return {tall,x,y,w,h,a:x+11,u:w-22,top:y+(tall?11:37),bottom:y+h-9};
  }
  function backdrop(){
    const g=ctx.createLinearGradient(0,0,0,H);
    g.addColorStop(0,'#14132c');g.addColorStop(.5,'#2b2549');g.addColorStop(1,'#14132c');rect(0,0,W,H,g);
  }
  function art(t){
    const {tall,y}=layout();
    // The edge of the desk stands right above the panel.
    const room=tall?y+3:H,scale=Math.max(tall?Math.min(W/226,Math.max(room/184,.8)):W/560,tall?0:H/270);
    Desk.paint(job,t,round(W/2-320*scale),tall?Math.min(0,round(room-184*scale)):round((H-270*scale)/2),scale,{thinking:page==='task'});
    if(!tall)rect(0,0,W,H,'#0d0b2e9c');
    else StudyFX.draw(round(W/2),round(y*.62),Math.min(1,y/190));
  }
  function face(x,y,size){
    box(x-2,y-2,size+4,size+4,3,Learn.edge);box(x-1,y-1,size+2,size+2,2,color());
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.drawImage(portrait(job.art,!reduced.matches&&clock-since<320?1:['answer','decided','end','inbox'].includes(page)?3:0),x,y,size,size);
    ctx.restore();
  }
  // What the boss says while the player works. A tap opens his letter again.
  function message(x,y,w,h){
    const slip=tries>0&&['task','question'].includes(page),c=slip?Learn.coral:color(),size=Math.min(h-10,34),help=page==='task'&&tries>2;
    const t=reduced.matches?1:between(clock-since,0,200),top=y+round(5*(t-1));
    box(x,top+1,w,h,6,Learn.edge);box(x,top,w,h-1,5,c);box(x+1,top+1,w-2,h-3,4,'#29273c');
    face(x+6,top+Math.floor((h-size)/2)-1,size);
    const room=w-size-19-(help?66:0),cx=x+size+13+room/2,tint=slip?'#ffd2c4':paper,rows=text=>balanced(text,room-4,1,.25);
    // A small square window takes three rows, a longer reply gives way to the offer.
    const say=h<34&&rows(words).length>3?'Не сходится. Показать решение?':words;
    if(h<34&&rows(say).length>2)rows(say).forEach((row,i)=>richLabel(row,cx,top+2+i*10,tint,1,'center',.25));
    else centerText(say,cx,top+1,room-4,h-4,tint,1.5,.25);
    if(page==='task'||page==='question')target('work-letter','Открыть письмо',x,y,w-(help?68:0),h);
    if(help)Learn.button('work-show','Решение',x+w-68,top+round((h-24)/2),62,24);
  }
  function dots(x,y){
    marks().forEach((mark,i)=>{
      const a=x+i*13,on=i===place&&page!=='inbox';
      if(mark)Learn.tick(a+4,y+1,mark>1?gold:Learn.jade);else box(a,y-4,8,8,2,on?color():'#554c71');
    });
  }
  function header({tall,x,y,w}){
    const talks=['task','question','answer','decided'].includes(page)&&words,name=page==='inbox'?'Почта':page==='end'?shift().title:letter().title;
    if(tall){
      Learn.button('work-back',page==='inbox'||page==='end'?'Стол':'Почта',7,7,58);
      LiCourse.heading(name);soundControl(W-34,6,audio.muted);
      if(talks)message(7,39,W-14,Math.min(54,Math.max(44,y-46)));
      return;
    }
    Learn.button('work-back','',x+8,y+7,26,25,false,page==='inbox'||page==='end'?'К рабочему месту':'К письмам',-1);
    if(talks){message(x+39,y+4,w-47,31);return;}
    Learn.title(name+(page==='inbox'?' · '+job.company:''),x+43,y+19,w-54-(page==='letter'?72:0),color(),2,'left');
    if(page==='letter')dots(x+w-76,y+19);
  }
  // A paper with the name of the shift and what it teaches.
  function cover(x,y,w,h){
    const {title,can,tool}=shift(),wide=round(measure(tool,1,.5))+14,pw=measure(title,1.25,.5)<=w-wide-28?wide:0,n=total();
    Learn.note(x,y,w,h,color(),false);
    Learn.title(title,x+11,y+15,w-pw-28,Learn.berry,2,'left');if(pw)Learn.pill(tool,x+w-pw-8,y+8,color());
    const bar=h>=74;
    centerText('Научишься '+can+'.',x+w/2,y+25,w-20,h-(bar?45:29),ink,1.5,.25);
    if(bar){Learn.bar(x+11,y+h-17,w-58,n,5,'#4f9c94',6);label(n+' из 5',x+w-10,y+h-18,Learn.berry,1,'right',.5);}
  }
  function mails(x,y,w,dy){
    shift().tasks.forEach(({title:name},i)=>{
      const mark=marks()[i],here=arrived(i),v=round(y+i*dy),h=Math.floor(dy)-3,cy=v+round(h/2)-1,next=i===unread(),c=mark?Learn.jade:here?color():'#5f567d';
      if(here){Learn.row('work-mail-'+i,x,v,w,h,c,next);target('work-mail-'+i,'Письмо '+(i+1)+'. '+name+(mark>1?'. Решено с первого раза':mark?'. Решено':'. Новое'),x,v,w,h);}
      else{box(x,v,w,h-1,4,'#2b2541');rect(x+1,v+5,2,h-12,c);}
      Learn.mail(x+17,cy,here?mark?'#b9e8d3':gold:'#5f567d',mark>0);
      // A long name needs the place of the tag in a narrow window. The golden letter says the same.
      const word=mark?'':here?'Новое':'Позже',size=round(measure(word,1,.5))+(here?14:4),tag=measure(name,1,.5)<=w-45-size?word:'',tw=tag?size:mark?16:0;
      Learn.title(name,x+33,cy,w-45-tw,here?hover==='work-mail-'+i?gold:paper:'#8b80a8',1.5,'left');
      if(mark>1)Learn.star(x+w-15,cy,gold);
      else if(mark)Learn.tick(x+w-15,cy+1);
      else if(here&&tag)Learn.pill(tag,x+w-tw-8,cy-7,color());
      else if(tag)label(tag,x+w-10,cy-3,'#8b80a8',1,'right',.25);
    });
  }
  function inbox({a,u,top,bottom}){
    const h=bottom-top,big=h>=290?34:28,all=unread()<0,caption=all?'С чистого листа':total()?'Дальше':'Открыть письмо',foot=bottom-big;
    if(u>=370){
      const left=round(u*.42),x=a+left+8;
      cover(a,top,left,h-big-5);Learn.button('work-read',caption,a,foot,left,big,true,undefined,1);
      mails(x,top,u-left-8,(h+3)/5);
      return;
    }
    const card=Math.min(92,Math.max(66,round(h*.27)));
    cover(a,top,u,card);mails(a,top+card+5,u,(h-card-big-8)/5);
    Learn.button('work-read',caption,a,foot,u,big,true,undefined,1);
  }
  // The letter itself and one new thing to know before the task.
  function note({a,u,top,bottom,tall}){
    const {title:name,letter:text,learn:[term,rule,english]}=letter(),h=bottom-top,big=h>=290?34:28,foot=bottom-big,side=u>=370;
    const w=side?round(u*.46):u,room=foot-top-6,first=side?room:round(room*.46),size=side||first>=100?44:32;
    const {title,pill,edge}=Learn;
    Learn.note(a,top,w,first,color());
    face(a+11,top+11,size);
    title(boss(),a+size+21,top+18,w-size-32,Learn.berry,1.5,'left');
    title(side||tall?'Письмо '+(place+1)+' из 5':name,a+size+21,top+32,w-size-32,'#87606a',1,'left');
    centerText(text,a+w/2,top+size+13,w-24,first-size-22,ink,2,.25);
    const x=side?a+w+8:a,y=side?top:top+first+6,z=u-(side?w+8:0),v=side?room:room-first-6;
    box(x,y+1,z,v,5,edge);box(x,y,z,v-1,5,color());box(x+1,y+1,z-2,v-3,4,'#2b2944');
    pill('Новое',x+9,y+8,color());
    if(english)label(english,x+z-10,y+12,Learn.sky,1,'right',.5);
    title(term,x+z/2,y+(v>=96?37:32),z-20,gold,2);
    centerText(rule,x+z/2,y+(v>=96?47:40),z-22,v-(v>=96?55:46),paper,1.5,.25);
    Learn.button('work-next',sheet?stage==='task'?'Вернуться к задаче':'Вернуться к вопросу':'Дальше',a,foot,u,big,true,undefined,1);
  }
  function finish({a,u,top,bottom}){
    const {can,title:name}=shift(),h=bottom-top,big=h>=290?34:28,foot=bottom-big,n=number(),mark=Skills.mark(save,n),stars=marks().filter(m=>m>1).length;
    const {title,jade,text}=Learn,card=foot-top-60,cx=a+u/2;
    Learn.note(a,top,u,card,jade);
    Learn.star(cx,top+18,gold);
    title('Все письма разобраны!',cx,top+37,u-24,'#1f6156',2);
    centerText('Теперь ты умеешь '+can+'.',cx,top+47,u-28,card-56,ink,2,.25);
    StudyFX.sweep(a,top,u,card);
    title('Навык «'+name+'» · '+Skills.marks[mark],cx,foot-46,u-8,gold,1.5);
    centerText(stars===5?'Все пять с первого раза. Теперь то же самое без готовых слов.':'С первого раза решено '+stars+' из 5. Теперь то же самое без готовых слов.',cx,foot-37,u-10,31,text,1.25,.25);
    const half=round(u*.42);
    Learn.button('desk-map','На карту',a,foot,half,big);
    Learn.button('work-solo','С чистого листа',a+half+6,foot,u-half-6,big,true);
  }
  // The question after the figures. They stay in sight wherever there is a place for them.
  function ask({a,u,top,bottom}){
    const h=bottom-top,line=solved.way==='line',own={...host,sheet:solved};
    const left=line&&u>=370?[[.42],[.5],[.42,true],[.56,true]].map(([k,tight])=>[round(u*k),tight]).find(([w,tight])=>Bench.figures(own,a,top,w,h,!!tight))?.[0]:0;
    if(left)board.draw(a+left+8,top,u-left-8,bottom);
    else board.draw(a,line&&h>=330?top+6+Bench.figures(own,a,top,u,round(h*.36)):top,u,bottom);
  }
  function draw(){
    const l=layout(),{x,y,w,h,a,u,top,bottom}=l;
    Learn.frame(x,y,w,h,color());header(l);
    if(page==='inbox')inbox(l);
    else if(page==='letter')note(l);
    else if(page==='end')finish(l);
    else if(page==='task')board.draw(a,top,u,bottom);
    else if(page==='question')ask(l);
    else board.outcome(a,top-(l.tall?4:1),u,bottom,{heading:told?'Вот решение':page==='answer'&&clean?'С первого раза!':'Верно!',text:sheet.task.why,
      button:['work-next',told?'Теперь сам':'Дальше']});
  }
  return {open,read,waiting,description,backdrop,art,draw,chooseItem,keypress,get job(){return job;},get page(){return page;},get sheet(){return sheet;}};
})();
