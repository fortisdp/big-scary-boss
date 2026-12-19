const test=require('node:test'),assert=require('node:assert/strict');
global.Progress=require('./progress.js');
global.companies=require('./content.js').companies;
global.round=Math.round;
test('Map has eight distinct locations and shows the prerequisite for each district',()=>{
  const {blocks,mapInfo}=require('./city.js');
  for(const [w,h] of [[480,300],[310,671],[310,336],[650,270]]){
    const points=blocks(w,h);
    assert.equal(new Set(points.map(p=>[p.x,p.y].join())).size,8);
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
