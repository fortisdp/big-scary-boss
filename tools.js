'use strict';

// Seven tools a marketer works with every day, one for each company: spreadsheets, then a
// database, then a report. Each has a shift of five letters and short tasks for later.
const Tools=(()=>{
  const node=typeof module!=='undefined';
  const files=node?['sheets','queries','reports'].map(name=>require('./work-'+name+'.js')):[WorkSheets,WorkQueries,WorkReports];
  const drills=node?require('./work-drills.js'):WorkDrills;
  const list=files.flat().map((shift,level)=>({...shift,level}));
  // The answers of a task stand in a random order, the first one in the file is right.
  function shuffled(items,rand){
    const a=items.slice();
    for(let i=a.length-1;i>0;i--){const k=Math.floor(rand()*(i+1));[a[i],a[k]]=[a[k],a[i]];}
    return a;
  }
  const choice=({items,replies,...rest},rand)=>({...rest,items:shuffled(items,rand),answer:items[0],replies:{[items[1]]:replies[0],[items[2]]:replies[1]}});
  // One letter of a shift as a task for the desk. The tip repeats what the letter has taught.
  function task(level,i,rand=Math.random){
    const q=list[level].tasks[i],hint=q.learn[1];
    return q.line?{...q,hint}:{...choice(q,rand),hint};
  }
  // The question after the numbers: what to do with them.
  const verdict=(level,i,rand=Math.random)=>{const {next,table}=list[level].tasks[i];return next&&{...choice(next,rand),...table&&{table}};};
  const drill=(level,k,rand,previous)=>drills.build(level,k,rand,previous);
  // What the résumé says about the finished shifts.
  const skills=['суммы и доли','СЧЁТЕСЛИ, СУММЕСЛИ, ЕСЛИ','ВПР и сводные таблицы','выборка и сортировка','группировка и чистка данных','JOIN, CAC и LTV по каналам','график, вывод и совет, проверка после ИИ'];
  function resume(levels){
    const line=(name,from,to)=>{const own=levels.filter(l=>l>=from&&l<=to).map(l=>skills[l]);return own.length?[name+': '+own.join(', ')]:[];};
    return [...line('Google Таблицы и Excel',0,2),...line('SQL',3,5),...line('Отчёты',6,6)];
  }
  return {list,task,verdict,drill,resume};
})();
if(typeof module!=='undefined')module.exports=Tools;
