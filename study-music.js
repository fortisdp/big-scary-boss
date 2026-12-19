'use strict';

// «Чай остынет» — a slow 6/8 arrangement for the tea house.
const TeaMusic=(()=>{
  const step=60/72/3,bars=24,slots=6;
  const harmony={
    F:[41,53,57,60,64],G:[43,53,57,59,62],C:[36,52,55,59,62],
    Am:[33,52,55,60,64],Dm:[38,53,57,60,64],Em:[40,52,55,59,62],
    Bb:[34,50,53,57,60],A:[33,52,55,58,61]
  };
  const progression=('F G Em Am Dm G C C F Em Dm Am Bb G C A Dm Em F G Em Am Dm G').split(' ');
  const theme=[
    [],[],[],[0,0,67,69], [72,0,69,67,0,64],[62,0,0,67],[64,0,67,72],[0,0,69,67],
    [69,0,72,76,0,74],[71,0,0,67],[69,0,0,65,0,64],[60,0,64,67],
    [65,0,0,69],[67,0,62,59],[60,0,0,0,62],[64,0,0,61],
    [62,0,65,69],[67,0,71,74],[76,0,72,69],[67,0,0,62,0,59],
    [64,0,67,71],[72,0,0,67],[65,0,64,62],[59]
  ];
  function arrange(index,play){
    const bar=Math.floor(index/slots)%bars,i=index%slots;
    const [root,...chord]=harmony[progression[bar]];
    const note=(sound,n,beats,gain,pan=0,offset=0)=>play(sound,n,step*beats,gain,pan,offset);
    if(i===0){
      note('bass',root,5.6,.185);
      chord.forEach((n,k)=>note('keys',n,5.2,.098,-.28+.14*k,k*.029));
      if(bar%4!==3)note('cloud',chord[1],6.9,.068,-.17);
      if(bar>=4)note('kick',-2,1.8,.097);
    }
    if(i===3){
      note('keys',chord[2],2.5,.085,.23);
      note('snare',-5,.7,.051,-.18,.017);
    }
    if(i===2||i===4||i===5&&bar%2){
      note('plink',chord[(i+bar)%4]+12,1.8,i===2?.059:.043,i===4?-.36:.36,.018);
    }
    const melody=theme[bar][i];
    if(melody){
      note('chip',melody,2.68,.092,.07,.026);
      if(bar>=8&&bar<16)note('keys',melody-12,2.35,.084,-.21);
    }
  }
  return {step,bars,slots,arrange};
})();

// «Первый настой» — 16 bars of unhurried electric piano and answering bells.
// Leave the downbeat clear of the high melody for Li's greeting.
const TeaRoomMusic=(()=>{
  const step=60/64/2,slots=8,bars=16;
  const chords=[
    [38,53,57,60,64],[43,53,57,59,62],[36,52,55,59,62],[33,52,55,60,64],
    [41,53,57,60,64],[40,52,55,59,62],[34,50,53,57,60],[33,52,55,58,61]
  ];
  const order=[0,1,2,3,4,5,0,7,0,1,5,3,6,4,2,7];
  const melody=[
    [0,0,0,0,69,67,64],[62,0,0,67,0,0,62],[64,0,67,0,0,0,72],[0,69,0,67,64],
    [0,0,72,0,76,0,72],[71,0,67,0,0,0,64],[65,0,0,64,62],[61],
    [0,0,65,69,0,72,74],[0,71,0,69,0,67],[64,0,0,67,71],[72,0,69,0,0,0,64],
    [65,0,0,69,0,0,72],[0,69,0,67,65],[64,0,0,62,60,0,64],[61,0,0,0,0,0,57]
  ];
  function arrange(index,play){
    const bar=Math.floor(index/slots)%bars,i=index%slots;
    const [root,...keys]=chords[order[bar]];
    if(!i){
      play('bass',root,step*6.5,.14,0,0);
      keys.forEach((n,k)=>play('keys',n,step*6,.091,-.31+k*.14,k*.045));
      play('cloud',keys[1],step*8,.057,.24,.07);
    }
    if(i===3||i===6)play('keys',keys[i===3?2:1],step*3,.075,-.33,.038);
    const n=melody[bar][i];
    if(n){
      play('plink',n,step*3.6,.086,.19,.034);
      if(bar>7)play('keys',n-12,step*2,.061,-.19,.071);
    }
  }
  return {step,bars,slots,arrange};
})();
if(typeof module!=='undefined')module.exports={...TeaMusic,TeaRoomMusic};
