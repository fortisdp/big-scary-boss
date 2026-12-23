'use strict';

// Words for the sketches that follow every successful interview, and for the step
// after them. No drawing here, so the whole route can be checked without a browser.
const HiringStory=(()=>{
  const skills=typeof module!=='undefined'?require('./skills.js'):Skills;
  const bosses=['УСАЧ','КОТ','МАДАМ ВОРОНКА','АНАЛИТИК','БРОКЕР БЫК','ГРАФ ДЕНЬГУЛОВ','РОБОТ'];
  // The boss, the desk, the agency, what the hero has learned there. The first task stands
  // apart: its name and the lesson in it, with sums that the terms of this company explain.
  const texts={
    ads:['Вы приняты! Усы одобряют.','Твой первый стол. Ещё вчера на нём играли в пинг-понг.',
      'Отсюда твоя реклама расходится по всему городу.','CTR и CPC уже считаю в уме.'],
    social:['Мур-р. Вы приняты! Тунец по пятницам.','Новый стол, кольцевая лампа и сосед снизу. Он спит до обеда.',
      'Здесь знают каждого подписчика по имени. Или по кличке.','ER и NPS больше не пугают.'],
    funnel:['Карты не солгали. Вы приняты!','Свечи, карты, ноутбук. Шар подскажет, где теряются клиенты.',
      'Сюда заходят из любопытства, а выходят с покупкой.','Путь от TOFU до BOFU знаю наизусть.'],
    analytics:['Все цифры за вас. Вы приняты!','Тишина, два экрана и графики во всю стену.',
      'В этих башнях у каждого решения есть цифра.','LTV и CAC сходятся с первого раза.'],
    traffic:['Продано! То есть вы приняты!','Здесь всё движется. И графики, и часы, и ставки.',
      'Здесь покупают внимание за доли секунды.','В RTB и UTM ориентируюсь без подсказок.'],
    finance:['Вы приняты. Работа не высосет из вас все силы. Обещаю.','Свечи, гроссбух и сейф за спиной. Считать придётся точно.',
      'Банк, где каждая монета на счету. Даже ночью.','ROMI, EBITDA, OPEX. И ни капли страха.'],
    strategy:['Бип! Кандидат принят. Добро пожаловать на самый верх!','Кабинет с видом на Землю. Отсюда видно весь рынок.',
      'Эту башню ты видел ещё из автобуса. Теперь ты здесь работаешь.','Семь компаний позади. А ведь всё началось с одного клика.']
  };
  const tasks={
    ads:['плакат','Твой первый плакат. Кликов у OOH нет, зато его видит вся улица.'],
    social:['пост','Пост увидели 200 человек, отозвались 24. ER 12%, тунец заслужен.'],
    funnel:['течь в воронке','Вот где терялись клиенты: у самой кассы, на BOFU. Лишний шаг убран, течи больше нет.'],
    analytics:['отчёт','Клиент стоит 3000, а приносит 9000. LTV втрое больше CAC.'],
    traffic:['аукцион','В RTB хватило ставки на рубль выше, и показ твой.'],
    finance:['баланс','Маржа 900, маркетинг 300. ROMI 200%, граф растроган.'],
    strategy:['запуск','GTM расписан по минутам, MVP летит к первым клиентам.']
  };
  const ready='Думаю, теперь я готов переходить на следующий уровень.';
  const kinds=['hands','desk','house','work','later'];
  function shots(job,next){
    const [hello,desk,house,learned]=texts[job.id],[task,result]=tasks[job.id];
    return [
      [bosses[job.index],hello],
      [job.role+' · твоё рабочее место',desk],
      [job.company,house],
      ['Первая задача · '+task,result],
      ['Прошло время…',next?learned+' '+ready:learned]
    ].map(([title,text],i)=>({kind:kinds[i],title,text,duration:Math.max(2700+text.length*42,900+text.length*67)}));
  }
  // Where the road leads now. An imported save can hold gaps behind the current company.
  function goal(save,companies){
    const open=c=>!save.interviews[c.id].passed;
    return companies.find(c=>c.id===save.current&&open(c))||companies.find(open);
  }
  const count=n=>['','один урок','два урока','три урока','четыре урока','пять уроков'][n];
  // The note over a building that is not ready to receive the player yet.
  function advice(save,companies,job,status){
    const level='Уровень '+(job.index+1)+' · '+job.topic;
    if(status==='locked'){
      const first=goal(save,companies);
      return {level,text:'Сюда берут после уровня '+job.index+'. Сейчас твоя цель — '+first.company+'.',action:'Показать цель',target:first.index+1};
    }
    const left=save.lessons[job.id].filter(done=>!done).length,debts=skills.debts(save,job.index);
    if(debts.length)return {level,text:'До собеседования '+count(left+debts.length)+' у Мастера Ли. Начни с темы «'+companies[skills.list[debts[0]].level].topic+'», она не закончена.',action:'К наставнику',target:0};
    return {level,text:'Чтобы попасть на собеседование, '+(left===3?'пройди у Мастера Ли ':'осталось пройти у Мастера Ли ')+count(left)+' темы «'+job.topic+'».',action:'К наставнику',target:0};
  }
  return {shots,goal,advice,ready,bosses};
})();
if(typeof module!=='undefined')module.exports=HiringStory;
