// Utilidades compartidas por los tres juegos
export const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
export const rnd=n=>Math.random()*n|0;
export const mix=a=>{a=[...a];for(let i=a.length;i>1;){const j=rnd(i--);[a[i],a[j]]=[a[j],a[i]]}return a};

// Guardado local. Si el navegador lo bloquea, el juego sigue en memoria
export const lee=(k,d=null)=>{try{return JSON.parse(localStorage.getItem('sobremesa-'+k))??d}catch(e){return d}};
export const guarda=(k,v)=>{try{v===null?localStorage.removeItem('sobremesa-'+k):localStorage.setItem('sobremesa-'+k,JSON.stringify(v))}catch(e){}};

let ac,mudo=lee('mudo',false);
export const estaMudo=()=>mudo;
export const cambiaSonido=()=>{mudo=!mudo;if(mudo)calla();guarda('mudo',mudo);return mudo};
export function beep(f,d=.2,at=0,tipo='triangle'){
  if(mudo)return;
  try{
    ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume().catch(()=>{});
    const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+at;
    o.type=tipo;o.frequency.value=f;g.gain.setValueAtTime(.14,n);g.gain.exponentialRampToValueAtTime(.001,n+d);
    o.connect(g).connect(ac.destination);o.start(n);o.stop(n+d);
  }catch(e){}
}

// Voz del celular en español. Si el teléfono no tiene una, no habla: el texto siempre está en pantalla
const tts=typeof window!=='undefined'&&window.speechSynthesis;try{tts?.getVoices()}catch(e){}
export const calla=()=>{try{tts&&tts.cancel()}catch(e){}};
export function habla(t){
  calla();if(mudo||!tts||document.hidden)return;
  try{
    const vs=tts.getVoices(),l=v=>v.lang.replace('_','-').toLowerCase(),es=vs.filter(v=>l(v).startsWith('es'));
    if(vs.length&&!es.length)return;
    const v=['es-gt','es-mx','es-us','es-419'].map(k=>es.find(v=>l(v)===k)).find(Boolean)||es[0],u=new SpeechSynthesisUtterance(t);
    if(v)u.voice=v;u.lang=v?.lang||'es-MX';u.rate=.98;tts.speak(u);
  }catch(e){}
}
export const vibra=x=>{try{navigator.vibrate?.(x)}catch(e){}};

// Mantiene la pantalla encendida mientras se juega
let luz;
export async function despierta(si){
  try{if(si&&!document.hidden)luz=await navigator.wakeLock?.request('screen');else{await luz?.release();luz=null}}catch(e){}
}
export const render=(n,alt='',clase='heroe')=>`<img class="${clase}" src="img/${n}.webp" alt="${alt}" decoding="sync">`;

// Nombres sin vacíos ni repetidos: dos "Ana" pasan a ser "Ana" y "Ana 2"
export const nombres=(lista,base)=>{const r=[];lista.forEach((n,i)=>{const b=n.trim()||base+' '+(i+1);let x=b,k=2;while(r.some(y=>y.toLowerCase()===x.toLowerCase()))x=b+' '+k++;r.push(x)});return r};

// Modo de la app. Si nadie lo ha elegido, del 1 de diciembre al 6 de enero es Navidad
const deTemporada=()=>{const d=new Date(),m=d.getMonth();return m===11||m===0&&d.getDate()<=6?'navidad':'siempre'};
export const modo=()=>lee('modo')||deTemporada();
export const navidad=()=>modo()==='navidad';
export const cambiaModo=m=>guarda('modo',m);
