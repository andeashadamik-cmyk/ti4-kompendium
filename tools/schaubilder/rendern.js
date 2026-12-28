/* Aufruf: node rendern.js <Ordner mit node_modules/three> <Zielordner> [Szene …]
   Einmalig: npm i three@0.170.0 in einem beliebigen Ordner. Ergebnis: PNG je Szene. */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const [,,drei,ziel,...nur]=process.argv;const HTML='<body style="margin:0;background:#000"><script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><script type="module" src="/szenen.js"></script>';
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];if(u==='/'){r.setHeader('content-type','text/html');return r.end(HTML)}const f=u==='/szenen.js'?path.join(__dirname,'szenen.js'):path.join(drei,'node_modules',path.normalize(u));fs.readFile(f,(e,d)=>{r.setHeader('content-type','text/javascript');if(e)r.statusCode=404;r.end(d||'')})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1200,height:750}});p.on('pageerror',e=>console.log('FEHLER',e.message));p.on('console',m=>{if(m.type()==='error')console.log('Konsole',m.text())});
 await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForFunction('window.fertig',{timeout:30000});fs.mkdirSync(ziel,{recursive:true});
 for(const n of (nur.length?nur:await p.evaluate('NAMEN'))){const t=Date.now();try{const d=await p.evaluate(n=>{bild(n);return document.querySelector('canvas').toDataURL('image/png')},n);fs.writeFileSync(path.join(ziel,n+'.png'),Buffer.from(d.split(',')[1],'base64'));console.log(n,((Date.now()-t)/1000).toFixed(1)+' s')}catch(e){console.log('FEHLER',n,e.message.slice(0,300))}}
 await b.close();srv.close()});
