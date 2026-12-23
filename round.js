'use strict';
const interviews=typeof module!=='undefined'?require('./content.js').legacyInterviews:legacyInterviews;
const streakStep=6;
const limit=3;
// Reading / recall time, then two letters a second and a beat between words.
function answerSeconds(question,touch=false){
  return Math.ceil(7+question.letters.length*(touch?.68:.5)+(question.words.length-1)*.5);
}
const keyboardRows=['qwertyuiop','asdfghjkl','zxcvbnm'];
function letterFor(key) {
  const letter=key.toLowerCase();
  const pos='йцукенгшщзфывапролдячсмить'.indexOf(letter);
  return pos<0?letter:keyboardRows.join('')[pos];
}

function shuffle(list,random=Math.random){
  const out=list.slice();
  for(let i=out.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1));
    [out[i],out[j]]=[out[j],out[i]];
  }
  return out;
}
function makeQuestion(code,term,kind='full',mock=false){
  const clue=kind==='calc'?term.calc.q:kind==='name'?term.name:mock?term.ask:'Как расшифровывается '+code+'?';
  const forms=kind==='calc'?[term.calc.a]:kind==='name'?[code]:[term.full,...term.alt];
  const choices=forms.flatMap(s=>/ And /i.test(s)?[s,s.replace(/ And /gi,' ')]:[s]).map(s=>{
    const words=s.toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean);
    return {letters:words.join(''),words:words.map(w=>w.length)};
  });
  return {code,kind,clue,choices,...choices[0]};
}
// Keep all valid spellings alive until the next keystroke distinguishes them.
function matchNext(state,key){
  const q=state.question,prefix=state.revealed+letterFor(key).toUpperCase();
  const choice=(q.choices||[q]).find(c=>c.letters.startsWith(prefix));
  if(!choice)return false;
  if(choice.letters!==q.letters)state.variant={...q,...choice};
  state.pos++;return true;
}
function companyInterview(company,touch=false,random=Math.random){
  const questions=shuffle(company.lessons.flat(),random).map(c=>makeQuestion(c,company.terms[c],'full',true));
  return new Interview(company.art,0,touch,{...company,questions});
}
class Interview {
  constructor(id=0,index=0,touch=false,job=interviews[id]) {
    this.id=id;
    this.job=job;
    this.index=index;
    this.pos=this.streak=this.best=this.hits=this.errors=this.mood=0;
    this.touch=touch;
    this.score=this.chain=this.bestChain=this.cleanCount=0;
    this.phase='typing';
    this.beginQuestion();
  }
  beginQuestion(){
    this.variant=null;this.pos=0;
    this.timeLeft=this.duration=answerSeconds(this.question,this.touch)*1000;
    this.overtime=false;
    this.clean=true;
    this.award=null;
  }
  get question() {return this.variant||this.job.questions[this.index];}
  get reviewLesson(){return this.job.lessons.findIndex(row=>row.includes(this.question.code));}
  get solution(){return this.job.terms[this.question.code].full;}
  // The last answer decides everything, unless more parts follow.
  get ended(){return this.index===this.job.questions.length-1;}
  get length() {return this.question.letters.length;}
  get progress() {return this.index+Number(['hired','correct'].includes(this.phase));}
  get accuracy(){return Math.round(100*this.hits/Math.max(1,this.hits+this.errors));}
  get speed(){return this.overtime?1:1+Math.ceil(this.timeLeft*10/this.duration)/10;}
  get seconds(){return Math.ceil(this.timeLeft/1000);}
  get fraction(){return this.timeLeft/(this.overtime?5000:this.duration);}
  get chainFactor(){return 1+Math.min(4,Math.max(0,this.chain-1))*.25;}
  fault(reason){
    this.errors++;this.streak=this.chain=0;this.clean=false;this.mood--;
    if(this.mood<=-limit){this.phase='fired';return 'fired';}
    return reason;
  }
  tick(ms){
    if(this.phase!=='typing'||!(ms>0))return;
    this.timeLeft-=ms;
    let event;
    while(this.timeLeft<=0){
      this.overtime=true;
      event=this.fault('timeout');
      if(event==='fired'){this.timeLeft=0;break;}
      this.timeLeft+=5000;
    }
    return event;
  }
  reward(){
    if(this.clean){this.cleanCount++;this.chain++;}
    this.bestChain=Math.max(this.bestChain,this.chain);
    const base=this.clean?150:100, speed=this.speed, factor=this.chainFactor;
    const points=Math.round(base*speed*factor);
    this.award={base,speed,factor,points};
    this.score+=points;
  }
  // The renderer, touch keyboard and accessibility layer see only the earned prefix.
  get revealed(){return this.question.letters.slice(0,this.pos);}
  advance(){
    if(this.phase!=='correct')return;
    this.phase='typing';this.index++;this.beginQuestion();
  }
  type(key){
    if(this.phase!=='typing'||key.length!==1||key===' '||key==='-'||key==='&')return;
    if(!matchNext(this,key)){
      return this.fault('miss');
    }
    this.hits++;this.best=Math.max(this.best,++this.streak);
    const bonus=this.streak%streakStep===0;
    if(bonus)this.mood=Math.min(limit,this.mood+1);
    if(this.pos===this.length){
      this.reward();
      this.phase=this.ended?'hired':'correct';
      return this.phase;
    }
    return bonus?'bonus':'hit';
  }
}
if(typeof module!=='undefined') module.exports={companyInterview,Interview,interviews,letterFor,answerSeconds,streakStep,makeQuestion,matchNext,shuffle,limit};
