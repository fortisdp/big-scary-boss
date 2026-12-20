'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const cases=require('./tea-cases.js'),Journal=require('./course.js');
const {companies}=require('./content.js');

test('All 105 terms are used in context in the matching case and every choice has feedback',()=>{
  assert.equal(cases.length,companies.length);
  const units=cases.flatMap(c=>c.units);
  assert.equal(new Set(units.map(u=>u.title)).size,21);
  for(const [i,c] of cases.entries()){
    assert.equal(c.units.length,3);
    c.units.forEach((u,k)=>{
      assert.equal(u.pages.length,5);assert.equal(u.flow.length,3);
      for(const code of companies[i].lessons[k])
        assert.ok(u.pages.some(p=>p.split(/[^A-Za-z0-9]/).includes(code)),u.title+' '+code);
      assert.equal(u.answers.length,3);
      assert.ok(u.answers[u.correct]);
      assert.equal(new Set(u.answers.map(a=>a[0])).size,3);
      assert.equal(new Set(u.answers.map(a=>a[1])).size,3);
      for(const [,reason] of u.answers)assert.ok(reason.length>=40);
    });
  }
});

test('Bookmark, glossary, corrections and out-of-order completion leave the career alone',()=>{
  const db=new Map(),storage={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)};
  let j=new Journal(false,storage);
  j.read(5);j.forward();j.forward();j.word=3;j.back();
  assert.equal(j.word,-1);assert.equal(j.step,2);
  j=new Journal(false,storage);j.forward();
  assert.equal(j.step,2);assert.equal(j.unit,5);
  j.back();assert.equal(j.step,1);
  for(let n=0;n<21;n++){
    j.read((n+5)%21);
    while(!j.quiz)j.forward();
    j.pick((j.current.correct+1)%3);assert.equal(j.done.size,n);
    j.forward();assert.equal(j.answer,-1);
    j.pick(j.current.correct);assert.equal(j.done.size,n+1);
    assert.equal(new Journal(false,storage).done.size,n+1);
    j.forward();
    if(n<20)assert.equal(j.done.has(j.unit),false);
  }
  assert.equal(j.screen,'finish');assert.equal(db.size,1);
  assert.equal(db.has('big-scary-boss-v2'),false);
  const before=[...db.entries()];
  j=new Journal(true,storage);assert.ok(j.complete);
  j.read(0,5);j.pick(j.current.correct);j.forward();
  assert.equal(j.unit,1);assert.deepEqual([...db.entries()],before);
});

test('Malformed and unavailable storage do not prevent studying',()=>{
  for(const storage of [{getItem(){throw Error();},setItem(){throw Error();}},
    {getItem:()=>'{bad'},{getItem:()=>'{"done":[30,"3",-2],"unit":null,"page":900}'}]){
    const j=new Journal(false,storage);assert.equal(j.done.size,0);
    j.forward();assert.equal(j.unit,0);assert.equal(j.step,0);
    j.read(0,5);j.pick(j.current.correct);assert.equal(j.done.size,1);
  }
});

test('The pixel font covers course copy and abbreviations',()=>{
  const font=vm.runInNewContext(fs.readFileSync(require.resolve('./pixels.js'),'utf8')+'\nfont');
  const check=s=>{
    if(typeof s==='string')for(const c of s)assert.ok(font[c],'Missing glyph '+c);
    else if(typeof s==='object')Object.values(s).forEach(check);
  };
  check(cases);
});
