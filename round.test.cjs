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
