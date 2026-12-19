'use strict';

// "Последний трамвай" · 48 bars, 80 BPM. MIDI pitches, durations in 16ths.
// Chord voicings leave the bottom two octaves to the bass player.
const CityRadio=(()=>{
  const beat=60/80,step=beat/4,bars=48;
  const chords={
    F:[41,57,60,64,67], Em:[40,55,59,62,67], A:[33,55,58,61,64],
    Dm:[38,53,60,64,69], G:[31,53,59,64,69], C:[36,55,59,62,64],
    Am:[33,55,59,60,64], Bb:[34,53,57,60,62],
    Fm:[41,56,60,62,65], Gm:[31,53,58,62,69], Cs:[36,55,58,62,65]
  };
  const A='F Em Dm G C Am Dm G';
  const B='F Em F A Dm G C Cs';
  const C='Bb Am Gm Cs F Fm Em A';
  const order=[A,B,A,C,B,'F Em Dm G C Am Bb Cs'].join(' ').split(' ');
  // Small, singable phrases alternate with two-beat gaps and a quieter bridge.
  const melody=[
    [[2,72,2],[5,76,2],[7,79,5],[13,76,2]],[[0,74,6],[10,71,2],[12,67,3]],
    [[2,69,3],[6,72,3],[10,76,4]],[[0,74,3],[4,71,2],[7,69,5]],
    [[0,67,5],[7,71,1],[9,72,5]],[[4,64,2],[7,67,2],[10,71,5]],
    [[0,69,4],[6,65,2],[10,64,2],[12,62,3]],[[7,67,3],[12,69,1],[14,71,1]],
    [[0,72,5],[6,76,2],[8,79,4],[14,81,1]],[[0,79,2],[3,76,3],[8,74,6]],
    [[2,72,4],[8,69,2],[11,72,4]],[[0,73,5],[8,70,2],[11,67,3]],
    [[0,65,3],[4,69,3],[7,72,4],[12,76,2]],[[0,74,4],[6,71,1],[8,69,5]],
    [[0,67,6],[10,64,5]],[[6,65,2],[9,67,4]],
    [[0,69,6],[10,65,4]],[[0,64,3],[5,67,5]],[[2,65,3],[8,62,5]],
    [[0,60,4],[8,62,5]],[[0,64,4],[6,67,4],[12,72,3]],
    [[2,68,4],[10,65,4]],[[0,64,3],[5,67,4],[11,71,4]],[[0,70,6],[8,67,5]]
  ];
  const answer=[
    [[2,76,1],[4,79,2],[7,81,4],[13,79,2]],[[0,76,5],[6,74,2],[9,71,3]],
    [[2,72,6],[10,76,3]],[[1,73,2],[4,70,2],[8,69,5]],
    [[0,69,3],[4,72,2],[7,74,6]],[[0,71,4],[6,69,2],[10,67,2],[13,64,2]],
    [[0,62,3],[4,64,4],[10,67,4]],[[0,70,2],[4,67,3],[10,65,4]]
  ];
  const tau=2*Math.PI;
  // Make a small bank of original one-shots, pitched by the sampler. No downloads.
  function bank(a){
    const rate=24000,rand=rng(8429),sounds={};
    function make(id,seconds,base,fn){
      const buffer=a.createBuffer(1,round(seconds*rate),rate),data=buffer.getChannelData(0);
      let low=0;
      for(let i=0;i<data.length;i++){
        const t=i/rate,noise=rand()*2-1;
        low+=.34*(noise-low);
        const wave=fn(t,noise,low);
        data[i]=wave*Math.min(1,i/21,(data.length-1-i)/311);
      }
      sounds[id]={buffer,base};
    }
    const phase=(t,f)=>tau*f*t;
    make('keys',4,60,t=>{
      const x=phase(t,261.626)+.075*Math.sin(t*24)+.14*Math.sin(t*7),fm=1.15*Math.exp(-t*8);
      const bell=Math.sin(x+.48*fm*Math.sin(x*3.002))+.19*Math.sin(x*2.003)+.14*Math.sin(x*.997);
      return .72*bell*(1-Math.exp(-t*610))*Math.exp(-1.2*t);
    });
    make('cloud',5,60,t=>{
      const x=phase(t,261.626);
      return (Math.sin(.996*x)+Math.sin(1.004*x)+.27*Math.cos(x*2.002))*.36*(1-Math.exp(-t*4))*Math.exp(-.4*t);
    });
    make('chip',3,72,t=>{
      const x=phase(t,523.251)+.21*Math.sin(t*30)*Math.min(1,t*3);
      const wave=.78*Math.sin(x)+.185*Math.sin(2*x)+.11*Math.sin(3*x)+.06*Math.sin(5*x);
      return Math.round(64*wave)/64*(1-Math.exp(-t*96))*Math.exp(-1.42*t);
    });
    make('plink',2,72,t=>{
      const x=phase(t,523.251);
      return (Math.sin(x)+.32*Math.sin(x*2.011)*Math.exp(-t*6)+.13*Math.sin(x*4))*Math.exp(-t*5);
    });
    make('bass',3,36,t=>{
      const x=phase(t,65.406)+.44*(1-Math.exp(-t*36));
      return Math.tanh(1.26*Math.sin(x)+.42*Math.sin(x*2)+.17*Math.sin(3*x)*Math.exp(-t*7))*
        Math.exp(-t*1.74)*Math.min(1,t*100);
    });
    make('kick',.63,0,(t,n,l)=>Math.tanh(1.55*Math.sin(tau*(50*t+3.13*(1-Math.exp(-t*38)))))*Math.exp(-t*9.3)+.14*l*Math.exp(-t*130));
    make('snare',.39,0,(t,n,l)=>{
      const brush=Math.exp(-t*16)+.52*Math.exp(-Math.abs(t-.022)*172);
      return .54*(n-l*.48)*brush+.53*Math.sin(phase(t,179)+1.65*(1-Math.exp(-t*82)))*Math.exp(-23*t)+l*.43*Math.exp(-t*10);
    });
    make('hat',.15,0,(t,n,l)=>(n-l)*Math.exp(-t*49));
    make('open',.38,0,(t,n,l)=>(n-l)*Math.exp(-t*15));
    make('tape',4,0,(t,n,l)=>.48*l+.13*n+(rand()<.00057?n*3:0));
    return sounds;
  }
  function arrange(index,play){
    const bar=Math.floor(index/16)%bars,i=index%16,j=bar%8,part=Math.floor(bar/8);
    const [root,...notes]=chords[order[bar]],next=chords[order[(bar+1)%bars]][0];
    const intro=part===0,bridge=part===3,out=part===5;
    const drums=bar>=2&&bar<46&&!(bridge&&j<4);
    const swing=i%2?.032:0;
    const note=(id,p,len,vol,pan=0,late=0)=>play(id,p,len*step,vol,pan,swing+late);
    if(!i&&bar%2===0)note('tape',0,16*2,.012);
    if(!i||(!bridge&&i===(j%2?10:11)&&bar<46)){
      notes.forEach((p,k)=>{
        note('keys',p,i?3.4:bridge?14:9,(i?.062:.112)*(1-k*.048),-.36+.18*k,k*.012);
        if(!i&&(bridge||out||part===2||j%4===0))note('cloud',p,15,.045,.44-.26*k);
      });
    }
    if(!i&&bar!==47)note('bass',root,drums?5.85:12,.32);
    if(drums){
      if(i===6&&j%2===0)note('bass',root+7,1.8,.2,0,.01);
      if(i===(j%2===0?10:9))note('bass',root+(j%3?0:12),3.8,.26);
      if(i===14&&j%2===1)note('bass',next+(root<=next?-1:1),1.45,.19);
      if([0,10].includes(i)||i===7&&j%2||i===14&&j%4===2)note('kick',0,3,i===0?.54:.41);
      if(i===4||i===12)note('snare',0,2,.226,-.06,.018);
      if(i===15&&j%4===3)note('snare',2,1,.095,.1,.01);
      if(i%2===0)note(i===14&&j%2?'open':'hat',(i+j)%3-1,2,i%4?.125:.065,i%4?.28:-.27,.006*(j%3));
      if((i===3||i===11)&&part!==0&&part!==5)note('hat',1,1,.052,.18);
    }else if(i%4===2&&bar<46)note('hat',-3,1,.065,.25);
    const tune=part===4?answer[j]:melody[(bridge?16:part===1?8:0)+j];
    for(const [pos,p,len] of tune)if(i===pos){
      if(intro&&bar<4||out&&j>=6)continue;
      const soft=bridge||intro||out;
      note(soft?'plink':'chip',p,len,soft?.119:.126,.1,.008);
      if(part===4)note('keys',p-12,len,.058,-.28,.02);
    }
    if((part===2||part===4||intro&&bar<4)&&[2,6,9,14].includes(i)){
      note('plink',notes[[2,6,9,14].indexOf(i)]+12,2.3,intro?.09:.047,i>7?-.45:.45);
    }
  }
  // A filtered stereo echo only receives pitched instruments. Drum tails stay dry.
  const instruments=new WeakMap();
  function create(a,out,score){
    if(!instruments.has(a))instruments.set(a,bank(a));
    const sequence=score||{arrange,step,bars,slots:16};
    const sounds=instruments.get(a),bus=a.createGain(),filter=a.createBiquadFilter();
    filter.type='lowpass';filter.frequency.value=6700;filter.Q.value=.35;
    bus.connect(filter);filter.connect(out);
    const echo=a.createGain();
    for(const [sec,pan] of [[beat*.75,-.53],[beat, .53]]){
      const delay=a.createDelay(2),gain=a.createGain(),panner=a.createStereoPanner(),lp=a.createBiquadFilter();
      gain.gain.value=.209;delay.delayTime.value=sec;lp.frequency.value=2100;panner.pan.value=pan;
      echo.connect(delay);delay.connect(lp);lp.connect(gain);gain.connect(panner);panner.connect(bus);gain.connect(delay);
    }
    function schedule(index,time){
      sequence.arrange(index,(id,note,len,vol,pan,late)=>{
        const {base,buffer}=sounds[id];
        const source=a.createBufferSource(),env=a.createGain(),stereo=a.createStereoPanner();
        source.buffer=buffer;source.playbackRate.value=2**((note-base)/12);stereo.pan.value=pan;
        const t=time+late;
        env.gain.setValueAtTime(vol,t);env.gain.setValueAtTime(vol,t+len*.82);
        env.gain.exponentialRampToValueAtTime(.00001,t+len+(base>36?.16:.025));
        source.connect(env);env.connect(stereo);stereo.connect(bus);
        if(base>36)stereo.connect(echo);
        if(id==='tape')source.loop=true;
        source.start(t);source.stop(t+len+.19);
      });
    }
    let next=0,i=0,playing=false;
    function update(enabled){
      const now=a.currentTime;
      if(playing!==enabled){
        playing=enabled;
        bus.gain.setTargetAtTime(enabled?1:0,now,enabled?.11:.04);
        if(enabled)next=now+.036;
        else if(score)i=0;
      }
      if(!playing)return;
      if(next<now)next=now+.01;
      while(next<now+.165){schedule(i,next);next+=sequence.step;i=(i+1)%(sequence.bars*sequence.slots);}
    }
    return {schedule,update};
  }
  return {step,bars,arrange,create};
})();
if(typeof module!=='undefined')module.exports=CityRadio;
