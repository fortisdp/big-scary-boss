'use strict';

// Four original 16-bar arrangements. Chord choices, lead motifs and
// rhythms are paired per floor. Numbers in each motif are scale degrees.
const scores=[
  {bpm:112,root:38,swing:.17,changes:[0,3,1,4,0,5,1,4,3,2,5,5,1,4,0,4],
   lead:[[0,2,4,,6,,4,2],[,4,,5,,,3,],[1,,3,4,,5,,3],[,4,2,,,1,,]],
   bass:[0,,,7,12,,7,10],chop:[1,4,7],tone:'triangle'},
  {bpm:126,root:41,swing:.25,changes:[0,5,3,4,2,5,1,4,0,2,5,5,3,4,0,4],
   lead:[[4,,2,3,4,,7,],[,6,,5,4,,,],[3,2,,1,,2,,3],[4,,6,,7,,,]],
   bass:[0,,7,,12,10,,7],chop:[1,3,5,7],tone:'sine'},
  {bpm:103,root:36,swing:.08,changes:[5,3,0,4,5,3,2,4,1,2,5,5,3,4,2,4],
   lead:[[7,,6,,,4,2,],[,3,,4,5,,4,],[2,,4,,,6,,7],[6,,,4,,1,,]],
   bass:[0,,,12,,7,,12],chop:[0,3,6],tone:'triangle'},
  {bpm:132,root:40,swing:0,changes:[5,5,1,2,3,4,5,5,0,0,3,4,1,3,4,2],
   lead:[[2,5,,7,,5,4,],[,2,5,,7,9,,7],[5,,3,,1,,3,4],[,6,,4,,2,1,]],
   bass:[0,12,,0,7,,12,7],chop:[1,4,6],tone:'square'}
];
scores.push(
  {...scores[2],root:39,bpm:93,tone:'sine',lead:[[7,,5,4,,2,1,],[2,,3,,6,,4,],[5,6,7,,,4,,],[6,,4,,2,,1,]]},
  {...scores[0],root:41,bpm:137,swing:.05,lead:[[1,3,,1,4,,1,],[,4,,1,6,,5,],[5,3,1,,1,,3,],[3,5,7,,4,,2,]]},
  {...scores[3],root:35,bpm:98,tone:'triangle',lead:[[1,,4,,6,7,,],[4,,3,2,1,,,],[2,,5,4,,3,1,],[6,,4,,2,1,,]]}
);
const degree=k=>[0,2,4,5,7,9,11][k%7]+12*Math.floor(k/7);
const tuneHz=n=>440*2**((n-69)/12);
function scoreStep(audio,id,step,delay,chain,urgent){
  const s=scores[id],unit=30/s.bpm,i=step%8,bar=Math.floor(step/8)%16;
  const d=delay+(i%2?unit*s.swing:0);
  const key=s.changes[bar],root=s.root+degree(key);
  const play=(note,len,vol,at=d,kind='triangle',filter=0)=>{
    const hz=tuneHz(note);
    audio.tone(hz,hz,len*unit,vol,at,kind,filter);
  };
  // Short kick, rim, brushed hats and the occasional extra pickup.
  if(i===0||i===4||bar%2&&i===7)audio.tone(144,43,.17,.148,d);
  if(i===2||i===6){
    audio.tone(1510,610,.125,.082,d,'noise');audio.tone(290,139,.095,.056,d,'triangle');
  }
  if(i%2)audio.tone(6900,3600,i===7?.14:.065,.045,d,'noise');
  if(urgent||chain>=3)audio.tone(4430,3090,.051,.031,d+unit*.5,'noise');
  if(s.bass[i]!==undefined){
    const note=root+(s.bass[i]===10?degree(key+6)-degree(key):s.bass[i]);
    play(note,1.7,.113);play(note+12,.92,.043);
  }
  if(s.chop.includes(i)){
    [2,4,6].forEach((k,n)=>play(s.root+12+degree(k+key),id===2?2.9:1.3,.038,d+n*.014,'triangle'));
  }
  // Leave room for the character voice. On a clean run a higher part joins in.
  const melody=s.lead[bar%4][i];
  if(melody!==undefined&&(bar<8||bar%2||chain>0)){
    const note=s.root+24+degree(melody)+(bar>=8&&bar<12?12:0);
    const level=audio.speaking()?.051:.108;
    play(note,1.89,level,d,s.tone,id===3?1330:0);
    play(note+12,.66,.029,d,'sine');
    play(note,1.31,.017,d+unit*1.48,'sine');
  }
  if(chain>=2&&i%2)play(s.root+24+degree(key+[0,2,4,6][(i-1)/2]),1.32,.036,d,'sine');
  if(urgent&&i%2===0)audio.tone(228,161,.074,.085,d,'square',780);
}
