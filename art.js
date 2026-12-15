// Pixel renderer. Landscape art, cached island sprites and live actors move independently.
const worlds=new Image();
worlds.src='assets/worlds.png';
const world=document.querySelector('#world'), ctx=world.getContext('2d');
const tau=2*Math.PI,round=Math.round;
const themes=[
  ['#060e2e','#0a193c','#152552','#294077','#37588d','#0a5a64','#138780','#3ecd9b','#a4f59d'],
  ['#040f22','#062031','#0e3344','#1b4d5a','#296875','#11595b','#0c968e','#33dfc4','#afffc4'],
  ['#100b28','#200f39','#351950','#502961','#694078','#502561','#933b92','#d366cf','#ffa4ed']
];
function rng(seed){
  return ()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
}
function rect(x,y,w,h,c,g=ctx){
  g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h));
}
function pixelArt(pattern,palette,x,y,g=ctx){
  pattern.forEach((row,j)=>{
    for(let i=0;i<row.length;i++){
      const color=palette[row[i]];
      if(color)rect(x+i,y+j,1,1,color,g);
    }
  });
}
function glow(x,y,size,color,g=ctx){
  const light=g.createRadialGradient(x,y,0,x,y,size);
  light.addColorStop(0,color);
  light.addColorStop(1,color.slice(0,7)+'00');
  g.fillStyle=light;g.fillRect(x-size,y-size,size*2,size*2);
}
function star(x,y,c,s=2,g=ctx){
  rect(x-s,y,2*s+1,1,c,g);
  rect(x,y-s,1,2*s+1,c,g);
  rect(x,y,1,1,'white',g);
}

// Island depth and vegetation are seeded by platform so a retry always looks the same.
function island(tile,level){
  const art=document.createElement('canvas'),g=art.getContext('2d');
  const {w,kind,id}=tile, r=rng(543+id*56+level*17),pal=themes[level];
  const rnd=n=>Math.floor(r()*n);
  const ferry=kind==='slide'||kind==='lift';
  const tall=!ferry && (kind==='start'||kind==='gate'||kind==='gem'||kind==='spikes'||id%3===1);
  const depth=tall?340:ferry?15:33;
  art.width=w+24;
  art.height=depth+105;
  g.translate(12,65);
  const box=(x,y,width,h,col)=>rect(x,y,width,h,typeof col==='number'?pal[col]:col,g);
  if(kind==='start'||kind==='gate'){
    // Ruined masonry at the edge of the path.
    for(const [x,h] of (kind==='start'?[[7,50],[31,29]]:[[w-24,62],[w-45,34]])){
      box(x,-h,14,h,0);
      for(let y=-h;y<0;y+=9){
        box(x+1,y,13,8,2);box(x+1,y,3,7,3);box(x+4,y,8,1,4);
        box(x+rnd(10),y+rnd(6),3,2,1);
      }
      box(x-2,-h,18,4,3);box(x-3,-h-1,20,2,6);
      for(let m=0;m<4;m++)box(x+rnd(14),-h,2,rnd(11),5);
    }
  }
  // Chipped basalt columns, then staggered stones.
  for(let x=0;x<w;){
    const width=Math.min(w-x,8+rnd(12));
    const h=depth+(tall?0:ferry?rnd(4):rnd(19)-Math.abs(x/w-.5)*32);
    box(x,1,width,h,0);
    for(let y=5;y<h-2;){
      const n=Math.min(h-y,6+rnd(15));
      const tint=y>25?1:2;
      box(x+1,y,width-2,n-1,tint);
      box(x+1,y,width-2,1,tint+1);
      box(x+1,y+1,2,n-3,tint+1);
      box(x+width-3,y+3,2,n-4,0);
      box(x+2+rnd(4),y+1,3,1,tint+2);
      box(x+width*.45,y+rnd(n),3,1,tint-1);
      y+=n;
    }
    x+=width;
  }
  // Fog near the base.
  if(tall){
    const fade=g.createLinearGradient(0,12,0,106);
    fade.addColorStop(0,pal[0]+'00');fade.addColorStop(1,pal[0]);
    box(0,10,w,depth-9,fade);
  }
  for(let x=1;x<w-4;x+=7+rnd(10)){
    const height=rnd(ferry?6:12);
    box(x,1,5+rnd(7),height,1);
    box(x,1,4+rnd(5),height-2,5);
  }
  box(0,1,w,5,5);
  box(0,0,w,3,7);
  box(0,0,w,1,8);
  for(let x=1;x<w-2;x+=1+rnd(4)){
    box(x,1+rnd(4),1+rnd(3),1+rnd(3),6+rnd(2));
    const ht=rnd(5);
    if(!ferry && ht>1){
      box(x,-ht+1,1,ht,7);box(x+1,-ht,1,1,8);
    }
  }
  if(ferry){
    for(let x=4;x<w-4;x+=6)box(x,7,3,2,'#5bdaed');
    box(w/2-8,4,16,9,0);
    for(let i=-3;i<=3;i++){
      const sign=kind==='slide'?1:0;
      box(w/2+(sign?4-Math.abs(i):i),8+(sign?i:Math.abs(i)-3),2,2,'#80fcff');
      box(w/2+(sign?-5+Math.abs(i):i),8+(sign?i:3-Math.abs(i)),2,2,'#80fcff');
    }
  }else{
    for(let k=0;k<w/18;k++){
      const x=rnd(w-3),length=6+rnd(40);
      box(x,3,1,length,5);
      for(let y=4;y<length;y+=4+rnd(6)){
        box(x+(y%2?0:-2),y,3,3,6);
        box(x+(y%2?2:-2),y+1,1,2,7);
      }
    }
    for(let k=0;k<w/26;k++){
      let x=rnd(w-8)+3;
      if((kind==='spikes'||kind==='gem') && Math.abs(x-w/2)<25)continue;
      const y=-4-rnd(6);
      box(x,y,1,-y,6);box(x+1,y+3,2,2,7);
      if(r()<.68){
        glow(x,y,8,'#ff93164d',g);
        box(x-1,y-1,3,3,'#ff722d');box(x,y-2,1,3,'#ffda5a');box(x-1,y-1,2,1,'#fff6a3');
      }
    }
  }
  if(kind==='start'){
    box(w-37,-25,3,25,'#381e27');
    box(w-39,-29,4,29,'#8d5436');
    box(w-48,-28,20,12,'#381e27');
    box(w-48,-29,20,11,'#ab6635');
    box(w-48,-29,20,1,'#ffb963');
    box(w-45,-24,13,2,'#fff4bc');
    for(let i=0;i<4;i++)box(w-35-i,-24-i,2,i*2+2,'#fff4bc');
  }
  return art;
}

const hood=[
  '...b..............b..',
  '..blb............blb.',
  '..bclb..........blcb.',
  '..bcclb..bbbb..blccb.',
  '..bcdclbbllllbbllcbb.',
  '..bcdclllllllcllcdbb.',
  '..bbcllccccccccclcbb.',
  '..bcllcccccccccccllb.',
  '.bclcccccdddddcccclb.',
  '.bcccccddbaaaaabdccb.',
  '.bccdcddbaaaaaaabccb.',
  'bcccdddbbaaaaaaaabbcb',
  'bccdddbbbaawwaaawwabb',
  '.bcddbbbbaaxxaaaxxab.',
  '.bdddbbbbaaxxaaaxxab.',
  '..bbddbbbaayyaaayyab.',
  '...bbbbbbbaaaaaaaab..',
  '....abbbbbbbbbbbba...',
  '....afffooooooofa....',
  '....afoooosssoofa....',
  '.....afffffffffaa....'
];
const suit=[
  '....aaaaaaa....',
  '..abcbbccbbba..',
  '.ablccbbccbcba.',
  '.accbdbbbbbdca.',
  '.abbddbgggbbba.',
  '.adafffgkgfada.',
  '.agaagggggagga.',
  '.abbabbbbbabba.',
  '..aabddbddbaa..',
  '...aaaaaaaaa...'
];
const heroColors={a:'#030621',b:'#141747',c:'#354aa4',d:'#242978',l:'#75a4ff',x:'#54f6ff',w:'#e3ffff',y:'#10b4ee',o:'#ff7820',s:'#ffcd54',f:'#c83611',g:'#864f44',k:'#ffbf58'};
function hero(p,t,trail=false){
  ctx.save();
  ctx.translate(round(p.x),round(p.y));
  ctx.scale(p.facing,1);
  const run=p.floor>=0 && Math.abs(p.vx)>15;
  const bob=p.dash?4:run?round(Math.sin(t*31)):p.floor>=0?round(Math.sin(t*4)*.6):0;
  const stride=p.floor<0?2:run?round(3*Math.sin(t*16)):0;
  if(trail)ctx.globalAlpha=.35;
  if(p.floor>=0)rect(-10,-1,20,2,'#02092375');
  for(let side of [-1,1]){
    const x=side*(4+stride)-3, y=side*stride<0?-3:0;
    rect(x,-8+bob,6,7-bob+y,'#050921');
    rect(x+1,-7+bob,4,5-bob+y,'#2e3381');
    rect(x-1,y-4,8,4,'#04071f');
    rect(x,y-4,6,2,'#804745');
    rect(x+1,y-4,4,1,'#dd895b');
  }
  ctx.translate(p.dash?3:0,bob);
  for(let i=0;i<(p.dash?36:run?26:20);i++){
    const curve=round(Math.sin(i*.32-t*8)*(i*.13)+i*(run?-.12:.21));
    rect(-6-i,-18+curve,1,4,'#d2360d');
    rect(-6-i,-18+curve,1,i>17?1:2,'#ff9f24');
    if(i>5 && i<19)rect(-6-i,-14+curve+i*.17,1,2,'#ff6518');
  }
  pixelArt(suit,heroColors,-7,-14);
  pixelArt(hood,heroColors,-10,-33);
  glow(5,-19,10,'#20efff28');
  if(!p.dash && t%4.1<.11)rect(0,-21,9,4,'#030621');
  if(p.dash)glow(0,-16,26,'#20eaff75');
  ctx.restore();
}
function batArt(b,t){
  const up=Math.sin(t*16+b.ox)>0;
  const x=round(b.x),y=round(b.y);
  glow(x,y,20,'#ff167947');
  ctx.save();
  ctx.translate(x,y);
  for(let side of [-1,1]){
    ctx.save();ctx.scale(side,1);
    for(let i=0;i<10;i++){
      const top=up?-4-Math.floor(i*.7):-3+Math.floor(i*.6);
      const len=up?11-(i%4)-Math.floor(i/2):9-i%5;
      rect(i+5,top,1,len,'#10072c');
      rect(i+5,top+1,1,len-4,'#9b287d');
      rect(i+5,top+1,1,1,'#fa5396');
    }
    ctx.restore();
  }
  pixelArt([
    '..p.........p..','..pp.......pp..','..pmpmmmmmpmp..','..pmbbbbbbbmp..',
    '.pmmbbbbbbbmmp.','.pbbbbbbbbbbbp.','pbbbaaaaaaabbbp','pbbaaaaaaaaabbp',
    'pbawwaaaaawwabp','pbaarrraaarrabp','.pbaarraarrabp.','.pbbaaaaaaabbp.',
    '..pbbawawabbp..','...ppbbbbbpp...','.....ppppp.....'
  ],{p:'#110827',b:'#462061',m:'#b83896',w:'#fff4ca',r:'#ff2356',a:'#0d0825'},-7,-8);
  ctx.restore();
}
function jewel(x,y,t){
  y+=Math.sin(t*3)*3;
  glow(x,y,30,'#ff97008a');
  for(let i=-11;i<=11;i++){
    const r=8-Math.floor(Math.abs(i)*.68);
    rect(x-r,y+i,2*r+1,1,'#ff8b12');
    rect(x-r+1,y+i,r,1,i<0?'#fff390':'#ffca24');
    rect(x,y+i,r,1,i<0?'#ffbc1c':'#ee620c');
    rect(x-r,y+i,1,1,'#fffed4');
    rect(x+r,y+i,1,1,'#ffdc50');
  }
  star(x-3,y-4,'#ffffdb',2);
  for(let i=0;i<3;i++){
    const a=t*1.6+tau*i/3;
    rect(x+Math.sin(a)*13,y+Math.cos(a)*12,2,2,'#ffeb6d');
  }
}
function vortex(x,y,t,open){
  const colors=open?['#1c60d4','#128fdc','#02d9ff','#54fff9','#edffff']:['#59366d','#7f4299','#a765c0','#e596ed','#f6d2ff'];
  glow(x,y,57,colors[2]+'87');
  ctx.beginPath();ctx.arc(x,y,30,0,tau);ctx.fillStyle='#06092b';ctx.fill();
  for(let i=0;i<7;i++){
    for(let j=0;j<62;j++){
      const a=i*tau/7+t*(open?2.8:.7)+j*.048;
      const d=10+j*.47+Math.sin(t*4+i)*1.5;
      const size=round(1+Math.sin(j/20)*8);
      rect(x+Math.cos(a)*d-size/2,y+Math.sin(a)*d-size/2,size,size,colors[Math.max(0,4-Math.floor(Math.abs(j-36)/8))]);
    }
  }
  if(!open){
    rect(x-5,y-8,10,9,'#eed3ff');rect(x-3,y-6,6,7,'#160c31');
    rect(x-7,y-2,14,10,'#eed3ff');rect(x-1,y+1,2,4,'#160c31');
  }else star(x,y,'#9affff',3+round(Math.sin(t*4)*2));
}
const gentle=matchMedia('(prefers-reduced-motion: reduce)').matches;
const sky=document.querySelector('#sky'),skyCtx=sky.getContext('2d');
sky.width=836;sky.height=470;
const rand=rng(568);
const motes=Array.from({length:128},()=>[rand(),rand(),rand()]);
function titleEffects(t){
  if(gentle)return;
  skyCtx.clearRect(0,0,836,470);
  for(const [u,v,f] of motes){
    skyCtx.globalAlpha=.5+Math.sin(t*(1+f*2)+v*100)*.45;
    if(u<.57){
      if(v<.42)star(u*836,v*390,'#80caff',f>.8?1:0,skyCtx);
    }else{
      const x=460+(u*900-t*(4+9*f))%400,y=473-(v*176+t*(6+10*f))%176;
      if(f>.9)glow(x,y,6,'#ff700088',skyCtx);
      rect(x,y,1+f,1+f,'#ffcc59',skyCtx);
    }
    if(f<.37){
      const a=v*tau-t*(.34+f),radius=90+u*112;
      const x=616+Math.cos(a)*radius,y=112+Math.sin(a)*radius*.73;
      star(x,y,'#8effff',f<.1?2:0,skyCtx);
    }
  }
  skyCtx.globalAlpha=1;
}
const fxColors={spark:'#ffda54',gem:'#ffbf14',bat:'#fa4186',hurt:'#ff3b46',jump:'#c9ffff',dash:'#3bf6ff',seal:'#63fff9',land:'#abdcff',spawn:'#81ffff'};
class Scene{
  constructor(run){
    this.tiles=run.platforms.map(tile=>island(tile,run.level));
    this.camera=0;
    this.rise=0;
    this.fx=[];
    this.ghosts=[];
    this.shake=0;
    this.flash=0;
    this.trail=0;
    this.resize();
  }
  resize(){
    const aspect=innerWidth/innerHeight;
    world.width=Math.max(312,round(288*aspect));
    world.height=round(world.width/aspect);
    ctx.imageSmoothingEnabled=false;
    this.top=round((world.height-288)*.47);
  }
  event(name,x,y,n){
    if(name==='hurt'){this.shake=gentle?0:.2;this.flash=.18}
    if(name==='spawn')this.camera=null;
    const count={jump:n===2?14:6,dash:13,land:4,spark:6,bat:25,gem:35,hurt:20,spawn:20,seal:80}[name];
    if(!count)return;
    if(name==='dash'||name==='hurt')y-=16;
    for(let i=0;i<count;i++){
      const a=Math.random()*tau, speed=20+Math.random()*65;
      const life=.22+Math.random()*(count>15?.44:.14);
      this.fx.push({x,y,dx:Math.cos(a)*speed,dy:Math.sin(a)*speed-30,color:fxColors[name],life});
    }
  }
  advance(dt,p){
    const aim=clamp(p.x-world.width*(p.facing>0?.33:.6),0,Math.max(0,this.limit-world.width));
    this.camera=this.camera===null?aim:this.camera+(aim-this.camera)*(1-Math.exp(-dt*9));
    // Follow the highest double jumps so the hood never vanishes behind the HUD.
    const rise=Math.max(0,80-p.y-this.top);
    this.rise+=(rise-this.rise)*(1-Math.exp(-dt*10));
    this.shake=Math.max(0,this.shake-dt);
    this.flash=Math.max(0,this.flash-dt);
    this.trail-=dt;
    if(p.dash>0 && this.trail<=0){
      this.ghosts.push({...p,life:.14});
      this.trail=.028;
    }
    for(const f of this.fx){
      f.life-=dt;
      f.x+=f.dx*dt;
      f.y+=f.dy*dt;
      f.dy+=180*dt;
    }
    for(const g of this.ghosts)g.life-=dt;
    this.ghosts=this.ghosts.filter(g=>g.life>0);
    this.fx=this.fx.filter(f=>f.life>0);
  }
  backdrop(level,scroll,t){
    const w=world.width,h=world.height;
    const pal=themes[level], sky=pal[0];
    rect(0,0,w,h,sky);
    const bh=Math.max(288,round(w/2.2)),bw=round(bh*2.42);
    const by=this.top+round((288-bh)*.39);
    if(worlds.naturalWidth && worlds.complete){
      ctx.drawImage(worlds,0,[1,468,936][level],1122,463,round((w-bw)*scroll),by,bw,bh);
    }
    rect(0,by,w,bh,'#02062929');
    if(by>0){
      for(const dir of [-1,1]){
        const y=dir===-1?by:by+bh;
        const fade=ctx.createLinearGradient(0,y,0,y-dir*55);
        fade.addColorStop(0,sky);fade.addColorStop(1,sky+'00');
        rect(0,dir===-1?y:y-55,w,55,fade);
      }
    }
    const shade=ctx.createLinearGradient(0,0,0,55);
    shade.addColorStop(0,'#0309299a');shade.addColorStop(1,'#03092900');
    rect(0,0,w,55,shade);
    for(const [u,v,f] of motes){
      const x=(w+u*w-this.camera*(.04+.07*f)%w)%w;
      const y=(v*h-t*(2+f*3)%h+h)%h;
      ctx.globalAlpha=.42+Math.sin(t*2+u*200)*.38;
      if(f>.92)star(x,y,'#91edff',1);
      else rect(x,y,1,1,v>.4?'#ffd481':'#cce8ff');
    }
    ctx.globalAlpha=1;
    // Silhouettes sweep past the far scenery at a slower rate than the path.
    for(let i=0;i<w/22+2;i++){
      const pos=round(this.camera*.38);
      const n=Math.floor(pos/22)+i;
      const x=i*22-22-pos%22;
      const size=22+round(50*motes[n%motes.length][0]);
      const bottom=by+bh;
      const c=pal[0]+'c9';
      if(level===0){
        rect(x,bottom-size,3,size,c);
        for(let y=0;y<size;y+=3){
          const width=round(y*.21)+y%5;
          rect(x-width,bottom-size+y,width*2+2,3,c);
        }
      }else if(n%3===1){
        const y=bottom-size+13;
        rect(x,y,14,size,pal[0]);
        rect(x-3,y,20,3,pal[0]);
        rect(x-2,y+4,18,2,pal[0]);
        rect(x+1,y+6,2,size-19,pal[1]);
        if(level===1){
          for(let v=-2;v<18;v+=3){
            const len=round(5+Math.sin(v*23+n)*4);
            rect(x+v,y-1,2,len,pal[1]);
          }
          rect(x+3,y-4,6,3,pal[0]);
        }else{
          for(let j=0;j<9;j++)rect(x-j+6,y-27+j*3,2*j+2,3,pal[0]);
          rect(x+6,y-32,1,7,pal[0]);
          if(size>34)rect(x+6,y+11,2,6,'#c35983');
        }
      }
    }
  }
  draw(run,dt){
    const w=world.width,h=world.height,t=run.time,p=run.player;
    this.limit=run.width;
    this.advance(dt,p);
    const offset=round(this.camera);
    this.backdrop(run.level,offset/Math.max(1,run.width-w),t);
    ctx.save();
    ctx.translate(-offset+round((Math.random()-.5)*this.shake*30),this.top+round(this.rise+(Math.random()-.5)*this.shake*30));
    const visible=x=>x>=offset-65 && x<=offset+w+65;
    for(const tile of run.platforms){
      if(tile.x+tile.w<offset-12||tile.x>offset+w+12)continue;
      ctx.drawImage(this.tiles[tile.id],round(tile.x)-12,round(tile.y)-65);
    }
    for(const spike of run.traps){
      if(!visible(spike.x))continue;
      for(let i=0;i<spike.w;i+=10){
        const x=spike.x+i+5;
        for(let j=0;j<5;j++){
          rect(x-j,spike.y-14+j*3,j*2+1,4,'#601845');
          rect(x-j,spike.y-14+j*3,j+1,3,'#ff3761');
          rect(x-j,spike.y-14+j*3,1,3,'#ffdacd');
        }
      }
    }
    for(const s of run.sparks){
      if(s.taken||!visible(s.x))continue;
      const y=s.y+Math.sin(t*4+s.x)*1.8;
      glow(s.x,y,10,'#ffaf1fc0');
      rect(s.x-3,y-1,7,3,'#ffb618');rect(s.x-1,y-3,3,7,'#ffb618');
      star(s.x,y,'#ffffac',2);
    }
    for(const s of run.shards){
      if(!visible(s.x))continue;
      rect(s.x-11,s.y+22,23,4,'#090c2a');
      rect(s.x-8,s.y+19,17,4,'#324880');
      rect(s.x-6,s.y+19,13,1,'#acecff');
      if(s.taken){
        glow(s.x,s.y+10,16,'#61ffd591');star(s.x,s.y+12,'#54fff4',3);
      }else jewel(s.x,s.y,t);
    }
    if(visible(run.gate.x))vortex(run.gate.x,run.gate.y,t,run.gems===3);
    for(const b of run.bats)if(!b.dead && visible(b.x))batArt(b,t);
    for(const g of this.ghosts)hero(g,t,true);
    if(p.invincible && Math.floor(t*13)%2===0)ctx.globalAlpha=.46;
    hero(p,t);
    ctx.globalAlpha=1;
    for(const f of this.fx){
      ctx.globalAlpha=Math.min(1,f.life*6);
      rect(f.x,f.y,f.life>.26?3:2,2,f.color);
    }
    ctx.globalAlpha=1;
    const behind=run.shards.find(s=>!s.taken && s.x<p.x-50);
    if(behind){
      const dx=behind.x<offset+30?offset+28:behind.x;
      const dy=behind.x<offset-14?135:behind.y-33;
      if(behind.x<offset-14)jewel(dx,dy,t);
      for(let i=0;i<=5;i++)rect(dx-18+i+Math.sin(t*7)*2,dy-i,2,1+2*i,'#ffc038');
    }
    ctx.restore();
    if(h>320){
      const fog=ctx.createLinearGradient(0,this.top+212,0,this.top+309);
      fog.addColorStop(0,'#04091c00');fog.addColorStop(1,'#04091c');
      rect(0,this.top+212,w,h,fog);
    }
    if(this.flash)rect(0,0,w,h,'rgba(255,34,60,'+this.flash+')');
  }
}
