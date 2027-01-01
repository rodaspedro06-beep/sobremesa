import {ajuste,esc,rnd,lee,guarda,guardaPartida,viva,pendiente,beep,vibra,render,nombres,navidad,modo} from './util.js';
import {TEMAS,NAVIDAD} from './palabras.js';

export function mount(app,ui={}){
const NAV=navidad(),QUIEN=NAV?'duende impostor':'impostor',temas=[...(NAV?['Navidad']:[]),...Object.keys(TEMAS)];
/* tem: temas elegidos en cada modo. "Navidad" reúne todas las listas navideñas */
const elegidos=()=>(st.tem[modo()]||[]).filter(t=>temas.includes(t));
const palabras=ts=>ts.flatMap(t=>t==='Navidad'?Object.entries(NAVIDAD):[[t,TEMAS[t]]]).flatMap(([c,w])=>w.split(',').map(x=>[c,x])),banco=()=>palabras(elegidos());
let st={v:'home',n:['','','',''],k:1,hint:true,pts:[],i:0,imp:[],w:'',cat:'',first:0,left:180,sel:[],used:[],res:'',rd:0,out:[],rn:1,tem:{navidad:['Navidad'],siempre:Object.keys(TEMAS)}},tick,arm='';
const g0=lee('duende-ajustes');if(g0?.n?.length>2)Object.assign(st,g0);
/* los puntos de la última partida se conservan aunque no la retomen */
const puntos=()=>{const s=lee('duende');if(s?.pts?.length)st.old=Object.fromEntries(s.n.map((n,i)=>[n,s.pts[i]]))};puntos();
const resumen=s=>`${s.n.map(esc).join(', ')}. ${{pass:'Falta repartir palabras.',see:'Falta repartir palabras.',talk:`Ronda ${s.rn||1}.`,vote:`Ronda ${s.rn||1}, están votando.`,fuera:`Van a empezar la ronda ${(s.rn||1)+1}.`,end:'Pueden ver los puntos y jugar otra.'}[s.v]||'Falta ver si adivinan la palabra.'}`;
const name=i=>esc(st.n[i]),list=a=>a.map(name).join(' y ');
const elf=(oculto,chico)=>render((NAV?'duende':'impostor')+(oculto?'-oculto':''),oculto?'':'Personaje travieso asomado',chico?'heroe chico':'heroe');
const mmss=()=>{const s=Math.max(0,Math.ceil(st.left));return (s/60|0)+':'+String(s%60).padStart(2,'0')};
const board=()=>`<div class="tabla ${st.n.length>5?'dos':''}">${st.n.map((n,i)=>[i,st.pts[i]]).sort((a,b)=>b[1]-a[1]).map(([i,p])=>`<div class="score"><span>${name(i)}</span><b>${p}</b></div>`).join('')}</div>`;
/* out: quienes ya salieron, en orden; rn: ronda de la partida */
const vivos=()=>st.n.map((_,i)=>i).filter(i=>!st.out.includes(i)),impV=()=>st.imp.filter(i=>!st.out.includes(i)).length;
const quedan=()=>`Quedan ${vivos().length} personas y ${impV()>1?impV()+' impostores':'1 impostor'}.`;
const V={
home:()=>`${elf()}<div class="c"><h1>El ${QUIEN}</h1><p>Todos saben la palabra, menos uno. Descúbranlo.</p></div>${pendiente('duende',resumen,arm)}
<div class="grupo"><h2>Jugadores</h2><div class="two">${st.n.map((n,i)=>`<div class="p"><input id="n${i}" maxlength="16" value="${esc(n)}" placeholder="Jugador ${i+1}" aria-label="Nombre del jugador ${i+1}" autocomplete="off">${st.n.length>3?`<button data-a="del" data-i="${i}" aria-label="Quitar jugador ${i+1}">✕</button>`:''}</div>`).join('')}${st.n.length<12?'<button data-a="add">Agregar</button>':''}</div></div>
<div class="ajs">${ajuste('d-reglas','Cómo se juega','','<ol><li>Cada quien ve la palabra en secreto. El impostor no la recibe.</li><li>Por turnos, den una pista de una sola palabra.</li><li>Voten. El más señalado sale y se sabe si era impostor.</li><li>Sigan por rondas. El impostor gana si quedan 2 personas; si son dos impostores, ganan cuando quedan 4.</li></ol>')}
${st.n.length>5?ajuste('d-k','Impostores',st.k,`<div class="two"><button data-a="k1" aria-pressed="${st.k===1}">1 impostor</button><button data-a="k2" aria-pressed="${st.k===2}">2 impostores</button></div>`):''}
${ajuste('d-temas','Temas',elegidos().length?`${elegidos().length} de ${temas.length}`:'Elige uno',`<div class="chips">${temas.map((t,i)=>`<button data-a="tema" data-i="${i}" aria-pressed="${elegidos().includes(t)}">${t}</button>`).join('')}</div><button class="txt" data-a="todos">${elegidos().length===temas.length?'Quitar todos':'Elegir todos'}</button>`)}
${ajuste('d-pista','Pista para el impostor',st.hint?'Categoría':'Ninguna',`<p>Ver la categoría le ayuda a disimular.</p><div class="two"><button data-a="h1" aria-pressed="${st.hint}">Ve la categoría</button><button data-a="h0" aria-pressed="${!st.hint}">Sin pista</button></div>`)}</div>
${st.old&&Object.values(st.old).some(Boolean)?'<button class="txt" data-a="cero">Poner los puntos en cero</button>':''}${arm==='n'?'<div class="nota">Si empiezan otra, se borra la partida pendiente.</div>':''}<button class="go" data-a="begin" ${banco().length?'':'disabled'}>${arm==='n'?'Sí, borrar la pendiente y empezar':'Repartir palabras'}</button>`,
pass:()=>`${elf(1)}<div class="card llena" style="min-height:200px"><p>Pásale el celular a</p><div class="big">${name(st.i)}</div><p>Que nadie más vea la pantalla.</p></div><button class="go" data-a="see">Soy yo, ver mi palabra</button>`,
see:()=>{const im=st.imp.includes(st.i);return `<div class="card llena">${elf(1)}<p>${im?'Tu papel secreto':'La palabra secreta'}</p><div class="big">${im?(st.k>1?'¡Eres impostor!':`¡Eres el ${QUIEN}!`):st.w}</div><p>${im?(st.hint?`Categoría: <b>${st.cat}</b>. `:'')+'Los demás ven una palabra y tú no. Finge que la sabes y trata de descubrirla.'+(st.k>1?' Hay otro impostor, pero no sabes quién es.':''):`No eres el impostor. Categoría: <b>${st.cat}</b>. ${st.k>1?'Hay dos impostores. ':''}Da pistas sin que la adivinen.`}</p></div><button class="go" data-a="hide">Ocultar y seguir</button>`},
talk:()=>`<div class="top"><p><b>Ronda ${st.rn}</b><br>${quedan()}</p><span class="big" id="clk">${mmss()}</span></div><div class="mid">${elf(1,1)}<h1>Empieza ${name(st.first)}</h1><p>${st.rn>1?'Cada quien da una pista nueva de una sola palabra.':'Cada quien da una pista de una sola palabra. Den dos vueltas.'} Luego discutan y voten.</p></div>${st.out.length?`<div class="gente">${st.out.map(i=>`<span><s>${name(i)}</s> ${st.imp.includes(i)?'impostor':'inocente'}</span>`).join('')}</div>`:''}<button class="go end" data-a="vote">Ya votamos</button>`,
vote:()=>`<div class="c"><h1>¿Quién sale?</h1><p>Elijan a la persona más señalada.</p></div><div class="two alto">${vivos().map(i=>`<button data-a="pick" data-i="${i}" aria-pressed="${st.sel.includes(i)}">${name(i)}</button>`).join('')}</div><button class="go end" data-a="reveal" ${st.sel.length?'':'disabled'}>Expulsar</button><button class="txt" data-a="nadie">Empate: nadie sale</button>`,
fuera:()=>{const x=st.out[st.out.length-1],im=st.imp.includes(x);return `${elf(!im,1)}<div class="card llena" style="min-height:200px"><p>Expulsaron a</p><div class="big">${name(x)}</div><p><b>${im?'¡Era impostor!':'Era inocente.'}</b></p><p>${quedan()}</p></div><button class="go end" data-a="ronda">Ronda ${st.rn+1}</button>`},
last:()=>`${elf(0,1)}<div class="card llena" style="min-height:200px"><p>${st.k>1?'¡Atraparon al último!':'¡Lo atraparon!'}</p><div class="big">${name(st.out[st.out.length-1])}</div><p>Última oportunidad: puede decir la palabra en voz alta. Un solo intento. Si acierta, ${st.k>1?'ganan los impostores':'gana'}.</p></div><button class="go" data-a="see2">Ya la dijo, ver la palabra</button>`,
check:()=>`<div class="card llena"><p>La palabra era</p><div class="big">${st.w}</div><p>¿La adivinó?</p></div><div class="two"><button data-a="yes">Sí, la adivinó</button><button data-a="no">No la adivinó</button></div>`,
end:()=>{const P=st.k>1,x=st.out[st.out.length-1];return `${st.res==='town'?render('trofeo','','heroe chico trofeo'):elf(0,1)}<div class="c"><h1>${st.res==='stop'?'Fin de la partida':st.res==='town'?'¡Gana la familia!':P?'¡Ganan los impostores!':'¡Gana el impostor!'}</h1><p>${st.res==='stop'?`${P?'Los impostores eran':'El impostor era'} <b>${list(st.imp)}</b>.`:st.res==='town'?`Atraparon a <b>${list(st.imp)}</b> en ${st.rn} ${st.rn>1?'rondas':'ronda'}.`:st.res==='guess'?`Atraparon a <b>${name(x)}</b>, pero adivinó la palabra.`:`<b>${name(x)}</b> era inocente. ${P?`Quedaron tantos impostores como inocentes. Eran <b>${list(st.imp)}</b>.`:`Quedaron dos y el impostor era <b>${list(st.imp)}</b>.`}`}</p></div><div class="dato"><span>La palabra era</span><b>${st.w}</b></div>${board()}<button class="go end" data-a="deal">Otra partida</button><button class="txt" data-a="home">Cambiar jugadores</button>`}};
const ajustes=()=>guarda('duende-ajustes',{n:st.n,k:st.k,hint:st.hint,used:st.used,old:st.old||null,tem:st.tem});
/* al reabrir nunca se muestra la palabra de alguien */
const seguro=s=>{if(s.v==='see')s.v='pass';if(!s.out){s.rn=1;s.out=/^(last|check|end)$/.test(s.v)?[...s.imp]:[];s.sel=[];if(s.res==='uno')s.res='free'}return s};
let antes='',cambio=0;
function draw(){app.className=st.v==='home'?'inicio':'v-'+st.v;app.innerHTML=V[st.v]();if(st.v!=='home'){guardaPartida('duende',st);guarda('duende-ajustes',{...lee('duende-ajustes',{}),used:st.used})}const k=st.v+st.i;if(k!==antes){cambio=Date.now();scrollTo(0,0)}antes=k;ui.final?.(/^(home|end)$/.test(st.v)?null:()=>{clearInterval(tick);st.res='stop';st.v='end';draw()},'Se revelan la palabra y quién era el impostor. Nadie gana puntos en esta partida.')}
function names(){st.n=st.n.map((n,i)=>document.getElementById('n'+i)?.value.trim()??n)}
function deal(){if(st.n.length<6)st.k=1;/* una partida pendiente puede seguir aunque se hayan quitado todos los temas */
const pool=banco().length?banco():palabras(temas);let free=pool.filter(p=>!st.used.includes(p[1]));if(!free.length){const w=pool.map(p=>p[1]);st.used=st.used.filter(x=>!w.includes(x));free=pool}
const [c,w]=free[rnd(free.length)];st.used.push(w);const ids=st.n.map((_,i)=>i),imp=[];while(imp.length<st.k)imp.push(ids.splice(rnd(ids.length),1)[0]);
Object.assign(st,{v:'pass',i:0,imp,w,cat:c,first:Math.random()<.85?ids[rnd(ids.length)]:rnd(st.n.length),left:180,sel:[],out:[],rn:1,rd:st.rd+1})}
function run(){clearInterval(tick);let p=performance.now();tick=setInterval(()=>{const n=performance.now(),b=Math.ceil(st.left);st.left-=(n-p)/1000;p=n;const c=document.getElementById('clk');if(!c||st.left<=0){clearInterval(tick);if(c){c.textContent='¡A votar!';[523,392,523].forEach((f,i)=>beep(f,.3,i*.2))}return}if(Math.ceil(st.left)!==b){c.textContent=mmss();guardaPartida('duende',st);if(st.left<5)beep(880,.08)}},200)}
/* inocentes: 1 punto si ganan. Impostores: 2 si adivinan, 3 si llegan a ser tantos como los inocentes */
function finish(r){st.res=r;st.v='end';st.n.forEach((_,i)=>{const im=st.imp.includes(i);if(im!==(r==='town'))st.pts[i]+=r==='town'?1:r==='guess'?2:3});(r==='town'?[523,659,784,1046]:[392,370,349,523]).forEach((f,i)=>beep(f,.3,i*.14))}
/* otra ronda con la misma palabra: empieza la siguiente persona que siga en juego */
function ronda(){st.rn++;st.sel=[];st.left=180;do st.first=(st.first+1)%st.n.length;while(st.out.includes(st.first));st.v='talk';run()}
const A={tema(i){names();const e=elegidos(),t=temas[i];st.tem={...st.tem,[modo()]:e.includes(t)?e.filter(x=>x!==t):[...e,t]}},todos(){names();st.tem={...st.tem,[modo()]:elegidos().length===temas.length?[]:temas}},add(){names();st.n.push('')},del(i){names();st.n.splice(i,1);if(st.n.length<6)st.k=1},k1(){names();st.k=1},k2(){names();st.k=2},h1(){names();st.hint=true},h0(){names();st.hint=false},borra(){names();if(arm!=='b'){arm='b';cambio=Date.now();return}arm='';guarda('duende',null)},cero(){names();st.old=null;if(!viva('duende'))guarda('duende',null)},resume(){const s=lee('duende'),b=st;arm='';try{if(!s?.v)throw 0;st=seguro({...s,tem:b.tem});V[st.v]()}catch(e){guarda('duende',null);st=b;st.v='home';arm='x'}},
begin(){names();if(viva('duende')&&arm!=='n'){arm='n';cambio=Date.now();return}arm='';ajustes();st.n=nombres(st.n,'Jugador');st.pts=st.n.map(n=>st.old?.[n]||0);st.old=null;guarda('duende-ajustes',{...lee('duende-ajustes',{}),old:null});beep(660);deal()},
see(){st.v='see'},hide(){vibra(30);st.i++;st.v='pass';if(st.i>=st.n.length){st.v='talk';run()}},
vote(){clearInterval(tick);st.sel=[];st.v='vote'},pick(i){st.sel=st.sel[0]===i?[]:[i]},nadie(){ronda()},ronda(){ronda()},
reveal(){const x=st.sel[0];st.out.push(x);if(st.imp.includes(x)){st.v=impV()?'fuera':'last';beep(784,.3)}else if(impV()>=vivos().length-impV())finish('free');else{st.v='fuera';beep(196,.35,0,'square')}},
see2(){st.v='check'},yes(){finish('guess')},no(){finish('town')},deal,home(){guarda('duende',null);st.old=Object.fromEntries(st.n.map((n,i)=>[n,st.pts[i]]));st.v='home'}};
app.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const a=b.dataset.a,now=Date.now();if(now-cambio<350)return;A[a](+b.dataset.i);draw();if(a==='resume'&&st.v==='talk')run();if(a==='add')document.getElementById('n'+(st.n.length-1)).focus()});
/* si salen de la app con la palabra a la vista, se oculta */
const oculta=()=>{if(document.hidden&&st.v==='home'){names();ajustes()}if(document.hidden&&st.v==='see'){st.v='pass';draw()}};
document.addEventListener('visibilitychange',oculta);
draw();
return()=>{document.removeEventListener('visibilitychange',oculta);if(st.v==='home'){names();ajustes()}clearInterval(tick)};
}
