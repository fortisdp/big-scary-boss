const test=require('node:test'),assert=require('node:assert/strict');
const {companies}=require('./content.js');
test('Each promotion has four hiring frames, then the next vacancy or the ending',()=>{
  const {careerStory}=require('./story.js');
  for(const job of companies){
    const board=careerStory(job,companies),next=companies[job.index+1];
    assert.deepEqual(board.map(f=>f[0]),['shake','badge','desk','salary',...(next?['vacancy','call']:['teacher','credits'])]);
    assert.ok(board.every(([,ms,caption,speaker])=>ms>0&&caption&&speaker));
    assert.ok(board[1][2].includes(job.role));
    if(next)assert.ok(board[4][2].includes(next.company));
  }
});
