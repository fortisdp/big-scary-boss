'use strict';

// The player's own tasks in the tea house. They close a lesson and make the second half
// of a repetition. Li leads through the first task of a new lesson and then keeps quiet
// until he is asked.
const Homework=(()=>{
  let queue=[],place=0,page='task',phase='ask',sheet=null,invalid=false,tries=0,helped=false,words='',review=null;
  const item=()=>queue[place],skill=()=>Skills.all[item().n],today=()=>Review.today();
  const tone=()=>LiCourse.colors[page==='task'&&item()?skill().level:1];
  const board=Board({id:'hw-',get sheet(){return sheet;},get color(){return tone();},get invalid(){return invalid;},
    get lead(){return item()?.guided&&phase==='ask'?sheet.next:'';}});
  const praise=['Вот и сошлось.','Чисто посчитано.','Цифры тебя слушаются.','Хорошая работа. Глоток чая?'];
  function enter(){
    audio.stopVoice();cardTime=clock;
    if(mode!=='task')changeMode('task');
    else{hover='';makeRoom();dirty=true;announce();}
  }
  function deal(previous,text=''){
    const {n,k,guided}=item();
    // A tool from the workplaces comes back as a short line of work.
    sheet=new Sheet(n<Skills.list.length?OwnTasks.build(n,k,Math.random,previous):Tools.drill(n-Skills.list.length,k,Math.random,previous));
    tries=0;helped=!!guided;invalid=false;phase='ask';page='task';
    words=text||(guided?sheet.task.hint:'');
  }
  function open(n){
    review=null;place=0;
    // A finished lesson gives both tasks for practice, without Li's hand on the calculator.
    queue=save.skills[n].own?[{n,k:0},{n,k:1}]:[{n,k:0,guided:true},{n,k:1}];
    deal();enter();audio.mentor(3,true);
  }
  // ---------- Repetition ----------
  const due=()=>Review.due(save,today());
  const waiting=()=>{const {words:w,skills:s}=due();return w.length+s.length;};
  function openReview(){
    review=null;page='plan';queue=[];place=0;enter();audio.tone(490,620,.12,.09,0,'triangle');
  }
  function begin(){
    const plan=Review.session(save,today());
    if(!plan.words.length&&!plan.skills.length)return;
    review={words:0,skills:0,all:plan.words.length+plan.skills.length,forgot:[]};
    queue=plan.skills.map(n=>({n,k:Math.random()<.5?0:1}));place=0;
    if(plan.words.length)startRecall(plan.words.map(code=>({code,job:companies[Skills.list[Skills.home(companies,code)].level]})));
    else tasks();
  }
  // One typed word of the repetition.
  function word(code,known){
    Review.answer(save,code,known,today());Progress.write(save);
    if(known)review.words++;else review.forgot.push(code);
  }
  function tasks(){
    if(queue.length){deal();enter();}
    else summary();
  }
  function summary(){page='end';enter();StudyFX.earn(true);audio.mentor(4,true);}
  // ---------- One task ----------
  function check(answer){
    const good=sheet.submit(answer);
    invalid=good===undefined;
    if(invalid){audio.tone(200,150,.12,.07);dirty=true;announce();return;}
    if(good){
      phase='right';words=praise[Math.floor(Math.random()*praise.length)];
      if(review)settle(!tries&&!helped);
      StudyFX.earn();audio.mentor(2,true);
    }else if(++tries>1){
      phase='shown';words='Бывает. Посмотри решение, потом дам другие числа.';
      if(review){settle(false);words='Бывает. Посмотри решение, завтра повторим.';}
      audio.mentor(2);
    }else{
      const {trap}=sheet;
      words=trap||(item().guided?sheet.task.hint:'Пока не сходится. Проверь порядок действий.');
      sheet.again();audio.tone(250,190,.14,.08);audio.mentor(1);
    }
    cardTime=clock;dirty=true;announce();
  }
  function settle(known){
    if(item().settled)return;
    item().settled=true;
    Review.answer(save,item().n,known,today());Progress.write(save);
    if(known)review.skills++;else review.forgot.push(skill().title);
  }
  function help(){
    if(phase!=='ask'||helped)return;
    helped=true;words=sheet.task.hint;audio.mentor(3,true);dirty=true;announce();
  }
  function next(){
    const {guided,n}=item();
    if(phase==='ask')return;
    if(phase==='shown'&&!review)deal(sheet.task,guided?'':'Другие числа, та же мысль.');
    // Help is fine, but the skill counts when a task is solved without it.
    else if(!review&&helped&&!guided)deal(sheet.task,'А теперь без подсказки. Числа другие.');
    else if(++place<queue.length)deal(null,review?'':'Теперь сам. Если застрянешь, спроси меня.');
    else if(review){place--;summary();return;}
    else{
      place--;
      if(Progress.recordOwn(save,n)){Review.start(save,n,today());Progress.write(save);}
      Path.open(n,'task');return;
    }
    audio.tone(445,540,.12,.11);enter();
  }
  function chooseItem(id){
    if(id==='teaTerms'){openSchool(studyJob);return;}
    if(id==='hwBack'){if(review||page!=='task')openSchool(studyJob);else Path.open(item().n);return;}
    if(id==='hwBegin'){begin();return;}
    if(id==='hwDone'){openSchool(studyJob);return;}
    if(page!=='task')return;
    if(id==='hw-help')help();
    else if(id==='hw-next')next();
    else if(phase!=='ask'||!id.startsWith('hw-'))return;
    else if(board.press(id.slice(3)))invalid=false;
    else if(id==='hw-check')check();
    else check(board.picked(id.slice(3)));
  }
  function keypress(key){
    if(key==='Escape'){choose('hwBack');return true;}
    const on=['Enter',' ','ArrowRight'].includes(key);
    if(page!=='task'){if(on)choose(page==='end'||!waiting()?'hwDone':'hwBegin');return on;}
    if(phase!=='ask'){if(on)choose('hw-next');return on;}
    const id=board.keyboard(key);
    if(id)choose('hw-'+id);
    return !!id;
  }
  // ---------- Pages ----------
  const plural=(v,one,few,many)=>Sheet.many(v,one,few,many).replaceAll('\u00a0',' ');
  const days=v=>v===0?'сегодня':v===1?'завтра':'через '+plural(v,'день','дня','дней');
  function planText(){
    const {words:w,skills:s}=due(),wait=Review.wait(save,today()),parts=[];
    if(w.length)parts.push(plural(w.length,'слово','слова','слов'));
    if(s.length)parts.push(plural(s.length,'умение','умения','умений'));
    if(parts.length)return ['Пора освежить',parts.join(' и ')+'. За один раз возьмём не больше '+Review.portion.words+' слов и '+Review.portion.skills+' задач.'];
    if(wait===undefined)return ['Повторять пока нечего','Пройди первый урок, и его слова вернутся сюда на следующий день.'];
    return ['Всё свежо в памяти','Следующее повторение '+days(wait)+'. Раньше приходить не нужно, так запоминается лучше.'];
  }
  function endText(){
    const good=review.words+review.skills,{all,forgot}=review,wait=Review.wait(save,today());
    return [good===all?'Всё помнишь!':'Повторение закончено','Вспомнил с первого раза '+good+' из '+all+'.'+(forgot.length?' Завтра вернутся: '+forgot.slice(0,4).join(', ')+'.':wait>0?' Следующее повторение '+days(wait)+'.':'')];
  }
  function description(){
    if(page!=='task')return (page==='plan'?planText():endText()).join('. ');
    const q=sheet.task;
    if(phase!=='ask')return (phase==='right'?'Верно. ':'Решение. ')+q.why;
    return [skill().title,words,q.text,board.facts(q),board.entry()].filter(Boolean).join('. ');
  }
  function pose(){
    const happy=phase==='right'&&page==='task'||page==='end';
    return {explain:page==='task'&&phase==='ask'&&!!words,bright:happy,arrival:reduced.matches?2000:clock-cardTime,success:happy&&!reduced.matches?clock-cardTime:-1};
  }
  // Li's words stand beside him: over his hat, or next to him on a small screen.
  function bubble(){
    if(!words)return;
    const {side,top,width,beside,scale,cy}=studyLayout(),bw=side?W-width-20:beside?W-134:Math.min(262,W-24);
    const size=side||beside?1:1.25,rows=balanced(words,bw-18,size).length,bh=Math.min(side?cy-round(55*scale)-43:beside?top-42:52,round(rows*(size*8+3))+14);
    const x=side?6:beside?126:round((W-bw)/2);
    if(beside){
      box(x,38,bw,bh,6,'#17172aec');box(x+2,40,bw-4,bh-4,5,'#a27970');box(x+3,41,bw-6,bh-6,4,'#29273c');
      centerText(words,x+bw/2,42,bw-14,bh-9,paper,1);
    }else studyBubble(x,38,bw,Math.max(24,bh),words);
  }
  function header(x,y,w){
    const {title,tick,jade}=Learn,total=queue.length,right=x+w-14-total*12,alone=phase==='ask'&&!helped;
    title(skill().title,x+11,y+13,right-x-(alone||item().guided?86:17),tone(),1.5,'left');
    if(alone)Learn.button('hw-help','Подсказка',right-68,y+3,68,20);
    else if(item().guided)title('вместе с Ли',right,y+13,72,Learn.text,1,'right');
    for(let i=0;i<total;i++){
      const a=x+w-6-(total-i)*12;
      if(i<place||i===place&&phase==='right'&&(!helped||item().guided))tick(a+3,y+13,jade);
      else box(a,y+10,7,7,2,i===place?gold:'#554c71');
    }
  }
  function draw(){
    const {top:y,side,height:h,width:w}=studyLayout(),x=side?W-w-7:round((W-w)/2),a=x+11,u=w-22,cx=x+w/2;
    const {frame,note,title,button,jade,text}=Learn,tall=h>=280,bh=tall?34:27,foot=y+h-bh-10;
    soundControl(W-34,6,audio.muted);
    if(page==='task'){
      button('hwBack',review?'Уроки':'Урок',7,7,58);
      LiCourse.heading(review?'Повторение':'Урок '+(skill().lesson+1)+' · Своя задача');
      frame(x,y,w,h,tone());header(x,y,w);
      if(phase==='ask')board.draw(a,y+25,u,y+h-10);
      else board.outcome(a,y+24,u,y+h-10,{heading:phase==='right'?'Верно!':'Разберём решение',text:sheet.task.why,
        button:['hw-next',phase==='shown'&&!review?'Другие числа':phase==='right'&&item().guided?'Теперь сам':'Дальше']});
      bubble();
      return;
    }
    button('menu','Карта',7,7,58);LiCourse.tabs(2);
    frame(x,y,w,h,tone());
    const plan=page==='plan',[head,body]=plan?planText():endText(),{words:ws,skills:ss}=due(),ready=plan&&ws.length+ss.length>0;
    const size=tall?120:74,start=y+11;
    note(a,start,u,size,plan?tone():jade);
    title(head,cx,start+(tall?22:15),u-30,plan?Learn.berry:'#1f6156',2);
    centerText(body,cx,start+(tall?35:26),u-24,size-(tall?46:34),ink,1.5,.25);
    if(!plan)StudyFX.sweep(a,start,u,size);
    // How firmly everything learned so far is remembered.
    const cards=[...Object.values(save.deck).map(card=>card[0]),...save.skills.filter(s=>s.own||s.proven).map(s=>s.box)];
    const from=start+size+5,room=foot-6-from,names=['Новое','1 раз','2 раза','3 раза','Надолго'];
    title(cards.length?'Сколько раз ты это вспоминал':'Здесь появится память по урокам',cx,from+8,u-8,text,1);
    const cell=u/5,base=foot-22,most=Math.max(1,...names.map((_,i)=>cards.filter(box=>box===i).length)),rise=Math.max(6,room-54);
    names.forEach((name,i)=>{
      const count=cards.filter(box=>box===i).length,m=a+cell*(i+.5),bar=round(rise*count/most),c=['#a99fc6',Learn.sky,'#74e4ca',jade,gold][i];
      box(m-cell*.34,base-Math.max(2,bar),cell*.68,Math.max(2,bar),2,count?c:'#4a4164');
      title(String(count),m,base-Math.max(2,bar)-7,cell-4,count?paper:'#8b80a8',1);
      title(name,m,base+8,cell-2,text,1);
    });
    button(ready?'hwBegin':'hwDone',ready?'Повторить':'К урокам',a,foot,u,bh,true,undefined,1);
  }
  return {open,openReview,waiting,word,tasks,chooseItem,keypress,draw,pose,description,get working(){return page==='task';},get sheet(){return sheet;}};
})();
