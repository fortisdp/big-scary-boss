'use strict';

const panelBlue='#20243c', mint='#7af2a4', red='#ff634f';
function panel(x,y,w,h,loud=false) {
  box(x+1,y+3,w,h,5,'#31172b99');
  box(x,y,w,h,4,'#16172d');
  box(x+2,y+2,w-4,h-4,3,loud?paper:'#687095');
  box(x+3,y+3,w-6,h-6,2,panelBlue);
  rect(x+5,y+3,w-10,1,'#343b58');
  rect(x+5,y+h-4,w-10,1,'#171830');
}
function caseIcon(x,y) {
  sprite(x,y,[
    '.....gggggg.....','....g......g....','....g......g....',
    '.gggggggggggggg.','ghhhhhhhhhhhhhhg','gyyyyyyyyyyyyyyg',
    'gyyyyyyyyyyyyyyg','gogggg....ggggog','o.....gwwg.....o',
    'gyyyyygwwgyyyyyg','gyyyyyooooyyyyyg','gyyyyyyyyyyyyyyg',
    'goooooooooooooog','.oooooooooooooo.'
  ],{g:gold,h:'#ffeda2',y:'#ee9830',o:'#c65c29',w:paper});
}
function flame(x,y,hot) {
  sprite(x,y,[
    '......r.....','.....rrr....','.....ror....','..r..roor...',
    '..rrrooorr..','..roooooor.r','.rooyyoorr.r','.rooyoyyoorr',
    'rooyyyyyyorr','royyywyyyorr','royywwwyyyo.','.oywwwwyyo..',
    '..oywwwyo...','...oyyyo....'
  ],{r:hot?'#ff4654':'#e25539',o:'#ff882f',y:gold,w:'#fff4b4'});
}
// Twelve lamps per side. Four light up for each mood point.
function meter(cx,w,mood,flash,stacked){
  const half=Math.floor(w/2);
  const anger=['#ff9a40','#ff613e','#ff3859'];
  const joy=['#a6e961','#55ec95','#24eacc'];
  const n=4*limit, span=half-32;
  const y=stacked?36:27;
  const top=stacked?2:3;
  at(cx,0,()=>{
    box(-60,top,120,y-top,5,ink);
    box(-58,top+2,116,y-top,4,'#494770');
    box(-57,top+3,114,y-top,3,panelBlue);
    label(bossName,0,top+6,flash?mint:paper,1,'center',.5);
    both(side=>{
      for(let i=0;i<3;i++)rect(-54+3*i,top+7,1,4,'#7c85ac');
    });
    at(0,y,()=>{
      box(-half+6,-10,w-12,21,4,ink);
      box(-half+7,-8,w-14,17,3,'#6f7399');
      box(-half+8,-7,w-16,15,2,'#161629');
      both(side=>{
        const positive=side>0, colors=positive?joy:anger;
        const level=mood*side*4;
        for(let i=0;i<n;i++){
          const left=-8-round((i+1)*span/n);
          const right=-8-round(i*span/n);
          const width=right-left-(i%4===3?2:1);
          const progress=Math.max(0,Math.min(1,level-i));
          const light=colors[Math.floor(i/4)];
          const strip=(x,width,col)=>{
            poly(col,x-1,-5,x+width-1,-5,x+width+1,6,x+1,6);
          };
          strip(left,width,positive?'#234951':'#53283e');
          rect(left-1,-5,width,2,positive?'#387076':'#844060');
          if(progress>0){
            const filled=round(width*progress);
            strip(left+width-filled,filled,light);
            rect(left+width-filled-1,-5,filled,2,'#fff8ceaa');
            rect(left+width-filled+1,4,filled,2,'#10133242');
          }
          if(i%4===3)rect(left,-9,2,2,'#e5e4ed');
        }
        // End caps with a pixel heart and a flame.
        const lit=level>=n-.1;
        box(-half,-12,23,25,5,ink);
        box(-half+2,-10,19,21,4,lit?colors[2]:positive?'#285a5f':'#793244');
        box(-half+3,-9,17,18,3,positive?'#15343d':'#421f34');
        if(positive){
          sprite(-half+5,-5,[
            '..ggg...ggg..','.gwggg.ggggg.','gwwgggggggggg','gwggggggggggg',
            'ggggggggggggg','.ggggggggggg.','..ggggggggg..','...ggggggg...',
            '....ggggg....','.....ggg.....','......g......'
          ],{g:lit?paper:mint,w:'#fffcec'});
        }else flame(-half+5,-7,lit);
      });
      poly(ink,0,-12,10,0,0,12,-10,0);
      poly('#f7e2a9',0,-9,7,0,0,9,-7,0);
      poly(mood<-.01?red:mood>.01?mint:gold,0,-6,5,0,0,6,-5,0);
      rect(-2,-2,2,2,paper);
    });
  });
}
function soundControl(x,y,muted){
  muted=muted||(!audio.effectVolume&&(!audio.musicVolume||!audio.music));
  panel(x,y,26,25);
  at(x+13,y+12,()=>{
    poly(paper,-7,-3,-4,-3,1,-7,1,7,-4,3,-7,3);
    if(!muted) {
      path(paper,1,3,-3,4,-2,4,2,3,3);
      path(paper,1,5,-5,7,-3,7,3,5,5);
    }else{line(3,-3,7,2,red,2);line(7,-3,3,2,red,2);}
    if(hover==='sound')rect(-9,-9,18,18,'#ffffff29');
  });
  target('sound','Громкость',x,y,26,25);
}
// The three parts of an interview: done, going on, ahead.
function partMarks(x,y,part){
  for(let i=0;i<3;i++)box(x+i*7,y,5,5,1,i<part?mint:i===part?gold:'#4b5678');
}
function toolbar(W,game,muted,paused,pointer,flash,age){
  const stacked=W<407;
  const x=stacked?5:9,y=stacked?1:8;
  const width=stacked?66:72;
  panel(x,y,width,25);
  caseIcon(x+5,y+5);
  label(Exam.parts[game.part].toUpperCase(),x+24,y+4,gold,1,'left',.5);
  label((game.place+1)+'/'+game.total,x+24,y+14,paper,1,'left',.5);
  partMarks(x+width-23,y+15,game.phase==='hired'?3:game.part);
  const pauseX=W-x-26;
  soundControl(pauseX-30,y,muted);
  panel(pauseX,y,26,25);
  at(pauseX+13,y+12,()=>{
    if(paused)poly(paper,-4,-6,6,0,-4,6);
    else {rect(-5,-5,4,11,paper);rect(2,-5,4,11,paper);}
    if(hover==='pause')rect(-9,-9,18,18,'#ffffff29');
  });
  const trackWidth=2*Math.floor(Math.min(452,W-(stacked?10:161))/2);
  const lift=game.phase==='fired'?between(age,160,340):0;
  if(lift<1)at(0,-56*lift,()=>meter(round(W/2),trackWidth,pointer,flash,stacked));
  target('pause',paused?'Вернуться в игру':'Пауза и карта',pauseX,y,26,25);
}
function bubbleFrame(x,y,w,h,down) {
  at(x,y,()=>{
    for(let i=0;i<3;i++){
      const col=[ink,'#f1be87','#fffae1'][i];
      const d=i?3:0;
      box(d,d,w-d*2,h-d*2-(i===2?3:0),9-d,col);
      if(down) poly(col,w*.61+d,h-6,w*.78-d,h-6,w*.64+d,h+12-d*2);
      else poly(col,w-7,h-26+d,w+18-d*2,h-8-d,w-7,h-10-d);
    }
    rect(7,h-6,w-14,1,'#ffdda2');
  });
}
// Thousands, dashes and one-letter words stay with their neighbours.
function glue(text){
  return text.replace(/(\d) (?=\d{3}(?!\d))/g,'$1\u00a0').replace(/ (?=[—%₽$€/=])/g,'\u00a0').replace(/(\d) (?=(?:млн|млрд|тыс)(?![а-я]))/g,'$1\u00a0')
    .replace(/(^|[ \u00a0])([а-яА-Я]) /g,'$1$2\u00a0');
}
function wrap(text,width,size,weight=.5){
  if(text.includes('\n'))return text.split('\n').flatMap(s=>wrap(s,width,size,weight));
  const lines=[''];
  text=glue(text);
  for(const word of text.split(' ')){
    const last=lines.at(-1);
    if(last&&measure(last+' '+word,size,weight)>width)lines.push(word);
    else lines[lines.length-1]=(last?last+' ':'')+word;
  }
  return lines;
}
// The same number of lines at the narrowest width, so no word is left alone.
function balanced(text,width,size,weight=.5){
  if(text.includes('\n'))return text.split('\n').flatMap(s=>balanced(s,width,size,weight));
  let rows=wrap(text,width,size,weight);
  if(rows.length<2)return rows;
  for(let w=width-6;w>width*.55;w-=6){
    const next=wrap(text,w,size,weight);
    if(next.length>rows.length||next.some(row=>measure(row,size,weight)>w))break;
    rows=next;
  }
  return rows;
}
function speech(W,top,game,miss,age,tall,reply) {
  const small=W<407;
  const fail=game.phase==='fired',delight=game.phase==='correct'||game.phase==='hired';
  const w=small?(fail?Math.min(210,W-151):Math.min(W-20,267)):Math.min(149,round(W/2)-86);
  const h=small?(fail?52:tall?70:54):delight?54:91;
  const x=small?round((W-w)/2):round(W/2)-w-77;
  const baseline=tall?Math.max(51,round(top*.78)-19):small?top-20:top+(delight?42:52);
  const y=fail&&small?baseline-43*between(age,135,330):baseline;
  const bounce=(game.phase==='fired'&&age<1050||miss)?round(Math.sin(age*.08)*2):0;
  at(x+bounce,y,()=>{
    bubbleFrame(0,0,w,h,small);
    const mid=round(w/2);
    if(game.phase==='typing'){
      const code=game.question.code;
      const smallTitle=small&&!tall;
      label(code,mid,small?7:10,miss?'#b3243c':'#cd402f',smallTitle?2:3,'center',1);
      const available=w-14;
      let size=1.5,lines=wrap(game.question.clue,available,size);
      while(size>1&&(lines.length>(small?2:size>1.25?3:4)||lines.some(s=>measure(s,size,.5)>available))){size-=.25;lines=wrap(game.question.clue,available,size);}
      lines=balanced(game.question.clue,available,size);
      const lineH=size*7+(lines.length===4?2:3);
      const cy=smallTitle?35:small?46:60;
      const start=round(cy-(lines.length*lineH)/2);
      lines.forEach((row,i)=>richLabel(row,mid,start+i*lineH,ink,size,'center',.5));
    }else if(game.phase==='correct'){
      const maxHeight=h-14;
      for(const size of [2,1.5,1]){
        const rows=wrap(reply,w-17,size);
        const lineHeight=size*7+4;
        if(rows.length*lineHeight>maxHeight||rows.some(row=>measure(row,size,.5)>w-17))continue;
        const start=round((h-rows.length*lineHeight)/2);
        rows.forEach((row,i)=>label(row,mid,start+i*lineHeight,'#127154',size,'center',.5));
        break;
      }
    }else{
      const fired=game.phase==='fired';
      label(fired?'УБИРАЙСЯ':'ВЫ',mid,round(h/2)-19,fired?'#d83832':ink,2,'center',1);
      label(fired?'ОТСЮДА!':'ПРИНЯТЫ!',mid,round(h/2)+2,fired?ink:'#127154',2,'center',1);
    }
  });
}

function coin(x,y){
  oval(x,y,6,6,'#a95137');oval(x,y-1,6,6,gold);oval(x,y-1,4,4,'#ed8a30');
  rect(x-1,y-4,2,7,'#ffed93');rect(x-4,y-5,3,1,paper);rect(x-5,y-4,1,2,paper);
}
function watch(x,y,tone,fraction){
  rect(x-2,y-9,5,2,tone);rect(x-1,y-7,2,2,tone);
  oval(x,y,6,6,tone);oval(x,y,4,4,panelBlue);
  const a=(1-fraction)*Math.PI*2;
  line(x,y,x+3*Math.sin(a),y-3*Math.cos(a),tone);
  rect(x-1,y-1,2,2,paper);
}
function mult(n){return '×'+n.toFixed(2).replace(/0$/,'');}

function typingPanel(W,y,game,miss,bonus,age,aside,kind) {
  const w=Math.min(395,W-18),mid=round(w/2);
  const done=!!game.award;
  const fraction=game.fraction,urgent=game.seconds<=4;
  const timeColor=urgent?red:game.seconds<8?gold:'#59e3e2';
  const scoreColor=done&&game.clean?mint:gold;
  at((W-w)/2+(miss?Math.sin(age*.09)*2:0),y,()=>{
    Learn.frame(0,0,w,70,done?mint:gold);
    if(miss||done){
      const color=miss?red:scoreColor;
      rect(8,2,w-16,2,color);rect(8,66,w-16,2,color);
      rect(2,8,2,54,color);rect(w-4,8,2,54,color);
    }
    coin(17,14);
    label(String(game.score).padStart(5,'0'),28,8,gold,1.5,'left',.5);
    const chain='СЕРИЯ '+game.chain;
    const shift=w<325?-7:0;
    const pos=mid+shift-measure(chain,1,.5)/2+7;
    flame(pos-17,6-(bonus?1:0),game.chain>0);
    label(chain,pos,10,game.chain>0?mint:ice,1,'left',.5);
    if(!done){
      const speed=mult(game.speed);
      const right=w-13;
      const seconds=game.seconds+'с';
      const tx=right-measure(speed,1,.5)-9;
      label(speed,right,10,game.overtime?ice:timeColor,1,'right',.5);
      label(seconds,tx,8,urgent?red:paper,1.5,'right',.5);
      watch(tx-measure(seconds,1.5,.5)-10,14,timeColor,fraction);
      rect(12,23,w-24,3,'#42496b');
      const remain=round((w-24)*fraction);
      rect(12,23,remain,3,timeColor);rect(12,23,remain,1,'#fffce471');
      if(remain>0)rect(11+remain,22,2,5,paper);
    }else{
      label('+'+game.award.points,w-14,8,scoreColor,1.5,'right',.5);
      rect(12,23,w-24,2,scoreColor);
    }
    slots(game,mid,40,w-24,miss);
    if(done){
      const {base,speed,factor}=game.award;
      label(game.clean?'БЕЗ ОШИБОК!':'ВЕРНО!',13,55,scoreColor,1,'left',.5);
      label(base+' '+mult(speed)+' ЗА ВРЕМЯ'+(factor>1?' '+mult(factor)+' ЗА СЕРИЮ':''),w-13,55,paper,1,'right',.5);
    }else{
      const caption=aside||'РАСШИФРУЙ · EN';
      label(caption,13,55,aside?(kind==='bonus'?mint:'#ff9983'):ice,1,'left',.5);
      label(game.pos+' / '+game.length,w-13,55,bonus?mint:ice,1,'right',.5);
    }
  });
}
function keypad(W,H,answerY,game,pressed,miss) {
  const rows=game.question.kind==='calc'?['12345','67890']:
    game.question.kind==='name'||game.question.choices?.some(c=>/\d/.test(c.letters))?['1234567890',...keyboardRows]:keyboardRows;
  const step=Math.floor((W-10)/rows[0].length);
  const dy=Math.min(42,Math.floor((H-answerY-75)/rows.length));
  const y=round((answerY+72+H-rows.length*dy)/2);
  box(3,y-3,W-6,dy*rows.length+6,6,Learn.base);
  rows.forEach((row,j)=>{
    const dx=step;
    const x=round((W-dx*row.length)/2);
    for(let i=0;i<row.length;i++){
      const ch=row[i],caption=ch.toUpperCase();
      const down=pressed===ch;
      Learn.keyCap('key-'+ch,caption,x+dx*i+1,y+dy*j,dx-2,dy-2,down,miss);
    }
  });
}

function action(id,caption,x,y,w,primary=false,accessible=caption,h=25,max=1.5) {
  const on=hover===id, fill=primary?(on?'#ffe991':gold):(on?'#495482':'#333b60');
  box(x,y+2,w,h-1,3,'#101329');
  box(x,y,w,h-1,3,primary?'#c36b2b':'#596994');
  box(x+1,y+1,w-2,h-5,2,fill);
  rect(x+4,y+1,w-8,1,primary?'#fff2ab':'#7382ae');
  const s=[1.5,1.25].find(n=>n<=max&&measure(caption,n,.5)<w-10)||1;
  label(caption,x+w/2,y+round((h-25)/2)+(s<1.5?s===1?8:7:6),primary?ink:paper,s,'center',.5);
  target(id,accessible,x,y,w,h);
}
function pauseCard(W,H,game) {
  const w=Math.min(W-20,320),x=round((W-w)/2),y=round((H-209)/2)+12;
  const mid=round(W/2);
  rect(0,0,W,H,'#100e24ab');panel(x,y,w,209,true);
  label('ПАУЗА',mid,y+12,paper,2,'center',1);
  label(game.job.company,mid,y+33,gold,1.5,'center',.5);
  const rules=[['Слова на время. Расчёт и кейс без таймера.',paper],['Быстрые ответы и серии дают больше очков.',paper],
    ['Ошибка в расчёте злит сильнее опечатки.','#ff9982'],['Верно с первого раза, и босс добреет.',mint]];
  const size=rules.every(([s])=>measure(s,1.25,.5)<=w-24)?1.25:1;
  rules.forEach(([s,c],i)=>label(s,mid,y+53+i*14,c,size,'center',.5));
  action('resume','Продолжить',x+14,y+113,w-28,true);
  const half=round((w-37)/2);
  action('retry','С начала',x+14,y+143,half);
  action('menu','Карта',x+23+half,y+143,half);
  action('music','Настроить звук',x+14,y+173,w-28);
}
function resultCard(W,y,game) {
  const w=Math.min(W-18,404),x=round((W-w)/2),mid=round(W/2);
  const hired=game.phase==='hired';
  Learn.frame(x,y,w,76,hired?mint:Learn.coral);
  if(hired){
    const {score,accuracy,right,early,job:{questions}}=game,sums=early?1:3;
    label(score+' очков · '+accuracy+'% точно',mid,y+5,mint,1.5,'center',.5);
    Learn.title('Слова '+right[0]+'/'+questions.length+' · Расчёт '+right[1]+'/'+sums+' · Кейс '+right[2]+'/3',mid,y+24,w-14,paper,1);
    Learn.title(game.promoted?'Повышение · '+Career.role(save):'Рекорд '+bestScores[game.id],mid,y+36,w-14,game.promoted?gold:ice,1);
    Learn.button('menu',game.promoted?'Дальше':'На карту',mid-80,y+43,160,25,true);
  }else{
    const {part,skill,score}=game;
    label((part?Exam.parts[part]:game.question.code)+' · '+score+' очков',mid,y+6,gold,1,'center',.5);
    centerText(part?'Умение «'+Skills.list[skill].title+'» стоит подтянуть':game.solution,mid,y+15,w-25,26);
    const third=Math.floor((w-26)/3);
    Learn.button('menu','Карта',x+8,y+43,third-7);
    Learn.button('review','К наставнику',x+third+5,y+43,third+10,25,true);
    Learn.button('again','Ещё раз',x+third*2+19,y+43,third-2);
  }
}
