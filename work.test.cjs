'use strict';
// The work at the computer: spreadsheets, a database and a report. The answers of the letters
// were compared with LibreOffice and SQLite, every combination of words in every gap.
const test=require('node:test'),assert=require('node:assert/strict');
const Cells=require('./cells.js'),Query=require('./query.js'),Line=require('./line.js'),Sheet=require('./sheet.js');
const Tools=require('./tools.js'),Skills=require('./skills.js'),Progress=require('./progress.js'),Review=require('./review.js'),Exam=require('./exam.js');
const {companies}=require('./content.js'),fs=require('node:fs');
const pixels=require('node:vm').runInNewContext(fs.readFileSync(require.resolve('./pixels.js'),'utf8')+'\n({font,measure})');
let Database;try{({DatabaseSync:Database}=require('node:sqlite'));}catch{}
const seeded=seed=>()=>((seed=seed*16807%2147483647)/2147483647);
const glyphs=text=>{for(const ch of String(text))assert.ok(ch==='\n'||pixels.font[ch],JSON.stringify(ch)+' in '+text);};
const letters=Tools.list.flatMap((shift,level)=>shift.tasks.map((q,i)=>({q,level,i,name:(level+1)+'.'+(i+1)+' '+q.title})));
const every=q=>Line.gaps(q.line).reduce((rows,list)=>rows.flatMap(r=>list.map(v=>[...r,v])),[[]]);
// Everything a player may read in a task, the figures included.
function words(q){
  const data=q.sheet?[q.sheet]:q.base?Object.values(q.base).map(t=>t.rows):q.table?[[q.table.heads],q.table.rows]:[];
  return [q.title,q.letter,...q.learn||[],q.text,q.hint,q.why,q.line?.replace(/[[\]|\n]/g,''),...q.asks||[],...q.items||[],
    ...(q.replies?Object.values(q.replies):[]).flatMap(r=>typeof r==='string'?r:Object.values(r)),...data.flat(2).filter(v=>v!==null&&v!==undefined)];
}
const NOTHING={setItem(){}};

test('A formula gives what LibreOffice gives, mistakes included',()=>{
  const sheet=[['Площадка','Показы','Клики','Расход','Код','Время'],['Поиск',10000,500,15000,'K1','Вечер'],['Соцсети',40000,800,12000,'K2','Утро'],['Карты',10000,400,8000,'K4','Вечер'],
    ['Баннеры',100000,300,15000,'K5','Утро'],['поиск',5000,200,4000,'K7','Вечер'],[' Карты  новые',0,null,100,'K8','Утро']];
  const {zero,none,value,name}=Cells.errors;
  for(const [text,answer] of [
    ['=СУММ(D2:D7)',54100],['=СРЗНАЧ(C2:C7)',440],['=СЧЁТ(C2:C7)',5],['=СЧЁТ(A2:D7)',17],['=МИН(C2:C7)',200],['=МАКС(B2:D7)',100000],['=C2/B2',.05],['=D7/B7',{error:zero}],
    ['=СЧЁТЕСЛИ(A2:A7;"Поиск")',2],['=СЧЁТЕСЛИ(A2:A7;"К*")',1],['=СЧЁТЕСЛИ(A2:A7;"*карты*")',2],['=СЧЁТЕСЛИ(C2:C7;">=400")',3],['=СЧЁТЕСЛИ(C2:C7;"<400")',2],
    ['=СЧЁТЕСЛИ(C2:C7;"<>400")',5],['=СЧЁТЕСЛИ(C2:C7;400)',1],['=СЧЁТЕСЛИ(F2:F7;"<>Утро")',3],['=СУММЕСЛИ(A2:A7;"поиск";D2:D7)',19000],['=СУММЕСЛИ(C2:C7;">300";D2:D7)',35000],
    ['=СУММЕСЛИ(D2:D7;">=12000")',42000],['=СРЗНАЧЕСЛИ(F2:F7;"Утро";D2:D7)',9033.33333333],['=СРЗНАЧЕСЛИ(F2:F7;"День";D2:D7)',{error:zero}],
    ['=СУММЕСЛИМН(D2:D7;F2:F7;"Вечер";C2:C7;">300")',23000],['=СЧЁТЕСЛИМН(F2:F7;"Вечер";B2:B7;">5000")',2],['=ЕСЛИ(C2/B2>=4%;"да";"нет")','да'],['=ЕСЛИ(C3/B3>=4%;"да";"нет")','нет'],
    ['=ЕСЛИ(A2="ПОИСК";1;2)',1],['=ЕСЛИ(1=1;5;1/0)',5],['=ЕСЛИ("а";1;2)',{error:value}],['=ЕСЛИОШИБКА(1/0;"пусто")','пусто'],['=ЕСЛИОШИБКА(ВПР("K3";E2:F7;2;0);"нет")','нет'],
    ['=ВПР("K4";E2:F7;2;0)','Вечер'],['=ВПР("k4";E2:F7;2;0)','Вечер'],['=ВПР("K3";E2:F7;2;0)',{error:none}],['=ВПР("K3";E2:F7;2;1)','Утро'],['=ВПР("K6";E2:F7;2)','Утро'],['=ВПР("K0";E2:F7;2;1)',{error:none}],
    ['=ОКРУГЛ(2,825;2)',2.83],['=ОКРУГЛ(-2,5;0)',-3],['=ОКРУГЛ(1234,5;-2)',1200],['=-2+3*4%',-1.88],['=(1+2)*3',9],['=СУММ(A1:A3)',0],['=A2+1',{error:value}],['=СТРОЧН(A2)','поиск'],
    ['=СЖПРОБЕЛЫ(A7)','Карты новые'],['=A2&" "&C2','Поиск 500'],['=C7+1',1],['=C7=0',true],['=C7=""',true],['="б">"а"',true],['="а"<5',false],['=10-2-3',5],['=100/10/2',5],['=2*(3+4)*5',70],
    ['=СУММ(D2:D5)/СУММ(B2:B5)*1000',312.5],['=СУММ(C2;C3;D2:D3)',28300],['=СУММ(Поиск)',{error:name}],['=-C2%',-5]
  ]){
    const got=Cells.value(text,sheet,'H9');
    if(typeof answer==='number')assert.ok(Math.abs(got-answer)<=1e-9*Math.abs(answer),text+' '+JSON.stringify(got));
    else assert.deepEqual(got,answer,text);
  }
  // A dollar holds its part of the address while the formula is dragged.
  assert.equal(Cells.drag('=B2/B$7+$C2&"B2"',3,1),'=C5/C$7+$C5&"B2"');
  // A cell that counts itself shows the same error as in Google Sheets.
  assert.deepEqual(Cells.value('=СУММ(D2:D7)',sheet,'D7'),{error:Cells.errors.ref});
});

const shop={
  orders:{columns:['id','day','channel','amount','status'],rows:[[1,'2026-03-01','search',2400,'paid'],[2,'2026-03-01','social',900,'cancelled'],[3,'2026-03-02','email',1500,'paid'],
    [4,'2026-03-02','search',3200,'paid'],[5,'2026-03-03','Search',700,'paid'],[6,'2026-03-04','email',null,'cancelled']]},
  clients:{columns:['id','name','source'],rows:[[1,'Анна','search'],[2,'Борис','email'],[3,'Вера','search'],[4,'Глеб','social']]},
  sales:{columns:['id','client_id','profit'],rows:[[1,1,100],[2,1,250],[3,3,400],[4,2,90]]}
};
test('A query gives what SQLite gives, the empty values included',()=>{
  for(const [text,rows] of [
    ["SELECT id FROM orders WHERE status = 'paid' AND channel = 'search' OR amount < 1000",[[1],[2],[4],[5]]],
    ["SELECT id FROM orders WHERE status = 'paid' AND (channel = 'search' OR amount < 1000)",[[1],[4],[5]]],
    ['SELECT id FROM orders WHERE amount = NULL',[]],['SELECT id FROM orders WHERE amount IS NULL',[[6]]],['SELECT id FROM orders WHERE NOT amount > 1000',[[2],[5]]],
    ["SELECT id FROM orders WHERE day BETWEEN '2026-03-02' AND '2026-03-03' AND channel IN ('search', 'email')",[[3],[4]]],
    ['SELECT COUNT(*), COUNT(amount), SUM(amount), AVG(amount) FROM orders',[[6,5,8700,1740]]],['SELECT SUM(amount) AS s FROM orders WHERE id > 99',[[null]]],
    ["SELECT LOWER(channel) AS source, COUNT(*) AS n FROM orders WHERE status <> 'cancelled' GROUP BY LOWER(channel) ORDER BY n DESC",[['search',3],['email',1]]],
    ['SELECT channel, SUM(amount) AS money FROM orders GROUP BY channel HAVING SUM(amount) >= 1500 ORDER BY money DESC LIMIT 1',[['search',5600]]],
    ['SELECT c.name, s.profit FROM sales s JOIN clients c ON s.client_id = c.id ORDER BY s.profit',[['Борис',90],['Анна',100],['Анна',250],['Вера',400]]],
    ['SELECT c.name FROM clients c LEFT JOIN sales s ON s.client_id = c.id WHERE s.id IS NULL',[['Глеб']]],
    ['SELECT c.source, COUNT(DISTINCT c.id) AS people, SUM(s.profit) AS money FROM clients c LEFT JOIN sales s ON s.client_id = c.id GROUP BY c.source ORDER BY people DESC, c.source',[['search',2,750],['email',1,90],['social',1,null]]],
    ["SELECT id, CASE WHEN amount >= 2000 THEN 'big' ELSE 'small' END AS size FROM orders WHERE id < 4",[[1,'big'],[2,'small'],[3,'small']]],
    ['SELECT amount / 7 AS a, amount / 7.0 AS b FROM orders WHERE id = 5',[[100,100]]],['SELECT 7 / 2 AS a, 7 / 2.0 AS b FROM orders LIMIT 1',[[3,3.5]]]
  ]){
    const got=Query.ask(text,shop);
    assert.equal(got.error,undefined,text);assert.deepEqual(got.rows,rows,text);
  }
});
test('A broken query says in plain words what is wrong with it',()=>{
  for(const [text,part] of [
    ['SELECT id FROM channel','Нет такой таблицы: channel'],['SELECT chanel FROM orders','Нет такого столбца: chanel'],['SELECT * FROM orders WHERE status = paid','Нет такого столбца: paid'],
    ['SELECT channel, SUM(amount) FROM orders','нужен GROUP BY'],['SELECT channel, amount FROM orders GROUP BY channel','нет в GROUP BY'],['SELECT * FROM orders WHERE SUM(amount) > 5','HAVING'],
    ["SELECT id FROM orders WHERE amount > '2000'",'Число сравнивают с числом'],['SELECT id FROM orders JOIN clients ON orders.id = clients.id','есть в двух таблицах'],
    ['SELECT id orders','Запрос не закончен'],['SELECT id FROM orders WHERE','Запрос не закончен'],['SELECT SOM(id) FROM orders','Нет такой функции: SOM'],['SELECT SUM(channel) FROM orders','С текстом так не посчитать'],
    ['SELECT amount / 0 FROM orders','На ноль делить нельзя'],["SELECT id FROM orders WHERE channel = 'search' AND 'email'",'ни с чем не сравнили']
  ]){
    const {error}=Query.ask(text,shop);
    assert.ok(error?.includes(part),text+' => '+error);glyphs(error);
  }
  for(const code of Object.values(Cells.errors))glyphs(code);
});

test('Seven sets of five letters follow the companies, short enough to read and written with the letters of the game',()=>{
  assert.equal(Tools.list.length,companies.length);
  const seen=new Set();
  for(const {title,can,tasks} of Tools.list){
    assert.equal(tasks.length,5,title);assert.ok(title.length<=15,title);assert.ok(can.length<=90,can);glyphs(title+can);
  }
  for(const {q,name} of letters){
    for(const text of words(q))glyphs(text);
    for(const text of [q.title,q.letter,q.learn[0],q.text]){assert.ok(!seen.has(text),text);seen.add(text);}
    const [term,rule,english]=q.learn;
    assert.ok(q.title.length<=22&&q.letter.length<=95&&term.length<=20&&rule.length<=125&&q.text.length<=70&&q.why.length<=125,name);
    assert.ok(/^[A-Z]*$/.test(english),english);
    if(q.next){
      const {text,items,why,replies}=q.next;
      for(const v of [text,...items,why,...replies]){glyphs(v);assert.ok(v.length<=115,v);}
      assert.equal(new Set(items).size,3);assert.equal(replies.length,2);
    }
  }
  // Every set leads to a decision that rests on the figures.
  for(const {title,tasks} of Tools.list)assert.ok(tasks.some(q=>q.next),title);
});
test('Every letter has one right answer, and every wrong word has a reply of its own',()=>{
  for(const {q,name} of letters){
    if(!q.line){assert.equal(new Set(q.items).size,3,name);assert.equal(q.replies.length,2,name);assert.ok(q.table,name);continue;}
    const gaps=Line.gaps(q.line);
    assert.equal(q.asks.length,gaps.length,name);
    assert.deepEqual(Line.ways(q),[Line.right(q.line)],name);
    gaps.forEach((list,i)=>{
      assert.equal(new Set(list).size,list.length,name);
      assert.deepEqual(Object.keys(q.replies[i]).sort(),list.slice(1).sort(),name+' · '+q.asks[i]);
      for(const reply of Object.values(q.replies[i]))assert.ok(reply.length<=80,reply);
    });
  }
});
test('The letters give these very figures, and their explanations name them',()=>{
  const answers=[
    [[50000],[.05,.02,.04,.003],[.3,.24,.16,.3],[.0125],[30,15,20,50,25]],
    [[4],[1200],[50,10,3],['В архив','Повторить','В архив','Повторить','В архив','Повторить','В архив','В архив'],[38,12]],
    [['Письма','Поиск','Соцсети','Карты','Поиск','Письма'],['Соцсети','Нет в списке','Письма','Поиск','Карты'],[['Письма',3000],['Поиск',7200],['Соцсети',3600],['Итого',13800]],
      [['Поиск',1,1,2,4],['Соцсети',3,1,1,5],['Итого',4,2,3,9]],[['Амулет',2],['Гадание',4],['Свечи',2],['Итого',8]]],
    [8,6,[[1,2400],[4,3200]],[['social',4100],['search',3200],['email',2600]],[['2026-03-02','search',3200],['2026-03-01','search',2400],['2026-03-02','email',1500]]],
    [[[8,3,4100]],[['search',3,3200],['social',5,900]],[['search',3,2],['social',5,2]],[['blog',3],['email',2]],[['email',100],['social',600],['search',1000]]],
    [[['Анна',4000],['Вера',2000],['Анна',3000],['Борис',1500],['Дина',2500]],[['search',9000],['social',1500],['email',2500]],[['Глеб','social']],[['search',3000],['social',2500],['email',500]],
      [['search',3000,12000,'растить'],['social',2500,5000,'проверить'],['email',500,6000,'растить'],['blog',4000,12000,'растить']]]
  ];
  answers.forEach((list,level)=>list.forEach((answer,i)=>{
    const {q,name}=letters[5*level+i],got=Line.run(q,Line.right(q.line)),rows=got.cells||[...got.rows,...got.total?[got.total]:[]];
    if(typeof answer==='number')assert.equal(rows.length,answer,name);
    else assert.deepEqual(rows,answer,name);
  }));
  // Numbers of an explanation come from the answer or from the data, the rest is worked out here.
  const own={'1.4':[160000,(5+2+4+.3)/4],'2.2':[310],'3.3':[7200,3600],'3.5':[12900,12000],'5.1':[37.5],'6.5':[],'7.1':[40,66],'7.2':[540/500,8]};
  for(const {q,level,i,name} of letters.filter(({q})=>q.line)){
    const got=Line.run(q,Line.right(q.line)),result=got.cells||got.rows?.flat()||[];
    const known=[...result,...words(q),...(got.total||[]),...own[(level+1)+'.'+(i+1)]||[]].filter(v=>typeof v==='number').flatMap(v=>[v,v*100,v/1000]);
    // Codes like K3 are names, and a threshold is written in the line itself.
    for(const part of q.why.replace(/[A-Z]\d+/g,'').match(/\d+(?:[ \u00a0]\d{3})*(?:,\d+)?/g)||[]){
      const v=Number(part.replace(/[ \u00a0]/g,'').replace(',','.'));
      assert.ok(known.some(k=>Math.abs(k-v)<=.05*(v<10))||q.line.replace(/[^\d.]+/g,' ').split(' ').includes(String(v)),name+': '+part+' in '+q.why);
    }
  }
});
test('Every filling of every query is answered like SQLite answers it',{skip:!Database&&'This Node has no SQLite inside'},()=>{
  const plain=(rows,ordered)=>{const list=rows.map(r=>JSON.stringify(r.map(v=>typeof v==='number'?Number(v.toPrecision(9)):v)));return ordered?list:list.sort();};
  const rand=seeded(5),drills=[3,4,5].flatMap(level=>[0,1].flatMap(k=>Array.from({length:12},()=>Tools.drill(level,k,rand))));
  for(const q of [...letters.map(({q})=>q),...drills].filter(q=>q.base)){
    const db=new Database(':memory:');
    for(const [name,{columns,rows}] of Object.entries(q.base)){
      db.exec('CREATE TABLE '+name+' ('+columns.map((c,i)=>c+(rows.every(r=>typeof r[i]!=='string')?' INTEGER':' TEXT')).join(', ')+')');
      const put=db.prepare('INSERT INTO '+name+' VALUES ('+columns.map(()=>'?')+')');
      for(const row of rows)put.run(...row);
    }
    for(const picks of every(q)){
      const mine=Line.run(q,picks),text=Line.write(q.line,picks);
      // SQLite forgives a column without its group, a stricter database at work does not.
      if(mine.error)continue;
      const columns=mine.heads.map((_,i)=>'c'+i),statement=db.prepare('WITH answer('+columns+') AS ('+text+') SELECT * FROM answer');
      assert.deepEqual(plain(mine.rows,mine.ordered),plain(statement.all().map(row=>columns.map(c=>row[c])),mine.ordered),text);
    }
  }
});

test('A short task has new figures every time, one right answer and an honest explanation',()=>{
  const rand=seeded(77),number=text=>Number(text.replace(/\u00a0| /g,'').replace(',','.')),numbers=text=>text.match(/\d+(?:[ \u00a0]\d{3})*(?:,\d+)?/g).map(number);
  const near=(a,b,text)=>assert.ok(Math.abs(a-b)<=.0501,a+' '+b+' '+text);
  for(let level=0;level<7;level++)for(let k=0;k<2;k++){
    const seen=new Set();
    let previous;
    for(let n=0;n<60;n++){
      const q=Tools.drill(level,k,rand,previous),name='drill '+(level+1)+'.'+k+' '+q.text;
      previous=q;seen.add(JSON.stringify([q.sheet,q.base,q.table]));
      assert.ok(q.text&&q.hint&&q.why&&q.text.length<=75&&q.why.length<=130,name);
      assert.ok(!/undefined|NaN|Infinity/.test(JSON.stringify(q)),name);
      for(const text of words(q))glyphs(text);
      if(!q.line){
        assert.equal(new Set(q.items).size,3);assert.ok(q.items.includes(q.answer)&&!(q.answer in q.replies));
        // The conclusion about the cheapest client is the false one, the other two are true.
        const rows=q.table.rows.map(([who,...v])=>[who,...v.map(Number)]),dear=rows.reduce((a,b)=>a[1]/a[2]>b[1]/b[2]?a:b),many=rows.reduce((a,b)=>a[2]>b[2]?a:b),best=rows.reduce((a,b)=>a[3]/a[1]>b[3]/b[1]?a:b);
        assert.equal(q.answer,'Самые дешёвые клиенты: '+dear[0]);
        assert.ok(q.items.includes('Больше всего клиентов: '+many[0]));
        const last=q.items.find(v=>v.startsWith('Лучшая отдача'));assert.ok(last.includes(best[0]));near(numbers(last)[0],best[3]/best[1],last);
        continue;
      }
      assert.equal(Line.ways(q).length,1,name);
      Line.gaps(q.line).forEach((list,i)=>assert.deepEqual(Object.keys(q.replies[i]).sort(),list.slice(1).sort(),name));
      const got=Line.run(q,Line.right(q.line)),rows=got.rows||got.cells;
      if(level===0){const v=numbers(q.why);near(v[0]/v[1]*100,v[2],q.why);near(rows[0]*100,v[2],q.why);if(k){const rates=q.sheet.slice(1,4).map(r=>r[2]/r[1]*100);near(rates.reduce((a,b)=>a+b)/3,v[3],q.why);}}
      if(level===1&&!k)assert.equal(numbers(q.why).at(-1),rows[0],q.why);
      if(level===1&&k)assert.equal(numbers(q.why)[0],rows.filter(v=>v==='Да').length,q.why);
      if(level===3)assert.deepEqual(numbers(q.why).sort((a,b)=>a-b),rows.map(r=>r[1]).sort((a,b)=>a-b),q.why);
      if(level===4&&!k)for(const [source,money] of rows)assert.ok(q.why.replace(/\u00a0/g,' ').includes(source+' '+String(money).replace(/\B(?=\d{3}$)/,' ')),q.why);
      if(level===5&&k)assert.ok(rows.length===1&&q.why.startsWith(rows[0][0]),q.why);
      if(level===6){const [last,first,again,rise]=numbers(q.why);assert.equal(first,again);near((last-first)/first*100,rise,q.why);assert.deepEqual([first,last],[q.sheet[1][1],q.sheet[4][1]]);}
    }
    assert.ok(seen.size>=15,level+' '+k+' '+seen.size);
  }
});
test('The desk leads through the gaps, names the first slip and never takes an unfinished line',()=>{
  const q=Tools.task(0,1),s=new Sheet(q,seeded(9)),gaps=Line.gaps(q.line);
  assert.equal(s.way,'line');assert.equal(s.words.length,gaps.length);
  s.words.forEach((list,i)=>assert.deepEqual(list.slice().sort(),gaps[i].slice().sort()));
  assert.equal(s.submit(),undefined);assert.ok(s.waiting);
  const put=(gap,word)=>{assert.ok(s.open(gap));assert.ok(s.fill(s.words[gap].indexOf(word)));};
  gaps.forEach((list,i)=>put(i,list[i?0:1]));
  assert.equal(s.submit(),false);assert.equal(s.trap,q.replies[0][gaps[0][1]]);assert.ok(s.result.cells.length===4);
  s.again();assert.ok(s.waiting);assert.equal(s.gap,0);
  // Following the hint always ends with the right line.
  for(let i=0;s.next!=='check';i++){
    assert.ok(i<9);const [what,n]=s.next.split('-');
    assert.ok(what==='chip'?s.fill(Number(n)):s.open(Number(n)));
  }
  assert.equal(s.submit(),true);assert.equal(s.trap,'');assert.equal(s.fill(0),false);
});

test('A tool is learned from letters, a boss proves it, and an old save knows nothing about it',()=>{
  const s=Progress.migrate();
  assert.deepEqual(s.work,Array(7).fill(Array(5).fill(0)));assert.equal(Skills.advice(s,21),'locked');
  assert.equal(Progress.recordWork(s,0,0,true,NOTHING),false);assert.equal(s.work[0][0],0,'no desk, no letters');
  for(const n of [0,1,2]){Progress.recordWords(s,n,NOTHING);Progress.recordOwn(s,n,NOTHING);}
  Progress.recordWin(s,'ads',90,NOTHING);
  assert.equal(Skills.advice(s,21),'work');assert.equal(Skills.mark(s,21),0);
  assert.equal(Progress.recordWork(s,0,0,false,NOTHING),false);assert.equal(s.work[0][0],1);assert.equal(Skills.mark(s,21),1);
  // A better answer counts, a worse one does not take it away.
  Progress.recordWork(s,0,0,true,NOTHING);assert.equal(s.work[0][0],2);Progress.recordWork(s,0,0,false,NOTHING);assert.equal(s.work[0][0],2);
  assert.deepEqual([1,2,3,4].map(i=>Progress.recordWork(s,0,i,true,NOTHING)),[false,false,false,true]);
  assert.equal(Skills.mark(s,21),2);assert.equal(Skills.advice(s,21),'interview');assert.equal(Progress.recordWork(s,0,4,true,NOTHING),false);
  Progress.recordProof(s,[21],4,true,NOTHING);assert.equal(Skills.mark(s,21),3);assert.equal(Skills.advice(s,21),'review');
  assert.equal(Progress.recordWork(s,0,9,true,NOTHING),false);assert.equal(Progress.recordWork(s,7,0,true,NOTHING),false);
  // The marks survive a reload, and a tool cannot be claimed without its letters.
  let text;Progress.write(s,{setItem:(_,v)=>{text=v;}});
  const again=Progress.read({getItem:key=>key==='big-scary-boss-v2'?text:null});
  assert.deepEqual(again.work,s.work);assert.deepEqual(again.skills[21],s.skills[21]);
  const data=JSON.parse(text);data.work=[[9,-1,'x',2,1]];data.skills[22]={words:true,own:true};
  const fake=Progress.read({getItem:key=>key==='big-scary-boss-v2'?JSON.stringify(data):null});
  assert.deepEqual(fake.work[0],[0,0,0,2,1]);assert.equal(fake.skills[21].own,false);assert.equal(fake.skills[21].words,true);
  assert.deepEqual([fake.skills[22].words,fake.skills[22].own],[false,false]);
  // A save from before the letters keeps every mark and finds its letters unread.
  delete data.work;data.skills=data.skills.slice(0,21);
  const old=Progress.read({getItem:key=>key==='big-scary-boss-v2'?JSON.stringify(data):null});
  assert.equal(old.skills.length,28);assert.equal(old.skills[0].own,true);assert.equal(Skills.mark(old,21),0);assert.equal(Skills.advice(old,21),'work');
});
test('The next interview asks for one tool first, then for an older skill',()=>{
  const s=Progress.playtest(3);
  assert.deepEqual(s.work.map(row=>row.every(Boolean)),[true,true,false,false,false,false,false],'the newest desk is untouched');
  assert.deepEqual(Skills.unproven(s,3),[]);
  for(const n of [4,5,21,22])s.skills[n].proven=false;
  assert.deepEqual(Skills.unproven(s,3),[21,4]);
  // A rematch at the second company may ask for its own tool, an earlier boss knows nothing of it.
  s.skills[21].proven=true;assert.deepEqual(Skills.unproven(s,1),[22]);assert.deepEqual(Skills.unproven(s,0),[]);
  s.skills[21].proven=false;for(const n of [4,5])s.skills[n].proven=true;
  assert.deepEqual(Skills.unproven(s,3),[21,22]);
  const g=new Exam(companies,3,{random:seeded(3),past:Skills.unproven(s,3)});
  assert.deepEqual(g.sums,[9,10,11,21,22]);
  g.enter(1);g.advance();
  while(g.part===1){
    const {sheet}=g;
    if(sheet.way==='line')Line.right(sheet.task.line).forEach((word,i)=>{sheet.open(i);sheet.fill(sheet.words[i].indexOf(word));});
    else for(const c of sheet.task.path.replaceAll('M','1000')){const place='abcde'.indexOf(c),draft='yz'.indexOf(c);if(place>=0)sheet.insert(place);else if(draft>=0)sheet.insert(sheet.task.cards.length+draft);else sheet.press(c);}
    assert.equal(g.submit(),'solved');g.advance();
  }
  assert.deepEqual(g.proof,[9,10,11,21,22]);
});
test('The trial links have letters to show, a tool to repeat and lines for the résumé',()=>{
  const all=Progress.playtest();
  assert.ok(all.work.flat().every(v=>v===2));assert.ok(Skills.tools.every(({n})=>Skills.mark(all,n)===4));
  const s=Progress.playtest(2);Review.sample(s,companies,100);
  assert.deepEqual(Review.session(s,100).skills,[0,21]);
  Review.answer(s,21,true,100);assert.equal(s.skills[21].due,100+Review.pauses[2]);
  assert.deepEqual(Tools.resume([]),[]);
  assert.deepEqual(Tools.resume([0,2]),['Google Таблицы и Excel: суммы и доли, ВПР и сводные таблицы']);
  assert.deepEqual(Tools.resume([0,1,2,3,4,5,6]).map(row=>row.split(':')[0]),['Google Таблицы и Excel','SQL','Отчёты']);
  for(const row of Tools.resume([0,1,2,3,4,5,6]))glyphs(row);
});
