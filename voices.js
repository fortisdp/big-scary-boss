'use strict';

// Mouth shapes, from a closed hum through rounded and open vowels.
// Each pair of resonances moves continuously during a syllable.
const vowels=[[310,880],[410,1040],[740,1260],[485,1890],[350,2210],[600,1540]];
const voices=[
  {pitch:114,size:.89,pace:1.16,syllables:[0,1,2,1,5,0,2],rise:1.17},
  {pitch:232,size:1.26,pace:.91,syllables:[3,4,2,4,1,2,0],rise:1.46},
  {pitch:185,size:1.09,pace:.98,syllables:[5,3,2,0,4,1,3],rise:1.26},
  {pitch:136,size:.97,pace:.85,syllables:[1,4,0,3,1,5,2],rise:1.12},
  {pitch:198,size:1.04,pace:1.18,syllables:[2,1,4,0,5,3,1],rise:1.41},
  {pitch:89,size:.81,pace:.79,syllables:[0,2,0,1,1,2,1],rise:1.25},
  {pitch:125,size:.93,pace:1.36,syllables:[4,3,5,1,0,3,1],rise:1.07},
  // Master Li draws out the closed, humming sounds between vowels.
  {pitch:146,size:.94,pace:1.29,syllables:[0,1,5,0,3,1,0],rise:1.16},
  // The applicant rehearses under his breath in the lift.
  {pitch:171,size:1.07,pace:.94,syllables:[0,4,3,0,1,5,0],rise:1.26}
];

// Soft, uneven glottal pulses alternate with the inhale and exhale.
// A little filtered air keeps the low rumble audible on phone speakers.
function catPurr(context){
  const rate=24000,sound=context.createBuffer(1,rate*3.8,rate);
  const data=sound.getChannelData(0),random=rng(7482),tau=Math.PI*2;
  let phase=1,age=0,level=1,air=0,pitch=1,trill=0;
  for(let i=0;i<data.length;i++){
    const t=i/rate,breath=Math.sin(tau*(.83*t+.03*Math.sin(6*t)));
    phase+=(25+1.4*breath+.6*Math.sin(8*t))/rate;
    if(phase>=1){
      phase--;age=0;
      level=.76+.24*random();
      pitch=1+.045*breath+.09*(random()-.5);
    }
    const v=tau*age*pitch;
    const voice=Math.sin(v*109)+.49*Math.sin(v*196)+.26*Math.sin(v*317);
    air=.82*air+.18*(2*random()-1);
    // A short, rising "mrr" fades into the much lower purr.
    trill+=tau*(259+99*Math.sin(Math.min(1,t/.42)*Math.PI)+10*Math.sin(t*62)+9*breath)/rate;
    const hum=Math.sin(trill)+.38*Math.sin(2*trill+.4)+.23*Math.sin(3*trill)+.14*Math.sin(4*trill);
    const greeting=Math.max(0,Math.min(1,t/.085,(.52-t)/.36));
    const envelope=Math.min(1,t/.18,(3.8-t)/.68)*(.14+.86*Math.abs(breath));
    const pulse=level*Math.exp(-age*82);
    data[i]=envelope*(pulse*voice*.34+(.08+.24*pulse)*air)+greeting*hum*(.032+.075*pulse);
    age+=1/rate;
  }
  return sound;
}

// A short voiced pulse drives three damped resonators. Nasal onsets,
// breath, pitch bends and little rests make a phrase instead of a beep.
function babble(context,id,count,feeling,seed){
  const voice=voices[id], random=rng(seed), rate=24000;
  const angry=feeling<0,happy=feeling>0;
  const beats=[];
  let end=0;
  const first=Math.floor(random()*7);
  for(let i=0;i<count;i++){
    const last=i===count-1;
    const len=voice.pace*(.085+random()*.087+(last?.079:0))*(angry?.89:1);
    const f=voice.pitch*(.92+random()*.16)*(angry?1.25:happy?1.18:1);
    const pitch=f*(last?(happy?1.24:.92):i%3===0?1.11:1);
    const target=last?(happy?voice.rise:.69):i%2?voice.rise:.88;
    const shape=voice.syllables[(first+i)%7];
    beats.push({start:end,len,pitch,target,shape,air:random()>.76});
    end+=len+(i%4===2?.094:.009);
  }
  const buffer=context.createBuffer(1,Math.ceil((end+.04)*rate),rate);
  const data=buffer.getChannelData(0);
  const turn=2*Math.PI/rate;
  for(const {start,len,pitch,target,shape,air} of beats){
    const offset=round(start*rate),n=round(len*rate);
    const [a,b]=vowels[shape];
    const resonators=[90,140,230].map(band=>({r:Math.exp(-Math.PI*band/rate),prev:0,prev2:0}));
    let phase=0;
    for(let j=0;j<n;j++){
      const u=j/n;
      const openness=pulse(u,.02,.28,.82,1);
      const env=pulse(u,0,.16,.63,1);
      const bend=1+(target-1)*u+Math.sin(u*Math.PI)*.12;
      let f=pitch*bend+Math.sin(turn*j*21)*(angry?6:2);
      if(id===3)f=round(f/26)*26;
      phase=(phase+f/rate)%1;
      const breath=(random()-.5)*(air&&u<.22?.55:.048);
      const glottis=phase<.35?Math.sin(phase*Math.PI/.35)-.22:-.22;
      const input=glottis+breath;
      let value=Math.sin(phase*Math.PI*2)*(.17-.08*openness);
      for(let k=0;k<3;k++){
        const filter=resonators[k],r=filter.r;
        const hz=(k===0?260+(a-260)*openness:k===1?1160+(b-1160)*openness:2700)*voice.size;
        const sample=2*r*Math.cos(hz*turn)*filter.prev-r*r*filter.prev2+(1-r)*input;
        filter.prev2=filter.prev;filter.prev=sample;
        value+=sample*(k===0?1.9:k===1?2.35:1.55);
      }
      if(id===3)value=round(value*23)/23*(.69+.31*Math.sin(turn*j*62));
      if(id===1)value+=.044*Math.sin(phase*4*Math.PI+Math.sin(turn*j*29));
      data[offset+j]=env*Math.tanh(value*.57);
    }
  }
  return {buffer,beats};
}
