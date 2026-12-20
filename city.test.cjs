const test=require('node:test'),assert=require('node:assert/strict');
global.Progress=require('./progress.js');
global.companies=require('./content.js').companies;
global.round=Math.round;
test('The practice shortcut and zoom buttons leave the eleven map targets and ten secrets clear',()=>{
  const {cityLayout,blocks,practiceShortcut}=require('./city.js');
  const Camera=require('./camera.js'),Secrets=require('./city-secrets.js');
  for(let i=440;i<=2420;i+=5){
    const a=i/1000,w=a<1.17?Math.max(310,round(336*a)):Math.max(410,round(Math.min(480,315*a)),round(270*a)),h=round(w/a);
    const l=Camera.expand(cityLayout(w,h)),view=Camera.project(l);
    const zoom={x:l.plan==='wide'?w-93:6,y:l.dock-30,w:87};
    const hits=blocks(w,h,l,view);
    for(const p of Secrets.places(l)){
      const [x,y,width,height]=Secrets.bounds(p,l,view);
      if(width>0&&height>0)hits.push({left:x,top:y,right:x+width,bottom:y+height});
    }
    for(const control of [zoom,practiceShortcut(w)]){
      const {x,y,w:width}=control;
      for(const p of hits)assert.ok(x>=p.right||x+width<=p.left||y>=p.bottom||y+25<=p.top,w+'x'+h);
    }
  }
});
test('Map has eleven distinct locations and shows the prerequisite for each district',()=>{
  const {blocks,mapInfo}=require('./city.js');
  for(const [w,h] of [[480,300],[310,671],[310,336],[650,270]]){
    const points=blocks(w,h);
    assert.equal(new Set(points.map(p=>[p.x,p.y].join())).size,11);
    assert.ok(points.every(p=>p.x>0&&p.x<w&&p.y>0&&p.y<h-61));
  }
  const s=Progress.migrate();
  assert.equal(mapInfo(s,1).state,'lessons');
  for(let i=2;i<8;i++)assert.ok(mapInfo(s,i).description.includes(companies[i-2].company));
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
