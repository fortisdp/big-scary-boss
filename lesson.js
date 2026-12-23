'use strict';
const Lesson=(()=>{
  const rules=typeof module!=='undefined'?require('./round.js'):{makeQuestion,matchNext,shuffle,streakStep};
  return class Lesson{
    constructor(job,number,random=Math.random){
      this.job=job;this.number=number;this.codes=job.lessons[number];
      this.step='explain';this.index=this.card=this.streak=0;
      const build=(c,k,m)=>rules.makeQuestion(c,job.terms[c],k,m);
      // Each term occurs twice. Include calculations while retaining reverse recall.
      const mixed=this.codes.map((c,i)=>build(c,job.terms[c].calc&&(i<4||!this.codes.slice(0,4).some(k=>job.terms[k].calc))?'calc':'name'));
      this.drill=rules.shuffle([...this.codes.map(c=>build(c,'full')),...mixed],random);
      this.mock=rules.shuffle(this.codes,random).map(c=>build(c,'full',true));
    }
    get code(){return this.step==='explain'?this.codes[this.index]:this.question?.code;}
    get term(){return this.job.terms[this.code];}
    get question(){return this.variant||this.queue?.[this.index];}
    get revealed(){return this.question.letters.slice(0,this.pos);}
    get length(){return this.question.letters.length;}
    get mask(){return this.step==='mock'&&!this.misses;}
    get hint(){return this.misses>=2||this.step==='mock'&&this.misses?this.question.letters[this.pos]:'';}
    seek(index){
      if(this.step!=='explain'||!Number.isInteger(index)||index<0||index>=this.codes.length)return;
      this.index=index;this.card=0;
    }
    get lastCard(){return this.step==='explain'&&this.index===this.codes.length-1&&this.card===3;}
    get canReview(){
      return this.step==='check'||(this.step==='drill'&&!this.index&&!this.pos&&this.phase==='typing');
    }
    back(){
      if(this.canReview){
        this.step='explain';this.index=this.codes.length-1;this.card=3;
        this.queue=this.phase=this.variant=undefined;this.pos=this.misses=0;
        return true;
      }
      if(this.step!=='explain'||(!this.card&&!this.index))return false;
      if(this.card)this.card--;
      else{this.index--;this.card=3;}
      return true;
    }
    advance(){
      if(this.step==='done'||this.lastCard&&this.preview)return;
      if(this.step==='explain'){
        this.card=(this.card+1)%4;
        if(this.card||++this.index<this.codes.length)return;
        this.step='check';this.index=0;
        return;
      }else if(this.step==='check'){
        this.step='drill';this.index=0;
      }else{
        if(this.phase!=='correct')return;
        if(++this.index===this.queue.length){
          this.step=this.step==='drill'?'mock':'done';this.index=this.streak=0;
        }
      }
      this.queue=this[this.step];this.phase=this.step==='done'?'done':'typing';
      this.variant=null;this.pos=this.misses=0;
    }
    type(key){
      if(this.phase!=='typing'||key.length!==1||' -&'.includes(key))return;
      if(!rules.matchNext(this,key)){
        this.misses++;this.streak=0;return 'hint';
      }
      this.misses=0;this.streak++;
      if(this.pos===this.length)return this.phase='correct';
      return this.streak%rules.streakStep?'hit':'bonus';
    }
  };
})();
// Words of different lessons that are due today, asked in Russian like at the rehearsal.
// One wrong letter is a slip of the finger, two mean that the word is fading.
const Recall=(()=>{
  const rules=typeof module!=='undefined'?require('./round.js'):{makeQuestion,shuffle};
  return class Recall extends Lesson{
    constructor(list,random=Math.random){
      super(list[0].job,0,random);
      this.queue=rules.shuffle(list,random).map(({job,code})=>({...rules.makeQuestion(code,job.terms[code],'full',true),job}));
      this.review=true;this.step='mock';this.phase='typing';this.variant=null;this.pos=this.misses=this.slips=0;
    }
    get term(){return this.question.job.terms[this.code];}
    get mask(){return false;}
    get known(){return this.slips<2;}
    type(key){
      const result=super.type(key);
      if(result==='hint')this.slips++;
      return result;
    }
    advance(){
      if(this.phase!=='correct')return;
      this.pos=this.misses=this.slips=0;this.variant=null;
      this.phase=++this.index<this.queue.length?'typing':this.step='done';
    }
  };
})();
if(typeof module!=='undefined')module.exports={Lesson,Recall};
