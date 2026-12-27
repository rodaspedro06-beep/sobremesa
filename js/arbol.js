import {esc,lee,guarda,beep,vibra,nombres} from './util.js';

export function mount(app){
const SEC=60;
const modes=[
{n:'Descríbela',d:'Explica la palabra sin decirla y sin usar las tres prohibidas. Tampoco valen señas.'},
{n:'Mímica',d:'Puras señas y gestos. Nada de hablar ni hacer sonidos.'},
{n:'Tararéala',d:'Tararea o silba la canción. No se vale cantar la letra.'},
{n:'Una sola palabra',d:'Da una única palabra como pista. Si no la sacan, pasa a la siguiente.'}];
const words=[
`Tamal|masa,hoja,comer;Ponche|frutas,caliente,tomar;Nacimiento|Jesús,figuras,pesebre;Cohetillos|ruido,medianoche,quemar;Santa Claus|regalos,rojo,trineo;Árbol de Navidad|luces,pino,esferas;Posada|cantar,pedir,casa;Reno|trineo,cuernos,animal;Aguinaldo|dinero,trabajo,diciembre;Villancico|cantar,canción,Navidad;Reyes Magos|tres,camello,estrella;Abrazo|brazos,apretar,cariño;Piñata|dulces,palo,romper;Intercambio de regalos|secreto,papelito,amigo;Uvas|doce,fruta,Año Nuevo;Estrella de Belén|cielo,reyes,brillar;Muñeco de nieve|zanahoria,frío,blanco;Pastor|ovejas,campo,cuidar;Pavo|ave,horno,cena;Suéter|frío,ropa,lana;Chimenea|fuego,humo,Santa;Medianoche|doce,hora,reloj;Moño|regalo,lazo,cinta;Pascua|flor,roja,planta;Calcetín navideño|pie,dulces,colgar;Chocolate caliente|taza,bebida,dulce;Duende|pequeño,orejas,ayudante;Recalentado|comida,mañana,sobras;Burrito de Belén|animal,María,canción;Estreno|ropa,nueva,ponerse;Galleta de jengibre|hornear,muñeco,dulce;Vela|fuego,cera,luz;Misa de gallo|iglesia,noche,padre;Siesta|dormir,tarde,cama`,
`Envolver un regalo;Amarrar tamales;Quemar cohetillos con miedo;Poner la estrella en el árbol;Santa atorado en la chimenea;Romper una piñata;Bailar con la abuelita;Un reno resfriado;Desenredar las luces;Recibir un regalo que no te gustó;Tomar ponche muy caliente;Comer demasiado;Dormirse antes de las doce;Hacer un muñeco de nieve;Cargar al Niño Dios;Tomar la foto familiar;El tío que baila solo;Buscar dónde escondieron los regalos;Pelar una uva;Montar un camello;Estrenar zapatos apretados;Subir a una escalera a poner luces;Lavar los platos de la cena;Un bebé abriendo regalos;Manejar el trineo;Perro asustado por los cohetes;Abrazar a todos a medianoche;Quemarse la lengua;Cantar en la iglesia;Hornear galletas;Un pavo escapando;Patinar en hielo;Ponerse un suéter muy pequeño;Hacer fila en el centro comercial`,
`Noche de paz;Jingle Bells;Campana sobre campana;Los peces en el río;El tamborilero;Feliz Navidad;Mi burrito sabanero;Rodolfo el reno;Ay del Chiquirritín;Blanca Navidad;Santa Claus llegó a la ciudad;El burrito de Belén;We Wish You a Merry Christmas;Adeste Fideles;Last Christmas;All I Want for Christmas Is You;Arre borriquito;Vamos, pastores, vamos;Joy to the World;Jingle Bell Rock;Hacia Belén va una burra;Cumpleaños feliz;La cucaracha;Luna de Xelajú;Cielito lindo;Estrellita, ¿dónde estás?;Los pollitos dicen;El año viejo;Deck the Halls;Let It Snow;La marcha nupcial;Himno Nacional`,
`Regalo;Nieve;Trineo;Campana;Ángel;Tamal;Familia;Fiesta;Esfera;Pesebre;Estrella;Barba;Frío;Cena;Bufanda;Juguete;Vaca;Camello;Oro;Ponche;Canela;Manzana;Pino;Luces;Beso;Abuela;Foto;Reloj;Cohete;Carta;Bota;Dulce;Oveja;Desvelo;Baile;Gorro;Corona;Silencio;Sorpresa;Brindis;Volcán;Marimba`].map(s=>s.split(';'));
words[2]=words[2].filter(w=>w!=='El burrito de Belén');
let st={v:'home',teams:['Familia tamal','Familia ponche'],pts:[0,0],turn:0,used:[[],[],[],[]],ok:[],no:[],left:SEC,w:'',hung:[]},tick,lastTap=0;
const g0=lee('arbol-ajustes');if(g0?.teams?.length>1)Object.assign(st,{teams:g0.teams,used:g0.used||st.used});
/* des: desempate, solo entre los equipos empatados */
const T=()=>st.des?st.des.eq[st.des.i]:st.turn%st.teams.length,RD=()=>st.des?4+st.des.r:Math.floor(st.turn/st.teams.length),M=()=>modes[RD()%4];
function next(){const k=RD()%4;let a=words[k].filter(w=>!st.used[k].includes(w));if(!a.length){st.used[k]=[];a=words[k].filter(w=>w!==st.w)}st.w=a[Math.random()*a.length|0];st.used[k].push(st.w)}
/* puntos de la superficie del árbol visibles desde la cámara del render, en fracciones de la imagen */
const SPOTS=[[0.2481,0.7187],[0.3057,0.7411],[0.4112,0.7558],[0.5501,0.758],[0.6661,0.7467],[0.74,0.726],[0.3361,0.6941],[0.4284,0.7075],[0.5421,0.7091],[0.6444,0.6984],[0.312,0.6002],[0.4035,0.6134],[0.5291,0.6166],[0.6442,0.6084],[0.71,0.5923],[0.3859,0.5699],[0.4744,0.5758],[0.5687,0.574],[0.6429,0.5651],[0.3385,0.4776],[0.3955,0.486],[0.4871,0.4899],[0.5832,0.4876],[0.6513,0.48],[0.3918,0.4508],[0.4532,0.4552],[0.5275,0.4557],[0.5951,0.4522],[0.422,0.3752],[0.5156,0.3771],[0.599,0.3737],[0.5124,0.3488]];
const orden=SPOTS.map((_,i)=>i*13%SPOTS.length);let vistas=st.hung.length;
const bola=t=>`<img src="img/esfera${t}.webp" alt="">`;
function tree(){const N=SPOTS.length,ini=Math.max(0,st.hung.length-N);const s=`<div class="arbol3d" role="img" aria-label="Árbol de Navidad con ${st.hung.length} esferas"><img src="img/arbol.webp" alt="">${st.hung.slice(-N).map((t,i)=>{const [x,y]=SPOTS[orden[(ini+i)%N]],k=i+ini-vistas;return `<i class="${k>=0?'nueva':''}" style="left:${x*100}%;top:${y*100}%${k>=0?`;animation-delay:${.15+Math.min(k,12)*.12}s`:''}">${bola(t)}</i>`}).join('')}</div>`;vistas=st.hung.length;return s}
const board=()=>`<div class="lista">${st.teams.map((n,i)=>`<div class="pts ${st.v==='ready'&&i===T()?'on':''}">${bola(i)}<span>${esc(n)}</span><b>${st.pts[i]}</b></div>`).join('')}</div>`;
const V={
home:()=>`${tree()}<div><h1>El árbol de la familia</h1><p>Un solo celular. Una persona da pistas y su equipo adivina: cada acierto cuelga una esfera.</p></div>
<div class="grupo"><h2>Equipos</h2>${st.teams.map((n,i)=>`<label class="tm">${bola(i)}<input id="team${i}" maxlength="22" value="${esc(n)}" aria-label="Nombre del equipo ${i+1}"></label>`).join('')}
<div class="nums">${st.teams.length<4?'<button data-a="more">Agregar equipo</button>':''}${st.teams.length>2?'<button data-a="less">Quitar equipo</button>':''}</div></div>${lee('arbol')?'<button data-a="resume">Continuar la partida pendiente</button>':''}<button class="go" data-a="begin">Empezar</button>`,
ready:()=>`${tree()}<div class="c"><p>Ronda ${RD()+1}${RD()<4?' de 4':`, desempate entre ${st.des.eq.map(i=>esc(st.teams[i])).join(' y ')}`}</p><h1>${M().n}</h1><p>${M().d}</p></div>${board()}<button class="go end" data-a="go">Le toca a ${esc(st.teams[T()])}</button><p class="c">Pásale el celular a quien dará las pistas.</p>`,
play:()=>`<div class="top"><span>${esc(st.teams[T()])}</span><span class="big" id="sec">${Math.ceil(st.left)}</span></div><div id="time" class="t"><i style="width:${st.left/SEC*100}%"></i></div>
<div class="card llena"><h2>${M().n}</h2><div class="big">${st.w.split('|')[0]}</div>${st.w.includes('|')?`<ul aria-label="Palabras prohibidas"><li>No puedes decir:</li>${st.w.split('|')[1].split(',').map(x=>`<li>${x}</li>`).join('')}</ul>`:''}</div>
<div class="ganadas" role="status" aria-label="${st.ok.length} aciertos">${bola(T()).repeat(st.ok.length)}</div><div class="nums"><button style="min-height:70px" data-a="skip">Pasar</button><button class="go" style="flex:1.5" data-a="hit">¡Adivinada!</button></div>`,
pausa:()=>`<div class="mid"><p>Turno en pausa</p><div class="big">${esc(st.teams[T()])}</div><p>Quedan ${Math.ceil(st.left)} segundos. Dale el celular a quien da las pistas.</p></div><button class="go" data-a="sigue">Seguir el turno</button>`,
sum:()=>{const g=st.pts[T()]-(st.tp??st.pts[T()]-st.ok.length);return `${tree()}<div class="c"><h1>${g>0?`¡${g} ${g===1?'esfera':'esferas'} más!`:'¡Se acabó el tiempo!'}</h1><p>${esc(st.teams[T()])}</p></div>${st.ok.length?`<p class="nota">Adivinadas: ${st.ok.join(', ')}</p>`:''}${st.no.length?`<p class="nota">Se quedaron: ${st.no.join(', ')}</p>`:''}
<div class="nums"><button data-a="minus" ${st.pts[T()]>0?'':'disabled'}>Quitar 1 punto</button><button data-a="plus">Sumar 1 punto</button></div>${board()}<button class="go end" data-a="cont">Continuar</button>`},
fin:()=>{const m=Math.max(...st.pts);return `${tree()}<div class="c"><h1>¡Gana ${esc(st.teams[st.pts.indexOf(m)])}!</h1><p>El árbol quedó con ${st.hung.length} esferas. ¡Feliz Navidad!</p></div>${board()}<button class="go end" data-a="again">Jugar otra vez</button>`}};
const ajustes=()=>guarda('arbol-ajustes',{teams:st.teams,used:st.used});
let antes='',cambio=0;
function draw(){app.className=st.v==='home'?'inicio':'';app.innerHTML=V[st.v]();if(st.v!==antes){scrollTo(0,0);cambio=Date.now()}antes=st.v;if(st.v!=='home'){guarda('arbol',st.v==='fin'?null:st);ajustes()}}
function names(){st.teams=st.teams.map((n,i)=>document.getElementById('team'+i)?.value.trim()??n)}
function run(){clearInterval(tick);let p=performance.now();tick=setInterval(()=>{const n=performance.now(),b=Math.ceil(st.left);st.left-=Math.min(.5,(n-p)/1000);p=n;const c=Math.ceil(st.left);if(c!==b)guarda('arbol',st);
if(st.left<=0){clearInterval(tick);st.no.push(st.w.split('|')[0]);st.v='sum';[440,330,220].forEach((f,i)=>beep(f,.3,i*.18));vibra(400);lastTap=Date.now()+500;draw();return}
if(c!==b&&c<=5)beep(880,.08);document.getElementById('sec').textContent=c;document.querySelector('#time i').style.width=st.left/SEC*100+'%'},100)}
const point=d=>{const t=T();if(d>0){st.pts[t]++;st.hung.push(t)}else if(st.pts[t]>0){st.pts[t]--;st.hung.splice(st.hung.lastIndexOf(t),1)}};
const A={more(){names();st.teams.push(['','','Familia buñuelo','Familia cohetillo'][st.teams.length])},less(){names();st.teams.pop()},
begin(){names();st.teams=nombres(st.teams,'Equipo');ajustes();vistas=0;Object.assign(st,{v:'ready',turn:0,des:null,pts:st.teams.map(()=>0),hung:[]})},
go(){Object.assign(st,{v:'play',ok:[],no:[],left:SEC,tp:st.pts[T()]});next();beep(660);run()},
hit(){st.ok.push(st.w.split('|')[0]);point(1);vibra(40);beep(784,.12);beep(1175,.2,.09);next()},skip(){st.no.push(st.w.split('|')[0]);beep(260,.1);next()},
plus(){point(1)},minus(){point(-1)},
cont(){if(st.des)st.des.i++;else st.turn++;st.v='ready';if(st.des?st.des.i<st.des.eq.length:st.turn<4*st.teams.length)return;
const m=Math.max(...st.pts),eq=st.pts.flatMap((p,i)=>p===m?[i]:[]);if(eq.length>1){st.des={eq,i:0,r:st.des?st.des.r+1:0};return}st.v='fin';[523,659,784,1046].forEach((f,i)=>beep(f,.4,i*.14))},
again(){st.hung=[];vistas=0;st.v='home'},resume(){const s=lee('arbol');if(s?.teams){st=s;vistas=st.hung.length;if(st.v==='play')st.v='pausa'}},sigue(){st.v='play';run()}};
app.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const n=Date.now();if(n<lastTap||n-cambio<350||/hit|skip/.test(b.dataset.a)&&n-lastTap<350)return;lastTap=n;A[b.dataset.a]();draw()});
/* si salen de la app a medio turno, el reloj se detiene y la palabra se oculta */
const oculta=()=>{if(document.hidden&&st.v==='play'){clearInterval(tick);st.v='pausa';draw()}};
document.addEventListener('visibilitychange',oculta);
draw();
return()=>{document.removeEventListener('visibilitychange',oculta);if(st.v==='home')names();ajustes();if(st.v!=='home'&&st.v!=='fin')guarda('arbol',st);clearInterval(tick)};
}
