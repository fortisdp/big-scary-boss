'use strict';

const DayStory=(()=>{
  const me='КАНДИДАТ',boss='BIG SCARY BOSS',li='МАСТЕР ЛИ',thought='ПРО СЕБЯ';
  // The last three shots are playable only after the lesson and its exercise.
  const shots=[
    [3,'','Новый город. Новая жизнь.'],
    [3,thought,'Первое собеседование. Только бы не опоздать…'],
    [2,me,'Три минуты!'],
    [2],
    [3,'','Пинг-Понг Медиа. Стажёр. 09:00'],
    [3,me,'Тук-тук… Можно?'],
    [2,'','В темноте загораются красные глаза.'],
    [3,boss,'Садитесь. Время — деньги.'],
    [2,boss,'Что такое CTR?'],
    [3,me,'Это… Click… Total… Работа?'],
    [3,boss,'Потратили 900, получили 30 кликов. Сколько стоит клик?'],
    [3,me,'Девятьсот… на тридцать… Тысяча?'],
    [2,boss,'СЛЕДУЮЩИЙ!'],
    [2],
    [4,thought,'Может, зря я сюда приехал…'],
    [3],
    [3],
    [4,li,'Плохой день? Садись ближе. Чай не спрашивает, кто ты. Он просто греет.'],
    [4,me,'Я приехал работать стажёром. Он спросил про CTR, про клики… и я всё провалил.'],
    [4,li,'Ты не провалил. Ты узнал, чего пока не знаешь. Всему можно научиться.'],
    [4,li,'Моей чайной нужна реклама. Поможешь мне, а я научу тебя всему, о чём спрашивают такие начальники.'],
    [2,li,'Начнём с простого. Что такое клик?'],
    [4,li,'Иди. И помни: он тоже когда-то был стажёром.'],
    [3],
    [3,boss,'А, опять вы? Ну, удивите меня.']
  ].map(([seconds,speaker='',text=''],i)=>({
    speaker,text,act:i<5?0:i<14?1:i<16?2:i<22?3:4,
    action:seconds*1000,duration:seconds*1000+(text?900+text.length*28:0)
  }));
  const acts=['Приезд','Собеседование','Улица','Чайная','Второй шанс'];
  const quiz=[
    ['Объявление чайной увидели 1000 раз. На него нажали 30 раз. Сколько кликов?',['1000','30','970'],1,
      'Клик — это нажатие на объявление. Считай только нажатия.',
      'Верно! 30 кликов из 1000 показов. Доля кликов, или CTR, равна 3%.'],
    ['Вспомни вопрос босса. Потратили 900 рублей, получили 30 кликов. Сколько стоит один клик?',['3 ₽','300 ₽','30 ₽'],2,
      'Раздели расходы на число кликов. Проверь себя, умножив ответ на 30.',
      '900 / 30 = 30 рублей за клик. Теперь у тебя есть ответ для босса!']
  ].map(([question,choices,answer,hint,success])=>({question,choices,answer,hint,success}));
  function restore(raw){
    if(!raw)return;
    const {step,index}=raw;
    if(step==='award'||step==='done')return {step:'done'};
    if(['skip','study','invited','city'].includes(step))return {step};
    if(step==='return'&&!Number.isInteger(index))return {step:'film',index:0};
    const ranges={film:[0,21],quiz:[0,quiz.length-1],return:[22,24]};
    if(Object.hasOwn(ranges,step)){
      const [min,max]=ranges[step];
      return {step,index:Number.isInteger(index)&&index>=min&&index<=max?index:min};
    }
    // Partial saves from the retired ad-selection story.
    if(['bus','interview','offer','desk','tea','count','sign','orders'].includes(step))
      return {step:'film',index:0};
  }
  const pending=d=>['film','study','quiz','return'].includes(d?.step);
  const invited=d=>['return','invited'].includes(d?.step);
  const earned=d=>invited(d)||d?.step==='done';
  function ready(save,job){
    return job.id==='ads'&&save.lessons.ads[0]&&['study','city','quiz'].includes(save.firstDay?.step);
  }
  function exercise(d,l){
    return ['study','city'].includes(d?.step)&&l.job.id==='ads'&&l.number===0;
  }
  const followUp={
    PPC:'Клик — это нажатие на объявление. Рекламу чайной увидели 1000 раз, нажали 30. При PPC платим за 30 кликов.',
    CPC:'Как в вопросе босса. Потратили 900 рублей на 30 кликов. Один клик обошёлся в 30 рублей.',
    CPM:'За 1000 показов рекламы чайной заплатили 900 рублей. CPM равен 900 рублям.',
    CPL:'Из 30 кликов получили 6 заявок на дегустацию. 900 / 6 = 150 рублей за заявку.',
    CPV:'Сняли ролик о чайнике. За 80 рублей получили 40 просмотров. По 2 рубля за просмотр.'
  };
  function exampleFor(d,l){
    if((exercise(d,l)||earned(d))&&l.job.id==='ads'&&!l.number&&followUp[l.code])return followUp[l.code];
    return l.term.example;
  }
  return {shots,acts,quiz,ready,restore,pending,invited,earned,exercise,exampleFor};
})();
if(typeof module!=='undefined')module.exports=DayStory;
