'use strict';

// Repetition of what is about to be forgotten. Every word and every skill waits longer
// after each success. The day is the player's own calendar day, and coming earlier or
// more often brings nothing.
const Review=(()=>{
  const pauses=[1,3,7,21,60],portion={words:5,skills:2};
  const today=(now=Date.now())=>Math.floor((now-new Date(now).getTimezoneOffset()*60000)/86400000);
  // The next box and day for one card.
  function moved([box,due],right,day){
    if(!right)return [0,day+pauses[0]];
    if(due>day)return [box,due];
    const next=Math.min(pauses.length-1,box+1);
    return [next,day+pauses[next]];
  }
  const learn=(save,codes,day)=>{for(const code of codes)save.deck[code]||=[0,day+pauses[0]];};
  // A skill joins with its first solved task.
  const start=(save,n,day)=>{Object.assign(save.skills[n],{box:0,due:day+pauses[0]});};
  // Lessons finished before this system existed return one a day, so nobody owes a hundred words.
  function adopt(save,staff,day){
    let k=0;
    staff.forEach((job,level)=>job.lessons.forEach((codes,i)=>{
      if(!save.skills[3*level+i].words||codes.every(code=>save.deck[code]))return;
      for(const code of codes)save.deck[code]||=[0,day+k];
      k++;
    }));
    return k;
  }
  // The trial links have a repetition to look at: something for today, the rest for later.
  function sample(save,staff,day){
    adopt(save,staff,day);
    // One of them is a tool from the first workplace.
    save.skills.forEach((row,n)=>{if(row.proven)row.due=[0,21].includes(n)?day:day+n;});
  }
  function answer(save,key,right,day){
    if(typeof key==='number'){
      const row=save.skills[key];
      if(row.own||row.proven)[row.box,row.due]=moved([row.box,row.due],right,day);
    }else if(save.deck[key])save.deck[key]=moved(save.deck[key],right,day);
  }
  // A sum solved for a boss: the first one starts the repetitions of this skill.
  function prove(save,list,day){
    for(const n of list){
      if(save.skills[n].due)answer(save,n,true,day);
      else start(save,n,day);
    }
  }
  // Everything that is due, the longest waiting first.
  function due(save,day){
    const words=Object.keys(save.deck).filter(code=>save.deck[code][1]<=day).sort((a,b)=>save.deck[a][1]-save.deck[b][1]);
    const skills=save.skills.flatMap((row,n)=>(row.own||row.proven)&&row.due<=day?[n]:[]).sort((a,b)=>save.skills[a].due-save.skills[b].due);
    return {words,skills};
  }
  // A few minutes are enough for one evening.
  function session(save,day){
    const {words,skills}=due(save,day);
    return {words:words.slice(0,portion.words),skills:skills.slice(0,portion.skills)};
  }
  // In how many days the next card comes back. Undefined while there is nothing to repeat.
  function wait(save,day){
    const days=[...Object.values(save.deck).map(card=>card[1]),...save.skills.filter(row=>row.own||row.proven).map(row=>row.due)];
    return days.length?Math.max(0,Math.min(...days)-day):undefined;
  }
  return {pauses,portion,today,learn,start,adopt,sample,answer,prove,due,session,wait};
})();
if(typeof module!=='undefined')module.exports=Review;
