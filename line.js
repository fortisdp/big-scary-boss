'use strict';

// A line of work with gaps: a formula, a query, a pivot table or the plan of a report.
// In a task the gap is written as [right|wrong|wrong]. The filled line is counted for real
// and the answer is compared with the answer of the right line, not with its words.
const Line=(()=>{
  const node=typeof module!=='undefined';
  const cells=node?require('./cells.js'):Cells,query=node?require('./query.js'):Query;
  // The line as pieces of text and numbered gaps.
  function split(line){
    let n=0;
    return line.split(/(\[[^\]]+\])/).filter(Boolean).map(s=>s[0]==='['&&s.includes('|')?{gap:n++,options:s.slice(1,-1).split('|')}:{text:s});
  }
  const gaps=line=>split(line).filter(p=>p.options).map(p=>p.options);
  const right=line=>gaps(line).map(list=>list[0]);
  const write=(line,picks)=>split(line).map(p=>p.options?picks[p.gap]:p.text).join('');
  // «Строки: Источник» of a pivot table or a report as a record.
  const fields=text=>Object.fromEntries(text.split('\n').map(row=>{const i=row.indexOf(': ');return [row.slice(0,i),row.slice(i+2)];}));
  // What the line gives: cells of the sheet, a table, the plan of a report or an error.
  function run(q,picks){
    const text=write(q.line,picks);
    if(q.base){
      const {error,columns,rows,ordered}=query.ask(text,q.base);
      return error?{error}:{heads:columns,rows,ordered};
    }
    if(q.kind==='pivot'){
      const f=fields(text);
      return cells.pivot(q.sheet,{row:f['Строки'],column:f['Столбцы']==='пусто'?'':f['Столбцы'],value:f['Значения'],way:f['Считать']});
    }
    if(q.kind==='report')return {plan:fields(text)};
    return {cells:cells.fill(text,q.sheet,q.target)};
  }
  const plain=v=>typeof v==='number'?Number(v.toPrecision(9)):v;
  // The order of rows matters only when the right query asks for it.
  function same(a,b){
    if(a.error||b.error)return a.error===b.error;
    if(a.plan||a.cells)return JSON.stringify(a.plan||a.cells.map(plain))===JSON.stringify(b.plan||b.cells.map(plain));
    const text=({rows,total})=>{const list=[...rows,...total?[total]:[]].map(r=>JSON.stringify(r.map(plain)));return JSON.stringify(b.ordered?list:list.sort());};
    return text(a)===text(b);
  }
  const good=(q,picks)=>same(run(q,picks),run(q,right(q.line)));
  // The first gap whose change alone would not hurt is fine. The rest is what went wrong.
  const wrong=(q,picks)=>right(q.line).findIndex((v,i)=>v!==picks[i]);
  // Every way to fill the gaps, and those of them that give the right answer.
  const every=q=>gaps(q.line).reduce((rows,list)=>rows.flatMap(r=>list.map(v=>[...r,v])),[[]]);
  const ways=q=>every(q).filter(picks=>good(q,picks));
  return {split,gaps,right,write,fields,run,same,good,wrong,every,ways};
})();
if(typeof module!=='undefined')module.exports=Line;
