import {viva,guarda,cierraAjustes,cambiaSonido,estaMudo,despierta,modo,navidad,cambiaModo} from './util.js';
const JUEGOS={
  arbol:{n:()=>'El árbol de la familia',d:'Describe, actúa, dibuja y más retos. De 2 a 4 equipos.',img:()=>navidad()?'arbol':'arbol-verde',color:()=>navidad()?'#b3122c':'#b9480f',carga:()=>import('./arbol.js')},
  duende:{n:()=>navidad()?'El duende impostor':'El impostor',d:'Uno no sabe la palabra. De 3 a 12 personas.',img:()=>navidad()?'duende':'impostor',color:()=>'#1c46b8',carga:()=>import('./duende.js')},
  infiltrados:{n:()=>'Los infiltrados',d:'Agentes contra traidores. De 5 a 10 personas, ideal para 7.',img:()=>'agente',color:()=>'#6b2160',carga:()=>import('./infiltrados.js')},
  concurso:{n:()=>'Noche de concurso',d:'Trivia por turnos o en tablero. De 2 a 5 equipos.',img:()=>'concurso',color:()=>'#00646d',carga:()=>import('./concurso.js')}};
const raiz=document.getElementById('raiz'),aviso=document.getElementById('aviso'),tema=document.querySelector('meta[name=theme-color]');
const ico={atras:'<path d="M15 5l-7 7 7 7"/>',son:'<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16 9q3 3 0 6M18.5 6q6 6 0 12"/>',mudo:'<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16.5 9.5l5 5M21.5 9.5l-5 5"/>'};
const svg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ico[k]}</svg>`;
/* la versión nueva entra sola, pero solo desde la portada: nunca interrumpe una partida */
let nueva=null;const aplica=()=>{if(nueva&&!JUEGOS[location.hash.slice(1)]){nueva.postMessage('activar');nueva=null}};
let salir=null,desdePortada=false,instalar=null,turno=0;

function portada(){
  raiz.innerHTML=`<div id="portada"><header><h1>Sobremesa</h1>${instalar?'<button id="instalar">Instalar</button>':''}</header><div id="modo" role="group" aria-label="Modo de juego"><button data-m="navidad" aria-pressed="${navidad()}">Navidad</button><button data-m="siempre" aria-pressed="${!navidad()}">Todo el año</button></div>${Object.entries(JUEGOS).map(([k,j])=>`<a class="banda ${k}" href="#${k}"><div><h2>${j.n()}</h2>${viva(k)?'<span class="sigue">Partida pendiente</span>':''}<p>${j.d}</p></div><img src="img/${j.img()}.webp" alt=""></a>`).join('')}</div>`;
  for(const b of document.querySelectorAll('#modo button'))b.onclick=()=>{cambiaModo(b.dataset.m);desdePortada=true;pinta()};
  document.getElementById('instalar')?.addEventListener('click',async()=>{const p=instalar;instalar=null;p.prompt();await p.userChoice;pinta()});
}
async function juego(k){
  const yo=++turno,j=JUEGOS[k];let m;
  try{m=await j.carga()}catch(e){if(yo===turno){raiz.innerHTML='<main><div class="mid"><div class="big">No se pudo abrir el juego</div><p>Conéctate a internet una vez para terminar de descargarlo.</p></div><button class="go">Volver a los juegos</button></main>';raiz.querySelector('button').onclick=()=>{history.replaceState(null,'',location.pathname+location.search);location.reload()}}return}
  if(yo!==turno)return;
  raiz.innerHTML=`<nav class="barra"><button id="atras" aria-label="Volver a los juegos">${svg('atras')}</button><div><button id="final" hidden>Terminar</button><button id="sonido"></button></div></nav><main></main><dialog id="cierre" aria-labelledby="cierre-t"><h2 id="cierre-t">¿Terminar la partida?</h2><p></p><button class="go" value="fin"></button><button value="extra"></button><button class="txt" value="no">Seguir jugando</button></dialog>`;
  /* cada juego dice en cada pantalla si se puede terminar, qué pasa y, si hay, otra salida */
  const bf=document.getElementById('final'),dlg=document.getElementById('cierre'),[si,otra,no]=dlg.querySelectorAll('button');let fin=null;
  const ui={final(f,txt='',extra=null){fin=f&&{f,txt,extra};bf.hidden=!f;if(!f&&dlg.open)dlg.close()}};
  bf.onclick=()=>{if(!fin)return;dlg.querySelector('p').textContent=fin.txt;si.textContent='Ir al final';otra.hidden=!fin.extra;otra.textContent=fin.extra?.t||'';dlg.showModal()};
  si.onclick=()=>{const x=fin;dlg.close();x?.f()};otra.onclick=()=>{const x=fin;dlg.close();x?.extra?.f()};no.onclick=()=>dlg.close();
  dlg.onclick=e=>{if(e.target===dlg)dlg.close()};cierraAjustes();
  const s=document.getElementById('sonido'),pon=()=>{s.innerHTML=svg(estaMudo()?'mudo':'son');s.setAttribute('aria-label',estaMudo()?'Activar sonido':'Silenciar')};
  pon();s.onclick=()=>{cambiaSonido();pon()};
  document.getElementById('atras').onclick=()=>{if(desdePortada)history.back();else{history.replaceState(null,'',location.pathname+location.search);pinta()}};
  const abre=()=>m.mount(raiz.querySelector('main'),ui);
  /* si unos ajustes guardados están dañados, se descartan en vez de dejar la pantalla en blanco */
  try{salir=abre()}catch(e){guarda(k,null);guarda(k+'-ajustes',null);salir=abre()}
  despierta(true);
}
async function ruta(){
  const k=location.hash.slice(1),j=JUEGOS[k];
  salir?.();salir=null;document.body.className=(j?k+' ':'')+modo();tema.content=(j||JUEGOS.arbol).color();document.title=j?j.n()+' | Sobremesa':'Sobremesa';
  if(j)await juego(k);else{turno++;portada();despierta(false)}
  scrollTo(0,0);aplica();
}
function pinta(){
  const suave=matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(document.startViewTransition&&!suave&&!document.hidden){const v=document.startViewTransition(ruta);for(const p of [v.ready,v.finished,v.updateCallbackDone])p.catch(()=>{})}else ruta();
}
addEventListener('hashchange',e=>{desdePortada=!JUEGOS[new URL(e.oldURL).hash.slice(1)];pinta()});
document.addEventListener('visibilitychange',()=>{if(salir)despierta(!document.hidden)});
addEventListener('beforeinstallprompt',e=>{e.preventDefault();instalar=e;if(!salir&&!JUEGOS[location.hash.slice(1)])portada()});
addEventListener('appinstalled',()=>{instalar=null;if(!salir)portada()});
ruta();

function avisa(t,b,f){aviso.innerHTML='<p></p><button></button>';aviso.firstChild.textContent=t;aviso.lastChild.textContent=b;aviso.lastChild.onclick=()=>{aviso.hidden=true;f?.()};aviso.hidden=false}
// Sin conexión y actualizaciones
if('serviceWorker' in navigator&&location.protocol.startsWith('http')&&self===top)addEventListener('load',async()=>{
  try{
    const habia=!!navigator.serviceWorker.controller,r=await navigator.serviceWorker.register('sw.js');
    const lista=w=>{if(!w||!habia)return;const ya=()=>{if(w.state==='installed'){nueva=w;aplica()}};ya();w.addEventListener('statechange',ya)};
    lista(r.waiting);lista(r.installing);r.addEventListener('updatefound',()=>lista(r.installing));
    /* la app instalada puede pasar días abierta: se busca una versión nueva cada vez que vuelven a ella */
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})});
    if(habia)navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});
  }catch(e){}
});
// En iPhone no existe el botón de instalar: se explica una vez
if(/iphone|ipad/i.test(navigator.userAgent)&&!navigator.standalone&&self===top){let v;try{v=localStorage.getItem('sobremesa-ios');localStorage.setItem('sobremesa-ios','1')}catch(e){}if(!v)avisa('Para instalarla: toca Compartir y luego “Agregar a inicio”.','Entendido')}
