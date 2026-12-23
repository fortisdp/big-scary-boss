'use strict';

// The advertising account: three clients, their search queries and the arithmetic of a week.
// Phrases and negative words are matched the way Yandex Direct does it, the numbers are invented.
const Campaign=(()=>{
  // ---------- Words ----------
  const endings='иями ями ами ого его ому ему ыми ими ах ях ов ев ей ой ый ий ая яя ое ее ые ие ом ем ам ям ую юю ых их ть а я о е ы и у ю ь й'.split(' ');
  const small=new Set('на в во для с со и по из от к до или за у о об'.split(' '));
  function stem(word){
    const w=word.toLowerCase().replaceAll('ё','е');
    if(!/[а-я]/.test(w))return w;
    const tail=endings.find(e=>w.endsWith(e)&&w.length-e.length>=3);
    // «Вакансий» and «вакансия», «ребёнок» and «ребёнка» meet after this.
    return (tail?w.slice(0,-tail.length):w).replace(/([а-я]{3})[иь]$/,'$1').replace(/([а-я]{2})[ео]к$/,'$1к');
  }
  const words=text=>(text.toLowerCase().match(/[a-zа-яё0-9]+/g)||[]).filter(w=>!small.has(w)).map(stem);
  // A phrase brings every query that has all its words, in any form and order.
  const fits=(phrase,query)=>{const own=words(query),need=words(phrase);return need.length>0&&need.every(w=>own.includes(w));};
  // One negative phrase per comma or line. A minus sign before a word is allowed too.
  const negatives=text=>[...new Set(text.toLowerCase().split(/[,;\n]|(?:^|\s)[-–—]/).map(s=>s.replace(/[!"+[\]]/g,'').trim().replace(/\s+/g,' ')).filter(s=>words(s).length))].slice(0,40);
  // A negative phrase that lies wholly inside the key phrase does not work.
  const cuts=(minus,key,query)=>fits(minus,query)&&!fits(minus,key);
  const source=(set,query)=>set.keys.find(key=>fits(key,query)&&!set.minus.some(m=>cuts(m,key,query)));

  // ---------- Clients ----------
  // Queries: text, searches a week, usual CTR %, buyers among a hundred clicks, price of a click.
  // The last mark hides a query until the first week shows it in the report.
  const late=true;
  const q=(text,n,ctr,cr,price,hidden=false,pay=1)=>({text,n,ctr:ctr/100,cr:cr/100,price,hidden,pay});
  const clients=[
    {name:'Пекарня «Тёплый хлеб»',buyers:10,did:'заказывают',title:'Торты на заказ',after:1,budget:7000,goal:{count:14,cpa:450},result:'Заказы',unit:['заказ','заказа','заказов'],
      brief:'Печём торты на заказ за два дня, от 2 500 ₽, доставка по городу бесплатно. Рецептами не делимся. Нужны заказы.',
      phrases:['торт на заказ','торт с доставкой','торт на день рождения','детский торт','торт','рецепт торта','торт своими руками','кондитерская рядом'],
      bids:[15,30,45,70],
      queries:[q('торт на заказ',520,11,10,40),q('торт на заказ с доставкой',190,12,12,42),q('торт на заказ цена',160,10,9,38),q('заказать торт на день рождения',240,11,10,38),q('детский торт на заказ',170,11,11,36),
        q('торт на заказ недорого',130,9,5,30),q('торт рецепт',2600,4,0,9),q('торт на день рождения своими руками',620,6,0,16),q('торт на день рождения фото',540,7,.4,15),
        q('рецепт детского торта',480,5,0,12,late),q('торт на заказ вакансии',150,9,0,22,late),q('курсы торты на заказ',210,9,0,26,late),q('торт наполеон калории',700,4,0,8,late),q('кондитерская рядом',300,6,2,24),q('торт с доставкой',150,11,10,40)],
      facts:[/2\s?500/,/доставк/,/два дня|2 дня|за 2|48 час/],factsName:'цена от 2 500 ₽, два дня, доставка',
      lies:[[/скидк|акци|%/,'Скидок у пекарни нет. Обещай только то, что правда.'],[/рецепт/,'Рецептами пекарня не делится, и такие гости не закажут.'],[/за час|сегодня|за день/,'Торт готовят два дня. Быстрее не получится.']],
      example:'Торт на заказ от 2 500 ₽ за два дня\nДоставим по городу бесплатно. Выберите начинку и закажите сейчас!',
      minus:'рецепт, своими руками, фото, вакансии, курсы'},
    {name:'Мастерская «Два колеса»',buyers:12,did:'оставляют заявку',title:'Ремонт велосипедов',after:3,budget:5000,goal:{count:17,cpa:200},result:'Заявки',unit:['заявка','заявки','заявок'],
      brief:'Чиним велосипеды за один день, диагностика бесплатно, гарантия 3 месяца. Запчасти и велосипеды не продаём. Денег мало, считай ставку.',
      phrases:['ремонт велосипедов','ремонт велосипеда рядом','настройка велосипеда','веломастерская','замена камеры велосипеда','велосипед','купить велосипед','ремонт'],
      bids:[12,22,35,60],
      queries:[q('ремонт велосипедов',560,11,12,22),q('ремонт велосипедов рядом',260,13,15,24),q('веломастерская',240,12,13,21),q('настройка велосипеда цена',150,11,11,19),q('ремонт велосипедов цена',180,11,11,21),q('замена камеры велосипеда',210,9,8,18),
        q('велосипед купить',2900,5,.2,28),q('ремонт квартир',3200,3,0,45),q('настройка велосипеда своими руками',330,8,0,12),q('ремонт велосипедов видео',290,7,0,11),
        q('запчасти для ремонта велосипедов',260,10,0,17,late),q('ремонт детских колясок и велосипедов',120,9,2,18,late),q('веломастерская вакансии',110,9,0,15,late),q('ремонт электровелосипедов',170,9,.5,20,late),q('велосипед прокат',800,4,0,15,late),q('замена камеры велосипеда видео',190,8,0,11,late),q('ремонт телефонов',1900,3,0,30,late)],
      facts:[/один день|1 день|за день/,/диагностик/,/гаранти|3 месяц/],factsName:'один день, диагностика, гарантия',
      lies:[[/скидк|акци|%/,'Скидок нет. Человек приедет и уйдёт злым.'],[/прода|купит|запчаст/,'Мастерская ничего не продаёт, такие клики пропадут.'],[/за час|за 30|10 минут/,'Обещаем один день, а не час.']],
      example:'Ремонт велосипедов за один день\nБесплатная диагностика, гарантия 3 месяца. Запишитесь на сегодня!',
      minus:'купить, своими руками, видео, запчасти, вакансии, прокат, электровелосипедов'},
    {name:'Школа «Хеллоу»',buyers:5,did:'доходят до оплаты',title:'Английский для взрослых',after:5,budget:15000,goal:{count:7,cpa:1800},result:'Оплаты',unit:['оплата','оплаты','оплат'],leads:true,
      brief:'Английский онлайн для взрослых. Пробный урок бесплатно, месяц 6 000 ₽, занятия по вечерам. Детей не учим. Считаем оплаты, а не заявки.',
      phrases:['английский для взрослых','курсы английского онлайн','репетитор по английскому','английский для работы','английский для детей','английский бесплатно','английский язык','перевод с английского'],
      bids:[30,55,80,120],
      queries:[q('английский для взрослых',300,10,14,62,false,.4),q('курсы английского онлайн',520,10,12,70,false,.33),q('английский для работы',210,10,13,60,false,.4),q('курсы английского онлайн вечером',90,12,16,58,false,.45),q('репетитор по английскому онлайн',330,9,11,66,false,.28),q('репетитор по английскому для взрослых',130,11,14,64,false,.4),
        q('английский для детей',900,9,18,48,false,.01),q('английский язык учить бесплатно',1300,8,16,22,false,.01),q('курсы английского онлайн бесплатно',800,10,22,34,false,.01),q('перевод с английского',4000,2,0,12),
        q('репетитор по английскому егэ',420,10,17,52,late,.01),q('курсы английского онлайн для детей',380,10,19,50,late,.01),q('английский для взрослых скачать',260,9,8,18,late,0),q('английский для работы вакансии',190,9,3,30,late,0),q('английский язык 5 класс',1500,6,4,14,late,0),q('репетитор по английскому для ребенка',290,10,18,50,late,.01)],
      facts:[/пробн|бесплатн/,/6\s?000/,/вечер/],factsName:'пробный урок, 6 000 ₽ в месяц, вечера',
      lies:[[/скидк|акци|%/,'Скидок нет. Есть бесплатный пробный урок.'],[/дет|ребен|ребён|школьник/,'Детей школа не учит. Эти заявки не оплатят.'],[/за месяц|за неделю|гарантир/,'Заговорить за месяц никто не обещал. Модерация и ученики спросят.']],
      example:'Английский для взрослых онлайн\nПробный урок бесплатно, месяц 6 000 ₽, занятия вечером. Запишитесь!',
      minus:'детей, ребёнка, бесплатно, егэ, класс, скачать, вакансии'}
  ].map((c,index)=>({...c,index}));

  // ---------- The advertisement ----------
  const limits={title:56,text:81};
  const split=ad=>{const [title='',...rest]=ad.split('\n');return {title:title.trim().replace(/\s+/g,' '),text:rest.join(' ').trim().replace(/\s+/g,' ')};};
  const calls=/закаж|выбер|запиш|узна|позвон|остав|приход|приез|получ|попроб|начн|рассчит|привоз|смотр/i;
  // First what a moderator would send back, then five things that make people click.
  function review(client,set){
    const {title,text}=split(set.ad),all=title+' '+text;
    const stop=!title?'Напиши заголовок в первой строке.':!text?'Заголовок есть. Со второй строки напиши текст.':
      title.length>limits.title?'Заголовок длиннее '+limits.title+' знаков. Убери лишнее.':text.length>limits.text?'Текст длиннее '+limits.text+' знаков. Оставь главное.':
      /[А-ЯЁA-Z]{5,}/.test(all)?'Слова заглавными буквами модерация не пропустит.':/[!?]{2,}/.test(all)?'Хватит одного знака. Лишние модерация вернёт.':
      /(\d[\s()-]*){10,}|@|https?:|www\./i.test(all)?'Телефон и адрес сайта в тексте писать нельзя, для них есть свои поля.':
      /лучш|№\s?1|номер один|самы[йемх]/i.test(all)?'«Лучший» надо доказать. Замени фактом из письма клиента.':
      client.lies.find(([test])=>test.test(all.toLowerCase()))?.[1];
    const facts=client.facts.filter(test=>test.test(all.toLowerCase())).length;
    const marks=[set.keys.some(key=>fits(key,title)),facts>0,facts>1,calls.test(all),text.length>=35];
    return {title,text,stop,marks,score:marks.filter(Boolean).length};
  }
  const signs=['Ключ сверху','Факт','Ещё факт','Призыв','Полный текст'];

  // ---------- A week ----------
  const round=Math.round;
  function week(client,set){
    const {score}=review(client,set),paying=client.queries.flatMap(query=>{
      const key=source(set,query.text);
      if(!key)return [];
      const share=Math.min(.95,.85*(set.bid/query.price)**.9),cpc=Math.min(set.bid,query.price*.92*Math.max(1,set.bid/query.price)**.5);
      const shows=query.n*share,clicks=shows*query.ctr*(.5+.11*score);
      return [{query,key,shows,clicks,cpc}];
    });
    const need=paying.reduce((sum,r)=>sum+r.clicks*r.cpc,0),part=Math.min(1,client.budget/need||1);
    let wait=0,owed=0;
    const rows=paying.map(({query,key,shows,clicks,cpc})=>{
      const n=part<1?Math.floor(clicks*part):round(clicks*part);
      wait+=n*query.cr;const leads=Math.floor(wait+1e-9);wait-=leads;
      owed+=n*query.cr*query.pay;const sales=Math.min(leads,Math.floor(owed+1e-9));owed-=sales;
      return {text:query.text,key,shows:round(shows*part),clicks:n,cost:round(n*cpc),leads,sales:client.leads?sales:leads,empty:query.cr*query.pay<.015};
    }).filter(r=>r.shows).sort((a,b)=>b.cost-a.cost);
    const sum=name=>rows.reduce((s,r)=>s+r[name],0);
    const total={shows:sum('shows'),clicks:sum('clicks'),cost:sum('cost'),leads:sum('leads'),sales:sum('sales'),wasted:rows.filter(r=>r.empty).reduce((s,r)=>s+r.cost,0)};
    total.ctr=total.shows?total.clicks/total.shows*100:0;total.cpc=total.clicks?total.cost/total.clicks:0;total.cpa=total.sales?total.cost/total.sales:0;
    total.days=part<1?Math.max(1,Math.ceil(7*part)):7;
    total.good=total.sales>=client.goal.count&&total.cpa<=client.goal.cpa;
    return {rows,total,score,bid:set.bid};
  }
  // The most expensive mistake first. The second value is the page where it is mended.
  function advice(client,set,{rows,total,score}){
    const worst=rows.find(r=>r.empty);
    if(!total.clicks)return ['Показов почти нет. Проверь ключи и ставку.','keys'];
    const guilty=worst?rows.filter(r=>r.key===worst.key):[],bad=guilty.reduce((s,r)=>s+r.cost,0);
    if(total.wasted>total.cost*.12&&client.phrases.indexOf(worst.key)>3&&guilty.every(r=>r.empty))return ['Ключ «'+worst.key+'» приводит не тех: '+money(bad)+' впустую. Сними его.','keys'];
    // The second half of the phrases is the weak one, the first is only mended by negative words.
    const leak=()=>['Впустую ушло '+money(total.wasted)+'. Больше всех съел запрос «'+worst.text+'». Каким словом его отсечь?','minus'];
    if(total.wasted>total.cost*.12)return leak();
    if(total.days<7)return ['Деньги кончились на '+total.days+'-й день. Ставка велика для такого бюджета.','bid'];
    if(score<4)return ['Объявление видят, но кликают мало. Добавь факт, призыв или ключ в заголовок.','ad'];
    if(total.cpa>client.goal.cpa&&worst)return leak();
    if(total.cpa>client.goal.cpa)return ['Клик дорогой: в среднем '+money(total.cpc)+'. Попробуй ставку ниже.','bid'];
    if(set.bid<client.queries[0].price)return ['Цена хорошая, а показов мало. Попробуй ставку выше.','bid'];
    return ['Всё чисто, но людей мало. Добавь ключи тех, кто готов купить.','keys'];
  }
  const money=n=>String(round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' ₽';
  // What the client sees before the start: the service of query statistics shows only the frequent ones.
  const forecast=(client,keys,all=false)=>client.queries.filter(({text,hidden})=>(all||!hidden)&&keys.some(key=>fits(key,text)));
  const demand=(client,key)=>client.queries.filter(({text})=>fits(key,text)).reduce((s,{n})=>s+n,0);
  const count=(n,[one,few,many])=>n+' '+(n%10===1&&n%100!==11?one:n%10>1&&n%10<5&&(n%100<12||n%100>14)?few:many);
  // What the negative words do right now, and a slip worth a warning.
  function sift(client,set,queries){
    const list=queries.map(q=>({...q,off:!source(set,q.text)})),one=set.minus.find(m=>words(m).length>1&&!queries.some(({text})=>fits(m,text))&&words(m).some(w=>queries.some(({text})=>words(text).includes(w))));
    const idle=set.minus.find(m=>set.keys.some(key=>fits(m,key))),good=list.find(q=>q.off&&q.cr*q.pay>=.015),gone=list.filter(q=>q.off).length;
    const why=one?'«'+one+'» это одна фраза: сработает, только если в запросе есть все её слова. Раздели запятой.':
      idle?'«'+idle+'» есть в твоём ключе «'+set.keys.find(key=>fits(idle,key))+'», поэтому там не сработает.':
      good?'Осторожно: ты отсёк и покупателя, «'+good.text+'».':
      gone?'Отсечено '+count(gone,['запрос','запроса','запросов'])+' из '+list.length+'.':'Впиши через запятую слова из запросов тех, кто не купит.';
    return {list,why,slip:!!(one||idle||good)};
  }
  // The finished campaign as a case for a portfolio. It says honestly that the client is invented.
  const price=([n,cost])=>money(n?cost/n:cost);
  const line=(client,{last})=>client.title+': '+count(last[0],client.unit)+' по '+price(last)+' при цели '+money(client.goal.cpa);
  function story(client,{weeks,first,last,title,text}){
    return ['Учебный кейс. '+client.title,'Задача: '+client.goal.count+' '+client.unit[2]+' в неделю не дороже '+money(client.goal.cpa)+', бюджет '+money(client.budget)+'.',
      'Сделал: собрал ключевые фразы и минус-слова, написал объявление «'+title+'», рассчитал ставку, разобрал отчёт по запросам.',
      weeks>1?'Было на первой неделе: '+count(first[0],client.unit)+(first[0]?' по '+price(first):'')+'.':'Цель выполнена с первой недели.',
      (weeks>1?'Стало на '+weeks+'-й неделе: ':'Итог: ')+count(last[0],client.unit)+' по '+price(last)+'.','Клиент вымышленный, кампания из симулятора BIG SCARY BOSS.'];
  }
  const blank=client=>({keys:[],minus:[],words:'',ad:'',bid:0});
  return {clients,count,sift,line,story,stem,words,fits,negatives,cuts,source,review,split,signs,limits,week,advice,forecast,demand,blank,money};
})();
if(typeof module!=='undefined')module.exports=Campaign;
