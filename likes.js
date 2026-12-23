'use strict';

// Rules of the like-catching mini-game. Positions are map pixels, time is in seconds.
// Everything falls onto the rim of the basket at a planned moment, so a round can be
// checked before it is played: a careful player always has a way to take every like.
const LikeRules=(()=>{
  const reach={like:31,heart:31,tea:31,dislike:20};
  const worth={like:10,heart:50};
  const lives=3,wave=22,edge=36;
  const pace=width=>Math.max(330,width*1.1);
  // One wave is one post in the feed. Each next one falls faster and closer together.
  const fall=k=>Math.max(1.3,2.75*.9**k);
  const gap=k=>Math.max(.34,.8*.9**k);
  const factor=combo=>Math.min(4,1+Math.floor(combo/10));

  // Places the basket can be in at the moment of the last planned item.
  function follow(zones,seconds,speed,width,batch,slack=0){
    let next=zones.map(([a,b])=>[Math.max(edge,a-speed*seconds),Math.min(width-edge,b+speed*seconds)]);
    for(const {kind,x} of batch){
      const r=reach[kind];
      if(kind==='dislike')next=next.flatMap(([a,b])=>[[a,Math.min(b,x-r-slack)],[Math.max(a,x+r+slack),b]]);
      else next=next.map(([a,b])=>[Math.max(a,x-r+slack),Math.min(b,x+r-slack)]);
    }
    next=next.filter(([a,b])=>b>=a).sort((p,q)=>p[0]-q[0]);
    return next.reduce((list,[a,b])=>{
      const last=list.at(-1);
      if(last&&a<=last[1])last[1]=Math.max(last[1],b);else list.push([a,b]);
      return list;
    },[]);
  }

  class Round{
    constructor(width,random=Math.random){
      Object.assign(this,{width,random,time:0,x:width/2,v:0,target:null,direction:0,
        lives,score:0,combo:0,best:0,caught:0,missed:0,wave:0,over:false});
      this.speed=pace(width);
      this.items=[];this.events=[];
      this.at=fall(0)+.35;this.zones=[[this.x,this.x]];this.last=this.x;
      this.checked=0;this.heartAt=13;this.teaAt=24;this.warm=5;
    }
    spot(){return 20+this.random()*(this.width-40);}
    // Adds a batch that lands at one moment, unless it would leave no way out.
    // The plan counts on two thirds of the real speed and on a margin at both sides.
    add(delay,batch){
      const at=this.at+delay;
      if(batch.some(({x})=>x<16||x>this.width-16))return false;
      const next=follow(this.zones,at-this.checked,this.speed*.64,this.width,batch,6);
      if(next.reduce((sum,[a,b])=>sum+b-a,0)<7)return false;
      this.zones=next;this.checked=this.at=at;
      const time=fall(Math.floor(at/wave));
      for(const item of batch){
        this.items.push({...item,at,fall:time});
        if(item.kind!=='dislike')this.last=item.x;
      }
      return true;
    }
    attempt(make,tries=14){
      for(let i=0;i<tries;i++)if(this.add(...make()))return true;
      return false;
    }
    plan(){
      const k=Math.floor(this.at/wave),r=this.random,d=gap(k);
      // A short pause at every change of the post.
      if(Math.floor((this.at+d)/wave)>k){this.at=(k+1)*wave+.9;return;}
      const like=()=>[d,[{kind:'like',x:this.spot()}]];
      if(this.warm>0){this.warm--;if(this.attempt(like))return;}
      if(this.at>=this.heartAt){this.heartAt=this.at+15+r()*6;if(this.attempt(()=>[d,[{kind:'heart',x:this.spot()}]]))return;}
      if(this.at>=this.teaAt&&this.lives<lives){this.teaAt=this.at+24;if(this.attempt(()=>[d,[{kind:'tea',x:this.spot()}]]))return;}
      const bad=Math.min(.6,.3+.06*k),dice=r();
      const near=()=>this.last+(r()-.5)*90;
      if(dice<bad){
        const crowd=k>0&&r()<Math.min(.6,.15*k)?2+(k>3&&r()<.4?1:0):1;
        if(crowd===1&&r()<.45){
          // A like and a dislike side by side.
          if(this.attempt(()=>{const x=this.spot(),s=r()<.5?-1:1;return [d,[{kind:'like',x},{kind:'dislike',x:x+s*(62+r()*50)}]];}))return;
        }
        if(this.attempt(()=>{
          const x=near(),step=48+r()*26,s=r()<.5?-1:1;
          return [d*.8,Array.from({length:crowd},(_,i)=>({kind:'dislike',x:x+s*i*step}))];
        }))return;
      }else if(dice>.72){
        // A trail of likes that leads across the stage.
        const count=3+Math.floor(r()*3),step=(r()<.5?-1:1)*(14+r()*30);
        let n=0;
        for(let i=0;i<count;i++)if(this.add(i?d*.5:d,[{kind:'like',x:i?this.last+step:this.last+step*2}]))n++;
        if(n)return;
      }
      if(!this.attempt(like))this.at+=.2;
    }
    tell(type,item={}){this.events.push({...item,type});}
    land(item){
      const {kind}=item,off=item.x-this.x;
      item.landed=true;
      if(Math.abs(off)>reach[kind]){
        if(kind==='dislike'){this.tell('dodge',item);return;}
        if(kind==='like'){this.missed++;this.combo=0;}
        this.tell('miss',item);return;
      }
      item.caught=true;
      if(kind==='dislike'){
        this.lives--;this.combo=0;this.over=!this.lives;
        this.tell('hurt',item);
        if(this.over)this.tell('over');
        return;
      }
      if(kind==='tea'){this.lives=Math.min(lives,this.lives+1);this.tell('tea',item);return;}
      const points=worth[kind]*factor(this.combo);
      this.score+=points;
      if(kind==='like'){
        this.caught++;this.combo++;this.best=Math.max(this.best,this.combo);
      }
      this.tell(kind,{...item,points});
    }
    move(dt){
      const goal=this.direction?this.x+this.direction*this.speed:this.target??this.x;
      const wish=Math.max(-this.speed,Math.min(this.speed,(goal-this.x)/dt));
      // The first step takes a moment, stopping is instant.
      const push=this.speed*dt/.05;
      this.v=wish*this.v<0||Math.abs(wish)>Math.abs(this.v)?
        this.v+Math.max(-push,Math.min(push,wish-this.v)):wish;
      const x=Math.max(edge,Math.min(this.width-edge,this.x+this.v*dt));
      if(x!==this.x+this.v*dt)this.v=0;
      this.x=x;
    }
    tick(seconds){
      for(let left=seconds;left>0&&!this.over;left-=1/60){
        const dt=Math.min(left,1/60);
        this.time+=dt;
        while(this.at-3<this.time)this.plan();
        this.move(dt);
        for(const item of this.items)if(!item.landed&&item.at<=this.time&&!this.over)this.land(item);
        this.items=this.items.filter(i=>!i.caught&&this.time<i.at+.6);
        const now=Math.floor(this.time/wave);
        if(now>this.wave){this.wave=now;this.tell('wave');}
      }
    }
    get factor(){return factor(this.combo);}
    // Share of the likes that reached the basket.
    get share(){const all=this.caught+this.missed;return all?Math.round(100*this.caught/all):0;}
    drain(){return this.events.splice(0);}
  }
  // Only a plain positive integer is accepted as a stored record.
  const record=value=>Number.isSafeInteger(value)&&value>0?value:0;
  return {Round,reach,lives,wave,edge,pace,fall,gap,factor,follow,record};
})();
if(typeof module!=='undefined')module.exports=LikeRules;
