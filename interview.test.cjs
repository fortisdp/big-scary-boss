const test=require('node:test'),assert=require('node:assert/strict');
const {companies}=require('./content.js');
const {companyInterview,makeQuestion,Interview}=require('./round.js');
test('Shuffling preserves each bank and failure links to the matching lesson',()=>{
  const c=companies[3],g=companyInterview(c,false,()=>0);
  assert.deepEqual(new Set(g.job.questions.map(q=>q.code)),new Set(c.lessons.flat()));
  assert.notEqual(g.question.code,c.lessons[0][0]);
  for(const ch of '!!!')g.type(ch);
  assert.equal(g.phase,'fired');
  assert.ok(c.lessons[g.reviewLesson].includes(g.question.code));
  assert.equal(g.solution,c.terms[g.question.code].full);
});
test('Alternative spellings before and after a common prefix and ampersands',()=>{
  for(const text of ['Operating Expense','Operating Expenditure','operating-expense','Sales & Marketing','Sales and Marketing']){
    const q=makeQuestion('X',{full:'Operating Expenditure',alt:['Operating Expense','Sales And Marketing']});
    const g=new Interview(0,0,false,{questions:[q]});
    for(const ch of text)g.type(ch);
    assert.equal(g.phase,'hired',text);assert.equal(g.errors,0);
  }
});
