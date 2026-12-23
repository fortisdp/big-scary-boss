'use strict';

// Three pages over the city map: the skills with their marks, a résumé made of the tools,
// the proven skills and the solved cases, and what to learn outside the game.
const SkillMap=(()=>{
  const tabs=[['map','Навыки'],['resume','Резюме'],['plan','План']];
  let open='',pick=0,page=0,pages=1,copied=-Infinity;
  const upper=s=>s[0].toUpperCase()+s.slice(1);
  // A company takes one row: its three skills and the tool of its workplace.
  const place=i=>i%4<3?Skills.at(i>>2,i%4):Skills.tool(i>>2),spot=n=>{const {level,lesson=3}=Skills.all[n];return 4*level+lesson;};
  // The first skill that still has something to win.
  const first=()=>Skills.all.map((_,i)=>place(i)).find(n=>!['locked','done'].includes(Skills.advice(save,n)))??0;
  function show(tab){
    if(!open&&tab==='map')pick=first();
    open=tab;page=0;hover='';dirty=true;copied=-Infinity;
    audio.tone(390,620,.14,.12);live.textContent=description();
  }
  function close(){open='';hover='';dirty=true;audio.tone(460,320,.14,.09);live.textContent=careerOpen?'Карьера. '+Career.role(save):'Карта города.';}
  // ---------- Words ----------
  const proven=()=>Skills.list.filter(({n})=>save.skills[n].proven).reverse();
  // A tool goes under «Инструменты» only after the tasks from an empty page. Lines put
  // together from ready words are an acquaintance, and the résumé says so.
  const learned=solo=>Tools.resume(Skills.tools.filter(({n,level})=>save.skills[n].own&&save.solo[level].every(Boolean)===solo).map(({level})=>level));
  const tools=()=>learned(true),tried=()=>learned(false);
  const cases=()=>save.cases.flatMap((mark,n)=>mark?[ExamCases[Math.floor(n/3)][n%3].line]:[]).reverse();
  const adverts=()=>save.ads.flatMap((row,i)=>row?[Campaign.line(Campaign.clients[i],row)]:[]);
  const known=()=>companies.flatMap((job,level)=>job.lessons.flatMap((codes,i)=>save.skills[3*level+i].words?codes:[]));
  // The résumé as blocks: a heading, plain text or a list item.
  function resume(){
    const skills=proven(),done=cases(),kit=tools(),near=tried();
    if(!skills.length&&!done.length)return [['h','Резюме заполнится само'],
      ['p','После каждого собеседования сюда попадут умения, которые увидел босс, и решённые кейсы. Письма на рабочих местах добавят таблицы и SQL. В конце останется вписать имя и контакты.']];
    return [['h','Маркетолог-аналитик'],['p','Начинающий специалист'],
      ...kit.length?[['s','Инструменты'],...kit.map(s=>['i',s])]:[],
      ...near.length?[['s','Знаком, осваиваю'],...near.map(s=>['i',s])]:[],
      ...skills.length?[['s','Умею'],...skills.map(s=>['i',upper(s.can)])]:[],
      ...adverts().length?[['s','Учебная реклама'],...adverts().map(s=>['i',s])]:[],
      ...done.length?[['s','Учебные кейсы'],...done.map(s=>['i',s])]:[],
      ['s','Знаю термины'],['p',known().join(', ')]];
  }
  const plan=()=>[['h','Чего не хватает до работы'],
    ['p','100% в игре это знания и тренировка, а не готовая работа. На собеседовании спросят, что ты сделал сам. Вот с чего начать.'],
    ['s','Запусти рекламу'],['p','Повтори то, что делал в рекламном кабинете, для знакомого дела: одна кампания, маленький бюджет, понятная цель. Запиши расход, заявки и что поменял. Это твой первый кейс.'],
    ['s','Таблицы по-настоящему'],['p','Открой Google Таблицы и повтори задания с чистого листа. Потом собери сводную по своим расходам за месяц.'],
    ['s','SQL без подсказок'],['p','Его просят в 13 из 14 вакансий аналитика, которые мы разобрали. На Stepik есть бесплатный тренажёр на 173 задачи.'],
    ['s','Живые отчёты'],['p','У Google Analytics есть открытый демо-аккаунт магазина. Найди в нём воронку, источники и слабое место.'],
    ['s','Сертификат'],['p','Яндекс Метрика проводит экзамен в двух уровнях. На базовом 30 вопросов.'],
    ['s','Свой разбор'],['p','Возьми рекламу или сайт знакомого дела. Одна страница: цифры, вывод, совет. На собеседовании это сильнее любого списка.'],
    ['s','Потом'],['p','Оконные функции в SQL и Python. Python просили в 7 вакансиях из 14, но начинают не с него.']];
  // The same résumé as plain text. It says honestly where the cases come from.
  function plain(){
    const skills=proven(),done=cases(),kit=tools(),near=tried(),list=rows=>rows.map(s=>'- '+s).join('\n');
    return ['Имя Фамилия','Маркетолог-аналитик, начинающий специалист','Телефон, почта, город','',
      ...kit.length?['Инструменты',list(kit),'']:[],
      ...near.length?['Знаком, осваиваю',list(near),'']:[],
      ...skills.length?['Умею',list(skills.map(s=>upper(s.can))),'']:[],
      ...adverts().length?['Учебная контекстная реклама (симулятор)',list(adverts()),'']:[],
      ...done.length?['Учебные кейсы',list(done),'']:[],
      'Знаю термины',known().join(', '),'',
      'Кейсы учебные, из курса-игры BIG SCARY BOSS: https://fortisdp.github.io/big-scary-boss/'].join('\n');
  }
  async function copy(){
    const text=plain();
    let ok=false;
    try{await navigator.clipboard.writeText(text);ok=true;}
    catch{
      const area=Object.assign(document.createElement('textarea'),{value:text});
      document.body.append(area);area.select();
      try{ok=document.execCommand('copy');}catch{}
      area.remove();
    }
    if(ok){copied=clock;audio.reward();}else audio.tone(240,190,.1,.1);
    live.textContent=ok?'Резюме скопировано':'Не получилось скопировать';dirty=true;
  }
  const days=v=>v<=0?'сегодня':v===1?'завтра':'через '+Sheet.many(v,'день','дня','дней');
  // The boss who will ask for a tool: the next one, and at the last company its own boss again.
  const judge=level=>companies[Math.min(companies.length-1,level+1)];
  // All letters are solved, but nothing is written without ready words yet.
  const alone=n=>!!Skills.all[n].tool&&save.skills[n].own&&Solo.left(Skills.all[n].level)>0;
  // What moves a skill to the next mark, and the button that leads there.
  function step(n){
    const {level,tool}=Skills.all[n],row=save.skills[n],wait=row.due-Review.today();
    if(alone(n))return ['С чистого листа осталось заданий: '+Solo.left(level),'К компьютеру'];
    switch(Skills.advice(save,n)){
      case 'locked':return ['После победы · '+companies[tool?level:level-1].company];
      case 'lesson':return [row.words?'Осталась своя задача':'Начни со слов урока','К уроку'];
      case 'work':return [row.words?'Осталось писем на рабочем месте: '+Work.waiting(level):'Пять писем ждут на рабочем месте','К компьютеру'];
      case 'chapter':return ['Пройди все уроки темы, и босс тебя примет','К урокам'];
      case 'interview':return tool&&Progress.status(save,judge(level).id)==='lessons'?['Об этом спросит следующий босс','К урокам']:
        ['Реши такую задачу у босса с первого раза','К боссу'];
      case 'review':return wait>0?['Проверим память '+days(wait)]:['Этот навык пора вспомнить','Повторить'];
      default:return ['Навык с тобой надолго'];
    }
  }
  function follow(){
    const n=pick,{level,tool}=Skills.all[n],job=companies[level],way=Skills.advice(save,n),boss=tool?judge(level):job;
    open='';careerOpen=false;
    if(alone(n))Solo.open(job);
    else if(way==='lesson')Path.open(n);
    else if(way==='work')Work.open(job);
    else if(way==='chapter'||way==='interview'&&Progress.status(save,boss.id)==='lessons')openSchool(boss);
    else if(way==='interview')startLevel(boss);
    else if(way==='review'){studyJob=job;Homework.openReview();}
  }
  function description(){
    if(open==='map'){
      const {title,can}=Skills.all[pick],mark=Skills.mark(save,pick);
      return 'Карта навыков. Игра пройдена на '+Skills.ready(save)+'%. '+title+'. '+Skills.marks[mark]+'. '+upper(can)+'. '+step(pick)[0]+'.';
    }
    return (open==='resume'?resume():plan()).map(([,s])=>s).join('. ');
  }
  function chooseItem(id){
    if(id==='sm-close'||id==='sm-back')close();
    else if(id.startsWith('sm-tab-'))show(id.slice(7));
    else if(id.startsWith('sm-skill-')){pick=Number(id.slice(9));audio.tone(490,620,.1,.08);live.textContent=description();}
    else if(id==='sm-go')follow();
    else if(id==='sm-prev'||id==='sm-next'){page=(page+(id==='sm-next'?1:pages-1))%pages;audio.tone(445,540,.12,.09);}
    else if(id==='sm-copy')copy();
    dirty=true;
  }
  function keypress(key){
    if(key==='Escape')choose('sm-close');
    else if(/^[1-3]$/.test(key))choose('sm-tab-'+tabs[Number(key)-1][0]);
    else if(open==='map'&&key.startsWith('Arrow')){
      const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-4,ArrowDown:4}[key];
      choose('sm-skill-'+place((spot(pick)+d+28)%28));
    }else if(open==='map'&&key==='Enter'){if(step(pick)[1])choose('sm-go');}
    else if(open!=='map'&&['ArrowLeft','ArrowRight',' ','Enter'].includes(key)&&pages>1)choose(key==='ArrowLeft'?'sm-prev':'sm-next');
    else return false;
    return true;
  }
  // ---------- Pictures ----------
  const colors=()=>['#7d7298',Learn.sky,gold,Learn.jade,'#fff3b0'];
  function pips(x,y,mark,c,size=5,gap=2,high=size){
    for(let i=0;i<4;i++)box(x+i*(size+gap),y,size,high,1,i<mark?c:'#4a4164');
  }
  function map(x,y,w,h,wide){
    const {title,note,button,pill,text,jade,berry}=Learn,detail=wide?66:h>=420?142:88,grid=h-detail-7,dy=Math.min(58,Math.floor(grid/7));
    const top=y+Math.floor((grid-dy*7)/2),named=w>=520,last=named?Math.floor((w-24)/4):31,cell=(w-24-last)/3;
    for(let level=0;level<7;level++){
      const v=top+level*dy,state=Progress.status(save,Progress.ids[level]),shut=state==='locked';
      LiCourse.emblem(level,x+10,v+round(dy/2)-1,dy>=30?1.2:1);
      for(let k=0;k<3;k++){
        const n=3*level+k,{title:name}=Skills.list[n],mark=Skills.mark(save,n),c=colors()[mark],u=round(x+24+k*cell),cw=Math.floor(cell)-3,on=pick===n;
        Learn.row('sm-skill-'+n,u,v,cw,dy-2,on?gold:c,mark>2);
        if(on){rect(u+3,v-1,cw-6,1,gold);rect(u+3,v+dy-3,cw-6,1,gold);}
        const ink2=shut?'#8b80a8':mark?paper:text;
        if(cw>=118){
          // A low wide row: the name and four strokes under it.
          const weight=[.5,.25].find(a=>measure(name,1,a)<=cw-14)??0;
          label(name,u+8,v+round(dy/2)-8,ink2,1,'left',weight);pips(u+8,v+Math.min(dy-8,round(dy/2)+3),mark,c,8,2,3);
        }
        else if(dy>=32){centerText(name,u+cw/2+1,v+1,cw-14,dy-13,ink2,1);pips(u+round(cw/2)-12,v+dy-11,mark,c);}
        else pips(u+round(cw/2)-17,v+round(dy/2)-5,mark,c,7);
        target('sm-skill-'+n,name+'. '+Skills.marks[mark]+(shut?'. Пока закрыто':''),u,v,cw,dy-1);
      }
      // The computer of the workplace.
      const n=Skills.tool(level),mark=Skills.mark(save,n),c=colors()[mark],u=x+w-last+2,cw=last-2,on=pick===n;
      const tint=state!=='passed'?'#8b80a8':mark?paper:gold,row=v+round(dy/2);
      Learn.row('sm-skill-'+n,u,v,cw,dy-2,on?gold:c,mark>2);
      if(on){rect(u+3,v-1,cw-6,1,gold);rect(u+3,v+dy-3,cw-6,1,gold);}
      Learn.laptop(u+(named?15:round(cw/2)),row-(named?1:4),tint);
      if(named)Learn.title(Skills.all[n].title,u+29,row-4,cw-36,tint,1,'left');
      pips(u+(named?29:round(cw/2)-11),Math.min(v+dy-8,row+4),mark,c,named?8:4,2,3);
      target('sm-skill-'+n,Skills.all[n].title+'. '+Skills.marks[mark]+(state==='passed'?'':'. Пока закрыто'),u,v,cw,dy-1);
    }
    // The chosen skill: its mark, the promise and the next step.
    const {title:name,can,level}=Skills.all[pick],mark=Skills.mark(save,pick),d=y+h-detail,[tip,go]=step(pick),label1=mark>1?'Умеешь ':'Научишься ';
    note(x,d,w,detail,LiCourse.colors[level],false);
    title(name,x+11,d+13,w-110,ink,1.5,'left');
    const pw=round(measure(Skills.marks[mark],1,.5))+14,right=wide?x+w-134:x+w;
    pill(Skills.marks[mark],Math.min(right-pw-9,x+19+round(measure(name,1.5,.5))),d+6,mark>1?jade:mark?gold:'#cbbfd9');
    if(wide){
      const rows=balanced(label1+can+'.',w-152,1.25,.25);
      rows.slice(0,3).forEach((row,i)=>richLabel(row,x+11,d+27+i*12,ink,1.25,'left',.25));
      rect(x+w-134,d+8,1,detail-19,'#dfac80');
      centerText(tip,x+w-66,d+(go?2:8),122,go?30:detail-20,berry,1.25,.25);
      if(go)button('sm-go',go,x+w-126,d+33,118,25,true,undefined,1);
    }else{
      const tall=detail>100,foot=d+detail-(tall?41:33);
      centerText(label1+can+'.',x+w/2,d+20,w-20,(go?foot:d+detail-24)-d-(tall?42:20),ink,1.5,.25);
      if(tall||!go)title(tip,x+w/2,(go?foot-9:d+detail-15),w-16,berry,1);
      if(go)button('sm-go',go,x+9,foot,w-18,tall?32:26,true,undefined,1);
    }
  }
  // Blocks of text broken into pages of paper. A list item never splits.
  function sheets(blocks,w,h){
    const out=[[]];
    let used=0;
    for(const [kind,str] of blocks){
      const size=kind==='h'?2:kind==='s'?1.5:1.25,indent=kind==='i'?10:0,weight=kind==='h'||kind==='s'?.5:.25;
      const rows=(kind==='h'?balanced:wrap)(str,w-indent,size,weight),dy=round(size*7+(kind==='h'?6:4)),gap=kind==='s'&&used?7:kind==='i'?2:kind==='h'?0:1;
      const need=gap+rows.length*dy;
      // A heading moves on together with its first lines.
      if(used&&used+need+(kind==='s'?28:0)>h){out.push([]);used=0;}
      out.at(-1).push({kind,rows,size,weight,indent,dy,y:used+(used?gap:0)});
      used+=(used?gap:0)+rows.length*dy;
    }
    return out;
  }
  function paperPage(x,y,w,h){
    const {note,button,arrow,title,text,berry}=Learn,resumed=open==='resume',ready=resumed&&proven().length+cases().length>0,tall=h>=400,bh=tall?34:27,foot=y+h-bh-2;
    const page0=foot-7-y,sheet=sheets(resumed?resume():plan(),w-36,page0-22);
    pages=sheet.length;page=Math.min(page,pages-1);
    note(x,y,w,page0,resumed?Learn.jade:gold);
    sheet[page].forEach(({kind,rows,size,weight,indent,dy,y:v},i)=>{
      const top=y+11+v;
      if(kind==='i')box(x+18,top+2,4,4,1,berry);
      rows.forEach((row,k)=>richLabel(row,x+18+indent,top+k*dy,kind==='h'?berry:kind==='s'?'#1f6156':ink,size,'left',weight));
    });
    const mid=pages>1?92:0;
    if(pages>1){
      button('sm-prev','',x,foot,28,bh,false,'Назад',-1);
      title((page+1)+' / '+pages,x+46,foot+bh/2-1,34,text,1);
      button('sm-next','',x+62,foot,28,bh,false,'Дальше',1);
    }
    const fresh=clock-copied<2400;
    if(ready)button('sm-copy',fresh?'Скопировано!':'Скопировать резюме',x+mid,foot,w-mid,bh,true,'Скопировать резюме');
    else button('sm-back','К карьере',x+mid,foot,w-mid,bh,resumed);
  }
  function draw(){
    const {frame,button,title,text}=Learn,x=6,y=5,w=W-12,h=H-10,wide=w>=430,a=x+9,u=w-18;
    rect(0,0,W,H,'#0b0d27cc');frame(x,y,w,h,gold);
    const cw=wide?84:Math.floor((u-34)/3)-3;
    tabs.forEach(([id,name],i)=>{
      const left=a+i*(cw+3),now=open===id,c=now?gold:hover==='sm-tab-'+id?paper:text;
      box(left,y+7,cw,24,4,Learn.edge);box(left+1,y+8,cw-2,21,3,now?'#5a3745':Learn.plum);if(now)rect(left+4,y+27,cw-8,2,c);
      title(name,left+cw/2,y+18,cw-6,c,1.5);target('sm-tab-'+id,name,left,y+7,cw,24);
    });
    button('sm-close','',a+u-28,y+7,28,25,false,'Закрыть',-1);
    const ready=Skills.ready(save);
    let top=y+37;
    if(open==='map'){
      if(wide){
        const left=a+3*(cw+3)+8,room=a+u-36-left;
        title('Игра пройдена · '+ready+'%',left,y+13,room,paper,1,'left');Learn.bar(left,y+21,room,ready,100,gold,6);
      }else if(h>=420){title('Игра пройдена',a+2,top+7,160,text,1,'left');title(ready+'%',a+u-2,top+7,50,gold,1,'right');Learn.bar(a,top+15,u,ready,100,gold,6);top+=29;}
      map(a,top,u,y+h-9-top,wide);
    }else paperPage(a,top,u,y+h-9-top);
  }
  return {show,chooseItem,keypress,draw,get open(){return open;}};
})();
