'use strict';

// Web Audio mixer. The sequencer schedules against the audio clock, independent of frame rate.
class OfficeAudio {
  constructor() {
    this.muted=false;
    this.ctx=null;
    this.bank={};
    this.music=true;
    this.musicVolume=7;this.effectVolume=8;
    this.step=0;
    this.nextBeat=0;
    this.track=-1;
  }
  start(resume=true) {
    if(this.muted || !window.AudioContext) return;
    if(!this.ctx) {
      const a=this.ctx=new AudioContext();
      const bus=this.bus=a.createGain(), limiter=a.createDynamicsCompressor();
      bus.gain.value=.54;
      this.effects=a.createGain();this.effects.connect(bus);
      this.songs=a.createGain();this.songs.connect(bus);this.mix();
      bus.connect(limiter);limiter.connect(a.destination);
      for(const [name,data] of Object.entries(samples)){
        const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
        a.decodeAudioData(bytes.buffer).then(buf=>this.bank[name]=buf).catch(()=>{});
      }
      this.noise=a.createBuffer(1,Math.ceil(a.sampleRate*.3),a.sampleRate);
      const noiseData=this.noise.getChannelData(0);
      for(let i=0;i<noiseData.length;i++)noiseData[i]=Math.random()*2-1;
    }
    if(resume&&this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});
  }
  mix(){
    if(!this.ctx)return;
    const t=this.ctx.currentTime;
    this.effects.gain.setTargetAtTime(this.effectVolume/8,t,.012);
    this.songs.gain.setTargetAtTime(this.music?this.musicVolume/8:0,t,.025);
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
    if(len>.22&&kind!=='noise')gain.gain.exponentialRampToValueAtTime(vol*.34,t+len*.41);
    gain.gain.exponentialRampToValueAtTime(.0001,t+len);
    gain.connect(this.scoring?this.songs:this.effects);src.start(t);src.stop(t+len+.01);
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
    amp.connect(this.effects);source.start(a.currentTime+delay);
    return true;
  }
  key(last=false) {
    if(!this.clip(last?'enter':'key',.64,.86+.14*Math.random()))this.clip('tick',.38);
    this.tone(last?230:330,132,.073,.155,0,'triangle');
  }
  reward(major=false){
    if(!this.ctx||this.muted||!this.effectVolume)return;
    const notes=major?[392,494,587,784,988]:[587,784];
    notes.forEach((f,i)=>{
      const offset=i*(major?.085:.064);
      this.tone(f,f,major?.51:.27,major?.115:.082,offset);
      this.tone(f*2.004,f*2,.135,.031,offset+.006);
    });
  }
  purr(){
    if(!this.ctx||this.muted||!this.effectVolume||!this.bank.purr)return;
    this.stopPurr();
    const a=this.ctx,source=a.createBufferSource(),gain=a.createGain();
    source.buffer=this.bank.purr;source.connect(gain);gain.connect(this.effects);
    this.cat={source,gain};
    source.onended=()=>{if(this.cat?.source===source)this.cat=null;};
    source.start();
  }
  stopPurr(){
    if(!this.cat)return;
    const now=this.ctx.currentTime;
    this.cat.gain.gain.setTargetAtTime(0,now,.012);
    this.cat.source.stop(now+.07);this.cat=null;
  }
  stopVoice(){
    if(this.voice){
      this.voice.source.stop();
      this.voice=null;
    }
  }
  speaking(){
    if(!this.voice||this.muted)return false;
    const age=this.ctx.currentTime-this.voice.start;
    return this.voice.beats.some(({start,len})=>age>start+.018&&age<start+len*.81);
  }
  mumble(id,n=5,feeling=0,delay=0){
    if(this.muted||!this.ctx)return;
    this.stopVoice();
    const a=this.ctx,source=a.createBufferSource(),gain=a.createGain();
    const {buffer,beats}=babble(a,id,n,feeling,1+Math.floor(Math.random()*100000));
    source.buffer=buffer;source.connect(gain);gain.connect(this.effects);
    gain.gain.value=feeling<0?.34:.265;
    const start=a.currentTime+delay;
    this.voice={source,beats,start};
    source.onended=()=>{if(this.voice?.source===source)this.voice=null;};
    source.start(start);
  }
  flourish(){
    [659,831,988,1319,1661].forEach((f,i)=>{
      this.tone(f,f,.34,.118,.046*i,'triangle');
      this.tone(f*2,f*2,.12,.029,.046*i);
    });
    for(let i=0;i<7;i++)this.tone(1560,690,.145,.063,.23+i*.073,'noise');
  }
  play(what,id,perfect=false){
    if(!this.ctx||this.muted)return;
    if(['nerves','dark','hello','work','next'].includes(what))this.stopVoice();
    if(perfect)this.flourish();
    if(['hit','miss','bonus','fired','hired','correct'].includes(what))this.key(['hired','correct'].includes(what));
    if(id>=4&&['miss','correct','hired','fired','timeout'].includes(what)){
      const good=what==='correct'||what==='hired';
      if(id===4)[740,988,1480].forEach((f,i)=>this.tone(f,good?f*1.1:f*.72,.3,.09,i*.07));
      if(id===5)this.tone(good?1320:115,good?1310:46,.29,.26,0,good?'sine':'triangle');
      if(id===6)this.tone(good?1900:520,good?2100:120,.4,.13,.02,good?'sine':'noise');
    }
    switch(what){
      case 'tick':
        this.tone(620,510,.085,.15);break;
      case 'timeout':
        this.tone(276,83,.42,.3,0,'triangle');this.mumble(id,3,-1,.09);break;
      case 'miss':
        this.tone(135,51,.17,.29,.17,'triangle');
        this.clip('error',.18,.88);this.mumble(id,2,-1);break;
      case 'bonus':
        this.reward();break;
      case 'correct':
        if(!perfect)this.reward();this.mumble(id,3,1,.12);break;
      case 'next':
        this.clip('question',.15,1.19);this.mumble(id,4,0,.08);break;
      case 'hired':
        [392,494,587,784,988,1175,1568].forEach((f,i)=>this.tone(f,f,.41,.21,.07*i,'triangle'));
        this.mumble(id,7,1,.55);this.clip('confirmation',.41,1.1,.22);break;
      case 'fired':
        this.clip('bong',.87,.52);this.clip('drop',.48,.51,.27);
        this.tone(132,38,.29,.72,0,'triangle');this.tone(800,110,.27,.44,0,'noise');
        this.mumble(id,7,-1,.22);this.tone(125,41,.27,.5,.175,'triangle');this.tone(250,1050,.18,.25,.37,'noise');
        [308,280,212,154].forEach((f,i)=>this.tone(f,f*.69,.36,.23,.5+.14*i,'triangle'));break;
      case 'nerves':
        for(let i=0;i<3;i++)for(let j=0;j<2;j++)this.tone(105,52,.21,j?.25:.47,i*.49+j*.13,'triangle');
        break;
      case 'dark':
        this.tone(97,34,1.2,.19,0,'sawtooth',121);
        this.tone(90,67,1.2,.37,0,'triangle');this.clip('error',.14,.55,.42);break;
      case 'hello':
        this.clip('switch',.34,1.3);this.mumble(id,9,0,.11);break;
      case 'work':
        this.mumble(id,8,1);break;
    }
  }
  cityMusic(active){
    const ready=active&&this.ctx?.state==='running'&&!this.muted&&this.music&&this.musicVolume>0;
    if(ready&&!this.radio)this.radio=CityRadio.create(this.ctx,this.songs);
    this.radio?.update(!!ready);
  }
  mentor(count=3,pleased=false){
    this.mumble(7,count,pleased?1:0,.06);
  }
  practiceMusic(id){
    if(id>=0&&this.ctx?.state==='running'&&!this.muted&&this.music&&this.musicVolume>0){
      this.labs??=[];
      this.labs[id]??=CityRadio.create(this.ctx,this.songs,PracticeMusic[id]);
    }else id=-1;
    this.labs?.forEach((track,i)=>track.update(i===id));
  }
  // Steady rain behind a window. It follows the effects volume, so it can play without music.
  rain(active){
    const a=this.ctx,on=active&&a?.state==='running'&&!this.muted;
    if(on&&!this.shower){
      const n=a.sampleRate*3,buffer=a.createBuffer(1,n,a.sampleRate),data=buffer.getChannelData(0);
      let low=0;
      for(let i=0;i<n;i++){
        low+=.055*(Math.random()*2-1-low);
        const drop=Math.random()<.0009?.45*(Math.random()*2-1):0;
        // The two ends fade into silence together, so the loop has no click.
        data[i]=(low*1.7+drop+.1*(Math.random()*2-1))*Math.min(1,i/900,(n-i)/900);
      }
      const source=a.createBufferSource(),tone=a.createBiquadFilter(),gain=a.createGain();
      source.buffer=buffer;source.loop=true;tone.type='lowpass';tone.frequency.value=2300;gain.gain.value=0;
      source.connect(tone);tone.connect(gain);gain.connect(this.effects);source.start();
      this.shower=gain;
    }
    if(this.shower&&this.raining!==on){
      this.raining=on;this.shower.gain.setTargetAtTime(on?.16:0,a.currentTime,on?.7:.12);
    }
  }
  studyMusic(active,checking){
    const play=!!(active&&this.ctx?.state==='running'&&!this.muted&&this.music&&this.musicVolume>0);
    if(play&&!checking&&!this.reading)this.reading=CityRadio.create(this.ctx,this.songs,TeaRoomMusic);
    if(play&&checking&&!this.tea)this.tea=CityRadio.create(this.ctx,this.songs,TeaMusic);
    this.reading?.update(play&&!checking);
    this.tea?.update(play&&checking);
  }
  sequence(id,chain=0,urgent=false){
    const a=this.ctx;
    if(!a||this.muted||!this.music||id<0||a.state!=='running'){
      if(id<0)this.track=-1;
      return;
    }
    if(this.track!==id){this.step=0;this.track=id;this.nextBeat=a.currentTime+.03;}
    if(this.nextBeat<a.currentTime)this.nextBeat=a.currentTime;
    while(this.nextBeat<a.currentTime+.105){
      this.scoring=true;
      scoreStep(this,id,this.step,this.nextBeat-a.currentTime,chain,urgent);
      this.scoring=false;
      this.nextBeat+=30/scores[id].bpm;
      this.step++;
    }
  }
}
