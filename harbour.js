'use strict';

// A short, optional contract, found only on the waterfront.
const Harbour=(()=>{
  const themes=[
    'У какого канала дешевле одна бронь?',
    'Где дешевле привлечь пассажира, который пришёл на рейс?',
    'У какого канала выше доля явки среди тех, кто забронировал билет?'
  ];
  function contract(i,rand=Math.random){
    const k=i%themes.length;
    const ask=themes[k],m=1+Math.floor(rand()*3);
    const data=[
      [[900,15,12],[1200,24,16]],[[900,18,12],[1200,24,20]],[[800,10,9],[1200,24,18]]
    ][k].map(a=>a.map((v,j)=>j===0?v*m:v));
    if(rand()<.5)data.reverse();
    const rows=data.map(([budget,reserved,aboard],j)=>{
      const value=k===2?100*aboard/reserved:budget/(k?aboard:reserved);
      const formula=k===2?aboard+' / '+reserved+' × 100% = '+value+'%':budget+' / '+(k?aboard:reserved)+' = '+value+' руб.';
      return {name:j?'Радио':'Афиши',budget,reserved,aboard,value,formula};
    });
    const winner=Number(k===2?rows[1].value>rows[0].value:rows[1].value<rows[0].value);
    const why=['Делим расходы на число броней. Явка здесь не влияет на цену брони.',
      'Делим расходы на число пассажиров на борту. Часть гостей не пришла.',
      'Делим число пассажиров на борту на число броней. Сравниваем доли.'][k];
    return {rows,winner,ask,why};
  }
  let task=null,answer=-1,trips=0,departure=-1;
  function start(){
    task=contract(trips);answer=-1;dirty=true;
    audio.tone(294,294,.26,.12,0,'triangle');audio.tone(392,392,.29,.11,.17,'triangle');
    live.textContent=task.ask+' '+task.rows.map(r=>r.name+'. '+r.budget+' рублей, броней '+r.reserved+', на борту '+r.aboard).join('. ');
  }
  function close(){
    if(task&&answer===task.winner){
      departure=clock;
      for(const [i,n] of [220,330,440].entries())audio.tone(n,n,.35,.11,.12*i,'triangle');
    }
    task=null;hover='';dirty=true;
    live.textContent='Южный порт. Речной вокзал.';
  }
  function chooseItem(id){
    if(id==='port-play'){start();return;}
    if(!task)return;
    if(id==='port-close'){close();return;}
    if(answer>=0||!['port-0','port-1'].includes(id))return;
    answer=Number(id.slice(-1));trips++;
    const ok=answer===task.winner;
    audio.tone(ok?540:300,ok?790:200,.24,.14);
    live.textContent=(ok?'Верно. ':'Лучший канал — '+task.rows[task.winner].name+'. ')+task.why;
  }
  function keypress(key){
    if(key==='Escape'||answer>=0&&[' ','Enter'].includes(key))choose('port-close');
    else if(key==='1'||key==='2')choose('port-'+(Number(key)-1));
    else return false;
    return true;
  }
  function card(l){
    const w=Math.min(W-10,476),x=round((W-w)/2),y=l.dock+1,h=H-y-6;
    cityPanel(x,y,w,h,'#ffaf83');
    at(x+32,y+29,()=>ship(0));
    label('Речной вокзал',x+62,y+9,gold,1.5,'left',.5);
    label('Реклама парома',x+62,y+25,paper,1,'left',.5);
    label('Задача капитана',x+62,y+39,ice,1,'left',.5);
    action('port-play','К заданию',l.tall?x+10:x+w-104,l.tall?y+h-33:y+17,l.tall?w-20:94,true);
  }
  function draw(){
    const w=Math.min(368,W-14),h=Math.min(286,H-10),x=round((W-w)/2),y=round((H-h)/2),cx=W/2;
    const done=answer>=0,ok=answer===task.winner;
    rect(0,0,W,H,'#0b112ca8');cityPanel(x,y,w,h,'#f79572');
    label('РЕЧНОЙ ВОКЗАЛ',cx,y+11,gold,1.5,'center',.5);
    centerText(task.ask,cx,y+30,w-25,41,paper,1.5);
    const step=(w-23)/3;
    task.rows.forEach((r,j)=>{
      const u=x+12+(j+1)*step;
      box(u,y+76,step-4,74,3,!done?'#32446b':j===task.winner?'#245257':'#53324c');
      [r.name,r.budget+' руб.',String(r.reserved),String(r.aboard)].forEach((text,i)=>{
        label(text,u+step/2-2,y+83+i*17,i===0?gold:paper,1,'center',.5);
      });
    });
    ['Расходы','Брони','На борту'].forEach((name,i)=>label(name,x+16,y+100+i*17,ice,1,'left',.5));
    if(!done){
      const a=round((w-30)/2);
      centerText('Выбери канал для следующего рейса.',cx,y+152,w-26,h-224,ice,1);
      for(let j=0;j<2;j++)action('port-'+j,task.rows[j].name,x+11+j*(a+8),y+h-65,a,true);
      action('port-close','Карта',x+11,y+h-34,w-22);
    }else{
      task.rows.forEach((r,j)=>label(r.name+' · '+r.formula,cx,y+155+j*12,j===task.winner?mint:ice,1,'center',.5));
      centerText(task.why,cx,y+180,w-28,h-216,paper,1);
      action('port-close',ok?'Верно! В путь':'Карта',x+11,y+h-34,w-22,true);
    }
  }
  // Lighthouse, marina office and semaphore. The jetty occupies a separate lot.
  function terminal(x,y,t,active){
    const {slab,ribbon,diamond,halo,light,edge,cream}=CityPaint;
    at(x,y,()=>{
      halo(0,-21,74,active?'#ffce66':'#ff9275',active?.8:.34);
      diamond(0,0,50,active?gold:'#ff9969');
      slab(0,0,46,8,['#e6ab88','#ac595a','#6a3e58']);
      ribbon(0,-6,46,cream);
      const u=-18;
      for(let i=0;i<5;i++){
        const h=-18-i*10;
        oval(u,h,12-i,5,edge);
        rect(u-12+i,h-10,25-i*2,11,edge);
        rect(u-10+i,h-10,21-i*2,13,i%2?'#e34e40':'#ffeac2');
        rect(u+4,h-10,7-i,12,i%2?'#922e39':'#b29a9c');
      }
      oval(u,-66,14,5,edge);oval(u,-67,13,4,'#c55348');
      box(u-9,-81,19,15,2,edge);rect(u-6,-78,13,10,'#ffbe48');rect(u-4,-77,8,8,cream);
      poly(edge,u-12,-79,u,-90,u+12,-79);poly('#ff7054',u-9,-80,u,-88,u+8,-80);
      const beam=round(61*Math.cos(t/1270));
      poly('#ffed942a',u,-75,u+beam,-84,u+beam,-64,u,-71);
      light(u,-73,'#ffcf51',25);
      slab(9,-4,31,26,['#5ac4c8','#337b94','#245773']);
      for(const s of [-1,1])for(let k=0;k<4;k++){
        const a=9+s*(6+k*7),b=-14-k*3.5;
        rect(a-2,b,5,11,edge);rect(a-1,b+2,3,8,cream);
      }
      slab(9,-30,32,4,['#337c8d','#39929d','#325581']);
      ribbon(9,-33,32,'#82eee6',2);
      rect(10,-58,2,26,edge);poly('#ff805c',12,-58,30,-54,12,-49);
      box(-12,-36,43,17,3,edge);box(-11,-35,41,15,2,'#ffa26c');box(-9,-33,37,11,2,'#652f47');
      label('ПАРОМ',9,-31,cream,1,'center',.5);
      box(-2,0,19,15,2,edge);rect(1,2,13,10,cream);rect(7,2,1,10,edge);
      halo(7,7,24,'#ffc373',.46);
    });
  }
  function ship(t){
    const {edge,cream}=CityPaint;
    at(0,round(Math.sin(t/386)),()=>{
      oval(0,7,22,4,'#152747');
      rect(-11,-14,7,12,edge);rect(-10,-12,5,7,'#f25747');
      box(-15,-7,30,12,3,edge);rect(-13,-6,26,9,cream);
      rect(-16,-8,32,2,'#ff966b');
      for(let j=-11;j<=10;j+=5)rect(j,-4,3,4,'#376082');
      poly(edge,-23,1,22,1,15,10,-12,10);
      poly('#f26e48',-20,3,19,3,14,8,-11,8);
      rect(-16,3,33,1,cream);
      lightSignal();
    });
  }
  function lightSignal(){rect(8,-16,1,8,paper);poly('#ffbe55',9,-16,16,-14,9,-11);}
  function sailing(p,t){
    const u=departure<0||reduced.matches?0:Math.max(0,Math.min(1,(t-departure)/6600));
    const travel=u<.8?u*u*656:-(1-u)*(1-u)*1450;
    const dx=round(-94-travel);
    ctx.save();
    ctx.globalAlpha=1-Math.max(0,1-Math.abs(u-.8)*9);
    at(p.px+dx,p.py-130-round(dx/2),()=>{
      if(u>0&&u<1)for(let i=0;i<12;i++){
        const x=19+i*3;
        rect(x,round(8-i*1.5+Math.sin(i+t/165)*2),4,1,'#99e4ef99');
      }
      ship(t);
    });
    ctx.restore();
  }
  function lot(x,y,row,col,lamps){
    if(row!==0||![2,3,5].includes(col))return false;
    const {diamond,slab,edge,streetLamp,person}=CityPaint;
    diamond(x,y,84,'#77596d');diamond(x,y,80,'#514565');
    for(let a=-4;a<=4;a++)line(x-39+a*8,y-19-a*4,x+37+a*8,y+19-a*4,'#876373');
    for(let j=0;j<3;j++){
      const u=x-35+31*j,v=y+12-13*j;
      slab(u,v,17,12,['#c27b60','#a74e50','#713a50']);
      const c=['#f89953','#62d7c8','#fc7970'][(col+j)%3];
      for(let i=-3;i<=3;i++)rect(u+4*i-2,v-22,4,12,i%2?c:paper);
      rect(u-15,v-9,31,2,edge);
      rect(u-6,v-6,12,7,'#ffe29b');person(u+8,v+8,0,c);
    }
    for(const s of [-1,1]){
      streetLamp(x+53*s,y+3,true);lamps.push([x+53*s,y-11,'#ffc978']);
    }
    return true;
  }
  return {start,chooseItem,keypress,draw,card,contract,terminal,lot,sailing,get open(){return !!task;}};
})();
if(typeof module!=='undefined')module.exports=Harbour;
