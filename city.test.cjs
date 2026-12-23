const test=require('node:test'),assert=require('node:assert/strict');
global.Progress=require('./progress.js');
global.companies=require('./content.js').companies;
global.round=Math.round;
// The button of the advertising account appears over the districts after the first interview.
global.Cabinet={open:false,unlocked:()=>Cabinet.open,shortcut:l=>({x:6,y:l.dock-59,w:76,h:25})};
test('The camera can show each of the thirteen destinations without covering it with the HUD',()=>{
  const {cityLayout,blocks,practiceShortcut,skillsShortcut}=require('./city.js');
  const Camera=require('./camera.js');
  for(let i=440;i<=2420;i+=5){
    const a=i/1000,w=a<1.17?Math.max(310,round(336*a)):Math.max(410,round(Math.min(480,315*a)),round(270*a)),h=round(w/a);
    const l=cityLayout(w,h),spots=blocks(w,h,l);
    const controls=[{x:6,y:6,w:174,h:40},{x:w-93,y:6,w:87},practiceShortcut(w),skillsShortcut(l),
      {x:6,y:l.dock-30,w:75},{x:w-93,y:l.dock-30,w:87}];
    function visible(p){
      assert.ok(p.top>=16&&p.bottom<l.dock&&p.left>0&&p.right<w);
      for(const {x,y,w:width,h:height=25} of controls){
        assert.ok(x>=p.right||x+width<=p.left||y>=p.bottom||y+height<=p.top,w+'x'+h);
      }
    }
    visible(spots[0]);visible(spots[1]);
    for(const [n,place] of spots.entries())for(const z of [.75,1,2.5]){
      const v=Camera.framed(l,Camera.project(l,z),n,place);
      visible(blocks(w,h,l,v)[n]);
    }
  }
});
test('Shared geography, separated employers, a central business tower and an active south bank',()=>{
  const {blocks,mapInfo,cityLayout,mapTargetVisible}=require('./city.js');
  const base=blocks(480,300);
  const coordinates=list=>list.map(p=>[p.px,p.py]);
  for(const [w,h] of [[480,300],[310,671],[310,336],[650,270]]){
    const points=blocks(w,h),l=cityLayout(w,h);
    assert.equal(new Set(coordinates(points).map(p=>p.join())).size,13);
    assert.deepEqual(coordinates(points),coordinates(base));
    const onscreen=points.filter(mapTargetVisible);
    assert.ok(onscreen.length>=3&&onscreen.length<=7);
    // A new player can start a lesson, an interview or a practice without panning.
    for(const n of [0,1,8])assert.ok(onscreen.includes(points[n]));
    for(const [n,b] of points.entries()){
      if(n>=4&&n<=7)assert.ok(b.px>l.ox&&b.py<l.oy);
      if(n>=1&&n<=7)for(const a of points.slice(1,n))
        assert.ok(Math.hypot(b.px-a.px,b.py-a.py)>245);
      const quayside=l.oy+(l.river*l.pitch+l.ox-b.px)/2;
      assert.ok(n<10||n===12?b.py<quayside:b.py>quayside+120);
    }
    assert.ok(points[5].px<points[7].px&&points[7].px<points[6].px);
    assert.ok(points[7].height>Math.max(...points.filter(p=>p!==points[7]).map(p=>p.height)));
    assert.ok(Math.hypot(points[0].px-points[1].px,points[0].py-points[1].py)<270);
  }
  const s=Progress.migrate();
  assert.equal(mapInfo(s,1).state,'lessons');
  for(let i=2;i<8;i++)assert.ok(mapInfo(s,i).description.includes(companies[i-2].company));
  assert.equal(mapInfo(s,11).state,'ferry');
});
test('Ferry assignments compare actual reservations, passengers and attendance, with both channel orders',()=>{
  const {contract}=require('./harbour.js');
  for(const swap of [0,.75])for(let k=0;k<3;k++){
    const {rows,winner}=contract(k,()=>swap);
    const value=r=>[r.budget/r.reserved,r.budget/r.aboard,r.aboard/r.reserved][k];
    assert.notEqual(value(rows[0]),value(rows[1]));
    assert.equal(value(rows[winner]),(k===2?Math.max:Math.min)(...rows.map(value)));
  }
});
test('A selected vacancy names its boss, career grade and the exact skill gate',()=>{
  const {mapInfo}=require('./city.js');
  const s=Progress.migrate();
  for(const job of companies){
    const n=job.index+1;
    for(let i=0;i<=3;i++){
      const info=mapInfo(s,n);
      assert.ok(info.boss);
      assert.equal(info.grade,job.role);
      assert.equal(info.skill.name,job.topic);
      assert.equal(info.skill.level,i);
      assert.equal(info.skill.required,3);
      assert.equal(info.state,i===3?'interview':'lessons');
      if(i<3)Progress.recordLesson(s,job.id,i);
    }
    Progress.recordWin(s,job.id,97);
    const won=mapInfo(s,n);
    assert.equal(won.state,'passed');
    assert.equal(won.best,97);
  }
});
test('Map targets fit above the job card, including phone and landscape sizes',()=>{
  const {blocks,cityLayout}=require('./city.js');
  for(const [w,h] of [[480,300],[480,270],[310,671],[310,480],[310,336],[410,350],[653,270],[310,705],[310,405],[370,336]]){
    const spots=blocks(w,h),bottom=cityLayout(w,h).dock;
    for(const a of spots){
      assert.ok(a.left>=0&&a.right<=w&&a.top>=0&&a.bottom<=bottom,JSON.stringify({w,h,a,bottom}));
      for(const b of spots)if(a!==b)assert.ok(a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom,JSON.stringify({w,h,a,b}));
    }
  }
});

test('Slivers at the phone edge do not catch clicks or move the career selection',()=>{
  const {blocks,mapTargetVisible}=require('./city.js');
  const spots=blocks(310,671);
  assert.equal(mapTargetVisible(spots[9]),false);
  assert.ok(!spots.some(b=>mapTargetVisible(b)&&b.left===0&&b.top===0));
  for(const n of [0,1,8])assert.ok(mapTargetVisible(spots[n]));
});

test('The starting view and camera presets keep the classroom signs legible at every aspect ratio',()=>{
  const {cityLayout,blocks,practiceBadge}=require('./city.js'),Camera=require('./camera.js');
  for(let i=440;i<=2420;i+=5){
    const a=i/1000,w=a<1.17?Math.max(310,round(336*a)):Math.max(410,round(Math.min(480,315*a)),round(270*a)),h=round(w/a);
    const l=cityLayout(w,h),spots=blocks(w,h,l);
    const check=(n,b,s)=>{
      const p=practiceBadge(n,b,s,w,l.dock);
      assert.ok(p,[n,w,h,s].join(' '));
      assert.ok(p.x>=0&&p.x+p.w<=w&&p.y>46&&p.y+p.h<=b.top);
      assert.equal(p.text,{8:'Метрики',9:'Расчёт',10:'Графики',12:'Улики'}[n]);
    };
    check(8,spots[8],l.scale);
    for(const n of [8,9,10,12])for(const zoom of [.75,1,2.5]){
      const v=Camera.framed(l,Camera.project(l,zoom),n,spots[n]);
      check(n,blocks(w,h,l,v)[n],v.scale);
    }
  }
});

test('The sign of the bureau leaves the doorstep of the exchange in view at every zoom',()=>{
  const {cityLayout,blocks,practiceBadge}=require('./city.js'),Camera=require('./camera.js');
  for(const [w,h] of [[480,270],[584,270],[480,300],[420,315],[310,410],[310,671]]){
    const l=cityLayout(w,h),spots=blocks(w,h,l);
    for(let zoom=.75;zoom<=2.5;zoom+=.05){
      const v=Camera.framed(l,Camera.project(l,zoom),12,spots[12]),now=blocks(w,h,l,v),s=v.scale;
      const p=practiceBadge(12,now[12],s,w,l.dock),{x,y}=now[5];
      // The «new» tag sticks out by three pixels to the right and six pixels up.
      const clear=p.x+p.w+3<=x-20/s||p.y-6>=y+18/s;
      assert.ok(clear,[w,h,zoom.toFixed(2)].join(' '));
      assert.ok(p.x+p.w-10>=now[12].x&&p.x+10<=now[12].x,'the tip stays over the roof');
    }
  }
});

test('A pan across the city at normal zoom always has a nearby destination or attraction',()=>{
  const {blocks,cityLayout}=require('./city.js'),Secrets=require('./city-secrets.js');
  for(const [w,h] of [[310,336],[310,410],[310,671],[410,315],[480,300],[653,270]]){
    const l=cityLayout(w,h);
    const centres=blocks(w,h,l).map(b=>[b.px,b.py-b.height/2]);
    // Sample the full pan range including its four edges and the waterfront.
    for(const p of Secrets.places(l))
      centres.push(p.left==null?[p.x,p.y]:[p.left+p.w/2,p.top+p.h/2]);
    for(let i=0;i<=32;i++)for(let j=0;j<=32;j++){
      const x0=(l.width-l.viewWidth)*i/32,y0=(l.bottom-l.viewBottom)*j/32;
      assert.ok(centres.some(([x,y])=>x>x0&&y>y0&&x<x0+l.viewWidth&&y<y0+l.viewBottom),
        [w,h,i,j].join(' '));
    }
  }
});
