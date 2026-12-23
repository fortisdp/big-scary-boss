'use strict';

// The second and the third part of an interview. The camera steps aside from the boss and
// his papers take the free side of the screen: first the sums, then a case.
const ExamRoom=(()=>{
  let was=false,since=-Infinity,invalid=false,line='';
  const open=()=>mode==='playing'&&game.part>0&&['brief','sheet','solved'].includes(game.phase);
  const tone=()=>LiCourse.colors[game.level];
  const board=Board({id:'exam-',get sheet(){return game.sheet;},get color(){return tone();},
    get invalid(){return invalid;},get out(){return game.out;}});
  function layout(){
    const side=W>=407;
    const w=side?Math.min(405,round(W*.675)):W-14,h=side?Math.min(312,H-50):Math.min(404,Math.max(225,H-190));
    return {side,x:W-w-7,y:side?Math.max(44,round((H+34-h)/2)):H-h-7,w,h};
  }
  function reset(){was=false;since=-Infinity;invalid=false;line='';}
  // How far the camera has gone from the face of the boss to the papers.
  function blend(){
    if(open()!==was){was=!was;since=clock;}
    const t=reduced.matches?1:between(clock-since,0,430);
    return was?t:1-t;
  }
  const moving=()=>open()!==was||!reduced.matches&&clock-since<470;
  // Where the corner of the office stands on the screen.
  function view(){
    const k=blend(),{side,x}=layout(),left=round(W/2)-240;
    return {x:left+round(k*(side?x/2-243-left:0)),y:topY+round(k*(side?0:Math.min(0,66-topY)))};
  }
  // A sum from an earlier company or a tool: that boss has not seen the skill at work.
  const past=()=>game.part===1&&(!!Skills.all[game.skill].tool||Skills.list[game.skill].level<game.level);
  const old=()=>Skills.all[game.skill].tool?'А теперь за компьютер. Проверим, чему научила прошлая работа.':
    'Это из темы «'+companies[Skills.list[game.skill].level].topic+'». Тут ты ещё ничего не доказал.';
  // His words before a part, over an old skill, after a slip and after a right answer.
  const speech=()=>game.phase==='solved'?reply:game.phase==='brief'?game.part===2?game.study.brief:line:game.reply||(past()?old():'');
  function bubble(){
    const text=speech();
    if(!text)return;
    const {side,x:edge}=layout(),w=side?edge-9:Math.min(W-16,330),most=side?Math.min(92,H-topY-190):58;
    let size=1.5,rows;
    for(;;size-=.25){
      rows=balanced(text,w-20,size,.5);
      if(size===1||rows.length*(size*8+2)<=most-16&&rows.every(row=>measure(row,size,.5)<=w-20))break;
    }
    const dy=size*8+2,h=Math.max(34,round(rows.length*dy)+17),x=side?5:round((W-w)/2),y=side?H-h-6:52;
    const color=game.phase==='solved'?'#127154':game.phase==='sheet'&&game.reply?'#a3303c':ink;
    at(x,y,()=>{
      if(!side)bubbleFrame(0,0,w,h,true);
      else for(let i=0;i<3;i++){
        const c=[ink,'#f1be87','#fffae1'][i],d=i?3:0;
        box(d,d,w-2*d,h-2*d-(i===2?3:0),9-d,c);
        poly(c,w*.46+d,7,w*.64-d,7,w*.57,-11+d*2);
      }
      rows.forEach((row,i)=>richLabel(row,round(w/2),round((h-rows.length*dy)/2)+1+i*dy,color,size,'center',.5));
    });
  }
  function header(x,y,w){
    const {title}=Learn,{part,step,total,phase}=game,study=part===2,start=x+w-61-11*total;
    title(study?game.study.title:game.phase==='brief'?'Расчёт':Skills.all[game.skill].title,x+11,y+12,start-x-23,tone(),1.5,'left');
    for(let i=0;i<total;i++){
      const a=start+i*11,done=i<step||i===step&&phase==='solved';
      if(done)Learn.tick(a,y+12,Learn.jade);
      else box(a-3,y+9,7,7,2,i===step&&phase!=='brief'?tone():'#554c71');
    }
    coin(x+w-51,y+12);title(String(game.score),x+w-11,y+12,34,gold,1,'right');
  }
  // What the part is about, before its first question.
  function preface(x,y,w,h){
    const {note,title,button,text}=Learn,big=h>=280,bh=big?34:28,foot=y+h-bh-9,a=x+11,u=w-22,cx=x+w/2,top=y+26;
    const study=game.part===2,rules=big?62:40,room=foot-top-rules-4;
    if(study){
      const {table}=game.study,rows=table.rows.length,dy=Math.min(big?36:26,Math.floor((room-28)/rows)),used=17+dy*rows;
      note(a,top,u,room,tone(),false);
      Learn.sheet(table,a+13,a+u-13,top+round((room-used)/2),dy);
    }else{
      const list=game.sums.map(n=>Skills.all[n]),dy=Math.min(44,Math.floor((room-10)/list.length));
      note(a,top,u,room,tone());
      list.forEach(({title:name,level},i)=>{
        const v=top+round((room-dy*list.length)/2)-2+i*dy,r=Math.min(big?11:9,round(dy/2)-1);
        box(a+12,v+round(dy/2)-r,2*r,2*r,4,LiCourse.colors[level]);label(String(i+1),a+12+r,v+round(dy/2)-5,ink,1.5,'center',.5);
        title(name,a+21+2*r,v+round(dy/2),u-34-2*r,ink,2,'left');
      });
    }
    centerText(study?'Три решения подряд. Цифры останутся перед глазами.':'Таймера нет. Ошибка злит босса сильнее, чем опечатка.',
      cx,foot-rules-2,u-8,rules-2,text,1.5);
    button('exam-next',game.part===2?'К вопросам':'Считать',a,foot,u,bh,true,undefined,1);
  }
  function draw(){
    bubble();
    const {x,y,w,h,side}=layout(),slide=1-blend();
    at(side?round(slide*(W-x+8)):0,side?0:round(slide*(H-y+8)),()=>{
      Learn.frame(x,y,w,h,tone());header(x,y,w);
      const top=y+24,bottom=y+h-10,left=x+11,u=w-22;
      if(game.phase==='brief')preface(x,y,w,h);
      else if(game.phase==='sheet')board.draw(left,top,u,bottom);
      else board.outcome(left,top-1,u,bottom,{heading:'Верно! +'+game.award.points,text:game.sheet.task.why,bright:false,button:['exam-next','Дальше']});
    });
  }
  function submit(answer){
    const result=game.submit(answer);
    invalid=result===undefined;
    if(invalid)audio.tone(200,150,.12,.07);
    else react(result);
    dirty=true;announce();
  }
  function advance(){
    const part=game.part,result=game.advance();
    invalid=false;reply='';
    if(game.part!==part||game.phase==='brief')welcome();
    if(result==='hired')react('hired');
    else audio.play('next',game.id);
    hover='';dirty=true;announce();
  }
  // The boss picks his words once, when the part begins.
  function welcome(){line=dialogue[game.id].next('sums');}
  function chooseItem(id){
    const own=id.slice(5);
    if(own==='next')advance();
    else if(game.phase!=='sheet')return;
    else if(board.press(own))invalid=false;
    else if(own==='check')submit();
    else submit(board.picked(own));
  }
  function keypress(key){
    let id;
    if(game.phase==='sheet')id=board.keyboard(key);
    else if(['Enter',' ','ArrowRight'].includes(key))id='next';
    if(!id)return false;
    choose('exam-'+id);return true;
  }
  function description(){
    const q=game.sheet?.task,part=Exam.parts[game.part];
    if(game.phase==='brief')return part+'. '+speech()+' '+(game.part===2?board.facts({table:game.study.table}):game.sums.map(n=>Skills.all[n].title).join(', '));
    if(game.phase==='solved')return 'Верно. Плюс '+game.award.points+' очков. '+q.why;
    return [speech(),part+' '+(game.step+1)+' из '+game.total,q.text,board.facts(q),board.entry()].filter(Boolean).join('. ');
  }
  return {open,view,moving,reset,welcome,draw,chooseItem,keypress,description,layout};
})();
