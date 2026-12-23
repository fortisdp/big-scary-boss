'use strict';

// One task on the desk, whatever the room it lies in: a number typed on the keypad,
// a formula built from data cards, a point on a chart, one of several answers or
// a line of work with gaps, which is a formula of a spreadsheet, a query or a report.
const Sheet=(()=>{
  const Calculator=typeof module!=='undefined'?require('./formula.js'):Formula,Work=typeof module!=='undefined'?require('./line.js'):Line;
  // A share may be entered as 0,8 or as 80, both mean 80%. The same goes for an index in points.
  const near=(v,a)=>Math.abs(v-a)<=Math.max(.005,Math.abs(a)*1e-6);
  const shares=['%','п.'];
  const matches=(v,{answer,unit})=>near(v,answer)||shares.includes(unit)&&near(v*100,answer);
  // Pieces of a formula task. 'path' solves it on the calculator: letters are the cards in
  // order, y and z the two drafts, M is a thousand. Each wrong figure in 'traps' has a reason.
  const card=(name,value,unit='')=>({name,value,unit});
  const round=v=>Number(v.toPrecision(12));
  const take=(list,rand)=>list[Math.floor(rand()*list.length)];
  // A number with its noun: 1 заказ, 2 заказа, 5 заказов, 0,5 заказа.
  function many(v,one,few,lots){
    const last=v%10,teen=v%100>10&&v%100<15;
    return Calculator.format(v)+'\u00a0'+(!Number.isInteger(v)?few:!teen&&last===1?one:!teen&&last>1&&last<5?few:lots);
  }
  function problem(text,unit,path,sets,make){
    return rand=>{
      const {answer,traps=[],...rest}=make(...take(sets,rand));
      return {text,unit,path,answer:round(answer),traps:traps.map(([v,why])=>[round(v),why]),...rest};
    };
  }
  return class Sheet{
    constructor(task,random=Math.random){this.one=task;this.random=random;this.reset();}
    static get card(){return card;}
    static get problem(){return problem;}
    static get many(){return many;}
    static get matches(){return matches;}
    get task(){return this.one;}
    get way(){const {cards,point,items,line}=this.task;return line?'line':cards?'formula':point?'point':items?'choice':'number';}
    get waiting(){return !this.checked;}
    reset(){
      this.input='';this.picked='';this.help=false;this.checked=false;this.good=false;
      this.formula=new Calculator();this.drafts=[];this.turn=0;this.trail='';
      // The words for every gap in a random order, the chosen ones and what the line gave.
      const gaps=this.task?.line?Work.gaps(this.task.line):[];
      this.words=gaps.map(list=>list.map(word=>[this.random(),word]).sort((a,b)=>a[0]-b[0]).map(([,word])=>word));
      this.picks=gaps.map(()=>'');this.gap=0;this.result=null;this.view=0;
    }
    digit(c){
      if(this.way!=='number'||!this.waiting)return;
      if(c==='Backspace'){this.input=this.input.slice(0,-1);return;}
      if(c==='-'){this.input=this.input.startsWith('-')?this.input.slice(1):'-'+this.input;return;}
      if(this.input.length>=7)return;
      if(c===','||c==='.'){if(!this.input.includes(','))this.input=(this.input==='-'?'-0':this.input||'0')+',';}
      else if(/^[0-9]$/.test(c))this.input+=c;
    }
    // Put a data card or one of the two drafts into the formula.
    insert(place){
      if(this.way!=='formula'||!this.waiting)return false;
      const {cards}=this.task,own=cards[place],draft=this.drafts[place-cards.length];
      if(!own&&draft===undefined||!this.formula.insert(own?own.value:draft,own?.unit==='%'))return false;
      this.trail+=own?'abcde'[place]:'yz'[place-cards.length];
      return true;
    }
    // The equals key also keeps the result, so a long solution needs no paper.
    press(key){
      if(this.way!=='formula'||!this.waiting||!this.formula.press(key))return false;
      if(key==='='){this.drafts[this.turn]=this.formula.value;this.turn=1-this.turn;}
      // Erasing the last step returns to the step before it. After an equals sign it cannot.
      if(key==='Backspace')this.trail=/[=C]$/.test(this.trail)?'?':this.trail.slice(0,-1);
      else if(key==='C'&&!this.trail.includes('=')&&this.trail!=='?')this.trail='';
      else this.trail+=key;
      return true;
    }
    // Put a word into the open gap and go on to the next empty one.
    fill(k){
      const word=this.words[this.gap]?.[k];
      if(this.way!=='line'||!this.waiting||word===undefined)return false;
      // The page of a report changes with every word, any other answer waits for a new run.
      this.picks[this.gap]=word;this.result=null;this.view=this.task.kind==='report'?-1:0;
      const n=this.picks.length,next=this.picks.map((_,i)=>(this.gap+1+i)%n).find(i=>!this.picks[i]);
      if(next!==undefined)this.gap=next;
      return true;
    }
    open(gap){
      if(this.way!=='line'||!this.waiting||!(gap in this.picks))return false;
      this.gap=gap;return true;
    }
    // The first gap with a wrong word. The table shows what it leads to.
    get slip(){return this.way==='line'?Work.wrong(this.task,this.picks):-1;}
    // What to touch next on the way to the answer, while the player follows it.
    get next(){
      if(this.way==='line'){
        const {slip}=this;
        return !this.waiting?'':slip<0?'check':slip===this.gap?'chip-'+this.words[slip].indexOf(Work.right(this.task.line)[slip]):'gap-'+slip;
      }
      const way=(this.task.path||'').replaceAll('M','1000'),{trail}=this;
      if(!way||!this.waiting||!way.startsWith(trail))return '';
      if(trail===way)return 'check';
      if(way.startsWith('000',trail.length))return 'key-000';
      const c=way[trail.length],{cards}=this.task;
      if('abcde'.includes(c))return 'card-'+'abcde'.indexOf(c);
      if('yz'.includes(c))return 'card-'+(cards.length+'yz'.indexOf(c));
      return 'key-'+c;
    }
    // Another attempt at the same task. The formula stays, so one slip is easy to mend.
    again(){this.checked=this.good=false;this.input='';if(this.way==='line')this.gap=Math.max(0,this.slip);}
    submit(choice=this.input){
      if(!this.waiting)return undefined;
      const q=this.task,way=this.way;
      if(way==='line'){
        if(this.picks.some(word=>!word)){this.gap=this.picks.indexOf('');return undefined;}
        this.result=Work.run(q,this.picks);this.good=Work.good(q,this.picks);this.view=-1;choice=this.picks.join(' ');
      }else if(way==='formula'){
        const v=this.formula.value;
        if(v===undefined)return undefined;
        this.good=matches(v,q);choice=Calculator.format(v);
      }else if(way==='number'){
        if(!/^-?\d+(,\d+)?$/.test(choice))return undefined;
        this.good=Number(choice.replace(',','.'))===Number(q.answer.replace(',','.'));
      }else{
        if(!(q.items||q.labels).includes(choice))return undefined;
        this.good=choice===q.answer;
      }
      this.checked=true;this.picked=choice;
      return this.good;
    }
    // Why this very answer is wrong, when it is a mistake people often make.
    get trap(){
      const {traps,replies,items,answer,unit}=this.task;
      if(!this.picked||this.good)return '';
      if(this.way==='line')return replies?.[this.slip]?.[this.picks[this.slip]]||'';
      if(items)return replies?.[this.picked]||'';
      const v=this.formula.value;
      return v===undefined||!traps?'':traps.find(([wrong])=>wrong!==answer&&matches(v,{answer:wrong,unit}))?.[1]||'';
    }
    // The right answer as the player reads it, with its unit.
    say(value=this.task.answer){
      const {unit}=this.task,text=typeof value==='number'?Calculator.format(value):value;
      return !unit?text:text+(unit==='%'?'':' ')+unit;
    }
  };
})();
if(typeof module!=='undefined')module.exports=Sheet;
