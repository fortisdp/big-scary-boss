'use strict';

// A whole interview: the words against the clock, then three sums and a case with three
// decisions, both without a timer. The patience of the boss is one for all parts.
const Exam=(()=>{
  const node=typeof module!=='undefined';
  const rules=node?require('./round.js'):{Interview,makeQuestion,shuffle,limit};
  const Paper=node?require('./sheet.js'):Sheet,sums=node?require('./exam-tasks.js'):ExamTasks,studies=node?require('./exam-cases.js'):ExamCases;
  const kit=node?require('./tools.js'):Tools,lessons=21;
  const parts=['Слова','Расчёт','Кейс'];
  // A slip costs more than a letter, and a first right answer gives some patience back.
  const slip=2,points=[300,150];
  return class Exam extends rules.Interview{
    // 'seen' holds the marks of the cases met before, 'past' the skills and tools no boss has
    // seen yet, 'early' is the invitation of the first day, when only one lesson has been learned.
    constructor(staff,level,{touch=false,random=Math.random,early=false,seen=[],past=[]}={}){
      const company=staff[level],{shuffle,makeQuestion}=rules;
      const codes=early?company.lessons[0]:company.lessons.flatMap(row=>shuffle(row,random).slice(0,2));
      const terms={...company.terms};
      const words=shuffle(codes,random);
      if(level){
        // One word from an earlier company, never the first question.
        const past=staff[Math.floor(random()*level)],old=shuffle(past.lessons.flat().filter(code=>!terms[code]),random)[0];
        terms[old]=past.terms[old];words.splice(1+Math.floor(random()*words.length),0,old);
      }
      super(company.art,0,touch,{...company,terms,questions:words.map(code=>makeQuestion(code,terms[code],'full',true))});
      this.sums=[...(early?[0]:[0,1,2]).map(i=>3*level+i),...past];
      Object.assign(this,{level,early,random,part:0,step:0,tries:0,shift:random()<.5?0:1,reply:'',sheet:null,right:[0,0,0],proof:[],clear:[]});
      // The cases nobody has solved yet come first.
      const mark=n=>seen[3*level+n]||0;
      this.line=early?[0]:[0,1,2].sort((a,b)=>mark(a)-mark(b)||a-b);
    }
    static get parts(){return parts;}
    get ended(){return false;}
    get total(){return [this.job.questions,this.sums,this.study.asks][this.part].length;}
    get place(){return this.part?this.step:this.index;}
    get study(){return studies[this.level][this.line[0]];}
    get studyNumber(){return 3*this.level+this.line[0];}
    // The lesson that would have helped with the question on the desk.
    get skill(){
      if(this.part===1)return this.sums[this.step];
      if(this.part===2)return this.studyNumber;
      return -1;
    }
    get solution(){return this.part?'':super.solution;}
    get letters(){return super.accuracy;}
    // The three parts weigh the same in the result.
    get accuracy(){
      const {right,sums,study}=this;
      return this.part<2?this.letters:Math.round((this.letters+100*right[1]/sums.length+100*right[2]/study.asks.length)/3);
    }
    enter(part){
      this.part=part;this.step=0;this.right[part]=0;this.phase='brief';this.reply='';this.award=null;this.sheet=null;
      if(part===1)this.proof=[];
    }
    // A fresh sheet for the next sum or the next question of the case.
    deal(){
      const {random}=this;
      let task;
      if(this.part===1){
        const {skill}=this,k=(this.shift+this.step)%2;
        task=skill<lessons?sums.build(skill,k,random):kit.drill(skill-lessons,k,random);
      }
      else{
        const {text,items,why,replies}=this.study.asks[this.step];
        task={text,why,items:rules.shuffle(items,random),answer:items[0],replies:{[items[1]]:replies[0],[items[2]]:replies[1]},table:this.study.table};
      }
      this.sheet=new Paper(task);this.tries=0;this.out=[];this.reply='';this.award=null;this.phase='sheet';
    }
    advance(){
      if(this.phase==='correct'){
        if(this.index<this.job.questions.length-1){super.advance();return;}
        this.right[0]=this.cleanCount;this.enter(1);
      }else if(this.phase==='brief')this.deal();
      else if(this.phase==='solved'){
        if(++this.step<this.total)this.deal();
        else if(this.part===1)this.enter(2);
        else{this.step--;this.phase='hired';return 'hired';}
      }
    }
    submit(choice){
      if(this.phase!=='sheet')return;
      const {sheet}=this,good=sheet.submit(choice);
      if(good===undefined)return;
      if(good){
        const first=!this.tries,score=points[first?0:1];
        if(first){
          this.right[this.part]++;this.mood=Math.min(rules.limit,this.mood+1);this.chain++;
          if(this.part===1)this.proof.push(this.skill);
        }
        this.bestChain=Math.max(this.bestChain,this.chain);
        this.clean=first;this.award={points:score};this.score+=score;this.phase='solved';
        return 'solved';
      }
      this.tries++;this.chain=0;this.clean=false;this.mood=Math.max(-rules.limit,this.mood-slip);
      this.reply=sheet.trap||sheet.task.hint||'';
      if(sheet.task.items)this.out.push(sheet.picked);
      if(this.mood<=-rules.limit){this.phase='fired';return 'fired';}
      sheet.again();
      return 'miss';
    }
    // Only the failed part starts anew: other numbers, another case, the same word.
    retry(){
      if(this.phase!=='fired')return;
      this.mood=this.streak=this.chain=0;
      if(!this.part){this.phase='typing';this.beginQuestion();return;}
      this.shift=1-this.shift;
      if(this.part===2)this.line.push(this.line.shift());
      this.enter(this.part);
    }
  };
})();
if(typeof module!=='undefined')module.exports=Exam;
