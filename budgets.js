'use strict';

// Counting house, steps 2 and 3. A task gives data cards and a question. The player
// builds the formula, so every number set below ends in a round answer.
const Budgets=(()=>{
  const format=(typeof module!=='undefined'?require('./formula.js'):Formula).format;
  const rub='₽',pct='%';
  const card=(name,value,unit='')=>({name,value,unit});
  const task=(text,unit,answer,cards,hint,why)=>({text,unit,answer:Number(answer.toPrecision(12)),cards,hint,why});
  const n=format,of=(share,v)=>v*share/100;
  const take=(list,rand)=>list[Math.floor(rand()*list.length)];
  // Each step has five places in a session and three situations for each of them.
  const steps=[[
    [
      rand=>{
        const [views,cpm,ctr,cr]=take([[1200000,400,1.5,4],[800000,250,2,3],[600000,500,1,5],[1500000,300,1.2,5]],rand);
        const budget=views/1000*cpm,clicks=of(ctr,views);
        return task('Запускаем рекламу наборов чая. Сколько заказов принесёт бюджет?','зак.',of(cr,clicks),
          [card('Бюджет',budget,rub),card('CPM',cpm,rub),card('CTR',ctr,pct),card('CR',cr,pct)],
          'Бюджет / CPM × 1000 даёт показы. Из показов найди клики, из кликов заказы.',
          n(budget)+' / '+n(cpm)+' × 1000 = '+n(views)+' показов. Кликнут '+n(ctr)+'%, это '+n(clicks)+'. Закажут '+n(cr)+'% из них: '+n(of(cr,clicks))+'.');
      },
      rand=>{
        const [leads,cpl,sale]=take([[800,450,15],[600,500,20],[1200,350,12],[900,400,8]],rand);
        return task('Школа танцев покупает заявки. Сколько учеников она получит за этот бюджет?','чел.',of(sale,leads),
          [card('Бюджет',leads*cpl,rub),card('CPL',cpl,rub),card('Покупают',sale,pct)],
          'Сначала число заявок: бюджет / CPL. Потом доля тех, кто купил.',
          n(leads*cpl)+' / '+n(cpl)+' = '+n(leads)+' заявок. Купят '+n(sale)+'%: '+n(of(sale,leads))+' учеников.');
      },
      rand=>{
        const [reach,often,cpm]=take([[300000,4,250],[200000,5,300],[150000,6,400],[250000,3,360]],rand);
        const views=reach*often;
        return task('Каждый житель должен увидеть афишу '+often+(often<5?' раза':' раз')+'. На сколько людей хватит бюджета?','чел.',reach,
          [card('Бюджет',views/1000*cpm,rub),card('CPM',cpm,rub),card('Частота',often)],
          'Узнай, сколько показов купим, и раздели их на показы одному человеку.',
          n(views/1000*cpm)+' / '+n(cpm)+' × 1000 = '+n(views)+' показов. Делим на '+often+': '+n(reach)+' человек. Чем чаще показ, тем меньше охват.');
      }
    ],[
      rand=>{
        const [orders,cpc,cr]=take([[300,40,5],[240,35,4],[450,30,6],[180,50,3]],rand);
        return task('Директору нужны заказы. Какой бюджет попросить на рекламу?',rub,orders/cr*100*cpc,
          [card('Цель',orders,'зак.'),card('CPC',cpc,rub),card('CR',cr,pct)],
          'Иди от цели назад: сколько кликов нужно для этих заказов?',
          n(orders)+' / '+n(cr)+'% = '+n(orders/cr*100)+' кликов. Каждый стоит '+n(cpc)+' ₽: '+n(orders/cr*100*cpc)+' ₽.');
      },
      rand=>{
        const [clients,cpl,sale]=take([[120,600,20],[90,800,15],[150,450,25],[200,300,16]],rand);
        return task('План на месяц: новые клиенты. Сколько денег на рекламу для этого нужно?',rub,clients/sale*100*cpl,
          [card('Цель',clients,'чел.'),card('CPL',cpl,rub),card('Покупают',sale,pct)],
          'Не каждая заявка станет покупкой. Сначала найди нужное число заявок.',
          n(clients)+' / '+n(sale)+'% = '+n(clients/sale*100)+' заявок. По '+n(cpl)+' ₽ за каждую: '+n(clients/sale*100*cpl)+' ₽.');
      },
      rand=>{
        const [pupils,paid,trial,cpl]=take([[90,30,60,500],[60,25,50,400],[120,40,50,350],[72,30,40,600]],rand);
        const trials=pupils/paid*100,leads=trials/trial*100;
        return task('Часть заявок доходит до пробного занятия, часть пришедших платит. Какой нужен бюджет?',rub,leads*cpl,
          [card('Цель',pupils,'чел.'),card('Приходят',trial,pct),card('Оплачивают',paid,pct),card('CPL',cpl,rub)],
          'Два шага назад: от учеников к пробным занятиям, от них к заявкам.',
          n(pupils)+' / '+paid+'% = '+n(trials)+' пробных. '+n(trials)+' / '+trial+'% = '+n(leads)+' заявок. По '+n(cpl)+' ₽ за каждую: '+n(leads*cpl)+' ₽.');
      }
    ],[
      rand=>{
        const [profit,cr]=take([[1200,3],[900,5],[2500,2],[1500,4]],rand);
        return task('Сколько самое большее можно платить за клик, чтобы не уйти в минус?',rub,of(cr,profit),
          [card('Прибыль, заказ',profit,rub),card('CR',cr,pct)],
          'Сколько прибыли в среднем приносит один клик?',
          'Из 100 кликов выходит '+cr+' зак. Один клик в среднем приносит '+n(profit)+' × '+cr+'% = '+n(of(cr,profit))+' ₽. Дороже уже в убыток.');
      },
      rand=>{
        const [profit,sale,cpl]=take([[4000,15,450],[6000,20,900],[2500,12,250],[9000,8,600]],rand);
        return task('Агентство поднимает цену заявки. На какой цене мы выйдем в ноль?',rub,of(sale,profit),
          [card('Прибыль, заказ',profit,rub),card('Покупают',sale,pct),card('CPL сейчас',cpl,rub)],
          'Нынешняя цена заявки здесь не нужна. Найди, сколько прибыли приносит одна заявка.',
          n(profit)+' × '+sale+'% = '+n(of(sale,profit))+' ₽ прибыли с одной заявки. Сейчас платим '+n(cpl)+' ₽, запас ещё есть.');
      },
      rand=>{
        const margin=take([25,20,40,50],rand);
        return task('Какой ROAS нужен, чтобы реклама только окупилась?',pct,10000/margin,
          [card('Маржа',margin,pct)],
          'Маржа с выручки должна вернуть рубль рекламы. Сколько рублей выручки для этого нужно?',
          '1 / '+margin+'% = '+n(100/margin)+' ₽ выручки на рубль рекламы, это '+n(10000/margin)+'%. При меньшем ROAS реклама в минусе.');
      }
    ],[
      rand=>{
        const [spent,days,plan]=take([[620000,12,1400000],[450000,10,1200000],[810000,18,1200000],[540000,9,1600000]],rand);
        const total=spent/days*30;
        return task('Реклама тратит деньги в одном темпе. Сколько уйдёт за весь месяц?',rub,total,
          [card('Потрачено',spent,rub),card('Прошло',days,'дн.'),card('В месяце',30,'дн.'),card('План месяца',plan,rub)],
          'Найди расход за день. План пригодится потом, для вывода.',
          n(spent)+' / '+days+' × 30 = '+n(total)+' ₽. По плану '+n(plan)+' ₽. Перерасход '+n(total-plan)+' ₽ видно уже сейчас, пока его можно остановить.');
      },
      rand=>{
        const [plan,spent,left]=take([[900000,630000,12],[600000,330000,15],[1200000,960000,8],[750000,510000,16]],rand);
        return task('Сколько можно тратить в день, чтобы уложиться в бюджет месяца?',rub,(plan-spent)/left,
          [card('Бюджет месяца',plan,rub),card('Потрачено',spent,rub),card('Осталось',left,'дн.')],
          'Сначала посчитай остаток и нажми =, потом раздели его на дни.',
          n(plan)+' - '+n(spent)+' = '+n(plan-spent)+' ₽ осталось. Делим на '+left+' дн.: '+n((plan-spent)/left)+' ₽ в день.');
      },
      rand=>{
        const [move,a,b]=take([[200000,800,500],[180000,900,600],[240000,1200,600],[350000,1000,700]],rand);
        return task('Переносим деньги из канала А в канал Б. Сколько заказов это добавит?','зак.',move/b-move/a,
          [card('Переносим',move,rub),card('Заказ в А',a,rub),card('Заказ в Б',b,rub)],
          'В Б заказы появятся, а в А пропадут. Нужна разница.',
          'В Б получим '+n(move)+' / '+n(b)+' = '+n(move/b)+', в А потеряем '+n(move)+' / '+n(a)+' = '+n(move/a)+'. Прибавка '+n(move/b-move/a)+'.');
      }
    ],[
      rand=>{
        const [sales,margin,ads,post]=take([[1200000,45,240000,120000],[900000,40,250000,150000],[1500000,30,280000,90000],[800000,50,220000,60000]],rand);
        const left=of(margin,sales)-ads-post;
        return task('Месяц закрыт. Сколько прибыли осталось после рекламы и доставки?',rub,left,
          [card('Выручка',sales,rub),card('Маржа',margin,pct),card('Реклама',ads,rub),card('Доставка',post,rub)],
          'Выручка ещё не прибыль. Возьми маржу и вычти остальные расходы.',
          n(sales)+' × '+margin+'% = '+n(of(margin,sales))+' ₽. Минус '+n(ads)+' и '+n(post)+': '+n(left)+' ₽.'+(left<0?' Месяц в убытке, хотя выручка большая.':''));
      },
      rand=>{
        const [fixed,price,cost]=take([[360000,1250,800],[270000,900,540],[540000,1600,1000],[198000,700,370]],rand);
        return task('Киоск платит аренду и зарплаты. Сколько заказов в месяц покроют эти расходы?','зак.',fixed/(price-cost),
          [card('Расходы, месяц',fixed,rub),card('Цена заказа',price,rub),card('Себестоимость',cost,rub)],
          'Сколько остаётся с одного заказа? Посчитай, нажми = и возьми число из черновика.',
          'С заказа остаётся '+n(price)+' - '+n(cost)+' = '+n(price-cost)+' ₽. '+n(fixed)+' / '+n(price-cost)+' = '+n(fixed/(price-cost))+'. Дальше начинается прибыль.');
      },
      rand=>{
        const [price,cost,off]=take([[1000,700,10],[2000,1200,20],[1000,500,10],[1200,800,20]],rand);
        const before=price-cost,after=price-of(off,price)-cost;
        return task('Делаем скидку. Во сколько раз больше надо продать, чтобы прибыль не упала?','раз',before/after,
          [card('Цена',price,rub),card('Себестоимость',cost,rub),card('Скидка',off,pct)],
          'Сравни прибыль с одной покупки до скидки и после неё.',
          'Было '+n(before)+' ₽ с покупки, стало '+n(after)+' ₽. '+n(before)+' / '+n(after)+' = '+n(before/after)+'. Скидка '+off+'% требует на '+n((before/after-1)*100)+'% больше продаж.');
      }
    ]
  ],[
    [
      rand=>{
        const [arpu,margin,churn]=take([[500,60,5],[800,45,4],[350,80,10],[1200,50,8]],rand);
        return task('Клуб живёт на подписке. Какой LTV у одного участника, если считать по прибыли?',rub,of(margin,arpu)/churn*100,
          [card('ARPU, месяц',arpu,rub),card('Маржа',margin,pct),card('Отток, месяц',churn,pct)],
          'Средний срок жизни равен 1 / отток. Умножь его на прибыль за месяц.',
          'Прибыль за месяц '+n(arpu)+' × '+margin+'% = '+n(of(margin,arpu))+' ₽. При оттоке '+churn+'% человек остаётся на '+n(100/churn)+' мес. LTV '+n(of(margin,arpu)/churn*100)+' ₽.');
      },
      rand=>{
        const [check,times,years,margin]=take([[800,6,3,35],[1500,4,2,40],[600,12,2,30],[2500,2,4,25]],rand);
        return task('Сколько прибыли принесёт постоянный гость за всё время?',rub,of(margin,check*times*years),
          [card('AOV',check,rub),card('Покупок в год',times),card('Лет с нами',years),card('Маржа',margin,pct)],
          'Перемножь всё, что гость потратит, и оставь только маржу.',
          n(check)+' × '+times+' × '+years+' = '+n(check*times*years)+' ₽ выручки. Маржа '+margin+'%: '+n(of(margin,check*times*years))+' ₽. Это потолок для CAC.');
      },
      rand=>{
        const [base,churn,cac]=take([[4000,5,1500],[2500,8,1200],[6000,4,900],[3000,6,2000]],rand);
        return task('Сколько стоит в месяц удержать размер базы, замещая ушедших новыми?',rub,of(churn,base)*cac,
          [card('Клиенты',base,'чел.'),card('Отток, месяц',churn,pct),card('CAC',cac,rub),card('ARPU, месяц',400,rub)],
          'Сколько человек уходит за месяц? Каждого надо привлечь заново.',
          'Уходит '+n(base)+' × '+churn+'% = '+n(of(churn,base))+' человек. По '+n(cac)+' ₽ за нового: '+n(of(churn,base)*cac)+' ₽ каждый месяц, просто чтобы стоять на месте.');
      }
    ],[
      rand=>{
        const [cac,arpu,margin]=take([[3600,750,60],[4500,900,50],[2400,500,80],[7200,1500,40]],rand);
        return task('За сколько месяцев клиент вернёт деньги, потраченные на его привлечение?','мес.',cac/of(margin,arpu),
          [card('CAC',cac,rub),card('ARPU, месяц',arpu,rub),card('Маржа',margin,pct)],
          'Возвращает деньги прибыль, а не выручка.',
          'Прибыль за месяц '+n(arpu)+' × '+margin+'% = '+n(of(margin,arpu))+' ₽. '+n(cac)+' / '+n(of(margin,arpu))+' = '+n(cac/of(margin,arpu))+' мес.');
      },
      rand=>{
        const [arpu,margin,months,ltv]=take([[900,50,6,12000],[1200,40,5,9000],[700,60,8,15000],[1500,30,4,14000]],rand);
        return task('Деньги нужно вернуть к сроку. Какой CAC мы можем себе позволить?',rub,of(margin,arpu)*months,
          [card('ARPU, месяц',arpu,rub),card('Маржа',margin,pct),card('Срок',months,'мес.'),card('LTV',ltv,rub)],
          'LTV придёт не скоро. Считай прибыль, которую клиент даст до срока.',
          n(arpu)+' × '+margin+'% × '+months+' = '+n(of(margin,arpu)*months)+' ₽. По LTV можно было бы платить больше, но денег ждать дольше.');
      },
      rand=>{
        const [ads,team,clients,ltv]=take([[900000,300000,400,9000],[600000,200000,200,10000],[450000,150000,250,12000],[700000,350000,300,14000]],rand);
        const cac=(ads+team)/clients;
        return task('Во сколько раз LTV больше полного CAC?','раз',ltv/cac,
          [card('Реклама',ads,rub),card('Зарплаты',team,rub),card('Новые клиенты',clients,'чел.'),card('LTV',ltv,rub)],
          'В CAC входят все расходы на привлечение, зарплаты тоже. Сначала найди CAC.',
          '('+n(ads)+' + '+n(team)+') / '+n(clients)+' = '+n(cac)+' ₽. '+n(ltv)+' / '+n(cac)+' = '+n(ltv/cac)+'. Забудешь про зарплаты, и число станет красивее, но неверным.');
      }
    ],[
      rand=>{
        const [test,base,cost]=take([[1300,1000,150000],[840,600,108000],[2200,1800,240000],[950,800,105000]],rand);
        return task('Два одинаковых района, реклама шла в одном. Сколько стоит один дополнительный заказ?',rub,cost/(test-base),
          [card('С рекламой',test,'зак.'),card('Без рекламы',base,'зак.'),card('Расход',cost,rub)],
          'Часть заказов пришла бы и сама. Реклама добавила только разницу.',
          n(test)+' - '+n(base)+' = '+n(test-base)+' дополнительных заказов. '+n(cost)+' / '+n(test-base)+' = '+n(cost/(test-base))+' ₽. Отчёт показал бы '+n(Math.round(cost/test))+' ₽.');
      },
      rand=>{
        const [test,base,profit,cost]=take([[1300,1000,700,150000],[900,700,500,130000],[2400,2000,500,120000],[760,600,900,100000]],rand);
        const left=(test-base)*profit-cost;
        return task('Реклама шла в одном из двух одинаковых районов. Сколько прибыли она добавила?',rub,left,
          [card('С рекламой',test,'зак.'),card('Без рекламы',base,'зак.'),card('Прибыль, заказ',profit,rub),card('Расход',cost,rub)],
          'Прибыль дают только дополнительные заказы. И вычти саму рекламу.',
          'Добавилось '+n(test-base)+' зак. по '+n(profit)+' ₽: '+n((test-base)*profit)+' ₽. Минус расход '+n(cost)+': '+n(left)+' ₽.'+(left<0?' Реклама в минусе, хотя заказов стало больше.':''));
      },
      rand=>{
        const [test,base]=take([[1250,1000],[2000,1500],[800,720],[1600,1040]],rand);
        return task('Какая доля заказов из района с рекламой пришла бы и без неё?',pct,base/test*100,
          [card('С рекламой',test,'зак.'),card('Без рекламы',base,'зак.'),card('Жителей',10000)],
          'Районы одинаковые. Второй показывает, что было бы без рекламы.',
          n(base)+' / '+n(test)+' = '+n(base/test*100)+'%. Платим за всех, а прибавка только '+n(100-base/test*100)+'%.');
      }
    ],[
      rand=>{
        const [a,ca,cb]=take([[70,1,4],[80,2,6],[60,1.5,5],[75,1,5]],rand),b=100-a;
        return task('У телефонов и компьютеров разный CR. Какой CR у всего сайта?',pct,(a*ca+b*cb)/100,
          [card('Телефоны',a,pct),card('CR телефонов',ca,pct),card('Компьютеры',b,pct),card('CR компьют.',cb,pct)],
          'Группы разного размера. Умножь каждый CR на долю визитов и сложи.',
          a+'% × '+n(ca)+'% + '+b+'% × '+n(cb)+'% = '+n((a*ca+b*cb)/100)+'%. Простое среднее '+n((ca+cb)/2)+'% завышает итог.');
      },
      rand=>{
        const [sa,ka,sb,kb]=take([[200000,100,100000,25],[180000,75,90000,25],[240000,120,160000,40],[300000,200,180000,40]],rand);
        return task('Два канала, один отчёт. Сколько в среднем стоит новый клиент?',rub,(sa+sb)/(ka+kb),
          [card('Канал А',sa,rub),card('Клиентов из А',ka),card('Канал Б',sb,rub),card('Клиентов из Б',kb)],
          'Сложи все деньги и всех людей. Средние двух каналов складывать нельзя.',
          n(sa+sb)+' / '+n(ka+kb)+' = '+n((sa+sb)/(ka+kb))+' ₽. Среднее из '+n(sa/ka)+' и '+n(sb/kb)+' дало бы '+n((sa/ka+sb/kb)/2)+' ₽, и это ошибка.');
      },
      rand=>{
        const [old,ca,fresh,cb]=take([[600,1000,400,1500],[800,900,200,1400],[300,2000,700,1200],[500,1600,300,800]],rand);
        return task('Новые гости заказывают иначе, чем старые. Каким стал общий AOV?',rub,(old*ca+fresh*cb)/(old+fresh),
          [card('Старые гости',old,'зак.'),card('AOV старых',ca,rub),card('Новые гости',fresh,'зак.'),card('AOV новых',cb,rub)],
          'AOV равен всей выручке, делённой на все заказы.',
          'Выручка '+n(old*ca)+' + '+n(fresh*cb)+' = '+n(old*ca+fresh*cb)+' ₽. Заказов '+n(old+fresh)+'. AOV '+n((old*ca+fresh*cb)/(old+fresh))+' ₽.');
      }
    ],[
      rand=>{
        const [base,keep]=take([[1000,80],[2000,70],[4000,50],[1000,90]],rand);
        return task('Каждый месяц остаётся одна и та же доля клиентов. Сколько их будет через 3 месяца?','чел.',base*(keep/100)**3,
          [card('Клиенты',base,'чел.'),card('Остаются',keep,pct),card('ARPU, месяц',600,rub)],
          'Доля берётся от тех, кто остался, а не от начального числа.',
          n(base)+' × '+keep+'% × '+keep+'% × '+keep+'% = '+n(base*(keep/100)**3)+'. ARPU здесь лишний.');
      },
      rand=>{
        const [start,lost,plus,fresh]=take([[500000,40000,90000,120000],[800000,120000,80000,200000],[400000,20000,80000,90000],[600000,150000,60000,200000]],rand);
        return task('Какой NRR у подписки? Все суммы за один период.',pct,(start-lost+plus)/start*100,
          [card('MRR в начале',start,rub),card('Ушло',lost,rub),card('Доплаты',plus,rub),card('Новые клиенты',fresh,rub)],
          'NRR смотрит только на тех, кто был в начале. Новые клиенты не считаются.',
          '('+n(start)+' - '+n(lost)+' + '+n(plus)+') / '+n(start)+' = '+n((start-lost+plus)/start*100)+'%. '+(plus>lost?'Старая база растёт сама.':'Старая база тает, новые это прячут.'));
      },
      rand=>{
        const [visits,cr,rise,profit]=take([[50000,2,.5,800],[80000,3,.4,600],[120000,1.5,.3,900],[40000,4,1,700]],rand);
        return task('Новая форма заказа подняла CR. Сколько прибыли она добавит за месяц?',rub,of(rise,visits)*profit,
          [card('Визиты, месяц',visits),card('CR сейчас',cr,pct),card('Прирост CR',rise,pct),card('Прибыль, заказ',profit,rub)],
          'Дополнительные заказы даёт только прирост CR.',
          n(visits)+' × '+n(rise)+'% = '+n(of(rise,visits))+' заказов сверху. По '+n(profit)+' ₽ прибыли: '+n(of(rise,visits)*profit)+' ₽ в месяц.');
      }
    ]
  ]];
  // 'step' is 1 or 2, the first step of the room lives in practice.js.
  return {build:(step,i,v,rand)=>steps[step-1][i][v](rand),steps};
})();
if(typeof module!=='undefined')module.exports=Budgets;
