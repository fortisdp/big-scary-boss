'use strict';

// The portrait follows the highest position ever earned, including imported saves.
const Career=(()=>{
  const portraits=new Map();
  function rank(s){return Progress.ids.findLastIndex(id=>s.interviews[id].passed)+1;}
  function role(s){return companies[rank(s)-1]?.role||'Кандидат';}
  function knowledge(s){
    let learned=0,total=0;
    for(const job of companies)job.lessons.forEach((terms,i)=>{
      total+=terms.length;
      if(s.lessons[job.id][i])learned+=terms.length;
    });
    return {learned,total};
  }
  function suit(n){
    if(n<2){rumpledSuit();return;}
    const jacket=['','','#47769a','#2b7585','#355e8c','#2d6677','#32456c','#36305d'][n];
    both(()=>{
      poly(ink,-87,90,-77,51,-60,42,-27,33,0,28,0,90);
      poly(jacket,-81,90,-74,55,-57,45,-18,34,0,43,0,90);
      path(n>5?'#7d77ab':'#689dc4',3,-74,62,-69,53,-54,47,-33,42);
      poly('#131830',-32,38,-48,49,-38,54,-45,60,-7,83,0,77);
      poly(jacket,-31,41,-42,48,-33,54,-40,59,-5,83);
      line(-39,58,-11,75,'#99bbcc',2);
      poly(ink,-27,32,-8,78,0,80,0,25);
      poly('#d9e3ed',-22,35,-5,76,0,78,0,29);
    });
    poly('#d16947',-17,26,17,26,15,44,0,56,-15,44);
    if(n>2){
      const tie=n>5?'#e34353':n===5?'#5a46a0':'#277197';
      poly(ink,-12,49,12,49,6,61,10,76,-10,76,-6,61);
      poly(tie,-9,51,9,51,3,61,7,75,-7,75,-3,61);
      rect(-5,53,8,2,'#ffb684');rect(-4,61,8,2,ink);
      if(n>=6)rect(-5,70,10,3,gold);
    }
    both(()=>{
      poly(ink,-20,34,-30,40,-16,60,0,48);
      poly('#fff7d7',-19,36,-26,40,-16,56,-4,48);
    });
    if(n>=5)poly(paper,42,62,50,56,54,60,59,56,61,62);
    if(n===7){oval(-36,54,6,6,ink);oval(-36,54,4,4,gold);spark(-37,53,paper,3);}
  }
  function hair(n){
    if(n<2){bedHead();return;}
    const neat=n>=4,senior=n>=6;
    const peak=neat?-60:-65;
    poly(ink,-36,10,-46,-13,-48,-31,-42,-41,-46,-51,-33,-48,-23,peak,-4,peak-4,
      23,-55,28,-48,40,-45,47,-30,45,-7,36,9,29,-14,20,-25,3,-18,7,-27,-12,-18,-10,-24,-29,-13);
    poly('#48223a',-37,0,-43,-16,-44,-31,-37,-42,-40,-46,-32,-44,-20,peak+3,-3,peak+1,
      21,-52,26,-44,37,-42,43,-28,40,-10,36,-3,32,-16,20,-31,11,-25,15,-32,-5,-24,-2,-32,-30,-18);
    poly('#8b403a',-41,-25,-37,-37,-19,peak+6,-3,peak+4,20,-49,25,-41,12,-43,-2,-36,-27,-27);
    path('#c16741',3,-37,-34,-23,-48,-6,peak+7,12,-50);
    path('#ff9959',2,-30,-43,-20,-50,-12,-51);
    path('#6b3238',3,-33,-24,-16,-32,-4,-44);
    path('#8a423a',3,26,-39,35,-33,39,-21);
    if(!neat){
      poly(ink,-42,-18,-56,-17,-44,-26,-51,-36,-34,-27);
      poly('#873b39',-41,-22,-49,-20,-39,-28,-44,-30,-34,-30);
      poly(ink,-15,-54,-7,-74,2,-59,18,-70,13,-57);
      poly('#8b403a',-11,-54,-7,-65,0,-55,13,-63,8,-48);
      if(n===2)path(ink,3,34,-38,44,-44,54,-43);
    }
    if(senior)both(()=>path('#ba866b',2,-42,-22,-40,-14,-38,-11));
    if(n===7)path('#ffcb84',2,-18,-46,-5,-51,5,-51);
  }
  function face(n,blink=false,look=0){
    if(!n){candidateFace(0,2,1,0);bedHead();sweatDrop(46,-8,1);return;}
    const tired=n<3;
    candidateFace(0,0,0,0);
    poly('#ffc184',-30,12,30,12,27,22,12,35,5,38,-8,38,-25,26);
    both(side=>{
      poly('#ffc184',-33,-14,-7,-21,-5,-14,-4,14,-24,20,-32,12);
      if(tired)poly('#cb6b59',-29,6,-6,4,-8,14,-16,17,-24,15);
      const y=n===1?1:-2;
      if(blink)path(ink,2,-29,6,-24,8,-13,8,-8,5);
      else{
        poly(ink,-30,y+2,-25,y-2,-16,y-3,-10,y-2,-6,y+1,-8,9,-15,12,-24,11,-29,8);
        poly('#fff4d6',-28,y+3,-24,y,-15,y-1,-9,y+2,-10,8,-15,10,-24,9);
        at(-look*side,0,()=>{
          oval(-17,4,5,tired?5:7,ink);rect(-19,1,3,3,paper);rect(-18,7,4,2,'#99474a');
        });
      }
      path(ink,3,-32,-8,-26,-12,-17,-13,-9,tired?-16:-11);
      rect(-29,13,7,2,tired?'#b85f59':'#ff936b');
      if(n<3)for(const [a,b] of [[-22,26],[-17,29],[-12,33],[-7,36]])rect(a,b,2,2,'#be6253');
    });
    poly('#e47854',-2,6,0,9,0,14,4,16,-1,18,-5,16);
    rect(-3,13,4,2,'#ffe3a6');
    const smile=n>=3?5:2;
    path(ink,2,-11,24,-5,26,4,26,10,24,13,26-smile);
    if(n===5||n===7){poly(ink,-12,23,0,25,14,21,9,28,2,31,-6,29);path(paper,2,-7,25,0,26,9,24);}
    if(n>=6){
      both(()=>{
        path(ink,2,-38,-5,-31,-5,-29,10,-25,14,-12,14,-7,10,-5,-5,-33,-5);
        line(-29,-3,-23,-3,paper,2);
      });
      rect(-5,-2,11,2,ink);
    }
    hair(n);
  }
  function image(n){
    if(portraits.has(n))return portraits.get(n);
    const tile=document.createElement('canvas'),scene=ctx;
    tile.width=tile.height=144;ctx=tile.getContext('2d');
    rect(0,0,144,144,['#48517a','#405878','#326990','#377881','#338690','#317a91','#62548a','#a4505e'][n]);
    for(let i=0;i<145;i+=12)line(0,i,i,0,'#fffedd15',5);
    at(72,n<3?78:72,()=>{suit(n);face(n);});
    if(n>3)spark(23,30,'#ffef9e',n===7?5:3);
    if(n>=6)spark(128,70,paper,3);
    ctx=scene;portraits.set(n,tile);return tile;
  }
  function studyButton(x,y){
    const {learned,total}=knowledge(save),w=168,h=39,on=hover==='careerLessons';
    box(x,y,w,h,4,ink);
    box(x+1,y+1,w-2,h-3,3,on?gold:'#547595');
    box(x+2,y+2,w-4,h-5,2,on?'#31486a':'#19243f');
    at(x+8,y+9,()=>{
      poly('#1b748b',0,2,10,4,21,2,21,18,11,21,0,18);
      poly('#52c6c5',0,1,10,3,21,1,21,16,11,19,0,16);
      poly(paper,2,0,10,2,19,0,19,14,10,16,2,14);
      rect(10,2,1,14,'#d3904f');
      for(let j=0;j<3;j++)rect(4,4+j*3,4,1,'#9f6a6b');
      rect(15,0,2,6,'#ec7653');
    });
    label('Изучено терминов',x+36,y+6,ice,1,'left',.5);
    label(learned+' / '+total,x+36,y+19,mint,1.5,'left',.5);
    path(on?gold:ice,2,x+153,y+14,x+157,y+18,x+153,y+22);
    target('careerLessons','Изучено терминов '+learned+' из '+total+'. К урокам',x,y,w,h);
  }
  function card(){
    const r=rank(save),title=role(save);
    const x=round(W/2)-144,y=round(H/2)-112;
    rect(0,0,W,H,'#0b0d27bf');cityPanel(x,y,288,224,'#a1b3ce');
    soundControl(x+253,y+6,audio.muted);
    label('КАРЬЕРА',x+144,y+13,gold,2,'center',1);
    box(x+14,y+37,85,85,4,ink);ctx.imageSmoothingEnabled=false;
    ctx.drawImage(image(r),x+17,y+40,79,79);
    label(title,x+109,y+42,paper,measure(title,1.5,.5)<164?1.5:1,'left',.5);
    studyButton(x+106,y+60);
    label('Офисов пройдено  '+companies.filter(c=>save.interviews[c.id].passed).length+' / 7',x+109,y+105,paper,1,'left',.5);
    for(let j=0;j<8;j++){
      const u=x+15+j*33;
      box(u,y+131,28,28,3,j===r?gold:ink);
      ctx.drawImage(image(j),u+2,y+133,24,24);
      if(j>r)rect(u+2,y+133,24,24,'#121635ba');
    }
    label(r===7?'Все повышения получены':'Дальше · '+companies[r].role,x+144,y+168,gold,1,'center',.5);
    action('closeCareer','Карта',x+14,y+187,260,true);
  }
  return {image,rank,role,knowledge,card,suit,face};
})();
if(typeof module!=='undefined')module.exports=Career;
