'use strict';

// From an empty page. After the letters of a company the same computer gives three tasks
// with nothing ready: the player types the whole formula, query or conclusion. The page
// is a real text field over the picture, so a phone opens its own keyboard.
const Solo=(()=>{
  let job=null,page='list',place=0,tries=0,clean=true,told=false,words='',tone='',sheet=null,marks=null,ended=false,since=0,shown=false;
  const drafts=new Map();
  const field=document.querySelector('#page');
  const tasks=()=>SoloTasks.list[job.index],task=()=>tasks()[place],row=()=>save.solo[job.index];
  const color=()=>LiCourse.colors[job.index],boss=()=>HiringStory.bosses[job.index];
  const host={id:'solo-',get sheet(){return sheet;},get color(){return color();},invalid:false};
  const left=level=>save.skills[Skills.tool(level)].own?save.solo[level].filter(mark=>!mark).length:0;
  const arrived=i=>!i||row()[i]>0||row()[i-1]>0||Progress.complete(save);
  const next=()=>row().findIndex((mark,i)=>!mark&&arrived(i));
  const signs=q=>q.words?[]:q.base?["'",'*',',','(',')','=','<','>','.']:['=','$',':',';','(',')','"','>','/'];
  const touch=()=>matchMedia('(pointer: coarse)').matches;
  function turn(to){
    page=to;since=clock;hover='';dirty=true;
    if(to!=='task')field.blur();
    if(mode!=='solo')changeMode('solo');
    else{makeRoom();announce();}
    // A phone would open its keyboard over a task nobody has read yet.
    if(to==='task'&&!touch()){draw();settle();dirty=true;field.focus({preventScroll:true});}
  }
  function open(company){
    if(!company||!save.skills[Skills.tool(company.index)].own)return;
    job=company;selection=job.index+1;audio.stopVoice();audio.tone(330,440,.09,.07);turn('list');
  }
  function start(i){
    if(!arrived(i))return;
    place=i;tries=0;clean=true;told=ended=false;marks=null;tone='';
    const q=task();
    sheet={task:q,result:null,picks:[],view:0,good:false};
    field.value=drafts.get(q)||'';
    field.placeholder=q.words?'Пиши здесь':q.base?'SELECT':'=';
    field.setAttribute('aria-label',q.text);
    words=q.words?'Здесь нет готовых ответов. Пиши своими словами.':q.base?'Чистый лист. Пиши запрос целиком, строки можно переносить.':'Чистый лист. Начни со знака = и напиши всю формулу.';
    turn('task');audio.tone(900,1500,.07,.07,0,'noise');
  }
  function check(){
    if(page!=='task')return;
    const q=task(),got=SoloTasks.check(q,field.value);
    drafts.set(q,field.value);
    marks=got.marks||null;sheet.result=got.result||null;sheet.view=-1;sheet.good=!!got.good;
    if(got.good){
      ended=Progress.recordSolo(save,job.index,place,clean);
      words=dialogue[job.art].next('correct');turn('answer');StudyFX.earn();
    }else{
      tries++;clean=false;words=got.why;tone='slip';since=clock;audio.tone(250,190,.14,.08);
      dirty=true;live.textContent=words;
    }
  }
  function help(){clean=false;words=task().hint;tone='hint';since=clock;audio.mentor(4);dirty=true;live.textContent=words;}
  // The example can be read, but the task counts only when the player has written it.
  function show(){
    if(page!=='task'||tries<3)return;
    drafts.set(task(),field.value);told=true;sheet.result=null;
    if(!task().words)sheet.result=SoloTasks.check(task(),task().right).result;
    sheet.view=-1;turn('answer');audio.tone(445,540,.12,.11);
  }
  function forward(){
    if(told){
      const kept=tries;
      drafts.delete(task());start(place);tries=kept;clean=false;words='Теперь напиши сам, по памяти.';dirty=true;return;
    }
    if(ended){ended=false;turn('end');StudyFX.earn(true);audio.reward(true);return;}
    const i=next();
    if(i<0)turn('list');else start(i);
  }
  function insert(sign){
    const {selectionStart:a,selectionEnd:b}=field;
    field.setRangeText(sign,a,b,'end');field.focus({preventScroll:true});drafts.set(task(),field.value);audio.key();
  }
  function chooseItem(id){
    if(id==='desk-map'){changeMode('lobby');return;}
    const own=id.slice(5);
    if(own==='back'){
      audio.tone(420,330,.1,.07);
      if(page==='list'||page==='end')Desk.open(job);
      else if(ended)forward();
      else{if(page==='task')drafts.set(task(),field.value);turn('list');}
    }
    else if(own==='desk')Desk.open(job);
    else if(own.startsWith('open-'))start(Number(own.slice(5)));
    else if(own==='start'){const i=next();if(i<0)Desk.open(job);else start(i);}
    else if(own==='next')forward();
    else if(page!=='task')return;
    else if(own==='check')check();
    else if(own==='help')help();
    else if(own==='show')show();
    else if(own.startsWith('sign-'))insert(signs(task())[Number(own.slice(5))]);
    else if(own.startsWith('tab-')){sheet.view=Number(own.slice(4));audio.tone(420,540,.1,.07);}
    dirty=true;
  }
  function keypress(key){
    if(key==='Escape'){choose('solo-back');return true;}
    if(page==='list'&&/^[1-3]$/.test(key)){choose('solo-open-'+(Number(key)-1));return true;}
    if(!['Enter',' ','ArrowRight'].includes(key)||page==='task')return false;
    choose(page==='list'?'solo-start':page==='end'?'solo-desk':'solo-next');return true;
  }
  // A formula is one line, so Enter counts it. A query and a text need Enter for new lines.
  field.addEventListener('keydown',e=>{
    if(e.isComposing)return;
    if(e.key==='Escape'){e.preventDefault();choose('solo-back');}
    else if(e.key==='Enter'&&(e.ctrlKey||e.metaKey||task().sheet)){e.preventDefault();if(!e.repeat)choose('solo-check');}
  });
  field.addEventListener('input',()=>{drafts.set(task(),field.value);if(sheet.result){sheet.result=null;sheet.view=0;}marks=null;dirty=true;});
  for(const event of ['focus','blur'])field.addEventListener(event,()=>{dirty=true;});
  // A tap on a sign must not take the keyboard away.
  for(const event of ['pointerdown','mousedown'])document.addEventListener(event,e=>{if(e.target.dataset?.action?.startsWith('solo-sign-'))e.preventDefault();});

  function description(){
    const q=page==='list'||page==='end'?null:task();
    if(page==='list')return 'С чистого листа. '+job.company+'. Решено заданий: '+row().filter(Boolean).length+' из 3.';
    if(page==='end')return 'Все три задания написаны своими руками.';
    if(page==='answer')return (told?'Пример. '+q.right+'. ':'Верно. ')+q.why;
    return [q.title,q.text,Bench.facts&&!q.words?Bench.facts(q):Board({sheet:null}).facts(q),words].join('. ');
  }
  // ---------- Pictures ----------
  // The open keyboard leaves half of a phone, then the picture of the room steps aside.
  function layout(){
    const tall=H>W*1.24&&H>=400,w=tall?Math.min(W-14,440):Math.min(W-10,600),h=tall?Math.min(412,H-(page==='task'?45:104)):Math.min(H-10,376);
    const x=round((W-w)/2),y=tall?H-h-7:round((H-h)/2);
    return {tall,x,y,w,h,a:x+11,u:w-22,top:y+37,bottom:y+h-9};
  }
  function art(t){
    const {tall,y}=layout(),room=tall?y+3:H,scale=Math.max(tall?Math.min(W/226,Math.max(room/184,.8)):W/560,tall?0:H/270);
    Desk.paint(job,t,round(W/2-320*scale),tall?Math.min(0,round(room-184*scale)):round((H-270*scale)/2),scale,{thinking:page==='task'});
    if(!tall)rect(0,0,W,H,'#0d0b2e9c');
    else StudyFX.draw(round(W/2),round(y*.62),Math.min(1,y/190));
  }
  function dots(x,y){
    row().forEach((mark,i)=>{
      const a=x+i*13;
      if(mark)Learn.tick(a+4,y+1,mark>1?gold:Learn.jade);else box(a,y-4,8,8,2,i===place&&page!=='list'?color():'#554c71');
    });
  }
  function header({x,y,w}){
    const name=page==='list'?'С чистого листа':page==='end'?'Своими руками':task().title;
    Learn.button('solo-back','',x+8,y+7,26,25,false,page==='list'||page==='end'?'К рабочему месту':'К заданиям',-1);
    Learn.title(name,x+43,y+19,w-98,color(),2,'left');dots(x+w-47,y+19);
  }
  function rowsOf(text,w,size){
    return text.split('\n').flatMap(str=>{
      const out=[''];
      for(const bit of str.match(/[^\s;\/]*[\s;\/]?/g).filter(Boolean)){
        if(out.at(-1)&&measure(out.at(-1)+bit.trimEnd(),size,.25)>w)out.push('');
        out[out.length-1]+=bit;
      }
      return out.map(s=>s.trimEnd());
    });
  }
  // The reply of the boss or the tip of Li, between the task and the page.
  function message(x,y,w,h){
    const c=tone==='slip'?Learn.coral:tone==='hint'?gold:'#5b6192',face=Math.min(h-6,26);
    box(x,y,w,h,4,c);box(x+1,y+1,w-2,h-2,3,'#29273c');
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.drawImage(portrait(job.art,!reduced.matches&&clock-since<320?1:0),x+4,y+Math.floor((h-face)/2),face,face);ctx.restore();
    const cx=x+face+8+(w-face-12)/2;
    centerText(words,cx,y+(h<36?1:3),w-face-14,h-(h<36?4:8),tone==='slip'?'#ffd2c4':tone==='hint'?'#ffe9b0':paper,1.25,.25);
  }
  function editor(x,y,w,h){
    const on=document.activeElement===field;
    box(x,y,w,h,4,on?gold:'#5b6192');box(x+1,y+1,w-2,h-2,3,'#15172f');
    const scale=(stage.clientWidth||W)/W,style='left:'+(x+4)/W*100+'%;top:'+(y+3)/H*100+'%;width:'+(w-8)/W*100+'%;height:'+(h-6)/H*100+'%;font-size:'+Math.max(16,Math.min(30,round((W>H?10:8)*scale)))+'px';
    if(field.dataset.pos!==style){field.style.cssText=style;field.dataset.pos=style;}
    shown=!Volume.open;
  }
  function settle(){
    const on=shown&&mode==='solo';shown=false;
    if(field.hidden===on){field.hidden=!on;if(!on)field.blur();}
  }
  function figures(x,y,w,h){
    const q=task();
    if(!q.words){Bench.papers(host,x,y,w,h);return;}
    const line=Math.max(12,Math.min(20,Math.floor((h-26)/q.table.rows.length))),z=26+line*q.table.rows.length;
    Learn.note(x,y,w,Math.min(h,z),color(),false);Learn.sheet(q.table,x+10,x+w-10,y+7,line);
  }
  function asks(x,y,w){
    // What to put into a text, with ticks for what is already there.
    const step=w/3;
    task().asks.forEach(([name],i)=>{
      const a=round(x+i*step),done=marks?.[i];
      if(done)Learn.tick(a+5,y+6,Learn.jade);else box(a+1,y+2,8,8,2,marks?Learn.coral:'#554c71');
      const rows=wrap(name,step-16,1,0).slice(0,2);
      rows.forEach((r,k)=>label(r,a+13,y+(rows.length>1?-1:2)+k*9,done?Learn.jade:Learn.text,1,'left',0));
    });
  }
  function buttons(x,y,w,h){
    const list=[['help','Подсказка'],...tries>2?[['show',task().words?'Пример':'Решение']]:[]],small=Math.min(82,Math.max(64,Math.floor((w-100)/list.length)-5));
    list.forEach(([id,name],i)=>Learn.button('solo-'+id,name,x+i*(small+5),y,small,h));
    const a=x+list.length*(small+5);
    Learn.button('solo-check','Проверить',a,y,x+w-a,h,true);
  }
  function keysRow(x,y,w,h){
    const list=signs(task()),step=(w+3)/list.length;
    list.forEach((sign,i)=>Learn.button('solo-sign-'+i,sign,round(x+i*step),y,Math.floor(step)-3,h,false,'Вставить '+sign));
  }
  function work({a,u,top,bottom}){
    const q=task(),h=bottom-top,wide=u>=430,bh=h>=290?32:26,extra=touch()&&signs(q).length?25:q.words?22:0;
    const w=wide?round(u*(u<520&&!q.words?.56:.5))-4:u,x=wide?a+w+8:a,z=wide?u-w-8:u;
    const size=[1.5,1.25,1].find(s=>balanced(q.text,w-18,s,.25).length*(7*s+4)<=(h>=300||wide?40:25))||1,note=balanced(q.text,w-18,size,.25).length*(7*size+4)+10;
    Learn.note(a,top,w,note,color(),false);centerText(q.text,a+w/2,top,w-16,note-3,ink,size,.25);
    const say=wide?u<520?63:52:h<300?31:42,foot=bottom-bh;
    if(wide){
      figures(a,top+note+5,w,q.sheet?Math.min(h-note-5,26+17*q.sheet.length):h-note-5);
      message(x,top,z,say);editor(x,top+say+5,z,h-say-bh-extra-15);
    }else{
      // The data take what they need, the page gets the rest.
      const rest=h-note-say-bh-extra-20,most=q.words?28+20*q.table.rows.length:q.sheet?26+17*q.sheet.length:rest;
      const least=q.sheet?Math.min(rest-28,18+10*q.sheet.length):0;
      const data=Math.min(most,Math.max(least,rest-Math.min(q.sheet?68:118,Math.max(q.sheet?38:50,round(rest*.4))))),page=rest-data;
      figures(a,top+note+5,u,data);
      message(a,top+note+data+10,u,say);editor(a,top+note+data+say+15,u,page);
    }
    const line=foot-extra-3;
    if(q.words)asks(x,line+4,z);else if(extra)keysRow(x,line+1,z,21);
    buttons(x,foot,z,bh);
  }
  // The own text may be long, then its beginning is shown.
  function brief(text,w,h){
    const words=text.trim().replace(/\s+/g,' ').split(' ').map(s=>s.length>24?s.slice(0,23)+'…':s);
    let n=words.length,out=words.join(' ');
    while(n>1&&wrap(out,w,1,.25).length*11>h)out=words.slice(0,--n).join(' ')+'…';
    return out;
  }
  function answer({a,u,top,bottom}){
    const q=task(),h=bottom-top,wide=u>=430,bh=h>=290?34:26,foot=bottom-bh,{title,jade}=Learn;
    title(told?'Вот пример':clean?'Сам, с первого раза!':'Написано своими руками!',a+u/2,top+8,u-4,told?gold:jade,h>=240?2:1.5);
    const y=top+21,area=foot-y-6,w=wide?round(u*(u<520&&!q.words?.56:.5))-4:u,x=wide?a+w+8:a,z=wide?u-w-8:u;
    let v=y,room=area;
    if(q.words){
      // The own text stands next to the example, the player is the judge.
      const half=wide?area:round(area*.33),paperOf=(name,text,b,k,s,t,c)=>{Learn.note(b,k,s,t,c,false);title(name,b+10,k+11,s-20,Learn.berry,1,'left');centerText(text===q.right?text:brief(text,s-18,t-22),b+s/2,k+17,s-18,t-22,ink,1.5,.25);};
      if(wide){
        if(!told){paperOf('Ты написал',field.value.trim(),a,y,w,round(area*.42)-3,color());paperOf('Пример',q.right,a,y+round(area*.42)+2,w,area-round(area*.42)-2,gold);}
        else paperOf('Пример',q.right,a,y,w,area,gold);
      }else{
        // A small screen keeps the example: the own text was on it a second ago.
        const alone=told||area<215,mine=alone?0:round(area*.29),t=round(area*(alone?.64:.42));
        if(!alone)paperOf('Ты написал',field.value.trim(),a,y,u,mine-4,color());
        paperOf('Пример',q.right,a,y+mine,u,t-4,gold);
        v=y+mine+t;room=area-mine-t;
      }
    }else{
      const code=told||wide||h>=290?rowsOf((told?q.right:field.value).trim(),z-18,1):[],line=code.length&&code.length<=(told?12:8)?code.length*10+12:0;
      const why=Math.max(44,balanced(q.why,z-20,1.25,.25).length*13+12),rows=sheet.result?.rows?.length||1,both=q.base?84+11*(rows+Math.max(...Object.values(q.base).map(b=>b.rows.length))):0,free=area-why-(line?line+5:0)-5;
      // The tables of the base are shown next to the answer or not at all.
      const data=Math.min(q.sheet?26+17*q.sheet.length:free<both?38+19*rows:area,wide?area:free);
      sheet.view=-1;Bench.papers(host,a,y,w,data);
      if(!wide){v=y+data+5;room=foot-6-v;}
      if(line){
        box(x,v,z,line,4,'#5b6192');box(x+1,v+1,z-2,line-2,3,'#15172f');
        code.forEach((r,i)=>label(r,x+9,v+7+i*10,paper,1,'left',.25));v+=line+5;room-=line+5;
      }
    }
    Learn.note(x,v,z,room,told?gold:jade);centerText(q.why,x+z/2,v+1,z-20,room-6,ink,1.5,.25);
    if(!told)StudyFX.sweep(x,v,z,room);
    Learn.button('solo-next',told?'Напишу сам':'Дальше',a,foot,u,bh,true,undefined,1);
  }
  function list({a,u,top,bottom}){
    const h=bottom-top,bh=h>=290?34:28,foot=bottom-bh,wide=u>=430,n=next(),done=n<0;
    const w=wide?round(u*.42):u,cover=wide?h-bh-5:Math.min(104,round(h*.34)),x=wide?a+w+8:a,y=wide?top:top+cover+5,z=wide?u-w-8:u,dy=((wide?h:h-cover-bh-10)+3)/3;
    Learn.note(a,top,w,cover,color(),false);
    Learn.title(boss(),a+w/2,top+15,w-20,Learn.berry,1.5);
    centerText(done?'Всё написано своими руками. Можно повторить для разминки.':job.index===6?'Готовых слов больше нет. Напиши вывод так, как написал бы директору.':'Готовых слов больше нет. Напиши всё сам, как в настоящей таблице или базе.',a+w/2,top+23,w-20,cover-28,ink,1.5,.25);
    tasks().forEach((q,i)=>{
      const mark=row()[i],here=arrived(i),v=round(y+i*dy),t=Math.min(58,Math.floor(dy)-3),cy=v+round(t/2)-1,c=mark?Learn.jade:here?color():'#5f567d',id='solo-open-'+i;
      if(here){Learn.row(id,x,v,z,t,c,i===n);target(id,'Задание '+(i+1)+'. '+q.title+(mark?'. Решено':''),x,v,z,t);}
      else{box(x,v,z,t-1,4,'#2b2541');rect(x+1,v+5,2,t-12,c);}
      Learn.title(String(i+1),x+16,cy,18,here?c:'#8b80a8',1.5);
      Learn.title(q.title,x+31,cy,z-52,here?hover===id?gold:paper:'#8b80a8',1.5,'left');
      if(mark>1)Learn.star(x+z-15,cy,gold);else if(mark)Learn.tick(x+z-15,cy+1);else if(here)Learn.arrow(x+z-13,cy,c);
    });
    Learn.button('solo-start',done?'К рабочему месту':'Чистый лист',a,foot,w,bh,true,undefined,1);
  }
  function finish({a,u,top,bottom}){
    const h=bottom-top,bh=h>=290?34:28,foot=bottom-bh,half=round(u*.42),card=foot-top-8;
    Learn.note(a,top,u,card,Learn.jade);Learn.star(a+u/2,top+18,gold);
    Learn.title('Это уже навык!',a+u/2,top+38,u-24,'#1f6156',2);
    centerText(job.index===6?'Три вывода написаны твоими словами. Сохрани лучший: его можно показать на собеседовании.':'Три задания без единой подсказки из готовых слов. Теперь инструмент стоит в резюме по праву.',a+u/2,top+48,u-28,card-56,ink,2,.25);
    StudyFX.sweep(a,top,u,card);
    Learn.button('desk-map','На карту',a,foot,half,bh);Learn.button('solo-desk','К рабочему месту',a+half+6,foot,u-half-6,bh,true);
  }
  function draw(){
    const l=layout();
    Learn.frame(l.x,l.y,l.w,l.h,color());header(l);
    if(l.tall)soundControl(W-34,6,audio.muted);
    ({list,task:work,answer,end:finish})[page](l);
  }
  return {open,left,start,check,description,art,draw,settle,chooseItem,keypress,get page(){return page;},get job(){return job;},get sheet(){return sheet;}};
})();
