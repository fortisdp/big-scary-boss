'use strict';

// The last part of every lesson: the player's own task. There are two for each of the
// twenty-one skills. The first is solved together with Li, the second alone. Every set of
// numbers ends in a round answer, and a common mistake gets a reply of its own.
const OwnTasks=(()=>{
  const node=typeof module!=='undefined';
  const {card,problem,many}=node?require('./sheet.js'):Sheet,n=(node?require('./formula.js'):Formula).format;
  const rub='₽',pct='%',men='чел.';
  const of=(share,v)=>v*share/100;
  const list=[
    // ---------- 1. Advertising ----------
    [
      problem('Реклама дегустации собрала заявки, но дошли не все. Сколько стоил один гость?',rub,'a÷c',
        [[6000,60,24],[4500,50,30],[8400,70,28],[5400,90,36]],(cost,leads,came)=>({
          cards:[card('Расходы',cost,rub),card('Заявки',leads),card('Пришли',came,men)],answer:cost/came,
          hint:'Чай пьют те, кто пришёл. Раздели расходы на них.',
          why:n(cost)+' / '+came+' = '+n(cost/came)+' ₽ за гостя. Заявка стоила '+n(cost/leads)+' ₽, но дошли не все.',
          traps:[[cost/leads,'Это цена заявки. Раздели расходы на тех, кто пришёл.']]})),
      problem('Афишу на сайте показали много раз. Сколько стоила тысяча показов?',rub,'a÷b×M',
        [[9000,60000],[7200,40000],[12500,50000],[9600,80000]],(cost,views)=>({
          cards:[card('Расходы',cost,rub),card('Показы',views)],answer:cost/views*1000,
          hint:'Найди цену одного показа и умножь её на 1000.',
          why:n(cost)+' / '+n(views)+' × 1000 = '+n(cost/views*1000)+' ₽. Это CPM. По нему сравнивают площадки с разным числом показов.',
          traps:[[cost/views,'Это цена одного показа. CPM считают за тысячу.']]}))
    ],[
      problem('Приложение установили многие, стол заказали не все. Сколько стоит одна бронь?',rub,'a÷c',
        [[12000,240,40],[9000,300,36],[15000,250,60],[8000,200,50]],(cost,installs,booked)=>({
          cards:[card('Расходы',cost,rub),card('Установки',installs),card('Брони',booked)],answer:cost/booked,
          hint:'Нам нужна бронь, а не установка. На что тогда делить расходы?',
          why:n(cost)+' / '+booked+' = '+n(cost/booked)+' ₽ за бронь, это CPA. Установка стоила '+n(cost/installs)+' ₽, но сама она денег не приносит.',
          traps:[[cost/installs,'Это CPI, цена установки. Раздели расходы на брони.']]})),
      problem('Бюджет прежний, а броней стало меньше. На сколько рублей подорожала бронь?',rub,'a÷c-a÷b',
        [[12000,40,30],[14000,70,50],[9000,45,36],[24000,80,60]],(cost,before,after)=>({
          cards:[card('Бюджет',cost,rub),card('Броней было',before),card('Броней стало',after)],answer:cost/after-cost/before,
          hint:'Посчитай цену брони до и после. Потом вычти старую из новой.',
          why:'Было '+n(cost)+' / '+before+' = '+n(cost/before)+' ₽, стало '+n(cost)+' / '+after+' = '+n(cost/after)+' ₽. Подорожала на '+n(cost/after-cost/before)+' ₽.',
          traps:[[cost/after,'Это новая цена брони. На сколько она выросла?'],[cost/before-cost/after,'Бронь подорожала, значит из новой цены вычитаем старую.']]}))
    ],[
      problem('Показы рекламы куплены. Сколько заказов они принесут?','зак.','a×b×c',
        [[50000,2,5],[80000,1.5,5],[120000,1,4],[40000,3,5]],(views,ctr,cr)=>({
          cards:[card('Показы',views),card('CTR',ctr,pct),card('CR',cr,pct)],answer:of(cr,of(ctr,views)),
          hint:'Сначала найди клики из показов, потом заказы из кликов.',
          why:n(views)+' × '+n(ctr)+'% = '+many(of(ctr,views),'клик','клика','кликов')+'. Из них закажут '+cr+'%, это '+n(of(cr,of(ctr,views)))+'.',
          traps:[[of(ctr,views),'Это клики. Заказывает только часть кликнувших.'],[of(cr,views),'CR считают от кликов, а не от показов.']]})),
      problem('К открытию нужны заказы. Сколько показов для этого купить?','','a÷c÷b',
        [[30,2,5],[24,1.5,4],[45,3,5],[36,2,3]],(orders,ctr,cr)=>({
          cards:[card('Нужно заказов',orders),card('CTR',ctr,pct),card('CR',cr,pct)],answer:orders/cr/ctr*10000,
          hint:'Иди назад. Сколько кликов дадут эти заказы? Сколько показов дадут эти клики?',
          why:orders+' / '+cr+'% = '+many(orders/cr*100,'клик','клика','кликов')+'. '+n(orders/cr*100)+' / '+n(ctr)+'% = '+many(orders/cr/ctr*10000,'показ','показа','показов')+'.',
          traps:[[orders/cr*100,'Столько нужно кликов. А сколько показов?']]}))
    ],
    // ---------- 2. Audience ----------
    [
      problem('Из-за долгой доставки часть заказов отменяют. Сколько выручки уходит за месяц?',rub,'a×b×c',
        [[1200,10,900],[800,15,1500],[2000,6,700],[1500,8,1200]],(orders,lost,check)=>({
          cards:[card('Заказы',orders),card('Отменяют',lost,pct),card('Средний чек',check,rub)],answer:of(lost,orders)*check,
          hint:'Найди, сколько заказов отменили, и умножь на средний чек.',
          why:n(orders)+' × '+lost+'% = '+many(of(lost,orders),'отмена','отмены','отмен')+'. По '+n(check)+' ₽ каждая: '+n(of(lost,orders)*check)+' ₽ в месяц. Теперь видно, сколько можно вложить в доставку.',
          traps:[[of(lost,orders),'Это отменённые заказы. Переведи их в рубли.']]})),
      problem('На телефонах сломалась кнопка оплаты. Сколько заказов теряем сверх обычного?','зак.','c-d=Ca×b×y',
        [[5000,60,6,2],[3000,70,5,1],[8000,45,4,1.5],[2500,64,7,2]],(orders,phones,now,usual)=>({
          cards:[card('Заказы, неделя',orders),card('С телефона',phones,pct),card('Сбой сейчас',now,pct),card('Сбой обычно',usual,pct)],
          answer:of(now-usual,of(phones,orders)),
          hint:'Часть сбоев была всегда. Найди прибавку и возьми только заказы с телефона.',
          why:'Сбоев больше на '+n(now-usual)+' п.\u00a0п. С телефона '+n(orders)+' × '+phones+'% = '+many(of(phones,orders),'заказ','заказа','заказов')+'. Из них теряем '+n(of(now-usual,of(phones,orders)))+'.',
          traps:[[of(now,of(phones,orders)),'Обычные сбои были и раньше. Считай только прибавку.'],[of(now-usual,orders),'Сломалось только на телефонах. Возьми их долю.']]}))
    ],[
      problem('Письмо доставили подписчикам. Сколько человек перейдёт по ссылке?',men,'a×b×c',
        [[5000,30,12],[8000,25,10],[6000,40,15],[4000,35,20]],(sent,open,click)=>({
          cards:[card('Доставлено',sent),card('OR',open,pct),card('CTOR',click,pct)],answer:of(click,of(open,sent)),
          hint:'OR показывает долю открывших. CTOR считают уже от них.',
          why:n(sent)+' × '+open+'% = '+n(of(open,sent))+' открыли. Из них перейдут '+click+'%, это '+n(of(click,of(open,sent)))+'.',
          traps:[[of(click,sent),'CTOR считают от открывших, а не от всех писем.'],[of(open,sent),'Это открывшие. По ссылке перейдёт только часть.']]})),
      problem('Гости ответили, готовы ли советовать нас друзьям. Какой вышел NPS?','п.','a-c=Ca+b+c=Cy÷z',
        [[120,50,30],[90,45,15],[66,30,24],[140,30,30]],(fans,calm,critics)=>({
          cards:[card('Сторонники',fans,men),card('Нейтральные',calm,men),card('Критики',critics,men)],answer:(fans-critics)/(fans+calm+critics)*100,
          hint:'Из сторонников вычти критиков и раздели на всех, кто ответил.',
          why:fans+' - '+critics+' = '+(fans-critics)+'. Ответили '+(fans+calm+critics)+'. '+(fans-critics)+' / '+(fans+calm+critics)+' = '+n((fans-critics)/(fans+calm+critics)*100)+'%, это и есть NPS. Нейтральные входят только в общее число.',
          traps:[[fans/(fans+calm+critics)*100,'Это доля сторонников. Вычти из неё долю критиков.'],[fans-critics,'Это разница в людях. Раздели её на всех, кто ответил.']]}))
    ],[
      problem('Какая доля месячной аудитории заходит каждый день?',pct,'a÷c',
        [[1800,5000,9000],[1200,3200,4800],[900,3500,6000],[3600,7000,12000]],(day,week,month)=>({
          cards:[card('DAU',day,men),card('WAU',week,men),card('MAU',month,men)],answer:day/month*100,
          hint:'Сравни людей за день с теми, кто был хотя бы раз за месяц.',
          why:n(day)+' / '+n(month)+' = '+n(day/month*100)+'%. В среднем человек бывает у нас '+n(day/month*30)+' дн. из 30.',
          traps:[[day/week*100,'Ты сравнил день с неделей. В вопросе месяц.']]})),
      problem('Часть базы отписалась, пришли новые. Сколько подписчиков стало?',men,'a-a×b+c',
        [[5000,12,900],[8000,15,1000],[3000,10,450],[6000,20,1500]],(base,gone,fresh)=>({
          cards:[card('Было',base,men),card('Ушли',gone,pct),card('Пришли',fresh,men)],answer:base-of(gone,base)+fresh,
          hint:'Сначала убери ушедших, потом прибавь новых.',
          why:'Ушли '+n(base)+' × '+gone+'% = '+n(of(gone,base))+'. '+n(base)+' - '+n(of(gone,base))+' + '+n(fresh)+' = '+n(base-of(gone,base)+fresh)+'. Новые могут прятать уход старых, поэтому смотри на обе цифры.',
          traps:[[base+fresh,'Ушедших забыли вычесть.'],[base-of(gone,base),'Новых забыли прибавить.']]}))
    ],
    // ---------- 3. Funnel ----------
    [
      problem('Какая доля гостей сайта доходит до оплаты?',pct,'a×b×c',
        [[12,50,60],[10,40,75],[15,60,50],[20,45,40]],(cart,form,paid)=>({
          cards:[card('В корзину',cart,pct),card('Оформляют',form,pct),card('Платят',paid,pct)],answer:cart*form*paid/10000,
          hint:'Каждый шаг считают от предыдущего. Перемножь доли.',
          why:cart+'% × '+form+'% × '+paid+'% = '+n(cart*form*paid/10000)+'%. Из 1000 гостей заплатят '+n(cart*form*paid/1000)+'.',
          traps:[[cart*form/100,'Это те, кто начал оформлять. Остался ещё один шаг.']]})),
      problem('Раньше до корзины доходило больше гостей. Сколько заказов теряем теперь?','зак.','b-c=Ca×y×d',
        [[10000,10,7,25],[20000,12,9,30],[15000,8,6,40],[8000,15,10,20]],(guests,was,now,buy)=>({
          cards:[card('Гости',guests,men),card('Корзина была',was,pct),card('Корзина стала',now,pct),card('Покупают',buy,pct)],
          answer:of(buy,of(was-now,guests)),
          hint:'Узнай, сколько корзин пропало. Купила бы только часть этих людей.',
          why:'Пропало '+was+'% - '+now+'% = '+(was-now)+'%, это '+many(of(was-now,guests),'корзина','корзины','корзин')+'. Купили бы '+buy+'% из них: '+n(of(buy,of(was-now,guests)))+'.',
          traps:[[of(was-now,guests),'Столько пропало корзин. Купила бы только часть.'],[of(buy,of(now,guests)),'Это заказы, которые остались. А сколько потеряли?']]}))
    ],[
      problem('Заявок много, но подходит не каждая. Сколько стоит одна подходящая?',rub,'a÷b',
        [[350,25],[240,40],[450,30],[280,35]],(cpl,fit)=>({
          cards:[card('CPL',cpl,rub),card('Подходят',fit,pct)],answer:cpl/fit*100,
          hint:'За неподходящие мы тоже заплатили. Раздели цену заявки на долю подходящих.',
          why:cpl+' / '+fit+'% = '+n(cpl/fit*100)+' ₽. В эту цену вошли и заявки, которые не подошли.',
          traps:[[of(fit,cpl),'Подходящая не может стоить дешевле обычной.']]})),
      problem('Есть план по сделкам. Сколько заявок собрать, если часть отсеется?','','a÷c÷b',
        [[24,30,40,500],[18,25,45,400],[30,40,25,350],[36,20,60,600]],(deals,fit,buy,cpl)=>({
          cards:[card('План, сделки',deals),card('Подходят',fit,pct),card('Покупают',buy,pct),card('CPL',cpl,rub)],answer:deals/buy/fit*10000,
          hint:'Иди от сделок назад, к заявкам. Одна карточка здесь лишняя.',
          why:deals+' / '+buy+'% = '+many(deals/buy*100,'подходящая','подходящие','подходящих')+'. '+n(deals/buy*100)+' / '+fit+'% = '+many(deals/buy/fit*10000,'заявка','заявки','заявок')+'. Цена заявки не понадобилась.',
          traps:[[deals/buy*100,'Столько нужно подходящих. Заявок понадобится больше.']]}))
    ],[
      problem('Какую долю прежних клиентов удалось сохранить?',pct,'b-c=÷a',
        [[400,420,100],[250,255,80],[500,520,70],[300,300,45]],(before,after,fresh)=>({
          cards:[card('Было',before,men),card('Стало',after,men),card('Из них новые',fresh,men)],answer:(after-fresh)/before*100,
          hint:'Убери новых. Сравни оставшихся с тем, сколько было.',
          why:after+' - '+fresh+' = '+(after-fresh)+' прежних. '+(after-fresh)+' / '+before+' = '+n((after-fresh)/before*100)+'%. Это CRR, новые в него не входят.',
          traps:[[after/before*100,'Сюда попали новые клиенты. Вычти их.']]})),
      problem('Письмо вернёт часть ушедших. Сколько выручки они принесут за год?',rub,'a×b×c×d',
        [[300,10,12,800],[500,8,6,1500],[400,15,4,1200],[250,12,10,900]],(gone,back,times,check)=>({
          cards:[card('Ушли',gone,men),card('Вернутся',back,pct),card('Покупок в год',times),card('Средний чек',check,rub)],answer:of(back,gone)*times*check,
          hint:'Сколько человек вернётся? Сколько каждый потратит за год?',
          why:gone+' × '+back+'% = '+many(of(back,gone),'человек','человека','человек')+'. Каждый потратит '+times+' × '+n(check)+' = '+n(times*check)+' ₽. Вместе '+n(of(back,gone)*times*check)+' ₽.',
          traps:[[of(back,gone)*check,'Это по одной покупке. А за год?'],[gone*times*check,'Вернутся не все, а только часть.']]}))
    ],
    // ---------- 4. Analytics ----------
    [
      problem('Реклама принесла выручку. Сколько прибыли осталось после неё?',rub,'a×b-c',
        [[240000,35,60000],[300000,40,90000],[180000,30,60000],[500000,25,110000]],(sales,margin,ads)=>({
          cards:[card('Выручка',sales,rub),card('Маржа',margin,pct),card('Реклама',ads,rub)],answer:of(margin,sales)-ads,
          hint:'Выручка ещё не прибыль. Возьми от неё маржу и вычти рекламу.',
          why:n(sales)+' × '+margin+'% = '+n(of(margin,sales))+' ₽ маржи. Минус реклама '+n(ads)+' ₽: '+n(of(margin,sales)-ads)+' ₽.'+(of(margin,sales)<ads?' Реклама в убытке.':''),
          traps:[[sales-ads,'Сам товар тоже стоит денег. Начни с маржи.'],[of(margin,sales),'Это маржа. Вычти из неё рекламу.']]})),
      problem('Какой ROAS у этой рекламы?',pct,'c×d÷b',
        [[2000,25,3,2500],[5000,30,4,1800],[3000,40,5,2000],[4000,15,2,1500]],(clicks,cpc,cr,check)=>({
          cards:[card('Клики',clicks),card('CPC',cpc,rub),card('CR',cr,pct),card('AOV',check,rub)],answer:of(cr,check)/cpc*100,
          hint:'ROAS показывает, сколько выручки вернул рубль рекламы. Посчитай обе суммы.',
          why:'Выручка '+n(clicks)+' × '+cr+'% × '+n(check)+' = '+n(of(cr,clicks)*check)+' ₽. Реклама '+n(clicks)+' × '+cpc+' = '+n(clicks*cpc)+' ₽. ROAS '+n(of(cr,check)/cpc*100)+'%.',
          traps:[[of(cr,clicks)*check,'Это выручка. Раздели её на расходы.'],[clicks*cpc,'Это расходы. А сколько выручки они вернули?']]}))
    ],[
      problem('Сколько прибыли приносит подписчик за всё время?',rub,'a×b÷c',
        [[600,70,10],[400,60,8],[900,50,5],[750,40,5]],(arpu,margin,churn)=>({
          cards:[card('ARPU, месяц',arpu,rub),card('Маржа',margin,pct),card('Отток, месяц',churn,pct)],answer:arpu*margin/churn,
          hint:'Средний срок равен 1 / отток. Умножь его на прибыль за месяц.',
          why:arpu+' × '+margin+'% = '+n(of(margin,arpu))+' ₽ в месяц. При оттоке '+churn+'% человек с нами '+n(100/churn)+' мес. LTV '+n(arpu*margin/churn)+' ₽.',
          traps:[[arpu/churn*100,'Это выручка за всё время. Оставь от неё только маржу.']]})),
      problem('За сколько месяцев вернутся деньги на привлечение клиента?','мес.','a÷b÷c',
        [[3600,800,75],[4500,1000,50],[2400,500,60],[6000,1250,40]],(cac,arpu,margin)=>({
          cards:[card('CAC',cac,rub),card('ARPU, месяц',arpu,rub),card('Маржа',margin,pct)],answer:cac/of(margin,arpu),
          hint:'Каждый месяц возвращает не весь платёж, а только маржу с него.',
          why:n(arpu)+' × '+margin+'% = '+n(of(margin,arpu))+' ₽ в месяц. '+n(cac)+' / '+n(of(margin,arpu))+' = '+n(cac/of(margin,arpu))+' мес. До этого клиент ещё в минусе.',
          traps:[[cac/arpu,'Часть платежа уходит на сам сервис. Возьми маржу.']]}))
    ],[
      problem('Какую долю выручки сохранили прежние клиенты? Нужен NRR.',pct,'a-b+c=÷a',
        [[200000,24000,10000,40000],[300000,30000,45000,50000],[250000,40000,15000,60000],[400000,28000,40000,30000]],(was,gone,more,fresh)=>({
          cards:[card('MRR был',was,rub),card('Отмены',gone,rub),card('Доплаты',more,rub),card('Новые',fresh,rub)],answer:(was-gone+more)/was*100,
          hint:'Возьми только прежних: было, минус отмены, плюс доплаты.',
          why:n(was)+' - '+n(gone)+' + '+n(more)+' = '+n(was-gone+more)+' ₽. Делим на '+n(was)+': '+n((was-gone+more)/was*100)+'%. Новые клиенты в NRR не входят.',
          traps:[[(was-gone+more+fresh)/was*100,'Сюда попали новые. NRR смотрит только на прежних.'],[(was-gone)/was*100,'Доплаты прежних клиентов тоже считаются.']]})),
      problem('Вариант Б показали чаще. На сколько процентов его CR выше, чем у А?',pct,'d÷c=Cb÷a=Cy÷z-1',
        [[2000,100,2500,150],[4000,160,3000,150],[5000,300,4000,312],[2500,200,3000,264]],(a,x,b,y)=>({
          cards:[card('А, гости',a),card('А, заказы',x),card('Б, гости',b),card('Б, заказы',y)],answer:(y/b/(x/a)-1)*100,
          hint:'Найди CR каждого варианта. Потом раздели новую на старую.',
          why:'А: '+x+' / '+n(a)+' = '+n(x/a*100)+'%. Б: '+y+' / '+n(b)+' = '+n(y/b*100)+'%. '+n(y/b*100)+' / '+n(x/a*100)+' = '+n(y/b/(x/a))+', значит выше на '+n((y/b/(x/a)-1)*100)+'%.',
          traps:[[(y/x-1)*100,'Гостей у вариантов поровну не было. Сравни доли, а не заказы.'],[(y/b-x/a)*100,'Это разница в пунктах. Раздели её на старую CR.']]}))
    ],
    // ---------- 5. Traffic ----------
    [
      problem('Два канала записали себе часть одних и тех же заказов. Сколько их на самом деле?','зак.','a+b-c',
        [[180,90,40],[240,130,55],[320,150,70],[95,60,25]],(search,mail,both)=>({
          cards:[card('Поиск',search),card('Рассылка',mail),card('В обоих',both)],answer:search+mail-both,
          hint:'Общие заказы попали в оба отчёта. Сосчитай их один раз.',
          why:search+' + '+mail+' = '+(search+mail)+', но '+both+' из них записаны дважды. Настоящих '+(search+mail-both)+'.',
          traps:[[search+mail,'Общие заказы посчитаны дважды.'],[search+mail-2*both,'Общие заказы были. Убирать их совсем не нужно, только повтор.']]})),
      problem('Какая доля всех заказов пришла только из поиска?',pct,'a-b=÷c',
        [[240,40,500],[180,30,600],[350,50,1000],[200,20,400]],(search,both,all)=>({
          cards:[card('Поиск',search),card('В обоих',both),card('Все заказы',all)],answer:(search-both)/all*100,
          hint:'Убери заказы, где помог ещё один канал. Остаток сравни с общим числом.',
          why:search+' - '+both+' = '+(search-both)+'. '+(search-both)+' / '+n(all)+' = '+n((search-both)/all*100)+'%. Остальное поиск делит с другими каналами.',
          traps:[[search/all*100,'Часть этих заказов общая. Сначала вычти её.']]}))
    ],[
      problem('Площадка берёт деньги за клики. Сколько выйдет за 1000 показов?',rub,'a×b×c',
        [[1000,1.2,30],[1000,.8,50],[1000,1.5,20],[1000,2,16]],(views,ctr,cpc)=>({
          cards:[card('Показы',views),card('CTR',ctr,pct),card('CPC',cpc,rub)],answer:of(ctr,views)*cpc,
          hint:'Сколько кликов дадут 1000 показов? Умножь их на цену клика.',
          why:n(views)+' × '+n(ctr)+'% = '+many(of(ctr,views),'клик','клика','кликов')+'. По '+cpc+' ₽: '+n(of(ctr,views)*cpc)+' ₽. Это eCPM, по нему сравнивают разные модели оплаты.',
          traps:[[of(ctr,cpc),'Это за один показ. eCPM считают за тысячу.']]})),
      problem('Сколько самое большее можно платить за 1000 показов, чтобы не уйти в минус?',rub,'a×b×c×d',
        [[1000,1.5,4,800],[1000,2,3,1000],[1000,1,5,900],[1000,1.2,2.5,2000]],(views,ctr,cr,profit)=>({
          cards:[card('Показы',views),card('CTR',ctr,pct),card('CR',cr,pct),card('Прибыль, заказ',profit,rub)],answer:of(cr,of(ctr,views))*profit,
          hint:'Сколько прибыли принесут 1000 показов? Дороже платить нельзя.',
          why:many(views,'показ','показа','показов')+' дают '+many(of(ctr,views),'клик','клика','кликов')+' и '+many(of(cr,of(ctr,views)),'заказ','заказа','заказов')+'. Умножаем на '+n(profit)+' ₽: '+n(of(cr,of(ctr,views))*profit)+' ₽.',
          traps:[[of(ctr,views)*profit,'Заказывает не каждый, кто кликнул.'],[of(cr,of(ctr,profit)),'Это за один показ. А за тысячу?']]}))
    ],[
      problem('Часть заказов была бы и без рекламы. Сколько стоил один новый?',rub,'b-c=Ca÷y',
        [[24000,560,480],[45000,650,560],[36000,420,330],[18000,300,180]],(cost,total,usual)=>({
          cards:[card('Расходы',cost,rub),card('С рекламой',total,'зак.'),card('Без рекламы',usual,'зак.')],answer:cost/(total-usual),
          hint:'Реклама добавила только разницу. На неё и дели расходы.',
          why:total+' - '+usual+' = '+(total-usual)+' новых заказов. '+n(cost)+' / '+(total-usual)+' = '+n(cost/(total-usual))+' ₽ за каждый.',
          traps:[[cost/total,'Часть людей пришла бы и сама. Раздели на прибавку.']]})),
      problem('Одной группе рекламу не показали. Какую долю покупок дала сама реклама?',pct,'a-b=÷a',
        [[3,2.4],[5,3],[4,3],[2.5,1.75]],(seen,control)=>({
          cards:[card('CR с рекламой',seen,pct),card('CR без неё',control,pct)],answer:(seen-control)/seen*100,
          hint:'Группа без рекламы показывает, сколько купили бы и так. Что добавила реклама?',
          why:n(seen)+'% - '+n(control)+'% = '+n(seen-control)+' п.\u00a0п. '+n(seen-control)+' / '+n(seen)+' = '+n((seen-control)/seen*100)+'%. Остальные покупки случились бы и так.',
          traps:[[seen-control,'Это прибавка в пунктах. Какая это доля покупок с рекламой?'],[control/seen*100,'Это доля тех, кто купил бы и сам. А что дала реклама?']]}))
    ],
    // ---------- 6. Finance ----------
    [
      problem('Площадка продаёт чужие товары за комиссию. Сколько ей остаётся после расходов?',rub,'a×b-c',
        [[4000000,15,380000],[6000000,12,450000],[2500000,20,410000],[9000000,10,640000]],(gmv,fee,costs)=>({
          cards:[card('GMV',gmv,rub),card('Комиссия',fee,pct),card('Расходы',costs,rub)],answer:of(fee,gmv)-costs,
          hint:'GMV принадлежит продавцам. Выручка площадки только комиссия.',
          why:n(gmv)+' × '+fee+'% = '+n(of(fee,gmv))+' ₽ выручки. Минус '+n(costs)+' ₽ расходов: '+n(of(fee,gmv)-costs)+' ₽.',
          traps:[[gmv-costs,'Оборот принадлежит продавцам. Наша только комиссия.'],[of(fee,gmv),'Это выручка. Вычти из неё расходы.']]})),
      problem('Какой ROMI у этой кампании?',pct,'a×b-c=÷c',
        [[900000,40,240000],[600000,35,150000],[1200000,30,300000],[500000,50,200000]],(sales,margin,ads)=>({
          cards:[card('Выручка',sales,rub),card('Маржа',margin,pct),card('Реклама',ads,rub)],answer:(of(margin,sales)-ads)/ads*100,
          hint:'Возьми маржу, вычти рекламу и сравни остаток с рекламой.',
          why:'Маржа '+n(of(margin,sales))+' ₽. '+n(of(margin,sales))+' - '+n(ads)+' = '+n(of(margin,sales)-ads)+' ₽. Делим на рекламу: '+n((of(margin,sales)-ads)/ads*100)+'%.',
          traps:[[(sales-ads)/ads*100,'Здесь вся выручка. ROMI считают с маржи.'],[of(margin,sales)/ads*100,'Рекламу забыли вычесть.']]}))
    ],[
      problem('Как изменились декабрьские заказы год к году?',pct,'a÷c-1',
        [[900,700,750],[1300,1250,1000],[1120,1400,800],[690,500,600]],(now,month,year)=>({
          cards:[card('Декабрь',now,'зак.'),card('Ноябрь',month,'зак.'),card('Год назад',year,'зак.')],answer:(now/year-1)*100,
          hint:'Сравни декабрь с прошлым декабрём. У ноября другой сезон.',
          why:n(now)+' / '+n(year)+' = '+n(now/year)+', это рост на '+n((now/year-1)*100)+'%. Ноябрь для YoY не подходит: у него свой сезон.',
          traps:[[(now/month-1)*100,'Это сравнение с ноябрём. YoY берёт тот же месяц год назад.']]})),
      problem('Прошла только часть срока. На сколько процентов опережаем план?',pct,'c÷a÷b-1',
        [[1500,60,990],[2000,50,1150],[1200,75,1080],[800,40,336]],(plan,passed,done)=>({
          cards:[card('План',plan,'зак.'),card('Прошло срока',passed,pct),card('Сделано',done,'зак.')],answer:(done/of(passed,plan)-1)*100,
          hint:'Сколько должно быть к этому дню? Сравни с тем, что уже есть.',
          why:'К этому дню нужно '+n(plan)+' × '+passed+'% = '+n(of(passed,plan))+'. Сделано '+n(done)+'. '+n(done)+' / '+n(of(passed,plan))+' = '+n(done/of(passed,plan))+', опережаем на '+n((done/of(passed,plan)-1)*100)+'%.',
          traps:[[done/plan*100,'Это доля всего плана. Сравни с тем, что нужно к этому дню.']]}))
    ],[
      problem('Сколько наборов продать за месяц, чтобы покрыть расходы?','шт.','b-c=Ca÷y',
        [[90000,350,170],[144000,900,420],[75000,250,130],[224000,1200,500]],(fixed,price,cost)=>({
          cards:[card('Расходы, месяц',fixed,rub),card('Цена',price,rub),card('Себестоимость',cost,rub)],answer:fixed/(price-cost),
          hint:'Сколько остаётся с одного набора? Этим и покрываем расходы.',
          why:n(price)+' - '+cost+' = '+(price-cost)+' ₽ остаётся с набора. '+n(fixed)+' / '+(price-cost)+' = '+n(fixed/(price-cost))+'. Это BEP, дальше начинается прибыль.',
          traps:[[fixed/price,'С продажи остаётся не вся цена. Вычти себестоимость.']]})),
      problem('Даём скидку. На сколько процентов больше надо продать, чтобы прибыль не упала?',pct,'a-b=Ca-a×c-b=Cy÷z-1',
        [[1000,500,10],[2000,1200,20],[500,200,20],[2000,800,10]],(price,cost,off)=>({
          cards:[card('Цена',price,rub),card('Себестоимость',cost,rub),card('Скидка',off,pct)],answer:((price-cost)/(price-of(off,price)-cost)-1)*100,
          hint:'Сравни прибыль с одной продажи до скидки и после неё.',
          why:'Было '+n(price-cost)+' ₽ с продажи, стало '+n(price-of(off,price)-cost)+' ₽. '+n(price-cost)+' / '+n(price-of(off,price)-cost)+' = '+n((price-cost)/(price-of(off,price)-cost))+', значит нужно на '+n(((price-cost)/(price-of(off,price)-cost)-1)*100)+'% больше.',
          traps:[[off,'Скидка бьёт по прибыли сильнее, чем по цене.']]}))
    ],
    // ---------- 7. Strategy ----------
    [
      problem('Сколько людей мы можем обслужить? Нужен SAM.',men,'a×b×c',
        [[1200000,15,40],[800000,25,60],[2000000,10,50],[500000,30,40]],(people,love,near)=>({
          cards:[card('Жители',people,men),card('Любят чай',love,pct),card('Рядом с нами',near,pct)],answer:of(near,of(love,people)),
          hint:'TAM — все, кому это нужно. SAM — те, до кого мы доедем.',
          why:n(people)+' × '+love+'% = '+n(of(love,people))+' любителей чая. До нас доберутся '+near+'%: '+many(of(near,of(love,people)),'человек','человека','человек')+'.',
          traps:[[of(love,people),'Это TAM, весь рынок. До нас доедет только часть.']]})),
      problem('Какую выручку за год мы реально возьмём? Нужен SOM.',rub,'a×b×c×d×e',
        [[1200000,15,40,5,3000],[800000,25,60,4,2500],[2000000,10,50,6,4000],[500000,30,40,10,1500]],(people,love,near,share,spend)=>({
          cards:[card('Жители',people,men),card('Любят чай',love,pct),card('Рядом с нами',near,pct),card('Наша доля',share,pct),card('Траты за год',spend,rub)],
          answer:of(share,of(near,of(love,people)))*spend,
          hint:'Сужай рынок шаг за шагом, потом умножь на траты за год.',
          why:'Любят чай и живут рядом '+many(of(near,of(love,people)),'человек','человека','человек')+'. Наших '+share+'%: '+n(of(share,of(near,of(love,people))))+'. По '+n(spend)+' ₽ в год: '+n(of(share,of(near,of(love,people)))*spend)+' ₽.',
          traps:[[of(near,of(love,people))*spend,'Это весь доступный рынок. Нам достанется только доля.'],[of(share,of(near,of(love,people))),'Это покупатели. Умножь их на траты за год.']]}))
    ],[
      problem('Идея срабатывает не всегда. Сколько она приносит в среднем?',rub,'a×b-c',
        [[2000000,30,150000],[1500000,20,120000],[900000,40,200000],[3000000,10,180000]],(win,chance,cost)=>({
          cards:[card('Выигрыш',win,rub),card('Шанс успеха',chance,pct),card('Проверка',cost,rub)],answer:of(chance,win)-cost,
          hint:'Умножь выигрыш на шанс. Вычти то, что заплатим в любом случае.',
          why:n(win)+' × '+chance+'% = '+n(of(chance,win))+' ₽. Минус проверка '+n(cost)+' ₽: '+n(of(chance,win)-cost)+' ₽. Больше нуля, значит проверить стоит.',
          traps:[[win-cost,'Так будет, если идея точно сработает. Учти шанс.'],[of(chance,win),'За проверку заплатим в любом случае. Вычти её.']]})),
      problem('Готовим запуск. Сколько менеджеров нанять ещё?',men,'a×b÷c-d',
        [[8000,6,40,5],[12000,5,50,4],[9000,8,45,6],[15000,4,60,3]],(leads,buy,load,have)=>({
          cards:[card('Заявки, месяц',leads),card('Покупают',buy,pct),card('На менеджера',load,'кл.'),card('Уже работают',have,men)],answer:of(buy,leads)/load-have,
          hint:'Сколько придёт клиентов? Скольких ведёт один менеджер? Кто уже есть?',
          why:n(leads)+' × '+buy+'% = '+many(of(buy,leads),'клиент','клиента','клиентов')+'. '+n(of(buy,leads))+' / '+load+' = '+many(of(buy,leads)/load,'менеджер','менеджера','менеджеров')+'. Уже есть '+have+', нужны ещё '+n(of(buy,leads)/load-have)+'.',
          traps:[[of(buy,leads)/load,'Часть команды уже работает. Вычти её.']]}))
    ],[
      problem('Часть бюджета держим в запасе. Сколько клиентов купим на остальное?',men,'a-a×b=÷c',
        [[500000,10,450],[800000,15,500],[600000,20,400],[350000,12,550]],(budget,reserve,cac)=>({
          cards:[card('Бюджет',budget,rub),card('Резерв',reserve,pct),card('CAC',cac,rub)],answer:(budget-of(reserve,budget))/cac,
          hint:'Сначала отложи резерв. Остаток раздели на цену клиента.',
          why:'Резерв '+n(of(reserve,budget))+' ₽. Остаётся '+n(budget-of(reserve,budget))+' ₽. Делим на '+cac+' ₽: '+many((budget-of(reserve,budget))/cac,'клиент','клиента','клиентов')+'.',
          traps:[[budget/cac,'Резерв трогать нельзя. Сначала отложи его.']]})),
      problem('Дешёвый канал даёт не больше предела. Сколько клиентов купим на весь бюджет?',men,'a-b×c=÷d+c',
        [[500000,400,600,650],[300000,300,500,500],[900000,500,800,1000],[420000,350,600,700]],(budget,cheap,limit,dear)=>({
          cards:[card('Бюджет',budget,rub),card('Поиск, CAC',cheap,rub),card('Поиск, предел',limit,men),card('Блогеры, CAC',dear,rub)],
          answer:(budget-cheap*limit)/dear+limit,
          hint:'Выбери дешёвый канал до конца. На остаток купи клиентов во втором.',
          why:'Поиск: '+limit+' × '+cheap+' = '+n(cheap*limit)+' ₽. Остаётся '+n(budget-cheap*limit)+' ₽, по '+n(dear)+' ₽ это ещё '+n((budget-cheap*limit)/dear)+'. Всего '+n((budget-cheap*limit)/dear+limit)+'.',
          traps:[[budget/cheap,'Поиск столько не даст. Остаток уйдёт в канал дороже.'],[(budget-cheap*limit)/dear,'Это клиенты второго канала. Прибавь тех, кто из поиска.']]}))
    ]
  ];
  // The same task with other numbers, when the player asks for another try.
  function build(skill,k,rand,previous){
    for(let i=0;;i++){
      const q=list[skill][k](rand);
      if(!previous||i>20||q.answer!==previous.answer||q.why!==previous.why)return q;
    }
  }
  return {build,count:list.length};
})();
if(typeof module!=='undefined')module.exports=OwnTasks;
