'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const js=name=>fs.readFileSync(require.resolve('./'+name+'.js'),'utf8');
const companies=require('./content.js').companies;
const {Lesson,Recall}=require('./lesson.js'),Round=require('./round.js'),Exam=require('./exam.js');
const DayStory=require('./first-day.js'),Progress=require('./progress.js'),Practice=require('./practice.js');
const Inquiry=require('./inquiry.js'),TeaCases=require('./tea-cases.js');
const Modes=require('./modes.js'),Formula=require('./formula.js'),Archive=require('./archive.js');
const Skills=require('./skills.js'),Review=require('./review.js'),Sheet=require('./sheet.js');
const OwnTasks=require('./own-tasks.js'),ExamTasks=require('./exam-tasks.js'),ExamCases=require('./exam-cases.js');
const Cells=require('./cells.js'),Query=require('./query.js'),Line=require('./line.js'),Tools=require('./tools.js'),SoloTasks=require('./solo-tasks.js'),Campaign=require('./campaign.js'),HiringStory=require('./hiring-story.js');
const sound=new Proxy({},{get:()=>()=>{}});
const seeded=seed=>()=>((seed=seed*16807%2147483647)/2147483647);
// Every control must be on the screen and every line of text free of its neighbours.
function screen(){
  const random=seeded(548);
  const env=vm.createContext({companies,DayStory,Progress,TeaCases,...Round,Exam,Skills,Review,Sheet,OwnTasks,ExamTasks,ExamCases,
    Cells,Query,Line,Tools,SoloTasks,Campaign,newTag(){},Keep:{note:''},Volume:{open:false},matchMedia:()=>({matches:env.touchKeys}),HiringStory,portrait(){},Workplaces:{margin:80,draw(){}},stageColors:Array(7).fill('#fff'),Guide:{goal:()=>(HiringStory.goal(vm.runInContext('save',env),companies)?.index??-1)+1},
    Lesson:class extends Lesson{constructor(job,n){super(job,n,random);}},
    Recall:class extends Recall{constructor(list){super(list,random);}},
    Inquiry,Archive,Modes,Formula,BureauArt:{folder(){},emblem(){}},Landmarks:{lock(){}},practiceShortcut:()=>({}),
    Practice:{...Practice,Session:class extends Practice.Session{constructor(k,n,_,step){super(k,n,random,step);}}},
    Applicant:{portrait(){}},DayComic:{medal(){},exercise(){}},Hiring:{due:g=>g.promoted},cityPanel(){},enterCompany(){},startLevel(){},
    keyboardRows:['qwertyuiop','asdfghjkl','zxcvbnm'],bossName:'BIG SCARY BOSS',pressedKey:'',reply:'',clock:9999,keyUntil:0,mode:'school',selection:0,hover:'',paused:false,reduced:{matches:true},audio:sound,save:Progress.playtest(),
    bestScores:Array(7).fill(99999),careerOpen:true,random,CityPaint:{},announce(){},live:{},WorkshopArt:{emblem(){}},changeMode(mode){env.mode=mode;},
    keys:{blur(){}},makeRoom(){},dirty:true});
  const page={value:'',dataset:{},style:{},hidden:true,addEventListener(){},focus(){},blur(){},setAttribute(){}};
  env.document={createElement:()=>({getContext:()=>vm.runInContext('ctx',env)}),querySelector:()=>page,addEventListener(){}};env.stage={};env.sheetOfPaper=page;
  vm.runInContext('Math.random=(()=>{let a=548;return ()=>((a=a*16807%2147483647)/2147483647)})()',env);
  const kit=['dialogue','pixels','hands','study-kit','interface','mentor','course','bench','board','path','homework','career','skill-map','exam-room','desk','work','page','solo','cabinet','workshop','bureau','harbour'].map(js).join('\n');
  return vm.runInContext(kit+`
  // A paragraph at its smallest size must not leave its paper.
  const paint=centerText;
  centerText=(text,cx,y,w,h,...rest)=>{
    const rows=balanced(text,w,1,rest[2]);
    if(rows.length*11>h+7||rows.some(row=>measure(row,1,rest[2])>w+1))throw Error('No room for '+text+' in '+w+'x'+h+' at '+W+'x'+H);
    paint(text,cx,y,w,h,...rest);
  };
  // Only text and control geometry are relevant to these assertions.
  let leaf;
  rect=line=poly=oval=path=()=>{};
  const spot={x:0,y:0,k:1},spots=[];
  ctx={save(){spots.push({...spot});},restore(){Object.assign(spot,spots.pop());},translate(x,y){spot.x+=spot.k*x;spot.y+=spot.k*y;},
    scale(a){spot.k*=Math.abs(a);},rotate(){},clip(){},beginPath(){},rect(){},drawImage(){}};
  const fields=[],overlaps=[],buttons=[];
  box=(x,y,w,h,r,c)=>{if(c===Learn.page)leaf={l:spot.x+spot.k*x,t:spot.y+spot.k*y,r:spot.x+spot.k*(x+w),b:spot.y+spot.k*(y+h)};};
  function target(id,str,x,y,w,h){buttons.push({id,x,y,w,h});}
  function run(draw){
    buttons.length=fields.length=0;leaf=undefined;draw();
    for(const b of buttons){
      if(!Number.isFinite(b.x+b.y+b.w+b.h)||b.x<0||b.y<0||b.x+b.w>W+1||b.y+b.h>H+1||b.w<10||b.h<10)
        throw Error('Invalid target '+JSON.stringify(b)+' at '+W+'x'+H);
      for(const o of buttons){
        if(b===o)break;
        if(b.id===o.id||Math.min(o.x+o.w,b.x+b.w)-Math.max(o.x,b.x)>1&&Math.min(o.y+o.h,b.y+b.h)-Math.max(o.y,b.y)>1)
          throw Error('Targets overlap '+b.id+' '+o.id+' at '+W+'x'+H);
      }
    }
  }
  label=(msg,x,y,col,size=1,align='left',weight=0)=>{
    const w=measure(msg,size,weight)*spot.k,l=spot.x+spot.k*x-(align==='center'?w/2:align==='right'?w:0);
    y=spot.y+spot.k*y;size*=spot.k;
    if(!Number.isFinite(l+y)||l<-.6||l+w>W+1||y<0||y+7*size>H+1)
      throw Error('Offscreen '+msg+' '+l+' '+y+' '+w+' at '+W+'x'+H);
    const r=l+w,b=y+7*size;
    // What starts or ends on a sheet of paper stays on it.
    if(msg&&leaf&&y>leaf.t&&b<leaf.b&&(l>leaf.l&&l<leaf.r-1&&r>leaf.r+1||r<leaf.r&&r>leaf.l+1&&l<leaf.l-1))throw Error('Text leaves its paper: '+msg+' at '+W+'x'+H);
    if(msg&&w>=1)for(const o of fields){
      if(Math.min(o.r,r)-Math.max(l,o.l)>.5&&Math.min(o.b,b)-Math.max(y,o.y)>.5){
        if(o.y===y&&(o.msg.includes(msg)||msg.includes(o.msg)))continue;
        overlaps.push([W,H,o.msg,msg]);
      }
    }
    fields.push({msg,l,y,r,b});
  };
  let W,H,touchKeys,game,topY,answerY;
  const dialogue=lines.map((_,id)=>new Dialogue(id));
  function react(result){if(result==='solved')reply=dialogue[game.id].next('correct');}
  // The desk of a line with gaps must find a layout for its place, not squeeze the last one in.
  const desk=Bench.draw;
  Bench.draw=(host,x,top,width,bottom)=>{
    if(Bench.layout(host.sheet.task,width,bottom-top).forced)throw Error('No room for the desk '+width+'x'+(bottom-top)+' at '+W+'x'+H+': '+host.sheet.task.text);
    desk(host,x,top,width,bottom);
  };
  // A wrong and a right answer on any kind of sheet.
  function spoil(sheet,press){
    if(sheet.way==='choice'){press('pick-'+sheet.task.items.findIndex(v=>v!==sheet.task.answer&&v!==sheet.picked));return;}
    if(sheet.way==='line'){const right=Line.right(sheet.task.line);right.forEach((word,i)=>{press('gap-'+i);press('chip-'+sheet.words[i].findIndex(v=>v!==word));});}
    else press('card-0');
    press('check');
  }
  function solve(host,press){
    const {way,task}=host.sheet;
    if(way==='choice')press('pick-'+task.items.indexOf(task.answer));
    else while(host.sheet.next)press(host.sheet.next);
  }
  const fresh=()=>Progress.migrate(),expect=(name,mode0)=>{if(mode!==mode0)throw Error(name+' leads to '+mode);};
  // The words, the case and the own tasks of every lesson, the page between them and a repetition.
  function lessons(){
    for(const job of companies){
      save=Progress.playtest();openSchool(job);run(studyUI);
      topicPicker=true;run(studyUI);topicPicker=false;
      save=fresh();run(studyUI);save=Progress.playtest();
      for(let n=0;n<3;n++){
        startLesson(n);
        while(lesson.step==='explain'){run(studyUI);lesson.advance();}
        run(studyUI);lesson.advance();
        for(;;){
          run(studyUI);
          for(const ch of lesson.question.letters)studyKey(ch);
          run(studyUI);
          if(lesson.step==='mock'&&lesson.index===lesson.queue.length-1)break;
          studyNext();
        }
        studyNext();expect('The rehearsal','path');run(Path.draw);
      }
    }
  }
  function paths(){
    for(let n=0;n<21;n++)for(const news of ['','words','case','task'])for(const state of [0,1,2,3]){
      save=state===3?fresh():Progress.playtest();
      if(state<2)Object.assign(save.skills[n],{own:false,proven:false,words:!!state});
      Path.open(n,news);run(Path.draw);
    }
    // The exercise with Li closes the first lesson of the story.
    save=fresh();save.firstDay={step:'quiz'};Progress.recordLesson(save,'ads',0);
    if(Path.next(0)!=='day')throw Error('No exercise on the first day');
    Path.open(0,'words');run(Path.draw);
    save=Progress.playtest();
  }
  function tasks(){
    const press=id=>{Homework.chooseItem('hw-'+id);run(Homework.draw);};
    const wrong=()=>{press('card-0');press('check');};
    const solve=()=>{while(Homework.sheet.next)press(Homework.sheet.next);};
    for(let n=0;n<21;n++){
      save=Progress.playtest();
      Object.assign(save.skills[n],{own:false,proven:false,box:0,due:0});save.lessons[Progress.ids[Math.floor(n/3)]][n%3]=false;
      Homework.open(n);run(Homework.draw);
      if(n%2)solve();else{press('check');wrong();press('key-C');wrong();press('next');solve();}
      press('next');
      // The second task: a hint costs one more try without it.
      if(n%3===0){press('help');solve();press('next');}
      if(n%3===1){wrong();press('key-C');press('card-0');press('key-×');for(const c of '1000000')press('key-'+c);press('check');press('next');}
      solve();
      Homework.chooseItem('hw-next');expect('The own task','path');
      if(!save.skills[n].own||!save.lessons[Progress.ids[Math.floor(n/3)]][n%3])throw Error('Lesson '+n+' stays open');
      run(Path.draw);
    }
  }
  function repeats(){
    const press=id=>{Homework.chooseItem('hw-'+id);run(Homework.draw);};
    save=fresh();Homework.openReview();run(Homework.draw);
    for(let k=0;k<7;k++){
      save=Progress.playtest(k+1);Review.sample(save,companies,Review.today());
      for(const row of save.skills)if(row.due)row.due=Review.today()+(k%2?3:0);
      openSchool(companies[k]);run(studyUI);
      Homework.openReview();run(Homework.draw);Homework.chooseItem('hwBegin');
      expect('The repetition','lesson');
      while(mode==='lesson'){
        run(studyUI);
        if(lesson.index%2){studyKey('ъ');studyKey('ъ');run(studyUI);}
        for(const ch of lesson.question.letters)studyKey(ch);
        run(studyUI);studyNext();
      }
      expect('The words of a repetition','task');
      while(Homework.working){
        run(Homework.draw);
        if(k%4)solve(Homework,press);
        else for(let i=0;i<2;i++)spoil(Homework.sheet,press);
        press('next');
      }
      run(Homework.draw);
    }
    // Both short tasks of every tool: solved, helped and failed twice.
    for(let level=0;level<7;level++)for(let i=0;i<8;i++){
      save=Progress.playtest();
      save.skills.forEach((row,n)=>{row.due=Review.today()+(n===21+level?0:5);});
      openSchool(companies[level]);Homework.openReview();Homework.chooseItem('hwBegin');run(Homework.draw);
      if(i%3===1)press('help');
      if(i%3)solve(Homework,press);else{spoil(Homework.sheet,press);spoil(Homework.sheet,press);}
      press('next');
    }
    save=Progress.playtest();
  }
  function course(){
    LiCourse.open();run(LiCourse.draw);
    const action=id=>{LiCourse.chooseItem(id);run(LiCourse.draw)};
    for(let i=0;i<21;i++){
      action('chapter-'+Math.floor(i/3));action('case-'+i);
      for(let k=0;k<5;k++){
        action('word-'+k);action('teaBack');action('teaNext');
      }
      for(let a=0;a<3;a++){action('answer-'+a);action('teaBack');}
    }
    // The same case as a part of a lesson, before and after its words.
    for(let i=0;i<21;i++){
      save.skills[i].words=i%2>0;save.skills[i].own=false;
      LiCourse.open(i);run(LiCourse.draw);
      while(LiCourse.canSwipe())action('teaNext');
      action('answer-'+TeaCases[Math.floor(i/3)].units[i%3].correct);
      LiCourse.chooseItem('teaNext');expect('The case',i%2?'task':'path');
      run(i%2?Homework.draw:Path.draw);
    }
    save=Progress.playtest();
  }
  function career(){
    for(const [count,given] of [[0,0],[1,1],[3,2],[7,0]]){
      save=count?Progress.playtest(count):fresh();
      for(let n=3*count;n<Math.min(21,3*count+given);n++)save.skills[n].words=true;
      Review.sample(save,companies,Review.today());
      run(Career.card);
      for(const tab of ['map','resume','plan']){
        SkillMap.show(tab);run(SkillMap.draw);
        for(let i=0;i<(tab==='map'?28:9);i++){SkillMap.chooseItem(tab==='map'?'sm-skill-'+i:'sm-next');run(SkillMap.draw);}
      }
    }
    SkillMap.chooseItem('sm-close');save=Progress.playtest();
  }
  // Every sum, case, answer and ending of an interview.
  function exams(){
    mode='playing';
    const scene=()=>{
      if(ExamRoom.open())ExamRoom.draw();else speech(W,topY,game,false,2000,touchKeys,'Верно!');
      if(['fired','hired'].includes(game.phase))resultCard(W,Math.min(H-81,answerY-6),game);
      else if(!game.part)typingPanel(W,answerY,game,false,false,0,'','');
      toolbar(W,game,false,false,0,false,1000);
    };
    const press=id=>{ExamRoom.chooseItem('exam-'+id);run(scene);};
    const pick=k=>press('pick-'+game.sheet.task.items.indexOf(k?game.study.asks[game.step].items[k]:game.sheet.task.answer));
    for(let level=0;level<7;level++)for(let round=0;round<4;round++){
      const seen=Array(21).fill(0);for(let i=0;i<round%3;i++)seen[3*level+i]=2;
      // Older skills and tools join the sums, each tool with both of its short tasks.
      game=new Exam(companies,level,{touch:touchKeys,random,seen,early:!level&&round===2,past:[[21+level],level?[0,3*level-1]:[],[],[21+level,21+(level+3)%7]][round]});
      game.shift=round&1;
      game.job.index=level;game.promoted=round===1;
      run(scene);
      while(!game.part){for(const c of game.question.letters)game.type(c);run(scene);game.advance();run(scene);}
      ExamRoom.reset();ExamRoom.welcome();run(scene);press('next');
      while(game.part===1){
        press('check');
        // A usual mistake is answered by the boss himself.
        if(game.sheet.way==='formula'){
          press('card-'+game.step%2);press('check');press('key-C');game.mood=0;
          const way=game.sheet.task.path.replaceAll('M','1000'),{cards}=game.sheet.task;
          for(const c of way)press('abcde'.includes(c)?'card-'+'abcde'.indexOf(c):'yz'.includes(c)?'card-'+(cards.length+'yz'.indexOf(c)):'key-'+c);
          press('check');
        }else{game.mood=0;spoil(game.sheet,press);game.mood=0;solve(game,press);}
        if(game.phase!=='solved')throw Error('Unsolved '+level+' '+game.step);
        press('next');
      }
      press('next');
      while(game.phase!=='hired'){
        game.mood=0;pick(1);game.mood=0;pick(2);pick(0);press('next');
      }
      run(scene);
      // Fired in the middle of a sum and of a case.
      for(const part of [0,1,2]){
        game.enter(part);
        if(part)press('next');else game.index=0;
        game.mood=-3;game.phase='fired';run(scene);game.retry();run(scene);
      }
    }
    save=Progress.playtest();
  }
  // Every letter of the seven workplaces: its words, the misses with a reply for each wrong
  // word, the solution of the boss, the question about the figures and the last page.
  function work(){
    const press=id=>{Work.chooseItem('work-'+id);run(Work.draw);},at=page=>{if(Work.page!==page)throw Error('Page '+Work.page+' instead of '+page);};
    for(const job of companies){
      save=Progress.playtest(job.index+1);Work.open(job);run(Work.draw);at('inbox');
      if(Work.waiting(job.index)!==5)throw Error('Letters are missing');
      for(let i=0;i<5;i++){
        // The next letter arrives after this one has been solved. The finished trial has them all.
        press('mail-4');if(Work.page==='letter')press('back');
        else if(i===4||Progress.complete(save))throw Error('The last letter is late');
        press('read');at('letter');press('next');at('task');
        const {sheet}=Work,{task:q}=sheet;
        press('check');press('letter');press('next');at('task');
        if(sheet.way==='line'){
          const tabs=()=>{for(let k=0;buttons.some(b=>b.id==='work-tab-'+k);k++)press('tab-'+k);};
          tabs();
          sheet.words.forEach((list,gap)=>list.forEach((word,k)=>{Work.chooseItem('work-gap-'+gap);press('chip-'+k);}));
          // Each wrong word alone, with the rest in order.
          Line.gaps(q.line).forEach((list,gap)=>list.slice(1).forEach(word=>{
            Line.right(q.line).forEach((right,g)=>{for(const id of ['gap-'+g,'chip-'+sheet.words[g].indexOf(g===gap?word:right)])Work.chooseItem('work-'+id);});
            press('check');at('task');tabs();
          }));
          // After three misses the boss shows the solution, and the letter starts again.
          if(i%2){press('show');at('answer');press('next');at('task');}
        }else spoil(sheet,press);
        solve(Work,press);at('answer');
        if(Tools.verdict(job.index,i)){
          press('next');at('question');spoil(Work.sheet,press);
          // The way through the inbox and the letter comes back to the question.
          press('back');at('inbox');press('mail-'+i);press('next');at('question');spoil(Work.sheet,press);
          solve(Work,press);at('decided');
        }
        if(i<4)press('back');
      }
      press('next');at('end');press('back');
      if(!save.skills[21+job.index].own||Work.waiting(job.index))throw Error('The set stays open '+job.id);
      Work.open(job);run(Work.draw);press('mail-0');
    }
    save=Progress.playtest();Work.open(companies[3]);run(Work.draw);press('mail-4');
  }
  // The desk of every company, with letters on its computer and without them.
  function desks(){
    for(const n of [1,4,7])for(const mark of [0,1]){
      save=Progress.playtest(n);save.work.forEach(row=>row.fill(mark));
      for(const job of companies.slice(0,n)){Desk.open(job);run(Desk.ui);if(!Desk.description().includes('писем')!==!!mark)throw Error('Letters of '+job.id);}
    }
    save=Progress.playtest();
  }
  // Every step of the practice rooms: open, closed and finished, with a right and a wrong answer.
  function rooms(){
    const lab=id=>{Workshop.chooseItem(id);run(Workshop.draw);};
    for(let k=0;k<3;k++)for(let step=0;step<3;step++)for(let n=0;n<9;n++){
      Workshop.enter(k);run(Workshop.draw);
      const row=save.practice[k+3*step];
      row.runs=n%3;row.best=n%6;
      save.playtest=false;run(Workshop.draw);save.playtest=true;
      lab('lab-step-'+step);
      for(let q=0;q<5;q++){
        lab('lab-help');lab('lab-close');
        const at=(q+n)%3;
        if(k===1&&step){
          lab('lab-check');lab('lab-card-0');lab('lab-key-÷');lab('lab-card-1');lab('lab-key-=');
          for(const key of ['×','000','÷','%','+','9','8','7','6','5','4','3','×','1','000','-','8','8','8','8'])lab('lab-key-'+key);
          lab('lab-key-=');lab('lab-key-C');lab('lab-key-'+(at||9));lab('lab-check');
        }else if(k===1){lab('lab-check');lab('lab-key-1');lab('lab-check');}
        else lab('lab-pick-'+at);
        lab('lab-next');
        if(q===2){lab('lab-steps');lab('lab-step-'+step);}
      }
    }
    // Every folder, answer and result on both shelves, on the first and a later attempt.
    const inspect=id=>{Bureau.chooseItem(id);run(Bureau.draw);};
    for(const shelf of ['inquiry','archive']){
      Bureau.enter();inspect('inq-list');inspect('inq-tab-'+shelf);
      for(const seen of [0,1,2]){
        save[shelf].fill(seen);run(Bureau.draw);run(Workshop.list);
        // A closed archive and closed buildings, then the full set again.
        save.playtest=false;run(Bureau.draw);run(Workshop.list);save.playtest=true;
        for(let k=0;k<6;k++)for(let a=0;a<3;a++){
          save[shelf].fill(seen||1);save[shelf][k]=seen;
          inspect('inq-case-'+k);
          for(let f=0;f<6;f++){inspect('inq-folder-'+(f+a)%6);inspect('inq-close');if(f===3)inspect('inq-more');}
          inspect('inq-accuse');inspect('inq-desk');inspect('inq-accuse');
          inspect('inq-pick-'+a);inspect('inq-next');inspect('inq-pick-'+(a+k)%3);inspect('inq-next');
          if(Bureau.session.phase!=='done')throw Error('Unfinished case '+shelf+k);
          inspect('inq-list');
        }
      }
    }
    for(let i=0;i<3;i++){Harbour.start();run(Harbour.draw);Harbour.chooseItem('port-1');run(Harbour.draw);}
  }
  // Every task from an empty page: a miss, the tip, the example and the player's own answer.
  function solo(){
    // Opening a task paints once by itself, over the page before it.
    const press=id=>{const n=overlaps.length;Solo.chooseItem('solo-'+id);overlaps.length=n;run(Solo.draw);},at=page=>{if(Solo.page!==page)throw Error('Page '+Solo.page+' instead of '+page);};
    for(const job of companies){
      save=Progress.playtest(job.index+1);Solo.open(job);
      if(save.skills[21+job.index].own)throw Error('The letters come first');
      save.work[job.index].fill(1);save.skills[21+job.index].own=true;
      Solo.open(job);run(Solo.draw);at('list');if(job.index<6){press('open-1');at('list');}press('start');
      SoloTasks.list[job.index].forEach((q,i)=>{
        at('task');sheetOfPaper.value='';press('check');at('task');press('help');
        sheetOfPaper.value=q.words?'Не знаю, что тут написать, поэтому пишу длинную пустую фразу ни о чём и надеюсь, что её никто не прочитает.':q.base?'SELECT id FROM '+Object.keys(q.base)[0]:'=B2';
        if(!q.words||i)press('check');
        for(let k=0;Solo.page==='task'&&k<3;k++){sheetOfPaper.value='нет';press('check');}
        if(Solo.page==='task'){press('show');at('answer');press('next');at('task');if(sheetOfPaper.value)throw Error('The example must be typed again');}
        else throw Error('A wrong line is accepted: '+q.title);
        sheetOfPaper.value=q.words?q.right+' '+'Ещё одно длинное слово: '.repeat(9)+'я'.repeat(80):q.right;press('check');at('answer');
        if(save.solo[job.index][i]!==1)throw Error('A task with help is not a clean one');
        press('next');
      });
      at('end');Solo.open(job);run(Solo.draw);press('open-2');press('back');at('list');
      if(Solo.left(job.index))throw Error('Tasks are left at '+job.id);
    }
    save=Progress.playtest();
  }
  // Every client of the advertising account: a careless campaign, its report, the repair and the case.
  function cabinet(){
    const press=id=>{const n=overlaps.length;Cabinet.chooseItem('ads-'+id);overlaps.length=n;run(Cabinet.draw);},at=page=>{if(Cabinet.page!==page)throw Error('Page '+Cabinet.page+' instead of '+page);};
    // The field is a stub here, so the text goes straight to the campaign.
    const write=(name,text)=>{sheetOfPaper.value=text;const own=Cabinet.state;own[name]=text;if(name==='words')own.minus=Campaign.negatives(text);run(Cabinet.draw);};
    save=fresh();if(Cabinet.unlocked())throw Error('The account opens too early');
    save=Progress.playtest(5);Cabinet.chooseItem('ads-enter');run(Cabinet.draw);at('clients');press('client-1');at('clients');
    Campaign.clients.forEach((c,k)=>{
      press('client-'+k);at('brief');press('next');at('keys');press('next');at('keys');press('help');
      c.phrases.forEach((_,i)=>press('key-'+i));press('next');at('minus');press('help');
      write('words','рецепт фото, торт, цена');write('words','');press('next');at('ad');press('help');press('next');at('ad');
      for(const ad of ['Заголовок','ОЧЕНЬ ВАЖНО\\nтекст!!','длинный '.repeat(12)+'\\n'+'текст '.repeat(30),'слово'.repeat(16)+'\\n'+'слово'.repeat(20)])write('ad',ad);
      write('ad',c.title+'\\nХорошая работа');press('next');at('bid');press('next');at('bid');press('help');
      c.bids.forEach((_,i)=>press('bid-'+i));press('next');at('report');
      if(save.ads[k])throw Error('A careless campaign has won '+c.title);
      for(const id of ['keys','minus','ad','bid']){press('fix-'+id);at(id);press('help');press('back');at('report');}
      press('fix-keys');for(let i=4;i<8;i++)press('key-'+i);press('next');at('report');
      press('fix-ad');write('ad',c.example);press('back');press('fix-minus');write('words',c.minus);press('back');
      for(let i=0;i<4&&!save.ads[k];i++){press('fix-bid');press('bid-'+i);press('next');at('report');}
      if(!save.ads[k])throw Error('A careful campaign has lost '+c.title);
      press('list');press('client-'+k);at('report');press('case');at('case');press('again');at('brief');press('back');at('clients');
    });
    save=Progress.playtest();
  }
  const pages={lessons,paths,tasks,repeats,course,career,exams,desks,work,solo,cabinet,rooms};
  (name,w,h)=>{
    W=w;H=h;touchKeys=h>=480;mode='lobby';
    // The same stage as in game.js.
    topY=touchKeys?80+round((H-480)*.39):Math.max(W<407?71:0,round((H-270)*(W<407?.60:.52)));
    answerY=touchKeys?topY+192+round((H-480)*.13):Math.min(H-77,topY+195+round((H-270)*.18));
    overlaps.length=0;save=Progress.playtest();
    pages[name]();
    return overlaps.slice();
  }
  `,env);
}
for(const [name,title] of [
  ['lessons','The words of every lesson and the list of lessons'],
  ['paths','The page of a lesson with every mark'],
  ['tasks','The own tasks with their mistakes, hints and solutions'],
  ['repeats','A repetition from its first word to the summary'],
  ['course','The course and the case of every lesson'],
  ['career','The career card, the skills, the résumé and the plan'],
  ['exams','Three parts of all interviews with their endings'],
  ['desks','The desks of all companies'],
  ['work','Every letter of the work with its mistakes and decisions'],
  ['solo','Every task from an empty page'],
  ['cabinet','The advertising account with every client'],
  ['rooms','The practice rooms, the bureau and the ferry']
])test(title+' fit phone, square and landscape screens',()=>{
  const draw=screen();
  for(const [w,h] of [[310,336],[310,480],[310,671],[410,350],[480,300],[653,270]]){
    const errors=draw(name,w,h);
    assert.equal(errors.length,0,JSON.stringify(errors.slice(0,6)));
  }
});

test('Typing uses the original key, enter and loading fallback samples',()=>{
  const engine=vm.runInNewContext(js('sound')+'\nnew OfficeAudio()');
  const samples=[],tones=[];
  engine.clip=(...opts)=>{samples.push(opts);return true;};
  engine.tone=(...opts)=>tones.push(opts);
  engine.key();engine.key(true);
  assert.deepEqual(samples.map(([id,gain])=>[id,gain]),[['key',.64],['enter',.64]]);
  assert.ok(samples.every(([,,rate])=>rate>=.86&&rate<=1));
  assert.deepEqual(tones,[[330,132,.073,.155,0,'triangle'],[230,132,.073,.155,0,'triangle']]);
  engine.clip=(...opts)=>{samples.push(opts);return false;};
  engine.key();
  assert.deepEqual(samples.at(-1),['tick',.38]);
});
