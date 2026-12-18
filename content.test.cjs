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
