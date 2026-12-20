'use strict';

// One short, untimed shift. The game never needs a network connection.
const Practice=(()=>{
  const rooms=[
    {title:'Дом метрик',task:'Выбор показателя',color:'#98efa5',instruction:'Выбери метрику, которая отвечает на вопрос Ли.'},
    {title:'Счётная палата',task:'Расчёт показателей',color:'#ffbe65',instruction:'Посчитай ответ и введи число. Единицы уже указаны.'},
    {title:'Бюро графиков',task:'Анализ графиков',color:'#78dffc',instruction:'Отметь день на графике или выбери вывод по данным.'}
  ];
  const days=['Пн','Вт','Ср','Чт','Пт'];
  function status(save,k){
    if(!k||(save.playtest&&!save.preview)||save.interviews.ads.passed||save.lessons.ads.filter(Boolean).length>=k||
      save.practice[k-1].best>=3||save.practice[k].runs)return 'training';
    return 'locked';
  }
  function info(save,k){
    const a=rooms[k],state=status(save,k),r=save.practice[k],locked=state==='locked';
    return {practice:k,title:a.title,grade:a.task,boss:'Мастер Ли',state,
      status:locked?'Закрыто':r.runs?'Лучший '+r.best+'/5':'Открыто',
      action:locked?'Как открыть':'Начать',
      description:locked?'3/5 · '+rooms[k-1].title+' или '+(k===1?'1 урок':'2 урока')+' рекламы':'5 задач без таймера'};
  }
  const metricNotes={
    CTR:'Доля кликов от показов.',CPC:'Расход на один клик.',CPM:'Цена тысячи показов.',CPL:'Расход на одну заявку.',
    CPV:'Цена одного просмотра ролика.',CPI:'Расход на установку приложения.',CR:'Доля посетителей, выполнивших цель.',
    AOV:'Средняя сумма заказа.',CAC:'Полные расходы на привлечение нового клиента.',ROAS:'Выручка от рекламы относительно её стоимости.',
    OR:'Доля открывших письмо среди получивших.',CTOR:'Доля кликнувших среди открывших письмо.',ER:'Реакции относительно охвата публикации.',
    NPS:'Готовность рекомендовать по шкале от 0 до 10.',CSAT:'Доля довольных конкретным обслуживанием.',CRR:'Доля клиентов, оставшихся с начала периода.',
    DAU:'Число активных за день.',WAU:'Число активных за неделю.',MAU:'Число активных за месяц.',
    MRR:'Регулярная выручка за месяц.',ARR:'Регулярная выручка в годовом выражении.',ARPU:'Выручка на пользователя, включая бесплатных.',
    ARPPU:'Выручка на платящего пользователя.',LTV:'Ценность клиента за весь срок отношений.',NRR:'Доля сохранённой выручки старой базы с учётом расширений.'
  };
  // The first code is the answer. Shuffle separately from the situations.
  const goals=[
    [
      ['Уличный экран дал 30 000 показов. Как сравнить цену тысячи показов с другим экраном?','CPM CPC CTR','Приведи расходы обеих площадок к одинаковому числу показов.'],
      ['Я тестирую два заголовка. Какая доля показов каждого объявления привела к клику?','CTR CPM CPC','Сравни число кликов на каждые сто показов.'],
      ['Один баннер принёс больше переходов, но и стоил дороже. Где дешевле сам клик?','CPC CPL CPM','Раздели бюджет каждого баннера на его клики.']
    ],[
      ['Гости оставляют телефон для записи. Во сколько обходится одна такая заявка?','CPL CPC CAC','Заявка уже есть, а покупку ещё предстоит подтвердить.'],
      ['Рекламируем приложение чайной. Как измерить цену одной установки?','CPI CPV CTR','Сопоставь расходы с установками из рекламы.'],
      ['Запустили два ролика. Хочу сравнить стоимость одного засчитанного просмотра.','CPV CPM CPC','Уточни правило зачёта просмотра на обеих площадках.']
    ],[
      ['Какая часть гостей, открывших письмо, нажала на ссылку с меню?','CTOR OR ER','База сравнения — только те, кто открыл письмо.'],
      ['Касса спрашивает, доволен ли гость сегодняшней выдачей заказа. Что считать?','CSAT NPS CRR','Нас интересует оценка одного конкретного визита.'],
      ['Спрашиваем по шкале от 0 до 10, порекомендуют ли нас друзьям. Какой индекс нужен?','NPS CSAT CR','Из доли сторонников вычтем долю критиков.']
    ],[
      ['Поменял форму брони. Какую долю посетителей удалось довести до подтверждения?','CR CTR CPL','Цель уже на сайте. Сравни подтверждения с числом посетителей.'],
      ['Расходы на рекламу удвоились. Сколько выручки от неё получаем на каждый вложенный рубль?','ROAS CAC AOV','Делим связанную с рекламой выручку на рекламные расходы.'],
      ['К каждому чаю предложили десерт. Как узнать, выросла ли средняя сумма одного заказа?','AOV ARPU LTV','Раздели выручку на число заказов. Один гость мог оформить несколько.']
    ],[
      ['В клубе есть бесплатный тариф. Сколько выручки за месяц приходится на одного платящего участника?','ARPPU ARPU MRR','В знаменателе оставь только тех, кто платил.'],
      ['Гости сохраняют рецепты ежедневно. Как посчитать разных активных людей за семь дней?','WAU DAU MAU','За неделю каждого участника учти один раз.'],
      ['Сколько регулярной выручки осталось от прежних подписчиков с учётом доплат и отмен, в процентах?','NRR CRR ARR','Исключи новичков и сравни выручку одной группы на конец и начало периода.']
    ]
  ];
  function mix(list,rand){
    const a=list.slice();
    for(let i=a.length-1;i>0;i--){
      const k=Math.floor(rand()*(i+1));[a[i],a[k]]=[a[k],a[i]];
    }
    return a;
  }
  function metric(i,variant,rand){
    const [text,codes,why]=goals[i][variant],items=codes.split(' '),answer=items[0];
    return {text,items:mix(items,rand),answer,why:metricNotes[answer]+' '+why,
      hint:['Смотри, чем отличаются показы, клики и расходы.','За какое событие мы платим?','Определи, чьё мнение или действие важно.',
        'Нужно измерить долю, сумму заказа или отдачу?','Уточни период и состав группы.'][i]};
  }
  function num(n){return String(Math.round(n*100)/100).replace('.',',');}
  function calculation(i,v,rand){
    const pick=a=>a[Math.floor(rand()*a.length)];
    const money='руб.',pct='%',n=pick([4,5,8,10,12]),p=pick([12,15,24,35,45]);
    const question=(text,unit,answer,hint,why)=>({text,unit,answer:num(answer),hint,why});
    const ratio=(code,cost,count,event,action,mult=1)=>{
      const suffix=mult===1000?' × 1000':'';
      const a=cost/count*mult;
      return question('За '+cost+' рублей получили '+count+' '+event+'. Чему равен '+code+'?',money,a,
        code+' = расходы / '+action+suffix, cost+' / '+count+suffix+' = '+num(a)+' руб. '+metricNotes[code]);
    };
    const rate=(code,base,result,story,formula)=>question(story+' Найди '+code+'.',pct,result*100/base,
      code+' = '+formula+' × 100%', result+' / '+base+' × 100% = '+num(result*100/base)+'%. '+metricNotes[code]);
    if(i===0){
      if(v===0)return ratio('CPC',n*10*p,n*10,'кликов','клики');
      if(v===1)return ratio('CPL',n*5*p,n*5,'заявок','заявки');
      return ratio('CPM',n*p*10,n*1000,'показов','показы',1000);
    }
    if(i===1){
      const a=n*100,b=n*pick([2,3,6,8]);
      if(v===0)return rate('CTR',a,b,'Баннер показали '+a+' раз. По нему кликнули '+b+' раз.','клики / показы');
      if(v===1)return rate('CR',a,b,'На сайт зашли '+a+' человек. Бронь оформили '+b+' из них.','брони / посетители');
      return rate('OR',a,b*5,'Доставлено '+a+' писем. Открытий от разных гостей — '+b*5+'.','открывшие / доставленные');
    }
    if(i===2){
      const cost=n*50,price=pick([2.5,4.5,7.5,12.5]);
      if(v===0)return ratio('CPC',price*cost,cost,'кликов','клики');
      if(v===1)return rate('CTR',n*1000,price*n*10,'Показов — '+n*1000+', кликов — '+price*n*10+'.','клики / показы');
      return question('Продали '+cost+' наборов по одному в заказе. Выручка — '+cost*(price+200)+' руб. Найди AOV.',money,price+200,
        'AOV = выручка / заказы',cost*(price+200)+' / '+cost+' = '+num(price+200)+' руб. Это средний чек.');
    }
    if(i===3){
      const a=n*50,b=a*4,c=b*3;
      if(v===0)return rate('CTOR',b,a,'Из '+c+' адресатов письмо открыли '+b+'. По ссылке перешли '+a+' из них.','кликнувшие / открывшие');
      if(v===1)return rate('ROAS',b,c,'На рекламу ушло '+b+' руб. Она принесла '+c+' руб. выручки при '+a+' кликах.','выручка / расходы на рекламу');
      return question('Привлекли '+n+' новых гостей. Реклама стоила '+b+' руб., работа продавца ещё '+a+' руб. Найди CAC.',money,(a+b)/n,
        'CAC = все расходы / новые клиенты','('+b+' + '+a+') / '+n+' = '+(a+b)/n+' руб. Считаем и работу продавца.');
    }
    const a=n*100,b=n*pick([60,70,80,90]),fresh=n*30;
    if(v===0)return question('Было '+a+' клиентов. В конце месяца их '+(b+fresh)+', из них '+fresh+' новых. Найди CRR.',pct,b*100/a,
      'Вычти новых, затем раздели на исходную базу и умножь на 100%.','('+(b+fresh)+' - '+fresh+') / '+a+' × 100% = '+b*100/a+'%. Остались '+b+' прежних клиентов.');
    if(v===1)return question('В мае '+a+' заказов, в июне '+(a+fresh)+' заказов. На сколько процентов выросли заказы за месяц?',pct,100*fresh/a,
      'MoM = (новое - старое) / старое × 100%','('+(a+fresh)+' - '+a+') / '+a+' × 100% = '+fresh*100/a+'%. База сравнения — май.');
    return question('Кампания дала '+(b+fresh)+' руб. дополнительной маржи до затрат на рекламу. Реклама стоила '+a+' руб. Найди ROMI.',pct,
      (b+fresh-a)*100/a,'ROMI = (маржа - реклама) / реклама × 100%','('+(b+fresh)+' - '+a+') / '+a+' × 100% = '+(b+fresh-a)*100/a+'%. Расходы на рекламу вычитаем один раз.');
  }
  function chart(i,v,rand){
    const scale=1+Math.floor(rand()*4);
    const values=mix([3,5,7,10,12],rand).map(x=>x*scale);
    const unit=['Заказы','Цена клика, руб.','Заявки','CTR, %','Продажи'][i];
    const point=(text,k,hint,why)=>({text,values,unit,answer:days[k],hint,why,point:true,bars:i!==2});
    if(i===0||i===1){
      const high=i===0,n=high?Math.max(...values):Math.min(...values),k=values.indexOf(n);
      return point(high?'Отметь на графике день с наибольшим числом заказов.':'В какой день клик был дешевле всего? Отметь столбец.',
        k,high?'Чем выше столбец, тем больше заказов.':'Найди самый низкий столбец. Цена и число кликов — разные вещи.',
        days[k]+' — '+n+(high?'. Это максимум заказов за неделю.': ' руб. за клик. Самый дешёвый клик ещё не гарантирует дешёвую продажу.'));
    }
    if(i===2){
      const shape=[[3,5,11,9,12],[4,6,5,12,10],[6,5,8,7,13]][v];
      values.splice(0,5,...shape.map(x=>x*scale));
      const k=2+v;
      return point('В какой день прирост заявок к предыдущему дню был самым большим?',k,
        'Сравни разности соседних значений. Отметь конец самого крутого подъёма.',
        days[k-1]+' — '+values[k-1]+', '+days[k]+' — '+values[k]+'. Прибавилось '+(values[k]-values[k-1])+'. Сравниваем прирост, а не высоту точки.');
    }
    if(i===3){
      const base=2+v,d=1+Math.floor(rand()*3);
      values.splice(0,5,base,base+1,base+4,base+2,base+d);
      return {text:'На сколько процентных пунктов вырос CTR с понедельника по пятницу?',values,unit,
        items:mix([String(d),String(base+d),String(base+4)],rand),answer:String(d),hint:'Вычти значение в понедельник из значения в пятницу.',
        why:(base+d)+'% - '+base+'% = '+d+' п. п. Берём крайние дни. Пик в среду здесь не нужен.'};
    }
    values.sort((a,b)=>a-b);
    if(v===0||v===2){
      const fall=v===0;
      if(fall)values.reverse();
      else [values[1],values[3]]=[values[3],values[1]];
      const items=fall?['Заявок стало меньше','Бюджет сократили','Заявки подорожали']:
        ['Кликов стало больше','CTR вырос','Клик подешевел'];
      return {text:'Что точно известно при сравнении понедельника и пятницы?',values,unit:fall?'Заявки':'Клики',items:mix(items,rand),answer:items[0],
        hint:fall?'Есть ли на графике расходы?':'Для CTR нужны показы. Для цены клика нужны расходы.',
        why:fall?'Заявок было '+values[0]+', стало '+values[4]+'. Без расходов мы не знаем ни бюджет, ни цену заявки.':
          'Было '+values[0]+' кликов, стало '+values[4]+'. Сравнить CTR и цену клика можно, если добавить показы и расходы.'};
    }
    const items=['Продаж стало больше','Прибыль выросла','Реклама окупилась'];
    return {text:'Какой вывод можно сделать только по этому графику?',values,unit,items:mix(items,rand),answer:items[0],
      hint:'Посмотри, есть ли данные о расходах или о том, кто пришёл из рекламы.',
      why:'Продажи выросли с '+values[0]+' до '+values[4]+'. Для оценки прибыли и окупаемости не хватает расходов и данных об источнике продаж.'};
  }
  class Session{
    constructor(kind,runs=0,rand=Math.random){
      this.kind=kind;this.index=0;this.score=0;this.right=0;
      this.tasks=Array.from({length:5},(_,i)=>[metric,calculation,chart][kind](i,(i+runs)%3,rand));
      this.reset();
    }
    get task(){return this.tasks[this.index];}
    reset(){this.input='';this.picked='';this.help=false;this.checked=false;this.good=false;}
    digit(c){
      if(this.kind!==1||this.checked||this.finished)return;
      if(c==='Backspace'){this.input=this.input.slice(0,-1);return;}
      if(c==='-'){this.input=this.input.startsWith('-')?this.input.slice(1):'-'+this.input;return;}
      if(this.input.length>=7)return;
      if(c===','||c==='.'){if(!this.input.includes(','))this.input=(this.input==='-'?'-0':this.input||'0')+',';}
      else if(/^[0-9]$/.test(c))this.input+=c;
    }
    submit(choice=this.input){
      if(this.checked||this.finished||!choice)return;
      const q=this.task;
      if(this.kind===1){
        if(!/^-?\d+(,\d+)?$/.test(choice))return;
        this.good=Number(choice.replace(',','.'))===Number(q.answer.replace(',','.'));
      }else{
        if(!(q.items||days).includes(choice))return;
        this.good=choice===q.answer;
      }
      this.checked=true;this.picked=choice;q.correct=this.good;
      if(this.good){this.right++;this.score+=this.help?60:100;}
      return this.good;
    }
    advance(){
      if(!this.checked||this.finished)return;
      if(this.index===4)this.finished=true;
      else{this.index++;this.reset();}
    }
  }
  return {rooms,days,metricNotes,Session,status,info};
})();
if(typeof module!=='undefined')module.exports=Practice;
