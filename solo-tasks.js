'use strict';

// Work from an empty page: three tasks for every company after its letters. Nothing is ready
// here, the player types the whole formula, query or conclusion. The answer is counted for
// real and compared by its result, so any right way of writing is accepted.
const SoloTasks=(()=>{
  const node=typeof module!=='undefined';
  const cells=node?require('./cells.js'):Cells,query=node?require('./query.js'):Query,line=node?require('./line.js'):Line;
  const beside=(rows,...right)=>rows.map((r,i)=>[...r,'',...(right[i]||[])]);
  const table=(columns,...rows)=>({columns:columns.split(' '),rows});
  const names={id:'номер',day:'день',channel:'канал',amount:'сумма',status:'статус',user_id:'гость',source:'источник',cost:'расход',orders:'заказы',name:'имя',client_id:'клиент',profit:'прибыль'};
  const shops=[['Поиск',40,60000],['Соцсети',50,45000],['Карты',10,25000],['Почта',25,20000]];
  const posts=[['Видео',9000,12],['Фото',3000,4],['Видео',7000,10],['Текст',1000,1],['Фото',5000,8],['Видео',4000,7],['Текст',2000,2],['Видео',8000,15]];
  const codes=[['Код','Цена'],['Ч1',300],['Ч2',450],['Ч3',700],['Ч4',1200]];
  const orders=table('id day channel amount status',
    [21,'2026-04-01','social',1200,'paid'],[22,'2026-04-01','search',3100,'paid'],[23,'2026-04-02','email',2200,'paid'],[24,'2026-04-02','social',2700,'cancelled'],
    [25,'2026-04-02','search',1000,'paid'],[26,'2026-04-03','social',1900,'paid'],[27,'2026-04-03','search',800,'cancelled'],[28,'2026-04-04','search',5200,'cancelled']);
  const visits=table('id user_id source amount',
    [1,51,'search',1500],[2,52,'blog',null],[3,51,'search',900],[4,53,'blog',700],[5,54,'social',null],[6,53,'blog',1100],[7,55,'search',2000],[8,56,'social',400]);
  const clients=table('id name channel',[1,'Инна','search'],[2,'Марк','social'],[3,'Нина','search'],[4,'Олег','social'],[5,'Рита','email']);
  const deals=table('id client_id profit',[11,1,3000],[12,3,5000],[13,2,2400],[14,1,1000],[15,5,900]);
  const list=[
    [
      {title:'Средний чек',text:'Посчитай средний чек: выручка на один заказ. Формула поедет вниз на четыре строки.',
        sheet:[['Канал','Заказы','Выручка','AOV'],...shops],target:'D2:D5',right:'=C2/B2',
        hint:'AOV это выручка, делённая на заказы. Возьми ячейки второй строки.',
        why:'Карты приносят 2 500 ₽ с заказа, почта 800 ₽. Заказов у карт меньше всех, а чек самый большой.'},
      {title:'Доля выручки',text:'Какую долю всей выручки даёт каждый канал? Готового итога в таблице нет.',
        sheet:[['Канал','Заказы','Выручка','Доля'],...shops],target:'D2:D5',formats:{D:'%'},right:'=C2/СУММ(C$2:C$5)',
        hint:'Дели на СУММ всего столбца. Диапазон должен стоять на месте, пока формула едет вниз.',
        why:'Поиск даёт 40% выручки. Доллар держит диапазон, поэтому доли вместе дают ровно 100%.'},
      {title:'Общий CPA',text:'Посчитай общую цену заказа в ячейке D6. Среднее из четырёх цен не подойдёт.',
        sheet:[['Канал','Расход','Заказы','CPA'],['Поиск',20000,40,'=B2/C2'],['Соцсети',30000,50,'=B3/C3'],['Карты',9000,10,'=B4/C4'],['Почта',1000,20,'=B5/C5'],['Итого','','','']],target:'D6',right:'=СУММ(B2:B5)/СУММ(C2:C5)',
        hint:'Сначала весь расход, потом все заказы. Две суммы и деление между ними.',
        why:'60 000 / 120 = 500 ₽. Среднее из четырёх цен дало бы 512,5 ₽: у каналов разное число заказов.'}
    ],[
      {title:'Заявки по форматам',text:'Посчитай заявки каждого формата. Одна формула на три строки сводки.',
        sheet:beside([['Формат','Расход','Заявки'],...posts],['Формат','Заявки'],['Видео',''],['Фото',''],['Текст','']),target:'F2:F4',right:'=СУММЕСЛИ(A$2:A$9;E2;C$2:C$9)',
        hint:'СУММЕСЛИ: где искать, что искать, что сложить. Диапазоны закрепи, условие возьми из E2.',
        why:'Видео 44 заявки, фото 12, тексты 3. Условие едет вниз, диапазоны стоят.'},
      {title:'Дорогая заявка',text:'Заявка дороже 600 ₽: напиши «Стоп». Ровно 600 ₽ и дешевле: «Дальше».',
        sheet:[['Пост','Расход','Заявки','Решение'],['Обзор',9000,12,''],['Шутка',6000,10,''],['Совет',7000,14,''],['Акция',5200,8,''],['Опрос',1800,3,'']],target:'D2:D6',right:'=ЕСЛИ(B2/C2>600;"Стоп";"Дальше")',
        hint:'ЕСЛИ: условие, что написать, если верно, что написать, если нет. Слова в кавычках.',
        why:'Обзор и акция дороже порога. Шутка и опрос стоят ровно 600 ₽ и остаются.'},
      {title:'Сильные видео',text:'Сколько видео собрали хотя бы 10 заявок? Ответ нужен в ячейке B10.',
        sheet:[['Формат','Расход','Заявки'],...posts,['Сильных:','','']],target:'B10',right:'=СЧЁТЕСЛИМН(A2:A9;"Видео";C2:C9;">=10")',
        hint:'СЧЁТЕСЛИМН: диапазон и условие, потом ещё одна пара. Сравнение тоже пишут в кавычках: ">=10".',
        why:'Таких видео три из четырёх. Видео ровно с десятью заявками тоже подходит.'}
    ],[
      {title:'Сумма заказа',text:'Найди цену по коду и умножь её на количество. Формула на пять строк.',
        sheet:beside([['Заказ','Код','Штук','Сумма'],['Анна','Ч3',2,''],['Борис','Ч1',5,''],['Вера','Ч4',1,''],['Глеб','Ч2',2,''],['Дина','Ч1',3,'']],...codes),target:'D2:D6',right:'=ВПР(B2;F$2:G$5;2;0)*C2',
        hint:'ВПР: что искать, где искать, какой столбец взять, 0 в конце. Потом умножь на C2.',
        why:'Анна 1 400 ₽, Борис 1 500 ₽. ВПР достал цену из справочника, а дальше обычное умножение.'},
      {title:'Код с ошибкой',text:'Найди цену каждого кода. Если кода нет в справочнике, напиши «Проверить».',
        sheet:beside([['Заказ','Код','Цена'],['Анна','Ч2',''],['Борис','Ч9',''],['Вера','Ч1',''],['Глеб','Ч4',''],['Дина','Ч7','']],...codes),target:'C2:C6',right:'=ЕСЛИОШИБКА(ВПР(B2;E$2:F$5;2;0);"Проверить")',
        hint:'Сначала обычный ВПР. Потом оберни его в ЕСЛИОШИБКА и напиши слово в кавычках.',
        why:'Два кода с опечаткой не потерялись: теперь видно, какие заказы перепроверить.'},
      {title:'CR по источникам',text:'Какая доля гостей каждого источника заплатила? Пустая оплата значит, что не купил.',
        sheet:beside([['Источник','Оплата'],['Поиск',900],['Соцсети',''],['Поиск',''],['Письма',700],['Соцсети',500],['Поиск',1200],['Соцсети',''],['Письма',400],['Поиск',300],['Соцсети','']],['Источник','CR'],['Поиск',''],['Соцсети',''],['Письма','']),target:'E2:E4',formats:{E:'%'},right:'=СЧЁТЕСЛИМН(A$2:A$11;D2;B$2:B$11;">0")/СЧЁТЕСЛИ(A$2:A$11;D2)',
        hint:'Наверху СЧЁТЕСЛИМН: источник и оплата ">0". Внизу СЧЁТЕСЛИ: все гости этого источника.',
        why:'Поиск 75%, соцсети 25%, письма 100%. Но писем всего два, радоваться рано.'}
    ],[
      {title:'Соцсети без отмен',text:'Покажи день и сумму оплаченных заказов из соцсетей.',base:{orders},names,right:"SELECT day, amount\nFROM orders\nWHERE channel = 'social'\n  AND status = 'paid'",
        hint:"Порядок такой: SELECT, FROM, WHERE. Два условия соедини через AND, слова бери в одинарные кавычки: 'social', 'paid'.",
        why:'Два заказа: 1 200 и 1 900 ₽. Третий на 2 700 ₽ отменили, и он в ответ не попал.'},
      {title:'Крупные отмены',text:'Покажи номер и сумму двух самых крупных отменённых заказов. Крупный первым.',base:{orders},names,right:"SELECT id, amount\nFROM orders\nWHERE status = 'cancelled'\nORDER BY amount DESC\nLIMIT 2",
        hint:"После WHERE status = 'cancelled' идут ORDER BY с DESC и LIMIT.",
        why:'Отмены на 5 200 и 2 700 ₽. С них и начинают звонить: спросить, что пошло не так.'},
      {title:'Всё, кроме почты',text:'Номер, канал и сумма заказов с 1 по 3 апреля от 1 000 ₽. Без почты, крупные сверху.',base:{orders},names,right:"SELECT id, channel, amount\nFROM orders\nWHERE channel <> 'email'\n  AND day BETWEEN '2026-04-01' AND '2026-04-03'\n  AND amount >= 1000\nORDER BY amount DESC",
        hint:"Не равно пишут <>. Даты стоят в кавычках: BETWEEN '2026-04-01' AND '2026-04-03'. От 1 000 включает и 1 000.",
        why:'Пять заказов. Самый крупный на 5 200 ₽ сделан 4 апреля, поэтому его здесь нет.'}
    ],[
      {title:'Сводка источников',text:'Для каждого источника посчитай визиты и деньги. Столбцы: источник, визиты, деньги.',base:{visits},names,right:'SELECT source, COUNT(*), SUM(amount)\nFROM visits\nGROUP BY source',
        hint:'Визиты считает COUNT(*), деньги складывает SUM(amount). В конце GROUP BY по источнику.',
        why:'Поиск 4 400 ₽ за три визита, блог 1 800 ₽ тоже за три. Соцсети пока почти молчат.'},
      {title:'Сколько покупателей',text:'Сколько разных людей купили в каждом источнике? Столбцы: источник, люди.',base:{visits},names,right:'SELECT source, COUNT(DISTINCT user_id)\nFROM visits\nWHERE amount IS NOT NULL\nGROUP BY source',
        hint:'Сначала WHERE убирает визиты без покупки: amount IS NOT NULL. Потом COUNT(DISTINCT user_id).',
        why:'В поиске двое, в блоге и соцсетях по одному. Гость 53 купил дважды, но человек он один.'},
      {title:'Честный CPA',text:'Цена заказа по источникам, где заказов от пяти. Метки написаны по-разному, сведи их.',
        base:{ads:table('source day cost orders',['Search',1,4000,5],['search',2,2000,1],['SOCIAL',1,3000,3],['social',2,1500,2],['blog',1,900,2],['Blog',2,300,1],['email',1,600,6])},names,
        right:'SELECT LOWER(source), SUM(cost) / SUM(orders)\nFROM ads\nGROUP BY LOWER(source)\nHAVING SUM(orders) >= 5',
        hint:'LOWER(source) нужен и в SELECT, и в GROUP BY. Готовые группы отбирает HAVING.',
        why:'Почта 100 ₽, соцсети 900 ₽, поиск 1 000 ₽. Без LOWER соцсети распались бы и выпали из отчёта.'}
    ],[
      {title:'Клиенты из поиска',text:'Покажи имя и прибыль каждого заказа тех клиентов, кто пришёл из поиска.',base:{orders:deals,clients},names,right:"SELECT c.name, o.profit\nFROM orders o\nJOIN clients c ON o.client_id = c.id\nWHERE c.channel = 'search'",
        hint:"JOIN clients c ON o.client_id = c.id соединит таблицы. Потом WHERE c.channel = 'search'.",
        why:'Три заказа: два у Инны, один у Нины. Канал лежал в одной таблице, прибыль в другой.'},
      {title:'Заказы у каждого',text:'Имя и число заказов каждого клиента. Кто не заказывал, должен быть с нулём.',base:{clients,orders:deals},names,right:'SELECT c.name, COUNT(o.id)\nFROM clients c\nLEFT JOIN orders o ON o.client_id = c.id\nGROUP BY c.name',
        hint:'Начни с clients и возьми LEFT JOIN. Считай COUNT(o.id): звёздочка даст единицу и там, где пусто.',
        why:'У Олега честный ноль. Обычный JOIN его потерял бы, а COUNT(*) приписал бы ему заказ.'},
      {title:'Ценность клиента',text:'Прибыль на одного клиента по каналам. Кто не купил, тоже клиент: за него платили.',base:{clients,orders:deals},names,right:'SELECT c.channel,\n  SUM(o.profit) / COUNT(DISTINCT c.id)\nFROM clients c\nLEFT JOIN orders o ON o.client_id = c.id\nGROUP BY c.channel',
        hint:'Прибыль дели на COUNT(DISTINCT c.id): после соединения Инна стоит в двух строках. Олега сохранит LEFT JOIN.',
        why:'Поиск 4 500 ₽, соцсети 1 200 ₽, почта 900 ₽. Без Олега соцсети выглядели бы вдвое лучше.'}
    ],[
      {title:'Заголовок',text:'Напиши заголовок к таблице одной фразой: кто, что сделал и на сколько. С цифрами.',words:true,least:25,
        table:{heads:['Январь','Июнь'],rows:[['Почта, тыс. ₽','12','26'],['Поиск, тыс. ₽','18','26']]},
        asks:[['Назван канал',/почт|поиск|рассыл|email/i,'О ком речь? Назови канал.'],['Есть цифра',/26|вдвое|в два раза|2,2|117|в 1,4|44/i,'Нужна цифра из таблицы.'],['Сказано, что случилось',/вырос|раст|увелич|догна|сравн|прибав|больше|подня|обогна/i,'Скажи, что произошло: выросла, догнала?']],
        hint:'Возьми строку почты: было 12, стало 26. Скажи это как новость.',right:'Почта за полгода выросла с 12 до 26 тысяч и догнала поиск.',
        why:'Хороший заголовок понятен без графика. Если у тебя вышло «Прибыль каналов», это тема, а не вывод.'},
      {title:'Упали заявки',text:'Директор спрашивает, почему заявок вдвое меньше. Ответь: что случилось, где искать, что сделаешь.',words:true,least:70,
        table:{heads:['Было','Стало'],rows:[['Показы','40 000','40 000'],['Клики','800','800'],['Заявки','40','20']]},
        asks:[['Есть цифры',/(40|20|800|вдвое|50\s?%)/i,'Покажи цифры: было и стало.'],['Названо место',/сайт|форм|страниц|лендинг|после клик|конверс|\bcr\b/i,'Клики прежние. Где тогда теряются люди?'],['Есть действие',/провер|почин|исправ|посмотр|откро|сравн|протест|пройд|спрош|узна/i,'Что именно ты сделаешь? Нужен глагол.']],
        hint:'Реклама работает как раньше: показы и клики те же. Дальше человек попадает на сайт.',right:'Заявок стало 20 вместо 40, хотя кликов по-прежнему 800. Значит, теряем людей на сайте, а не в рекламе. Сегодня сам пройду форму с телефона и проверю, что менялось на странице.',
        why:'Сначала факт, потом место, потом действие. И честно: причина пока предположение, её ещё надо проверить.'},
      {title:'Куда вложить',text:'Есть 100 тысяч. Куда добавишь и почему? Назови цифру и риск. Так выглядит тестовое.',words:true,least:90,
        table:{heads:['Расход','Клиенты','Прибыль'],rows:[['Поиск, тыс. ₽','120','40','360'],['Соцсети, тыс. ₽','100','50','200'],['Почта, тыс. ₽','10','10','60']]},
        asks:[['Выбран канал',/поиск|соцсет|почт/i,'Куда деньги? Назови канал.'],['Есть расчёт',/\d/,'Сколько прибыли на рубль или сколько стоит клиент? Посчитай.'],['Назван риск',/риск|но |если|провер|недел|част|сначала|постепенн|предел|упр|дорож|огранич|баз/i,'Что может пойти не так? Как заметишь?']],
        hint:'Прибыль на рубль: поиск 360 / 120 = 3, соцсети 2, почта 6. Но хватит ли базы для почты?',right:'Добавлю в поиск: рубль рекламы там приносит 3 ₽, в соцсетях 2 ₽. У почты 6 ₽, но она упирается в размер базы. Риск: новые клики будут дороже. Поэтому сначала 30 тысяч на две недели, и если отдача ниже 2,5 ₽, остановлюсь.',
        why:'Здесь нет одного верного ответа. Работодатель смотрит, есть ли расчёт, риск и порог, при котором ты остановишься.'}
    ]
  ].map((shift,level)=>shift.map((q,i)=>({...q,level,i,line:q.words?undefined:q.right})));

  // ---------- What was typed ----------
  const english={SUM:'СУММ',AVERAGE:'СРЗНАЧ',COUNT:'СЧЁТ',MIN:'МИН',MAX:'МАКС',ROUND:'ОКРУГЛ',COUNTIF:'СЧЁТЕСЛИ',SUMIF:'СУММЕСЛИ',AVERAGEIF:'СРЗНАЧЕСЛИ',COUNTIFS:'СЧЁТЕСЛИМН',SUMIFS:'СУММЕСЛИМН',VLOOKUP:'ВПР',IF:'ЕСЛИ',IFERROR:'ЕСЛИОШИБКА',LOWER:'СТРОЧН',TRIM:'СЖПРОБЕЛЫ',
    СЧЕТ:'СЧЁТ',СЧЕТЕСЛИ:'СЧЁТЕСЛИ',СЧЕТЕСЛИМН:'СЧЁТЕСЛИМН'};
  const twins={А:'A',В:'B',С:'C',Е:'E',а:'A',в:'B',с:'C',е:'E'};
  // Everything but the words in quotes.
  const outside=(text,quote,act)=>text.split(new RegExp('('+quote+'[^'+quote+']*'+quote+')')).map((s,i)=>i%2?s:act(s)).join('');
  // Phones put curly quotes and long spaces, a Russian keyboard gives letters that only look Latin.
  const straight=text=>text.replace(/[\u00a0\u2009\u202f]/g,' ').replace(/[“”„«»]/g,'"').replace(/[‘’‚`]/g,"'").replace(/[–—−]/g,'-').trim();
  function formula(text){
    return outside(straight(text),'"',s=>s.replace(/\s+/g,'')
      .replace(/(^|[^A-Za-zА-Яа-яЁё])(\$?)([A-Za-zАВСЕавсе])(\$?)(\d+)/g,(_,before,a,col,b,row)=>before+a+(twins[col]||col.toUpperCase())+b+row)
      .replace(/([A-Za-zА-Яа-яЁё]+)(?=\()/g,word=>english[word.toUpperCase()]||word.toUpperCase()));
  }
  const request=text=>outside(straight(text),"'",s=>s.toLowerCase());
  // The answer of a line, or the reason why it could not be counted.
  function count(q,text){
    try{
      if(q.base)return line.run({line:text.replaceAll('[','(').replaceAll(']',')'),base:q.base},[]);
      return {cells:cells.fill(text,q.sheet,q.target)};
    }catch{return {error:'Не получилось прочитать'};}
  }
  // The same table on another day: a typed-in answer does not survive it.
  function tomorrow(q,way){
    const other=v=>typeof v==='number'?way?v*2+1:v*3:v;
    if(q.sheet)return {...q,sheet:q.sheet.map(r=>r.map(other))};
    const [first,...rest]=Object.keys(q.base),{columns,rows}=q.base[first];
    return {...q,base:{...Object.fromEntries(rest.map(k=>[k,q.base[k]])),
      // The numbers of the rows change too, unless another table refers to them.
      [first]:{columns,rows:way?rows.slice(1):rows.map(r=>r.map((v,i)=>columns[i]==='id'&&!rest.length?v+100:/id$|day/.test(columns[i])?v:other(v)))}}};
  }
  const near=(a,b)=>a===b||typeof a==='number'&&typeof b==='number'&&Math.abs(a-b)<1.01||a?.error&&b?.error;
  function alike(a,b){
    if(a.error||b.error)return !!a.error===!!b.error;
    if(a.cells)return a.cells.every((v,i)=>near(v,b.cells[i])&&(typeof v!=='number'||Math.abs(v-b.cells[i])<1e-6));
    const sorted=t=>t.rows.slice().sort((x,y)=>JSON.stringify(x)<JSON.stringify(y)?-1:1),x=sorted(a),y=sorted(b);
    return x.length===y.length&&x.every((r,i)=>r.length===y[i].length&&r.every((v,k)=>near(v,y[i][k])));
  }
  const faults={'#ИМЯ?':'Таблица не узнала запись. Проверь имя функции, кавычки и скобки.','#ДЕЛ/0!':'Деление на пустую ячейку. На то ли делишь и не уехала ли ссылка?',
    '#Н/Д':'Поиск ничего не нашёл. Проверь, что ищешь, и закрепи справочник долларом.','#ЗНАЧ!':'Число ждали, а пришёл текст или целый диапазон. Проверь ячейки.','#ССЫЛКА!':'Такой ячейки или столбца нет. Проверь адреса.'};
  const count1=n=>n%10===1&&n%100!==11?'строка':n%10>1&&n%10<5&&(n%100<12||n%100>14)?'строки':'строк';
  function checkSheet(q,typed){
    const text=formula(typed);
    if(text[0]!=='=')return {why:'Формула начинается со знака =.'};
    if(text.length>300||/\d{4,}/.test(text.replace(/"[^"]*"/g,'').match(/[A-Z]\$?\d+/g)?.join(' ')||''))return {why:'Слишком длинно. Хватит нескольких функций.'};
    const got=count(q,text),want=count(q,q.right);
    if(got.error)return {why:faults['#ИМЯ?']};
    const same=(a,b)=>line.same({cells:[a]},{cells:[b]}),bad=got.cells.findIndex((v,i)=>!same(v,want.cells[i]));
    if(bad<0){
      if([0,1].every(way=>{const day=tomorrow(q,way);return alike(count(day,text),count(day,day.right));}))return {good:true,result:got};
      return {result:got,why:'Сегодня сошлось, но завтра цифры в таблице сменятся, и ответ будет неверным. Бери всё из ячеек.'};
    }
    const slip=got.cells[bad],comma=/[A-Z]\$?\d+,|",|,"/.test(text)&&slip?.error==='#ИМЯ?';
    return {result:got,why:comma?'Части формулы разделяет точка с запятой, а не запятая.':
      bad&&/[A-Z]\d+:/.test(text)?'Первая строка верная, а ниже диапазон съехал. Что нужно закрепить долларом?':
      bad&&!/[A-Z]\$?\d/.test(text)?'Готовое число подошло одной строке. Для остальных нужна формула из ячеек.':bad&&!slip?.error?'Сошлось не везде. Проверь строку '+(cells.spot(q.target.split(':')[0])[0]+bad+1)+': чем она отличается от первой?':slip?.error?faults[slip.error]:
      typeof slip==='string'&&typeof want.cells[0]==='number'?'Вышел текст, а нужно число. Проверь столбец.':'Считается, но ответ другой. Перечитай задание: что на что делим, с чем сравниваем?'};
  }
  function checkQuery(q,typed){
    const text=request(typed);
    if(!text)return {why:'Начни со слова SELECT.'};
    if(text.length>700)return {why:'Слишком длинно. Хватит нескольких строк.'};
    const got=count(q,text),want=count(q,q.right);
    if(got.error){
      const bare=text.replace(/'[^']*'/g,'');
      return {result:got,why:/"/.test(bare)?'Текст в SQL берут в одинарные кавычки, а не в двойные.':/[а-яё]/.test(bare)?'В запросе есть русские буквы. Проверь раскладку.':
        !/^select/.test(text)?'Запрос начинается со слова SELECT.':'База не выполнила запрос. Прочитай её ответ, он говорит, где искать.'};
    }
    const a=got.rows,b=want.rows,wide=want.heads.length;
    if(line.same(got,want)){
      if([0,1].every(way=>{const day=tomorrow(q,way);return alike(count(day,text),count(day,day.right));}))return {good:true,result:got};
      return {result:got,why:'Сегодня сошлось, но на других данных ответ будет неверным. Отбирай по условию из задания, а не по готовым числам.'};
    }
    const bag=rows=>rows.map(r=>JSON.stringify(r)).sort().join(),mixed=rows=>rows.map(r=>JSON.stringify(r.map(v=>JSON.stringify(v)).sort())).sort().join();
    return {result:got,why:got.heads.length!==wide?'Столбцов вышло '+got.heads.length+', а нужно '+wide+'. Проверь SELECT.':
      bag(a)===bag(b)?'Строки верные, а порядок другой. Посмотри на ORDER BY.':mixed(a)===mixed(b)?'Всё верно, только столбцы стоят в другом порядке.':
      a.length!==b.length?'Вышло '+a.length+' '+count1(a.length)+', а нужно '+b.length+'. Проверь условия и группы.':'Число строк верное, а значения другие. Проверь, что считаешь.'};
  }
  // Words cannot be graded like a sum. Three simple signs are looked for, the rest is for
  // the player, who compares the text with an example.
  function checkWords(q,typed){
    const text=typed.trim().replace(/\s+/g,' '),marks=q.asks.map(([,test])=>test.test(text+' '));
    if(text.length<q.least)return {marks,why:'Маловато. Напиши полной фразой, как для живого человека.'};
    const miss=marks.indexOf(false);
    return miss<0?{good:true,marks}:{marks,why:q.asks[miss][2]};
  }
  const check=(q,typed)=>(q.words?checkWords:q.base?checkQuery:checkSheet)(q,typed);
  return {list,check,size:3};
})();
if(typeof module!=='undefined')module.exports=SoloTasks;
