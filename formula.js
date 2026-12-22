'use strict';

// A pocket calculator that keeps the whole formula in sight, like a spreadsheet cell.
// Numbers come from the keys or from the data cards of a task.
const Formula=(()=>{
  const signs=['÷','×','-','+'];
  // Thousands are split by a no-break space, the decimal mark is a comma.
  function format(v){
    const digits=Math.abs(v)>=1000?2:4,[whole,part]=String(Number(Math.abs(v).toFixed(digits))).split('.');
    return (v<0&&(whole!=='0'||part)?'-':'')+whole.replace(/\B(?=(\d{3})+$)/g,'\u00a0')+(part?','+part:'');
  }
  const worth=t=>(t.typed===undefined?t.value:Number(t.typed.replace(',','.')))/(t.percent?100:1);
  const written=t=>{
    if(t.sign)return t.sign;
    if(t.typed===undefined)return format(t.value)+(t.percent?'%':'');
    const [whole,part]=t.typed.split(',');
    return whole.replace(/\B(?=(\d{3})+$)/g,'\u00a0')+(part===undefined?'':','+part)+(t.percent?'%':'');
  };
  return class Formula{
    constructor(){this.tokens=[];}
    static get signs(){return signs;}
    static format(v){return format(v);}
    get last(){return this.tokens.at(-1);}
    get empty(){return !this.tokens.length;}
    get full(){return this.tokens.length>=13;}
    get text(){return this.tokens.map(written).join('');}
    // Undefined until the formula is complete. Division by zero has no value either.
    get value(){
      if(this.empty||this.last.sign)return undefined;
      const sums=[worth(this.tokens[0])];
      for(let i=1;i<this.tokens.length;i+=2){
        const {sign}=this.tokens[i],v=worth(this.tokens[i+1]);
        if(sign==='×')sums.push(sums.pop()*v);
        else if(sign==='÷')sums.push(sums.pop()/v);
        else sums.push(sign==='-'?-v:v);
      }
      const total=sums.reduce((a,b)=>a+b,0);
      return Number.isFinite(total)?Number(total.toPrecision(12)):undefined;
    }
    // A card replaces the number before it, as a second click on a cell does.
    insert(value,percent=false){
      if(this.last&&!this.last.sign)this.tokens.pop();
      else if(this.full)return false;
      this.tokens.push({value,percent});
      return true;
    }
    press(key){
      const t=this.last;
      if(key==='C'){this.tokens=[];return true;}
      if(key==='Backspace'){
        if(!t)return false;
        if(t.percent&&t.typed!==undefined)t.percent=false;
        else if(t.typed?.length>1)t.typed=t.typed.slice(0,-1);
        else this.tokens.pop();
        return true;
      }
      if(key==='='){
        const v=this.value;
        if(v===undefined||this.tokens.length<2&&!t.percent)return false;
        this.tokens=[{value:v}];return true;
      }
      if(signs.includes(key)){
        // A leading minus starts a negative number.
        if(!t){if(key!=='-')return false;this.tokens.push({typed:'0'},{sign:key});return true;}
        if(t.sign)t.sign=key;
        else if(this.full)return false;
        else this.tokens.push({sign:key});
        return true;
      }
      if(key==='%'){
        if(!t||t.sign||t.percent)return false;
        t.percent=true;return true;
      }
      if(!/^(\d|000|,)$/.test(key))return false;
      if(!t||t.sign||t.typed===undefined||t.percent){
        if(t&&!t.sign)this.tokens.pop();
        else if(this.full)return false;
        this.tokens.push({typed:key===','?'0,':key==='000'?'0':key});
        return true;
      }
      if(key===','){if(t.typed.includes(','))return false;t.typed+=',';return true;}
      const next=t.typed==='0'?key.replace(/^0+(?=0)/,''):t.typed+key;
      if(next.replace(',','').length>9)return false;
      t.typed=next;return true;
    }
  };
})();
if(typeof module!=='undefined')module.exports=Formula;
