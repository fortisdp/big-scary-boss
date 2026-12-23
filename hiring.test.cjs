'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {companies}=require('./content.js');
const Progress=require('./progress.js'),Story=require('./hiring-story.js');
const text=file=>fs.readFileSync(require.resolve('./'+file+'.js'),'utf8');
const pixels=vm.createContext({});vm.runInContext(text('pixels')+'\n'+text('interface'),pixels);
const run=(code,args={})=>{Object.assign(pixels,args);return JSON.parse(vm.runInContext('JSON.stringify('+code+')',pixels));};
const after=n=>Progress.playtest(n);

test('Each of the seven companies has a handshake, a desk, a house, a first task and an evening some time later',()=>{
  const seen=new Set();
  for(const job of companies){
    const shots=Story.shots(job,companies[job.index+1]);
    assert.deepEqual(shots.map(s=>s.kind),['hands','desk','house','work','later']);
    assert.match(shots[0].text,/принят/);
    assert.ok(shots[1].title.startsWith(job.role));assert.equal(shots[2].title,job.company);
    assert.match(shots[3].title,/^Первая задача · /);
    assert.equal(shots[4].text.includes(Story.ready),job.index<6);
    for(const s of shots){
      assert.ok(!seen.has(s.text));seen.add(s.text);
      // The words fade in, then there is time to read them at the pace of film subtitles.
      assert.ok(s.duration-760>=s.text.length/15*1000&&s.duration<=9000,s.text);
    }
    assert.ok(shots.reduce((sum,s)=>sum+s.duration,0)<=28000);
  }
});
test('The sums under the first tasks are right by the formulas of the course',()=>{
  const numbers=id=>{
    const job=companies.find(c=>c.id===id);
    return Story.shots(job,companies[job.index+1])[3].text.match(/\d+/g).map(Number);
  };
  const [reach,reactions,er]=numbers('social');assert.equal(reactions/reach*100,er);
  const [cac,ltv]=numbers('analytics');assert.equal(ltv/cac,3);
  const [margin,cost,romi]=numbers('finance');assert.equal((margin-cost)/cost*100,romi);
});
test('Every company has its own scene for the first task, and the scene fills the page',()=>{
  const env=vm.createContext({CityPaint:{halo(){}}});
  vm.runInContext(text('hiring-work'),env);
  for(const job of companies){
    env.job=job;
    const top=vm.runInContext('HiringWork.top(job)',env);
    assert.ok(top>=0&&top+196<=270,job.id);
  }
});
test('The captions fit the page, use the letters of the game font and praise only learned terms',()=>{
  const font=run('Object.keys(font)');
  for(const job of companies)for(const {title,text} of Story.shots(job,companies[job.index+1])){
    for(const ch of title+text)assert.ok(font.includes(ch),ch);
    for(const [width,rows] of [[272,4],[382,3]])
      assert.ok(run('balanced(text,width,1.5)',{text,width}).length<=rows,text);
    for(const code of run('markText(text).filter(m=>m.kind==="term").map(m=>text.slice(m.start,m.end))',{text}))
      assert.ok(job.lessons.flat().includes(code),job.id+' '+code);
  }
});
test('After every interview the goal is the next company, and the last one leaves nothing to reach',()=>{
  assert.equal(Story.goal(Progress.migrate(),companies).id,'ads');
  for(let n=1;n<7;n++){
    const save=after(n),goal=Story.goal(save,companies);
    assert.equal(goal.index,n);assert.equal(Progress.status(save,goal.id),'lessons');
  }
  assert.equal(Story.goal(after(7),companies),undefined);
  // An old save with a gap in the middle still gets a road.
  const old=Progress.migrate([15,14,15,15]);
  assert.equal(Progress.status(old,Story.goal(old,companies).id),'lessons');
});
test('The note counts the lessons left and leads to the mentor, a closed company leads to the goal',()=>{
  const save=after(1),job=companies[1],note=c=>Story.advice(save,companies,c,Progress.status(save,c.id));
  assert.match(note(job).text,/пройди у Мастера Ли три урока темы «Аудитория»/);
  assert.equal(note(job).action,'К наставнику');assert.equal(note(job).target,0);
  Progress.recordLesson(save,job.id,0);assert.match(note(job).text,/осталось пройти у Мастера Ли два урока/);
  Progress.recordLesson(save,job.id,2);assert.match(note(job).text,/осталось пройти у Мастера Ли один урок темы/);
  const closed=note(companies[4]);
  assert.match(closed.text,/после уровня 4\. Сейчас твоя цель — Мурлык Соцсети/);assert.equal(closed.target,2);
  const font=run('Object.keys(font)');
  for(const c of companies.slice(1))for(const status of ['lessons','locked']){
    const {level,text,action}=Story.advice(after(1),companies,c,status);
    for(const ch of level+text+action)assert.ok(font.includes(ch),ch);
  }
});
test('A preview after N interviews opens the next company with no lessons done',()=>{
  for(let n=1;n<=7;n++){
    const save=after(n);
    assert.ok(save.playtest);
    assert.equal(companies.filter(c=>Progress.status(save,c.id)==='passed').length,n);
    if(n<7)assert.deepEqual(save.lessons[companies[n].id],[false,false,false]);
  }
});

// The sketchbook itself, without a canvas.
function album(save,storage={}){
  const env=vm.createContext({console,save,companies,clock:0,hover:'',HiringStory:Story,trips:[],
    document:{createElement:()=>({getContext:()=>({drawImage(){}})}),querySelector:()=>({})},
    localStorage:{getItem:k=>storage[k]??null,setItem:(k,v)=>{storage[k]=v;}},
    audio:{reward(){},mumble(){},stopVoice(){}},changeMode(mode){env.mode=mode;},
    Guide:{tour:(...a)=>env.trips.push(a)}});
  vm.runInContext(text('hiring'),env);
  const ev=code=>vm.runInContext(code,env);
  const win=(n,promoted)=>{env.game={promoted,job:companies[n-1]};return ev('Hiring.due(game)');};
  const show=(n,old)=>{env.job=companies[n-1];env.old=old;ev("Hiring.start(job,{old})");ev("Hiring.chooseItem('hired-skip')");};
  return {env,win,show,storage};
}
test('The sketches follow every promotion, and once a win in a company passed before they existed',()=>{
  const {win,show,storage,env}=album({...after(3),playtest:false});
  assert.ok(win(4,true));show(4,false);
  assert.ok(!win(4,false));
  // Hired there long ago: the next good interview shows the pages, the one after it does not.
  assert.ok(win(2,false));show(2,true);assert.ok(!win(2,false));assert.ok(win(3,false));
  assert.deepEqual(env.trips.map(([from,,,{late}])=>[from,late]),[[4,false],[2,true]]);
  // The mark survives a reload. Broken data only shows the pages once more.
  assert.ok(!album({...after(3),playtest:false},storage).win(2,false));
  assert.ok(album({...after(3),playtest:false},{'boss-album-v1':'{oops'}).win(2,false));
});
test('A trial save shows the sketches too, but leaves no mark in the browser',()=>{
  const {win,show,storage}=album(after(7),{'boss-album-v1':'["ads"]'});
  assert.ok(win(1,false));show(1,true);assert.ok(!win(1,false));
  assert.deepEqual(storage,{'boss-album-v1':'["ads"]'});
});

// The guide with the real map and camera, without a page.
function town(w,h,passed,{calm=false}={}){
  const env=vm.createContext({console});
  Object.assign(env,{W:w,H:h,clock:0,dirty:false,hover:'',tapped:-1,selection:1,mode:'lobby',portraitTime:0,opened:null,
    reduced:{matches:calm},save:after(passed),companies,Progress,Modes:require('./modes.js'),Skills:require('./skills.js'),HiringStory:Story,live:{},
    audio:{tone(){},reward(){}},announce(){},document:{createElement:()=>({getContext:()=>({drawImage(){}})})},
    Work:{waiting:level=>env.save.work[level].filter(mark=>!mark).length,open(job){env.mode='work';env.opened=job;}},
    openSchool(job){env.mode='school';env.opened=job;},changeMode(mode){env.mode=mode;env.dirty=true;}});
  const curves=text('hands').match(/^function (ease|between)[\s\S]*?\}\n(?=function|const|\/\/)/gm).join('\n');
  vm.runInContext('const {round}=Math;\n'+curves+['camera','city','guide'].map(f=>text(f).replace(/^'use strict';/,'')
    .replace(/if\(typeof module[^\n]+/g,'')).join('\n').replace(/const PracticeRules=[^\n]+/,'const PracticeRules={};'),env);
  const ev=code=>vm.runInContext(code,env);
  ev('CityCamera.prepare(cityLayout(W,H))');
  const tick=ms=>{env.clock+=ms;ev('Guide.update()');};
  const place=n=>ev('blocks(W,H,CityCamera.world,CityCamera.view)['+n+']');
  return {env,ev,tick,place,world:()=>ev('CityCamera.world'),view:()=>ev('CityCamera.view')};
}
const page={width:8,height:8};
const windows=[];
for(let i=440;i<=2420;i+=60){
  const a=i/1000,w=a<1.17?Math.max(310,Math.round(336*a)):Math.max(410,Math.round(Math.min(480,315*a)),Math.round(270*a));
  windows.push([w,Math.round(w/a)]);
}

test('The camera leaves the office, visits the next company and gives back a map that shows it',()=>{
  for(const [w,h] of windows)for(let level=1;level<7;level++){
    const {env,ev,tick,place,world,view}=town(w,h,level),next=level+1;
    env.page=page;ev('Guide.tour('+level+','+next+',page)');
    assert.ok(ev('Guide.touring')&&ev('Guide.busy'));
    let time=0,near=0,seen=false;
    while(ev('Guide.touring')){
      const {zoom,left,top}=view(),l=world();
      assert.ok(zoom>=.75&&zoom<=2.5&&left>=0&&top>=0&&left<=l.width-l.viewWidth/zoom+1e-6&&top<=l.bottom-l.viewBottom/zoom+1e-6);
      const b=place(next);
      if(env.selection===next&&b.x>0&&b.x<w&&b.y<l.dock){seen=true;near=Math.max(near,zoom);}
      tick(50);time+=50;assert.ok(time<16000);
    }
    assert.ok(seen&&time>5000,[w,h,level,time].join());
    const b=place(next),roof=b.y-ev('towerHeights['+next+']')/view().scale,l=world();
    // The general plan: wide enough to choose from, with the goal clear of the header and the card.
    assert.ok(view().zoom<=1.1&&near>=view().zoom,[w,h,level].join());
    assert.ok(b.x>20&&b.x<w-20&&b.y<l.dock-30,[w,h,level,b.x,b.y,l.dock].join());
    // The sign with its tip takes 30 pixels between the buttons and the roof.
    assert.ok(roof>=(l.tall?63:36)+30,[w,h,level,roof].join());
    assert.equal(env.selection,next);assert.equal(ev('Guide.lit'),next);assert.equal(ev('Guide.busy'),false);
  }
});
test('After a repeated win the tour does not announce a place that opened long ago',()=>{
  const titles=late=>{
    const {env,ev,tick}=town(480,270,4);env.page=page;env.late=late;
    ev('Guide.tour(2,5,page,{late})');
    const seen=new Set();
    while(ev('Guide.touring')){tick(50);seen.add(env.live.textContent);}
    return [...seen].join('|');
  };
  assert.match(titles(false),/Бюро графиков/);assert.doesNotMatch(titles(true),/Бюро графиков/);
  assert.match(titles(true),/рабочее место[^|]*\|Следующая цель/);
});
test('The tour mentions the letters that wait on the new desk, and the note of the goal leads to them',()=>{
  const first=(passed,from,to)=>{
    const {env,ev,tick}=town(480,270,passed);env.page=page;
    ev('Guide.tour('+from+','+to+',page)');tick(50);
    return env.live.textContent;
  };
  assert.match(first(4,4,5),/На компьютере ждут первые письма/);
  // The letters of the earlier companies are answered already.
  assert.match(first(4,2,5),/Заходи, когда захочешь/);
  const {env,ev,tick}=town(480,270,4);tick(16);
  ev('visit(5)');assert.equal(ev('Guide.note'),5);
  assert.ok(ev("Guide.chooseItem('note-work')"));
  assert.equal(env.mode,'work');assert.equal(env.opened.index,3);assert.equal(ev('Guide.note'),0);
});
test('The goal breathes softly, only on the map, and stands still for calm motion',()=>{
  const {env,ev,tick}=town(480,270,2);
  tick(16);assert.equal(ev('Guide.lit'),3);assert.equal(ev('Guide.beacon(3)'),0);
  const glow=[];
  for(let i=0;i<120;i++){tick(33);glow.push(ev('Guide.beacon(3)'));}
  assert.ok(Math.min(...glow.slice(60))<.05&&Math.max(...glow)>.95);
  assert.ok(glow.every((v,i)=>!i||Math.abs(v-glow[i-1])<.12));
  assert.equal(ev('Guide.beacon(4)'),0);env.mode='desk';assert.equal(ev('Guide.beacon(3)'),0);
  const still=town(480,270,2,{calm:true});still.tick(16);
  assert.equal(still.ev('Guide.beacon(3)'),still.ev('Guide.beacon(3)'));assert.ok(still.ev('Guide.beacon(3)')>0);
});
test('Clicking the goal opens the note, its button flies to the tea house and opens the right lessons',()=>{
  const {env,ev,tick}=town(480,270,1);tick(16);
  ev('visit(2)');assert.equal(ev('Guide.note'),2);
  assert.ok(ev("Guide.chooseItem('note-go')")&&ev('Guide.leaving'));
  for(let i=0;i<200&&!env.opened;i++)tick(33);
  assert.equal(env.opened.id,'social');assert.equal(env.mode,'school');
  tick(16);assert.equal(ev('Guide.busy'),false);
  // A company further down the road shows the way instead.
  env.mode='lobby';ev('visit(5)');assert.equal(ev('Guide.note'),5);
  ev("Guide.chooseItem('note-go')");for(let i=0;i<200;i++)tick(33);
  assert.equal(env.selection,2);assert.equal(ev('Guide.note'),0);assert.equal(env.mode,'lobby');
});
test('The tour can be skipped, and a new window size ends it at the goal',()=>{
  const {env,ev,tick,place}=town(480,270,3);env.page=page;
  ev('Guide.tour(3,4,page)');tick(200);ev("Guide.chooseItem('tour-skip')");assert.ok(ev('Guide.touring'));
  ev("Guide.chooseItem('tour-end')");assert.equal(ev('Guide.touring'),false);assert.equal(env.selection,4);
  ev('Guide.tour(3,4,page)');tick(3000);
  env.W=310;env.H=671;ev('CityCamera.prepare(cityLayout(W,H))');tick(16);
  assert.equal(ev('Guide.touring'),false);
  const b=place(4);assert.ok(b.x>20&&b.x<290);
  const calm=town(480,270,3,{calm:true});calm.env.page=page;calm.ev('Guide.tour(3,4,page)');
  assert.equal(calm.ev('Guide.touring'),false);assert.equal(calm.env.selection,4);
});
