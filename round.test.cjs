const test=require('node:test');
const assert=require('node:assert/strict');
const {Interview,interviews,letterFor}=require('./round.js');

test('Four ordered floors, 60 unique codes, clues and expansions',()=>{
  assert.equal(interviews.length,4);
  const questions=interviews.flatMap(c=>c.questions);
  for(const key of ['code','clue','letters'])assert.equal(new Set(questions.map(q=>q[key])).size,60);
  for(const {name,questions} of interviews){
    assert.equal(name,'BIG SCARY BOSS');
    assert.equal(questions.length,15);
    for(const [i,q] of questions.entries()){
      assert.ok(q.clue.includes("?"));
      assert.match(q.letters,/^[A-Z]+$/);
      assert.equal(q.words.reduce((a,b)=>a+b),q.letters.length);
      if(i)assert.ok(q.letters.length>=questions[i-1].letters.length);
    }
  }
});

test('Every position accepts just the next letter, and never exposes the suffix',()=>{
  for(const [floor,job] of interviews.entries()){
    const g=new Interview(floor);
    for(const [i,q] of job.questions.entries()){
      assert.equal(g.pos,0);
      for(const [n,letter] of [...q.letters].entries()){
        assert.equal(g.revealed,q.letters.slice(0,n));
        const trial=Object.assign(new Interview(floor),g);
        const bad=letter==='X'?'Y':'X';
        assert.equal(trial.type(bad),'miss');
        assert.equal(trial.revealed,g.revealed);
        assert.equal(trial.pos,n);
        assert.equal(trial.errors,1);
        assert.equal(trial.streak,0);
        assert.equal(trial.mood,g.mood-1);
        g.type(' ');g.type('-');
        assert.equal(g.pos,n);
        g.type(n%2===0?letter.toLowerCase():letter);
        assert.equal(g.revealed,q.letters.slice(0,n+1));
      }
      assert.equal(g.progress,i+1);
      assert.equal(g.phase,i===14?'hired':'correct');
      g.advance();
    }
    assert.equal(g.phase,'hired');
    assert.equal(g.accuracy,100);
    assert.equal(g.mood,3);
    assert.equal(g.best,g.hits);
  }
});
test('Recovery, losing the interview and retrying from the current question',()=>{
  const game=new Interview(0,1);
  for(const ch of 'xxpayper')game.type(ch);
  assert.equal(game.mood,-1);
  assert.equal(game.type('z'),'miss');
  assert.equal(game.type('z'),'fired');
  assert.equal(game.type('c'),undefined);
  assert.equal(game.revealed,'PAYPER');
  const retried=new Interview(game.id,game.index);
  assert.equal(retried.question.code,'PPC');
  assert.equal(retried.revealed,'');
  assert.equal(retried.mood,0);
  assert.equal([...'ЗФНЗУКСДШСЛ'].map(letterFor).join(''),'payperclick');
});

const {answerSeconds}=require('./round.js');
function finish(game) {
  for(const key of game.question.letters.slice(game.pos))game.type(key);
}

test('Budgets scale with letters, word breaks and input device for all 60 questions',()=>{
  const all=interviews.flatMap(job=>job.questions);
  for(const q of all){
    assert.ok(answerSeconds(q)>=12 && answerSeconds(q)<=23);
    assert.ok(answerSeconds(q,true)>answerSeconds(q));
    assert.ok(answerSeconds(q,true)<=29);
  }
  assert.equal(new Interview(0).seconds,13);
  assert.equal(new Interview(1).seconds,12);
  assert.equal(new Interview(3,14).seconds,23);
});

test('A clean answer gets 150, speed can double it, and the fifth clean answer doubles it again',()=>{
  const g=new Interview();
  for(const [i,points] of [300,375,450,525,600,600].entries()){
    finish(g);
    assert.equal(g.award.points,points);
    assert.equal(g.chain,i+1);
    const scored=g.score,remaining=g.timeLeft;
    g.type('x');g.tick(40000);
    assert.equal(g.score,scored);
    assert.equal(g.timeLeft,remaining);
    g.advance();
    assert.equal(g.timeLeft,g.duration);
  }
  assert.equal(g.score,2850);
  g.type('x');
  assert.equal(g.chain,0);
  assert.equal(g.clean,false);
  g.tick(g.duration/2);
  finish(g);
  assert.deepEqual(g.award,{base:100,speed:1.5,factor:1,points:150});
  assert.equal(g.bestChain,6);
  assert.equal(g.cleanCount,6);
  g.advance();
  finish(g);
  assert.equal(g.chain,1);
});

test('Timeout drops the streak and speed bonus, preserves the prefix, and charges one strike per five seconds',()=>{
  const g=new Interview();
  finish(g);g.advance();
  g.type('p');g.type('a');
  assert.equal(g.tick(g.duration-1),undefined);
  assert.equal(g.seconds,1);
  const mood=g.mood;
  assert.equal(g.tick(1),'timeout');
  assert.equal(g.revealed,'PA');
  assert.equal(g.mood,mood-1);
  assert.equal(g.timeLeft,5000);
  assert.equal(g.speed,1);
  assert.equal(g.chain,0);
  assert.equal(g.streak,0);
  assert.equal(g.tick(6200),'timeout');
  assert.equal(g.timeLeft,3800);
  finish(g);
  assert.equal(g.score,400);
  g.advance();
  assert.equal(g.overtime,false);
  assert.equal(g.speed,2);
  assert.equal(g.tick(90000),'fired');
  assert.equal(g.timeLeft,0);
  const errors=g.errors;
  assert.equal(g.tick(6000),undefined);
  assert.equal(g.errors,errors);
});

test('All floors count the final question exactly once and stop the clock on hire',()=>{
  for(let i=0;i<4;i++){
    const g=new Interview(i);
    for(let j=0;j<15;j++){
      g.tick(2400);
      finish(g);
      g.advance();
    }
    assert.equal(g.phase,'hired');
    assert.equal(g.chain,15);
    assert.equal(g.cleanCount,15);
    const score=g.score;
    assert.ok(score>6000 && score<=8250);
    g.tick(50000);g.type('a');
    assert.equal(g.score,score);
    assert.equal(g.errors,0);
  }
});
