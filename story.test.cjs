const test=require('node:test'),assert=require('node:assert/strict');
const {companies}=require('./content.js');
const {arrivalStory}=require('./story.js');

test('Each company has its own trip, entrance, dialogue and boss greeting',()=>{
  const greetings=new Set(),rides=new Set(),entrances=new Set();
  const routes=[["bus","foyer"],["tram","coatroom"],["taxi","curtain"],["rail","skybridge"],["metro","exchange"],["nightCab","vault"],["shuttle","lift"]];
  for(const job of companies){
    const board=arrivalStory(job);
    const [ride,entry]=routes[job.index];
    assert.deepEqual(board.map(f=>f[0]),[ride,'building',entry,'room','dark','hello','work']);
    const beats=board[2][4];
    assert.equal(beats[0][0],0);
    assert.ok(beats.every(([time,line],n)=>line&&time<board[2][1]&&(!n||time>beats[n-1][0])));
    assert.equal(board[2][2],beats.map(b=>b[1]).join(' '));
    entrances.add(entry);rides.add(ride);
    assert.ok(board.every(([,ms,caption])=>ms>0&&caption));
    assert.equal(board[1][2],job.company);
    if(!job.index)assert.match(board[2][2],/Всё будет хорошо. Всё будет хорошо/);
    if(!job.index)assert.equal(board[3][2],'А где же босс?');
    assert.equal(board[4][3],undefined);
    assert.equal(board[5][3],job.name);
    greetings.add(board[5][2]);
    assert.equal(board.at(-1)[2],'Приступаем сразу к делу.');
  }
  for(const set of [greetings,rides,entrances])assert.equal(set.size,companies.length);
});

test('Blackout contains no picture of the boss, furniture, lights or captions',()=>{
  const vm=require('node:vm'),fs=require('node:fs');
  const read=file=>fs.readFileSync(require.resolve('./'+file+'.js'),'utf8');
  const calls=[];
  const env={Entrances:{},rect:(...args)=>calls.push(args),at:(x,y,fn)=>fn(),pulse:()=>0,both:fn=>fn(),poly:()=>{},round:Math.round,
    audio:{muted:true},reduced:{matches:false},CityPaint:{halo(){}},between:(t,a,b)=>t>=b?1:0,
    storyTop:()=>16,target(){}};
  vm.runInNewContext(read('story')+read('cinema')+`
    storyboard=arrivalStory({id:'ads'});
    storyBackdrop('dark',{art:0,id:'ads'});
    storyFrame('dark',{art:0,id:'ads'},140);
    storyCaption(480,300,4,140);
  `,env);
  assert.equal(calls.length,1);
  assert.equal(calls[0][4],'#000');
  vm.runInNewContext("storyFrame('dark',{art:0,id:'ads'},810)",env);
  assert.ok(calls.length>1);
});

test('Entry sound effects and reduced-motion poses belong to their shot',()=>{
  const vm=require('node:vm'),fs=require('node:fs');
  const read=file=>fs.readFileSync(require.resolve('./'+file+'.js'),'utf8');
  const routes=vm.runInNewContext(read('entrances')+'\nEntrances',{CityPaint:{}});
  const poses=new Set();
  for(const job of companies){
    const [kind,duration]=arrivalStory(job)[2];
    const {paint,draw,sounds,still}=routes[kind];
    assert.equal(typeof paint,'function');
    assert.equal(typeof draw,'function');
    assert.ok(still>0&&still<duration);
    assert.ok(sounds.length&&sounds.every((t,i)=>t>=0&&t<duration&&(!i||t>sounds[i-1])));
    poses.add(draw);
  }
  assert.equal(poses.size,companies.length);
});
