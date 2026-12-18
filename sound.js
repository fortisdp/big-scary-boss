'use strict';

// Web Audio mixer. The sequencer schedules against the audio clock, independent of frame rate.
class OfficeAudio {
  constructor() {
    this.muted=false;
    this.ctx=null;
    this.bank={};
    this.music=true;
    this.step=0;
    this.nextBeat=0;
    this.track=-1;
  }
  start() {
    if(this.muted || !window.AudioContext) return;
    if(!this.ctx) {
      const a=this.ctx=new AudioContext();
      const bus=this.bus=a.createGain(), limiter=a.createDynamicsCompressor();
      bus.gain.value=.54;
      bus.connect(limiter);limiter.connect(a.destination);
      for(const [name,data] of Object.entries(samples)){
        const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
        a.decodeAudioData(bytes.buffer).then(buf=>this.bank[name]=buf).catch(()=>{});
      }
      this.noise=a.createBuffer(1,Math.ceil(a.sampleRate*.3),a.sampleRate);
      const noiseData=this.noise.getChannelData(0);
      for(let i=0;i<noiseData.length;i++)noiseData[i]=Math.random()*2-1;
    }
    if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});
  }
  toggle() {
    this.muted=!this.muted;
    this.start();
    if(this.ctx)this.bus.gain.setTargetAtTime(this.muted?0:.54,this.ctx.currentTime,.008);
    if(!this.muted)this.tone(590,720,.11,.15);
  }
  tone(f0,f1,len,vol,delay=0,kind='sine',resonance=0) {
    if(this.muted||!this.ctx)return;
    const a=this.ctx,t=a.currentTime+delay;
    const src=kind==='noise'?a.createBufferSource():a.createOscillator();
    let freq;
    const gain=a.createGain();
    if(kind==='noise')src.buffer=this.noise;
    else {src.type=kind;freq=src.frequency;}
    if(kind==='noise'||resonance) {
      const filter=a.createBiquadFilter();
      filter.type='bandpass';filter.Q.value=kind==='noise'?1.5:3;
      if(resonance)filter.frequency.value=resonance;
      else freq=filter.frequency;
      src.connect(filter);filter.connect(gain);
    } else src.connect(gain);
    freq.setValueAtTime(f0,t);freq.exponentialRampToValueAtTime(f1,t+len);
    gain.gain.setValueAtTime(.0001,t);
    gain.gain.exponentialRampToValueAtTime(vol,t+Math.min(.009,len*.1));
    gain.gain.exponentialRampToValueAtTime(.0001,t+len);
    gain.connect(this.bus);src.start(t);src.stop(t+len+.01);
  }
  clip(name,volume=.4,rate=1,delay=0) {
    const a=this.ctx,buffer=this.bank[name];
    if(!a||this.muted||!buffer)return false;
    const source=a.createBufferSource(),amp=a.createGain();
    source.buffer=buffer;source.playbackRate.value=rate; amp.gain.value=volume;
    if(name==='key'||name==='enter'){
      const filter=a.createBiquadFilter();
      filter.type='lowpass';filter.frequency.value=3800;
      source.connect(filter);filter.connect(amp);
    } else source.connect(amp);
    amp.connect(this.bus);source.start(a.currentTime+delay);
    return true;
  }
  key(last=false) {
    if(!this.clip(last?'enter':'key',.64,.86+.14*Math.random()))this.clip('tick',.38);
    this.tone(last?230:330,132,.073,.155,0,'triangle');
  }
  // Formant-filtered nonsense syllables over a pitched vocal hum.
  mumble(id,n=5,feeling=0,delay=0){
    const base=[104,176,144,78][id], span=feeling<0?.098:.125;
    for(let i=0;i<n;i++){
      const k=(i+id)%5,vowel=[470,780,550,380,670][k];
      const pitch=base*(1+feeling*.19+[.08,.21,0,.13,-.03][k])*(i===n-1?.83:1);
      const start=delay+i*span+(i>=5?.17:0);
      const end=pitch*(i%3===1?1.16:.76);
      const volume=feeling<0?.66:.47;
      this.tone(pitch,end,span*1.75,volume,start,'sawtooth',vowel);
      this.tone(pitch,end,span*1.3,.14,start,'square',id===3?1810:1140+vowel*.45);
      this.tone(pitch,end,span*1.5,.23,start,'triangle');
      if(id===3)this.tone(pitch*4,end*3,span,.07,start,'square');
    }
  }
  play(what,id){
    if(!this.ctx||this.muted)return;
    if(['hit','miss','bonus','fired','hired','correct'].includes(what))this.key(['hired','correct'].includes(what));
    switch(what){
      case 'miss':
        this.clip('error',.18,.88);this.mumble(id,2,-1);break;
      case 'bonus':
        this.clip('glass',.32,1.25);this.tone(1047,1051,.22,.1,.065);break;
      case 'correct':
        this.clip('confirmation',.28,1.18);this.mumble(id,3,1,.12);break;
      case 'next':
        this.clip('question',.15,1.19);this.mumble(id,4,0,.08);break;
      case 'hired':
        [392,494,587,784,988,1175,1568].forEach((f,i)=>this.tone(f,f,.41,.21,.07*i,'triangle'));
        this.mumble(id,7,1,.55);this.clip('confirmation',.41,1.1,.22);break;
      case 'fired':
        this.clip('bong',.87,.52);this.clip('drop',.48,.51,.27);
        this.tone(132,38,.29,.72,0,'triangle');this.tone(800,110,.27,.44,0,'noise');
        this.mumble(id,9,-1,.06);
        [308,280,212,154].forEach((f,i)=>this.tone(f,f*.69,.36,.23,.5+.14*i,'triangle'));break;
      case 'nerves':
        for(let i=0;i<3;i++)for(let j=0;j<2;j++)this.tone(105,52,.21,j?.25:.47,i*.49+j*.13,'triangle');
        break;
      case 'lift':
        this.clip('switch',.25,1.2);
        this.tone(784,784,.56,.18,.86);this.tone(659,659,.74,.99*.16,1.1);break;
      case 'room':
        this.clip('drop',.65,.76);this.clip('bong',.55,.85,.19);break;
      case 'dark':
        this.tone(97,34,1.6,.19,0,'sawtooth',121);
        this.tone(90,67,1.5,.37,0,'triangle');this.clip('error',.14,.55,.42);break;
      case 'hello':
        this.clip('switch',.34,1.3);this.mumble(id,10,0,.11);break;
      case 'work':
        this.mumble(id,9,1);break;
    }
  }
  // Original 8-bar chiptune. A syncopated bass, answering melody and brushed noise kit.
  sequence(id){
    const a=this.ctx;
    if(!a||this.muted||!this.music||id<0||a.state!=='running'){
      if(id<0)this.track=-1;
      return;
    }
    if(this.track!==id){this.step=0;this.track=id;this.nextBeat=a.currentTime+.03;}
    if(this.nextBeat<a.currentTime)this.nextBeat=a.currentTime;
    const beat=30/[98,108,113,121][id], transpose=[0,5,2,-2][id];
    const freq=n=>440*2**((n+transpose-69)/12);
    const roots=[38,43,36,41,34,35,40,33];
    const tune=[
      [69,0,72,0,0,69,65,0],[67,0,0,65,62,0,0,0],
      [64,0,67,69,0,0,67,0],[65,0,0,0,0,0,0,0],
      [0,65,69,0,72,0,74,0],[0,71,0,69,65,0,0,0],
      [64,67,0,0,62,0,64,0],[61,0,0,64,0,0,0,0]
    ];
    while(this.nextBeat<a.currentTime+.115){
      const i=this.step%8,bar=Math.floor(this.step/8)%8,cycle=Math.floor(this.step/64)%2;
      const d=this.nextBeat-a.currentTime+(i%2?.024:0),root=roots[bar];
      if([0,3,4,6].includes(i)) {
        const bass=freq(root+[0,0,0,7,12,0,7][i]);
        this.tone(bass,bass,beat*1.64,.115,d,'triangle');
      }
      if(i===0||i===4)this.tone(115,41,.145,.092,d);
      if(i===2||i===6)this.tone(1880,770,.148,.048,d,'noise');
      if(i%2)this.tone(7100,4200,.077,.032,d,'noise');
      if(i===1||i===5){
        for(const offset of [12,bar===0||bar===6?15:16,19]){
          const f=freq(root+offset);
          this.tone(f,f,beat,.032,d,'triangle');
        }
      }
      const note=tune[bar][i];
      if(note&&(!cycle||bar%2===0)){
        const f=freq(note-(cycle?12:0));
        this.tone(f,f,beat*1.53,.032,d,'square',1400);
        this.tone(f,f,beat*1.64,.053,d,'triangle');
        this.tone(f,f,beat*1.15,.012,d+beat*.73,'triangle');
      }
      this.nextBeat+=beat;this.step++;
    }
  }
}
