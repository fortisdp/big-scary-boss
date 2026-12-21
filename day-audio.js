'use strict';

// All cues run off the film clock. Cutting a shot cancels its local bus,
// including the tail of the stamp, footsteps and rain.
const DayAudio=(()=>{
  let bus,music,score,rain,engine,previous=-1,shot=0;
  function fade(gain){
    if(gain)gain.gain.setTargetAtTime(0,audio.ctx.currentTime,.009);
  }
  function stopBed(bed){
    if(!bed)return;
    fade(bed.gain);bed.src.stop(audio.ctx.currentTime+.07);
  }
  function stop(next=0){
    audio.stopVoice();fade(bus);fade(music);bus=music=null;
    if(next<1||next>5){score?.stop();score=null;}
    if(next<15||next>21){stopBed(rain);rain=null;}
    if(next!==1&&next!==2){stopBed(engine);engine=null;}
    previous=-1;shot=next;
  }
  function bed(noise){
    const a=audio.ctx,src=noise?a.createBufferSource():a.createOscillator();
    const gain=a.createGain(),filter=a.createBiquadFilter();
    if(noise){
      const wave=a.createBuffer(1,a.sampleRate*2,a.sampleRate);
      const d=wave.getChannelData(0);
      for(let j=0;j<d.length;j++)d[j]=Math.random()*2-1;
      src.buffer=wave;src.loop=true;filter.type='bandpass';filter.frequency.value=2430;filter.Q.value=.51;
    }else{
      src.type='triangle';src.frequency.value=61;filter.frequency.value=225;
    }
    gain.gain.value=0;src.connect(filter);filter.connect(gain);gain.connect(audio.effects);src.start();
    return {src,gain};
  }
  function note(f,end,len,volume,kind='sine',song=false){
    const a=audio.ctx,now=a.currentTime,amp=a.createGain();
    const noise=kind==='noise',src=noise?a.createBufferSource():a.createOscillator();
    const pitch=noise?a.createBiquadFilter():src;
    if(noise){
      src.buffer=audio.noise;src.connect(pitch);pitch.type='bandpass';pitch.Q.value=1.1;
    }else src.type=kind;
    pitch.connect(amp);
    pitch.frequency.setValueAtTime(f,now);
    pitch.frequency.exponentialRampToValueAtTime(end,now+len);
    amp.gain.setValueAtTime(.0001,now);
    amp.gain.exponentialRampToValueAtTime(volume,now+.012);
    amp.gain.exponentialRampToValueAtTime(.0001,now+len);
    amp.connect(song?music:bus);src.start();src.stop(now+len+.02);
  }
  function update(n,t){
    if(shot!==n)stop(n);
    const a=audio.ctx;
    if(!a||audio.muted||a.state!=='running')return;
    if(!bus){
      bus=a.createGain();bus.connect(audio.effects);
      music=a.createGain();music.connect(audio.songs);
      if(n<=5&&!score){
        score=OpeningScore.create(a,audio.songs,audio.effects);
        score.start(false);
      }
      if(n===1||n===2)engine??=bed(false);
      if(n>=15&&n<=21){
        rain??=bed(true);
        rain.gain.gain.setTargetAtTime(n<17?.125:.036,a.currentTime,.22);
      }
    }
    if(engine){
      engine.gain.gain.setTargetAtTime(.098,a.currentTime,.16);
      engine.src.frequency.setTargetAtTime(58+Math.sin(t/137)*2+t*.002,a.currentTime,.06);
    }
    score?.update();
    const cue=ms=>previous<ms&&t>=ms;
    const repeat=ms=>Math.floor(previous/ms)!==Math.floor(t/ms);
    const hit=(vol=.32)=>{note(149,40,.46,vol);note(1600,110,.15,vol,'noise');};
    if(cue(240)&&n!==9){
      const {speaker,text}=DayStory.shots[n-1];
      const syllables=Math.min(9,Math.ceil(text.length/4));
      if(speaker==='BIG SCARY BOSS')audio.mumble(0,syllables,n===25?0:-1);
      if(speaker==='КАНДИДАТ')audio.mumble(8,syllables,-1);
      if(speaker==='МАСТЕР ЛИ')audio.mentor(syllables,true);
    }
    if(n===2&&cue(1580))hit(.16);
    if([2,3,12].includes(n)&&repeat(n===3?207:n===12?340:623)){
      note(1730,1090,.048,.092,'triangle');note(4100,1720,.046,.08,'noise');
    }
    if(n===4&&t<1950){
      if(repeat(194))hit(.14);
      if(t>550&&repeat(137))note(2230,570,.16,.14,'noise');
    }
    if(n===5&&t<2590&&repeat(1010))for(const f of [392,785,1172])note(f,f*.997,1.7,.096);
    if(n===6){
      if(cue(350)||cue(640))note(226,91,.17,.19,'triangle');
      if(cue(1520)){note(349,167,.8,.061,'sawtooth');note(647,337,.79,.038);}
    }
    if(n===7&&cue(115))note(54,37,2.6,.24,'triangle');
    if(n===8&&cue(90))hit();
    if(n===10&&t<2520&&t%820<331&&repeat(129))note(3430,3940,.069,.043);
    if(n===11&&cue(562)){note(2800,470,.19,.39,'noise');hit(.19);}
    if(n===13&&cue(925))hit(.53);
    if(n===14){
      if(cue(26))note(522,1850,.6,.12);
      if(cue(1610))hit(.47);
    }
    if(n===15)[[51,293.66],[88,440],[140,523.25],[853,659.25],[1640,587.33],[2530,440],[3020,392],[4110,329.63]].forEach(([start,f])=>{
      if(cue(start)){note(f,f,2.52,.13,'sine',true);note(f*2.003,f*2,.81,.045,'triangle',true);}
    });
    if(n===16&&(cue(1790)||cue(2110)))note(1318,1317,1.1,.105);
    if(n===18&&t>1460&&t<3110&&repeat(93)){
      const pitch=400+t*.21+Math.sin(t/37)*128;
      note(pitch,pitch*1.59,.099,.067);note(1700,620,.24,.11,'noise');
    }
    if(n===20&&cue(75))for(const f of [261.63,329.63,392,493.88])note(f,f,2.9,.069,'sine',true);
    if(n===21&&(cue(801)||cue(1170)||cue(1490)))note(790,4400,.27,.184,'noise');
    if(n===22)[587,880,1175,1480].forEach((f,i)=>{if(cue(1830+i*179))note(f,f,1,.094);});
    if(n===24&&t<2390&&repeat(440))hit(.113);
    previous=t;
  }
  return {update,stop};
})();
