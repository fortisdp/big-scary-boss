const test=require('node:test');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
test('Original four banks retain all 60 prompts, spellings and their order',()=>{
  const {legacyInterviews}=require('./content.js');
  assert.equal(createHash('sha256').update(JSON.stringify(legacyInterviews)).digest('hex'),'085ec7dcb72c655642c83be86dbac6f11eb7530551a46b89e055cc6b85862ba6');
});
const {companies}=require('./content.js');
test('Existing courses retain their clues and all teaching cards are filled',()=>{
  for(const n of [0,1,3,6]){
    const c=companies[n];
    assert.equal(c.lessons.length,3);
    for(const row of c.lessons){
      assert.equal(row.length,5);
      for(const code of row){
        const t=c.terms[code];
        for(const k of ['full','what','example','tracks','ask','name'])assert.ok(t[k],code+' '+k);
        if(n!==6)assert.equal(t.ask,require('./content.js').legacyInterviews[c.art].questions.find(q=>q.code===code).clue);
      }
    }
  }
});
const {Interview,makeQuestion,companyInterview}=require('./round.js');
test('Seven companies, 105 unique terms and all accepted expansions',()=>{
  assert.deepEqual(companies.map(c=>c.id),require('./progress.js').ids);
  const codes=new Set();
  for(const c of companies){
    assert.deepEqual(c.lessons.map(l=>l.length),[5,5,5]);
    const interview=companyInterview(c);
    for(const code of c.lessons.flat()){
      const t=c.terms[code];codes.add(code);
      for(const key of ['what','tracks','example','name','ask','full'])assert.ok(t[key],code+' '+key);
      for(const spelling of [t.full,...t.alt]){
        const g=new Interview(0,0,false,{questions:[makeQuestion(code,t)]});
        for(const ch of spelling)g.type(ch);
        assert.equal(g.phase,'hired',code+' '+spelling);
        assert.equal(g.errors,0);
      }
    }
    for(let n=0;n<15;n++){
      for(const ch of interview.question.letters)interview.type(ch);
      interview.advance();
    }
    assert.equal(interview.phase,'hired');
  }
  assert.equal(codes.size,105);
});
test('All required calculation answers match the examples and are integers',()=>{
  const bank=Object.assign({},...companies.map(c=>c.terms));
  const solutions={CPC:600/30,CPM:700/2000*1000,CPL:900/10,CPA:600/12,CTR:30/1000*100,
    ER:100/500*100,OR:80/400*100,CTOR:10/200*100,CR:12/300*100,AOV:3600/12,
    ROI:(250-200)/200*100,ROAS:2000/500*100,CAC:10000/50,ARPU:900/300,ARR:120*12,
    ROMI:(900-300)/300*100,ARPPU:6000/20,YoY:10/50*100,MoM:50/200*100,BEP:300/(50-20)};
  for(const [code,n] of Object.entries(solutions)){
    assert.ok(Number.isInteger(n));
    assert.equal(bank[code].calc.a,String(n),code);
  }
});
