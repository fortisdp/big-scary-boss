'use strict';

// One short, untimed shift. The game never needs a network connection.
const Practice=(()=>{
  const node=typeof module!=='undefined';
  const progress=node?require('./progress.js'):Progress,modes=node?require('./modes.js'):Modes,Calculator=node?require('./formula.js'):Formula;
  // Tasks of the second and third step. The first step is written below.
  const advanced=node?[require('./decisions.js'),require('./budgets.js'),require('./trends.js')]:[Decisions,Budgets,Trends];
  // Every room is a ladder of three steps: a name and what the player learns to do there.
  const rooms=[
    {title:'Дом метрик',task:'Выбор показателя',color:'#98efa5',mode:'metrics',steps:[
      ['Показатели','Какая метрика отвечает на вопрос'],
      ['Выбор по цели','Куда вложить деньги и почему'],
      ['Ловушки отчёта','Где верная цифра обманывает']]},
    {title:'Счётная палата',task:'Расчёт показателей',color:'#ffbe65',mode:'sums',steps:[
      ['Формулы','Цена клика, конверсия и чек'],
      ['Бюджет','Сколько вложить и что получить'],
      ['Окупаемость','Ценность клиента и чистый прирост']]},
    {title:'Бюро графиков',task:'Анализ графиков',color:'#78dffc',mode:'charts',steps:[
      ['Чтение графика','Пики, спады и приросты'],
      ['Два ряда','План и факт, деньги и заказы'],
      ['Настоящие ряды','Netflix, Spotify, Duolingo, Ozon']]}
  ];
  const days=['Пн','Вт','Ср','Чт','Пт'],enough=4;
  // Steps of one room are three places apart in the save.
  const slot=(k,step)=>k+3*step;
  const status=(save,k)=>modes.open(save,rooms[k].mode)?'training':'locked';
  // A step opens after four right answers out of five on the step before it.
  function stepOpen(save,k,step){
    return !step||progress.complete(save)||save.practice[slot(k,step)].runs>0||save.practice[slot(k,step-1)].best>=enough;
  }
  // The highest step within reach, the one worth training now.
  const reached=(save,k)=>[2,1,0].find(step=>stepOpen(save,k,step));
  function info(save,k){
    const a=rooms[k],state=status(save,k),locked=state==='locked',step=reached(save,k);
    return {practice:k,title:a.title,grade:a.task,boss:'Мастер Ли',state,step,
      status:locked?'Закрыто':'Ступень '+(step+1)+' из 3',
      action:locked?'Условия':'Начать',
      description:locked?modes.condition(a.mode):'Ступень '+(step+1)+' из 3 · '+a.steps[step][0]};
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
    const series=[{name:unit,values,digits:1,line:i>1}];
    const point=(text,k,hint,why)=>({text,labels:days,series,answer:days[k],hint,why,point:true});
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
      const items=[d,base+d,base+4].map(n=>n+' п. п.');
      return {text:'На сколько процентных пунктов вырос CTR с понедельника по пятницу?',labels:days,series,
        items:mix(items,rand),answer:items[0],hint:'Вычти значение в понедельник из значения в пятницу.',
        why:(base+d)+'% - '+base+'% = '+d+' п. п. Берём крайние дни. Пик в среду здесь не нужен.'};
    }
    values.sort((a,b)=>a-b);
    if(v===0||v===2){
      const fall=v===0;
      if(fall)values.reverse();
      else [values[1],values[3]]=[values[3],values[1]];
      const items=fall?['Заявок стало меньше','Бюджет сократили','Заявки подорожали']:
        ['Кликов стало больше','CTR вырос','Клик подешевел'];
      series[0].name=fall?'Заявки':'Клики';
      return {text:'Что точно известно при сравнении понедельника и пятницы?',labels:days,series,items:mix(items,rand),answer:items[0],
        hint:fall?'Есть ли на графике расходы?':'Для CTR нужны показы. Для цены клика нужны расходы.',
        why:fall?'Заявок было '+values[0]+', стало '+values[4]+'. Без расходов мы не знаем ни бюджет, ни цену заявки.':
          'Было '+values[0]+' кликов, стало '+values[4]+'. Сравнить CTR и цену клика можно, если добавить показы и расходы.'};
    }
    const items=['Продаж стало больше','Прибыль выросла','Реклама окупилась'];
    return {text:'Какой вывод можно сделать только по этому графику?',labels:days,series,items:mix(items,rand),answer:items[0],
      hint:'Посмотри, есть ли данные о расходах или о том, кто пришёл из рекламы.',
      why:'Продажи выросли с '+values[0]+' до '+values[4]+'. Для оценки прибыли и окупаемости не хватает расходов и данных об источнике продаж.'};
  }
  // A share may be entered as 0,8 or as 80, both mean 80%.
  const near=(v,a)=>Math.abs(v-a)<=Math.max(.005,Math.abs(a)*1e-6);
  const matches=(v,{answer,unit})=>near(v,answer)||unit==='%'&&near(v*100,answer);
  class Session{
    constructor(kind,runs=0,rand=Math.random,step=0){
      this.kind=kind;this.step=step;this.index=0;this.score=0;this.right=0;
      this.tasks=Array.from({length:5},(_,i)=>{
        const v=(i+runs)%3;
        if(!step)return [metric,calculation,chart][kind](i,v,rand);
        const q=advanced[kind].build(step,i,v,rand);
        return q.items?{...q,items:mix(q.items,rand)}:q;
      });
      this.reset();
    }
    get task(){return this.tasks[this.index];}
    // How the answer is given: a number on the keypad, a formula from data cards, a day
    // on the chart or one of three options.
    get way(){return this.kind===1?this.step?'formula':'number':this.task.point?'point':'choice';}
    get waiting(){return !this.checked&&!this.finished;}
    reset(){
      this.input='';this.picked='';this.help=false;this.checked=false;this.good=false;
      this.formula=new Calculator();this.drafts=[];this.turn=0;
    }
    digit(c){
      if(this.way!=='number'||!this.waiting)return;
      if(c==='Backspace'){this.input=this.input.slice(0,-1);return;}
      if(c==='-'){this.input=this.input.startsWith('-')?this.input.slice(1):'-'+this.input;return;}
      if(this.input.length>=7)return;
      if(c===','||c==='.'){if(!this.input.includes(','))this.input=(this.input==='-'?'-0':this.input||'0')+',';}
      else if(/^[0-9]$/.test(c))this.input+=c;
    }
    // Put a data card or one of the two drafts into the formula.
    insert(place){
      if(this.way!=='formula'||!this.waiting)return false;
      const {cards}=this.task,card=cards[place];
      if(card)return this.formula.insert(card.value,card.unit==='%');
      const draft=this.drafts[place-cards.length];
      return draft!==undefined&&this.formula.insert(draft);
    }
    // The equals key also keeps the result, so a long solution needs no paper.
    press(key){
      if(this.way!=='formula'||!this.waiting||!this.formula.press(key))return false;
      if(key==='='){this.drafts[this.turn]=this.formula.value;this.turn=1-this.turn;}
      return true;
    }
    submit(choice=this.input){
      if(!this.waiting)return;
      const q=this.task,way=this.way;
      if(way==='formula'){
        const v=this.formula.value;
        if(v===undefined)return;
        this.good=matches(v,q);choice=Calculator.format(v);
      }else if(way==='number'){
        if(!/^-?\d+(,\d+)?$/.test(choice))return;
        this.good=Number(choice.replace(',','.'))===Number(q.answer.replace(',','.'));
      }else{
        if(!(q.items||q.labels).includes(choice))return;
        this.good=choice===q.answer;
      }
      this.checked=true;this.picked=choice;q.correct=this.good;
      if(this.good){this.right++;this.score+=this.help?60:100;}
      return this.good;
    }
    // The right answer as the player reads it, with its unit.
    say(value=this.task.answer){
      const {unit}=this.task,text=typeof value==='number'?Calculator.format(value):value;
      return !unit?text:text+(unit==='%'?'':' ')+unit;
    }
    advance(){
      if(!this.checked||this.finished)return;
      if(this.index===4)this.finished=true;
      else{this.index++;this.reset();}
    }
  }
  return {rooms,days,enough,metricNotes,Session,status,info,slot,stepOpen,reached};
})();
if(typeof module!=='undefined')module.exports=Practice;
