'use strict';

// One entry = abbreviation, English expansion, original Russian interview question.
// Each floor is sorted by the number of letters the player must actually type.
const courses = [
  ['Реклама', [
    ['PPC','Pay Per Click','За показы ноль. Платим за клики. Что за модель?'],
    ['CPC','Cost Per Click','Бюджет делю на клики. Что получу?'],
    ['CPM','Cost Per Mille','Как рекламщики называют цену тысячи показов?'],
    ['CPL','Cost Per Lead','Почём один лид? Назовите метрику.'],
    ['CPV','Cost Per View','Платим за просмотр ролика. Как назвать его цену?'],
    ['CPI','Cost Per Install','Сколько стоит одна установка приложения?'],
    ['CPA','Cost Per Action','Цена целевого действия. Как развернуть эти буквы?'],
    ['CPE','Cost Per Engagement','Как измерить цену реакции на рекламу?'],
    ['CTA','Call To Action','Как зовут призыв нажать на кнопку?'],
    ['OOH','Out Of Home','Как называют рекламу вне дома?'],
    ['CTR','Click Through Rate','Клики делю на показы. Что за доля?'],
    ['PR','Public Relations','Кто тут отвечает за связи с общественностью?'],
    ['B2B','Business To Business','Наши клиенты тоже фирмы. Какая модель?'],
    ['B2C','Business To Consumer','Продаём сразу потребителю. Что за модель?'],
    ['SMM','Social Media Marketing','Как называется маркетинг в соцсетях?']
  ]],
  ['Аудитория', [
    ['DM','Direct Message','Как зовут личное сообщение в соцсети?'],
    ['WOM','Word Of Mouth','Как англичане называют сарафанное радио?'],
    ['UI','User Interface','Кнопки, меню, иконки. Как называется интерфейс?'],
    ['UX','User Experience','Сайтом удобно пользоваться? Что мы оцениваем?'],
    ['CX','Customer Experience','От рекламы до поддержки. Чей опыт изучаем?'],
    ['OR','Open Rate','Как зовут долю открытых писем?'],
    ['ER','Engagement Rate','Лайки и репосты. Как зовут уровень вовлечения?'],
    ['CTOR','Click To Open Rate','Как назвать долю кликов среди открывших письмо?'],
    ['UGC','User Generated Content','Посты сделали клиенты. Что за контент?'],
    ['NPS','Net Promoter Score','Посоветуют ли нас друзьям? Что за индекс?'],
    ['DAU','Daily Active Users','Как зовут число активных за день?'],
    ['WAU','Weekly Active Users','А если считать активных за неделю?'],
    ['MAU','Monthly Active Users','Как обозначить активных за месяц?'],
    ['ESP','Email Service Provider','Кто обеспечивает отправку рассылок?'],
    ['CRM','Customer Relationship Management','Как называют управление отношениями с клиентами?']
  ]],
  ['Аналитика', [
    ['CR','Conversion Rate','Купили 3 из 100 гостей. Как зовут эти 3%?'],
    ['AOV','Average Order Value','Выручку делю на число заказов. Что это?'],
    ['ROI','Return On Investment','Как назвать отдачу от инвестиций?'],
    ['ROAS','Return On Ad Spend','Сколько выручки принёс рубль рекламы?'],
    ['LTV','Lifetime Value','Сколько клиент принесёт за всё время?'],
    ['CAC','Customer Acquisition Cost','Сколько стоит привлечь одного клиента?'],
    ['CLV','Customer Lifetime Value','Как назвать ценность клиента за весь срок?'],
    ['ARPU','Average Revenue Per User','Какая у нас средняя выручка на пользователя?'],
    ['ARPA','Average Revenue Per Account','А как назвать среднюю выручку на аккаунт?'],
    ['MRR','Monthly Recurring Revenue','Подписки дают выручку каждый месяц. Что за метрика?'],
    ['ARR','Annual Recurring Revenue','Как зовут регулярную выручку за год?'],
    ['ACV','Annual Contract Value','Сколько стоит контракт в расчёте на год?'],
    ['KPI','Key Performance Indicator','По какому ключевому показателю судить об успехе?'],
    ['CRO','Conversion Rate Optimization','Тестируем кнопки ради роста конверсии. Что делаем?'],
    ['NRR','Net Revenue Retention','Как зовут чистое удержание выручки?']
  ]],
  ['Стратегия', [
    ['GTM','Go To Market','Нужен план выхода на рынок. Как его зовут?'],
    ['SEO','Search Engine Optimization','Как назвать оптимизацию для поисковиков?'],
    ['SEM','Search Engine Marketing','Как зовут маркетинг в поисковых системах?'],
    ['SERP','Search Engine Results Page','Где мы видим результаты поиска? Назовите страницу.'],
    ['ASO','App Store Optimization','Как продвинуть приложение в поиске магазина?'],
    ['CMS','Content Management System','В какой системе мы управляем контентом?'],
    ['ICP','Ideal Customer Profile','Кому мы подходим идеально? Что за профиль?'],
    ['USP','Unique Selling Proposition','Почему купят у нас? Назовите уникальное предложение.'],
    ['SQL','Sales Qualified Lead','Отдел продаж одобрил лид. Какой у него статус?'],
    ['MQL','Marketing Qualified Lead','Лид прошёл отбор маркетологов. Что за статус?'],
    ['ABM','Account Based Marketing','Маркетинг для конкретных компаний. Что за подход?'],
    ['TAM','Total Addressable Market','Как назвать весь потенциальный рынок?'],
    ['PLG','Product Led Growth','Продукт сам приводит клиентов. Что за модель роста?'],
    ['CDP','Customer Data Platform','Что за платформа объединяет данные клиентов?'],
    ['AIDA','Attention Interest Desire Action','Какие четыре шага ведут от внимания к действию?']
  ]]
];
const bossName='BIG SCARY BOSS';
const lettersOnly = phrase => phrase.replaceAll(' ','');
const interviews=courses.map(([topic,entries])=>({
  topic, name:bossName,
  questions:entries.map(([code,phrase,clue])=>({
    code, clue, words:phrase.split(' ').map(w=>w.length), letters:lettersOnly(phrase).toUpperCase()
  })).sort((a,b)=>a.letters.length-b.letters.length)
}));
const streakStep=6;
const limit=3;
// Reading / recall time, then two letters a second and a beat between words.
function answerSeconds(question,touch=false){
  return Math.ceil(7+question.letters.length*(touch?.68:.5)+(question.words.length-1)*.5);
}
const keyboardRows=['qwertyuiop','asdfghjkl','zxcvbnm'];
function letterFor(key) {
  const letter=key.toLowerCase();
  const pos='йцукенгшщзфывапролдячсмить'.indexOf(letter);
  return pos<0?letter:keyboardRows.join('')[pos];
}

class Interview {
  constructor(id=0,index=0,touch=false) {
    this.id=id;
    this.job=interviews[id];
    this.index=index;
    this.pos=this.streak=this.best=this.hits=this.errors=this.mood=0;
    this.touch=touch;
    this.score=this.chain=this.bestChain=this.cleanCount=0;
    this.phase='typing';
    this.beginQuestion();
  }
  beginQuestion(){
    this.pos=0;
    this.timeLeft=this.duration=answerSeconds(this.question,this.touch)*1000;
    this.overtime=false;
    this.clean=true;
    this.award=null;
  }
  get question() {return this.job.questions[this.index];}
  get length() {return this.question.letters.length;}
  get progress() {return this.index+Number(['hired','correct'].includes(this.phase));}
  get accuracy(){return Math.round(100*this.hits/Math.max(1,this.hits+this.errors));}
  get speed(){return this.overtime?1:1+Math.ceil(this.timeLeft*10/this.duration)/10;}
  get seconds(){return Math.ceil(this.timeLeft/1000);}
  get fraction(){return this.timeLeft/(this.overtime?5000:this.duration);}
  get chainFactor(){return 1+Math.min(4,Math.max(0,this.chain-1))*.25;}
  fault(reason){
    this.errors++;this.streak=this.chain=0;this.clean=false;this.mood--;
    if(this.mood<=-limit){this.phase='fired';return 'fired';}
    return reason;
  }
  tick(ms){
    if(this.phase!=='typing'||!(ms>0))return;
    this.timeLeft-=ms;
    let event;
    while(this.timeLeft<=0){
      this.overtime=true;
      event=this.fault('timeout');
      if(event==='fired'){this.timeLeft=0;break;}
      this.timeLeft+=5000;
    }
    return event;
  }
  reward(){
    if(this.clean){this.cleanCount++;this.chain++;}
    this.bestChain=Math.max(this.bestChain,this.chain);
    const base=this.clean?150:100, speed=this.speed, factor=this.chainFactor;
    const points=Math.round(base*speed*factor);
    this.award={base,speed,factor,points};
    this.score+=points;
  }
  // The renderer, touch keyboard and accessibility layer see only the earned prefix.
  get revealed(){return this.question.letters.slice(0,this.pos);}
  advance(){
    if(this.phase!=='correct')return;
    this.phase='typing';this.index++;this.beginQuestion();
  }
  type(key){
    if(this.phase!=='typing'||key.length!==1||key===' '||key==='-')return;
    if(letterFor(key)!==this.question.letters[this.pos].toLowerCase()){
      return this.fault('miss');
    }
    this.pos++;this.hits++;this.best=Math.max(this.best,++this.streak);
    const bonus=this.streak%streakStep===0;
    if(bonus)this.mood=Math.min(limit,this.mood+1);
    if(this.pos===this.length){
      this.reward();
      this.phase=this.index===this.job.questions.length-1?'hired':'correct';
      return this.phase;
    }
    return bonus?'bonus':'hit';
  }
}
if(typeof module!=='undefined') module.exports={Interview,interviews,letterFor,answerSeconds};
