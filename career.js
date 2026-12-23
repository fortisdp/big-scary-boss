'use strict';

// The portrait follows the highest position ever earned, including imported saves.
const Career=(()=>{
  const portraits=new Map();
  function rank(s){return Progress.ids.findLastIndex(id=>s.interviews[id].passed)+1;}
  function role(s){return companies[rank(s)-1]?.role||'Кандидат';}
  function knowledge(s){
    let learned=0,total=0;
    companies.forEach((job,level)=>job.lessons.forEach((terms,i)=>{
      total+=terms.length;
      if(s.skills[3*level+i].words)learned+=terms.length;
    }));
    return {learned,total};
  }
  function image(n){
    if(portraits.has(n))return portraits.get(n);
    const tile=document.createElement('canvas'),scene=ctx;
    tile.width=tile.height=144;ctx=tile.getContext('2d');
    rect(0,0,144,144,['#48517a','#405878','#326990','#377881','#338690','#317a91','#62548a','#a4505e'][n]);
    for(let i=0;i<145;i+=12)line(0,i,i,0,'#fffedd15',5);
    at(72,n<3?79:72,()=>Applicant.portrait(n));
    if(n>3)spark(23,30,'#ffef9e',n===7?5:3);
    if(n>=6)spark(128,70,paper,3);
    ctx=scene;portraits.set(n,tile);return tile;
  }
  function card(){
    const r=rank(save),title=role(save);
    const x=round(W/2)-144,y=round(H/2)-112;
    rect(0,0,W,H,'#0b0d27bf');cityPanel(x,y,288,224,'#a1b3ce');
    soundControl(x+253,y+6,audio.muted);
    label('КАРЬЕРА',x+144,y+13,gold,2,'center',1);
    box(x+14,y+37,85,85,4,ink);ctx.imageSmoothingEnabled=false;
    ctx.drawImage(image(r),x+17,y+40,79,79);
    if(DayStory.earned(save.firstDay)){
      DayComic.medal(x+88,y+107,800,.62);
    }
    label(title,x+109,y+42,paper,measure(title,1.5,.5)<164?1.5:1,'left',.5);
    const {learned,total}=knowledge(save),ready=Skills.ready(save);
    [['Терминов изучено',learned+' / '+total],['Умений доказано',Skills.count(save,3)+' / '+Skills.all.length]].forEach(([name,value],i)=>{
      label(name,x+109,y+58+i*12,ice,1,'left',.5);label(value,x+273,y+58+i*12,mint,1,'right',.5);
    });
    label('Игра пройдена',x+109,y+82,ice,1,'left',.5);label(ready+'%',x+273,y+82,gold,1,'right',.5);
    Learn.bar(x+109,y+92,164,ready,100,gold,5);
    action('skillMap','Навыки',x+106,y+101,82,true,'Карта навыков');
    action('resume','Резюме',x+192,y+101,82);
    for(let j=0;j<8;j++){
      const u=x+15+j*33;
      box(u,y+131,28,28,3,j===r?gold:ink);
      ctx.drawImage(image(j),u+2,y+133,24,24);
      if(j>r)rect(u+2,y+133,24,24,'#121635ba');
    }
    label(r===7?'Все повышения получены':'Дальше · '+companies[r].role,x+144,y+168,gold,1,'center',.5);
    // A file with the progress: a browser can clear its own storage.
    if(save.playtest)action('closeCareer','Карта',x+14,y+187,260,true);
    else{
      action('keepFile',Keep.note?'Сохранено':'В файл',x+14,y+187,86,false,Keep.note||'Сохранить прогресс в файл');
      action('closeCareer','Карта',x+105,y+187,169,true);
    }
  }
  return {image,rank,role,knowledge,card};
})();
if(typeof module!=='undefined')module.exports=Career;
