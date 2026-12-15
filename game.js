'use strict';
const $=selector=>document.querySelector(selector);
const panel=$('#panel'),title=$('#title'),play=$('#play'),notice=$('#notice');
let mode='menu', run, scene, carry=0, remaining=0, best=0, sound=true;
try{
  best=Number(localStorage.getItem('hux.best'))||0;
  sound=localStorage.getItem('hux.sound')!=='off';
}catch{}
function save(key,value){
  try{localStorage.setItem('hux.'+key,value)}catch{}
}
let audio,beat=0;
function unlock(){
  if(!sound)return;
  try{
    audio??=new AudioContext();
    if(audio.state==='suspended')audio.resume();
  }catch{}
}
function tone(freq,duration=.12,delay=0,wave='triangle',end=freq,volume=.11){
  if(!sound||!audio)return;
  const start=audio.currentTime+delay,osc=audio.createOscillator(),gain=audio.createGain();
  osc.type=wave;
  osc.frequency.setValueAtTime(freq,start);
  osc.frequency.exponentialRampToValueAtTime(end,start+duration);
  gain.gain.setValueAtTime(.0001,start);
  gain.gain.exponentialRampToValueAtTime(volume,start+.008);
  gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
  osc.connect(gain).connect(audio.destination);
  osc.start(start);osc.stop(start+duration);
}
function chime(notes){notes.forEach((n,i)=>tone(n,.32,i*.09))}
function music(){
  if(!sound||beat>run.time)return;
  const i=Math.floor(beat/.2+.01), root=[147,110,131][run.level];
  const base=root*[1,.7937,1.1892,.8909][Math.floor(i/8)%4];
  if(i%4===0)tone(base/2,.62,0,'triangle',base/2,.105);
  if(i%8!==7) {
    const note=base*[2,3,4,4.7568,3,4,6,3][i%8];
    tone(note,.31,0,'sine',note,.037);
  }
  beat+=.2;
}
function options(){
  $('#audio').innerHTML='<i>'+icon(sound?'sound':'mute')+'</i>';
  $('#audio').ariaLabel=sound?'Mute sound':'Enable sound';
  $('#audio').title=$('#audio').ariaLabel+' (M)';
  const full=!!document.fullscreenElement;
  $('#fullscreen').hidden=!document.fullscreenEnabled;
  $('#fullscreen').innerHTML='<i>'+icon(full?'shrink':'expand')+'</i>';
  $('#fullscreen').ariaLabel=full?'Exit full screen':'Full screen';
  $('#fullscreen').title=$('#fullscreen').ariaLabel+' (F)';
}
$('#audio').onclick=()=>{
  sound=!sound;
  save('sound',sound?'on':'off');
  if(sound){unlock();tone(587)}else if(audio)audio.suspend();
  options();$('#audio').blur();
};
$('#fullscreen').onclick=async()=>{
  $('#fullscreen').blur();
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  }catch{$('#fullscreen').hidden=true}
};
document.addEventListener('fullscreenchange',options);
options();

const held=new Set(), pointers=new Map();
function clearKeys(){
  held.clear();pointers.clear();
  document.querySelectorAll('.held').forEach(el=>el.classList.remove('held'));
  if(run)run.queue={jump:0,dash:0};
}
function hasKey(key){
  for(const code of held)if(map[code]===key)return true;
  for(const active of pointers.values())if(active===key)return true;
  return false;
}
function showMenu(){
  clearKeys();
  mode='menu';
  panel.close();
  $('#pause').hidden=play.hidden=true;
  title.hidden=false;
  $('#record').innerHTML=type(String(best).padStart(6,'0'));
  document.activeElement?.blur();
  run=null;scene=null;
}
function note(text,duration=2,sub=''){
  remaining=duration;
  notice.innerHTML=(sub?type(sub):'')+type(text);
}
function effect(name,x,y,n){
  scene.event(name,x,y,n);
  switch(name){
    case 'jump':tone(n===2?410:240,.17,0,'triangle',n===2?840:560);break;
    case 'spark':tone(940,.1);tone(1410,.11,.04);break;
    case 'dash':tone(750,.18,0,'sawtooth',65,.045);break;
    case 'land':tone(96,.08,0,'triangle',42,.07);break;
    case 'hurt':tone(220,.32,0,'square',46,.07);break;
    case 'bat':tone(540,.23,0,'square',110,.04);break;
    case 'gem':
      chime([523,659,784,1047]);
      note(n===3?'Vortex open':'Checkpoint',1.25,n+'/3 shards');
      break;
    case 'locked':note('Find every shard',2);break;
    case 'seal':chime([330,494,659,784,988,1318]);break;
  }
}
let hudKey;
function hud(){
  const p=run.player,key=[p.hp,run.score,run.gems,run.level].join('-');
  if(key!==hudKey){
    $('#hearts').innerHTML=Array.from({length:maxHp},(_,i)=>'<i>'+icon('heart',i<p.hp)+'</i>').join('');
    $('#hearts').ariaLabel=p.hp+' hearts';
    $('#gems').innerHTML=Array.from({length:3},(_,i)=>'<i>'+icon('shard',i<run.gems)+'</i>').join('');
    $('#gems').ariaLabel=run.gems+' of 3 shards';
    $('#stage').innerHTML=type('ST '+(run.level+1));
    $('#points').innerHTML=type(String(run.score).padStart(6,'0'));
    hudKey=key;
  }
  $('#charge b').style.transform='scaleX('+(1-p.cool/cooldown)+')';
  $('#charge').classList.toggle('cool',p.cool>0);
}
function begin(index=0,score=0){
  unlock();
  clearKeys();
  panel.close();
  document.activeElement?.blur();
  run=new Run(index,score,effect);
  scene=new Scene(run);
  title.hidden=true;
  play.hidden=$('#pause').hidden=false;
  mode='play';
  carry=beat=0;
  hud();
  chime([330,494,659]);
  note(levels[index].name,1.8,'Stage '+(index+1)+' / 3');
  scene.draw(run,0);
}
function resume(){
  panel.close();
  mode='play';
  document.activeElement?.blur();
  unlock();
}
function label(button,symbol,text){
  button.innerHTML='<i>'+icon(symbol)+'</i>'+type(text);
}
function showPanel(kind){
  clearKeys();
  mode=kind;
  const info=kind==='guide',paused=kind==='pause',won=kind==='won',lost=kind==='lost';
  const names={guide:'How to play',pause:'Paused',lost:'Run over',won:'Rifts sealed',clear:'Stage clear'};
  $('#heading').innerHTML=type(names[kind]);
  $('#badge').innerHTML=icon(info?'pad':paused?'pause':lost?'heart':'cup');
  $('#close').hidden=!(paused||info);
  $('#instructions').hidden=!info;
  $('#results').innerHTML='';
  if(!info){
    let detail=paused?run.gems+' / 3 shards':lost?'Try again from the start of this stage.':
      'Time and health bonus <b>+'+run.bonus+'</b>';
    $('#results').innerHTML='<b>'+(won?'All three worlds saved':levels[run.level].name)+'</b><br>'+detail+
       '<p>Score &nbsp;<strong>'+run.score+'</strong> &nbsp; · &nbsp; Best &nbsp;<b>'+Math.max(best,run.score)+'</b></p>';
  }
  const next=$('#next');
  label(next,'play',info?'Start run':paused?'Resume':lost?'Retry stage':won?'Play again':'Next stage');
  next.onclick=()=>{
    if(paused)resume();
    else if(lost)begin(run.level,run.baseScore);
    else if(kind==='clear')begin(run.level+1,run.score);
    else begin();
  };
  $('#back').hidden=info;
  label($('#back'),'left','Main menu');
  panel.showModal();
  next.focus({preventScroll:true});
  panel.scrollTop=0;
}
function pause(){
  if(mode==='play')showPanel('pause');
  else if(mode==='pause')resume();
}
function endStage(){
  if(run.score>best){best=run.score;save('best',best)}
  if(run.status==='lost')chime([392,311,247,196]);
  mode='finish';
  remaining=.57;
  notice.innerHTML='';
}
function closePanel(){
  if(mode==='guide')showMenu();
  else if(mode==='pause')resume();
}
$('#start').onclick=()=>begin();
$('#guide').onclick=()=>showPanel('guide');
$('#pause').onclick=pause;
$('#close').onclick=closePanel;
$('#back').onclick=showMenu;
panel.oncancel=e=>{e.preventDefault();closePanel()};
panel.onclick=e=>{if(e.target===panel)closePanel()};
showMenu();

const map={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',
  ArrowUp:'jump',KeyW:'jump',Space:'jump',ShiftLeft:'dash',ShiftRight:'dash',KeyX:'dash'};
addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.code==='Escape' && panel.open)return;
  if(e.code==='Space' && e.target.matches('button'))return;
  if(map[e.code]||e.code==='Space')e.preventDefault();
  if(e.repeat)return;
  if(e.code==='KeyM')$('#audio').click();
  if(e.code==='KeyF')$('#fullscreen').click();
  if(e.code==='KeyP'||e.code==='Escape'){e.preventDefault();pause();return}
  if(mode==='menu' && (e.code==='Enter'||e.code==='Space') && !e.target.matches('button')){
    e.preventDefault();begin();return;
  }
  const key=map[e.code];
  if(mode==='play'&&key){
    held.add(e.code);
    run.press(key);
  }
});
addEventListener('keyup',e=>held.delete(e.code));
addEventListener('pointerdown',e=>{if(e.pointerType==='touch')document.body.classList.add('touch')},{capture:true});
for(const button of document.querySelectorAll('[data-key]')){
  button.onpointerdown=e=>{
    e.preventDefault();
    if(mode!=='play')return;
    button.setPointerCapture(e.pointerId);
    const key=button.dataset.key;
    pointers.set(e.pointerId,key);
    button.classList.add('held');
    run.press(key);
  };
  button.onlostpointercapture=button.onpointercancel=button.onpointerup=e=>{
    pointers.delete(e.pointerId);button.classList.remove('held');
  };
}
function blurGame(){
  clearKeys();
  if(mode==='play')pause();
}
addEventListener('blur',blurGame);
document.addEventListener('visibilitychange',()=>{if(document.hidden)blurGame()});
addEventListener('resize',()=>{
  if(scene){scene.resize();scene.camera=null;scene.draw(run,0)}
});

let previous=0,lastSky=0;
function frame(now){
  const dt=Math.min(.075,(now-previous)/1000);
  previous=now;
  if(mode==='menu'&&now-lastSky>40){
    titleEffects(now/1000);
    lastSky=now;
  }
  if(mode==='play'){
    carry+=dt;
    const dir=Number(hasKey('right'))-Number(hasKey('left'));
    while(carry>=step){
      run.update(step,dir);
      carry-=step;
    }
    music();
    remaining-=dt;
    if(remaining<=0 && notice.firstChild)notice.innerHTML='';
    if(!run.level && remaining<=0){
      const mobile=matchMedia('(pointer:coarse)').matches||document.body.classList.contains('touch');
      const hint=(name,text,sub)=>{
        if(!run.hints.has(name)){note(text,2.6,sub);run.hints.add(name)}
      };
      if(run.player.x<195)hint('jump',mobile?'Tap up to jump':'Space to jump',mobile?'Find 3 shards':'A/D to move');
      else if(run.player.x>400 && run.player.x<790)hint('dash',mobile?'Dash through bats':'Shift to dash');
      else if(run.player.x>900 && run.player.x<1420)hint('twice','Jump twice');
    }
    hud();
    scene.draw(run,dt);
    if(run.status!=='live')endStage();
  }else if(mode==='finish'){
    remaining-=dt;
    scene.draw(run,dt);
    if(remaining<=0)showPanel(run.status==='lost'?'lost':run.level===levels.length-1?'won':'clear');
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
