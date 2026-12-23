'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const Solo=require('./solo-tasks.js'),Progress=require('./progress.js'),Skills=require('./skills.js');
const font=vm.runInNewContext(fs.readFileSync(require.resolve('./pixels.js'),'utf8')+'\nfont');
const all=Solo.list.flat(),nowhere={setItem(){}};
const verdict=(company,n,text)=>Solo.check(Solo.list[company-1][n-1],text);
const right=(company,n,...texts)=>{for(const text of texts){const got=verdict(company,n,text);assert.ok(got.good,text+' · '+got.why);}};
const wrong=(company,n,text,why)=>{const got=verdict(company,n,text);assert.ok(!got.good,text);assert.match(got.why,why,text);};

test('Seven companies have three tasks each, and every reference answer is accepted',()=>{
  assert.deepEqual(Solo.list.map(row=>row.length),Array(7).fill(3));
  assert.equal(new Set(all.map(q=>q.title)).size,21);
  for(const q of all){
    assert.ok(Solo.check(q,q.right).good,q.title);
    assert.ok(q.hint&&q.why&&q.text.length<=100,q.title);
    for(const ch of new Set([q.title,q.text,q.hint,q.why,q.right,...(q.asks||[]).flatMap(a=>[a[0],a[2]])].join('').replace(/\s/g,'')))assert.ok(font[ch]||font[ch.toUpperCase()],ch+' in '+q.title);
  }
});
test('Any right way of writing a formula is accepted',()=>{
  right(1,1,'=c2/b2',' = C2 / B2 ','=с2/в2','=$C2/$B2');
  right(1,2,'=c2/sum(c$2:c$5)','=C2/СУММ($C$2:$C$5)');
  right(2,1,'=СУММЕСЛИ($A$2:$A$9;$E2;$C$2:$C$9)');
  right(2,2,'=ЕСЛИ(B2/C2<=600;«Дальше»;«Стоп»)');
  right(2,3,'=счетеслимн(A2:A9;"видео";C2:C9;">=10")');
  right(3,1,'=C2*ВПР(B2;$F$2:$G$5;2;ЛОЖЬ)');
});
test('Any right way of writing a query is accepted',()=>{
  right(5,1,'select source, count(id) as v, sum(amount) m from visits group by source order by m desc');
  right(5,2,'select source, count(distinct user_id) from visits where amount>0 group by source');
  right(6,1,"select clients.name, orders.profit from clients join orders on orders.client_id=clients.id where channel='search'");
});
test('A ready number does not pass, and a slip gets its own reply',()=>{
  wrong(1,1,'C2/B2',/со знака =/);wrong(1,1,'=1500',/Готовое число/);
  wrong(1,2,'=C2/СУММ(C2:C5)',/долларом/);wrong(1,2,'=C2/150000',/завтра/);wrong(1,3,'=500',/завтра/);
  wrong(2,1,'=СУММЕСЛИ(A$2:A$9,E2,C$2:C$9)',/точка с запятой/);wrong(2,3,'=3',/завтра/);
  wrong(4,1,'select day, amount from orders where id in (21,26)',/других данных/);
  wrong(4,1,"select amount, day from orders where status='paid' and channel='social'",/порядке/);
  wrong(4,1,'select day, amount from orders where channel="social" and status="paid"',/одинарные/);
  wrong(4,2,'',/SELECT/);wrong(4,2,'удалить всё',/русские/);
  wrong(5,3,'select source, sum(cost)/sum(orders) from ads group by source having sum(orders)>=5',/./);
  wrong(7,2,'Поиск',/Маловато/);
});
let Database;try{({DatabaseSync:Database}=require('node:sqlite'));}catch{}
test('The reference queries give the same rows in SQLite',{skip:!Database},()=>{
  for(const q of all.filter(q=>q.base)){
    const db=new Database(':memory:');
    for(const [name,{columns,rows}] of Object.entries(q.base)){
      db.exec('CREATE TABLE '+name+' ('+columns.join(',')+')');
      const add=db.prepare('INSERT INTO '+name+' VALUES ('+columns.map(()=>'?').join(',')+')');
      for(const row of rows)add.run(...row);
    }
    const query=q.right,own=db.prepare(query).all().map(r=>Object.values(r)),got=Solo.check(q,query).result.rows,sort=rows=>/ORDER BY/.test(query)?rows:rows.map(r=>JSON.stringify(r)).sort();
    assert.deepEqual(sort(got),sort(own),q.title);
  }
});
test('Nothing that is typed breaks the check',()=>{
  const junk=['=','=(','=)))','=C2/','=СУММ(','=СУММ(A1:Z99999)','=ВПР()','="','select','select * from','select * from orders where','select (((','from','\'','"','<b>','=A1/0','=1/0','😀','select count(','=ЕСЛИ(;;)','\n\n','=D2','x'.repeat(5000)];
  for(const q of all)for(const text of junk){const got=Solo.check(q,text);assert.ok(got.good||typeof got.why==='string'&&got.why.length<=125,q.title+' '+text);}
});
test('Solved tasks are kept, count in the progress and need the letters first',()=>{
  const save=Progress.migrate();
  Progress.recordSolo(save,0,0,true,nowhere);assert.deepEqual(save.solo[0],[0,0,0]);
  save.work[0].fill(1);save.skills[21].own=true;
  const before=Skills.ready(save);
  for(const i of [0,1,2])Progress.recordSolo(save,0,i,i>0,nowhere);
  assert.deepEqual(save.solo[0],[1,2,2]);assert.ok(Skills.ready(save)>before);
  Progress.recordSolo(save,0,1,false,nowhere);assert.equal(save.solo[0][1],2);
  assert.deepEqual(Progress.restore(JSON.parse(JSON.stringify(save))).solo,save.solo);
  assert.deepEqual(Progress.restore({}).solo,Array(7).fill([0,0,0]));
});
test('The right answer of a letter is not given away by its length',()=>{
  const items=require('./tools.js').list.flatMap(({tasks})=>tasks.filter(q=>q.next).map(q=>q.next.items));
  const long=items.filter(([a,b,c])=>a.length>Math.max(b.length,c.length)).length;
  assert.ok(long<=items.length*.4,long+' of '+items.length);
});
