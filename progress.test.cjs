const test=require('node:test'),assert=require('node:assert/strict');
const {status,migrate,read,recordLesson,recordWin,ids}=require('./progress.js');
const states=s=>ids.map(id=>status(s,id));
test('Only lessons open first. Replays keep the best accuracy',()=>{
  const s=migrate();
  assert.deepEqual(states(s),['lessons',...Array(6).fill('locked')]);
  recordLesson(s,'social',0);recordWin(s,'ads',99);
  assert.equal(status(s,'social'),'locked');
  assert.equal(s.lessons.social[0],false);
  [2,0,1].forEach(i=>recordLesson(s,'ads',i));
  assert.equal(status(s,'ads'),'interview');
  [97,96,99].forEach(a=>recordWin(s,'ads',a));
  assert.equal(s.interviews.ads.bestAccuracy,99);
  assert.equal(s.current,'social');
  assert.deepEqual(states(s).slice(0,3),['passed','lessons','locked']);
});
test('v1 migration maps only complete matching courses and opens gaps',()=>{
  const s=migrate([15,14,15,15]);
  assert.deepEqual(states(s),['passed','lessons','lessons','passed','lessons','locked','locked']);
  assert.equal(s.current,'traffic');
  assert.deepEqual(s.lessons.analytics,[true,true,true]);
  assert.deepEqual(states(migrate([0,0,0,15])),states(migrate()));
});
test('v2 wins over v1, respects persistence errors and invalid data',()=>{
  const db=new Map([['big-scary-boss-v1','[15,15,15,15]']]);
  const storage={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)};
  const s=read(storage);recordLesson(s,'funnel',1,storage);
  assert.deepEqual(read(storage),s);
  assert.equal(db.get('big-scary-boss-v1'),'[15,15,15,15]');
  assert.deepEqual(read({getItem(){throw Error()}}),migrate());
  db.set('big-scary-boss-v2','{');
  assert.equal(read(storage).current,'traffic');
});
