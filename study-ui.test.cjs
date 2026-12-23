'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const js=name=>fs.readFileSync(require.resolve('./'+name+'.js'),'utf8');
const companies=require('./content.js').companies;
const {Lesson}=require('./lesson.js');
const DayStory=require('./first-day.js'),Progress=require('./progress.js'),Practice=require('./practice.js');
const Inquiry=require('./inquiry.js'),TeaCases=require('./tea-cases.js'),Career=require('./career.js');
const Modes=require('./modes.js'),Formula=require('./formula.js'),Archive=require('./archive.js');
const sound=new Proxy({},{get:()=>()=>{}});
function screen(){
  let seed=548;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const env=vm.createContext({companies,DayStory,Progress,TeaCases,Career,
    Lesson:class extends Lesson{constructor(job,n){super(job,n,random);}},
    Inquiry,Archive,Modes,Formula,BureauArt:{folder(){},emblem(){}},Landmarks:{lock(){}},practiceShortcut:()=>({}),
    Practice:{...Practice,Session:class extends Practice.Session{constructor(k,n,_,step){super(k,n,random,step);}}},
    keyboardRows:['qwertyuiop','asdfghjkl','zxcvbnm'],pressedKey:'',clock:9999,keyUntil:0,mode:'school',selection:0,hover:'',reduced:{matches:true},audio:sound,save:Progress.playtest(),
    CityPaint:{},announce(){},live:{},WorkshopArt:{emblem(){}},changeMode(mode){env.mode=mode;},
    keys:{blur(){}},makeRoom(){},dirty:true});
  vm.runInContext('Math.random=(()=>{let a=548;return ()=>((a=a*16807%2147483647)/2147483647)})()',env);
  const kit=['pixels','hands','study-kit','interface','mentor','course','workshop','bureau','harbour'].map(js).join('\n');
  return vm.runInContext(kit+`
  // Only text and control geometry are relevant to these assertions.
  rect=line=poly=box=oval=path=()=>{};
  ctx={scale(){},save(){},restore(){},translate(){},clip(){},beginPath(){},rect(){}};
  const fields=[],overlaps=[],buttons=[];
  function target(id,str,x,y,w,h){buttons.push({id,x,y,w,h});}
  function run(draw){
    buttons.length=fields.length=0;draw();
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
    const w=measure(msg,size,weight),l=x-(align==='center'?w/2:align==='right'?w:0);
    if(!Number.isFinite(l+y)||l<-.6||l+w>W+1||y<0||y+7*size>H+1)
      throw Error('Offscreen '+msg+' '+l+' '+y+' '+w+' at '+W+'x'+H);
    const r=l+w,b=y+7*size;
    if(msg&&w>=1)for(const o of fields){
      if(Math.min(o.r,r)-Math.max(l,o.l)>.5&&Math.min(o.b,b)-Math.max(y,o.y)>.5){
        if(o.y===y&&(o.msg.includes(msg)||msg.includes(o.msg)))continue;
        overlaps.push([W,H,o.msg,msg]);
      }
    }
    fields.push({msg,l,y,r,b});
  };
  let W,H,touchKeys;
  (w,h)=>{
    W=w;H=h;touchKeys=h>=480;mode='school';overlaps.length=0;
    for(const job of companies){
      studyJob=job;mode='school';topicPicker=false;run(studyUI);
      topicPicker=true;run(studyUI);topicPicker=false;
      for(let n=0;n<3;n++){
        startLesson(n);
        while(lesson.step==='explain'){run(studyUI);lesson.advance();}
        run(studyUI);lesson.advance();
        while(lesson.step!=='done'){
          run(studyUI);
          for(const ch of lesson.question.letters)lesson.type(ch);
          run(studyUI);lesson.advance();
        }
        run(studyUI);
      }
    }
    LiCourse.open(false);run(LiCourse.draw);
    const action=id=>{LiCourse.chooseItem(id);run(LiCourse.draw)};
    for(let i=0;i<21;i++){
      action('chapter-'+Math.floor(i/3));action('case-'+i);
      for(let k=0;k<5;k++){
        action('word-'+k);action('teaBack');action('teaNext');
      }
      for(let a=0;a<3;a++){action('answer-'+a);action('teaBack');}
    }
    // Every step of the practice rooms: open, closed and finished, with a right and a wrong answer.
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
    return overlaps.slice();
  }
  `,env);
}
test('Lesson, glossary, quiz, classroom and ferry controls fit phone, square and landscape screens',()=>{
  const draw=screen();
  for(const [w,h] of [[310,336],[310,480],[310,671],[410,350],[480,300],[653,270]]){
    const errors=draw(w,h);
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
