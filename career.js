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
    if(DayStory.earned(save.firstDay)){
      DayComic.medal(x+88,y+107,800,.62);
    }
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
  return {image,rank,role,knowledge,card};
})();
if(typeof module!=='undefined')module.exports=Career;
