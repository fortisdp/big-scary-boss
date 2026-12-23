'use strict';

// Sums the bosses ask for. Two for each of the twenty-one skills, one step longer than the
// tasks of the lesson. A boss never tells the answer, he only points at the weak spot:
// 'hint' is his question, 'traps' are his replies to the usual mistakes.
const ExamTasks=(()=>{
  const node=typeof module!=='undefined';
  const {card,problem,many}=node?require('./sheet.js'):Sheet,n=(node?require('./formula.js'):Formula).format;
  const rub='₽',pct='%',men='чел.';
  const of=(share,v)=>v*share/100;
  const list=[
    // ---------- 1. Advertising ----------
    [
      problem('Показы куплены по CPM. Во сколько обошёлся один клик?',rub,'a÷M×b÷c',
        [[200000,150,1500],[300000,200,2000],[150000,240,900],[400000,90,2400]],(views,cpm,clicks)=>({
          cards:[card('Показы',views),card('CPM',cpm,rub),card('Клики',clicks)],answer:views/1000*cpm/clicks,
          hint:'Сначала узнайте, сколько мы заплатили за все показы.',
          why:n(views)+' / 1000 × '+cpm+' = '+n(views/1000*cpm)+' ₽ за все показы. Делим на '+many(clicks,'клик','клика','кликов')+': '+n(views/1000*cpm/clicks)+' ₽.',
          traps:[[views/1000*cpm,'Это весь расход. А один клик?'],[views*cpm/clicks,'CPM платят за тысячу показов, а не за один.']]})),
      problem('Дошли не все, кто оставил заявку. Сколько мы платим за одного гостя?',rub,'b÷c',
        [[50,120,40],[80,150,60],[60,90,25],[40,210,70]],(leads,cpl,came)=>({
          cards:[card('Заявки',leads),card('CPL',cpl,rub),card('Доходят',came,pct)],answer:cpl/came*100,
          hint:'За тех, кто не дошёл, мы тоже заплатили.',
          why:cpl+' / '+came+'% = '+n(cpl/came*100)+' ₽. За не пришедших тоже заплачено, поэтому гость дороже заявки.',
          traps:[[of(came,cpl),'Гость дешевле заявки? Так не бывает.'],[leads*cpl,'Это расход на все заявки. А на одного гостя?']]}))
    ],[
      problem('Нажали многие, забронировали не все. Сколько стоит одна бронь?',rub,'a÷b÷c',
        [[24000,400,20],[18000,600,10],[21000,350,20],[36000,900,8]],(cost,clicks,booked)=>({
          cards:[card('Расходы',cost,rub),card('Клики',clicks),card('Бронируют',booked,pct)],answer:cost/of(booked,clicks),
          hint:'Сколько человек забронировали на самом деле?',
          why:clicks+' × '+booked+'% = '+many(of(booked,clicks),'бронь','брони','броней')+'. '+n(cost)+' / '+n(of(booked,clicks))+' = '+n(cost/of(booked,clicks))+' ₽.',
          traps:[[cost/clicks,'Это цена клика. Мне нужна бронь.'],[of(booked,clicks),'Это число броней. А цена одной?']]})),
      problem('Поставить приложение мало, нужен заказ. Каким будет CPA заказа?',rub,'a÷b÷c',
        [[45,60,50],[36,40,45],[54,75,40],[60,50,48]],(cpi,join,buy)=>({
          cards:[card('CPI',cpi,rub),card('Регистрация',join,pct),card('Заказывают',buy,pct)],answer:cpi/join/buy*10000,
          hint:'Сколько установок уходит на один заказ?',
          why:'До заказа доходят '+join+'% × '+buy+'% = '+n(join*buy/100)+'%. '+cpi+' / '+n(join*buy/100)+'% = '+n(cpi/join/buy*10000)+' ₽.',
          traps:[[cpi/join*100,'Это цена регистрации. До заказа ещё один шаг.'],[cpi*join*buy/10000,'Заказ дешевле установки? Так не бывает.']]}))
    ],[
      problem('Бюджет на неделю выделен. Сколько заказов он принесёт?','зак.','a÷b×c',
        [[15000,25,5],[24000,40,4],[18000,20,3],[21000,35,6]],(budget,cpc,cr)=>({
          cards:[card('Бюджет',budget,rub),card('CPC',cpc,rub),card('CR',cr,pct)],answer:of(cr,budget/cpc),
          hint:'Сколько кликов мы купим на эти деньги?',
          why:n(budget)+' / '+cpc+' = '+many(budget/cpc,'клик','клика','кликов')+'. Закажут '+cr+'% из них: '+n(of(cr,budget/cpc))+'.',
          traps:[[budget/cpc,'Это клики. Где заказы?']]})),
      problem('Платим за показы. Во сколько обойдётся один заказ?',rub,'a÷M÷b÷c',
        [[300,2,5],[180,1.5,4],[240,3,2],[450,1.5,6]],(cpm,ctr,cr)=>({
          cards:[card('CPM',cpm,rub),card('CTR',ctr,pct),card('CR',cr,pct)],answer:cpm*10/ctr/cr,
          hint:'Сколько кликов и заказов выйдет из тысячи показов?',
          why:'1000 показов дают '+many(10*ctr,'клик','клика','кликов')+' и '+many(ctr*cr/10,'заказ','заказа','заказов')+'. '+cpm+' / '+n(ctr*cr/10)+' = '+n(cpm*10/ctr/cr)+' ₽ за заказ.',
          traps:[[cpm/ctr/10,'Это цена клика. А заказа?'],[cpm*10000/ctr/cr,'CPM платят за тысячу показов, а не за один.']]}))
    ],
    // ---------- 2. Audience ----------
    [
      problem('Многие ждут ответа дольше суток, и часть уходит. Сколько клиентов теряем на этом?',men,'a×b×c',
        [[800,35,20,8],[1200,25,30,6],[900,40,15,5],[1500,20,24,7]],(all,wait,gone,usual)=>({
          cards:[card('Обращения',all),card('Ждут сутки',wait,pct),card('Из них уходят',gone,pct),card('Общий отток',usual,pct)],answer:of(gone,of(wait,all)),
          hint:'Кто именно уходит из-за ожидания? Одна цифра здесь лишняя.',
          why:n(all)+' × '+wait+'% = '+many(of(wait,all),'человек','человека','человек')+' ждут. Из них уходят '+gone+'%: '+n(of(gone,of(wait,all)))+'. Общий отток тут не нужен.',
          traps:[[of(gone,all),'Уходят не от всех обращений, а от тех, кто ждал.'],[of(wait,all),'Это те, кто ждал. Ушла только часть.'],[of(usual,all),'Общий отток не говорит, кто ушёл из-за ожидания.']]})),
      problem('Новая форма вернёт часть брошенных корзин. Сколько выручки она добавит?',rub,'a×b×c×d',
        [[600,40,50,1500],[1000,60,20,900],[750,48,25,1200],[400,70,30,2500]],(carts,left,back,check)=>({
          cards:[card('Корзины',carts),card('Бросают',left,pct),card('Вернём',back,pct),card('Средний чек',check,rub)],answer:of(back,of(left,carts))*check,
          hint:'Сколько корзин бросают? Сколько из них вернутся?',
          why:n(carts)+' × '+left+'% = '+n(of(left,carts))+' брошенных. Вернём '+back+'%: '+n(of(back,of(left,carts)))+'. По '+n(check)+' ₽: '+n(of(back,of(left,carts))*check)+' ₽.',
          traps:[[of(left,carts)*check,'Вернутся не все брошенные.'],[of(back,carts)*check,'Вернуть можно только то, что бросили.']]}))
    ],[
      problem('Письмо ушло всей базе. Сколько человек перейдёт по ссылке?',men,'a×b×c×d',
        [[8000,95,25,10],[10000,96,30,15],[5000,92,40,10],[12000,90,25,12]],(sent,got,open,click)=>({
          cards:[card('Отправлено',sent),card('Доставлено',got,pct),card('OR',open,pct),card('CTOR',click,pct)],answer:of(click,of(open,of(got,sent))),
          hint:'Идите по шагам: дошло, открыли, перешли.',
          why:n(sent)+' × '+got+'% = '+n(of(got,sent))+' дошло. Открыли '+open+'%: '+n(of(open,of(got,sent)))+'. Перешли '+click+'% из них: '+n(of(click,of(open,of(got,sent))))+'.',
          traps:[[of(click,of(open,sent)),'Часть писем не дошла.'],[of(click,of(got,sent)),'CTOR считают от открывших.'],[of(open,of(got,sent)),'Это открывшие. Мне нужны те, кто перешёл.']]})),
      problem('ER держится, а охват растёт. Сколько реакций соберёт следующий пост?','','a÷b×c',
        [[600,12000,20000],[450,9000,15000],[840,14000,25000],[320,8000,22000]],(likes,now,next)=>({
          cards:[card('Реакции',likes),card('Охват сейчас',now),card('Охват будет',next)],answer:likes/now*next,
          hint:'Какая доля увидевших реагирует?',
          why:likes+' / '+n(now)+' = '+n(likes/now*100)+'%, это ER. '+n(next)+' × '+n(likes/now*100)+'% = '+n(likes/now*next)+'.',
          traps:[[likes/now,'Это ER. А реакций сколько?'],[likes+next-now,'Реагирует не каждый новый человек, а только доля.']]}))
    ],[
      problem('Часть базы ушла, новые пришли. На сколько человек база сократилась?',men,'a×b-c',
        [[4000,15,450],[9000,12,800],[6000,18,900],[5000,14,520]],(base,gone,fresh)=>({
          cards:[card('База',base,men),card('Ушли',gone,pct),card('Пришли',fresh,men)],answer:of(gone,base)-fresh,
          hint:'Сравните, сколько ушло и сколько пришло.',
          why:n(base)+' × '+gone+'% = '+n(of(gone,base))+' ушли, '+n(fresh)+' пришли. База меньше на '+n(of(gone,base)-fresh)+'.',
          traps:[[of(gone,base),'Это ушедшие. А кто пришёл?'],[base-of(gone,base)+fresh,'Это новый размер базы. А разница?']]})),
      problem('Через месяц заходят немногие. Сколько мы заплатили за одного активного?',rub,'b÷c',
        [[90000,45,20],[120000,60,15],[70000,35,25],[80000,40,16]],(budget,cpi,active)=>({
          cards:[card('Бюджет',budget,rub),card('CPI',cpi,rub),card('Активны, месяц',active,pct)],answer:cpi/active*100,
          hint:'Сколько установок нужно, чтобы остался один человек?',
          why:cpi+' / '+active+'% = '+n(cpi/active*100)+' ₽. Установка дешёвая, но через месяц с нами только '+active+'%.',
          traps:[[of(active,budget/cpi),'Это число активных. Сколько стоил каждый?'],[of(active,cpi),'Активный дешевле установки? Так не бывает.']]}))
    ],
    // ---------- 3. Funnel ----------
    [
      problem('Какая доля начавших оформление доходит до оплаты?',pct,'d÷a÷b÷c',
        [[20000,9,50,540],[30000,8,40,480],[16000,10,45,504],[25000,12,30,360]],(guests,cart,form,paid)=>({
          cards:[card('Гости',guests,men),card('В корзину',cart,pct),card('Оформляют',form,pct),card('Оплаты',paid)],answer:paid/of(form,of(cart,guests))*100,
          hint:'Сколько человек вообще дошло до оформления?',
          why:n(guests)+' × '+cart+'% × '+form+'% = '+n(of(form,of(cart,guests)))+' начали оформлять. '+paid+' / '+n(of(form,of(cart,guests)))+' = '+n(paid/of(form,of(cart,guests))*100)+'%.',
          traps:[[paid/of(cart,guests)*100,'Это доля от корзин. Между ними есть ещё шаг.'],[of(form,of(cart,guests)),'Столько начали оформлять. А какая доля заплатила?']]})),
      problem('Оформление проходят реже, чем раньше. Сколько выручки теряем?',rub,'b-c=Ca×y×d',
        [[600,82,70,2500],[500,76,60,1800],[900,80,72,3000],[400,85,65,2200]],(start,was,now,check)=>({
          cards:[card('Оформляют',start,men),card('Доходили',was,pct),card('Доходят',now,pct),card('Средний чек',check,rub)],answer:of(was-now,start)*check,
          hint:'Сколько заказов пропало именно на этом шаге?',
          why:was+'% - '+now+'% = '+(was-now)+'%. Это '+start+' × '+(was-now)+'% = '+many(of(was-now,start),'заказ','заказа','заказов')+' по '+n(check)+' ₽: '+n(of(was-now,start)*check)+' ₽.',
          traps:[[of(now,start)*check,'Это выручка, которая осталась. А сколько потеряли?'],[of(was-now,start),'Это заказы. Мне нужны рубли.']]}))
    ],[
      problem('Есть план по сделкам. Какой бюджет нужен на заявки?',rub,'a÷c÷b×d',
        [[18,50,20,600],[24,40,30,500],[15,25,40,800],[27,60,15,450]],(deals,fit,buy,cpl)=>({
          cards:[card('План, сделки',deals),card('Подходят',fit,pct),card('Покупают',buy,pct),card('CPL',cpl,rub)],answer:deals/buy/fit*10000*cpl,
          hint:'Идите от сделок назад. Сколько понадобится заявок?',
          why:deals+' / '+buy+'% / '+fit+'% = '+many(deals/buy/fit*10000,'заявка','заявки','заявок')+'. По '+cpl+' ₽: '+n(deals/buy/fit*10000*cpl)+' ₽.',
          traps:[[deals/buy*100*cpl,'Часть заявок отсеется ещё до покупки.'],[deals/buy/fit*10000,'Это число заявок. А бюджет?']]})),
      problem('Заявка с сайта дешевле, но покупают по ней реже. На сколько дороже клиент с сайта?',rub,'a÷b-c÷d',
        [[400,4,1500,25],[300,5,900,30],[500,5,1600,20],[240,3,1200,24]],(a,x,b,y)=>({
          cards:[card('Сайт, CPL',a,rub),card('Сайт, CR',x,pct),card('Вебинар, CPL',b,rub),card('Вебинар, CR',y,pct)],answer:a/x*100-b/y*100,
          hint:'Сравните цену клиента, а не цену заявки.',
          why:'Сайт: '+a+' / '+x+'% = '+n(a/x*100)+' ₽. Вебинар: '+n(b)+' / '+y+'% = '+n(b/y*100)+' ₽. Дешёвая заявка обходится дороже на '+n(a/x*100-b/y*100)+' ₽.',
          traps:[[b-a,'Это разница в цене заявки. А клиента?'],[a-b,'Это разница в цене заявки. А клиента?'],[b/y*100-a/x*100,'Наоборот: клиент с сайта дороже, вычитаем из него.']]}))
    ],[
      problem('Пишем прежним клиентам. Сколько прибыли принесёт рассылка за вычетом расходов?',rub,'a×b×c-d',
        [[2000,4,1800,14000],[5000,2,900,20000],[3000,3,1200,18000],[1500,6,1000,15000]],(sent,buy,profit,cost)=>({
          cards:[card('Письма',sent),card('Купят',buy,pct),card('Прибыль, заказ',profit,rub),card('Расходы',cost,rub)],answer:of(buy,sent)*profit-cost,
          hint:'Сначала заказы, потом прибыль с них. И рассылка тоже чего-то стоит.',
          why:n(sent)+' × '+buy+'% = '+many(of(buy,sent),'заказ','заказа','заказов')+'. По '+n(profit)+' ₽: '+n(of(buy,sent)*profit)+' ₽. Минус '+n(cost)+': '+n(of(buy,sent)*profit-cost)+' ₽.',
          traps:[[of(buy,sent)*profit,'Рассылка тоже стоит денег.']]})),
      problem('CRR вырос. Сколько мы сберегли на поиске новых клиентов?',rub,'c-b=Ca×y×d',
        [[1500,70,78,900],[2000,65,75,600],[800,80,85,1500],[1200,72,81,1000]],(base,was,now,cac)=>({
          cards:[card('Клиенты',base,men),card('CRR был',was,pct),card('CRR стал',now,pct),card('CAC',cac,rub)],answer:of(now-was,base)*cac,
          hint:'Сколько человек осталось сверх прежнего? Сколько стоило бы найти таких же?',
          why:now+'% - '+was+'% = '+(now-was)+'%. '+n(base)+' × '+(now-was)+'% = '+many(of(now-was,base),'клиент','клиента','клиентов')+'. Искать новых пришлось бы по '+n(cac)+' ₽: '+n(of(now-was,base)*cac)+' ₽.',
          traps:[[of(now-was,base),'Это клиенты. Сколько стоило бы найти таких же?'],[of(now,base)*cac,'Большинство осталось бы и раньше. Считайте прибавку.']]}))
    ],
    // ---------- 4. Analytics ----------
    [
      problem('Сколько прибыли принесёт этот рекламный бюджет?',rub,'a÷b×c×d×e-a',
        [[120000,40,4,3500,35],[90000,30,5,2000,40],[160000,50,3,6000,30],[75000,25,4,2400,30]],(budget,cpc,cr,check,margin)=>({
          cards:[card('Бюджет',budget,rub),card('CPC',cpc,rub),card('CR',cr,pct),card('AOV',check,rub),card('Маржа',margin,pct)],answer:of(margin,of(cr,budget/cpc)*check)-budget,
          hint:'Клики, заказы, выручка, маржа. И сам бюджет тоже расход.',
          why:n(budget)+' / '+cpc+' = '+many(budget/cpc,'клик','клика','кликов')+', '+many(of(cr,budget/cpc),'заказ','заказа','заказов')+'. Маржа '+n(of(margin,of(cr,budget/cpc)*check))+' ₽. Минус бюджет: '+n(of(margin,of(cr,budget/cpc)*check)-budget)+' ₽.',
          traps:[[of(cr,budget/cpc)*check-budget,'Это ещё не прибыль. Где маржа?'],[of(margin,of(cr,budget/cpc)*check),'Рекламу вычесть забыли.'],[of(cr,budget/cpc)*check,'Это выручка. Я спрашиваю о прибыли.']]})),
      problem('Какая CR нужна, чтобы реклама вышла в ноль?',pct,'a÷b÷c',
        [[36,3000,40],[45,1800,50],[24,2000,30],[60,4000,25]],(cpc,check,margin)=>({
          cards:[card('CPC',cpc,rub),card('AOV',check,rub),card('Маржа',margin,pct)],answer:cpc/of(margin,check)*100,
          hint:'Сколько приносит один заказ? Сколько кликов он может оплатить?',
          why:'Заказ приносит '+n(check)+' × '+margin+'% = '+n(of(margin,check))+' ₽. '+cpc+' / '+n(of(margin,check))+' = '+n(cpc/of(margin,check)*100)+'%. При меньшей CR реклама в минусе.',
          traps:[[cpc/check*100,'Это от выручки. Рекламу окупает только маржа.']]}))
    ],[
      problem('Во сколько раз LTV больше CAC?','раза','a×b÷c÷d',
        [[900,60,9,2000],[800,50,5,3200],[700,40,8,1000],[1200,45,6,4500]],(arpu,margin,churn,cac)=>({
          cards:[card('ARPU, месяц',arpu,rub),card('Маржа',margin,pct),card('Отток, месяц',churn,pct),card('CAC',cac,rub)],answer:arpu*margin/churn/cac,
          hint:'Начните с LTV. Из чего он складывается: из выручки или из маржи?',
          why:n(arpu)+' × '+margin+'% / '+churn+'% = '+n(arpu*margin/churn)+' ₽, это LTV. '+n(arpu*margin/churn)+' / '+n(cac)+' = '+n(arpu*margin/churn/cac)+'. Часто ориентируются на отношение не меньше трёх.',
          traps:[[arpu/churn*100/cac,'В LTV попала вся выручка. Нужна маржа.'],[arpu*margin/churn,'Это сам LTV. Сравните его с CAC.']]})),
      problem('Хотим, чтобы LTV был втрое больше CAC. Сколько можно платить за клиента?',rub,'a×b÷c÷d',
        [[1200,50,8,3],[900,60,6,3],[600,80,8,3],[700,60,4,3]],(arpu,margin,churn,times)=>({
          cards:[card('ARPU, месяц',arpu,rub),card('Маржа',margin,pct),card('Отток, месяц',churn,pct),card('LTV / CAC',times)],answer:arpu*margin/churn/times,
          hint:'Сначала LTV. Потом вспомните, во сколько раз он должен быть больше.',
          why:n(arpu)+' × '+margin+'% / '+churn+'% = '+n(arpu*margin/churn)+' ₽ LTV. Делим на '+times+': '+n(arpu*margin/churn/times)+' ₽ за клиента.',
          traps:[[arpu*margin/churn,'Это сам LTV. Каким тогда может быть CAC?'],[arpu/churn*100/times,'В LTV попала вся выручка. Нужна маржа.']]}))
    ],[
      problem('Сколько дней продлится этот тест?','дн.','a×b÷c÷d',
        [[5600,2,1000,80],[3000,2,1000,60],[4800,3,2000,60],[8000,2,1250,80]],(size,groups,guests,part)=>({
          cards:[card('На группу',size,men),card('Группы',groups),card('Гости в день',guests,men),card('В тесте',part,pct)],answer:size*groups/of(part,guests),
          hint:'Сколько гостей нужно всего? Сколько попадает в тест за день?',
          why:n(size)+' × '+groups+' = '+many(size*groups,'гость','гостя','гостей')+'. В тест за день попадает '+n(of(part,guests))+'. '+n(size*groups)+' / '+n(of(part,guests))+' = '+n(size*groups/of(part,guests))+' дн.',
          traps:[[size/of(part,guests),'Это одна группа. А их несколько.'],[size*groups/guests,'В тест попадают не все гости.']]})),
      problem('Кто-то уйдёт, кто-то доплатит. Какой выйдет ARR?',rub,'a×b+c=×d',
        [[500000,96,35000,12],[300000,90,45000,12],[800000,95,20000,12],[250000,92,30000,12]],(mrr,keep,more,months)=>({
          cards:[card('MRR',mrr,rub),card('Сохранится',keep,pct),card('Доплаты',more,rub),card('Месяцев',months)],answer:(of(keep,mrr)+more)*months,
          hint:'Каким станет MRR? А за год?',
          why:n(mrr)+' × '+keep+'% + '+n(more)+' = '+n(of(keep,mrr)+more)+' ₽ в месяц. За год '+n((of(keep,mrr)+more)*months)+' ₽.',
          traps:[[of(keep,mrr)+more,'Это за месяц. ARR считают за год.'],[of(keep,mrr)*months,'Про доплаты забыли.'],[of(keep,mrr)*months+more,'Доплаты приходят каждый месяц, а не один раз.']]}))
    ],
    // ---------- 5. Traffic ----------
    [
      problem('Кабинеты вместе насчитали больше заказов, чем было. На сколько процентов?',pct,'a+b=÷c-1',
        [[300,250,440],[420,360,600],[390,300,575],[220,200,300]],(search,social,real)=>({
          cards:[card('Поиск',search,'зак.'),card('Соцсети',social,'зак.'),card('В CRM',real,'зак.')],answer:((search+social)/real-1)*100,
          hint:'Где лежат настоящие заказы? С ними и сравнивайте.',
          why:search+' + '+social+' = '+(search+social)+' против '+real+'. '+(search+social)+' / '+real+' = '+n((search+social)/real)+', отчёты завышены на '+n(((search+social)/real-1)*100)+'%.',
          traps:[[(1-real/(search+social))*100,'Сравнивать надо с настоящими заказами. Они в CRM.'],[search+social-real,'Это лишние заказы. А в процентах?'],[(search+social)/real*100,'Это отношение. А на сколько больше?']]})),
      problem('Часть заказов без метки. По опросу часть из них тоже дала реклама. Сколько стоит заказ?',rub,'c×d+b=Ca÷y',
        [[90000,240,100,60],[84000,180,60,50],[126000,300,200,25],[56000,110,75,40]],(cost,marked,lost,share)=>({
          cards:[card('Расходы',cost,rub),card('С меткой',marked,'зак.'),card('Без метки',lost,'зак.'),card('Из рекламы',share,pct)],answer:cost/(marked+of(share,lost)),
          hint:'Сколько заказов на самом деле дала реклама?',
          why:lost+' × '+share+'% = '+many(of(share,lost),'заказ','заказа','заказов')+' без метки. Всего '+marked+' + '+n(of(share,lost))+' = '+n(marked+of(share,lost))+'. '+n(cost)+' / '+n(marked+of(share,lost))+' = '+n(cost/(marked+of(share,lost)))+' ₽.',
          traps:[[cost/marked,'Про заказы без метки забыли.'],[cost/(marked+lost),'Не все заказы без метки дала реклама.']]}))
    ],[
      problem('Показы продают с аукциона. Какой CPM ещё не уводит нас в минус?',rub,'b×c×d×M',
        [[500000,2,3,1500],[300000,1.5,4,1200],[800000,1,2.5,2800],[400000,2.5,2,1600]],(views,ctr,cr,profit)=>({
          cards:[card('Показы, план',views),card('CTR',ctr,pct),card('CR',cr,pct),card('Прибыль, заказ',profit,rub)],answer:ctr*cr*profit/10,
          hint:'Сколько прибыли приносит тысяча показов?',
          why:'1000 показов дают '+many(ctr*cr/10,'заказ','заказа','заказов')+'. '+n(ctr*cr/10)+' × '+n(profit)+' = '+n(ctr*cr*profit/10)+' ₽. План показов здесь не нужен.',
          traps:[[of(cr,of(ctr,views))*profit,'Это за все показы. CPM считают за тысячу.'],[ctr*cr*profit/10000,'Это за один показ. CPM считают за тысячу.'],[ctr*profit*10,'Заказывает не каждый, кто кликнул.']]})),
      problem('Выигрываем не каждый аукцион. Сколько денег уйдёт за неделю?',rub,'a×b×c÷M',
        [[2000000,15,240,1],[5000000,8,150,.8],[1200000,25,300,1.5],[3000000,10,220,2]],(all,won,cpm,ctr)=>({
          cards:[card('Аукционы',all),card('Выигрываем',won,pct),card('CPM',cpm,rub),card('CTR',ctr,pct)],answer:of(won,all)/1000*cpm,
          hint:'За какие показы мы платим? И за сколько показов назначена цена?',
          why:n(all)+' × '+won+'% = '+many(of(won,all),'показ','показа','показов')+'. '+n(of(won,all))+' / 1000 × '+cpm+' = '+n(of(won,all)/1000*cpm)+' ₽. CTR не понадобился.',
          traps:[[all/1000*cpm,'За проигранные аукционы не платят.'],[of(won,all)*cpm,'CPM платят за тысячу показов, а не за один.'],[of(ctr,of(won,all))/1000*cpm,'Платим за показы, а не за клики.']]}))
    ],[
      problem('Часть людей купила бы и без рекламы. Сколько стоил один новый покупатель?',rub,'c-d=×b=Ca÷z',
        [[36000,20000,3,2.4],[60000,30000,4,3.5],[52500,15000,5,4],[90000,40000,2,1.5]],(cost,seen,bought,control)=>({
          cards:[card('Расходы',cost,rub),card('Увидели',seen,men),card('CR с рекламой',bought,pct),card('CR без неё',control,pct)],answer:cost/of(bought-control,seen),
          hint:'Сколько покупателей добавила сама реклама?',
          why:n(bought)+'% - '+n(control)+'% = '+n(bought-control)+' п.\u00a0п. '+n(seen)+' × '+n(bought-control)+'% = '+n(of(bought-control,seen))+' новых. '+n(cost)+' / '+n(of(bought-control,seen))+' = '+n(cost/of(bought-control,seen))+' ₽.',
          traps:[[cost/of(bought,seen),'Часть из них купила бы и сама. Посмотрите на группу без рекламы.'],[of(bought-control,seen),'Это новые покупатели. А цена одного?']]})),
      problem('Бюджет подняли. Сколько стоит каждый добавленный заказ?',rub,'b-a=Cd-c=Cy÷z',
        [[100000,150000,500,600],[80000,110000,400,450],[200000,260000,800,900],[60000,90000,300,375]],(was,now,before,after)=>({
          cards:[card('Бюджет был',was,rub),card('Бюджет стал',now,rub),card('Заказов было',before),card('Заказов стало',after)],answer:(now-was)/(after-before),
          hint:'Сравните прибавку денег с прибавкой заказов.',
          why:'Добавили '+n(now-was)+' ₽ и получили ещё '+(after-before)+' заказов. '+n(now-was)+' / '+(after-before)+' = '+n((now-was)/(after-before))+' ₽. Средняя цена эту правду прячет.',
          traps:[[now/after,'Это средняя цена. Добавленные заказы стоят дороже.'],[was/before,'Это старая цена. А новые заказы?']]}))
    ],
    // ---------- 6. Finance ----------
    [
      problem('Амортизация в OPEX не вошла. Какой EBIT у магазина?',rub,'a×b-c-d',
        [[5000000,45,1400000,250000],[8000000,40,2300000,400000],[3000000,55,1100000,150000],[6000000,35,1500000,180000]],(sales,margin,opex,wear)=>({
          cards:[card('Выручка',sales,rub),card('Валовая маржа',margin,pct),card('OPEX',opex,rub),card('Амортизация',wear,rub)],answer:of(margin,sales)-opex-wear,
          hint:'Чем EBIT отличается от EBITDA?',
          why:n(sales)+' × '+margin+'% = '+n(of(margin,sales))+' ₽. Минус OPEX и амортизация: '+n(of(margin,sales)-opex-wear)+' ₽.',
          traps:[[of(margin,sales)-opex,'Это EBITDA. В EBIT амортизацию уже вычли.'],[of(margin,sales),'Это валовая прибыль. Есть и другие расходы.'],[sales-opex-wear,'Товар тоже стоит денег. Начните с маржи.']]})),
      problem('Доставку оплачиваем мы. Какой ROMI у кампании?',pct,'b×c-d=×a-e=÷e',
        [[800,4000,40,300,640000],[1000,3000,50,250,1000000],[600,5000,30,250,500000],[1500,2000,45,200,750000]],(orders,check,margin,post,ads)=>({
          cards:[card('Заказы',orders),card('AOV',check,rub),card('Маржа',margin,pct),card('Доставка',post,rub),card('Реклама',ads,rub)],answer:((of(margin,check)-post)*orders-ads)/ads*100,
          hint:'Сколько остаётся с одного заказа, когда доставка уже оплачена?',
          why:n(check)+' × '+margin+'% - '+post+' = '+n(of(margin,check)-post)+' ₽ с заказа, всего '+n((of(margin,check)-post)*orders)+' ₽. Минус реклама и делим на неё: '+n(((of(margin,check)-post)*orders-ads)/ads*100)+'%.',
          traps:[[(of(margin,check)*orders-ads)/ads*100,'Доставку каждого заказа забыли.'],[(of(margin,check)*orders-post-ads)/ads*100,'Доставку платим за каждый заказ, а не один раз.'],[(of(margin,check)-post)*orders/ads*100,'Рекламу вычесть забыли.']]}))
    ],[
      problem('Выручка выросла, но и цены подняли. На сколько процентов больше продали в штуках?',pct,'1+c=Cb÷a÷y-1',
        [[2000000,2640000,10],[1500000,2047500,5],[4000000,5750000,25],[3000000,4200000,12]],(year,now,price)=>({
          cards:[card('Год назад',year,rub),card('Сейчас',now,rub),card('Рост цен',price,pct)],answer:(now/year/(1+price/100)-1)*100,
          hint:'Какую часть роста дали цены, а какую покупатели?',
          why:'Выручка выросла в '+n(now/year)+' раза, цены в '+n(1+price/100)+'. '+n(now/year)+' / '+n(1+price/100)+' = '+n(now/year/(1+price/100))+', штук больше на '+n((now/year/(1+price/100)-1)*100)+'%.',
          traps:[[(now/year-1)*100,'Часть этого роста дали цены.'],[(now/year-1)*100-price,'Проценты нельзя просто вычесть. Разделите рост на рост.']]})),
      problem('План года под угрозой. На сколько процентов ускорить продажи, чтобы успеть?',pct,'a-b=÷d=Cb÷c=Cz÷y-1',
        [[26000000,14000000,7,5],[40500000,18000000,6,6],[22400000,12800000,8,4],[25800000,18000000,9,3]],(plan,done,passed,left)=>({
          cards:[card('План года',plan,rub),card('Сделано',done,rub),card('Прошло, мес.',passed),card('Осталось, мес.',left)],answer:((plan-done)/left/(done/passed)-1)*100,
          hint:'Какой был темп за месяц? Какой нужен теперь?',
          why:'Темп был '+n(done/passed)+' ₽ в месяц. Нужно '+n(plan-done)+' / '+left+' = '+n((plan-done)/left)+' ₽. Это больше на '+n(((plan-done)/left/(done/passed)-1)*100)+'%.',
          traps:[[(plan-done)/left,'Это нужный темп. Сравните его с нынешним.'],[(plan/done-1)*100,'Это остаток относительно сделанного. А где месяцы?']]}))
    ],[
      problem('За сколько месяцев вернутся вложения в кофейню?','мес.','b×c-d=Ca÷y',
        [[1800000,2000,180,210000],[2700000,3000,150,270000],[960000,1200,250,180000],[3200000,2500,240,440000]],(capex,orders,each,opex)=>({
          cards:[card('CAPEX',capex,rub),card('Заказы, месяц',orders),card('С заказа',each,rub),card('OPEX, месяц',opex,rub)],answer:capex/(orders*each-opex),
          hint:'Сколько остаётся за месяц после аренды и зарплат?',
          why:n(orders)+' × '+each+' - '+n(opex)+' = '+n(orders*each-opex)+' ₽ в месяц. '+n(capex)+' / '+n(orders*each-opex)+' = '+n(capex/(orders*each-opex))+' мес.',
          traps:[[capex/(orders*each),'Аренду и зарплаты платят каждый месяц. Вычтите OPEX.']]})),
      problem('Сколько заказов в день нужно, чтобы не уйти в минус?','зак.','a÷b÷c÷d',
        [[420000,500,60,28],[270000,450,50,30],[312000,400,50,26],[540000,600,60,25]],(opex,check,margin,days)=>({
          cards:[card('OPEX, месяц',opex,rub),card('AOV',check,rub),card('Маржа',margin,pct),card('Рабочие дни',days)],answer:opex/of(margin,check)/days,
          hint:'Сколько приносит один заказ? Потом переведите месяц в дни.',
          why:check+' × '+margin+'% = '+n(of(margin,check))+' ₽ с заказа. '+n(opex)+' / '+n(of(margin,check))+' = '+n(opex/of(margin,check))+' в месяц, в день '+n(opex/of(margin,check)/days)+'.',
          traps:[[opex/of(margin,check),'Это за месяц. А в день?'],[opex/check/days,'С заказа остаётся не весь чек. Возьмите маржу.']]}))
    ],
    // ---------- 7. Strategy ----------
    [
      problem('Какую долю рынка надо взять, чтобы выполнить цель?',pct,'a÷b÷c÷d',
        [[54000000,120000,6,1500],[48000000,80000,4,2500],[72000000,200000,12,300],[36000000,150000,3,2000]],(goal,people,times,check)=>({
          cards:[card('Цель, год',goal,rub),card('Покупатели',people,men),card('Покупок в год',times),card('AOV',check,rub)],answer:goal/people/times/check*100,
          hint:'Сколько тратят за год все покупатели вместе?',
          why:n(people)+' × '+times+' × '+n(check)+' = '+n(people*times*check)+' ₽ тратят все. '+n(goal)+' / '+n(people*times*check)+' = '+n(goal/people/times/check*100)+'%.',
          traps:[[goal/people/check*100,'Покупают не один раз в год.']]})),
      problem('Рынок растёт, наша доля прежняя. Какая выручка будет через 2 года?',rub,'1+b=Ca×y×y×c',
        [[600000000,10,5],[500000000,20,4],[400000000,30,10],[800000000,50,3]],(market,growth,share)=>({
          cards:[card('Рынок, год',market,rub),card('Рост в год',growth,pct),card('Наша доля',share,pct)],answer:of(share,market*(1+growth/100)**2),
          hint:'Каким рынок станет через год? А ещё через год?',
          why:n(market)+' × '+n(1+growth/100)+' × '+n(1+growth/100)+' = '+n(market*(1+growth/100)**2)+' ₽. Наши '+share+'%: '+n(of(share,market*(1+growth/100)**2))+' ₽.',
          traps:[[of(share,market*(1+growth/50)),'Второй год растёт уже от большего рынка.'],[market*(1+growth/100)**2,'Это весь рынок. А наша доля?'],[of(share,market*(1+growth/100)),'Это через год. А через два?']]}))
    ],[
      problem('Идея А смелая, идея Б надёжная. На сколько ожидаемый выигрыш А больше?',rub,'a×b-c×d',
        [[1600000,25,500000,60],[2000000,30,700000,80],[3000000,20,900000,50],[1200000,40,400000,90]],(a,x,b,y)=>({
          cards:[card('А, выигрыш',a,rub),card('А, шанс',x,pct),card('Б, выигрыш',b,rub),card('Б, шанс',y,pct)],answer:of(x,a)-of(y,b),
          hint:'Чего стоит выигрыш, если он случается не всегда?',
          why:'А: '+n(a)+' × '+x+'% = '+n(of(x,a))+' ₽. Б: '+n(b)+' × '+y+'% = '+n(of(y,b))+' ₽. Разница '+n(of(x,a)-of(y,b))+' ₽.',
          traps:[[a-b,'Это разница в призах. Шансы у идей разные.']]})),
      problem('Пилот платим сразу, запуск только при успехе. При каком шансе выйдем в ноль?',pct,'b-c=Ca÷y',
        [[240000,1600000,400000],[150000,1400000,400000],[300000,1700000,500000],[96000,1000000,200000]],(pilot,win,launch)=>({
          cards:[card('Пилот',pilot,rub),card('Выигрыш',win,rub),card('Запуск',launch,rub)],answer:pilot/(win-launch)*100,
          hint:'Что останется от выигрыша, если всё получится?',
          why:'При успехе остаётся '+n(win)+' - '+n(launch)+' = '+n(win-launch)+' ₽. '+n(pilot)+' / '+n(win-launch)+' = '+n(pilot/(win-launch)*100)+'%. При меньшем шансе пилот не окупится.',
          traps:[[pilot/win*100,'При успехе придётся оплатить и запуск.'],[(pilot+launch)/win*100,'Запуск платим только при успехе.']]}))
    ],[
      problem('Резерв не трогаем, у поиска есть предел. Сколько клиентов купим?',men,'a-a×b-c×d=÷e+d',
        [[800000,10,450,800,900],[1000000,20,500,600,1000],[600000,15,300,700,750],[1200000,5,600,900,1200]],(budget,reserve,cheap,limit,dear)=>({
          cards:[card('Бюджет',budget,rub),card('Резерв',reserve,pct),card('Поиск, CAC',cheap,rub),card('Поиск, предел',limit,men),card('Блогеры, CAC',dear,rub)],
          answer:(budget-of(reserve,budget)-cheap*limit)/dear+limit,
          hint:'Что останется после резерва? Сколько из этого возьмёт поиск?',
          why:'После резерва '+n(budget-of(reserve,budget))+' ₽. Поиск: '+limit+' × '+cheap+' = '+n(cheap*limit)+' ₽. Остаток даёт ещё '+n((budget-of(reserve,budget)-cheap*limit)/dear)+'. Всего '+n((budget-of(reserve,budget)-cheap*limit)/dear+limit)+'.',
          traps:[[(budget-cheap*limit)/dear+limit,'Резерв уже потратили? Рано.'],[(budget-of(reserve,budget))/cheap,'Поиск столько не даст, у него предел.'],[(budget-of(reserve,budget)-cheap*limit)/dear,'Это только второй канал. Прибавьте поиск.']]})),
      problem('Канал может подорожать. Сколько потерянных клиентов заложить в план?',men,'a÷b-a÷c=×d',
        [[600000,400,500,30],[900000,450,600,40],[840000,600,700,25],[450000,300,450,20]],(budget,now,risk,chance)=>({
          cards:[card('Бюджет',budget,rub),card('CAC сейчас',now,rub),card('CAC в риске',risk,rub),card('Вероятность',chance,pct)],answer:of(chance,budget/now-budget/risk),
          hint:'Сколько клиентов потеряем, если риск сбудется? И насколько он вероятен?',
          why:n(budget)+' / '+now+' - '+n(budget)+' / '+risk+' = '+many(budget/now-budget/risk,'клиент','клиента','клиентов')+'. Вероятность '+chance+'%, закладываем '+n(of(chance,budget/now-budget/risk))+'.',
          traps:[[budget/now-budget/risk,'Это если риск точно сбудется. А он только возможен.']]}))
    ]
  ];
  return {build:(skill,k,rand)=>list[skill][k](rand),count:list.length};
})();
if(typeof module!=='undefined')module.exports=ExamTasks;
