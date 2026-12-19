'use strict';

// "Вас к шефу!" · a six-beat sting and a 32-bar pocket-funk loop.
// Timings are in seconds. The same syllable envelopes drive the jaw and voice.
const OpeningScore=(()=>{
  const beat=8/15,step=beat/4,leadIn=6*beat,bars=32;
  const logo=[.155,.155+beat/2,.155+beat];
  const buttons=[leadIn-5*step,leadIn-3*step,leadIn-step];
  const syllables=[
    // onset, length, f0 start/end, first and second formants, jaw opening
    [1.390,.168,129,166,715,1280,.56],
    [1.579,.161,179,133,466,2080,.39],
    [1.766,.541,185,107,815,1380,1]
  ];
  function shape(u){
    return Math.min(1,Math.max(0,u*6),Math.max(0,(1-u)*5));
  }
  function jaw(sec){
    let a=0;
    for(const [start,len,,,,,open] of syllables)a+=open*shape((sec-start)/len);
    return a;
  }
  const harmony={
    Dm:[38,53,57,60,64], G:[31,53,59,62,64], C:[36,52,55,59,62], A:[33,55,58,61,64],
    F:[41,53,57,60,64], Em:[40,55,59,62,67], Am:[33,55,60,64,67],
    Bb:[34,53,57,60,62], Bm:[35,53,57,62,65], E:[40,56,59,62,65]
  };
  const chart=('Dm G C A Dm G C A F Em Dm G Em Am Dm A '+
    'Bb Am G C F Bm E A Dm G C Am F Em Dm A').split(' ');
  // Two cheeky, interrupted phrases. A lower counter-melody takes the bridge.
  const phrases=[
    [[2,69,1.6],[5,72,1.6],[7,74,3.4],[12,77,2]],
    [[0,76,3.6],[6,74,1.6],[9,71,2.75],[14,67,1.5]],
    [[0,69,2],[3,67,1.6],[6,64,4.2]],[[6,64,1.6],[9,67,2],[12,70,2],[14,73,1.5]],
    [[0,74,3],[4,77,1.7],[7,76,2],[10,74,1.6],[13,72,2]],
    [[1,71,3],[6,67,1.5],[8,69,2],[11,71,2]],[[0,72,6],[10,67,1.5],[13,64,2]],[],
    [[0,69,4.5],[7,72,1.6],[10,76,4]],[[0,74,2.5],[4,71,3],[9,67,4]],
    [[2,65,1.6],[5,69,2],[8,72,4]],[[0,71,2.7],[6,69,2],[9,67,3]],
    [[0,64,3],[4,67,1.5],[7,71,2.7],[12,74,2.7]],[[0,72,4],[8,69,2],[12,67,2]],
    [[0,65,2],[3,64,2],[7,62,6]],[[9,61,2],[12,64,1.6],[14,67,1.6]],
    [[0,65,3.5],[7,69,1.5],[10,72,3]],[[0,71,1.5],[3,69,4],[10,64,2]],
    [[2,62,2],[5,65,2],[9,67,4]],[[0,64,3.5],[7,67,5]],
    [[0,69,3],[6,72,2],[10,76,4]],[[0,74,4],[7,71,4]],
    [[2,68,2],[5,71,2],[8,74,4]],[[4,73,5],[12,76,2],[14,79,1.5]]
  ];
  function arrange(index,play){
    const bar=Math.floor(index/16)%bars,i=index%16;
    const [bass,...chord]=harmony[chart[bar]],middle=bar>=16&&bar<24;
    const swing=i%2?.019:0;
    const note=(id,midi,len,level,pan=0,offset=0)=>play(id,midi,step*len,level,pan,swing+offset);
    const turn=bar%8===7;
    if(i===0||i===10||(!middle&&i===7&&bar%2))note('thump',0,3,i?.34:.47);
    if(i===4||i===12)note('rim',0,2,.24,.08,.009);
    if(turn&&(i===13||i===15))note('rim',i-15,1,.105,.09);
    if(!(i%2))note(i===14&&bar%2?'brush':'hat',i%3,2,i%4?.098:.051,i%4?-.22:.22);
    if(!i||i===6||i===10){
      const jump=i===0?0:i===6?12:7;
      note('bass',bass+jump,i===0?4.9:i===6?1.6:3,i===0?.34:.25);
    }
    if(i===14)note('bass',harmony[chart[(bar+1)%bars]][0]-1,1.55,.195);
    const stabs=middle?[0,9]:turn?[0,6,11,14]:bar%2?[0,3,10]:[0,6,11];
    if(stabs.includes(i))chord.forEach((n,k)=>{
      note(middle?'bell':'clav',n,middle?6:i?1.45:2.6,.091,-.46+.14*k,k*.007);
      if((i===0&&bar%4===0)||turn&&i===11)note('reed',n,1.9,.044,.28);
    });
    const line=phrases[bar<24?bar:bar===27?13:bar===28?8:bar===29?9:bar%8];
    for(const [slot,n,len] of line)if(slot===i){
      note(middle?'bell':'lead',n,len,.129,.15);
      if(bar>=24||bar%8===4)note('reed',n-12,len,.075,-.12,.008);
    }
    if(bar%8===7&&bar!==15&&bar!==23&&[0,3,6,10,13].includes(i)){
      note('bell',[69,73,76,79,76][[0,3,6,10,13].indexOf(i)],2,.093,.42);
    }
  }
  // A voiced cartoon bark. Bent pitch, rough subharmonic and swept vowel
  // resonances produce a short call with a long, gravelly last syllable.
  function shout(a,rate,random){
    const out=a.createBuffer(1,rate,rate),data=out.getChannelData(0);
    const tau=2*Math.PI;
    for(const [start,dur,from,to,f1,f2,weight] of syllables){
      const pos=Math.round((start-syllables[0][0])*rate);
      const filters=[110,125,210].map(bw=>({r:Math.exp(-Math.PI*bw/rate),a:0,b:0}));
      let phase=0,cycles=0;
      for(let j=0;j<dur*rate;j++){
        const t=j/rate,u=t/dur,env=shape(u);
        const pitch=from+(to-from)*u+Math.sin(Math.PI*u)*42+5*Math.sin(t*109)+2*Math.sin(t*214);
        phase+=pitch/rate;
        if(phase>=1){phase-=1;cycles++;}
        const noise=random()*2-1;
        const air=noise*(.083+.55*Math.max(0,1-u*11)+.18*Math.max(0,u-.69));
        const ramp=phase<.235?Math.sin(phase*Math.PI/.235)-.15:-.15;
        const drive=ramp*(cycles%2?1.06:.94)+air;
        let value=.095*Math.sin(phase*tau);
        for(let k=0;k<3;k++){
          const f=filters[k],r=f.r;
          const hz=k===0?f1*(.49+.51*env+.04*Math.sin(t*41)):k===1?f2*(1.12-u*.21):2530;
          const next=2*r*Math.cos(hz*tau/rate)*f.a-r*r*f.b+(1-r)*drive;
          f.b=f.a;f.a=next;value+=next*[2.18,3.03,1.97][k];
        }
        data[pos+j]=env*(.63+.24*weight)*Math.tanh(value*1.19);
      }
    }
    return out;
  }
  function bank(a){
    const tau=Math.PI*2,rate=24000,random=rng(11021);
    const sounds={shout:{base:0,buffer:shout(a,rate,random)}};
    function make(name,base,seconds,fn){
      const buffer=a.createBuffer(1,Math.ceil(seconds*rate),rate),data=buffer.getChannelData(0);
      const freq=base?440*2**((base-69)/12):1;
      let lp=0;
      for(let i=0;i<data.length;i++){
        const t=i/rate,n=random()*2-1;
        lp+=.38*(n-lp);
        data[i]=fn(t,t*tau*freq,n,lp)*Math.min(1,i/23,(data.length-i-1)/166);
      }
      sounds[name]={buffer,base};
    }
    make('clav',60,1.35,(t,x)=>Math.tanh(Math.sin(x+.95*Math.sin(2*x)*Math.exp(-t*14))+
      .32*Math.sin(x*2.005)+.15*Math.sin(x*3.01))*Math.exp(-t*6.5));
    make('bell',72,2.3,(t,x)=>(Math.sin(x+.46*Math.sin(x*2.001)*Math.exp(-4*t))+
      .15*Math.sin(x*3.02)*Math.exp(-12*t))*.81*Math.exp(-t*3.62));
    make('lead',72,1.8,(t,x)=>{
      x+=.17*Math.sin(33*t)*Math.min(1,t*4)+.42*Math.exp(-50*t);
      const tri=Math.asin(Math.sin(x))*.55;
      return Math.round((tri+.22*Math.sin(2*x)+.185*Math.sin(3*x)+.12*Math.sin(x*.498))*64)/64*
        Math.exp(-1.82*t)*Math.min(1,t*180);
    });
    make('reed',60,1.8,(t,x)=>{
      x+=.56*Math.exp(-t*31)+.12*Math.sin(28*t);
      return Math.tanh(Math.sin(x)+.49*Math.sin(2*x)+.26*Math.sin(3*x)+.21*Math.sin(4*x)+.16*Math.sin(x*.992))*
        Math.min(1,t*73)*Math.exp(-2.4*t);
    });
    make('bass',36,1.45,(t,x)=>{
      x+=.61*(1-Math.exp(-48*t));
      return Math.tanh(1.34*Math.sin(x)+.49*Math.sin(x*2)+.26*Math.sin(x*3)*Math.exp(-8*t))*Math.exp(-2.05*t);
    });
    make('thump',0,.45,(t,x,n,lp)=>Math.tanh(1.45*Math.sin(tau*(54*t+2.35*(1-Math.exp(-53*t)))))*Math.exp(-12*t)+.33*lp*Math.exp(-133*t));
    make('rim',0,.33,(t,x,n,lp)=>.61*(n-lp*.6)*Math.exp(-17*t)+.47*Math.sin(tau*197*t+.65*Math.sin(t*358))*Math.exp(-25*t));
    make('hat',0,.15,(t,x,n,lp)=>(n-lp)*Math.exp(-62*t));
    make('brush',0,.35,(t,x,n,lp)=>(n-lp)*Math.exp(-14*t));
    make('swish',0,.28,(t,x,n,lp)=>lp*Math.sin(Math.PI*t/.28)**2);
    make('desk',0,.39,(t,x,n,lp)=>(.5*Math.sin(x*108)+.25*Math.sin(x*203)+.43*lp)*Math.exp(-t*14)+n*.24*Math.exp(-65*t));
    return sounds;
  }
  const banks=new WeakMap();
  function create(a,musicOut,fxOut){
    if(!banks.has(a))banks.set(a,bank(a));
    const sounds=banks.get(a),song=a.createGain(),stinger=a.createGain(),fx=a.createGain();
    song.connect(musicOut);stinger.connect(musicOut);fx.connect(fxOut);
    const delay=a.createDelay(1),send=a.createGain(),low=a.createBiquadFilter();
    delay.delayTime.value=3*step;send.gain.value=.177;low.frequency.value=2180;
    delay.connect(low);low.connect(send);send.connect(song);
    function hit(id,pitch,len,level,pan,t,bus){
      const {buffer,base}=sounds[id],src=a.createBufferSource(),amp=a.createGain(),pos=a.createStereoPanner();
      src.buffer=buffer;src.playbackRate.value=2**((pitch-base)/12);pos.pan.value=pan;
      amp.gain.setValueAtTime(level,t);
      amp.gain.setValueAtTime(level,t+len*.84);
      amp.gain.exponentialRampToValueAtTime(.00001,t+len+.028);
      src.connect(amp);amp.connect(pos);pos.connect(bus);
      if(bus===song&&(id==='lead'||id==='bell'))pos.connect(delay);
      src.start(t);src.stop(t+len+.04);
    }
    // Punches on each word, two hands on the ledge, one breath, and a bark.
    function sting(start){
      function cue(id,at,pitch,len,level,pan=0,bus=fx){
        hit(id,pitch,len,level,pan,start+at,bus);
      }
      cue('swish',0,7,.19,.108,-.38);
      logo.forEach((t,i)=>{
        cue('desk',t,[12,8,0][i],.33,.41,-.25);
        cue('thump',t,[6,4,-2][i],.37,.38);
        const voicing=[[57,64,69],[60,65,72],[50,57,65,69,74]][i];
        voicing.forEach((n,k)=>cue('reed',t,n,i===2?.32:.165,.115,-.3+k*.14,stinger));
        cue('bell',t,voicing.at(-1)+12,.21,.082,.19,stinger);
      });
      cue('desk',.930,6,.187,.38,.03);cue('desk',1.038,3,.207,.45,.37);
      cue('swish',1.065,-2,.32,.136,.21);
      cue('shout',syllables[0][0],0,.97,.63,.11);
      cue('shout',syllables[0][0]+.091,-.19,1,.057,-.36);
      cue('bell',1.612,84,.116,.087,.07);
      buttons.forEach((t,i)=>{
        cue('bell',t,[69,73,76][i],.27,.19,-.16);
        cue('clav',t,[57,61,64][i],.21,.134,.16);
      });
    }
    function schedule(index,time){
      arrange(index,(id,n,len,vol,pan,late)=>hit(id,n,len,vol,pan,time+late,song));
    }
    let next=0,index=0,active=false,origin=0;
    function start(intro){
      origin=a.currentTime+.036;
      if(intro)sting(origin);
      next=origin+(intro?leadIn:0);
      active=true;
    }
    function update(){
      if(!active)return;
      const now=a.currentTime;
      if(next<now)next=now+.008;
      while(next<now+.15){
        schedule(index,next);index=(index+1)%(16*bars);next+=step;
      }
    }
    function stop(){
      if(!active)return;
      active=false;
      // All pending hits stay on the old buses, including a skipped shout.
      const now=a.currentTime;
      for(const node of [fx,stinger,song])node.gain.setTargetAtTime(0,now,.017);
    }
    return {start,update,stop,schedule,sting,get elapsed(){return Math.max(0,a.currentTime-origin);}};
  }
  return {leadIn,bars,step,logo,buttons,jaw,syllables,arrange,create};
})();
if(typeof module!=='undefined')module.exports=OpeningScore;
