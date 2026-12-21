'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const js=name=>fs.readFileSync(require.resolve('./'+name+'.js'),'utf8');
const companies=require('./content.js').companies;
const {Lesson}=require('./lesson.js');
const DayStory=require('./first-day.js'),Progress=require('./progress.js'),Practice=require('./practice.js');
const TeaCases=require('./tea-cases.js'),Career=require('./career.js');
const sound=new Proxy({},{get:()=>()=>{}});
function screen(){
  let seed=548;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const env=vm.createContext({companies,DayStory,Progress,TeaCases,Career,
    Lesson:class extends Lesson{constructor(job,n){super(job,n,random);}},
    Practice:{...Practice,Session:class extends Practice.Session{constructor(k,n){super(k,n,random);}}},
    keyboardRows:['qwertyuiop','asdfghjkl','zxcvbnm'],pressedKey:'',clock:9999,keyUntil:0,mode:'school',hover:'',reduced:{matches:true},audio:sound,save:Progress.playtest(),
    CityPaint:{},announce(){},live:{},WorkshopArt:{emblem(){}},changeMode(mode){env.mode=mode;},
    keys:{blur(){}},makeRoom(){},dirty:true});
  vm.runInContext('Math.random=(()=>{let a=548;return ()=>((a=a*16807%2147483647)/2147483647)})()',env);
  const kit=['pixels','hands','study-kit','interface','mentor','course','workshop','harbour'].map(js).join('\n');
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
    for(let k=0;k<3;k++)for(let n=0;n<3;n++){
      save.practice[k].runs=n;Workshop.enter(k);
      for(let q=0;q<5;q++){
        run(Workshop.draw);
        Workshop.chooseItem('lab-help');run(Workshop.draw);Workshop.chooseItem('lab-close');
        if(k===1){Workshop.chooseItem('lab-key-1');Workshop.chooseItem('lab-check');}
        else Workshop.chooseItem('lab-pick-0');
        run(Workshop.draw);Workshop.chooseItem('lab-next');
      }
      run(Workshop.draw);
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

test('Keystrokes have six distinct damped timbres and a quieter return',()=>{
  const OfficeAudio=vm.runInNewContext(js('pixels')+'\n'+js('sound')+'\nOfficeAudio');
  const engine=new OfficeAudio();
  for(const sampleRate of [24000,44100,48000]){
    engine.ctx={sampleRate,createBuffer(channels,n){
      const data=new Float32Array(n);
      return {getChannelData:()=>data};
    }};
    const variants=new Set();
    for(let k=0;k<6;k++){
      const values=engine.keystroke(k).getChannelData(0);
      const peak=(from,to)=>values.slice(sampleRate*from,sampleRate*to).reduce((m,v)=>Math.max(m,Math.abs(v)),0);
      const click=peak(0,.035),release=peak(.035,.08);
      assert.ok(values.every(Number.isFinite));
      assert.ok(click<1&&click>release&&release>.005);
      assert.ok(peak(.09,.116)<.001);
      variants.add(click);
    }
    assert.equal(variants.size,6);
  }
});
