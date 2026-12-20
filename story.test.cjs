const test=require('node:test'),assert=require('node:assert/strict');
const {companies}=require('./content.js');
test('Each commute includes a lesson from Li before the lights come on',()=>{
  const {arrivalStory}=require('./story.js');
  const advice=new Set();
  for(const job of companies){
    const board=arrivalStory(job);
    assert.deepEqual(board.map(f=>f[0]),['nerves','walk','lift','memory','dark','hello','work']);
    assert.ok(board.every(([,ms,caption,speaker])=>ms>0&&caption&&speaker));
    assert.ok(board[1][2].includes(job.company));
    assert.match(board[3][3],/МАСТЕР ЛИ/);
    advice.add(board[3][2]);
  }
  assert.equal(advice.size,companies.length);
});
test('Each promotion has five hiring frames, then the next vacancy or the ending',()=>{
  const {careerStory}=require('./story.js');
  for(const job of companies){
    const board=careerStory(job,companies),next=companies[job.index+1];
    assert.deepEqual(board.map(f=>f[0]),['shake','badge','firstDay','desk','salary',...(next?['vacancy','call']:['teacher','credits'])]);
    assert.ok(board.every(([,ms,caption,speaker])=>ms>0&&caption&&speaker));
    assert.ok(board[1][2].includes(job.role));
    if(next)assert.ok(board[5][2].includes(next.company));
  }
});
