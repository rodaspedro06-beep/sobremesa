import {ajuste,esc,lee,guarda,guardaPartida,viva,pendiente,beep,vibra,nombres,mix,navidad} from './util.js';
import {RETOS} from './palabras.js';

export function mount(app,ui={}){
const SEC=60;
/* cada reto es una ronda; st.plan guarda el orden de esta partida */
const NAV=navidad(),PIEZA=NAV?'esfera':'fruto',DEF={n:['Familia tamal','Familia ponche','Familia buñuelo','Familia cohetillo'],t:['Los Quetzales','Los Volcanes','Los Jaguares','Los Barriletes']},base=DEF[NAV?'n':'t'],otra=DEF[NAV?'t':'n'];
const lista=k=>{const p=RETOS[k].p;return((st.nav??NAV)&&p.n||p.t).split(';')};
let st={v:'home',teams:base.slice(0,2),pts:[0,0],turn:0,used:[],sel:RETOS.map((_,i)=>i),R:6,ok:[],no:[],left:SEC,w:'',hung:[]},tick,lastTap=0,arm='';
const g0=lee('arbol-ajustes');if(g0?.teams?.length>1)Object.assign(st,{teams:g0.teams.map(n=>otra.includes(n)?base[otra.indexOf(n)]:n),used:g0.used||[],sel:g0.sel?.length?g0.sel:st.sel,R:g0.R||6});
/* des: desempate, solo entre los equipos empatados */
const T=()=>st.des?st.des.eq[st.des.i]:st.turn%st.teams.length,RD=()=>st.des?RONDAS()+st.des.r:Math.floor(st.turn/st.teams.length),RONDAS=()=>st.plan?st.R:4,K=()=>st.plan?st.plan[RD()%st.plan.length]:RD()%4,M=()=>RETOS[K()];
function next(){const k=K(),todas=lista(k),u=st.used[k]=st.used[k]||[];let a=todas.filter(w=>!u.includes(w));if(!a.length){st.used[k]=u.filter(w=>!todas.includes(w));a=todas.filter(w=>w!==st.w)}st.w=a[Math.random()*a.length|0];st.used[k].push(st.w)}
/* un sorteo de retos sin repetir hasta usar todos los elegidos */
const sorteo=()=>{const p=[];while(p.length<st.R){let m=mix(st.sel);if(m.length>1&&m[0]===p[p.length-1])m.push(m.shift());p.push(...m)}return p.slice(0,st.R)};
/* puntos de la superficie del árbol visibles desde la cámara del render, en fracciones de la imagen */
const SPOTS=NAV?[[0.2481,0.7187],[0.3057,0.7411],[0.4112,0.7558],[0.5501,0.758],[0.6661,0.7467],[0.74,0.726],[0.3361,0.6941],[0.4284,0.7075],[0.5421,0.7091],[0.6444,0.6984],[0.312,0.6002],[0.4035,0.6134],[0.5291,0.6166],[0.6442,0.6084],[0.71,0.5923],[0.3859,0.5699],[0.4744,0.5758],[0.5687,0.574],[0.6429,0.5651],[0.3385,0.4776],[0.3955,0.486],[0.4871,0.4899],[0.5832,0.4876],[0.6513,0.48],[0.3918,0.4508],[0.4532,0.4552],[0.5275,0.4557],[0.5951,0.4522],[0.422,0.3752],[0.5156,0.3771],[0.599,0.3737],[0.5124,0.3488]]:[[0.5272,0.335],[0.4538,0.3608],[0.5013,0.2859],[0.5469,0.3813],[0.3997,0.3235],[0.5852,0.2958],[0.4648,0.4117],[0.4374,0.2593],[0.6199,0.3662],[0.3651,0.3717],[0.5576,0.2435],[0.5413,0.4358],[0.3555,0.2798],[0.6587,0.3104],[0.3951,0.4321],[0.4719,0.2133],[0.6367,0.4166],[0.3044,0.3404],[0.634,0.2404],[0.4857,0.4725],[0.3627,0.2267],[0.7046,0.3543],[0.3174,0.4194],[0.5435,0.1876],[0.6073,0.4688],[0.2756,0.2872],[0.7081,0.2677],[0.4027,0.4858],[0.4126,0.1784],[0.7143,0.4137],[0.2514,0.3789],[0.6334,0.1879]];
const orden=SPOTS.map((_,i)=>i*13%SPOTS.length);let vistas=st.hung.length;
const bola=t=>`<img src="img/${PIEZA}${t}.webp" alt="" decoding="sync">`;
function tree(){const N=SPOTS.length,ini=Math.max(0,st.hung.length-N);const s=`<div class="arbol3d" role="img" aria-label="Árbol con ${st.hung.length} ${PIEZA}s"><img src="img/${NAV?'arbol':'arbol-verde'}.webp" alt="" decoding="sync">${st.hung.slice(-N).map((t,i)=>{const [x,y]=SPOTS[orden[(ini+i)%N]],k=i+ini-vistas;return `<i class="${k>=0?'nueva':''}" style="left:${x*100}%;top:${y*100}%${k>=0?`;animation-delay:${.15+Math.min(k,12)*.12}s`:''}">${bola(t)}</i>`}).join('')}</div>`;vistas=st.hung.length;return s}
const board=()=>`<div class="lista">${st.teams.map((n,i)=>`<div class="pts ${st.v==='ready'&&i===T()?'on':''}">${bola(i)}<span>${esc(n)}</span><b>${st.pts[i]}</b></div>`).join('')}</div>`;
const resumen=s=>`${s.des?'Desempate':`Ronda ${Math.floor(s.turn/s.teams.length)+1} de ${s.plan?s.R:4}`}, le toca a <b>${esc(s.teams[s.des?s.des.eq[s.des.i]:s.turn%s.teams.length])}</b>. ${s.teams.map((n,i)=>esc(n)+': '+s.pts[i]).join(', ')}.`;
const V={
home:()=>`${tree()}<div class="c"><h1>El árbol de la familia</h1><p>Uno da pistas y su equipo adivina. Cada acierto cuelga ${NAV?'una esfera':'un fruto'}.</p></div>${pendiente('arbol',resumen,arm)}
<div class="grupo"><h2>Equipos</h2>${st.teams.map((n,i)=>`<label class="tm">${bola(i)}<input id="team${i}" maxlength="22" value="${esc(n)}" placeholder="Equipo ${i+1}" autocomplete="off" aria-label="Nombre del equipo ${i+1}"></label>`).join('')}
<div class="two">${st.teams.length<4?'<button data-a="more">Agregar equipo</button>':''}${st.teams.length>2?'<button data-a="less">Quitar equipo</button>':''}</div></div>
<div class="ajs">${ajuste('a-ron','Rondas',`${st.R}, unos ${Math.round(st.R*st.teams.length*1.5)} min`,`<p>Cada ronda es un reto distinto, de un minuto por equipo.</p><div class="nums">${[4,6,8,10].map(i=>`<button data-a="ron" data-i="${i}" aria-pressed="${st.R===i}">${i}</button>`).join('')}</div>`)}
${ajuste('a-retos','Retos',st.sel.length?`${st.sel.length} de ${RETOS.length}`:'Elige uno',`<div class="chips">${RETOS.map((r,i)=>`<button data-a="reto" data-i="${i}" aria-pressed="${st.sel.includes(i)}">${r.n}</button>`).join('')}</div><button class="txt" data-a="todos">${st.sel.length===RETOS.length?'Quitar todos':'Elegir todos'}</button>`)}</div>
${arm==='n'?'<div class="nota">Si empiezan otra, se borra la partida pendiente.</div>':''}<button class="go" data-a="begin" ${st.sel.length?'':'disabled'}>${arm==='n'?'Sí, borrar la pendiente y empezar':'Empezar'}</button>`,
ready:()=>`${tree()}<div class="c"><p>Ronda ${RD()+1}${!st.des?` de ${RONDAS()}`:`, desempate entre ${st.des.eq.map(i=>esc(st.teams[i])).join(' y ')}`}</p><h1>${M().n}</h1><p>${M().d}</p></div>${board()}<button class="go end" data-a="go">Le toca a ${esc(st.teams[T()])}</button><p class="c">Pásale el celular a quien dará las pistas.</p>`,
play:()=>`<div class="top"><span>${esc(st.teams[T()])}</span><span class="big" id="sec">${Math.ceil(st.left)}</span></div><div id="time" class="t"><i style="width:${st.left/SEC*100}%"></i></div>
<div class="card llena"><h2>${M().n}</h2><div class="big">${st.w.split('|')[0]}</div>${st.w.includes('|')&&M().r?`<div class="resp"><small>Respuesta, no la leas:</small>${st.w.split('|')[1]}</div>`:st.w.includes('|')?`<ul aria-label="Palabras prohibidas"><li>No puedes decir:</li>${st.w.split('|')[1].split(',').map(x=>`<li>${x}</li>`).join('')}</ul>`:''}</div>
<div class="ganadas" role="status" aria-label="${st.ok.length} aciertos">${bola(T()).repeat(Math.min(st.ok.length,7))}${st.ok.length>7?`<b>+${st.ok.length-7}</b>`:''}</div><div class="nums"><button style="min-height:70px" data-a="skip">Pasar</button><button class="go" style="flex:1.5" data-a="hit">¡Adivinada!</button></div>`,
pausa:()=>`<div class="mid"><p>Turno en pausa</p><div class="big">${esc(st.teams[T()])}</div><p>Quedan ${Math.ceil(st.left)} segundos. Dale el celular a quien da las pistas.</p></div><button class="go" data-a="sigue">Seguir el turno</button>`,
sum:()=>{const g=st.pts[T()]-(st.tp??st.pts[T()]-st.ok.length);return `${tree()}<div class="c"><h1>${g>0?`¡${g} ${g===1?PIEZA:PIEZA+'s'} más!`:'¡Se acabó el tiempo!'}</h1><p>${esc(st.teams[T()])}</p></div>${st.ok.length||st.no.length?`<div class="nota">${st.ok.length?`<p><b>Adivinadas:</b> ${st.ok.join(', ')}</p>`:''}${st.no.length?`<p><b>Se quedaron:</b> ${st.no.join(', ')}</p>`:''}</div>`:''}
<div class="nums"><button data-a="minus" ${st.pts[T()]>0?'':'disabled'}>Quitar 1 punto</button><button data-a="plus">Sumar 1 punto</button></div><button class="go end" data-a="cont">Continuar</button>`},
fin:()=>{const m=Math.max(...st.pts);return `${tree()}<div class="c"><h1>${st.pts.filter(p=>p===m).length>1?'¡Empate!':`¡Gana ${esc(st.teams[st.pts.indexOf(m)])}!`}</h1><p>El árbol quedó con ${st.hung.length} ${st.hung.length===1?PIEZA:PIEZA+'s'}. ${NAV?'¡Feliz Navidad!':'¡Bien jugado!'}</p></div>${board()}<button class="go end" data-a="again">Jugar otra vez</button>`}};
const ajustes=()=>guarda('arbol-ajustes',{teams:st.teams,used:st.used,sel:st.sel,R:st.R});
let antes='',cambio=0;
function draw(){app.className=st.v==='home'?'inicio':'v-'+st.v;app.innerHTML=V[st.v]();if(st.v!==antes){scrollTo(0,0);cambio=Date.now()}antes=st.v;if(st.v!=='home'){guardaPartida('arbol',st.v==='fin'?null:st);ajustes()}ui.final?.(/^(home|fin)$/.test(st.v)?null:()=>{clearInterval(tick);st.v='fin';draw()},'Gana el equipo que lleve más puntos hasta ahora.')}
function names(){st.teams=st.teams.map((n,i)=>document.getElementById('team'+i)?.value.trim()??n)}
function run(){clearInterval(tick);let p=performance.now();tick=setInterval(()=>{const n=performance.now(),b=Math.ceil(st.left);st.left-=Math.min(.5,(n-p)/1000);p=n;const c=Math.ceil(st.left);if(c!==b)guardaPartida('arbol',st);
if(st.left<=0){clearInterval(tick);st.no.push(st.w.split('|')[0]);st.v='sum';[440,330,220].forEach((f,i)=>beep(f,.3,i*.18));vibra(400);lastTap=Date.now()+500;draw();return}
if(c!==b&&c<=5)beep(880,.08);document.getElementById('sec').textContent=c;document.querySelector('#time i').style.width=st.left/SEC*100+'%'},100)}
const point=d=>{const t=T();if(d>0){st.pts[t]++;st.hung.push(t)}else if(st.pts[t]>0){st.pts[t]--;st.hung.splice(st.hung.lastIndexOf(t),1)}};
const A={ron(b){names();st.R=+b.dataset.i},reto(b){names();const i=+b.dataset.i,k=st.sel.indexOf(i);k<0?st.sel.push(i):st.sel.splice(k,1)},todos(){names();st.sel=st.sel.length===RETOS.length?[]:RETOS.map((_,i)=>i)},
more(){names();st.teams.push(base[st.teams.length])},less(){names();st.teams.pop()},
borra(){names();if(arm!=='b'){arm='b';cambio=Date.now();return}arm='';guarda('arbol',null)},
begin(){names();if(viva('arbol')&&arm!=='n'){arm='n';cambio=Date.now();return}arm='';st.teams=nombres(st.teams,'Equipo');ajustes();vistas=0;Object.assign(st,{v:'ready',turn:0,des:null,nav:NAV,plan:sorteo(),pts:st.teams.map(()=>0),hung:[]})},
go(){Object.assign(st,{v:'play',ok:[],no:[],left:SEC,tp:st.pts[T()]});next();beep(660);run()},
hit(){st.ok.push(st.w.split('|')[0]);point(1);vibra(40);beep(784,.12);beep(1175,.2,.09);next()},skip(){st.no.push(st.w.split('|')[0]);beep(260,.1);next()},
plus(){point(1)},minus(){point(-1)},
cont(){if(st.des)st.des.i++;else st.turn++;st.v='ready';if(st.des?st.des.i<st.des.eq.length:st.turn<RONDAS()*st.teams.length)return;
const m=Math.max(...st.pts),eq=st.pts.flatMap((p,i)=>p===m?[i]:[]);if(eq.length>1){st.des={eq,i:0,r:st.des?st.des.r+1:0};return}st.v='fin';[523,659,784,1046].forEach((f,i)=>beep(f,.4,i*.14))},
again(){st.hung=[];st.nav=undefined;st.plan=null;vistas=0;st.v='home'},resume(){const s=lee('arbol'),b=st;arm='';try{if(!s?.v)throw 0;st={...st,...s};vistas=st.hung.length;if(st.v==='play')st.v='pausa';V[st.v]()}catch(e){guarda('arbol',null);st=b;st.v='home';arm='x'}},sigue(){st.v='play';run()}};
app.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const n=Date.now();if(n<lastTap||n-cambio<350||/^(hit|skip)$/.test(b.dataset.a)&&n-lastTap<350)return;lastTap=n;A[b.dataset.a](b);draw()});
/* si salen de la app a medio turno, el reloj se detiene y la palabra se oculta */
const oculta=()=>{if(document.hidden&&st.v==='home'){names();ajustes()}if(document.hidden&&st.v==='play'){clearInterval(tick);st.v='pausa';draw()}};
document.addEventListener('visibilitychange',oculta);
draw();
return()=>{document.removeEventListener('visibilitychange',oculta);if(st.v==='home')names();ajustes();if(st.v!=='home'&&st.v!=='fin')guardaPartida('arbol',st);clearInterval(tick)};
}
