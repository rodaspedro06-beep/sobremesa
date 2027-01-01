// Utilidades compartidas por los juegos
export const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
export const rnd=n=>Math.random()*n|0;
export const mix=a=>{a=[...a];for(let i=a.length;i>1;){const j=rnd(i--);[a[i],a[j]]=[a[j],a[i]]}return a};

// Guardado local. Si el navegador lo bloquea o se llena, se guarda en memoria mientras la app siga abierta
const mem={};
export const lee=(k,d=null)=>{try{return JSON.parse(k in mem?mem[k]:localStorage.getItem('sobremesa-'+k))??d}catch(e){return d}};
export const guarda=(k,v)=>{const s=JSON.stringify(v);try{v===null?localStorage.removeItem('sobremesa-'+k):localStorage.setItem('sobremesa-'+k,s);delete mem[k]}catch(e){mem[k]=s}};

// Partidas pendientes. viva(): la que quedó a medias; las terminadas solo conservan el marcador
export const guardaPartida=(k,s)=>guarda(k,s&&{...s,ts:Date.now()});
export const viva=k=>{const s=lee(k);return s?.v&&!/^(home|end|fin)$/.test(s.v)?s:null};
const hace=t=>{if(!t)return '';const m=Math.round((Date.now()-t)/6e4),p=(n,u)=>` Guardada hace ${n} ${u}${n>1?'s':''}.`;return m<2?' Guardada hace un momento.':m<60?p(m,'minuto'):m<1440?p(Math.round(m/60),'hora'):p(Math.round(m/1440),'día')};
/* arm: 'b' si ya tocaron Borrar una vez, 'x' si la partida guardada no se pudo abrir */
export const pendiente=(k,txt,arm)=>{const s=lee(k);if(arm==='x')return '<div class="nota">La partida guardada estaba dañada y no se pudo abrir. Empiecen una nueva.</div>';if(!s?.v)return '';
let t='';try{t=txt(s)}catch(e){}const v=viva(k);return `<div class="pend"><div><h2>${v?'Tienen una partida pendiente':'Última partida'}</h2><p>${t}${hace(s.ts)}</p></div><div class="two"><button data-a="borra">${arm==='b'?'¿Seguro? Borrar':'Borrar'}</button><button class="go" data-a="resume">${v?'Continuar':'Ver marcador'}</button></div></div>`};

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

// Ajustes plegables de la pantalla de inicio: cada fila muestra su valor y se abre al tocarla
const abiertos=new Set();
export const ajuste=(id,t,valor,cuerpo)=>`<details class="aj" data-aj="${id}" ${abiertos.has(id)?'open':''}><summary><span>${t}</span><em>${valor}</em></summary><div>${cuerpo}</div></details>`;
export const cierraAjustes=()=>abiertos.clear();
if(typeof document!=='undefined')document.addEventListener('toggle',e=>{const k=e.target.dataset?.aj;if(k&&e.target.isConnected)e.target.open?abiertos.add(k):abiertos.delete(k)},true);
