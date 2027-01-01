import {esc,rnd,lee,guarda,guardaPartida,viva,pendiente,beep,vibra,render,nombres,navidad,modo} from './util.js';
import {TEMAS,NAVIDAD} from './palabras.js';

export function mount(app){
const NAV=navidad(),QUIEN=NAV?'duende impostor':'impostor',temas=[...(NAV?['Navidad']:[]),...Object.keys(TEMAS)];
/* tem: temas elegidos en cada modo. "Navidad" reúne todas las listas navideñas */
const elegidos=()=>(st.tem[modo()]||[]).filter(t=>temas.includes(t));
const palabras=ts=>ts.flatMap(t=>t==='Navidad'?Object.entries(NAVIDAD):[[t,TEMAS[t]]]).flatMap(([c,w])=>w.split(',').map(x=>[c,x])),banco=()=>palabras(elegidos());
let st={v:'home',n:['','','',''],k:1,hint:true,pts:[],i:0,imp:[],w:'',cat:'',first:0,left:180,sel:[],used:[],res:'',rd:0,tem:{navidad:['Navidad'],siempre:Object.keys(TEMAS)}},tick,arm='';
const g0=lee('duende-ajustes');if(g0?.n?.length>2)Object.assign(st,g0);
/* los puntos de la última partida se conservan aunque no la retomen */
const puntos=()=>{const s=lee('duende');if(s?.pts?.length)st.old=Object.fromEntries(s.n.map((n,i)=>[n,s.pts[i]]))};puntos();
const resumen=s=>`${s.n.map(esc).join(', ')}. ${{pass:'Falta repartir palabras.',see:'Falta repartir palabras.',talk:'Están por votar.',vote:'Están votando.',end:'Pueden ver los puntos y jugar otra ronda.'}[s.v]||'Falta ver si adivinan la palabra.'}`;
const name=i=>esc(st.n[i]),list=a=>a.map(name).join(' y ');
const elf=(oculto,chico)=>render((NAV?'duende':'impostor')+(oculto?'-oculto':''),oculto?'':'Personaje travieso asomado',chico?'heroe chico':'heroe');
const mmss=()=>{const s=Math.max(0,Math.ceil(st.left));return (s/60|0)+':'+String(s%60).padStart(2,'0')};
const board=()=>`<div class="two">${st.n.map((n,i)=>[i,st.pts[i]]).sort((a,b)=>b[1]-a[1]).map(([i,p])=>`<div class="score"><span>${name(i)}</span><b>${p}</b></div>`).join('')}</div>`;
const V={
home:()=>`${elf()}<div><h1>El ${QUIEN}</h1><p>Todos reciben la misma palabra secreta, menos uno: el impostor. Descubran quién está fingiendo.</p></div>${pendiente('duende',resumen,arm)}
<div class="grupo"><h2>Jugadores</h2><div class="two">${st.n.map((n,i)=>`<div class="p"><input id="n${i}" maxlength="16" value="${esc(n)}" placeholder="Jugador ${i+1}" aria-label="Nombre del jugador ${i+1}" autocomplete="off">${st.n.length>3?`<button data-a="del" data-i="${i}" aria-label="Quitar jugador ${i+1}">✕</button>`:''}</div>`).join('')}${st.n.length<12?'<button data-a="add">Agregar</button>':''}</div></div>
${st.n.length>5?`<div class="grupo"><h2>Impostores</h2><div class="two"><button data-a="k1" aria-pressed="${st.k===1}">1 impostor</button><button data-a="k2" aria-pressed="${st.k===2}">2 impostores</button></div></div>`:''}
<div class="grupo"><div class="fila"><div><h2>Temas</h2><p>${elegidos().length?`${elegidos().length} de ${temas.length} elegidos, ${banco().length} palabras.`:'Elige al menos uno.'}</p></div><button data-a="todos">${elegidos().length===temas.length?'Quitar todos':'Elegir todos'}</button></div><div class="chips">${temas.map((t,i)=>`<button data-a="tema" data-i="${i}" aria-pressed="${elegidos().includes(t)}">${t}</button>`).join('')}</div></div>
<div class="grupo"><div><h2>Pista para el impostor</h2><p>Ver la categoría le ayuda a disimular. Recomendado con niños.</p></div><div class="two"><button data-a="h1" aria-pressed="${st.hint}">Ve la categoría</button><button data-a="h0" aria-pressed="${!st.hint}">Sin pista</button></div></div>
${st.old&&Object.values(st.old).some(Boolean)?'<div class="nota">Cada quien conserva sus puntos mientras no cambie su nombre.</div><button data-a="cero">Empezar de cero</button>':''}${arm==='n'?'<div class="nota">Si empiezan otra, se borra la partida pendiente.</div>':''}<button class="go" data-a="begin" ${banco().length?'':'disabled'}>${arm==='n'?'Sí, borrar la pendiente y empezar':'Repartir palabras'}</button>`,
pass:()=>`${elf(1)}<div class="card llena" style="min-height:200px"><p>Pásale el celular a</p><div class="big">${name(st.i)}</div><p>Que nadie más vea la pantalla.</p></div><button class="go" data-a="see">Soy yo, ver mi palabra</button>`,
see:()=>{const im=st.imp.includes(st.i);return `<div class="card llena">${elf(1)}<p>${im?'Tu papel secreto':'La palabra secreta'}</p><div class="big">${im?(st.k>1?'¡Eres impostor!':`¡Eres el ${QUIEN}!`):st.w}</div><p>${im?(st.hint?`Categoría: <b>${st.cat}</b>. `:'')+'Los demás ven una palabra y tú no. Finge que la sabes y trata de descubrirla.'+(st.k>1?' Hay otro impostor, pero no sabes quién es.':''):`No eres el impostor. Categoría: <b>${st.cat}</b>. ${st.k>1?'Hay dos impostores. ':''}Da pistas sin que la adivinen.`}</p></div><button class="go" data-a="hide">Ocultar y seguir</button>`},
talk:()=>`<div class="c"><p>Tiempo para sospechar</p><div class="big" id="clk">${mmss()}</div></div>${elf(1,1)}<h1 class="c">Empieza ${name(st.first)}</h1>
<ol class="pasos"><li>Por turnos, cada quien dice una sola palabra relacionada con la secreta.</li><li>Den dos vueltas. Si eres muy obvio, ayudas al impostor; si eres muy raro, pareces el impostor.</li><li>Discutan, cuenten hasta tres y señalen al sospechoso.</li></ol><button class="go end" data-a="vote">Ya votamos</button>`,
vote:()=>`${elf(1,1)}<div><h1>¿A quién señalaron más?</h1><p>${st.k>1?'Elige a dos personas.':'Elige a una persona. Si hay empate, voten otra vez.'}</p></div><div class="two">${st.n.map((n,i)=>`<button data-a="pick" data-i="${i}" aria-pressed="${st.sel.includes(i)}">${name(i)}</button>`).join('')}</div><button class="go end" data-a="reveal" ${st.sel.length<st.k?'disabled':''}>Revelar</button>`,
last:()=>`${elf(0,1)}<div class="card llena" style="min-height:200px"><p>${st.k>1?'¡Los atraparon!':'¡Lo atraparon!'}</p><div class="big">${list(st.imp)}</div><p>Última oportunidad: ${st.k>1?'los impostores pueden':'el impostor puede'} decir la palabra en voz alta. Un solo intento.</p></div><button class="go" data-a="see2">Ya la dijo, ver la palabra</button>`,
check:()=>`<div class="card llena"><p>La palabra era</p><div class="big">${st.w}</div><p>${st.k>1?'¿Alguno la adivinó?':'¿La adivinó?'}</p></div><div class="two"><button data-a="yes">Sí, la adivinó</button><button data-a="no">No la adivinó</button></div>`,
end:()=>`${st.res==='town'?render('trofeo','','heroe chico trofeo'):elf(0,1)}<div class="c"><h1>${st.res==='town'?'¡Gana la familia!':st.res==='uno'?'¡Un impostor se escapó!':st.k>1?'¡Ganan los impostores!':'¡Gana el impostor!'}</h1><p>${st.res==='town'?'Atraparon a ':st.res==='uno'?`Atraparon a <b>${list(st.imp.filter(i=>st.sel.includes(i)))}</b>, pero se escapó `:st.res==='guess'?(st.k>1?'Adivinaron la palabra: ':'Adivinó la palabra: '):(st.k>1?'Se escaparon: ':'Se escapó: ')}<b>${list(st.res==='uno'?st.imp.filter(i=>!st.sel.includes(i)):st.imp)}</b>. La palabra era <b>${st.w}</b>.</p><p>${st.res==='town'?'Un punto para cada inocente.':st.res==='guess'?'Dos puntos por adivinar.':st.res==='uno'?'Tres puntos solo para quien escapó.':'Tres puntos por escapar.'}</p></div>${board()}<button class="go end" data-a="deal">Otra ronda</button><button data-a="home">Cambiar jugadores</button>`};
const ajustes=()=>guarda('duende-ajustes',{n:st.n,k:st.k,hint:st.hint,used:st.used,old:st.old||null,tem:st.tem});
/* al reabrir nunca se muestra la palabra de alguien */
const seguro=s=>{if(s.v==='see')s.v='pass';return s};
let antes='',cambio=0;
function draw(){app.className=st.v==='home'?'inicio':'v-'+st.v;app.innerHTML=V[st.v]();if(st.v!=='home'){guardaPartida('duende',st);guarda('duende-ajustes',{...lee('duende-ajustes',{}),used:st.used})}const k=st.v+st.i;if(k!==antes){cambio=Date.now();scrollTo(0,0)}antes=k}
function names(){st.n=st.n.map((n,i)=>document.getElementById('n'+i)?.value.trim()??n)}
function deal(){if(st.n.length<6)st.k=1;/* una partida pendiente puede seguir aunque se hayan quitado todos los temas */
const pool=banco().length?banco():palabras(temas);let free=pool.filter(p=>!st.used.includes(p[1]));if(!free.length){const w=pool.map(p=>p[1]);st.used=st.used.filter(x=>!w.includes(x));free=pool}
const [c,w]=free[rnd(free.length)];st.used.push(w);const ids=st.n.map((_,i)=>i),imp=[];while(imp.length<st.k)imp.push(ids.splice(rnd(ids.length),1)[0]);
Object.assign(st,{v:'pass',i:0,imp,w,cat:c,first:Math.random()<.85?ids[rnd(ids.length)]:rnd(st.n.length),left:180,sel:[],rd:st.rd+1})}
function run(){clearInterval(tick);let p=performance.now();tick=setInterval(()=>{const n=performance.now(),b=Math.ceil(st.left);st.left-=(n-p)/1000;p=n;const c=document.getElementById('clk');if(!c||st.left<=0){clearInterval(tick);if(c){c.textContent='¡A votar!';[523,392,523].forEach((f,i)=>beep(f,.3,i*.2))}return}if(Math.ceil(st.left)!==b){c.textContent=mmss();guardaPartida('duende',st);if(st.left<5)beep(880,.08)}},200)}
function finish(r){st.res=r;st.v='end';st.n.forEach((_,i)=>{const im=st.imp.includes(i);st.pts[i]+=r==='town'?(im?0:1):!im||r==='uno'&&st.sel.includes(i)?0:r==='guess'?2:3});(r==='town'?[523,659,784,1046]:[392,370,349,523]).forEach((f,i)=>beep(f,.3,i*.14))}
const A={tema(i){names();const e=elegidos(),t=temas[i];st.tem={...st.tem,[modo()]:e.includes(t)?e.filter(x=>x!==t):[...e,t]}},todos(){names();st.tem={...st.tem,[modo()]:elegidos().length===temas.length?[]:temas}},add(){names();st.n.push('')},del(i){names();st.n.splice(i,1);if(st.n.length<6)st.k=1},k1(){names();st.k=1},k2(){names();st.k=2},h1(){names();st.hint=true},h0(){names();st.hint=false},borra(){names();if(arm!=='b'){arm='b';cambio=Date.now();return}arm='';guarda('duende',null)},cero(){names();st.old=null;if(!viva('duende'))guarda('duende',null)},resume(){const s=lee('duende'),b=st;arm='';try{if(!s?.v)throw 0;st=seguro({...s,tem:b.tem});V[st.v]()}catch(e){guarda('duende',null);st=b;st.v='home';arm='x'}},
begin(){names();if(viva('duende')&&arm!=='n'){arm='n';cambio=Date.now();return}arm='';ajustes();st.n=nombres(st.n,'Jugador');st.pts=st.n.map(n=>st.old?.[n]||0);st.old=null;guarda('duende-ajustes',{...lee('duende-ajustes',{}),old:null});beep(660);deal()},
see(){st.v='see'},hide(){vibra(30);st.i++;st.v='pass';if(st.i>=st.n.length){st.v='talk';run()}},
vote(){clearInterval(tick);st.v='vote'},pick(i){const s=st.sel,k=s.indexOf(i);if(k>=0)s.splice(k,1);else{if(s.length>=st.k)s.shift();s.push(i)}},
reveal(){if(st.imp.every(i=>st.sel.includes(i))){st.v='last';beep(784,.3)}else finish(st.imp.some(i=>st.sel.includes(i))?'uno':'free')},
see2(){st.v='check'},yes(){finish('guess')},no(){finish('town')},deal,home(){guarda('duende',null);st.old=Object.fromEntries(st.n.map((n,i)=>[n,st.pts[i]]));st.v='home'}};
app.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const a=b.dataset.a,now=Date.now();if(now-cambio<350)return;A[a](+b.dataset.i);draw();if(a==='resume'&&st.v==='talk')run();if(a==='add')document.getElementById('n'+(st.n.length-1)).focus()});
/* si salen de la app con la palabra a la vista, se oculta */
const oculta=()=>{if(document.hidden&&st.v==='home'){names();ajustes()}if(document.hidden&&st.v==='see'){st.v='pass';draw()}};
document.addEventListener('visibilitychange',oculta);
draw();
return()=>{document.removeEventListener('visibilitychange',oculta);if(st.v==='home'){names();ajustes()}clearInterval(tick)};
}
