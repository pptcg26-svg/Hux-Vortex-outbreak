// Each row is a six-bit mask. Keep the lettering crisp at every display size.
const glyphs = {
  A:[30,63,51,51,63,51,51,51], B:[62,63,51,62,63,51,63,62],
  C:[30,63,51,48,48,51,63,30], D:[62,63,51,51,51,51,63,62],
  E:[63,63,48,62,62,48,63,63], F:[63,63,48,62,62,48,48,48],
  G:[30,63,48,55,55,51,63,30], H:[51,51,51,63,63,51,51,51],
  I:[63,63,12,12,12,12,63,63], J:[15,15,3,3,3,51,63,30],
  K:[51,51,54,60,60,54,51,51], L:[48,48,48,48,48,48,63,63],
  M:[51,63,63,63,51,51,51,51], N:[51,59,59,63,55,55,51,51],
  O:[30,63,51,51,51,51,63,30], P:[62,63,51,51,63,62,48,48],
  Q:[30,63,51,51,51,55,62,29], R:[62,63,51,51,62,60,54,51],
  S:[31,63,48,62,31,3,63,62], T:[63,63,12,12,12,12,12,12],
  U:[51,51,51,51,51,51,63,30], V:[51,51,51,51,51,30,30,12],
  W:[51,51,51,51,63,63,63,18], X:[51,51,30,12,12,30,51,51],
  Y:[51,51,51,30,12,12,12,12], Z:[63,63,6,12,24,48,63,63],
  0:[30,63,51,55,59,51,63,30], 1:[12,28,60,12,12,12,63,63],
  2:[62,63,3,15,60,48,63,63],3:[62,63,3,30,30,3,63,62],
  4:[6,14,30,54,63,63,6,6],5:[63,63,48,62,63,3,63,62],
  6:[30,62,48,62,63,51,63,30],7:[63,63,3,6,12,12,24,24],
  8:[30,63,51,30,63,51,63,30],9:[30,63,51,63,31,3,31,30],
  '/':[3,3,6,6,12,12,24,24],'-':[0,0,0,63,63,0,0,0]
};

function type(str, logo=false) {
  let x=0, path='';
  for(const ch of str.toUpperCase()){
    if(ch===' '){x+=4;continue}
    glyphs[ch].forEach((bits,y)=>{
      for(let i=0;i<6;i++){
        if(bits & 32>>i) path+='M'+(x+i)+' '+y+'h1v1h-1z';
      }
    });
    x+=7;
  }
  const edge=logo?`<path d="${path}" transform="translate(0 1)" fill="#b03716" stroke="#070b29" stroke-width="1.5"/>
    <path d="${path}" transform="translate(0 .8)" fill="#d94819"/>`:'';
  return `<svg class="letters" role="img" aria-label="${str}" viewBox="0 0 ${x-1} 8" xmlns="http://www.w3.org/2000/svg">${edge}<path d="${path}" fill="${logo?'url(#sun)':'currentColor'}"/></svg>`;
}

const brand = `M0 0H7V8H14V0H21V21H14V14H7V21H0Z
M24 0H31V15H38V0H45V18H44V19H43V20H42V21H27V20H26V19H25V18H24Z
M47 0H55V2H56V4H58V6H60V4H62V2H63V0H71V3H69V5H68V7H66V9H64V12H66V14H68V16H69V18H71V21H63V19H62V17H60V15H58V17H56V19H55V21H47V18H49V16H50V14H52V12H54V9H52V7H50V5H49V3H47Z`;
document.querySelector('#logo').innerHTML = `<svg viewBox="0 0 71 23">
  <defs>
    <linearGradient id="ice" x2="0%" y2="100%">
      <stop stop-color="white"/><stop offset=".55" stop-color="#f6ffff"/>
      <stop offset=".55" stop-color="#d9f7ff"/><stop offset=".9" stop-color="#a4eaff"/>
      <stop offset=".9" stop-color="#63dafa"/><stop offset="1" stop-color="#63dafa"/>
    </linearGradient>
    <linearGradient id="sun" x2="0%" y2="100%">
      <stop stop-color="#ffed8b"/><stop offset=".13" stop-color="#ffed8b"/>
      <stop offset=".13" stop-color="#ffca45"/><stop offset=".6" stop-color="#ffb12d"/>
      <stop offset=".6" stop-color="#ff971e"/><stop offset="1" stop-color="#ff8122"/>
    </linearGradient>
  </defs>
  <path d="${brand}" transform="translate(0 2)" fill="#144597" stroke="#02051f" stroke-width="2.2"/>
  <path d="${brand}" fill="#2586d6" stroke="#02051f" stroke-width="1.5"/>
  <path d="${brand}" transform="translate(0 1.2)" fill="#2586d6"/>
  <path d="${brand}" fill="url(#ice)"/>
  <path fill="#8be5ff" d="M0 13h3v1H0zM3 14h1v1H3zM18 16h3v1h-3zM24 15h2v1h-2zM39 13h2v1h-2zM41 12h4v1h-4zM51 17h3v1h-3zM65 14h2v1h-2z"/>
  <path fill="#fff" d="M15 12h3v1h-3zM18 11h3v1h-3zM26 13h4v1h-4zM55 12h4v1h-4z"/>
</svg>`;
document.querySelector('#subtitle').innerHTML=type('Vortex Outbreak',true);

const shapes={
  play:'M3 1h3v2h3v2h3v2h3v2h-3v2H9v2H6v2H3z',
  pause:'M3 2h4v12H3zM9 2h4v12H9z',
  pad:'M3 2h10v1h1v2h1v3h1v6h-3v-1h-1v-2H4v2H3v1H0V8h1V5h1V3h1z M4 5v1H2v2h2v1h1V8h2V6H5V5zM11 5v2h2V5zM9 7v2h2V7z',
  sound:'M0 6h3V5h1V4h1V3h1V2h2v12H6v-1H5v-1H4v-1H3v-1H0zM10 5h1v1h1v4h-1v1h-1zM12 2h1v1h1v1h1v2h1v4h-1v2h-1v1h-1v1h-1v-2h1v-2h1V6h-1V4h-1z',
  mute:'M0 6h3V5h1V4h1V3h1V2h2v12H6v-1H5v-1H4v-1H3v-1H0zM10 5h2v2h2V5h2v2h-1v2h1v2h-2V9h-2v2h-2V9h1V7h-1z',
  expand:'M0 0h6v2H2v4H0zM10 0h6v6h-2V2h-4zM0 10h2v4h4v2H0zM14 10h2v6h-6v-2h4z',
  shrink:'M4 0h2v6H0V4h4zM10 0h2v4h4v2h-6zM0 10h6v6H4v-4H0zM10 10h6v2h-4v4h-2z',
  bolt:'M8 0h6l-4 6h4L3 16l3-7H2z',
  cup:'M3 1h10v2h3v5h-2v1h-2v1h-2v1H9v2h3v2H4v-2h3v-2H6v-1H4V9H2V8H0V3h3zM2 4v3h2V6H3V4zM13 4v2h-1v1h2V4zM5 3v4h1V3z',
  close:'M2 2h2v1h1v1h1v1h1v1h2V5h1V4h1V3h1V2h2v2h-1v1h-1v1h-1v1h-1v2h1v1h1v1h1v1h1v2h-2v-1h-1v-1h-1v-1H9v-1H7v1H6v1H5v1H4v1H2v-2h1v-1h1v-1h1V9h1V7H5V6H4V5H3V4H2z',
  left:'M7 1h2v5h6v4H9v5H7v-2H5v-2H3V9H1V7h2V5h2V3h2z',
  right:'M9 1H7v5H1v4h6v5h2v-2h2v-2h2V9h2V7h-2V5h-2V3H9z',
  jump:'M7 1h2v2h2v2h2v2h2v2h-5v6H6V9H1V7h2V5h2V3h2z',
  dash:'M0 2h4v2h2v2h2v4H6v2H4v2H0v-2h2v-2h2V6H2V4H0zM8 2h4v2h2v2h2v4h-2v2h-2v2H8v-2h2v-2h2V6h-2V4H8z',
  heart:'M1 3h2V1h4v2h2V1h4v2h2v6h-2v2h-2v2H9v2H7v-2H5v-2H3V9H1z',
  shard:'M7 0h2v2h2v2h1v2h2v4h-2v2h-1v2H9v2H7v-2H5v-2H4v-2H2V6h2V4h1V2h2z'
};
function icon(name,on=true){
  const color = !on?'#344067':name==='heart'?'#ff425f':name==='shard'?'#ffb730':'currentColor';
  const shine = name==='heart'?'M3 4h3v2H3z':name==='shard'?'M8 2v6H4z':'';
  return `<svg aria-hidden="true" viewBox="0 0 16 16"><path fill-rule="evenodd" d="${shapes[name]}" fill="${color}"/>${shine?`<path d="${shine}" fill="${on?'#fff9ce':'#647096'}"/>`:''}</svg>`;
}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
document.querySelectorAll('[data-type]').forEach(el=>el.innerHTML=type(el.textContent));
