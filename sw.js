// Sube este número cada vez que publiques cambios: así los celulares reciben la versión nueva
const VERSION='sobremesa-11';
const ARCHIVOS=['./','index.html','app.css','manifest.webmanifest','js/app.js','js/util.js','js/arbol.js','js/duende.js','js/infiltrados.js','js/concurso.js','js/preguntas.js','js/palabras.js','fonts/bagel.woff2','fonts/onest.woff2',
  ...['arbol','duende','duende-oculto','arbol-verde','impostor','impostor-oculto','agente','host','agente-oculto','concurso','trofeo',...[0,1,2,3,4].map(i=>'pulsador'+i),...[0,1,2,3].map(i=>'esfera'+i),...[0,1,2,3].map(i=>'fruto'+i)].map(n=>`img/${n}.webp`),'iconos/icono-192.png','iconos/icono-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(ARCHIVOS.map(u=>new Request(u,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('sobremesa-')&&x!==VERSION).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='activar')self.skipWaiting()});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(caches.open(VERSION).then(async c=>(await c.match(e.request,{ignoreSearch:true}))||(e.request.mode==='navigate'&&await c.match('index.html'))||fetch(e.request)));
});
