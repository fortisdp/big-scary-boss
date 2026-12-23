'use strict';

// A task on a panel: the question, its data and the way to answer. The practice rooms,
// the lessons and the interviews draw it alike. A room passes itself as 'host' and gives
// 'id' (a prefix for its controls), 'sheet' (the task on the desk) and 'color'. It may also
// give 'invalid' (an unfinished answer was checked), 'lead' (the next step to show),
// 'out' (rejected options) and 'plain' (short options for the first tasks).
// A line with gaps has a desk of its own, see bench.js.
const Board=host=>{
  const keypad=['1','2','3','4','5','6','7','8','9','-','0',',','Backspace'];
  const pad=['1','2','3','÷','Backspace','4','5','6','×','C','7','8','9','-','%','0','000',',','+','='];
  const strip=['1','2','3','4','5','6','7','8','9','0','000',',','%','÷','×','-','+','=','C','Backspace'];
  const typed={'/':'÷',':':'÷','*':'×','.':',',Delete:'C'};
  // The second series of a chart keeps off the verdict colours.
  const lilac='#d9b3ff';
  const figure=(v,series)=>v.toFixed(series.values.every(Number.isInteger)?0:series.digits).replace('.',',').replace(/\B(?=(\d{3})+(,|$))/g,'\u00a0');
  // The data of a task in words, for a screen reader.
  function facts(q){
    if(q.line)return Bench.facts(q);
    if(q.series)return q.series.map(s=>s.name+': '+s.values.map((v,i)=>q.labels[i]+' '+figure(v,s)).join(', ')).join('. ');
    if(q.table)return q.table.rows.map(([name,...v])=>name+': '+v.map((n,i)=>q.table.heads[i]+' '+n).join(', ')).join('. ');
    return q.cards?q.cards.map(c=>c.name+' '+Formula.format(c.value)+' '+c.unit).join(', '):'';
  }
  // What the player has entered so far, or the options to choose from.
  function entry(){
    const {way,input,formula,task:q}=host.sheet;
    if(way==='line')return Bench.entry(host.sheet);
    return host.invalid?'Введите число':way==='number'?input+' '+q.unit:way==='formula'?formula.text+' '+q.unit:q.items?q.items.join('. '):'';
  }
  // A key of the calculator or a data card. Returns false for any other control.
  function press(id){
    const s=host.sheet;
    if(s.way==='line')return Bench.press(host,id);
    if(id.startsWith('key-')){
      const key=id.slice(4);
      if(s.way==='formula')s.press(key);else s.digit(key);
      audio.key();pressedKey=key==='.'?',':key;keyUntil=clock+125;
      return true;
    }
    if(!id.startsWith('card-'))return false;
    if(s.insert(Number(id.slice(5)))){audio.tone(900,1500,.07,.09,0,'noise');audio.key();}
    return true;
  }
  // The answer behind a control: a chosen option or a point of the chart.
  const picked=id=>id.startsWith('pick-')?(host.sheet.task.items||host.sheet.task.labels)[Number(id.slice(5))]:undefined;
  // A key of a real keyboard as a control of this panel.
  function keyboard(key){
    const s=host.sheet,q=s.task,n=/^[1-5]$/.test(key)?Number(key)-1:-1;
    if(s.way==='line')return Bench.keyboard(s,key);
    if(s.way==='number')return key==='Enter'?'check':keypad.includes(key)||key==='.'?'key-'+key:undefined;
    if(s.way==='formula'){const k=typed[key]||key;return key==='Enter'?'check':pad.includes(k)?'key-'+k:undefined;}
    return n>=0&&n<(q.items||q.labels).length&&!host.out?.includes(q.items?.[n])?'pick-'+n:undefined;
  }
  function option(id,value,x,y,w,h,c,index){
    Learn.row(id,x,y,w,h,c);
    const cy=y+round(h/2)-1,on=hover===id;
    if(w>=143){
      const r=Math.min(10,Math.floor((h-5)/2));
      box(x+16-r,cy-r,2*r,2*r,3,on?gold:Learn.edge);
      Learn.title(String(index+1),x+16,cy,15,on?ink:c,1);
      Learn.arrow(x+w-15,cy,on?gold:c);
    }
    const max=h>=36?2:1.5;
    Learn.title(value,x+w/2,cy,w-(w>=143?60:8),on?gold:paper,max);
    target(id,value,x,y,w,h);
  }
  // An option the boss has already rejected.
  function rejected(words,x,y,w,h,size){
    box(x,y,w,h-1,4,'#2b2541');
    centerText(words,x+31+(w-49)/2,y+1,w-55,h-4,'#857d9f',size);
    line(x+13,y+round(h/2)-4,x+20,y+round(h/2)+3,Learn.coral,2);line(x+20,y+round(h/2)-4,x+13,y+round(h/2)+3,Learn.coral,2);
  }
  // Shows the next step to a player who follows the solution for the first time.
  function lead(id,x,y,w,h){
    if(host.lead!==id)return;
    const t=reduced.matches?0:clock%900,c=t<560?gold:paper,up=y>14;
    rect(x-1,y-2,w+2,2,c);rect(x-1,y+h-2,w+2,2,c);rect(x-2,y-1,2,h,c);rect(x+w,y-1,2,h,c);
    const a=round(x+w/2),b=round(up?y-7+Math.sin(t/900*Math.PI*2)*2:y+h+7);
    if(up){poly(ink,a-7,b-5,a+7,b-5,a,b+4);poly(c,a-5,b-4,a+5,b-4,a,b+2);}
  }
  function numberPad(x,y,w,h){
    const s=host.sheet,q=s.task;
    const field=w-110,bh=h>=152?34:27;
    box(x,y,field,bh-1,4,host.invalid?Learn.coral:'#708080');
    box(x+1,y+1,field-2,bh-3,3,'#172737');
    const size=(field>=155&&bh>30)?2:1.5;
    const str=host.invalid?'Число?':s.input||'Ответ';
    Learn.title(str,x+10,y+bh/2-1,field-58,host.invalid?Learn.coral:s.input?Learn.jade:Learn.text,size,'left');
    Learn.title(q.unit,x+field-9,y+bh/2-1,43,gold,1.5,'right');
    Learn.button(host.id+'check','Проверить',x+field+6,y,104,bh,true);lead('check',x+field+6,y,104,bh);
    const dy=(h-bh-5)/4;
    keypad.forEach((key,i)=>{
      const row=Math.min(3,Math.floor(i/3)),step=(w+4)/(i<9?3:4);
      const a=x+round((i<9?i%3:i-9)*step),v=y+bh+5+round(row*dy);
      Learn.keyCap(host.id+'key-'+key,key,a,v,Math.floor(step)-4,Math.floor(dy)-2,
        clock<keyUntil&&pressedKey===key,false,key==='Backspace'||key==='-'||key===',');
    });
  }
  // The end of a long formula stays in view.
  function fit(text,width,size){
    if(measure(text,size,.5)<=width)return text;
    let k=1;
    while(k<text.length&&measure('…'+text.slice(k),size,.5)>width)k++;
    return '…'+text.slice(k);
  }
  function screen(x,y,w,h){
    const s=host.sheet,{formula:f}=s,{unit}=s.task,two=h>=34,value=f.value;
    box(x,y,w,h-1,4,host.invalid?Learn.coral:'#708080');box(x+1,y+1,w-2,h-3,3,'#172737');
    let total=value===undefined?'':'= '+Formula.format(value)+(unit==='%'?'':' '+unit);
    if(measure(total,1,.5)>w-18)total='= очень много';
    const size=measure(f.text,1.5,.5)<=w-(two?18:30+measure(total,1.5,.5))?1.5:1,line=y+(two?round(h*.3):round(h/2)-1);
    const space=w-18-(two||!total?0:measure(total,1.25,.5)+9);
    const say=host.invalid?'Закончи формулу':f.empty?'Собери формулу':fit(f.text,space,size);
    Learn.title(say,x+9,line,space,host.invalid?Learn.coral:f.empty?Learn.text:Learn.jade,f.empty||host.invalid?1.5:size,'left');
    const caption='Ответ · '+unit,room=w-26-measure(caption,1,.5),alone=measure(total,1,.5)>room;
    if(two&&!alone)Learn.title(caption,x+9,y+round(h*.71),64,Learn.text,1,'left');
    if(total&&!(host.invalid&&!two))Learn.title(total,x+w-9,two?y+round(h*.69):line,two?alone?w-18:room:w-60,gold,two?1.5:1.25,'right');
  }
  // A data card is a slip of paper, an empty draft is only its outline.
  function slip(place,x,y,w,h){
    const s=host.sheet,{cards}=s.task,card=cards[place],draft=card?undefined:s.drafts[place-cards.length],id=host.id+'card-'+place;
    if(!card&&draft===undefined){
      for(let a=x+2;a<x+w-3;a+=6){rect(a,y,3,1,'#6d6288');rect(a,y+h-2,3,1,'#6d6288');}
      for(let b=y+2;b<y+h-4;b+=6){rect(x,b,1,3,'#6d6288');rect(x+w-1,b,1,3,'#6d6288');}
      Learn.title('Черновик',x+w/2,y+round(h/2)-1,w-8,'#a79fc2',1);
      return;
    }
    const lift=hover===id?1:0,face=card?Learn.page:'#dcf3df',value=Formula.format(card?card.value:draft)+(card?.unit?(card.unit==='%'?'':' ')+card.unit:'');
    box(x,y+2,w,h-2,3,Learn.edge);box(x,y-lift,w,h-2,3,lift?gold:card?'#de996a':'#7fb894');box(x+1,y+1-lift,w-2,h-5,2,face);
    rect(x+1,y+3-lift,2,h-9,card?host.color:Learn.jade);
    const name=card?card.name:'Черновик',narrow=measure(name,1,.25)+measure(value,1,.5)>w-15;
    if(h>=24||h>=21&&narrow){
      const low=h<24;
      label(name,x+w/2,y+(low?2:4)-lift,'#87606a',1,'center',measure(name,1,.25)<=w-8?.25:0);
      Learn.title(value,x+w/2,y+round(h/2)+4-lift,w-10,'#1b5f96',low?1:1.5);
    }else{
      // The colour already tells a draft from the data, so its name gives way first.
      const cy=y+round(h/2)-5-lift,brief=!card&&narrow;
      if(!brief)label(name,x+6,cy,'#87606a',1,'left',.25);
      label(value,brief?x+w/2:x+w-5,cy,'#1b5f96',1,brief?'center':'right',.5);
    }
    target(id,name+' · '+value,x,y,w,h);
    lead('card-'+place,x,y,w,h-1);
  }
  function deck(x,y,w,h,wide){
    const n=host.sheet.task.cards.length;
    // Rows of slips: the data first, the two drafts last.
    const rows=wide?[...Array.from({length:n},(_,i)=>[i]),[n,n+1]]:n===1?[[0,1,2]]:n===2?[[0,1],[2,3]]:n===3?[[0,1,2],[3,4]]:n===4?[[0,1,2],[3,4,5]]:[[0,1,2],[3,4],[5,6]];
    const dy=wide?h/Math.max(5,rows.length):Math.min(h/rows.length,34),top=y+h-dy*rows.length;
    rows.forEach((row,j)=>{
      const dx=(w+4)/row.length;
      row.forEach((place,i)=>slip(place,x+round(i*dx),round(top+j*dy),Math.floor(dx)-4,Math.floor(dy)-3));
    });
    return top;
  }
  function keyRows(keys,columns,x,y,w,h){
    const dx=(w+3)/columns,dy=(h+2)/(keys.length/columns);
    const place=i=>[x+round(i%columns*dx),y+round(Math.floor(i/columns)*dy),Math.floor(dx)-3,Math.floor(dy)-2];
    keys.forEach((key,i)=>Learn.keyCap(host.id+'key-'+key,key,...place(i),clock<keyUntil&&pressedKey===key,false,!/^\d+$/.test(key)));
    keys.forEach((key,i)=>lead('key-'+key,...place(i)));
  }
  // The question, the data and a calculator. A low wide panel puts them side by side,
  // the smallest one has its keys in two long rows.
  function formulaPad(x,y,w,h,ask){
    const check=(a,b,u,v)=>{Learn.button(host.id+'check','Проверить',a,b,u,v,true);lead('check',a,b,u,v);},many=host.sheet.task.cards.length>4;
    if(h<235&&w>=280){
      const right=Math.min(180,round(w*.45)),left=w-right-7,deckH=round(h*(many?.6:.52)),a=x+left+7,kh=h-34-32;
      ask(x,y,left,deck(x,y+h-deckH,left,deckH,true)-y-4);
      screen(a,y,right,34);keyRows(pad,5,a,y+38,right,kh-2);check(a,y+h-28,right,28);
      return;
    }
    const low=h<235,side=h<285,kh=low?55:Math.min(144,round(h*.41)),bar=side?30:36,foot=side?0:35;
    let v=y+h-foot-kh;
    keyRows(low?strip:pad,low?10:5,x,v,w,kh);
    if(!side)check(x,y+h-31,w,31);
    v-=bar+2;screen(x,v,side?w-101:w,bar);
    if(side)check(x+w-96,v,96,bar-1);
    const deckH=Math.min(many?90:66,Math.max(many?72:50,round(h*(many?.27:.2))));
    ask(x,y,w,deck(x,v-deckH-1,w,deckH,false)-y-4);
  }
  function plot(x,y,w,h,answering){
    const s=host.sheet,q=s.task,{labels,series,from=0,same}=q,pair=series.length>1,n=labels.length;
    const gutter=from?24:0,step=(w-gutter)/n,centre=i=>x+gutter+step*(i+.5);
    const fits=q.source&&measure(q.source,1,.5)<=w-12,origin=fits?q.source:'Отчёт '+q.company;
    const credit=q.source&&h>=(pair?112:100)?11:0,bottom=y+h-18-(pair?22:0)-credit;
    const scale='Шкала с '+from,wide=measure(series.map(a=>a.name).join(''),1,.5)+(from?measure(scale,1,.5)-22:0)>w-52;
    const head=(pair||from)&&wide?29:18;
    const big=h>112,rise=Math.max(13,bottom-y-head-(pair?6:big?21:16));
    // Two series squeezed flat say less than their figures, which stay under the axis.
    const flat=pair&&rise<20;
    const top=a=>Math.max(...(same?series:[a]).flatMap(b=>b.values)),height=(v,a)=>round(rise*(v-from)/(top(a)-from));
    box(x,y,w,h,5,'#141830');
    let from0=x+9;
    series.forEach((a,i)=>{
      const c=i?lilac:Learn.sky,row=i&&head>18?11:0,at=i&&head===18?from0:x+9;
      if(pair){if(a.line){rect(at,y+9+row,10,2,c);rect(at+3,y+7+row,5,5,c);}else rect(at+2,y+6+row,7,8,c);}
      Learn.title(a.name,at+(pair?15:0),y+10+row,w-(from?92:16),pair?c:Learn.text,1,'left');
      from0=at+15+measure(a.name,1,.5)+11;
    });
    if(from){
      label(String(from),x+21,bottom-7,Learn.text,1,'right',.5);
      label(String(Math.ceil(top(series[0]))),x+21,bottom-rise-1,Learn.text,1,'right',.5);
      Learn.title(scale,head>18?x+9:x+w-9,y+(head>18?21:10),74,gold,1,head>18?'left':'right');
    }
    if(!flat)for(let j=0;j<4;j++){
      const v=bottom-rise*j/3;
      if(!j)rect(x+gutter+(gutter?2:7),v,w-gutter-(gutter?9:14),1,'#766484');
      else for(let a=x+gutter+8;a<x+w-8;a+=6)rect(a,v,3,1,'#373350');
    }
    const spots=labels.map((name,i)=>{
      const id=host.id+'pick-'+i,on=answering&&hover===id,right=s.checked&&q.point&&name===q.answer,wrong=s.checked&&q.point&&!right&&name===s.picked;
      const mark=right?Learn.jade:wrong?Learn.coral:on?gold:'';
      if(on||right)box(centre(i)-step/2+3,y+head-2,step-6,bottom-y-head+(pair?38:17),3,mark+'20');
      if(answering)target(id,name+' · '+series.map(a=>figure(a.values[i],a)).join(' · '),x+gutter+step*i,y+9,step,h-9-credit);
      return {name,mark,right,on};
    });
    for(const [k,a] of series.entries()){
      const c=k?lilac:Learn.sky,at=a.values.map((v,i)=>bottom-height(v,a));
      if(a.line&&!flat)at.slice(1).forEach((b,i)=>line(centre(i),at[i],centre(i+1),b,c,2));
      at.forEach((b,i)=>{
        if(flat)return;
        const {mark}=spots[i],tone=mark||c,m=round(centre(i));
        if(a.line){
          oval(m,b,5,5,'#141830');oval(m,b,4,4,k?c:tone);rect(m-1,b-1,3,3,paper);
          return;
        }
        const r=round(Math.min(step*.25,23));
        box(m-r,b,2*r,Math.max(1,bottom-b),2,tone);
        if(bottom-b>4){
          rect(m-r+2,b+3,r*2-4,bottom-b-3,'#19154b44');
          rect(m+r-4,b+2,3,bottom-b-2,'#19154b44');rect(m-r+3,b,2*r-6,1,paper);
        }
      });
      // One series carries its figures on the marks, two of them share rows under the axis.
      const size=big?1.5:1,figures=a.values.map(v=>figure(v,a)),above=i=>at[i]-(a.line?12:9)-(big?3:0);
      if(!pair)figures.forEach((text,i)=>{
        const u=Math.max(25,measure(text,size,.5)+5);
        box(centre(i)-u/2,above(i)-(big?7:5),u,big?15:11,2,'#141830');
      });
      figures.forEach((text,i)=>{
        if(pair)Learn.title(text,centre(i),bottom+20+k*11,step-3,c,1);
        else Learn.title(text,centre(i),above(i),step-2,spots[i].mark||paper,size);
      });
    }
    // Narrow columns keep the quarter and leave out its year.
    const brief=labels.some(name=>measure(name,1,.5)>step-3);
    spots.forEach(({name,mark,right,on},i)=>{
      const m=centre(i),u=Math.max(31,measure(name,1,.5)+9);
      if(answering||right)box(m-u/2,bottom+3,u,pair?12:13,3,on||right?mark:Learn.slate);
      Learn.title(brief?name.split(' ')[0]:name,m,bottom+9,step-3,on||right?ink:mark||Learn.text,1);
    });
    if(credit)Learn.title(origin,x+w/2,y+h-7,w-12,'#8f88ad',1);
  }
  // A tall sheet deserves larger letters.
  const roomy=h=>h>=118?2:1.5;
  // The task itself inside the given box.
  function draw(x,top,width,bottom){
    if(host.sheet.way==='line'){Bench.draw(host,x,top,width,bottom);return;}
    const s=host.sheet,q=s.task,{color,plain}=host,h=bottom-top+48,c=x+width/2;
    const {note,title}=Learn;
    function ask(a,b,u,v){
      note(a,b,u,v,color);
      centerText(q.text,a+u/2,b+2,u-18,v-7,ink,roomy(v),.25);
    }
    const options=(a,b,u,dy)=>{
      const size=Learn.even(q.items,u,Math.floor(dy)-4);
      q.items.forEach((v,i)=>{
        const place=[a,round(b+i*dy),u,Math.floor(dy)-4];
        if(host.out?.includes(v))rejected(v,...place,size);
        else Learn.choice(host.id+'pick-'+i,i,v,...place,color,size);
      });
    };
    if(s.way==='number'){
      const area=Math.min(196,round(h*.555));
      ask(x,top,width,bottom-area-top-6);
      numberPad(x,bottom-area,width,area);
    }else if(s.way==='formula')formulaPad(x,top,width,bottom-top,ask);
    else if(!q.series){
      const dy=plain?Math.min(54,round(h*.15)):Math.min(48,Math.max(26,(bottom-top)*.15)),a=bottom-3*dy+(plain?0:4);
      if(plain){
        ask(x,top,width,a-top-25);
        title('Выбери показатель',c,a-12,width-10,color,1);
        q.items.forEach((v,i)=>option(host.id+'pick-'+i,v,x,a+i*dy,width,dy-4,color,i));
        return;
      }
      const page=a-top-6;
      if(!q.table)ask(x,top,width,page);
      else{
        const rows=q.table.rows.length,row=Math.max(12,Math.min(22,Math.floor((page-50)/rows))),used=17+row*rows;
        note(x,top,width,page,color,false);
        centerText(q.text,c,top+2,width-18,page-used-8,ink,roomy(page-used),.25);
        Learn.sheet(q.table,x+12,x+width-12,top+page-used-2,row);
      }
      options(x,a,width,dy);
    }else if(q.point||h>=290||width<278){
      const small=q.items&&plain&&q.items.every(v=>v.length<10),rows=q.point?0:small?1:3;
      const dy=rows===3?Math.min(42,round(.112*h)):35;
      const base=bottom-dy*rows;
      const gap=Math.min(round(h*.276),base-top-72,q.point?999:round((base-top)*.42));
      ask(x,top,width,gap-5);
      plot(x,top+gap,width,base-top-gap-4,q.point);
      if(small)q.items.forEach((v,i)=>{
        const u=(width+5)/3;
        option(host.id+'pick-'+i,v,x+i*u,base,u-5,dy-3,color,i);
      });
      else if(rows)options(x,base,width,dy+(4/3));
    }else{
      // A low wide panel keeps the chart tall and the answers beside it.
      const gap=Math.min(round(h*.24),52),area=bottom-top-gap;
      const side=round(width*(q.items.every(s=>s.length<23)?.36:.42));
      ask(x,top,width,gap-5);
      plot(x,top+gap,width-side-6,area,false);
      options(x+width-side,top+gap,side,(area+4)/3);
    }
  }
  // A sentence is too long for the verdict line and gets a line of its own.
  const wordy=q=>!!q.items&&measure(q.answer,1.5,.5)>104;
  // The checked task: the verdict, the data once more and the reason. 'text' is the
  // explanation, 'button' is the control under it.
  function outcome(x,top,width,bottom,{heading,text,button,bright}){
    if(host.sheet.way==='line'){Bench.outcome(host,x,top,width,bottom,{heading,text,button,bright});return;}
    const s=host.sheet,q=s.task,c=x+width/2,h=bottom-top+48,bh=h>281?34:26,foot=bottom-bh+1;
    const tint=s.good?Learn.jade:Learn.coral,long=wordy(q);
    Learn.title(heading,c,top+9,width-2,tint,h>267?2:1.5);
    const area=foot-top-28,middle=top+21,tableH=q.table?26+15*q.table.rows.length:0;
    // The smallest screen has no room for both the chart and a long answer.
    const table=q.table&&tableH<area*.5,chart=q.series&&(!long||area>=130);
    const split=chart?Math.min(150,Math.max(68,round(area*(q.series.length>1?.6:.53)))):table?tableH:Math.min(82,round(area*(long?.32:.39)));
    if(chart)plot(x,middle,width,split,false);
    else if(table){Learn.note(x,middle,width,split,host.color,false);Learn.sheet(q.table,x+12,x+width-12,middle+7,15);}
    else{
      box(x,middle,width,split,4,Learn.edge);
      centerText(q.text,c,middle,width-14,split-4,Learn.text,1.25);
    }
    const start=middle+split+5,height=foot-start-6;
    Learn.note(x,start,width,height,tint);
    // A long right answer heads the explanation.
    const rows=long?balanced(q.answer,width-40,height>84?1.5:1,.5):[],size=height>84?1.5:1,used=rows.length*(size*7+3)+(rows.length?3:0);
    rows.forEach((r,i)=>label(r,c,start+6+i*(size*7+3),'#1f6156',size,'center',.5));
    centerText(text,c,start+2+used,width-20,height-8-used,ink,roomy(height-used),.25);
    if(bright??s.good)StudyFX.sweep(x,start,width,height);
    Learn.button(button[0],button[1],x,foot,width,bh,true,undefined,1);
  }
  return {draw,outcome,press,picked,keyboard,facts,entry,wordy};
};
