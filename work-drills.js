'use strict';

// Short tasks on the seven tools with fresh numbers every time: a boss of the next company
// asks for one, and the tea house brings them back. Two kinds for each tool.
const WorkDrills=(()=>{
  const node=typeof module!=='undefined';
  const line=node?require('./line.js'):Line,format=(node?require('./formula.js'):Formula).format;
  const take=(list,rand)=>list[Math.floor(rand()*list.length)];
  function mix(list,rand){
    const a=list.slice();
    for(let i=a.length-1;i>0;i--){const k=Math.floor(rand()*(i+1));[a[i],a[k]]=[a[k],a[i]];}
    return a;
  }
  const sum=list=>list.reduce((a,b)=>a+b,0),part=(v,all)=>format(Number((v/all*100).toFixed(1)))+'%';
  const table=(columns,rows)=>({columns:columns.split(' '),rows});
  const names={id:'номер',channel:'канал',amount:'сумма',status:'статус',source:'источник',user_id:'гость',client_id:'клиент',name:'имя',money:'деньги',people:'люди'};
  const places=['Поиск','Соцсети','Карты','Баннеры','Письма','Блог'],channels=['search','social','email','blog'];
  const beside=(rows,right)=>rows.map((r,i)=>[...r,'',...(right[i]||[])]);
  const list=[
    [ // Shares with a pinned cell, then a total rate.
      rand=>{
        const cost=mix(take([[30000,50000,20000],[24000,36000,60000],[45000,25000,30000],[16000,40000,24000]],rand),rand),who=mix(places,rand),all=sum(cost);
        return {text:'Какую долю бюджета забирает каждая площадка? Формула одна на все строки.',
          sheet:[['Площадка','Расход','Доля'],...cost.map((v,i)=>[who[i],v]),['Итого',all]],target:'C2:C4',formats:{C:'%'},
          line:'=[B2|B$2]/[B$5|B5|B$4]',asks:['Что делим','На что делим'],hint:'Куда уедет ссылка на итог, когда формулу протянут вниз?',
          replies:[{B$2:'Наверху у каждой строки свой расход.'},{B5:'Со второй строки ссылка уезжает на пустые ячейки.',B$4:'Это последняя площадка, а не итог.'}],
          why:who[0]+': '+format(cost[0])+' / '+format(all)+' = '+part(cost[0],all)+'. Доллар держит итог на месте, пока формула едет вниз.'};
      },
      rand=>{
        const rows=mix(take([[[1000,50],[4000,40],[5000,110]],[[500,40],[1500,30],[8000,80]],[[2000,100],[3000,60],[5000,40]],[[1000,60],[2000,20],[17000,220]]],rand),rand),who=mix(places,rand);
        const views=sum(rows.map(r=>r[0])),clicks=sum(rows.map(r=>r[1])),mean=sum(rows.map(r=>r[1]/r[0]))/3;
        return {text:'Какой общий CTR у трёх площадок?',
          sheet:[['Площадка','Показы','Клики','CTR'],...rows.map((r,i)=>[who[i],...r,'=C'+(i+2)+'/B'+(i+2)]),['Итого','','','']],target:'D5',formats:{D:'%'},
          line:'=[СУММ|СРЗНАЧ]([C2:C4|D2:D4])/[СУММ(B2:B4)|СЧЁТ(D2:D4)]',asks:['Что сделать','С какими ячейками','На что делим'],hint:'У каждого процента своё число показов.',
          replies:[{СРЗНАЧ:'Среднее не видит, что показов у площадок разное число.'},{'D2:D4':'Проценты не складывают. Где исходные числа?'},{'СЧЁТ(D2:D4)':'Так все площадки весят одинаково.'}],
          why:format(clicks)+' / '+format(views)+' = '+part(clicks,views)+'. Среднее из процентов дало бы '+part(mean,1)+', а это неправда.'};
      }
    ],[ // A sum by a condition, then a mark by a condition.
      rand=>{
        const kinds=mix(['Видео','Фото','Текст'],rand),nums=mix([4,6,7,9,12,15],rand),order=mix([0,0,1,1,2],rand),what=kinds[0],own=nums.filter((_,i)=>order[i]===0);
        return {text:'Сколько заявок принёс формат «'+what+'»?',
          sheet:[['Формат','Заявки'],...order.map((k,i)=>[kinds[k],nums[i]]),['Ответ:','']],target:'B7',
          line:'=СУММЕСЛИ([A2:A6|B2:B6];["'+what+'"|'+what+'|"Заявки"];[B2:B6|A2:A6])',asks:['Где искать','Что искать','Что сложить'],hint:'Порядок такой: где искать, что искать, что сложить.',
          replies:[{'B2:B6':'В B числа. Форматы стоят в A.'},{[what]:'Слово без кавычек таблица принимает за команду.','"Заявки"':'Заявки складывают, а искать надо формат.'},{'A2:A6':'Слова не сложить. Заявки в столбце B.'}],
          why:own.join(' + ')+' = '+sum(own)+'. Остальные строки условие не прошли.'};
      },
      rand=>{
        const edge=take([4,5,8],rand),reach=mix([1000,2000,3000,5000],rand),rates=mix([edge,edge+2,edge-2,edge-3],rand),who=mix(['Обзор','Опрос','Шутка','Совет','Отзыв'],rand);
        const count=rates.filter(v=>v>=edge).length;
        return {text:'Какие посты повторить, если нужен ER от '+edge+'%?',
          sheet:[['Пост','Охват','Реакции','Повтор'],...reach.map((v,i)=>[who[i],v,v*rates[i]/100])],target:'D2:D5',
          line:'=ЕСЛИ([C2/B2|B2/C2|C2][>=|>|<]['+edge+'%|'+edge+'];"Да";"Нет")',asks:['Что проверяем','Как сравниваем','С чем сравниваем'],hint:'ER это реакции, делённые на охват. «От» включает и саму границу.',
          replies:[{'B2/C2':'Перевёрнуто. ER это реакции от охвата.',C2:'Это число реакций, а не доля.'},{'>':'«От '+edge+'%» включает и ровно '+edge+'%.','<':'Так в повтор уйдут слабые.'},{[edge]:'Без знака % это '+edge*100+'%.'}],
          why:'Порог прошли '+count+' из 4. Пост ровно на '+edge+'% тоже подходит.'};
      }
    ],[ // A look-up, then a pivot table.
      rand=>{
        const from=mix(places,rand).slice(0,3),codes=['K1','K2','K3'],own=mix([0,0,1,2],rand);
        return {text:'Из какого источника пришёл каждый гость? Справочник справа.',
          sheet:beside([['Код','Источник'],...own.map(k=>[codes[k],''])],[['Код','Источник'],...codes.map((c,i)=>[c,from[i]])]),target:'B2:B5',
          line:'=ВПР([A2|D2];[D$2:E$4|D2:E4];[2|1];0)',asks:['Что ищем','Где ищем','Какой столбец взять'],hint:'Справочник должен стоять на месте, пока формула едет вниз.',
          replies:[{D2:'Это код из справочника. Ищем код гостя.'},{'D2:E4':'Справочник уехал вниз и потерял первые строки.'},{'1':'Первый столбец это сам код.'}],
          why:'Формула взяла код гостя, нашла его в D и вернула соседнюю ячейку из E.'};
      },
      rand=>{
        const [a,b]=mix(places,rand),goods=mix(['Чай','Сервиз','Десерт'],rand),rows=mix([[a,goods[0],1200],[a,goods[1],3000],[b,goods[0],1200],[b,goods[0],1200],[b,goods[1],3000],[a,goods[0],1200]],rand);
        const [way,ask,bad]=take([['Количество','Сколько заказов пришло из каждого источника?',{Сумма:'Это деньги. А заказов сколько?',Среднее:'Это средний чек. А заказов сколько?'}],
          ['Сумма','Сколько денег принёс каждый источник?',{Количество:'Это число заказов. А денег?',Среднее:'Это средний чек. А всего?'}],
          ['Среднее','Какой средний чек у каждого источника?',{Сумма:'Это вся выручка. А на один заказ?',Количество:'Это число заказов. А чек?'}]],rand);
        return {text:ask,kind:'pivot',sheet:[['Источник','Товар','Сумма'],...rows],
          line:'Строки: [Источник|Товар]\nЗначения: Сумма\nСчитать: ['+way+'|'+Object.keys(bad).join('|')+']',asks:['Что поставить в строки','Как считать'],hint:'Сначала реши, что станет строкой, потом что с ней посчитать.',
          replies:[{Товар:'Это итоги по товарам. Спросили про источники.'},bad],
          why:'Источник встал в строки, а столбец с деньгами посчитан как «'+way.toLowerCase()+'».'};
      }
    ],[ // Conditions, then the order of rows.
      rand=>{
        const own=take(channels,rand),others=channels.filter(c=>c!==own),edge=take([1500,2000,2500],rand);
        const rows=mix([[own,edge,'paid'],[own,edge+700,'paid'],[own,edge-600,'paid'],[take(others,rand),edge+900,'paid'],[own,edge+400,'cancelled']],rand).map((r,i)=>[i+1,...r]);
        return {text:'Какие оплаченные заказы из '+own+' не меньше '+format(edge)+' ₽?',base:{orders:table('id channel amount status',rows)},names,
          line:"SELECT id, amount\nFROM orders\nWHERE status = 'paid'\n  [AND|OR] channel = '"+own+"'\n  AND amount [>=|>|<] "+edge,asks:['Как связать условия','Как сравнить сумму'],hint:'Верными должны быть все условия сразу. «Не меньше» включает границу.',
          replies:[{OR:'OR пустил чужие заказы. Нужны все условия сразу.'},{'>':'«Не меньше» включает и ровно '+format(edge)+'.','<':'Это заказы дешевле порога.'}],
          why:'Подошли два заказа: на '+format(edge)+' и '+format(edge+700)+' ₽. Остальным не хватило суммы, канала или оплаты.'};
      },
      rand=>{
        const big=rand()<.5,sums=mix([900,1400,2300,3100,4200],rand),n=take([2,3],rand);
        const best=sums.slice().sort((a,b)=>big?b-a:a-b).slice(0,n);
        return {text:'Какие '+(n===2?'два':'три')+' заказа самые '+(big?'крупные':'мелкие')+'?',base:{orders:table('id channel amount',sums.map((v,i)=>[i+1,take(channels,rand),v]))},names,
          line:'SELECT channel, amount\nFROM orders\nORDER BY [amount|id] ['+(big?'DESC|ASC':'ASC|DESC')+']\nLIMIT ['+n+'|1|5]',asks:['По чему сортировать','В каком порядке','Сколько строк'],hint:'DESC ставит первыми большие, ASC маленькие.',
          replies:[{id:'Это порядок по номеру, а не по сумме.'},big?{ASC:'ASC начинает с мелких.'}:{DESC:'DESC начинает с крупных.'},{'1':'Просили не один заказ.','5':'Так вернутся все пять.'}],
          why:'Ответ: '+best.map(v=>format(v)).join(', ')+' ₽. Сортировка ставит их первыми, LIMIT отрезает остальное.'};
      }
    ],[ // Groups, then people instead of visits.
      rand=>{
        const [a,b]=mix(channels,rand),sums=mix([400,700,900,1300,1600],rand),own=[a,b,a,b,a],order=mix([0,1,2,3,4],rand);
        const total=c=>sum(sums.filter((_,i)=>own[i]===c));
        return {text:'Сколько денег принёс каждый источник?',base:{orders:table('id source amount',order.map((k,i)=>[i+1,own[k],sums[k]]))},names,
          line:'SELECT [source|id],\n  [SUM(amount)|COUNT(amount)|amount] AS money\nFROM orders\nGROUP BY [source|id]',asks:['Первый столбец ответа','Деньги группы','По чему собрать группы'],hint:'Группу называет источник, а внутри неё складывают суммы.',
          replies:[{id:'Это номера заказов. Спросили про источники.'},{'COUNT(amount)':'Это число заказов, а не деньги.',amount:'В группе много сумм. Что с ними сделать?'},{id:'Так каждый заказ сам себе группа.'}],
          why:a+' '+format(total(a))+' ₽, '+b+' '+format(total(b))+' ₽. Каждый источник стал одной строкой.'};
      },
      rand=>{
        const [a,b]=mix(channels,rand),rows=mix([[21,a],[21,a],[22,a],[23,b],[23,b]],rand).map((r,i)=>[i+1,...r]);
        return {text:'Сколько разных людей пришло из каждого источника?',base:{visits:table('id user_id source',rows)},names,
          line:'SELECT source,\n  COUNT([DISTINCT user_id|user_id|*]) AS people\nFROM visits\n[GROUP BY|ORDER BY] source',asks:['Кого считать','Как собрать источники'],hint:'Один человек мог зайти несколько раз.',
          replies:[{user_id:'Кто зашёл дважды, посчитан дважды.','*':'Это визиты, а не люди.'},{'ORDER BY':'Это сортировка. Нужны группы.'}],
          why:a+': визитов три, а людей двое. '+b+': оба визита сделал один человек.'};
      }
    ],[ // Two tables, then those without a pair.
      rand=>{
        const who=mix(['Анна','Борис','Вера','Глеб','Дина','Егор'],rand).slice(0,3),from=mix(channels,rand),links=mix([1,2,3,take([1,2,3],rand)],rand);
        return {text:'Из какого канала каждый заказ?',
          base:{orders:table('id client_id amount',links.map((c,i)=>[i+1,c,take([900,1200,1800,2500],rand)])),clients:table('id name channel',who.map((name,i)=>[i+1,name,from[i]]))},names,
          line:'SELECT o.id, c.channel\nFROM orders o\nJOIN clients c\n  ON o.[client_id|id|amount] = c.[id|name]',asks:['Что взять из заказа','С чем сравнить у клиента'],hint:'Где в заказе записано, чей он?',
          replies:[{id:'Номер заказа и номер клиента это разные номера.',amount:'Сумма ничего не знает о клиенте.'},{name:'В заказе номер клиента, а не имя.'}],
          why:'В заказе лежит client_id. По нему находим строку клиента и берём канал оттуда.'};
      },
      rand=>{
        const who=mix(['Анна','Борис','Вера','Глеб','Дина','Егор'],rand).slice(0,4),idle=1+Math.floor(rand()*4),others=[1,2,3,4].filter(k=>k!==idle);
        return {text:'Кто из клиентов ещё ничего не заказал?',
          base:{clients:table('id name',who.map((name,i)=>[i+1,name])),orders:table('id client_id',mix([...others,take(others,rand)],rand).map((c,i)=>[i+1,c]))},names,
          line:'SELECT c.name\nFROM clients c\n[LEFT JOIN|JOIN] orders o\n  ON o.client_id = c.id\nWHERE o.id [IS NULL|= NULL|= 0]',asks:['Как соединить таблицы','Как проверить пустоту'],hint:'Нужны все клиенты, даже без пары. Потом оставь тех, у кого пусто.',
          replies:[{JOIN:'Обычный JOIN уже выбросил тех, кого ищем.'},{'= NULL':'С пустотой через равно не сравнивают.','= 0':'Пусто и ноль не одно и то же.'}],
          why:who[idle-1]+': пары в orders нет, поэтому справа стоит NULL.'};
      }
    ],[ // A page of a report, then a check of someone else's conclusions.
      rand=>{
        const [first,last,rise]=take([[40,50,25],[50,60,20],[60,90,50],[80,100,25],[50,65,30]],rand),mid=Math.round((first+last)/2),values=[first,mid,mid-2,last],labels=['Янв','Фев','Мар','Апр'];
        return {text:'Как менялись заявки с января по апрель?',kind:'report',sheet:[['Месяц','Заявки'],...labels.map((m,i)=>[m,values[i]])],
          page:({График:kind,Заголовок:head})=>({head,chart:{kind:kind==='круг'?'pie':'line',labels,series:[['Заявки',values]],unit:'зая.'}}),
          line:'График: [линия|круг]\nЗаголовок: [Заявок стало больше на '+rise+'%|Заявок стало больше на '+(last-first===rise?rise*2:last-first)+'%|Заявки по месяцам]',asks:['Какой вид графика','Заголовок'],hint:'Рост считают от начала: раздели прибавку на январь.',
          replies:[{'круг':'Круг показывает доли, а спросили, как менялось.'},{['Заявок стало больше на '+(last-first===rise?rise*2:last-first)+'%']:'Прибавку надо разделить на январь.','Заявки по месяцам':'Это тема, а не вывод.'}],
          why:'('+last+' - '+first+') / '+first+' = '+rise+'%. Линия показывает движение, заголовок говорит, насколько.'};
      },
      rand=>{
        // Costs, clients and profit in thousands. The first channel has the dearer client.
        const [[c1,n1,p1],[c2,n2,p2]]=take([[[120,40,480],[125,50,250]],[[90,30,180],[80,40,240]],[[60,15,300],[75,25,150]],[[150,50,300],[100,40,400]]],rand),[a,b]=mix(places,rand);
        const more=n1>n2?a:b,better=p1/c1>p2/c2?a:b,ratio=Math.max(p1/c1,p2/c2),swap=rand()<.5,rows=[[a,c1,n1,p1],[b,c2,n2,p2]];
        return {text:'Какой вывод ИИ не сходится с таблицей?',table:{heads:['Реклама','Клиенты','Прибыль'],rows:(swap?rows.reverse():rows).map(r=>r.map(String))},
          items:['Самые дешёвые клиенты: '+a,'Больше всего клиентов: '+more,'Лучшая отдача: '+better+', '+format(ratio)+' ₽ на рубль'],hint:'Раздели рекламу на клиентов для обеих строк.',
          replies:['Проверь столбец «Клиенты». Здесь ИИ прав.','Раздели прибыль на рекламу. Здесь ИИ прав.'],
          why:a+': '+c1+' / '+n1+' = '+format(c1/n1)+' тысячи за клиента. '+b+': '+c2+' / '+n2+' = '+format(c2/n2)+'. ИИ перепутал.'};
      }
    ]
  ];
  // Random numbers may let a wrong line hit the right answer. Such a task is dealt again.
  function build(level,k,rand=Math.random,previous){
    for(let i=0;;i++){
      const q=list[level][k](rand);
      if(!q.line){const {items}=q;return {...q,items:mix(items,rand),answer:items[0],replies:{[items[1]]:q.replies[0],[items[2]]:q.replies[1]}};}
      if(i>40||line.ways(q).length===1&&JSON.stringify([q.sheet,q.base])!==JSON.stringify([previous?.sheet,previous?.base]))return q;
    }
  }
  return {list,build};
})();
if(typeof module!=='undefined')module.exports=WorkDrills;
