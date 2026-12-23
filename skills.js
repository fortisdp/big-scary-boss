'use strict';

// Twenty-one skills, one for every lesson, and seven tools, one for every workplace. A mark
// is never given for time in the game: first the words are learned, then the player's own
// task is solved, then a boss has seen it at an interview, and at last it is still there
// weeks later. A tool starts with a letter at work instead of a lesson.
const Skills=(()=>{
  const node=typeof module!=='undefined';
  const progress=node?require('./progress.js'):Progress,kit=node?require('./tools.js'):Tools;
  // The title of a skill and what its owner is able to do.
  const list=[
    ['Цена шага','считать, во что обходится показ, клик, заявка и гость'],
    ['Цена цели','сравнивать рекламу по тому действию, ради которого она запущена'],
    ['Путь до заказа','считать путь от показов до заказов и обратно'],
    ['Цена неудобства','переводить жалобы гостей в деньги'],
    ['Письма и отзывы','оценивать рассылку, посты и отзывы в цифрах'],
    ['Живая база','отличать рост регистраций от роста живой аудитории'],
    ['Слабое место','находить шаг, на котором воронка теряет больше всего'],
    ['Качество заявок','считать от плана продаж назад, до заявок и бюджета'],
    ['Возврат клиентов','считать удержание и пользу от возврата клиентов'],
    ['Отдача рекламы','проверять, приносит ли реклама прибыль, а не только выручку'],
    ['Ценность клиента','считать LTV, CAC и срок, за который клиент окупится'],
    ['Тест или случай','планировать A/B-тест и отличать победу от случайности'],
    ['Откуда пришли','находить заказы, которые каналы посчитали дважды'],
    ['Предел ставки','считать, сколько можно платить за показ на аукционе'],
    ['Чистый прирост','отделять заказы от рекламы от тех, что были бы и так'],
    ['Путь к прибыли','проходить путь от оборота до прибыли и считать ROMI'],
    ['Честное сравнение','сравнивать периоды с учётом сезона, цен и плана'],
    ['Выход в ноль','считать, сколько нужно продать, чтобы не уйти в минус'],
    ['Размер рынка','оценивать рынок и долю, которую реально занять'],
    ['Цена гипотезы','сравнивать идеи по шансу, выигрышу и цене проверки'],
    ['Бюджет и риск','делить бюджет между каналами и держать запас']
  ].map(([title,can],n)=>({n,title,can,level:Math.floor(n/3),lesson:n%3}));
  const tool=level=>list.length+level;
  const tools=kit.list.map(({title,can,tool:name},level)=>({n:tool(level),title,can,level,tool:name})),all=[...list,...tools];
  const marks=['Впереди','Знакомо','Получается','Доказано','Закреплено'];
  const at=(level,lesson)=>3*level+lesson;
  // The skill a term belongs to, in the order of the course.
  const home=(staff,code)=>{
    const level=staff.findIndex(job=>job.lessons.flat().includes(code));
    return level<0?-1:at(level,staff[level].lessons.findIndex(row=>row.includes(code)));
  };
  // Two calm repetitions after the interview are enough for the last mark.
  function mark(save,n){
    const {words,own,proven,box}=save.skills[n];
    return proven?box>=2?4:3:own?2:words?1:0;
  }
  const count=(save,least)=>all.filter(({n})=>mark(save,n)>=least).length;
  // How much of the game is done, in per cent. The three tasks from an empty page weigh as
  // much as one skill at every company, and so does a campaign. A job needs more than this, the page «План» says what.
  const ready=save=>Math.floor((all.reduce((sum,{n})=>sum+mark(save,n)/4,0)+save.solo.reduce((sum,row)=>sum+row.filter(Boolean).length/row.length,0)+save.ads.filter(Boolean).length)/(all.length+save.solo.length+save.ads.length)*100);
  // The part of a lesson the player is at.
  const station=(save,n)=>!save.skills[n].words?'words':!save.lessons[progress.ids[list[n].level]][list[n].lesson]?'task':'';
  const state=(save,level)=>progress.status(save,progress.ids[level]);
  // The invitation of the first day leaves two lessons behind. They return one at a time,
  // the second lesson on the way to the next company, the third on the way to the one after.
  const debts=(save,level)=>list.filter(({n,level:l,lesson:i})=>l<level&&i<=level-l&&state(save,l)==='passed'&&station(save,n)).map(({n})=>n);
  // The lesson that comes next: in a given chapter or on the way to the current goal.
  function lesson(save,level){
    const first=rows=>rows.find(({n,level:l})=>state(save,l)!=='locked'&&station(save,n))?.n??-1;
    if(level!==undefined)return first(list.slice(3*level,3*level+3));
    const goal=progress.ids.indexOf(save.current),[debt]=debts(save,goal),own=lesson(save,goal);
    return debt??(own<0&&state(save,goal)==='passed'?first(list):own);
  }
  // What no boss has seen at work yet: one tool first, then the skills of earlier companies.
  // The next interview asks for two of them. A rematch may ask for the tool of its own office.
  function unproven(save,level){
    const [first,...rest]=tools.filter(({n,level:l})=>l<=level&&save.skills[n].own&&!save.skills[n].proven);
    const old=list.filter(({n,level:l})=>l<level&&save.skills[n].own&&!save.skills[n].proven);
    return [first,...old,...rest].filter(Boolean).slice(0,2).map(({n})=>n);
  }
  // What to do with a skill next: a lesson, a workplace, an interview, a repetition or nothing yet.
  function advice(save,n){
    const now=state(save,all[n].level);
    if(n>=list.length){
      if(now!=='passed')return 'locked';
      if(!save.skills[n].own)return 'work';
    }else if(now==='locked')return 'locked';
    else if(station(save,n))return 'lesson';
    if(!save.skills[n].proven)return now==='lessons'?'chapter':'interview';
    return save.skills[n].box>=2?'done':'review';
  }
  return {list,tools,all,tool,marks,at,home,mark,count,ready,station,debts,lesson,unproven,advice};
})();
if(typeof module!=='undefined')module.exports=Skills;
