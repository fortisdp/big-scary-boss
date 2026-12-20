'use strict';

// A short first commission. No career gate or lesson is awarded by this story.
const DayStory=(()=>{
  const steps=['bus','interview','offer','desk','tea','count','sign','return','orders','award','done','skip'];
  const ads=[
    [{name:'Кот',cost:120,clicks:12},{name:'Чайник',cost:80,clicks:4}],
    [{name:'Кот',cost:180,clicks:9},{name:'Чайник',cost:90,clicks:6}]
  ];
  const price=ad=>ad.cost/ad.clicks;
  const cheapest=pair=>price(pair[0])<price(pair[1])?0:1;
  const example={cost:90,clicks:6};
  const numbers=[10,15,30],letters=['P','K','C'],code='CPC';
  function restore(raw){
    if(!raw||!steps.includes(raw.step))return;
    const step=raw.step,trial=raw.trial===true;
    if(step==='desk'&&!trial)return;
    const typed=step==='sign'&&Number.isInteger(raw.typed)&&raw.typed>=0&&raw.typed<=code.length?raw.typed:0;
    return {step,trial,typed};
  }
  function pending(day){return !!day&&!['done','skip'].includes(day.step);}
  function earned(day){return day?.step==='award'||day?.step==='done';}
  const followUp={
    PPC:'Кота показали 2000 раз. При оплате за клик я плачу только за 12 переходов.',
    CPC:'Помнишь кота? 120 монет за 12 кликов. В среднем по 10 за клик.',
    CPM:'Тот же кот. За 2000 показов я отдал 120 монет. Тысяча показов обошлась в 60.',
    CPL:'Из 12 переходов пришли 3 заявки на дегустацию. 120 / 3 = 40 монет за заявку.',
    CPV:'Сняли ролик о чайнике. За 80 монет получили 40 просмотров. По 2 за просмотр.'
  };
  function exampleFor(day,l){
    if(earned(day)&&l.job.id==='ads'&&l.number===0&&followUp[l.code])return followUp[l.code];
    return l.term.example;
  }
  function options(day){
    switch(day.step){
      case 'interview':case 'return':return ['cat','pot'];
      case 'count':return numbers.map(String);
      case 'sign':if(day.typed<code.length)return letters;break;
      case 'orders':return ['yes','sales'];
      case 'award':return ['lesson','city'];
    }
    return ['next'];
  }
  // Each turn returns the next checkpoint or a hint. No clock on the first job.
  function turn(day,id){
    if(!pending(day)||!options(day).includes(id))return;
    const index=options(day).indexOf(id);
    const next=step=>({day:{...day,step,typed:0}});
    switch(day.step){
      case 'bus':return next('interview');
      case 'interview':return {day:{step:'offer',trial:index===cheapest(ads[0]),typed:0}};
      case 'offer':return next(day.trial?'desk':'tea');
      case 'desk':return next('tea');
      case 'tea':return next('count');
      case 'count':
        if(Number(id)!==price(example))return {hint:id+' × 6 = '+Number(id)*6+'. Нужно 90 монет. Попробуй ещё!'};
        return next('sign');
      case 'sign':
        if(day.typed===code.length)return next('return');
        if(id!==code[day.typed])return {hint:['Начни со слова Cost. Первая буква C.','Второе слово Per. Нажми P.','Click тоже начинается с C.'][day.typed]};
        return {day:{...day,typed:day.typed+1}};
      case 'return':
        if(index!==cheapest(ads[1]))return {hint:'У кота 180 / 9 = 20 за клик. А сколько у чайника? Раздели 90 на 6.'};
        return next('orders');
      case 'orders':
        if(id==='yes')return {hint:'Можно перейти по рекламе и уйти без покупки. Чего не хватает в отчёте?'};
        return next('award');
      case 'award':return next('done');
    }
  }
  return {restore,pending,earned,turn,options,ads,price,example,code,exampleFor};
})();
if(typeof module!=='undefined')module.exports=DayStory;
