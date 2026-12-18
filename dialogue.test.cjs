const test=require('node:test');
const assert=require('node:assert/strict');
const {lines,commonPraise,Dialogue}=require('./dialogue.js');
test('Each boss exhausts every deck before repeating a response',()=>{
  const all=lines.flatMap(bank=>Object.values(bank).flat()).concat(commonPraise);
  assert.equal(all.length,new Set(all).size);
  for(const [i,bank] of lines.entries()){
    const voice=new Dialogue(i,()=>.54);
    for(const [kind,phrases] of Object.entries(bank)){
      const expected=kind==='correct'?phrases.concat(commonPraise):phrases;
      let prev;
      for(let j=0;j<3;j++){
        const round=expected.map(()=>voice.next(kind));
        assert.notEqual(round[0],prev);
        assert.deepEqual(new Set(round),new Set(expected));
        prev=round.at(-1);
      }
    }
  }
});
test('Each company has a voice and four reaction decks',()=>{
  for(const c of require('./content.js').companies)for(const key of ['correct','bonus','miss','warning'])
    assert.ok(lines[c.art][key].length>=2);
});
