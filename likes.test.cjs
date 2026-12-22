'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {Round,reach,edge,wave,lives,fall,gap,factor,record}=require('./likes.js');
const seeded=seed=>()=>((seed=seed*16807%2147483647)/2147483647);
const planned=(width,seed,until)=>{
  const round=new Round(width,seeded(seed)),all=[];
  while(round.at<until)round.plan();
  all.push(...round.items);
  return {round,all};
};

// A player who sees the whole round. The search runs backwards on a grid of places,
// with a little less than the real speed, and does not use the checks of the generator.
function route(all,width,speed,start){
  const cell=2,n=Math.floor((width-2*edge)/cell)+1,x=i=>edge+i*cell;
  const moments=[...new Set(all.map(i=>i.at))].sort((a,b)=>a-b);
  const safe=moments.map(at=>{
    const batch=all.filter(i=>i.at===at);
    return Array.from({length:n},(_,i)=>batch.every(q=>q.kind==='dislike'?Math.abs(q.x-x(i))>reach.dislike+2:Math.abs(q.x-x(i))<=reach[q.kind]-2));
  });
  for(let k=moments.length-2;k>=0;k--){
    const span=Math.floor(speed*(moments[k+1]-moments[k])/cell);
    safe[k]=safe[k].map((ok,i)=>ok&&safe[k+1].slice(Math.max(0,i-span),i+span+1).some(Boolean));
  }
  let place=start;
  return moments.map((at,k)=>{
    const span=speed*(at-(k?moments[k-1]:0));
    let best=null;
    safe[k].forEach((ok,i)=>{if(ok&&Math.abs(x(i)-place)<=span+cell&&(best===null||Math.abs(x(i)-place)<Math.abs(best-place)))best=x(i);});
    assert.notEqual(best,null,'no way at '+at);
    place=best;
    return {at,x:best};
  });
}

test('Every round can be played without a missed like or a caught dislike',()=>{
  for(const width of [300,370,440])for(let seed=1;seed<=25;seed++){
    const {all}=planned(width,seed*7919,150);
    const round=new Round(width,seeded(seed*7919));
    const way=route(all,width,round.speed*.86,width/2);
    let step=0;
    while(round.time<140){
      while(way[step].at<=round.time)step++;
      round.target=way[step].x;
      round.tick(1/60);
    }
    assert.equal(round.lives,lives);
    assert.equal(round.missed,0,[width,seed].join());
    assert.ok(round.caught>150);
    assert.equal(round.share,100);
  }
});

test('Posts speed up, bring more dislikes and always stay on the stage',()=>{
  for(let k=1;k<12;k++){assert.ok(fall(k)<=fall(k-1));assert.ok(gap(k)<=gap(k-1));}
  const share=[0,0],count=[0,0];
  for(let seed=1;seed<=20;seed++){
    const {all}=planned(310,seed*131,150);
    assert.ok(all.slice(0,5).every(i=>i.kind==='like'));
    assert.ok(all.some(i=>i.kind==='heart'));
    // Tea is only for those who have lost a heart.
    assert.ok(!all.some(i=>i.kind==='tea'));
    for(const {x,at,kind} of all){
      assert.ok(x>=16&&x<=294);
      const late=at>5*wave?1:at<wave?0:-1;
      if(late>=0){count[late]++;if(kind==='dislike')share[late]++;}
    }
  }
  assert.ok(share[1]/count[1]>share[0]/count[0]+.08);
});

test('A dislike takes a heart, a missed like only ends the combo, tea gives a heart back',()=>{
  const round=new Round(310,seeded(5));
  const drop=(kind,x=round.x)=>{round.items=[{kind,x,at:round.time,fall:1}];round.at=round.time+9;round.tick(1/60);return round.drain().map(e=>e.type);};
  for(let i=0;i<10;i++)assert.deepEqual(drop('like'),['like']);
  assert.deepEqual([round.score,round.combo,round.factor],[100,10,2]);
  assert.deepEqual(drop('heart'),['heart']);assert.equal(round.score,200);
  assert.deepEqual(drop('like',round.x+60),['miss']);
  assert.deepEqual([round.combo,round.best,round.lives,round.share],[0,10,3,91]);
  assert.deepEqual(drop('dislike',round.x+reach.dislike+2),['dodge']);
  assert.deepEqual(drop('dislike'),['hurt']);assert.equal(round.lives,2);
  assert.deepEqual(drop('tea'),['tea']);assert.equal(round.lives,3);
  drop('tea');assert.equal(round.lives,3);
  drop('dislike');drop('dislike');
  assert.deepEqual(drop('dislike'),['hurt','over']);
  assert.ok(round.over);
  const {time,score}=round;round.tick(1);
  assert.deepEqual([round.time,round.score],[time,score]);
  assert.deepEqual([0,9,10,29,30,90].map(factor),[1,1,2,3,4,4]);
});

test('The basket reaches any place, stops at the edges and does not overshoot',()=>{
  const round=new Round(310,seeded(9));round.plan=function(){this.at+=1;};
  for(const goal of [40,270,155,-50,900,120]){
    round.target=goal;round.tick(1.2);
    assert.ok(Math.abs(round.x-Math.max(edge,Math.min(310-edge,goal)))<.01,goal+' '+round.x);
  }
  round.direction=-1;round.tick(1);assert.equal(round.x,edge);
  round.direction=0;round.target=null;round.tick(.1);assert.equal(round.x,edge);
});

test('A broken record in the storage is ignored',()=>{
  assert.deepEqual([120,0,-5,1.5,'90',null,undefined,NaN].map(record),[120,0,0,0,0,0,0,0]);
});

const js=name=>fs.readFileSync(require.resolve('./'+name+'.js'),'utf8');
test('The rules, the pause and the results fit phone, square and landscape screens',()=>{
  const sound=new Proxy({},{get:()=>()=>{}});
  const env=vm.createContext({LikeRules:require('./likes.js'),CityPaint:{},Pastimes:{thumb:[],list:[{kind:'arcade',name:''}]},companies:[],
    audio:sound,reduced:{matches:true},hover:'',mode:'lobby',paused:false,clock:9999,save:{playtest:true},live:{},dirty:true,
    matchMedia:()=>({matches:true}),announce(){},tuneHz:x=>x,changeMode(mode){env.mode=mode;env.paused=false;}});
  const check=vm.runInContext(['pixels','hands','study-kit','interface','likes-stage'].map(js).join('\n')+`
  rect=line=poly=box=oval=path=()=>{};
  ctx={scale(){},save(){},restore(){},translate(){}};
  let W,H;const texts=[],buttons=[],faults=[];
  const cross=(a,b)=>Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>.5&&Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)>.5;
  const inside=(q,name)=>{if(!(q.x>=-.6&&q.y>=0&&q.x+q.w<=W+.6&&q.y+q.h<=H+.6))faults.push([W,H,name,q]);};
  function target(id,str,x,y,w,h){const q={id,x,y,w,h};inside(q,id);if(buttons.some(o=>o.id===id||cross(o,q)))faults.push([W,H,'button',id]);buttons.push(q);}
  label=(msg,x,y,col,size=1,align='left',weight=0)=>{
    const w=measure(msg,size,weight),q={msg,x:x-(align==='center'?w/2:align==='right'?w:0),y,w,h:7*size};
    inside(q,msg);for(const o of texts)if(cross(o,q))faults.push([W,H,o.msg,msg]);texts.push(q);
  };
  const show=()=>{texts.length=buttons.length=0;LikeStage.panels();return buttons.map(b=>b.id).join();};
  (w,h)=>{
    W=w;H=h;faults.length=0;const seen=[];
    LikeStage.enter();seen.push(show());
    LikeStage.chooseItem('likes-go');Object.assign(LikeStage.match,{score:98760,combo:45,caught:1234,missed:56,best:321});seen.push(show());
    LikeStage.chooseItem('likes-pause');seen.push(show());LikeStage.chooseItem('likes-resume');
    LikeStage.match.lives=1;LikeStage.match.items=[{kind:'dislike',x:LikeStage.match.x,at:0,fall:1}];LikeStage.tick(20);
    clock+=2000;seen.push(show());
    LikeStage.chooseItem('likes-exit');
    return {seen,faults:faults.slice(),mode};
  }`,env);
  for(const [w,h] of [[310,336],[310,480],[310,671],[310,705],[410,350],[480,300],[480,270],[653,270]]){
    const {seen,faults,mode}=JSON.parse(JSON.stringify(check(w,h)));
    assert.deepEqual(faults,[]);
    assert.deepEqual(seen,['likes-exit,sound,likes-go','likes-pause,sound','sound,likes-resume,likes-exit','sound,likes-exit,likes-go']);
    assert.equal(mode,'lobby');
  }
});

test('The square on the map opens the game without covering a building, the header or the card',()=>{
  global.round=Math.round;global.Progress=require('./progress.js');global.companies=require('./content.js').companies;
  const {cityLayout,blocks,quayLot,practiceShortcut,mapTargetVisible}=require('./city.js'),Camera=require('./camera.js');
  const files=['pixels','city-paint','pastimes'];
  const Pastimes=vm.runInNewContext(files.map(js).join('\n')+'\nPastimes',{quayLot});
  const lot=Pastimes.list.find(p=>p.kind==='arcade');
  for(let i=440;i<=2420;i+=20){
    const a=i/1000,w=a<1.17?Math.max(310,Math.round(336*a)):Math.max(410,Math.round(Math.min(480,315*a)),Math.round(270*a)),h=Math.round(w/a);
    const l=cityLayout(w,h),{px,py}=Pastimes.spot(l,lot);
    // Visible from the very first view of the city, and at any zoom once it is in the middle.
    for(const zoom of [0,.75,1,2.5]){
      const v=zoom?Camera.project(l,zoom,px-l.viewWidth/(2*zoom),py-30-l.viewBottom/(2*zoom)):Camera.project(l);
      const q=Pastimes.entrance(l,v);
      assert.ok(q,[w,h,zoom].join());
      assert.ok(q.x>=0&&q.x+q.w<=w&&q.y>=46&&q.y+q.h<l.dock);
      const s=practiceShortcut(w);assert.ok(q.y>=s.y+25);
      const {sign}=q;
      for(const b of blocks(w,h,l,v))if(mapTargetVisible(b))
        assert.ok(sign.x>=b.right-12||sign.x+sign.w<=b.left+12||sign.y>=b.bottom||sign.y+sign.h<=b.top,[w,h,zoom,b.i,b.j].join());
    }
  }
});
