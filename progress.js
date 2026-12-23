'use strict';
const Progress=(()=>{
  const day=typeof module!=='undefined'?require('./first-day.js'):DayStory;
  const ids=['ads','social','funnel','analytics','traffic','finance','strategy'];
  const key='big-scary-boss-v2';
  // A lesson is finished when its words are known and the player's own task is solved.
  function skill(save,id){
    const lessons=save.lessons[id];
    return {level:lessons.filter(Boolean).length,required:lessons.length};
  }
  function status(save,id){
    const n=ids.indexOf(id);
    if(n<0)return 'locked';
    if(save.interviews[id].passed)return 'passed';
    // A migrated later pass also opens the skipped districts.
    if(n&&!ids.slice(n-1).some(k=>save.interviews[k].passed))return 'locked';
    if(id==='ads'&&day.invited(save.firstDay)&&save.lessons.ads[0])return 'interview';
    const {level,required}=skill(save,id);
    return level===required?'interview':'lessons';
  }
  function restore(data){
    const save={lessons:{},interviews:{},current:ids[0]};
    for(const id of ids){
      const old=data?.interviews?.[id],passed=old?.passed===true;
      const acc=old?.bestAccuracy;
      save.interviews[id]={passed,bestAccuracy:passed&&Number.isFinite(acc)&&acc>=0&&acc<=100?acc:0};
      // The story invitation allows an early interview, not free lesson credits.
      const invited=id==='ads'&&day.invited(data?.firstDay)&&data?.lessons?.ads?.[0]===true;
      save.lessons[id]=[0,1,2].map(i=>passed&&!invited||data?.lessons?.[id]?.[i]===true);
    }
    // Three rooms, then the same rooms on their second and third step.
    save.practice=Array.from({length:9},(_,i)=>{
      const row=data?.practice?.[i];
      const value=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max?n:0;
      return {best:value(row?.best,5),score:value(row?.score,500),runs:value(row?.runs,Number.MAX_SAFE_INTEGER)};
    });
    const whole=(n,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=0&&n<=max?n:0;
    // Five letters at each workplace: 0 is unread, 1 is solved, 2 is solved at the first attempt.
    save.work=ids.map((_,level)=>Array.from({length:5},(_,i)=>whole(data?.work?.[level]?.[i],2)));
    // Three tasks from an empty page at each workplace, the marks are the same.
    save.solo=ids.map((_,level)=>Array.from({length:3},(_,i)=>whole(data?.solo?.[level]?.[i],2)));
    // Marks of the twenty-one skills and then of the seven tools. An old save knows only
    // finished lessons, their own tasks and proofs are still ahead, but nothing that was
    // open closes again. A tool is learned from the letters.
    save.skills=Array.from({length:28},(_,n)=>{
      const row=data?.skills?.[n],mail=save.work[n-21],done=mail?mail.some(Boolean):save.lessons[ids[Math.floor(n/3)]][n%3];
      return {words:done||!mail&&row?.words===true,own:mail?mail.every(Boolean):row?.own===true,proven:row?.proven===true,box:whole(row?.box,4),due:whole(row?.due)};
    });
    // Cases of the interviews: 0 is new, 1 was solved with mistakes, 2 without them.
    save.cases=Array.from({length:21},(_,n)=>whole(data?.cases?.[n],2));
    // The box of every learned word and the day it comes back.
    save.deck={};
    for(const [code,card] of Object.entries(data?.deck??{}).slice(0,200))
      if(/^\w{2,7}$/.test(code)&&Array.isArray(card))save.deck[code]=[whole(card[0],4),whole(card[1])];
    // Finished advertising campaigns: how many weeks, the first and the last result, the ad itself.
    save.ads=Array.from({length:3},(_,i)=>{
      const row=data?.ads?.[i],pair=v=>[whole(v?.[0],9999),whole(v?.[1],999999)],line=(v,n)=>typeof v==='string'?v.slice(0,n):'';
      return whole(row?.weeks,999)?{weeks:row.weeks,first:pair(row.first),last:pair(row.last),title:line(row.title,56),text:line(row.text,81)}:null;
    });
    // Investigations: 0 is new, 1 has been read to the end, 2 was solved at the first attempt.
    for(const shelf of ['inquiry','archive'])
      save[shelf]=Array.from({length:6},(_,i)=>[1,2].includes(data?.[shelf]?.[i])?data[shelf][i]:0);
    const checkpoint=day.restore(data?.firstDay);
    if(checkpoint){
      // A corrupt checkpoint must not skip the first lesson.
      save.firstDay=!save.lessons.ads[0]&&(day.invited(checkpoint)||checkpoint.step==='quiz')?
        {step:'study'}:checkpoint;
    }
    save.current=ids.filter(id=>status(save,id)!=='locked').at(-1);
    return save;
  }
  // Use the same lesson and rank rules as a completed campaign, without reading a real save.
  // `last` stops it after that many interviews, when the newest workplace is still untouched.
  function playtest(last){
    const count=last??ids.length,shifts=last===undefined?count:Math.max(0,count-1);
    const interviews=Object.fromEntries(ids.slice(0,count).map(id=>[id,{passed:true,bestAccuracy:100}]));
    const row={own:true,proven:true,box:count===ids.length?2:1},skills=[...Array(3*count).fill(row)];
    for(let level=0;level<shifts;level++)skills[21+level]=row;
    return {...restore({interviews,skills,cases:Array(3*count).fill(2),work:Array(shifts).fill(Array(5).fill(2)),solo:last===undefined?Array(shifts).fill(Array(3).fill(2)):[],ads:last===undefined?shown:[]}),playtest:true};
  }
  const shown=[[11,6278,16,6438,'Торт на заказ от 2 500 ₽ за два дня'],[16,4907,18,3121,'Ремонт велосипедов за один день'],[5,14684,7,10480,'Английский для взрослых онлайн']].map(([a,b,c,d,title])=>({weeks:2,first:[a,b],last:[c,d],title,text:''}));
  // The finished trial campaign has every step and case open to look at.
  const complete=save=>!!save.playtest&&ids.every(id=>save.interviews[id].passed);
  function migrate(v1){
    const interviews={};
    if(Array.isArray(v1))['ads','social','analytics'].forEach((id,i)=>interviews[id]={passed:v1[i]===15});
    return restore({interviews});
  }
  function write(save,storage){
    if(save.playtest)return;
    try{(storage??localStorage).setItem(key,JSON.stringify(save));}catch{}
  }
  function read(storage){
    const get=k=>{try{return JSON.parse((storage??localStorage).getItem(k));}catch{return null;}};
    const data=get(key);
    if(data?.lessons&&data?.interviews)return restore(data);
    const save=migrate(get('big-scary-boss-v1'));
    write(save,storage);
    return save;
  }
  function recordDay(save,checkpoint,storage){
    const next=day.restore(checkpoint);
    if(!next||day.earned(save.firstDay)&&!day.earned(next))return;
    save.firstDay=next;write(save,storage);
  }
  // On the first day the words close the lesson, the exercise with Li stands for the own task.
  function recordLesson(save,id,i,storage){
    if(status(save,id)==='locked'||![0,1,2].includes(i))return;
    save.lessons[id][i]=save.skills[3*ids.indexOf(id)+i].words=true;write(save,storage);
  }
  const open=(save,n)=>n in ids.flatMap(()=>[0,1,2])&&status(save,ids[Math.floor(n/3)])!=='locked';
  function recordWords(save,n,storage){
    if(!open(save,n))return false;
    const row=save.skills[n],fresh=!row.words;
    row.words=true;write(save,storage);
    return fresh;
  }
  // The own task of a lesson, solved without help. It closes the lesson.
  function recordOwn(save,n,storage){
    if(!open(save,n)||!save.skills[n].words)return false;
    const row=save.skills[n],fresh=!row.own;
    row.own=save.lessons[ids[Math.floor(n/3)]][n%3]=true;
    write(save,storage);
    return fresh;
  }
  // A solved letter. The answer is true when it has just closed the whole set.
  function recordWork(save,level,i,clean,storage){
    const mail=save.work[level],row=save.skills[21+level];
    if(!mail||!(i in mail)||!save.interviews[ids[level]].passed)return false;
    mail[i]=Math.max(mail[i],clean?2:1);
    const fresh=!row.own&&mail.every(Boolean);
    row.words=true;row.own||=fresh;write(save,storage);
    return fresh;
  }
  // A task written from an empty page. It waits until all letters of the company are solved.
  function recordSolo(save,level,i,clean,storage){
    const row=save.solo[level];
    if(!row||!(i in row)||!save.skills[21+level].own)return false;
    const fresh=!row.every(Boolean);
    row[i]=Math.max(row[i],clean?2:1);write(save,storage);
    return fresh&&row.every(Boolean);
  }
  // A campaign counts when its week has reached the goal. A repeat never spoils a better one.
  function recordAds(save,i,result,storage){
    if(!(i in save.ads)||!result?.weeks)return false;
    const old=save.ads[i];
    if(!old||result.weeks<=old.weeks)save.ads[i]=result;
    write(save,storage);
    return !old;
  }
  // Skills a boss has seen at work, and the case of that interview.
  function recordProof(save,skills,study,clean,storage){
    for(const n of skills)if(save.skills[n])save.skills[n].proven=true;
    if(study in save.cases)save.cases[study]=Math.max(save.cases[study],clean?2:1);
    write(save,storage);
  }
  function recordWin(save,id,accuracy,storage){
    if(!['interview','passed'].includes(status(save,id)))return;
    const row=save.interviews[id];
    row.passed=true;row.bestAccuracy=Math.max(row.bestAccuracy,accuracy);
    save.current=restore(save).current;write(save,storage);
  }
  function recordPractice(save,id,count,score,storage){
    if(!Number.isInteger(id)||!save.practice[id]||!Number.isInteger(count)||count<0||count>5||
      !Number.isInteger(score)||score<0||score>500)return;
    const row=save.practice[id];
    row.best=Math.max(row.best,count);row.score=Math.max(row.score,score);row.runs++;
    write(save,storage);
  }
  // Only the first attempt counts, because the answer is known after it.
  function recordCase(save,shelf,k,solved,storage){
    const row=save[shelf];
    if(row[k]!==0||k&&!row[k-1]&&!complete(save))return false;
    row[k]=solved?2:1;write(save,storage);
    return true;
  }
  return {complete,restore,recordCase,recordDay,recordPractice,ids,skill,status,migrate,read,write,playtest,recordWin,recordLesson,recordWords,recordOwn,recordWork,recordSolo,recordAds,recordProof};
})();
if(typeof module!=='undefined')module.exports=Progress;
