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
