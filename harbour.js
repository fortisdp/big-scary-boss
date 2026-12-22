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
    if(ok)StudyFX.earn();else audio.tone(300,200,.24,.14);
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
    const w=Math.min(352,W-14),h=Math.min(326,H-12),x=round((W-w)/2),y=round((H-h)/2),cx=W/2;
    const done=answer>=0,ok=answer===task.winner;
    const {note,frame,button,title,tick,jade,sky,coral}=Learn;
    rect(0,0,W,H,'#0b112ca8');frame(x,y,w,h,sky);
    const a=x+11,inner=w-22,big=h>=292,bh=big?32:25,foot=y+h-bh-10;
    const time=reduced.matches?0:clock;
    at(a+26,y+25,()=>ship(time));
    for(let i=0;i<3;i++)rect(a+5+i*13+round(3*Math.sin(time/710+i)),y+37,10,1,sky);
    title('Речной вокзал',a+57,y+16,w-91,paper,1.5,'left');
    title('Реклама парома',a+57,y+32,w-91,sky,1,'left');
    const top=y+45,noteH=big?54:42;
    note(a,top,inner,noteH,sky);
    centerText(task.ask,cx,top+2,inner-17,noteH-7,ink);
    const first=top+noteH+6,d=big?20:16,col=round((inner-80)/2);
    ['Расходы','Брони','На борту'].forEach((name,i)=>title(name,a+3,first+(i+1.5)*d,72,Learn.text,1,'left'));
    for(let i=1;i<4;i++)rect(a,first+i*d,inner,1,'#5a4e6a');
    task.rows.forEach((r,j)=>{
      const u=a+80+j*col,correct=j===task.winner;
      const c=done?correct?jade:coral:j?sky:gold;
      box(u+1,first,col-3,4*d,3,done&&correct?'#245257':Learn.plum);
      box(u+1,first,col-3,d,3,c);
      [r.name,r.budget+' руб.',String(r.reserved),String(r.aboard)].forEach((str,i)=>{
        title(str,u+col/2-1,first+(i+.5)*d,col-9,i===0?ink:paper,big?1.5:1);
      });
    });
    const v=first+4*d+3;
    if(!done){
      const half=round((inner-7)/2);
      centerText('Какой канал выбрать для нового рейса?',cx,v,inner,foot-bh-v-5,Learn.text,1);
      for(let j=0;j<2;j++)button('port-'+j,task.rows[j].name,a+j*(half+7),foot-bh-5,half,bh,true);
      button('port-close','Карта',a,foot,inner,bh);
    }else{
      const gap=big?14:11;
      task.rows.forEach((r,j)=>{
        const line=r.name+' · '+r.formula,cy=v+(j+.5)*gap;
        if(j===task.winner)tick(cx-measure(line,1,.5)/2-13,cy);
        title(line,cx,cy,inner-20,j===task.winner?jade:Learn.text,1);
      });
      centerText(task.why,cx,v+2*gap,inner,foot-v-2*gap-2,paper,1);
      if(ok)StudyFX.sweep(a,top,inner,noteH);
      button('port-close',ok?'Верно! В путь':'Карта',a,foot,inner,bh,true);
    }
  }
  // Lighthouse, marina office and semaphore. The jetty occupies a separate lot.
  function terminal(x,y,t,active){
    const {slab,ribbon,diamond,halo,light,edge,cream,block,face,pane,seam}=CityPaint;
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
      // The beam turns slowly and melts into the night at its far end.
      const reach=round(78*Math.cos(t/2100)),dip=-73+round(13*Math.sin(t/2100));
      if(Math.abs(reach)>9){
        const ray=ctx.createLinearGradient(u,0,u+reach,0);
        ray.addColorStop(0,'#ffeea070');ray.addColorStop(1,'#ffeea000');
        poly(ray,u,-75,u+reach,dip-11,u+reach,dip+11,u,-70);
      }
      light(u,-73,'#ffcf51',25);
      slab(9,-4,31,26,['#5ac4c8','#337b94','#245773']);
      for(const s of [-1,1])for(let k=0;k<4;k++){
        if(s<0&&(k===1||k===2))continue;
        const a=9+s*(6+k*7),b=-14-k*3.5;
        rect(a-2,b,5,11,edge);rect(a-1,b+2,3,8,cream);
      }
      slab(9,-30,32,4,['#337c8d','#39929d','#325581']);
      ribbon(9,-33,32,'#82eee6',2);
      rect(10,-58,2,26,edge);poly('#ff805c',12,-58,30,-54,12,-49);
      box(-12,-36,43,17,3,edge);box(-11,-35,41,15,2,'#ffa26c');box(-9,-33,37,11,2,'#652f47');
      CityPaint.caption('ПАРОМ',10,-31,cream);
      // The entrance opens onto the terrace, and steps lead down from there.
      face('#f6d3a4',[2,16,8],[14,16,8],[14,23,8],[2,23,8]);
      for(const [v,h] of [[23,5],[25,2]])block(2,v,0,12,2,h,['#f6d3a4','#c9787a','#6a3e58']);
      pane(3,15,8,10,13,'u',cream);seam(edge,1,[8,15,8],[8,15,20]);seam('#ffb15e',1,[3,15,18],[12,15,18]);
      face('#ffa26c',[1,15,26],[15,15,26],[15,19,23],[1,19,23]);seam(edge,1,[1,19,22],[15,19,22]);
      halo(-10,3,24,'#ffc373',.5);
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
  // The boatyard next to the ferry. One hull stands on trestles, the nets are drying.
  const yard=[0,2];
  function lot(x,y,row,col,lamps){
    if(row!==yard[0]||col!==yard[1])return false;
    const {diamond,edge,cream,streetLamp,person,tree,bush,iso,face,seam,block,pane,staged,halo}=CityPaint,r=rng(5512);
    diamond(x,y,85,'#8a7683');diamond(x,y,81,'#5a4a5c');
    at(x,y,()=>{
      for(let v=-39;v<39;v+=6)seam('#46394c',1,[-39,v],[39,v]);
      for(let k=0;k<34;k++){const [a,b]=iso(r()*76-38,r()*76-38);rect(a,b,4,1,k%2?'#6e5a69':'#493c50');}
      staged(add=>{
        for(const [u,v,s,p] of [[-37,-37,9],[37,-37,8,true],[-37,37,8,true]]){const [a,b]=iso(u,v);add(b,()=>tree(a,b,s,p));}
        // Workshop with a wide gate and a smokehouse chimney.
        add(-18,()=>{
          block(-33,-33,0,34,20,16,['#8a5a5c','#c98663','#8a5560']);
          face('#3c8089',[-35,-11,15],[3,-11,15],[3,-23,25],[-35,-23,25]);
          face('#8a5560',[1,-13,16],[1,-33,16],[1,-23,24]);seam(edge,1,[1,-13,16],[1,-23,24],[1,-33,16]);
          for(let k=3;k<38;k+=5)seam('#57a0a2',1,[-35+k,-11,15],[-35+k,-23,25]);
          seam(edge,1,[-35,-11,15],[3,-11,15],[3,-23,25],[-35,-23,25],[-35,-11,15]);
          face('#ffd38a',[-27,-13,0],[-13,-13,0],[-13,-13,11],[-27,-13,11]);seam(edge,1,[-27,-13,0],[-27,-13,11],[-13,-13,11],[-13,-13,0]);
          for(const q of [-23,-18])seam('#a4604f',1,[q,-13,0],[q,-13,11]);
          pane(-8,-13,4,5,6,'u','#ffe3a4');pane(1,-25,4,5,6,'v','#8b6a72');
        });
        // Hull on trestles: keel, planks, white wale and a small wheelhouse.
        add(14,()=>{
          face('#11193180',[-22,3],[27,3],[27,18],[-22,18]);
          for(const u of [-14,2,16]){seam(edge,3,[u,16,0],[u,11,7]);seam('#c98a62',1,[u,16,0],[u,11,7]);}
          face(edge,[-25,15,17],[12,17,17],[33,9,23],[24,10,5],[13,13,3],[-22,12,3]);
          face('#b4585a',[-24,14,11],[13,16,11],[29,9,14],[23,10,5],[13,13,4],[-21,12,4]);
          face('#e9d9cc',[-24,15,16],[12,17,16],[32,9,22],[29,9,14],[13,16,11],[-24,14,11]);
          seam('#2c898c',1,[-24,15,14],[12,17,14],[30,9,19]);
          seam(edge,1,[-25,15,17],[-22,12,4],[13,13,4],[24,10,5],[33,9,23]);
          face('#8a5a5c',[-24,15,17],[12,17,17],[32,9,23],[12,2,17],[-24,2,17]);
          face('#c98a62',[-22,13,17],[11,15,17],[28,9,21],[11,4,17],[-22,4,17]);
          for(const u of [-14,-5,4])seam('#a56b52',1,[u,13,17],[u,4,17]);
          seam(edge,1,[-24,2,17],[12,2,17],[32,9,23],[12,17,17],[-24,15,17],[-24,2,17]);
          block(-15,5,17,14,8,10,['#3c8089','#fff0d6','#d3c3cb']);
          pane(-13,13,21,4,4,'u','#a8dbe8');pane(-7,13,21,4,4,'u','#a8dbe8');pane(-1,7,21,4,4,'v','#a8dbe8');
          const [a,b]=iso(8,9,18);rect(a,b-16,1,16,edge);line(a,b-15,a+9,b-4,edge);poly('#ffbe55',a+1,b-16,a+7,b-14,a+1,b-12);
        });
        // A painter on a stool, pots of colour, nets on poles and today's catch.
        {const [a,b]=iso(4,24);add(b,()=>{for(const k of [-3,2])rect(a+k,b-4,2,5,edge);rect(a-4,b-5,9,2,'#c98a62');person(a,b-5,0,'#7fc0d8');rect(a+2,b-11,4,1,'#ffbe8a');rect(a+5,b-13,2,3,'#b4585a');});}
        {const [a,b]=iso(12,27);add(b,()=>{for(const [k,c] of [[0,'#b4585a'],[5,'#2c898c']]){rect(a+k,b-4,4,5,edge);rect(a+k+1,b-3,2,3,'#aeb6d2');rect(a+k+1,b-4,2,1,c);}});}
        add(-3,()=>{
          const [a,b]=iso(8,-30),[c,d]=iso(36,-30);
          for(let k=0;k<=28;k+=2){const p=iso(8+k,-30,16-3*Math.sin(k/28*Math.PI)),q=iso(8+k,-30,4);line(...p,...q,'#c9b48a80');}
          for(let z=6;z<15;z+=3)seam('#c9b48a80',1,[8,-30,z],[36,-30,z]);
          for(let k=3;k<28;k+=5){const [u,v]=iso(8+k,-30,13.5);oval(u,v,1,1,'#ff9b5e');}
          for(const [u,v] of [[a,b],[c,d]]){rect(u-1,v-18,3,19,edge);rect(u,v-18,1,18,'#c98a62');}
        });
        for(const [u,v,c] of [[25,-14,0],[33,-14,1],[29,-6,2]])add(iso(u+6,v+6)[1],()=>{
          block(u,v,0,7,6,4,['#3a4a6c','#c98a62','#8a5a5c']);
          for(let k=0;k<4;k++){const [a,b]=iso(u+1.5+k*1.4,v+3,4);rect(a-1,b-1+k%2,3,1,c%2?'#ffb59a':'#cfe0ee');}
        });
        for(const [u,v] of [[-34,8],[-34,15]]){const [a,b]=iso(u,v);add(b,()=>{oval(a,b,4,2,edge);rect(a-4,b-8,9,8,edge);rect(a-3,b-8,7,8,'#8a5a5c');rect(a-3,b-6,7,1,'#c98a62');rect(a-3,b-2,7,1,'#c98a62');oval(a,b-8,4,2,edge);oval(a,b-8,3,1,'#4f7f9e');});}
        for(const [u,v,warm] of [[-26,25,true],[34,12,true]]){const [a,b]=iso(u,v);add(b,()=>streetLamp(a,b,warm));lamps.push([x+a,y+b-14,cream]);}
        for(const [u,v,p] of [[36,30,false],[24,37,true],[-10,37,false]]){const [a,b]=iso(u,v);add(b,()=>bush(a,b,5,p));}
        {const [a,b]=iso(26,20);add(b,()=>{person(a,b,0,'#ffb85e');});}
      });
      halo(...iso(-20,-6),22,'#ffd38a',.45,.6);
    });
    return true;
  }
  // Gulls circle over the boatyard and glide between wingbeats.
  const wings=[[-3,-2,-1],[-1,-1,0],[1,1,0]];
  function gulls(l,t,visible){
    const {px,py}=quayLot(l,...yard);
    if(!visible(px,py-60,130))return;
    for(let k=0;k<4;k++){
      const a=t/(3800+k*350)+k*1.7,x=round(px-20+Math.cos(a)*(52+k*9)),y=round(py-58-k*8+Math.sin(a)*(15+k*2));
      const beat=Math.sin(t/2100+k*2)>.2?1:[0,1,2,1][Math.floor(t/120+k)%4],[tip,mid,root]=wings[beat],dir=Math.sin(a)<0?1:-1;
      for(const s of [-1,1]){
        rect(x+s*2-(s<0?1:0),y+root,2,1,paper);rect(x+s*4-(s<0?1:0),y+mid,2,1,'#e4e8f4');rect(x+s*6,y+tip,1,1,'#7f89b2');
      }
      rect(x-1,y,3,2,paper);rect(x+dir*2,y,1,1,'#ffb35e');
    }
  }
  return {start,chooseItem,keypress,draw,card,contract,terminal,lot,gulls,sailing,get open(){return !!task;}};
})();
if(typeof module!=='undefined')module.exports=Harbour;
