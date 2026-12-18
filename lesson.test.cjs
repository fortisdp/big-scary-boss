const test=require('node:test'),assert=require('node:assert/strict');
const {Lesson}=require('./lesson.js');
const codes=['X','Y','Z','A','B'];
function example(){
  const terms=Object.fromEntries(codes.map(c=>[c,{full:'Operating Expenditure',alt:['Operating Expense'],ask:'?',name:'?',calc:c==='X'?{q:'?',a:'12'}:null}]));
  return new Lesson({lessons:[codes],terms},0,()=>.3);
}
function explain(l){for(let i=0;i<20;i++){assert.equal(l.step,'explain');assert.equal(l.card,i%4);l.advance();}}
test('Twenty cards, mixed drills, all five masked answers before completion',()=>{
  const l=example();explain(l);
  assert.equal(l.step,'drill');
  assert.deepEqual(new Set(l.queue.map(q=>q.kind)),new Set(['name','full','calc']));
  assert.equal(l.queue.length,10);
  for(let i=0;i<15;i++){
    assert.equal(l.step,i<10?'drill':'mock');
    const ans=l.question.kind==='full'?'operating-expense':l.question.letters;
    for(const c of ans)l.type(c);
    assert.equal(l.phase,'correct');l.advance();
  }
  assert.equal(l.step,'done');
});
test('Hint after two consecutive misses, mask comes back on next hit, no clock or elimination',()=>{
  const l=example();explain(l);
  const first=l.question.letters[0];
  l.type('!');assert.equal(l.hint,'');l.type('!');
  assert.equal(l.hint,first);assert.equal(l.pos,0);
  l.type(first);assert.equal(l.hint,'');
  while(l.step==='drill'){for(const c of l.question.letters.slice(l.pos))l.type(c);l.advance();}
  for(let i=0;i<10;i++)l.type('!');
  assert.equal(l.mask,false);assert.equal(l.pos,0);assert.equal(l.seconds,undefined);
  for(const c of 'operat')l.type(c);
  assert.equal(l.mask,true);assert.equal(l.streak,6);
});
test('Even the shortest phone width fits every spelling on at most two rows',()=>{
  const {answerRows}=require('./mentor.js');
  const {companies}=require('./content.js');
  for(const job of companies)for(const [code,t] of Object.entries(job.terms)){
    for(const {words} of require('./round.js').makeQuestion(code,t).choices){
      const {cell,rows,gap}=answerRows(words,266);
      assert.ok(cell>=7&&rows.length<=2,code);
      for(const r of rows)assert.ok(r.reduce((a,b)=>a+b)*cell+gap*(r.length-1)<=266,code);
    }
  }
});
