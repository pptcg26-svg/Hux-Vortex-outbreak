// Simulation uses feet as the player origin. Distances are world pixels, times are seconds.
const levels = [
  {
    name:'Dusk Valley',
    // Gap from previous ledge, surface height, width, features.
    route:[
      [0,205,215,'start'],[36,180,97],[44,161,122,'gem'],
      [45,196,128,'bat'],[49,170,84],[50,145,92],[64,199,163,'spikes'],
      [39,173,110,'gem'],[57,188,94,'bat'],[69,122,82],
      [57,156,151,'spikes'],[56,185,89,'bat'],[61,155,108,'gem'],
      [64,181,104],[58,193,200,'gate']
    ]
  },
  {
    name:'Moonlit Ruins',
    route:[
      [0,202,169,'start'],[53,175,103,'bat'],[74,143,79,'lift'],
      [85,118,105,'gem'],[95,169,137,'spikes'],[72,192,65,'slide'],
      [92,145,85,'bat'],[76,115,75],[90,172,155,'spikes'],
      [76,198,115,'gem'],[64,152,72,'lift'],[84,111,82,'bat'],
      [109,144,73,'slide'],[92,195,149,'spikes'],[79,131,100,'gem'],
      [78,161,64,'lift'],[83,137,87,'bat'],[83,190,185,'gate']
    ]
  },
  {
    name:'Storm Citadel',
    route:[
      [0,205,163,'start'],[75,166,72,'lift'],[87,141,78,'bat'],
      [90,180,152,'spikes'],[93,129,70,'slide'],[81,160,99,'gem'],
      [63,111,74,'bat'],[109,158,62,'lift'],[81,195,147,'spikes'],
      [104,141,69,'bat'],[85,108,71,'slide'],[99,156,121,'gem'],
      [78,195,160,'spikes'],[88,148,68,'lift'],[86,118,70,'bat'],
      [132,177,75,'slide'],[89,131,118,'gem'],[109,172,135,'spikes'],
      [84,125,60,'lift'],[97,162,81,'bat'],[100,195,194,'gate']
    ]
  }
];
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const cooldown=.83, maxHp=4;
const step=1/120;

class Run {
  constructor(level=0,score=0,events=()=>{}){
    this.level=level;
    this.baseScore=this.score=score;
    this.events=events;
    this.time=0;
    this.status='live';
    this.player={x:64,y:levels[level].route[0][1],facing:1,vx:0,vy:0,
      floor:0,grace:0,jumps:0,dash:0,cool:0,invincible:0,hp:maxHp,stun:0};
    this.spawn={x:this.player.x,y:this.player.y,floor:0};
    this.gems=0;
    this.queue={jump:0,dash:0};
    this.sparks=[];
    this.platforms=[];
    this.bats=[];
    this.shards=[];
    this.traps=[];
    this.hints=new Set();
    let edge=0,prevY;
    levels[level].route.forEach(([gap,y,w,kind],id)=>{
      const x=edge+gap;
      const mid=x+w/2;
      const tile={x,y,w,kind,id,ox:x,oy:y};
      this.platforms.push(tile);
      if(kind==='gem')this.shards.push({x:mid,y:y-25,id});
      if(kind==='bat')this.bats.push({x:mid,ox:mid,y:y-20,oy:y-20,range:w*.28});
      if(kind==='spikes')this.traps.push({x:mid-20,y,w:40});
      if(kind==='gate')this.gate={x:mid,y:y-38};
      if(id>0){
        // A trail of sparks describes the arc to the next island.
        for(let j=1;j<=3;j++){
          const t=j/4;
          this.sparks.push({x:edge-10+(gap+20)*t,y:prevY+(y-prevY)*t-17-Math.sin(t*Math.PI)*(gap>65||prevY-y>38?58:35)});
        }
      }
      prevY=y;
      edge=x+w;
    });
    this.width=edge;
  }
  press(key){
    if(key in this.queue)this.queue[key]=.14;
  }
  send(name,pos=this.player,extra=0){
    this.events(name,pos.x,pos.y,extra);
  }
  hurt(fall){
    const p=this.player;
    if(!fall && (p.invincible>0||p.dash>0))return;
    if(fall || p.invincible<=0)p.hp--;
    this.send('hurt');
    if(p.hp<=0){
      this.status='lost';
      return;
    }
    p.dash=0;
    p.invincible=1.45;
    if(fall){
      Object.assign(p,this.spawn,{vx:0,vy:0,stun:0,cool:0,jumps:0,facing:1});
      this.send('spawn');
    }else{
      p.stun=.15;
      p.vy=-185;
      p.vx=-p.facing*105;
      p.floor=-1;
      p.jumps=1;
      p.grace=0;
    }
  }
  update(dt,dir){
    if(this.status!=='live')return;
    this.time+=dt;
    const p=this.player, q=this.queue;
    for(const k of ['grace','cool','invincible','stun','dash'])p[k]=Math.max(0,p[k]-dt);
    // Carry the player along with moving platforms before integrating input.
    for(const tile of this.platforms){
      const dx=tile.kind==='slide'?Math.sin(this.time*1.85+tile.id)*26:0;
      const dy=tile.kind==='lift'?Math.sin(this.time*2+tile.id)*22:0;
      if(p.floor===tile.id){
        p.x+=tile.ox+dx-tile.x;
        p.y+=tile.oy+dy-tile.y;
      }
      tile.x=tile.ox+dx;
      tile.y=tile.oy+dy;
    }
    if(p.floor>=0)p.grace=.092;
    if(!p.stun && !p.dash){
      if(dir)p.facing=dir;
      const delta=dir*148-p.vx;
      p.vx+=clamp(delta,-dt*1680,dt*1680);
      if(q.dash>0 && !p.cool){
        p.dash=.15;
        p.cool=cooldown;
        p.vx=p.facing*510;
        p.vy=0;
        q.dash=0;
        this.send('dash');
      }else if(q.jump>0 && (p.grace || p.jumps<2)){
        p.jumps=p.grace?1:2;
        p.grace=0;
        p.vy=p.jumps===1?-290:-278;
        p.floor=-1;
        q.jump=0;
        this.send('jump',p,p.jumps);
      }
    }
    q.jump-=dt;
    q.dash-=dt;
    if(!p.dash){
      if(Math.abs(p.vx)>148)p.vx=dir*148;
      p.vy=Math.min(p.vy+dt*740,395);
    }
    const prev=p.y,grounded=p.floor>=0;
    p.x=clamp(p.x+p.vx*dt,7,this.width-7);
    p.y+=p.vy*dt;
    p.floor=-1;
    if(p.vy>=0){
      for(const tile of this.platforms){
        if(p.x<tile.x-5||p.x>tile.x+tile.w+5||prev>tile.y+.5||p.y<tile.y)continue;
        if(!grounded && p.vy>150)this.send('land');
        p.floor=tile.id;
        p.y=tile.y;
        p.vy=0;
        p.jumps=0;
        break;
      }
    }
    if(p.y>302){
      this.hurt(true);
      return;
    }
    for(const spike of this.traps){
      if(p.x>spike.x-3 && p.x<spike.x+spike.w+3 && p.y>spike.y-11 && p.y<=spike.y+3){
        this.hurt(false);
      }
    }
    for(const bat of this.bats){
      if(bat.dead)continue;
      bat.x=bat.ox+Math.sin(this.time*2+bat.ox)*bat.range;
      bat.y=bat.oy+Math.sin(this.time*4+bat.ox)*6;
      if(Math.abs(p.x-bat.x)>15 || p.y<bat.y-9 || p.y>bat.y+33)continue;
      const stomp = p.vy>0 && prev<=bat.y-1;
      if(p.dash || stomp){
        bat.dead=true;
        this.score+=150;
        this.send('bat',bat);
        if(stomp){p.vy=-244;p.jumps=1;p.grace=0;p.floor=-1}
      }else this.hurt(false);
    }
    if(this.status==='lost')return;
    for(const item of this.sparks){
      if(!item.taken && Math.hypot(p.x-item.x,p.y-14-item.y)<21){
        item.taken=true;
        this.score+=25;
        this.send('spark',item);
      }
    }
    for(const item of this.shards){
      if(!item.taken && Math.abs(p.x-item.x)<22 && Math.abs(p.y-14-item.y)<34){
        this.spawn={x:item.x,y:item.y+25,floor:item.id};
        item.taken=true;
        p.hp=Math.min(maxHp,p.hp+1);
        this.gems++;
        this.score+=500;
        this.send('gem',item,this.gems);
      }
    }
    if(Math.abs(p.x-this.gate.x)<25 && Math.abs(p.y-16-this.gate.y)<39){
      if(this.gems===3){
        this.status='clear';
        this.bonus=Math.max(0,90-Math.floor(this.time))*10+p.hp*100;
        this.score+=this.bonus;
        this.send('seal',this.gate);
      }else if(!this.hints.has('locked')){
        this.hints.add('locked');
        this.send('locked');
      }
    }
  }
}
if(typeof module!=='undefined')module.exports={Run,levels,step};
