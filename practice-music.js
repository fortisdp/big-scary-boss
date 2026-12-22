'use strict';

// Courtyard (lilting 6/8), abacus (swung 4/4) and observatory (slow half time).
const PracticeMusic=(()=>{
  const chords=[
    [38,53,57,60,64],[43,53,57,59,62],[36,52,55,59,62],[33,52,55,60,64],
    [41,53,57,60,64],[40,52,55,59,62],[34,53,57,60,62],[45,55,57,61,64]
  ];
  const parts=[
    [4,1,5,3,0,1,2,2,4,1,5,7,0,1,2,3],
    [0,1,2,3,0,1,5,7,0,1,5,3,4,6,5,7],
    [3,4,2,1,3,4,5,5,4,4,2,1,0,5,3,3]
  ];
  const rooms=parts.map((pattern,k)=>{
    const step=[.268,.349,.448][k],bars=pattern.length,slots=k?8:6;
    function arrange(index,play){
      const i=index%slots,bar=Math.floor(index/slots)%bars;
      const [root,...notes]=chords[pattern[bar]];
      const note=(id,n,length,level,pan=0,delay=0)=>play(id,n,length*step,level,pan,delay+(k===1&&i%2?.047:0));
      if(i===0){
        note('bass',root,k===1?3.5:slots-.5,.16);
        notes.forEach((n,j)=>note(k===2?'cloud':'keys',n,k===1?3:slots-.4,k===2?.088:.078,j*.15-.26,j*.032));
        if(k!==2||bar%2===0)note('kick',-3,1,.083);
      }
      if(k===0){
        if(i===3)note('keys',notes[2],2.5,.096,.29);
        if((i===1||i===4||i===5&&bar%4===3)&&bar%4!==2)
          note('plink',notes[(i+bar)%4]+12,1.9,.072,i===1?-.44:.3);
        if(i===3&&bar%2)note('hat',-5,.8,.05);
      }else if(k===1){
        if(i===4||i===7&&bar%2===1)note('bass',root+7,1.8,.1);
        if(i===2||i===6)note('snare',-4,.8,.075,.17);
        if(i%2)note('hat',-3,.5,.055,-.19);
        if(i===4||i===7)note('plink',notes[(bar+i)%4]+12,1.4,.079,.42);
        if(i===3||i===5)notes.slice(1).forEach((n,j)=>note('keys',n,1.3,.078,-.25,j*.016));
      }else{
        if(i===4)note('snare',-7,1,.049,-.15);
        if(i%2===0)note('keys',notes[(bar+i/2)%4]+12,3.7,.064,Math.sin(index*.55)*.56);
        if(i===3&&bar%4!==3)note('chip',notes[3]+12,3,.043,.3);
      }
      if(bar>=4&&bar<14&&i===(bar%2?2:0)){
        note(k===2?'plink':'chip',notes[[3,1,2,0,2,3,1,2][bar%8]]+12,k===0?3:2.1,.046,.14);
      }
    }
    return {step,bars,slots,arrange};
  });
  // Investigation room: a sleepy walking bass under brushed drums and a muted lead, 12/8.
  const night=[
    [33,52,55,60,64],[33,52,55,59,62],[38,53,57,60,64],[38,53,57,60,65],
    [41,52,57,60,64],[40,53,56,59,62],[33,52,55,60,64],[40,50,56,59,64]
  ];
  const lead=[[0,76,3],[4,72,2],[9,74,3],null,[1,77,2],[6,74,4],null,[3,71,3]];
  const inquiry={step:.226,bars:24,slots:12,arrange(index,play){
    const i=index%12,bar=Math.floor(index/12)%24,part=Math.floor(bar/8);
    const [root,...notes]=night[bar%8],next=night[(bar+1)%8][0];
    const note=(id,n,length,level,pan=0,delay=0)=>play(id,n,length*this.step,level,pan,delay);
    if(i===0){
      notes.forEach((n,j)=>note('cloud',n,11.4,.066,j*.18-.27,j*.04));
      note('kick',-4,1,.07);
    }
    if(i%3===0){
      const walk=[root,root+7,root+12,next+(next>root?-1:2)][i/3];
      note('bass',walk,i===9?2:2.6,i?.1:.15);
    }
    if(i===3||i===9)note('snare',-6,.8,.045,.12);
    if([0,2,3,6,8,9].includes(i))note('hat',-4,.5,i%3?.024:.04,-.22);
    if(i===5||i===8&&bar%2)notes.slice(1).forEach((n,j)=>note('keys',n,1.8,.05,-.3,j*.02));
    if((i===2||i===11)&&bar%4===3)note('plink',notes[(bar+i)%4]+12,3,.05,.45);
    const tune=lead[bar%8];
    if(part!==1&&tune&&i===tune[0])note(part?'plink':'keys',tune[1],tune[2]+1,.082,.2,.012);
  }};
  return [...rooms,inquiry];
})();
if(typeof module!=='undefined')module.exports=PracticeMusic;
