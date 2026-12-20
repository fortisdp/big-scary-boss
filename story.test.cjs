const test=require('node:test'),assert=require('node:assert/strict');
const {companies}=require('./content.js');
const {arrivalStory}=require('./story.js');

test('An interview goes from the bus to the boss without a lesson or a second story',()=>{
  const greetings=new Set();
  for(const job of companies){
    const board=arrivalStory(job);
    assert.deepEqual(board.map(f=>f[0]),['nerves','building','lift','room','dark','hello','work']);
    assert.ok(board.every(([,ms,caption])=>ms>0&&caption));
    assert.equal(board[1][2],job.company);
    assert.match(board[2][2],/Всё будет хорошо. Всё будет хорошо/);
    assert.equal(board[3][2],'А где же босс?');
    assert.equal(board[4][3],undefined);
    assert.equal(board[5][3],job.name);
    greetings.add(board[5][2]);
    assert.equal(board.at(-1)[2],'Приступаем сразу к делу.');
  }
  assert.equal(greetings.size,companies.length);
});

test('Blackout contains no picture of the boss, furniture, lights or captions',()=>{
  const vm=require('node:vm'),fs=require('node:fs');
  const read=file=>fs.readFileSync(require.resolve('./'+file+'.js'),'utf8');
  const calls=[];
  const env={rect:(...args)=>calls.push(args),at:(x,y,fn)=>fn(),both:fn=>fn(),poly:()=>{},round:Math.round,
    audio:{muted:true},reduced:{matches:false},CityPaint:{halo(){}},between:(t,a,b)=>t>=b?1:0,
    storyTop:()=>16,target(){}};
  vm.runInNewContext(read('story')+read('cinema')+`
    storyboard=arrivalStory({index:0});
    storyBackdrop('dark',{art:0});
    storyFrame('dark',{art:0},140);
    storyCaption(480,300,4,140);
  `,env);
  assert.equal(calls.length,1);
  assert.equal(calls[0][4],'#000');
  vm.runInNewContext("storyFrame('dark',{art:0},810)",env);
  assert.ok(calls.length>1);
});
