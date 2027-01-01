import {esc,rnd,mix,lee,guarda,beep,vibra,render,nombres} from './util.js';

/* infiltrados y tamaño de cada misión según cuántos juegan */
const MALOS={5:2,6:2,7:3,8:3,9:3,10:4},
  TAM={5:[2,3,2,3,3],6:[2,3,4,3,4],7:[2,3,3,4,4],8:[3,4,4,5,5],9:[3,4,4,5,5],10:[3,4,4,5,5]},
  PALABRA=['','un','dos','tres','cuatro','cinco'];

export function mount(app){
let st={v:'home',n:Array(7).fill(''),enl:true,pts:[],rol:[],i:0,lid:0,m:0,res:[],rech:0,eq:[],votos:[],hist:[],gana:'',porque:'',sos:-1,old:null},antes='',cambio=0;
const g0=lee('infiltrados-ajustes');if(g0?.n?.length>4)Object.assign(st,g0);
/* rol: 'a' agente, 'i' infiltrado, 'e' enlace (agente que conoce a los infiltrados) */
const N=()=>st.n.length,nm=i=>esc(st.n[i]),y=a=>a.length<2?a.map(nm).join(''):a.slice(0,-1).map(nm).join(', ')+' y '+nm(a[a.length-1]);
const malos=()=>st.rol.flatMap((r,i)=>r==='i'?[i]:[]),tam=()=>TAM[N()][st.m],nece=m=>N()>6&&m===3?2:1;
const cuenta=r=>st.res.filter(x=>x.ok===r).length;
const ag=(oculto,chico)=>render('agente'+(oculto?'-oculto':''),oculto?'':'Agente de lentes oscuros detrás de un maletín',chico?'heroe chico':'heroe');
const pista=()=>`<div class="mis" role="img" aria-label="${cuenta(true)} misiones cumplidas y ${cuenta(false)} saboteadas">${TAM[N()].map((t,i)=>{const r=st.res[i];return `<div class="${r?r.ok?'bien':'mal':i===st.m?'hoy':''}"><b>${r?r.ok?'✓':'✕':t}</b>${!r&&nece(i)>1?'<small>2 sabotajes</small>':''}</div>`}).join('')}</div>`;
const reglas=`<details class="nota"><summary>Cómo se juega</summary><ol><li><b>Dos bandos.</b> Los agentes quieren cumplir 3 misiones. Los infiltrados, sabotear 3. Solo los infiltrados saben quiénes son.</li><li><b>El líder elige equipo</b> para la misión. Todos discuten: acusen, defiéndanse, mientan.</li><li><b>Votan con el pulgar</b>, todos a la vez. Si gana el sí, el equipo va a la misión. Si no, el liderazgo pasa al siguiente. La quinta propuesta seguida va sin votar.</li><li><b>La misión es secreta.</b> Cada quien del equipo elige cumplir o sabotear. Se revela cuántos sabotajes hubo, pero no de quién. Basta uno para arruinarla. Con 7 o más jugadores, la cuarta misión aguanta uno y se necesitan dos.</li><li><b>El enlace</b> es un agente que sabe quiénes son los infiltrados, pero no debe delatarse. Si los agentes ganan, los infiltrados tienen un intento para adivinar quién es y robarse la victoria.</li></ol></details>`;
const board=()=>`<div class="two">${st.n.map((n,i)=>[i,st.pts[i]]).sort((a,b)=>b[1]-a[1]).map(([i,p])=>`<div class="score ${st.rol[i]==='i'?'malo':''}"><span>${nm(i)}<small>${{a:'Agente',i:'Infiltrado',e:'Enlace'}[st.rol[i]]}</small></span><b>${p}</b></div>`).join('')}</div>`;
const V={
home:()=>`${ag()}<div><h1>Los infiltrados</h1><p>Son un equipo de agentes, pero ${PALABRA[MALOS[N()]]} de ustedes ${MALOS[N()]>1?'trabajan':'trabaja'} para el otro bando. De 5 a 10 personas; con 7 queda perfecto. Unos 30 minutos.</p></div>${reglas}
<div class="grupo"><div><h2>Jugadores</h2><p>Escríbanlos en el orden en que están sentados. ${N()-MALOS[N()]} agentes contra ${MALOS[N()]} infiltrados.</p></div><div class="two">${st.n.map((n,i)=>`<div class="p"><input id="n${i}" maxlength="14" value="${esc(n)}" placeholder="Jugador ${i+1}" aria-label="Nombre del jugador ${i+1}" autocomplete="off">${N()>5?`<button data-a="del" data-i="${i}" aria-label="Quitar jugador ${i+1}">✕</button>`:''}</div>`).join('')}${N()<10?'<button data-a="add">Agregar</button>':''}</div></div>
<div class="grupo"><div><h2>Enlace</h2><p>Un agente conoce a los infiltrados. Si es su primera vez, pueden jugar sin él.</p></div><div class="two"><button data-a="e1" aria-pressed="${st.enl}">Con enlace</button><button data-a="e0" aria-pressed="${!st.enl}">Sin enlace</button></div></div>
${st.old&&Object.values(st.old).some(Boolean)?'<div class="nota">Cada quien conserva sus puntos mientras no cambie su nombre.</div><button data-a="cero">Empezar de cero</button>':''}${lee('infiltrados')?'<button data-a="resume">Continuar la partida pendiente</button>':''}<button class="go" data-a="begin">Repartir papeles</button>`,
pass:()=>`${ag(1)}<div class="card llena" style="min-height:200px"><p>Pásale el celular a</p><div class="big">${nm(st.i)}</div><p>Que nadie más vea la pantalla.</p></div><button class="go" data-a="see">Soy yo, ver mi papel</button>`,
see:()=>{const r=st.rol[st.i],k=MALOS[N()],o=malos().filter(i=>i!==st.i);return `<div class="card llena">${ag(1)}<p>Tu papel secreto</p><div class="big">${{a:'Eres agente',i:'Eres infiltrado',e:'Eres el enlace'}[r]}</div><p>${r==='a'?`Cumple 3 misiones. Hay ${k} infiltrados y no sabes quiénes son. Desconfía de todos.`:r==='i'?`Los infiltrados son tú, <b>${y(o)}</b>. Saboteen 3 misiones sin que los descubran.`:`Eres agente y sabes quiénes son los infiltrados: <b>${y(malos())}</b>. Ayuda sin delatarte: si adivinan quién eres, pierden.`}</p></div><button class="go" data-a="hide">Ocultar y seguir</button>`},
propone:()=>{const t=tam(),f=t-st.eq.length;return `${pista()}<div class="c"><p>Misión ${st.m+1}. ${st.rech<4?`Propuesta ${st.rech+1} de 5`:'Última propuesta: va sin votar'}</p><h1>Lidera ${nm(st.lid)}</h1><p>Elige ${t} personas para la misión. Puedes incluirte.${nece(st.m)>1?' Esta vez se necesitan 2 sabotajes para arruinarla.':''}</p></div><div class="two">${st.n.map((n,i)=>`<button data-a="pick" data-i="${i}" aria-pressed="${st.eq.includes(i)}">${nm(i)}</button>`).join('')}</div>${st.hist.length?`<details class="nota"><summary>Misiones anteriores</summary>${st.hist.map((h,i)=>`<p><b>${i+1}.</b> ${y(h.eq)}: ${h.f?h.f+(h.f>1?' sabotajes':' sabotaje'):'sin sabotajes'}</p>`).join('')}</details>`:''}<button class="go end" data-a="${st.rech<4?'avotar':'manda'}" ${f?'disabled':''}>${f?`${f>1?'Faltan':'Falta'} ${f}`:st.rech<4?'Que voten':'Enviar a la misión'}</button>`},
voto:()=>`${pista()}<div class="mid"><p>El equipo de ${nm(st.lid)}</p><div class="big" style="font-size:clamp(28px,8vw,40px)">${y(st.eq)}</div><p>Discutan. A la cuenta de tres, todos votan a la vez: pulgar arriba o pulgar abajo. El empate cuenta como no.</p></div><div class="two"><button data-a="no" style="min-height:64px">Ganó el no</button><button class="go" data-a="manda">Ganó el sí</button></div><button data-a="cambia">Cambiar el equipo</button>`,
turno:()=>`${ag(1)}<div class="card llena" style="min-height:200px"><p>Misión ${st.m+1}. Pásale el celular a</p><div class="big">${nm(st.eq[st.i])}</div><p>Va a decidir en secreto.</p></div><button class="go" data-a="abre">Soy yo, decidir</button>`,
elige:()=>`<div class="card llena"><p>${nm(st.eq[st.i])}, ¿qué haces?</p><p>Los agentes siempre cumplen: si eres agente, cualquier botón cuenta como cumplir.</p></div><div class="two"><button class="dec" data-a="dec" data-i="1">Cumplir</button><button class="dec" data-a="dec" data-i="0">Sabotear</button></div>`,
listo:()=>`<div class="mid">${ag(1,1)}<div class="big">El equipo volvió</div><p>Pongan el celular al centro. Que todos vean el resultado.</p></div><button class="go" data-a="revela">Revelar la misión</button>`,
mision:()=>{const r=st.res[st.res.length-1],h=st.hist[st.hist.length-1];return `${pista()}<div class="cartas">${h.v.map((x,i)=>`<div class="${x?'bien':'mal'}" style="animation-delay:${i*.45}s"><b>${x?'✓':'✕'}</b><span>${x?'Cumplida':'Sabotaje'}</span></div>`).join('')}</div><div class="mid tarde" style="animation-delay:${h.v.length*.45}s"><div class="big">${r.ok?'Misión cumplida':'Misión saboteada'}</div><p>${h.f?`Hubo ${h.f} ${h.f>1?'sabotajes':'sabotaje'} en el equipo de ${y(h.eq)}.${r.ok?' No alcanzó: se necesitaban 2.':''}`:`Fueron ${y(h.eq)}. Nadie saboteó… esta vez.`}</p></div><button class="go end" data-a="sigue">${cuenta(true)>2||cuenta(false)>2?'Ver el final':'Siguiente misión'}</button>`},
caza:()=>`${pista()}<div><h1>Falta un golpe</h1><p>Los agentes cumplieron 3 misiones, pero los infiltrados todavía pueden ganar. <b>${y(malos())}</b>: hablen entre ustedes y señalen a quien creen que es el enlace.</p></div><div class="two">${st.n.map((n,i)=>st.rol[i]==='i'?'':`<button data-a="sos" data-i="${i}" aria-pressed="${st.sos===i}">${nm(i)}</button>`).join('')}</div><button class="go end" data-a="acusa" ${st.sos<0?'disabled':''}>Señalar</button>`,
end:()=>`${st.gana==='a'?render('trofeo','','heroe chico trofeo'):ag(0,1)}<div class="c"><h1>${st.gana==='a'?'¡Ganan los agentes!':'¡Ganan los infiltrados!'}</h1><p>${st.porque} Los infiltrados eran <b>${y(malos())}</b>.</p><p>Un punto para cada ganador.</p></div>${pista()}${board()}<button class="go end" data-a="otra">Otra partida</button><button data-a="home">Cambiar jugadores</button>`};
const ajustes=()=>guarda('infiltrados-ajustes',{n:st.n,enl:st.enl,old:st.old});
/* al salir o reabrir nunca queda a la vista un papel ni una decisión */
const seguro=s=>{if(s.v==='see')s.v='pass';if(s.v==='elige')s.v='turno';return s};
function draw(){app.className=st.v==='home'?'inicio':'v-'+st.v;app.innerHTML=V[st.v]();if(st.v!=='home')guarda('infiltrados',st.v==='end'?null:st);const k=st.v+st.i+st.m+st.rech;if(k!==antes){cambio=Date.now();scrollTo(0,0)}antes=k}
function names(){st.n=st.n.map((n,i)=>document.getElementById('n'+i)?.value.trim()??n)}
function reparte(){const r=[...Array(MALOS[N()]).fill('i')];if(st.enl)r.push('e');while(r.length<N())r.push('a');Object.assign(st,{v:'pass',rol:mix(r),i:0,lid:rnd(N()),m:0,res:[],rech:0,eq:[],votos:[],hist:[],gana:'',porque:'',sos:-1});beep(660)}
const pasa=()=>{st.lid=(st.lid+1)%N();st.eq=[]};
function fin(g,p){st.gana=g;st.porque=p;st.v='end';st.rol.forEach((r,i)=>{if((r==='i')===(g==='i'))st.pts[i]++});(g==='a'?[523,659,784,1046]:[392,370,349,262]).forEach((f,i)=>beep(f,.35,i*.15))}
const A={add(){names();st.n.push('')},del(i){names();st.n.splice(i,1)},e1(){names();st.enl=true},e0(){names();st.enl=false},
begin(){names();ajustes();st.n=nombres(st.n,'Jugador');st.pts=st.n.map(n=>st.old?.[n]||0);st.old=null;reparte()},otra(){reparte()},
home(){st.old=Object.fromEntries(st.n.map((n,i)=>[n,st.pts[i]]));guarda('infiltrados',null);st.v='home'},cero(){names();st.old=null},
resume(){const s=lee('infiltrados');if(s?.rol?.length)st=seguro(s)},
see(){st.v='see'},hide(){vibra(30);st.i++;st.v=st.i>=N()?'propone':'pass'},
pick(i){const k=st.eq.indexOf(i);if(k>=0)st.eq.splice(k,1);else if(st.eq.length<tam())st.eq.push(i);else vibra(40)},
avotar(){st.v='voto'},cambia(){st.v='propone'},no(){st.rech++;pasa();st.v='propone';beep(196,.3,0,'square')},
/* el orden de paso es el de la mesa, no el de elección */
manda(){st.eq.sort((a,b)=>a-b);st.votos=[];st.i=0;st.v='turno';beep(523)},abre(){st.v='elige'},
dec(i){st.votos.push(i===0&&st.rol[st.eq[st.i]]==='i'?0:1);vibra(30);st.i++;st.v=st.i>=st.eq.length?'listo':'turno'},
revela(){const f=st.votos.filter(x=>!x).length,ok=f<nece(st.m);st.res.push({ok});st.hist.push({eq:[...st.eq],f,v:[...st.votos].sort((a,b)=>b-a)});st.votos=[];st.v='mision';st.hist[st.hist.length-1].v.forEach((x,i)=>beep(x?587:165,.25,i*.45+.1,x?'triangle':'square'))},
sigue(){if(cuenta(false)>2)return fin('i','Sabotearon 3 misiones.');if(cuenta(true)>2){if(st.rol.includes('e')){st.v='caza';return}return fin('a','Cumplieron 3 misiones.')}st.m++;st.rech=0;pasa();st.v='propone'},
sos(i){st.sos=i},acusa(){const e=st.rol.indexOf('e');st.sos===e?fin('i',`Descubrieron al enlace: era <b>${nm(e)}</b>.`):fin('a',`Señalaron a ${nm(st.sos)}, pero el enlace era <b>${nm(e)}</b>.`)}};
app.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled||Date.now()-cambio<350)return;const a=b.dataset.a;A[a](+b.dataset.i);draw();if(a==='add')document.getElementById('n'+(N()-1)).focus()});
const oculta=()=>{if(document.hidden&&/^(see|elige)$/.test(st.v)){seguro(st);draw()}};
document.addEventListener('visibilitychange',oculta);
draw();
return()=>{document.removeEventListener('visibilitychange',oculta);if(st.v==='home'){names();ajustes()}};
}
