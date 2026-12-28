(function(){
var KEY="ti4tisch",sel=[],on=false;
function load(){try{var d=JSON.parse(localStorage.getItem(KEY)||"{}");sel=d.sel||[];on=!!d.on;}catch(e){}}
function save(){try{localStorage.setItem(KEY,JSON.stringify({sel:sel,on:on}));}catch(e){}}
var boxes=[].slice.call(document.querySelectorAll('#tisch input[type=checkbox]'));
var msg=document.getElementById('tMsg');
function apply(){
  var act=on&&sel.length>0;
  document.querySelectorAll('aside .fx[data-id]').forEach(function(d){var h=act&&sel.indexOf(d.dataset.id)<0;d.dataset.tischHidden=h?'1':'0';d.style.display=h?"none":"";});
  document.querySelectorAll('main section[data-fid]').forEach(function(s){s.style.display=(!act||sel.indexOf(s.dataset.fid)>-1)?"":"none";});
  document.querySelectorAll('#spick tr[data-id]').forEach(function(r){r.style.display=(!act||sel.indexOf(r.dataset.id)>-1)?"":"none";r.classList.toggle('hl',sel.indexOf(r.dataset.id)>-1);});
  msg.textContent=act?("Ansicht gefiltert: "+sel.length+" Fraktionen"):(sel.length?sel.length+" gewählt – Filter aus":"Keine Auswahl");
}
boxes.forEach(function(b){b.checked=false;b.addEventListener('change',function(){sel=boxes.filter(function(x){return x.checked}).map(function(x){return x.value});save();apply();});});
document.getElementById('tOn').addEventListener('click',function(){if(!sel.length){msg.textContent="Bitte zuerst Fraktionen wählen.";return;}on=true;save();apply();});
document.getElementById('tOff').addEventListener('click',function(){on=false;save();apply();});
document.getElementById('tClr').addEventListener('click',function(){sel=[];on=false;boxes.forEach(function(b){b.checked=false});save();apply();});
load();boxes.forEach(function(b){b.checked=sel.indexOf(b.value)>-1});apply();
// Nachbarschafts-Analyse
var O=window.TI4OPP,P=window.TI4PAIR,A=window.TI4ADV,S=window.TI4SELF,T=window.TI4TYP;
var me=document.getElementById('nMe'),na=document.getElementById('nA'),nb=document.getElementById('nB'),out=document.getElementById('nOut');
function esc(t){var d=document.createElement('div');d.textContent=t;return d.innerHTML;}
function block(m,n){
  var o=O[n],p=P[m+"|"+n]||P[n+"|"+m];
  var h='<div class="nbox"><h3>Gegen '+esc(o.n)+' <span class="tagt">'+esc(T[o.typ])+'</span></h3><ul>'+
  '<li><b>Gefahr:</b> '+esc(o.threat)+'</li><li><b>Was er von dir will:</b> '+esc(o.wants)+'</li><li><b>Wie begegnen:</b> '+esc(o.counter)+'</li>'+
  '<li><b>Grundhaltung:</b> '+esc(A[o.typ])+'</li><li><b>Dein Hebel als '+esc(O[m].n)+':</b> '+esc(S[O[m].typ])+'</li></ul>';
  if(p)h+='<div class="tip">'+esc(p)+'</div>';
  return h+'<p class="hint"><a href="#'+n+'">→ Kompendium: '+esc(o.n)+'</a> · <a href="#'+n+'-mu">Matchups</a></p></div>';
}
function run(){
  var m=me.value,a=na.value,b=nb.value;
  if(!m||!a){out.innerHTML='<p class="hint">Wähle deine Fraktion und mindestens einen Nachbarn.</p>';return;}
  if(m===a||(b&&(m===b||a===b))){out.innerHTML='<p class="hint" style="color:#ff8fa1">Bitte drei verschiedene Fraktionen wählen.</p>';return;}
  var h='<div class="grid">'+block(m,a)+(b?block(m,b):'')+'</div>';
  if(b){var p=P[a+"|"+b]||P[b+"|"+a];
    h+='<div class="card" style="margin-top:12px"><h3>Zwischen deinen Nachbarn</h3><p>'+(p?esc(p):'Keine bekannte Spannung. Prüfe, ob sich '+esc(O[a].n)+' und '+esc(O[b].n)+' gegenseitig binden lassen – wer mit dem anderen beschäftigt ist, greift dich nicht an.')+'</p>'+
    '<p class="hint">Faustregel: Nie gleichzeitig gegen beide Nachbarn kämpfen. Mit dem gefährlicheren einen frühen Grenz-Deal schließen.</p></div>';}
  out.innerHTML=h;
}
[me,na,nb].forEach(function(s){s.addEventListener('change',run)});
})();
;
(function(){
/* ---------- Navigation: Menü, Nach-oben ---------- */
var body=document.body,aside=document.querySelector('aside');
var mb=document.createElement('button');mb.type='button';mb.id='menuBtn';mb.setAttribute('aria-label','Menü öffnen');mb.setAttribute('aria-expanded','false');mb.innerHTML='<i>☰</i> <span>Menü</span>';
var sc=document.createElement('div');sc.id='scrim';
var tb=document.createElement('button');tb.type='button';tb.id='topBtn';tb.setAttribute('aria-label','Nach oben');tb.textContent='↑';
body.appendChild(mb);body.appendChild(sc);body.appendChild(tb);
function nav(o){body.classList.toggle('nav-open',o);}
/* Beschriftung folgt immer dem Zustand – auch wenn das Menü von anderer Stelle geschlossen wird */
var navAuf=false;new MutationObserver(function(){var o=body.classList.contains('nav-open');if(o===navAuf)return;navAuf=o;mb.setAttribute('aria-expanded',o?'true':'false');mb.setAttribute('aria-label',o?'Menü schließen':'Menü öffnen');mb.querySelector('i').textContent=o?'✕':'☰';mb.querySelector('span').textContent=o?'Schließen':'Menü';}).observe(body,{attributes:true,attributeFilter:['class']});
mb.addEventListener('click',function(){nav(!body.classList.contains('nav-open'))});
sc.addEventListener('click',function(){nav(false)});
document.addEventListener('keydown',function(e){if(e.key==='Escape')nav(false)});
aside.addEventListener('click',function(e){var a=e.target.closest('a[href^="#"]');if(a&&window.matchMedia('(max-width:1100px)').matches)nav(false)});
tb.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'})});
window.addEventListener('scroll',function(){tb.classList.toggle('on',window.scrollY>900)},{passive:true});

/* ---------- Volltextsuche ---------- */
var q=document.getElementById('q');q.placeholder='Suchen: Fraktion, Begriff …';q.setAttribute('aria-label','Kompendium durchsuchen');
var res=document.createElement('div');res.id='qres';res.setAttribute('role','listbox');q.insertAdjacentElement('afterend',res);
var IDX=null;
function norm(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss');}
function build(){IDX=[];var subs=document.querySelectorAll('main .sub[id], main .fhead[id]');
 subs.forEach(function(s){
  var t='',n=s.nextElementSibling;
  while(n&&!n.classList.contains('sub')&&!n.classList.contains('fhead')&&!n.classList.contains('top')){t+=' '+(n.innerText||n.textContent);n=n.nextElementSibling;}
  var sec=s.closest('section'),grp='';
  if(sec&&sec.dataset.fid){var h=sec.querySelector('.fhead h1');grp=h?h.textContent:'';}
  else{var p=s.classList.contains('fhead')?s:null,x=s;while(!p&&x){x=x.previousElementSibling;if(x&&x.classList.contains('fhead'))p=x;}
   var hp=p?p.querySelector('h1'):null;grp=hp?hp.textContent:'Übersicht';}
  var title=s.classList.contains('fhead')?(s.querySelector('h1')||s).textContent:s.childNodes[0].textContent.trim();
  var full=(title+' '+t).replace(/\s+/g,' ').trim();
  IDX.push({id:s.id,grp:grp,title:title,txt:full,n:norm(full),sec:sec});
 });}
function esc(t){return t.replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function snip(txt,term){var i=norm(txt).indexOf(term);if(i<0)return esc(txt.slice(0,110));
 var a=Math.max(0,i-45),b=Math.min(txt.length,i+term.length+65);
 return (a?'…':'')+esc(txt.slice(a,i))+'<mark>'+esc(txt.slice(i,i+term.length))+'</mark>'+esc(txt.slice(i+term.length,b))+(b<txt.length?'…':'');}
function filterNav(v){document.querySelectorAll('aside .fx').forEach(function(d){
  if(d.dataset.tischHidden==='1')return;
  var m=!v||(d.dataset.n||'').indexOf(v)>-1||d.textContent.toLowerCase().indexOf(v)>-1||(d.title||'').toLowerCase().indexOf(v)>-1;d.style.display=m?'':'none';});
 var PP=(function(){try{return JSON.parse(localStorage.getItem('ti4ui')||'{}').grp||{}}catch(e){return{}}})();
 document.querySelectorAll('aside details.ag').forEach(function(g){if(g.dataset.g==='about'){g.style.display=v?'none':'';return;}
  if(v){var any=[].some.call(g.querySelectorAll('.fx'),function(x){return x.style.display!=='none'});g.style.display=any?'':'none';if(any)g.open=true;}
  else{g.style.display='';if(g.dataset.g in PP)g.open=PP[g.dataset.g];else g.open=false;}});}
var tmr;
q.addEventListener('input',function(){clearTimeout(tmr);tmr=setTimeout(run,120)});
function run(){var raw=q.value.trim(),v=norm(raw);filterNav(raw.toLowerCase());
 if(v.length<2){res.classList.remove('on');res.innerHTML='';return;}
 if(!IDX)build();
 var words=v.split(/\s+/).filter(Boolean);
 var hits=IDX.filter(function(e){if(e.sec&&e.sec.style.display==='none')return false;return words.every(function(w){return e.n.indexOf(w)>-1})});
 hits.sort(function(a,b){var ta=norm(a.title+' '+a.grp).indexOf(words[0])>-1?0:1,tb=norm(b.title+' '+b.grp).indexOf(words[0])>-1?0:1;return ta-tb});
 var tot=hits.length;hits=hits.slice(0,40);
 res.innerHTML='<div class="qh">'+(tot?tot+' Treffer'+(tot>40?' (erste 40)':''):'Keine Treffer')+'</div>'+hits.map(function(e){
  return '<a href="#'+e.id+'" data-id="'+e.id+'">'+esc(e.grp)+(e.grp!==e.title?' · '+esc(e.title):'')+'<small>'+snip(e.txt,words[0])+'</small></a>'}).join('');
 res.classList.add('on');}
res.addEventListener('click',function(e){var a=e.target.closest('a');if(!a)return;e.preventDefault();go(a.dataset.id);});
q.addEventListener('keydown',function(e){if(e.key==='Enter'){var f=res.querySelector('a');if(f){e.preventDefault();go(f.dataset.id);}}
 if(e.key==='ArrowDown'){var f2=res.querySelector('a');if(f2){e.preventDefault();f2.focus();}}});
res.addEventListener('keydown',function(e){var a=document.activeElement;if(e.key==='ArrowDown'&&a.nextElementSibling){e.preventDefault();a.nextElementSibling.focus();}
 if(e.key==='ArrowUp'){e.preventDefault();(a.previousElementSibling&&a.previousElementSibling.tagName==='A'?a.previousElementSibling:q).focus();}});
function go(id){var el=document.getElementById(id);if(!el)return;
 if(window.matchMedia('(max-width:1100px)').matches)nav(false);
 window.TI4nav(id);res.classList.remove('on');q.value='';filterNav('');
 var tgt=el.nextElementSibling||el;tgt.classList.remove('flash');void tgt.offsetWidth;tgt.classList.add('flash');}

/* ---------- Lexikon: Suche und Buchstabenleiste ---------- */
(function(){var q=document.getElementById('lxq');if(!q)return;
 var E=[].slice.call(document.querySelectorAll('.lxe')),n=document.querySelector('.lxn'),no=document.querySelector('.lx0'),bar=document.querySelector('.lxbar');
 var norm=function(x){return x.toLowerCase().replace(/ä/g,'a').replace(/ö/g,'o').replace(/ü/g,'u').replace(/ß/g,'ss')};
 function filt(){var v=norm(q.value.trim()),c=0;E.forEach(function(e){var on=!v||norm(e.textContent).indexOf(v)>-1;e.hidden=!on;if(on)c++});
  n.textContent=v?c+' von '+E.length+' Begriffen':E.length+' Begriffe';no.hidden=c>0;
  [].forEach.call(bar.querySelectorAll('[data-l]'),function(b){b.disabled=!E.some(function(e){return !e.hidden&&e.dataset.l===b.dataset.l})})}
 q.addEventListener('input',filt);
 bar.addEventListener('click',function(e){var b=e.target.closest('[data-l]');if(!b)return;var z=E.filter(function(x){return !x.hidden&&x.dataset.l===b.dataset.l});if(!z.length)return;
  z[0].scrollIntoView({block:'start'});z.forEach(function(x){x.classList.remove('flash');void x.offsetWidth;x.classList.add('flash')})});
 filt();})();

/* ---------- Vergleichsansicht ---------- */
var cA=document.getElementById('cA'),cB=document.getElementById('cB'),cOut=document.getElementById('cOut'),cSw=document.getElementById('cSw');
var F=[].slice.call(document.querySelectorAll('main section[data-fid]')).map(function(s){
 return {id:s.dataset.fid,name:s.querySelector('.fhead h1').textContent,c:(s.getAttribute('style')||'').replace(/.*--c:\s*([^;]+).*/,'$1'),sec:s}});
var opts=F.slice().sort(function(a,b){return a.name.replace(/^(Die|Der|Das) /,'').localeCompare(b.name.replace(/^(Die|Der|Das) /,''),'de')})
 .map(function(f){return '<option value="'+f.id+'">'+esc(f.name)+'</option>'}).join('');
cA.innerHTML=opts;cB.innerHTML=opts;
function byId(id){for(var i=0;i<F.length;i++)if(F[i].id===id)return F[i];}
var CKEY='ti4cmp';try{var sv=JSON.parse(localStorage.getItem(CKEY)||'{}');if(sv.a)cA.value=sv.a;if(sv.b)cB.value=sv.b;}catch(e){}
if(!cB.value||cB.value===cA.value)cB.selectedIndex=Math.min(1,cB.options.length-1);
function block(fid,k){var s=document.getElementById(fid+'-'+k);var w=document.createElement('div');if(!s)return w;
 var n=s.nextElementSibling;while(n&&!n.classList.contains('sub')&&!n.classList.contains('top')){
  if(!(k==='dp'&&n.classList.contains('fix'))){var c=n.cloneNode(true);c.removeAttribute('id');if(c.classList.contains('fkbar')){n=n.nextElementSibling;continue}[c].concat([].slice.call(c.querySelectorAll('.fk,.fkh'))).forEach(function(x){x.classList.remove('fk','uxkz','fkh');['role','tabindex','aria-expanded'].forEach(function(q){x.removeAttribute(q)})});c.querySelectorAll('[id]').forEach(function(x){x.removeAttribute('id')});w.appendChild(c);}
  n=n.nextElementSibling;}
 if(k==='ck'){var t=w.querySelectorAll('.card');var keep=t[t.length-1];w.innerHTML='';if(keep)w.appendChild(keep);}
 return w;}
function head(f){var w=document.createElement('div');var st=f.sec.querySelector('.stats'),qu=f.sec.querySelector('.quote');
 if(st){var c=st.cloneNode(true);c.style.gridTemplateColumns='1fr 1fr';w.appendChild(c);}if(qu)w.appendChild(qu.cloneNode(true));return w;}
function rates(f){var o={};var rows=f.sec.querySelectorAll('.profile .ptab tr');rows.forEach(function(r){var td=r.querySelectorAll('td');if(td.length>=3)o[td[0].textContent.trim()]=parseFloat(td[2].textContent)||0;});return o;}
/* Diese Abschnitte sind offen, die übrigen klappen auf; der Zustand bleibt beim Fraktionswechsel erhalten */
var AUF={ov:1,sw:1};
var ROWS=[['ov','Überblick'],['sw','Stärken & Schwächen'],['fn','So funktioniert sie'],['bt','Quantensprung'],['ld','Agent · Kommandant · Held'],['un','Mech & Flaggschiff'],['te','Technologiebaum'],['r1','Erste Runde'],['sp','Gegner-Spickzettel']];
function cell(f,k){var d=document.createElement('div');d.className='cc';d.dataset.n=f.name;d.style.setProperty('--cc',f.c);d.style.setProperty('--c',f.c);
 if(k==='ov')d.appendChild(head(f));
 else if(k==='sp'){var o=(window.TI4OPP||{})[f.id];d.innerHTML=o?'<ul><li><b>Gefahr:</b> '+esc(o.threat)+'</li><li><b>Will von dir:</b> '+esc(o.wants)+'</li><li><b>Wie begegnen:</b> '+esc(o.counter)+'</li></ul>':'<p class="hint">Kein Eintrag.</p>';}
 else d.appendChild(block(f.id,k));
 d.insertAdjacentHTML('beforeend','<p class="hint"><a href="#'+f.id+(k==='ov'||k==='sp'?'':'-'+k)+'">→ im Kompendium</a></p>');return d;}
function render(){var a=byId(cA.value),b=byId(cB.value);if(!a||!b){cOut.innerHTML='<p class="hint">Wähle zwei Fraktionen.</p>';return;}
 try{localStorage.setItem(CKEY,JSON.stringify({a:a.id,b:b.id}))}catch(e){}
 var g=document.createElement('div');g.className='cmp';
 [a,b].forEach(function(f){var h=document.createElement('div');h.className='ch';h.style.setProperty('--cc',f.c);var e0=f.sec.querySelector('.fhead .em');h.innerHTML='<span class="'+e0.className.replace('em ','')+'" style="--fc:'+e0.style.getPropertyValue('--fc')+';--ft:'+e0.style.getPropertyValue('--ft')+'">'+e0.dataset.code+'</span> ';h.appendChild(document.createTextNode(f.name));g.appendChild(h);});
 var ra=rates(a),rb=rates(b),keys=Object.keys(ra);
 var t=document.createElement('div');t.className='crow';t.textContent='Bewertung im Vergleich ◆ Einschätzung';g.appendChild(t);
 var bx=document.createElement('div');bx.className='card';bx.style.gridColumn='1/-1';
 bx.innerHTML=keys.map(function(k){var x=ra[k]||0,y=rb[k]||0;
  return '<div class="cbar"><span>'+esc(k)+'</span><div class="bar"><i style="width:'+x*10+'%;background:'+a.c+'"></i></div><b'+(x>y?' style="color:var(--ok)"':'')+'>'+x+'</b><div class="bar"><i style="width:'+y*10+'%;background:'+b.c+'"></i></div><b'+(y>x?' style="color:var(--ok)"':'')+'>'+y+'</b></div>'}).join('<div style="height:6px"></div>');
 g.appendChild(bx);
 ROWS.forEach(function(r){var k=r[0],t=document.createElement(k==='ov'?'div':'details');t.className='cdet';
  var h=document.createElement(k==='ov'?'div':'summary');h.className='crow';h.textContent=r[1];t.appendChild(h);
  var w=document.createElement('div');w.className='cpair';w.appendChild(cell(a,k));w.appendChild(cell(b,k));t.appendChild(w);
  if(k!=='ov'){t.open=!!AUF[k];t.addEventListener('toggle',function(){AUF[k]=t.open?1:0});}
  g.appendChild(t);});
 if(a.id===b.id)cOut.innerHTML='<p class="hint" style="color:#ff8fa1">Bitte zwei verschiedene Fraktionen wählen.</p>';else{cOut.innerHTML='';cOut.appendChild(g);}
 IDX=null;}
cA.addEventListener('change',render);cB.addEventListener('change',render);
cSw.addEventListener('click',function(){var t=cA.value;cA.value=cB.value;cB.value=t;render();});
render();
})();
;
(function(){
"use strict";
var D=document,B=D.body,main=D.querySelector('main');
/* ---------- Einstellungen ---------- */
var KEY='ti4ui',P={mode:'easy',theme:'',fs:15.5,fav:[],recent:[],last:'',tabs:{}};
try{var sv=JSON.parse(localStorage.getItem(KEY)||'{}');for(var k in sv)P[k]=sv[k];}catch(e){}
if(!P.theme)P.theme=(window.matchMedia&&matchMedia('(prefers-color-scheme: light)').matches)?'light':'dark';
function save(){try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function toast(t){var x=D.getElementById('toast');x.textContent=t;x.classList.add('on');clearTimeout(x._t);x._t=setTimeout(function(){x.classList.remove('on')},1800)}

/* ---------- Fraktionsdaten ---------- */
var F=[].slice.call(D.querySelectorAll('section.fpage')).map(function(s,i){
 var kick=(s.querySelector('.fhead .kick').dataset.raw||s.querySelector('.fhead .kick').textContent).split(' · ');
 var diff=(kick[kick.length-1].match(/SCHWIERIGKEIT (\w+)/)||[])[1]||'';
 var origin=kick[0];
 var tags=kick.slice(1,-1).map(function(t){return t.charAt(0)+t.slice(1).toLowerCase()});
 var q=s.querySelector('.quote');
 return {id:s.dataset.fid,i:i,sec:s,name:s.querySelector('.fhead h1').textContent,em:'',code:s.querySelector('.fhead .em').dataset.code,ft:s.querySelector('.fhead .em').style.getPropertyValue('--ft'),
  c:(s.getAttribute('style')||'').replace(/.*--c:\s*([^;]+).*/,'$1'),origin:origin,diff:diff.charAt(0)+diff.slice(1).toLowerCase(),tags:tags,quote:q?q.textContent:''};});
function hatBild(id,art){var b=(window.TI4BILDER||{})[id];return !!b&&b.indexOf(art)>-1}
function badge(f,c){return '<span class="fi'+(c?' '+c:'')+(hatBild(f.id,'wappen')?' wp bi-'+f.id+'-wappen':'')+'" style="--fc:'+f.c+';--ft:'+f.ft+'" aria-hidden="true">'+f.code+'</span>'}
F.forEach(function(f){f.rt={};[].forEach.call(f.sec.querySelectorAll('.profile .ptab tr'),function(r){var td=r.querySelectorAll('td');if(td.length>=3)f.rt[td[0].textContent.trim()]=parseFloat(td[2].textContent.replace(',','.'))||0});var v=Object.keys(f.rt).map(function(k){return f.rt[k]});f.avg=v.length?v.reduce(function(a,b){return a+b},0)/v.length:0;});
var FI={};F.forEach(function(f){FI[f.id]=f});
function oKey(o){return /PROPHEZEIUNG/.test(o)?'pok':/THUNDER/.test(o)?'te':'base'}
var ONAME={base:'Grundspiel',pok:'Prophezeiung der Könige',te:"Thunder's Edge"};

/* ---------- Grundgerüst: Topbar, Popover, Toast ---------- */
var tb=D.createElement('div');tb.id='topbar';
tb.innerHTML='<div id="crumb"></div><a id="tbmini" href="#" aria-label="Nach oben zur Fraktion"></a>'+
 '<div class="tb-grp"><button type="button" class="tbtn" id="prevBtn" title="Vorherige Fraktion (←)" aria-label="Vorherige Fraktion">‹</button><button type="button" class="tbtn" id="nextBtn" title="Nächste Fraktion (→)" aria-label="Nächste Fraktion">›</button><button type="button" class="tbtn" id="favBtn" aria-pressed="false" title="Als Favorit merken">☆<span class="lbl">Merken</span></button></div>'+
 '<button type="button" class="tbtn" id="setBtn" aria-expanded="false" aria-label="Ansicht einstellen" title="Ansicht einstellen">⚙</button><div id="tbset"><div class="seg" role="group" aria-label="Ansicht"><button type="button" data-m="easy" title="Einsteiger: ohne Quellen-Details">Einsteiger</button><button type="button" data-m="pro" title="Profi: mit Quellen und allen Markierungen">Profi</button></div>'+
 '<div class="tb-grp"><button type="button" class="tbtn" id="fsDown" aria-label="Schrift kleiner" title="Schrift kleiner">A−</button><button type="button" class="tbtn" id="fsUp" aria-label="Schrift größer" title="Schrift größer">A+</button><button type="button" class="tbtn" id="thBtn" aria-label="Hell/Dunkel umschalten" title="Hell/Dunkel">◐</button></div></div>';
main.insertBefore(tb,main.firstChild);
var setBtn=tb.querySelector('#setBtn');setBtn.addEventListener('click',function(e){e.stopPropagation();var o=!tb.classList.contains('setopen');tb.classList.toggle('setopen',o);setBtn.setAttribute('aria-expanded',o?'true':'false')});
D.addEventListener('click',function(e){if(!e.target.closest('#tbset')&&!e.target.closest('#setBtn')){tb.classList.remove('setopen');setBtn.setAttribute('aria-expanded','false')}});
var pop=D.createElement('div');pop.id='glpop';pop.setAttribute('role','tooltip');B.appendChild(pop);
var ts=D.createElement('div');ts.id='toast';ts.setAttribute('aria-live','polite');B.appendChild(ts);

function applyPrefs(){
 B.classList.toggle('easy',P.mode==='easy');B.classList.toggle('light',P.theme==='light');
 D.documentElement.style.setProperty('--fs',P.fs+'px');
 [].forEach.call(tb.querySelectorAll('.seg button'),function(b){b.setAttribute('aria-pressed',b.dataset.m===P.mode?'true':'false')});
 D.getElementById('thBtn').textContent=P.theme==='light'?'☾':'☀';
 D.querySelectorAll('aside .fl').forEach(function(a){a.classList.toggle('isfav',P.fav.indexOf(a.dataset.id)>-1)});
 if(typeof renderAsMe==='function')renderAsMe();
}
tb.querySelector('.seg').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;P.mode=b.dataset.m;save();applyPrefs();
 toast(P.mode==='easy'?'Einsteiger-Ansicht: Quellen-Details ausgeblendet':'Profi-Ansicht: alle Quellen und Markierungen sichtbar');
 var t=cur.f&&cur.f.sec.querySelector('.tabbtn[aria-selected="true"]');if(P.mode==='easy'&&t&&t.dataset.tab==='qc')setTab(cur.f,'ov',true);});
D.getElementById('thBtn').addEventListener('click',function(){P.theme=P.theme==='light'?'dark':'light';save();applyPrefs()});
D.getElementById('fsUp').addEventListener('click',function(){P.fs=Math.min(20,Math.round((P.fs+1)*2)/2);save();applyPrefs();toast('Schriftgröße '+Math.round(P.fs/15.5*100)+' %')});
D.getElementById('fsDown').addEventListener('click',function(){P.fs=Math.max(13,Math.round((P.fs-1)*2)/2);save();applyPrefs();toast('Schriftgröße '+Math.round(P.fs/15.5*100)+' %')});
function isFav(id){return P.fav.indexOf(id)>-1}
function toggleFav(id){var i=P.fav.indexOf(id);if(i>-1)P.fav.splice(i,1);else P.fav.push(id);save();applyPrefs();updFav();renderHomeLists();
 [].forEach.call(D.querySelectorAll('.gstar[data-id="'+id+'"]'),function(b){b.setAttribute('aria-pressed',isFav(id)?'true':'false');b.textContent=isFav(id)?'★':'☆'});
 toast(isFav(id)?'Zu Favoriten hinzugefügt':'Aus Favoriten entfernt');}
function updFav(){var b=D.getElementById('favBtn');if(!cur.f)return;var on=isFav(cur.f.id);b.setAttribute('aria-pressed',on?'true':'false');b.firstChild.textContent=on?'★':'☆';}
D.getElementById('favBtn').addEventListener('click',function(){if(cur.f)toggleFav(cur.f.id)});
D.getElementById('prevBtn').addEventListener('click',function(){step(-1)});
D.getElementById('nextBtn').addEventListener('click',function(){step(1)});
function step(d){if(!cur.f)return;var n=F[(cur.f.i+d+F.length)%F.length];go(n.id);}

/* ---------- Tabs ---------- */
var TABN={};
F.forEach(function(f){
 var btns=[].slice.call(f.sec.querySelectorAll('.tabbtn')),pans=[].slice.call(f.sec.querySelectorAll('.tabp'));
 btns.forEach(function(b){TABN[b.dataset.tab]=b.querySelector('.tl').textContent;b.id=f.id+'-tab-'+b.dataset.tab;b.setAttribute('aria-controls',f.id+'-pan-'+b.dataset.tab)});
 pans.forEach(function(p,i){p.id=f.id+'-pan-'+p.dataset.tab;p.setAttribute('aria-labelledby',f.id+'-tab-'+p.dataset.tab);
  var nx=pans[i+1];if(nx&&nx.dataset.tab!=='qc'){var w=D.createElement('div');w.className='tabnext';w.innerHTML='<button type="button" data-go="'+nx.dataset.tab+'">Weiter: '+esc(btns[i+1].querySelector('.tl').textContent)+' →</button>';p.appendChild(w);}});
 f.sec.querySelector('.tabs').addEventListener('click',function(e){var b=e.target.closest('.tabbtn');if(b)setTab(f,b.dataset.tab,true)});
 f.sec.querySelector('.tabs').addEventListener('keydown',function(e){if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;e.preventDefault();e.stopPropagation();
  var vis=btns.filter(function(b){return b.offsetParent!==null});var i=vis.indexOf(D.activeElement);var n=vis[(i+(e.key==='ArrowRight'?1:-1)+vis.length)%vis.length];n.focus();setTab(f,n.dataset.tab,true);});
 f.sec.addEventListener('click',function(e){var b=e.target.closest('.tabnext button');if(b)setTab(f,b.dataset.go,true)});
 var pg=f.sec.querySelector('.pager'),pv=F[(f.i-1+F.length)%F.length],nx=F[(f.i+1)%F.length];
 pg.innerHTML='<a href="#'+pv.id+'"><small>← Vorherige Fraktion</small>'+badge(pv)+' '+esc(pv.name)+'</a><a class="nx" href="#'+nx.id+'"><small>Nächste Fraktion →</small>'+badge(nx)+' '+esc(nx.name)+'</a>';
});
function setTab(f,t,user){
 [].forEach.call(f.sec.querySelectorAll('.tabbtn'),function(b){var on=b.dataset.tab===t;b.setAttribute('aria-selected',on?'true':'false');b.tabIndex=on?0:-1});
 f.sec.dataset.cur=t;[].forEach.call(f.sec.querySelectorAll('.tabp'),function(p){p.classList.toggle('on',p.dataset.tab===t)});
 P.tabs[f.id]=t;save();
 if(user){var tabs=f.sec.querySelector('.tabs');var fixed=getComputedStyle(tabs).position==='fixed';var an=fixed?f.sec.querySelector('.tabp.on'):tabs;var y=an.getBoundingClientRect().top+window.scrollY-tbh()-(fixed?10:0);
  if(window.scrollY>y)window.scrollTo(0,y);
  var first=f.sec.querySelector('.tabp.on .sub');history.replaceState(null,'','#'+(t==='ov'?f.id:(first?first.id:f.id)));glossPage(f.sec);}
}
function tbh(){return tb.offsetHeight||58}

/* ---------- Router ---------- */
var cur={page:null,f:null};
function pageOf(el){return el.closest('.page')}
function route(){
 var id=decodeURIComponent(location.hash.slice(1))||'home';var el=D.getElementById(id);
 if(!el){id='home';el=D.getElementById('home');}
 var pg=pageOf(el);if(!pg)return;
 if(cur.page!==pg){if(cur.page)cur.page.classList.remove('on');pg.classList.add('on');cur.page=pg;}
 cur.f=pg.classList.contains('fpage')?FI[pg.dataset.fid]:null;
 if(pg.style.display==='none')pg.style.display='';
 var scrollTo=null;
 if(cur.f){var tp=el.closest('.tabp');var t=tp?tp.dataset.tab:(P.tabs[cur.f.id]&&!(P.mode==='easy'&&P.tabs[cur.f.id]==='qc')?P.tabs[cur.f.id]:'ov');
  setTab(cur.f,t,false);
            if(tp&&el.id!==cur.f.id&&tp.querySelector('.sub')!==el){scrollTo=el;}
  else if(tp){var tabs=cur.f.sec.querySelector('.tabs');window.scrollTo(0,0);scrollTo=null;}
  addRecent(cur.f.id);}
 if(scrollTo){requestAnimationFrame(function(){scrollTo.scrollIntoView({block:'start'});flash(scrollTo)})}
 else if(el===pg||el.classList.contains('fhead')||id==='home'||id==='ov'||(cur.f)){window.scrollTo(0,0)}
 else{requestAnimationFrame(function(){el.scrollIntoView({block:'start'});flash(el)})}
 // Topbar
 B.classList.remove('hmin');var mini=D.getElementById('tbmini');if(cur.f){mini.innerHTML=badge(cur.f)+'<span>'+esc(cur.f.name)+'</span>';mini.href='#'+cur.f.id;}
 ['prevBtn','nextBtn','favBtn'].forEach(function(b){D.getElementById(b).hidden=!cur.f});updFav();
 crumb(pg,el);markAside(pg,id);renderAsMe();
 if(id!=='home'){P.last=id;save();}
 if(pg.id==='pg-home')renderHomeLists();
 glossPage(pg);hidePop();
 if(B.classList.contains('nav-open')){B.classList.remove('nav-open')}
}
function flash(el){var t=el.classList.contains('sub')?(el.nextElementSibling&&el.nextElementSibling.classList.contains('hint')?el.nextElementSibling.nextElementSibling:el.nextElementSibling):el;if(!t)return;t.classList.remove('flash');void t.offsetWidth;t.classList.add('flash');}
function pageTitle(pg){if(pg.id==='pg-home')return 'Startseite';var h=pg.querySelector('.fhead h1,.hero h1');return h?h.textContent:'';}
function crumb(pg,el){var c=D.getElementById('crumb');var t=pageTitle(pg);
 if(pg.id==='pg-home'){c.innerHTML='<b><svg viewBox=\"0 0 24 24\" width=\"15\" height=\"15\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" style=\"vertical-align:-2px\" aria-label=\"Startseite\"><path d=\"M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z\"/></svg> Startseite</b>';D.title='TI4 Strategie-Kompendium';return;}
 var mid=cur.f?'<a href="#home">Fraktionen</a> › ':(pg.id==='pg-about'?'':'<a href="#home">Grundlagen</a> › ');
 c.innerHTML='<a href="#home"><svg viewBox=\"0 0 24 24\" width=\"15\" height=\"15\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" style=\"vertical-align:-2px\" aria-label=\"Startseite\"><path d=\"M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z\"/></svg></a> › '+mid+'<b>'+esc(t)+'</b>';D.title=t+' · TI4 Kompendium';}
function markAside(pg,id){D.querySelectorAll('aside a.cur').forEach(function(a){a.classList.remove('cur')});
 var key=cur.f?cur.f.id:(pg.querySelector('.fhead[id]')||{}).id||id;
 var a=D.querySelector('aside .agb a[href="#'+key+'"]')||D.querySelector('aside .agb a[href="#'+id+'"]')||D.querySelector('aside a[href="#'+key+'"]');if(a){a.classList.add('cur');D.querySelectorAll('aside details.ag details.fx[open]').forEach(function(x){if(!x.contains(a))x.open=false});var d=a.closest('details');while(d){d.open=true;d=d.parentElement&&d.parentElement.closest('details');}
  var r=a.getBoundingClientRect(),asd=D.querySelector('aside');if(r.top<0||r.bottom>window.innerHeight)a.scrollIntoView({block:'nearest'});}}
function go(id){if(location.hash==='#'+id)route();else location.hash=id;}
window.TI4nav=go;
window.addEventListener('hashchange',route);
function addRecent(id){var i=P.recent.indexOf(id);if(i>-1)P.recent.splice(i,1);P.recent.unshift(id);P.recent=P.recent.slice(0,6);save();renderAsMe();}
function renderAsMe(){var el=D.getElementById('asMe');if(!el)return;var h='';
 var fav=P.fav.map(function(i){return FI[i]}).filter(Boolean);
 if(fav.length)h+='<div class="mh">★ FAVORITEN</div>'+fav.map(function(f){return '<a href="#'+f.id+'">'+badge(f)+'<span>'+esc(f.name.replace(/^(Das|Die|Der) /,''))+'</span></a>'}).join('');
 var rec=P.recent.map(function(i){return FI[i]}).filter(Boolean).filter(function(f){return P.fav.indexOf(f.id)<0}).slice(0,3);
 if(rec.length)h+='<div class="mh">ZULETZT</div>'+rec.map(function(f){return '<a href="#'+f.id+'">'+badge(f)+'<span>'+esc(f.name.replace(/^(Das|Die|Der) /,''))+'</span></a>'}).join('');
 el.innerHTML=h;if(cur&&cur.f){var c=el.querySelector('a[href="#'+cur.f.id+'"]');if(c)c.classList.add('cur');}}
/* Gruppen auf/zu merken */
(function(){P.grp=P.grp||{};D.querySelectorAll('aside details.ag').forEach(function(d){var g=d.dataset.g;if(g in P.grp)d.open=P.grp[g];
 d.addEventListener('toggle',function(){if(D.getElementById('q').value.trim())return;P.grp[g]=d.open;save();});});})();

/* ---------- Startseite ---------- */
var home=D.getElementById('home');
home.innerHTML='<div class="home-hero'+(window.TI4START?' band':'')+'"><div class="kick">TWILIGHT IMPERIUM 4 · GRUNDSPIEL · PROPHEZEIUNG DER KÖNIGE · CODEX · THUNDER\'S EDGE</div><h1>Strategie-Kompendium</h1><p>30 Fraktionen, erklärt für Einsteiger und mit Quellen geprüft. Wähle unten eine Fraktion – oder starte mit einer der Abkürzungen.</p></div>'+
 '<div class="tiles'+(window.TI4START?' mitbild':'')+'">'+
 '<a class="tile" href="#galerie" data-scroll="1" style="--sk:var(--sk-fraktion);--tc:#5cc8ff"><div class="ti"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg></div><b>Alle Fraktionen</b><span>Alle 30 auf einen Blick, mit Filtern</span></a>'+
 '<a class="tile" href="#zcb" style="--sk:var(--sk-zc);--tc:#f0c24a"><div class="ti"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.3 9.2a2.8 2.8 0 1 1 4 2.6c-.9.4-1.3 1-1.3 2M12 17h.01"/></svg></div><b>Fraktionsberater</b><span>6 Fragen, 3 passende Fraktionen</span></a>'+
 '<a class="tile" href="#zd" style="--sk:var(--sk-zag);--tc:#ff9f43"><div class="ti"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M3.5 15.5c-1.5 2.6 7 .4 11.5-2.6s7.5-6.8 5.5-7.4"/></svg></div><b>Am Spieltisch</b><span>Eure Fraktionen, Nachbarn, Gegner</span></a>'+
 '<a class="tile" href="#zst" style="--sk:var(--sk-zst);--tc:#4fe0a0"><div class="ti"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/></svg></div><b>Spielhilfe</b><span>Rundenablauf &amp; Timing zum Nachschlagen</span></a>'+
 '<a class="tile" href="#zcmp" style="--sk:var(--sk-zc);--tc:#a98bff"><div class="ti"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v16M8 20h8M5 7h14"/><path d="M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0z"/></svg></div><b>Vergleichen</b><span>Zwei Fraktionen nebeneinander</span></a>'+
 '<a class="tile" href="#zhl" style="--sk:var(--sk-zhl);--tc:#4fe0a0"><div class="ti"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/></svg></div><b>Grundlagen lernen</b><span>Der Lernpfad in 15 Schritten – unten</span></a></div>'+
 '<div class="hrow" id="lernpfad"><h2>Dein Lernpfad</h2><small id="lpInfo">15 Grundlagen-Schritte, danach deine Fraktion</small><a class="lpnext" id="lpNext" href="#zhl">Los geht’s →</a></div><ol class="lpath lp8'+(window.TI4START?' mitbild':'')+'"><li><a href="#zhl" style="--sk:var(--sk-zhl)"><span class="ln">1</span><b>Begriffe</b></a></li><li><a href="#za" style="--sk:var(--sk-za)"><span class="ln">2</span><b>Strategie</b></a></li><li><a href="#zsk" style="--sk:var(--sk-zsk)"><span class="ln">3</span><b>Strategiekarten</b></a></li><li><a href="#zau" style="--sk:var(--sk-zau)"><span class="ln">4</span><b>Aufträge</b></a></li><li><a href="#ztb" style="--sk:var(--sk-ztb)"><span class="ln">5</span><b>Technologien</b></a></li><li><a href="#zak" style="--sk:var(--sk-zak)"><span class="ln">6</span><b>Aktionskarten</b></a></li><li><a href="#zag" style="--sk:var(--sk-zag)"><span class="ln">7</span><b>Agenden</b></a></li><li><a href="#zc" style="--sk:var(--sk-zc)"><span class="ln">8</span><b>Fraktion wählen</b></a></li><li><a href="#zb" style="--sk:var(--sk-zb)"><span class="ln">9</span><b>Expedition</b></a></li><li><a href="#zge" style="--sk:var(--sk-zge)"><span class="ln">10</span><b>Ereignisse</b></a></li><li><a href="#zex" style="--sk:var(--sk-zex)"><span class="ln">11</span><b>Erkundung</b></a></li><li><a href="#zrel" style="--sk:var(--sk-zrel)"><span class="ln">12</span><b>Relikte</b></a></li><li><a href="#zlp" style="--sk:var(--sk-zlp)"><span class="ln">13</span><b>Legendäre Planeten</b></a></li><li><a href="#zd" style="--sk:var(--sk-zd)"><span class="ln">14</span><b>Tisch &amp; Gegner</b></a></li><li><a href="#zcmp" style="--sk:var(--sk-zcmp)"><span class="ln">15</span><b>Vergleichen</b></a></li><li><a href="#galerie" class="lpgo"><span class="ln">→</span><b>Fraktion lesen</b></a></li></ol>'+
 '<div id="hLists"></div>'+
 '<div class="hrow" id="galerie"><h2>Alle Fraktionen</h2><small id="gCount"></small><a class="lpnext" href="#zcb">Welche passt zu mir? →</a></div>'+
 '<div class="filters"><input id="gQ" type="search" placeholder="Name oder Spielstil filtern, z. B. „Handel“ …" aria-label="Fraktionen filtern"><button type="button" id="gMore" aria-expanded="false">Filter &amp; Sortierung<span></span></button>'+
 '<div class="fgroup" data-k="o" role="group" aria-label="Erweiterung"><button type="button" data-v="" aria-pressed="true">Alle</button><button type="button" data-v="base">Grundspiel</button><button type="button" data-v="pok">Prophezeiung</button><button type="button" data-v="te">Thunder\'s Edge</button></div>'+
 '<div class="fgroup" data-k="d" role="group" aria-label="Schwierigkeit"><button type="button" data-v="" aria-pressed="true">Jede Schwierigkeit</button><button type="button" data-v="Niedrig">Leicht</button><button type="button" data-v="Mittel">Mittel</button><button type="button" data-v="Hoch">Schwer</button></div>'+
 '<div class="fgroup" data-k="f" role="group" aria-label="Favoriten"><button type="button" data-v="1" aria-pressed="false">★ Nur Favoriten</button></div></div>'+
 '<div class="sortbar"><label>Sortieren nach <select id="gSort"><option value="">Name (A–Z)</option><option value="_avg">Gesamtwert (Durchschnitt)</option><option value="Mobilität">Mobilität</option><option value="Kampfkraft">Kampfkraft</option><option value="Wirtschaft">Wirtschaft</option><option value="Diplomatie">Diplomatie</option><option value="Expansion">Expansion</option><option value="Verteidigung">Verteidigung</option><option value="Spielende">Spielende</option><option value="Fehlertoleranz">Fehlertoleranz</option><option value="_diff">Schwierigkeit (leicht zuerst)</option></select></label><label>Stark in <select id="gStr"><option value="">– egal –</option><option value="Mobilität">Mobilität</option><option value="Kampfkraft">Kampfkraft</option><option value="Wirtschaft">Wirtschaft</option><option value="Diplomatie">Diplomatie</option><option value="Expansion">Expansion</option><option value="Verteidigung">Verteidigung</option><option value="Spielende">Spielende</option><option value="Fehlertoleranz">Fehlertoleranz</option></select></label><label>mindestens <select id="gMin"><option>6</option><option selected>7</option><option>8</option><option>9</option></select></label><span class="sinfo" id="gStrHint" tabindex="0" title="Werte aus dem Stärkeprofil jeder Fraktion (1–10, ◆ Einschätzung)" aria-label="Werte aus dem Stärkeprofil jeder Fraktion, 1 bis 10, Einschätzung"><svg class="ic" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg></span></div>'+
 '<div class="gallery" id="gal"></div>'+
 '<p class="note" style="margin-top:22px"><b>Tipps:</b> Mit <b>/</b> springst du in die Suche, mit <b>←</b> und <b>→</b> blätterst du zwischen Fraktionen, mit <b>1–5</b> wechselst du die Reiter. Oben rechts stellst du Einsteiger- oder Profi-Ansicht, Schriftgröße und Hell/Dunkel ein. Unterstrichene Begriffe kannst du antippen.</p>';
var G={q:'',o:'',d:'',f:'',sort:'',str:'',min:7};
var DIFF={Niedrig:'d1',Mittel:'d2',Hoch:'d3'},DIFFN={Niedrig:'Leicht',Mittel:'Mittel',Hoch:'Schwer'};
function rv1(f,k){var v=k==='_avg'?f.avg:(f.rt[k]||0);var lab=k==='_avg'?'Gesamt':k;return '<span class="grv"><span>'+esc(lab)+'</span><i><em style="width:'+(v*10)+'%"></em></i><b>'+String(Math.round(v*10)/10).replace('.',',')+'</b></span>';}
function rv(f){var ks=[];if(G.sort&&G.sort!=='_diff')ks.push(G.sort);if(G.str&&ks.indexOf(G.str)<0)ks.push(G.str);return ks.map(function(k){return rv1(f,k)}).join('');}
function card(f){return '<a class="gcard" href="#'+f.id+'" style="--cc:'+f.c+'">'+(hatBild(f.id,'held')?'<span class="gp bi-'+f.id+'-held" aria-hidden="true"></span>':'')+badge(f,'big')+'<b>'+esc(f.name)+'</b>'+rv(f)+'<span class="gt">'+esc(f.tags.join(' · '))+'</span><span class="gq">'+esc(f.quote)+'</span><span class="gbadges"><span class="gb">'+esc(ONAME[oKey(f.origin)])+'</span><span class="gb '+(DIFF[f.diff]||'')+'">'+esc(DIFFN[f.diff]||f.diff)+'</span></span>'+
 '<button type="button" class="gstar" data-id="'+f.id+'" aria-pressed="'+(isFav(f.id)?'true':'false')+'" aria-label="Favorit '+esc(f.name)+'">'+(isFav(f.id)?'★':'☆')+'</button></a>';}
function norm(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
function renderGal(){var q=norm(G.q.trim());
 var L=F.filter(function(f){return(!G.o||oKey(f.origin)===G.o)&&(!G.d||f.diff===G.d)&&(!G.f||isFav(f.id))&&(!q||norm(f.name+' '+f.tags.join(' ')+' '+f.quote+' '+f.origin).indexOf(q)>-1)&&(!G.str||(f.rt[G.str]||0)>=G.min)});
 var DO={Niedrig:0,Mittel:1,Hoch:2},nm=function(f){return f.name.replace(/^(Das|Die|Der) /,'')};
 L.sort(function(a,b){var d=0;if(G.sort==='_avg')d=b.avg-a.avg;else if(G.sort==='_diff')d=(DO[a.diff]||0)-(DO[b.diff]||0);else if(G.sort)d=(b.rt[G.sort]||0)-(a.rt[G.sort]||0);return d||nm(a).localeCompare(nm(b),'de')});
 D.getElementById('gal').innerHTML=L.length?L.map(card).join(''):'<div class="gempty">Keine Fraktion passt zu diesen Filtern. <button type="button" class="chip" id="gReset">Filter zurücksetzen</button></div>';
 var nf=[G.o,G.d,G.f,G.sort,G.str].filter(Boolean).length;D.querySelector('#gMore span').textContent=nf?' ('+nf+' aktiv)':'';
 D.getElementById('gCount').textContent=(L.length===F.length?'30 Fraktionen':L.length+' von 30')+(G.sort?' · sortiert nach '+(G.sort==='_avg'?'Gesamtwert':G.sort==='_diff'?'Schwierigkeit':G.sort):'');}
home.addEventListener('click',function(e){
 var s=e.target.closest('.gstar');if(s){e.preventDefault();e.stopPropagation();toggleFav(s.dataset.id);if(G.f)renderGal();return;}
 var fb=e.target.closest('.fgroup button');if(fb){var g=fb.parentNode,k=g.dataset.k;
  if(k==='f'){G.f=G.f?'':'1';fb.setAttribute('aria-pressed',G.f?'true':'false');}
  else{G[k]=fb.dataset.v;[].forEach.call(g.children,function(b){b.setAttribute('aria-pressed',b===fb?'true':'false')});}
  renderGal();return;}
 if(e.target.id==='gReset'){G={q:'',o:'',d:'',f:'',sort:G.sort,str:'',min:7};D.getElementById('gQ').value='';D.getElementById('gStr').value='';D.getElementById('gMin').value='7';[].forEach.call(home.querySelectorAll('.fgroup'),function(g){[].forEach.call(g.children,function(b,i){b.setAttribute('aria-pressed',(i===0&&g.dataset.k!=='f')?'true':'false')})});renderGal();return;}
 var t=e.target.closest('a[data-scroll]');if(t){e.preventDefault();D.getElementById('galerie').scrollIntoView({behavior:'smooth'});setTimeout(function(){D.getElementById('gQ').focus({preventScroll:true})},400);}
});
D.getElementById('gMore').addEventListener('click',function(){var o=home.classList.toggle('fauf');this.setAttribute('aria-expanded',o?'true':'false')});
D.getElementById('gQ').addEventListener('input',function(){G.q=this.value;renderGal()});
['gSort','gStr','gMin'].forEach(function(id){D.getElementById(id).addEventListener('change',function(){G.sort=D.getElementById('gSort').value;G.str=D.getElementById('gStr').value;G.min=+D.getElementById('gMin').value;D.getElementById('gMin').disabled=!G.str;P.gsort=G.sort;save();renderGal()})});
if(P.gsort){G.sort=P.gsort;D.getElementById('gSort').value=P.gsort;}D.getElementById('gMin').disabled=true;
function chip(f){return '<a class="chip" href="#'+f.id+'" style="--cc:'+f.c+'">'+badge(f)+esc(f.name)+'</a>'}
function renderHomeLists(){var h='';
 if(P.last&&P.last!=='home'){var el=D.getElementById(P.last);if(el){var pg=pageOf(el);var t=pageTitle(pg);var sub=el.classList.contains('sub')?' – '+el.childNodes[0].textContent.replace(/^\d+ · /,'').trim():'';
  h+='<div class="hrow"><h2>Weiterlesen</h2></div><div class="chips"><a class="chip" href="#'+esc(P.last)+'">↩ '+esc(t+sub)+'</a></div>';}}
 var fav=P.fav.map(function(i){return FI[i]}).filter(Boolean);
 if(fav.length)h+='<div class="hrow"><h2>★ Deine Favoriten</h2></div><div class="chips">'+fav.map(chip).join('')+'</div>';
 var rec=P.recent.map(function(i){return FI[i]}).filter(Boolean).filter(function(f){return !isFav(f.id)});
 if(rec.length)h+='<div class="hrow"><h2>Zuletzt angesehen</h2></div><div class="chips">'+rec.map(chip).join('')+'</div>';
 D.getElementById('hLists').innerHTML=h;}

/* ---------- Fraktionsberater: 6 Fragen, 3 Vorschläge ---------- */
(function(){var W=D.getElementById('rat');if(!W)return;
 var B='bilder/schaubild/';
 var IC={stern:'<path d="M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.5l6.3-.8z"/>',blitz:'<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>',berg:'<path d="M3 20l6-11 4 6 2-3 6 8z"/><path d="M9 9l1.5-4L12 9"/>',waage:'<path d="M12 4v16M8 20h8M5 7h14M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0z"/>',rad:'<circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3"/>',kasten:'<path d="M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10"/>'};
 function ic(n,k){var o='';for(var i=0;i<(k||1);i++)o+='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+IC[n]+'</svg>';return '<span class="rai">'+o+'</span>'}
 var Q=[
 {f:'Was macht dir am meisten Spaß?',a:[['kampf','Kämpfen','Große Flotten, offene Schlachten',B+'taktik-3.webp'],['handel','Handeln und verhandeln','Reich werden, Abmachungen treffen',B+'rat-handel.webp'],['tech','Technologien','Forschen und Aufträge erfüllen','ztb'],['raum','Ausbreiten','Viele Planeten, schnelle Schiffe',B+'taktik-2.webp'],['politik','Politik','Abstimmungen und Bündnisse',B+'runde-4.webp'],['trick','Tricks und Überraschungen','Karten, Timing, unerwartete Züge','zak']]},
 {f:'Wie viel Erfahrung hast du mit Twilight Imperium?',a:[['neu','Neu dabei','Meine ersten Partien',ic('stern')],['mittel','Etwas','Ich kenne den Ablauf',ic('stern',2)],['viel','Viel','Ich suche eine Herausforderung',ic('stern',3)]]},
 {f:'Wie willst du mit deinen Nachbarn umgehen?',a:[['frieden','Friedlich','Lieber reden als schießen','zc'],['abwehr','Abschrecken','Wer mich angreift, bereut es',B+'rat-schild.webp'],['angriff','Angreifen','Ich hole mir, was ich brauche',B+'inv-1.webp']]},
 {f:'Wann willst du stark sein?',a:[['frueh','Früh','Schnell viele Planeten besetzen',ic('blitz')],['spaet','Spät','Im Finale den Sieg holen',ic('berg')],['egal','Egal','Beides ist mir recht',ic('waage')]]},
 {f:'Wie ungewöhnlich darf die Fraktion sein?',a:[['klassisch','Klassisch','Leicht verständliche Stärken',ic('waage')],['anders','Ganz anders','Eigene, verrückte Regeln',ic('rad')],['egal','Egal','Überrasch mich',ic('stern')]]},
 {f:'Mit welchen Erweiterungen spielt ihr?',a:[['base','Nur Grundspiel','17 Fraktionen',ic('kasten')],['pok','Mit Prophezeiung der Könige','24 Fraktionen',ic('kasten',2)],['te','Mit allen','Alle 30 Fraktionen',ic('kasten',3)]]}];
 /* Spielstil-Tabelle des Kapitels als Quelle für Neigungen */
 var ST=[].map.call(D.querySelector('#zc1').nextElementSibling.querySelectorAll('tr'),function(t){return [].map.call(t.querySelectorAll('a'),function(a){return a.getAttribute('href').slice(1)})}).filter(function(x){return x.length});
 var STIL={kampf:[0],handel:[1],tech:[2],trick:[3,5],politik:[4],raum:[]};
 function hat(i,f){return (ST[i]||[]).indexOf(f.id)>-1}
 var KS=['Mobilität','Kampfkraft','Wirtschaft','Diplomatie','Expansion','Verteidigung','Spielende','Fehlertoleranz'],M={};
 KS.forEach(function(k){var v=F.map(function(f){return f.rt[k]||0}),m=v.reduce(function(a,b){return a+b},0)/v.length,sd=Math.sqrt(v.reduce(function(a,b){return a+(b-m)*(b-m)},0)/v.length)||1;M[k]=[m,sd]});
 function z(f,k){return ((f.rt[k]||0)-M[k][0])/M[k][1]}
 function zahl(v){return String(v).replace('.',',')}
 var STREIT=['hacan','jolnar','arborec'];
 /* Neigung aus den Spielstil-Etiketten der Fraktion */
 var TAG={kampf:/kampf|kriegssonnen|schlacht|opferschiff|zerstörer|befreiung|invasion/i,handel:/handel|wirtschaft|diplomatie|piraterie/i,tech:/techno/i,raum:/mobil|expansion|erkundung|träger|wegekontrolle/i,politik:/abstimm|politik|diplomatie|intrigen|mecatol/i,trick:/hinterhalt|piraterie|aktionskarten|überraschung|initiative|wurml|intrigen|raub|indoktrination|agenten/i};
 function etikett(a,f){return f.tags.filter(function(t){return TAG[a].test(t)})[0]}
 function roh(A){return F.filter(function(f){var o=oKey(f.origin);return A[5]==='te'||o==='base'&&!/CODEX/i.test(f.origin)||(A[5]==='pok'&&o==='pok')}).map(function(f){
  var p=0,G=[];function plus(v,t){p+=v;if(t&&v>.45)G.push([v,t])}
  /* halb Vergleich mit den anderen Fraktionen, halb die eigenen Stärken */
  function w(k,g){plus((z(f,k)*.55+((f.rt[k]||0)-f.avg)*.3)*g,k+' '+zahl(f.rt[k])+' von 10')}
  var a=A[0];if(a==='kampf')w('Kampfkraft',1.3);if(a==='handel'){w('Wirtschaft',.8);w('Diplomatie',.6)}if(a==='raum'){w('Expansion',1.2);w('Mobilität',.9)}if(a==='politik')w('Diplomatie',.6);if(a==='trick')w('Mobilität',.35);if(a==='tech')w('Spielende',.3);
  if(STIL[a].some(function(i){return hat(i,f)}))plus(a==='tech'||a==='politik'||a==='trick'?2.6:1.5,{kampf:'gemacht für große Schlachten',handel:'lebt von Handel und Abmachungen',tech:'stark bei Technologien',politik:'stark bei Abstimmungen',trick:'steckt voller Überraschungen'}[a]);
  var et=etikett(a,f);if(et)plus(1.3,'Spielstil: '+et);
  if(A[1]==='neu'){plus(f.diff==='Niedrig'?1.4:f.diff==='Mittel'?-1:-4,f.diff==='Niedrig'?'leicht zu lernen':'');plus(z(f,'Fehlertoleranz')*.5,'verzeiht Fehler');if(STREIT.indexOf(f.id)>-1)p-=1.1}
  if(A[1]==='mittel')plus(f.diff==='Hoch'?-1.2:.2);if(A[1]==='viel')plus(f.diff==='Hoch'?1.1:f.diff==='Mittel'?.5:-.3,f.diff==='Hoch'?'anspruchsvoll zu spielen':'');
  if(A[2]==='frieden'){w('Diplomatie',.7);plus(-z(f,'Kampfkraft')*.2)}if(A[2]==='abwehr')w('Verteidigung',1);if(A[2]==='angriff')w('Kampfkraft',.8);
  if(A[3]==='frueh')w('Expansion',.8);if(A[3]==='spaet')w('Spielende',.8);
  var x=hat(6,f);if(A[4]==='anders')plus(x?1.9:0,'spielt sich ganz anders als die übrigen');if(A[4]==='klassisch')plus(x?-1.6:.2);
  var seen={};G=G.sort(function(a,b){return b[0]-a[0]}).filter(function(g){if(seen[g[1]])return false;seen[g[1]]=1;return true});
  return {f:f,p:p,g:G.slice(0,3).map(function(g){return g[1]})}})}
 /* Allrounder lägen sonst fast immer vorn: ein Teil der durchschnittlichen Punktzahl wird abgezogen */
 var MI=null;
 function mittel(){if(MI)return MI;MI={};var n=0,O=Q.map(function(q){return q.a.map(function(a){return a[0]})});O[5]=['te'];
  (function rec(a){if(a.length<6){O[a.length].forEach(function(v){rec(a.concat(v))});return}n++;roh(a).forEach(function(x){MI[x.f.id]=(MI[x.f.id]||0)+x.p})})([]);
  Object.keys(MI).forEach(function(k){MI[k]/=n});return MI}
 function werte(A){var m=mittel();return roh(A).filter(function(x){return !(A[1]==='neu'&&x.f.diff==='Hoch')}).map(function(x){x.p-=m[x.f.id]*.7;return x}).sort(function(a,b){return b.p-a.p})}
 window.TI4RAT=function(A){return werte(A).slice(0,3).map(function(x){return x.f.id})};
 var A=[],n=0;
 function bild(x){return x.charAt(0)==='<'?x:x.indexOf('/')>-1?'<span class="rab"><img src="'+x+'" alt="" width="1040" height="650" loading="lazy"></span>':'<span class="rab" style="background-image:var(--sk-'+x+')"></span>'}
 function frage(fok){var q=Q[n],mitB=q.a.some(function(a){return a[3].charAt(0)!=='<'});
  W.innerHTML='<div class="rak"><button type="button" class="raz"'+(n?'':' disabled')+'>← Zurück</button><div class="rap" aria-hidden="true">'+Q.map(function(_,i){return '<i class="'+(i<n?'ok':i===n?'an':'')+'"></i>'}).join('')+'</div><span class="ran">Frage '+(n+1)+' von '+Q.length+'</span></div><h3 class="raf" tabindex="-1">'+esc(q.f)+'</h3><div class="raa'+(mitB?' mb':'')+(q.a.length>3?' v6':'')+'">'+q.a.map(function(a){return '<button type="button" class="rac'+(A[n]===a[0]?' an':'')+'" data-v="'+a[0]+'">'+bild(a[3])+'<span class="rat1"><b>'+esc(a[1])+'</b><small>'+esc(a[2])+'</small></span></button>'}).join('')+'</div>';
  if(fok)W.querySelector('.raf').focus({preventScroll:true})}
 function ergebnis(){var L=werte(A).slice(0,3);
  W.innerHTML='<div class="rak"><button type="button" class="raz">← Zurück</button><span class="ran">Dein Ergebnis</span></div><h3 class="raf" tabindex="-1">Diese drei passen zu dir</h3><div class="rae">'+L.map(function(x,i){var f=x.f,con=f.sec.querySelector('.con li');
   return '<article class="rar'+(i?'':' erst')+'" style="--cc:'+f.c+'">'+'<div class="rab2" aria-hidden="true">'+(hatBild(f.id,'held')?'<span class="rah bi-'+f.id+'-held"></span>':'')+'</div><div class="rai2"><span class="rarg">'+(i?'Platz '+(i+1):'Beste Wahl')+'</span><h4>'+badge(f)+esc(f.name)+'</h4><p>'+esc(f.quote)+'</p><ul>'+x.g.map(function(g){return '<li>'+esc(g.charAt(0).toUpperCase()+g.slice(1))+'</li>'}).join('')+'</ul>'+(con?'<p class="rax"><b>Bedenke:</b> '+esc(con.textContent.trim())+'</p>':'')+'<a class="btn" href="#'+f.id+'">Fraktion ansehen →</a></div></article>'}).join('')+'</div><div class="ram"><button type="button" class="btn raneu">Neu starten</button><button type="button" class="btn rav">Platz 1 und 2 vergleichen</button></div>';
  W.dataset.a=L[0].f.id;W.dataset.b=L[1].f.id;W.querySelector('.raf').focus({preventScroll:true})}
 function hoch(){var y=D.getElementById('zcb').getBoundingClientRect().top;if(y<0||y>innerHeight*.6)scrollTo(0,y+scrollY-70)}
 W.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
  if(b.classList.contains('rac')){A[n]=b.dataset.v;n++;if(n<Q.length)frage(true);else ergebnis();hoch()}
  else if(b.classList.contains('raz')){n=Math.max(0,n-1);frage(true);hoch()}
  else if(b.classList.contains('raneu')){A=[];n=0;frage(true);hoch()}
  else if(b.classList.contains('rav')){var a=D.getElementById('cA'),c=D.getElementById('cB');a.value=W.dataset.a;c.value=W.dataset.b;a.dispatchEvent(new Event('change'));location.hash='zcmp'}});
 frage(false);})();

/* ---------- Schaubilder: am PC großes Bild mit Schrittliste, am Handy zum Wischen ---------- */
[].forEach.call(D.querySelectorAll('.sbild'),function(o){var L=[].slice.call(o.children);
 function an(l){L.forEach(function(x){x.classList.toggle('an',x===l);x.querySelector('.sbt').setAttribute('aria-current',x===l?'step':'false')})}
 L.forEach(function(l,i){var t=l.querySelector('.sbt');t.tabIndex=0;t.addEventListener('mouseenter',function(){an(l)});t.addEventListener('focus',function(){an(l)});t.addEventListener('click',function(){an(l)})});
 var p=D.createElement('div');p.className='sbp';p.setAttribute('aria-hidden','true');p.innerHTML=L.map(function(){return '<i></i>'}).join('');o.parentNode.insertBefore(p,o.nextSibling);
 function punkt(){var k=0,b=1e9;L.forEach(function(l,i){var d=Math.abs(l.offsetLeft-o.offsetLeft-o.scrollLeft);if(d<b){b=d;k=i}});if(o.scrollLeft+o.clientWidth>=o.scrollWidth-4&&o.scrollWidth>o.clientWidth+4)k=L.length-1;[].forEach.call(p.children,function(x,i){x.classList.toggle('an',i===k)})}
 o.addEventListener('scroll',punkt,{passive:true});punkt()});

/* ---------- Begriffe zum Antippen ---------- */
var GL=[
['Massenprodukte?n?','Massenprodukte','Deine Handelsware für andere Spieler. Gibst du sie weiter, werden sie beim Empfänger zu Handelswaren. Aufgefüllt werden sie über die Strategiekarte Handel.'],
['Handelswaren?','Handelswaren','Spielgeld: Jede Handelsware zählt als 1 Ressource oder 1 Einfluss.'],
['Kommandomarkern?','Kommandomarker','Deine Währung für Züge. Sie liegen in drei Bereichen: Taktik (Aktionen), Flotte (wie viele Schiffe pro System) und Strategie (Sekundärfähigkeiten nutzen).'],
['Strategiemarkern?','Strategiemarker','Ein Kommandomarker aus deinem Strategiebereich. Damit nutzt du die Sekundärfähigkeit der Strategiekarte eines anderen Spielers – oder bezahlst manche Fraktionsfähigkeiten.'],
['Strategiepools?','Strategiepool','Der Strategiebereich auf deinem Kommandoblatt. Marker dort nutzt du für Sekundärfähigkeiten.'],
['Flottenpools?','Flottenpool','Der Flottenbereich auf deinem Kommandoblatt. Er begrenzt, wie viele Schiffe (ohne Jäger) in einem System stehen dürfen.'],
['PVS','PVS','Planetares Verteidigungssystem: schießt mit Weltraumkanone auf Schiffe und schützt mit Planetarem Schild vor Bombardement.'],
['Schadensresistenz','Schadensresistenz','Die Einheit ignoriert einen Treffer und wird dafür nur beschädigt. Erst ein zweiter Treffer zerstört sie.'],
['Jägerabwehr','Jägerabwehr','Manche Schiffe – vor allem Zerstörer – schießen vor dem Raumkampf gezielt auf gegnerische Jäger.'],
['Bombardements?','Bombardement','Schiffe beschießen vor der Landung die Bodentruppen auf einem Planeten.'],
['Weltraumkanonen?','Weltraumkanone','Fähigkeit z. B. von PVS: schießt auf Schiffe, die in das System oder ein Nachbarsystem kommen.'],
['Planetare[nr]? Schild','Planetarer Schild','Verhindert Bombardement auf diesen Planeten.'],
['Quantensprünge?n?','Quantensprung','Die besondere Fraktionsfähigkeit aus Thunder’s Edge. Du schaltest ihn mit deinem ersten Expeditions-Segment frei.'],
['Expeditions?(?:-Segment(?:e|s)?)?','Expedition','Neu in Thunder’s Edge: Am Ende deines Zuges bezahlst du ein Segment (z. B. 3 Handelswaren). Dein erstes Segment schaltet deinen Quantensprung frei.'],
['Zerbrochenen? Dimension','Zerbrochene Dimension','Zusätzlicher Spielbereich aus Thunder’s Edge. Seine Planeten bringen Relikte, einer sogar einen Siegpunkt.'],
['Mecatol Rex','Mecatol Rex','Der Planet in der Mitte. Wer ihn zuerst erobert, startet die Agendaphase. Mit der Strategiekarte Imperium bringt er einen Siegpunkt.'],
['Vertragskarten?','Vertragskarte','Jede Fraktion hat Vertragskarten, die sie anderen geben kann – meist als Teil einer Abmachung.'],
['Raumwerften?','Raumwerft','Das Gebäude, in dem du Einheiten baust. Wie viel du bauen kannst, zeigt der Wert Produktion.'],
['Relikte?n?','Relikt','Mächtige Einzelkarte. Du bekommst sie z. B. aus 3 passenden Fragmenten oder von Planeten der Zerbrochenen Dimension.'],
['Fragmente?n?','Fragment','Bekommst du beim Erkunden. Drei passende Fragmente tauschst du gegen ein Relikt.'],
['Wilde[nm]? Raum|Wilder Raum','Wilder Raum','Leere Systeme ohne Planeten mit einem Erkundungsmarker. Deine Schiffe dort können ihn erkunden.'],
['Spezialisierung(?:en)?','Technologie-Spezialisierung','Farbiges Symbol auf manchen Planeten. Beim Erforschen ersetzt es eine Voraussetzung dieser Farbe.'],
['Abwartez[uü]ge?','Abwartezug','Eine billige Aktion statt zu passen – so siehst du erst, was die anderen tun.'],
['Startbereichs?','Startbereich','Die Systeme um dein Heimatsystem, die du in den ersten Runden normalerweise besetzt.'],
['Agenda-?[pP]hase','Agendaphase','Ab der Eroberung von Mecatol Rex wird jede Runde über zwei Gesetze abgestimmt. Deine Stimmen entsprechen dem Einfluss deiner Planeten.'],
['Geheimauftr[aä]ge?n?','Geheimauftrag','Ein Auftrag, den nur du kennst. Erfüllst du ihn, bekommst du einen Siegpunkt.'],
['Kriegssonnen?','Kriegssonne','Das stärkste Schiff im Spiel. Ihr Bombardement ignoriert Planetare Schilde.'],
['Koexist\\w*','Koexistenz','Eigene Einheiten stehen mit denen eines anderen Spielers auf demselben Planeten, ohne dass gekämpft wird.'],
['Statusphase','Statusphase','Rundenende: Aufträge werten, neue Kommandomarker nehmen, Planeten und Karten bereitmachen.'],
['Aktionsphase','Aktionsphase','Reihum macht jeder eine Aktion, bis alle gepasst haben.'],
['Strategiephase','Strategiephase','Rundenbeginn: Jeder wählt eine Strategiekarte.'],
['erschöpf(?:en|t|e|st)','Erschöpfen','Karte oder Planet umdrehen – für diese Runde verbraucht. In der Statusphase wird alles wieder bereitgemacht.'],
['Wurmloch-Nexus','Wurmloch-Nexus','Ein Sondersystem, das über Wurmlöcher erreichbar ist. Dort liegt der Planet Mallice.'],
['Gravitationsstrudels?','Gravitationsstrudel','Anomalie: Schiffe, die hindurchfliegen, bekommen +1 Bewegung, können aber zerstört werden.'],
['Asteroidenfelde?r?n?','Asteroidenfeld','Anomalie: Schiffe dürfen sich nicht hinein oder hindurch bewegen (Ausnahmen über Technologien).'],
['Synergie','Synergie','Die zwei Technologiefarben auf der Quantensprung-Karte. Technologien dieser Farben zählen beim Forschen wahlweise als die andere Farbe.'],
['Kommandant(?:en)?','Kommandant','Anführer, den du über eine Bedingung freischaltest. Danach wirkt er dauerhaft.'],
['Helden?','Held','Anführer, den du mit 3 erfüllten Aufträgen freischaltest. Er wirkt einmal im Spiel, dafür sehr stark.'],
['Aufwertung(?:en)?','Aufwertung','Technologie, die eine Einheit verbessert, z. B. Träger II.']
];
var GLRE=new RegExp('(?<![\\p{L}\\d-])('+GL.map(function(g){return g[0]}).join('|')+')(?![\\p{L}\\d])','u');
var GLONE=GL.map(function(g){return new RegExp('^(?:'+g[0]+')$','u')});
var SKIP=/^(A|BUTTON|SELECT|OPTION|INPUT|TEXTAREA|H1|H2|SCRIPT|STYLE|TH|LABEL|SUMMARY)$/;
function glossPage(root){var scope=root.classList.contains('fpage')?root.querySelector('.tabp.on'):root;if(!scope||scope.dataset.gl)return;scope.dataset.gl='1';
 var used={},walker=D.createTreeWalker(scope,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
  var p=n.parentNode;while(p&&p!==scope){if(SKIP.test(p.nodeName)||(p.classList&&(p.classList.contains('sub')||p.classList.contains('mk')||p.classList.contains('gl')||p.classList.contains('tt')||p.classList.contains('qs')||p.classList.contains('kick')||p.classList.contains('tag')||p.classList.contains('tabnext')||p.classList.contains('chk'))))return NodeFilter.FILTER_REJECT;p=p.parentNode;}
  return GLRE.test(n.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP;}});
 var nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
 nodes.forEach(function(n){var txt=n.nodeValue,re=new RegExp(GLRE.source,'gu'),m,last=0,frag=null;
  while((m=re.exec(txt))){var gi=-1;for(var i=0;i<GLONE.length;i++){if(GLONE[i].test(m[1])){gi=i;break;}}if(gi<0||used[gi])continue;used[gi]=1;
   frag=frag||D.createDocumentFragment();frag.appendChild(D.createTextNode(txt.slice(last,m.index)));
   var s=D.createElement('span');s.className='gl';s.tabIndex=0;s.dataset.g=gi;s.setAttribute('role','button');s.setAttribute('aria-label',m[1]+' – Erklärung anzeigen');s.textContent=m[1];frag.appendChild(s);last=m.index+m[1].length;}
  if(frag){frag.appendChild(D.createTextNode(txt.slice(last)));n.parentNode.replaceChild(frag,n);}});}
function showPop(el){var g=GL[+el.dataset.g];pop.classList.remove('ttp','qsp','tc-b','tc-g','tc-y','tc-r','tc-u','tc-x');pop.innerHTML='<b>'+esc(g[1])+'</b>'+esc(g[2]);pop.classList.add('on');
 var r=el.getBoundingClientRect(),w=Math.min(320,window.innerWidth-24);pop.style.maxWidth=w+'px';
 var x=Math.max(12,Math.min(r.left,window.innerWidth-w-12)),y=r.bottom+8;pop.style.left=x+'px';pop.style.top=y+'px';
 var ph=pop.offsetHeight;if(y+ph>window.innerHeight-10)pop.style.top=Math.max(10,r.top-ph-8)+'px';pop._el=el;}
function hidePop(){pop.classList.remove('on');pop._el=null}
D.addEventListener('click',function(e){var g=e.target.closest('.gl');if(g){if(pop._el===g)hidePop();else showPop(g);return;}if(!e.target.closest('#glpop'))hidePop();});
D.addEventListener('mouseover',function(e){var g=e.target.closest('.gl');if(g&&matchMedia('(hover:hover)').matches)showPop(g)});
D.addEventListener('mouseout',function(e){var g=e.target.closest('.gl');if(g&&matchMedia('(hover:hover)').matches&&!(e.relatedTarget&&e.relatedTarget.closest&&e.relatedTarget.closest('.gl')===g))hidePop()});
D.addEventListener('focusin',function(e){if(e.target.classList&&e.target.classList.contains('gl'))showPop(e.target)});
window.addEventListener('scroll',function(){if(pop.classList.contains('on'))hidePop()},{passive:true});

/* ---------- Tastatur ---------- */
D.addEventListener('keydown',function(e){var t=e.target,typing=/INPUT|TEXTAREA|SELECT/.test(t.nodeName);
 if(e.key==='Escape'){hidePop();if(typing)t.blur();return;}
 if(typing||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==='/'){e.preventDefault();var q=D.getElementById('q');if(matchMedia('(max-width:1100px)').matches){B.classList.add('nav-open');}q.focus();return;}
 if(e.key==='Enter'&&t.classList&&t.classList.contains('gl')){showPop(t);return;}
 if(!cur.f)return;
 if(t.closest&&t.closest('.tabs'))return;
 if(e.key==='ArrowRight'){step(1)}else if(e.key==='ArrowLeft'){step(-1)}
 else if(/^[1-5]$/.test(e.key)){var b=cur.f.sec.querySelectorAll('.tabbtn')[+e.key-1];if(b&&b.offsetParent!==null)setTab(cur.f,b.dataset.tab,true)}
});

/* ---------- Kopf schrumpft ---------- */
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(en){if(cur.f&&en.target===cur.f.sec.querySelector('.fhead'))B.classList.toggle('hmin',!en.isIntersecting&&en.boundingClientRect.top<0)})},{rootMargin:'-60px 0px 0px 0px'});
 F.forEach(function(f){io.observe(f.sec.querySelector('.fhead'))});}
D.getElementById('tbmini').addEventListener('click',function(e){e.preventDefault();window.scrollTo({top:0,behavior:'smooth'})});
/* ---------- Start ---------- */
var q=D.getElementById('q');q.placeholder='Suchen … (Taste /)';
applyPrefs();renderGal();route();
})();
;
(function(){var TT=/*@tooltips*/,D=document,pop=D.getElementById('glpop');
var names=Object.keys(TT).sort(function(a,b){return b.length-a.length});
var esc=function(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var RE=new RegExp('(?<![\\p{L}\\d-])('+names.map(function(n){return n.replace(/[.*+?^${}()|[\]\\\/]/g,'\\$&')}).join('|')+')(?![\\p{L}\\d])','gu');
function tcls(n){var d=TT[n]||[],f=String(d[0]||'').toLowerCase(),k=String(d[3]||'').toLowerCase();
 if(/blau|blue/.test(f))return'tc-b';if(/grün|gruen|green/.test(f))return'tc-g';if(/gelb|yellow/.test(f))return'tc-y';if(/rot|red/.test(f))return'tc-r';
 if(/aufwertung/.test(k))return'tc-u';return'tc-x'}
var SK=/^(A|BUTTON|SELECT|OPTION|INPUT|TEXTAREA|H1|H2|H3|SCRIPT|STYLE|TH|LABEL|SUMMARY|SVG)$/i;
function bad(p,root){while(p&&p!==root){if(SK.test(p.nodeName)||(p.classList&&(p.classList.contains('sub')||p.classList.contains('mk')||p.classList.contains('gl')||p.classList.contains('tt')||p.classList.contains('qs')||p.classList.contains('kick')||p.classList.contains('tag')||p.classList.contains('tabbtn'))))return true;p=p.parentNode}return false}
window.ttPage=function(root){if(!root||root.dataset.tt)return;root.dataset.tt='1';
 var w=D.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){RE.lastIndex=0;return RE.test(n.nodeValue)&&!bad(n.parentNode,root)?1:3}}),L=[];
 while(w.nextNode())L.push(w.currentNode);
 L.forEach(function(n){var t=n.nodeValue,m,last=0,f=D.createDocumentFragment();RE.lastIndex=0;
  while((m=RE.exec(t))){f.appendChild(D.createTextNode(t.slice(last,m.index)));var s=D.createElement('span');s.className='tt '+tcls(m[1]);s.tabIndex=0;s.dataset.t=m[1];s.textContent=m[1];f.appendChild(s);last=m.index+m[1].length}
  f.appendChild(D.createTextNode(t.slice(last)));n.parentNode.replaceChild(f,n)})};
function show(el){var d=TT[el.dataset.t];if(!d)return;
 pop.innerHTML='<b>'+esc(el.dataset.t)+'</b><span class="ttm">'+esc(d[3])+' · '+esc(d[0])+' · Voraussetzung: '+esc(d[1])+'</span>'+esc(d[2]);pop.classList.remove('qsp','tc-b','tc-g','tc-y','tc-r','tc-u','tc-x');pop.classList.add('on','ttp',tcls(el.dataset.t));
 var r=el.getBoundingClientRect(),wd=Math.min(340,innerWidth-24);pop.style.maxWidth=wd+'px';var x=Math.max(12,Math.min(r.left,innerWidth-wd-12)),y=r.bottom+8;pop.style.left=x+'px';pop.style.top=y+'px';
 var ph=pop.offsetHeight;if(y+ph>innerHeight-10)pop.style.top=Math.max(10,r.top-ph-8)+'px';pop._el=el}
function hide(){pop.classList.remove('on','ttp','tc-b','tc-g','tc-y','tc-r','tc-u','tc-x');pop._el=null}
var hov=matchMedia('(hover:hover)');
D.addEventListener('mouseover',function(e){var t=e.target.closest&&e.target.closest('.tt');if(t&&hov.matches)show(t)});
D.addEventListener('mouseout',function(e){var t=e.target.closest&&e.target.closest('.tt');if(t&&hov.matches&&!(e.relatedTarget&&e.relatedTarget.closest&&e.relatedTarget.closest('.tt')===t))hide()});
D.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('.tt');if(t){if(t.closest('a'))return;e.stopPropagation();show(t)}},true);
D.addEventListener('focusin',function(e){if(e.target.classList&&e.target.classList.contains('tt'))show(e.target)});
D.addEventListener('keydown',function(e){if(e.key==='Escape')hide()});
function run(){var p=D.querySelector('.page.on');if(!p)return;if(p.classList.contains('fpage')){ttPage(p.querySelector('.stats'));ttPage(p.querySelector('.tabp.on'))}else ttPage(p)}
D.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('.tabbtn,.tabnext button'))setTimeout(run,0)});
addEventListener('hashchange',function(){setTimeout(run,0)});run();
})();
;
addEventListener("beforeprint",function(){document.querySelectorAll("details").forEach(function(d){if(!d.open){d.dataset.pc="1";d.open=true}})});addEventListener("afterprint",function(){document.querySelectorAll("details[data-pc]").forEach(function(d){d.open=false;delete d.dataset.pc})});

/* ---------- v43: Karten in den Übersichten (Technologie, Aktions-, Agenda-, Erkundungskarten) aufklappen statt springen ---------- */
(function(){
 if(window.TI4_AUFKLAPPEN)return;window.TI4_AUFKLAPPEN=1;
 var D=document;
 var st=D.createElement('style');
 st.textContent='.ttree a.tnode{position:relative;padding-right:26px!important;cursor:pointer}'
  +'.ttree a.tnode::after{content:"\\25BE";position:absolute;right:10px;top:50%;transform:translateY(-50%);opacity:.55;font-size:.9em}'
  +'.ttree a.tnode.topen{box-shadow:0 0 0 2px var(--tc,var(--c))}'
  +'.ttree a.tnode.topen::after{content:"\\25B4";opacity:1}'
  +'.tdrop{margin:4px 0 10px;animation:tdIn .18s ease-out}'
  +'.tdrop .tdrop-card{margin:0!important;font-size:.9em;box-shadow:0 8px 22px rgba(0,0,0,.28)}'
  +'.tdrop .tdrop-card h3{font-size:1.02em}'
  +'.tdrop-x{display:block;width:100%;margin-top:6px;padding:6px;border:1px solid var(--line);border-radius:10px;background:transparent;color:var(--mu);font:inherit;font-size:.8em;cursor:pointer}'
  +'.tdrop-x:hover,.tdrop-x:focus-visible{color:var(--tx);border-color:var(--tc,var(--c))}'
  +'@keyframes tdIn{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}'
  +'@media(prefers-reduced-motion:reduce){.tdrop{animation:none}}'
  +'@media print{.tdrop{display:none}}';
 D.head.appendChild(st);
 function init(){
  [].forEach.call(D.querySelectorAll('.ttree'),function(t){
   var h=t.previousElementSibling;
   if(h&&h.classList.contains('hinfo'))h.innerHTML=h.innerHTML.replace('Ein Klick springt zur Karte.','Ein Klick klappt die Karte auf, ein zweiter Klick schließt sie wieder.');
   [].forEach.call(t.querySelectorAll('a.tnode'),function(n){n.setAttribute('role','button');n.setAttribute('aria-expanded','false');});
  });
 }
 function zu(d){d._node.classList.remove('topen');d._node.setAttribute('aria-expanded','false');d.parentNode&&d.parentNode.removeChild(d);}
 D.addEventListener('click',function(e){
  var n=e.target.closest&&e.target.closest('.ttree a.tnode');if(!n)return;
  var src=D.getElementById(decodeURIComponent((n.getAttribute('href')||'').slice(1)));if(!src)return;
  e.preventDefault();e.stopPropagation();
  var tree=n.closest('.ttree'),offen=tree.querySelector('.tdrop'),gleich=offen&&offen._node===n;
  if(offen)zu(offen);
  if(gleich)return;
  var d=D.createElement('div');d.className='tdrop';d._node=n;
  var c=src.cloneNode(true);c.removeAttribute('id');[].forEach.call(c.querySelectorAll('[id]'),function(x){x.removeAttribute('id')});
  c.classList.add('tdrop-card');
  var b=D.createElement('button');b.type='button';b.className='tdrop-x';b.textContent='▴ Schließen';
  b.addEventListener('click',function(ev){ev.stopPropagation();zu(d);n.focus();});
  d.appendChild(c);d.appendChild(b);
  n.parentNode.insertBefore(d,n.nextSibling);
  n.classList.add('topen');n.setAttribute('aria-expanded','true');
  var r=d.getBoundingClientRect();if(r.bottom>window.innerHeight)d.scrollIntoView({block:'nearest',behavior:'smooth'});
 },true);
 if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',init);else init();
})();

/* ---------- v44: Quantensprung-Tooltip (weiß) mit Kartentext ---------- */
(function(){
 var D=document,pop=D.getElementById('glpop');if(!pop)return;
 var esc=function(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
 var Q={};
 [].forEach.call(D.querySelectorAll('section.fpage'),function(sec){
  var fid=sec.dataset.fid,tile=null;
  [].forEach.call(sec.querySelectorAll('.stat'),function(s){var sm=s.querySelector('small');if(sm&&/quantensprung/i.test(sm.textContent))tile=s.querySelector('b')});
  var sub=D.getElementById(fid+'-bt');if(!tile||!sub)return;
  var txt='',n=sub.nextElementSibling;
  while(n&&!n.classList.contains('sub')&&!txt){var r=n.classList.contains('rule')?n:n.querySelector('.rule');if(r)txt=r.textContent.trim();n=n.nextElementSibling}
  if(!txt){n=sub.nextElementSibling;while(n&&!n.classList.contains('sub')&&!txt){if(n.classList.contains('card')){var c=n.cloneNode(true);[].forEach.call(c.querySelectorAll('h3,.mk,.tag,.hint'),function(e){e.remove()});txt=c.textContent.replace(/\s+/g,' ').trim()}n=n.nextElementSibling}}
  if(!txt)return;
  var fn=((sec.querySelector('.fhead h1')||{}).textContent||'').trim();
  tile.textContent.replace(/\([^)]*\)/g,'').split(/\s+\/\s+/).forEach(function(nm){nm=nm.trim();if(nm.length>2)Q[nm]={t:txt,f:fn}});
 });
 var names=Object.keys(Q).sort(function(a,b){return b.length-a.length});if(!names.length)return;
 var RE=new RegExp('(?<![\\p{L}\\d-])('+names.map(function(n){return n.replace(/[.*+?^${}()|[\]\\\/]/g,'\\$&')}).join('|')+')(?![\\p{L}\\d])','gu');
 var SK=/^(A|BUTTON|SELECT|OPTION|INPUT|TEXTAREA|SCRIPT|STYLE|LABEL|SUMMARY|SVG|H1|H2|H3|ASIDE)$/i;
 function bad(p){while(p&&p!==D.body){if(SK.test(p.nodeName)||(p.classList&&(p.classList.contains('qs')||p.classList.contains('tt')||p.classList.contains('gl')||p.classList.contains('sub')||p.classList.contains('rule')||p.id==='glpop')))return true;p=p.parentNode}return false}
 function mark(root){if(!root||root.dataset.qs)return;root.dataset.qs='1';
 var w=D.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){RE.lastIndex=0;return RE.test(n.nodeValue)&&!bad(n.parentNode)?1:3}}),L=[];
 while(w.nextNode())L.push(w.currentNode);
 L.forEach(function(n){var t=n.nodeValue,m,last=0,f=D.createDocumentFragment();RE.lastIndex=0;
  while((m=RE.exec(t))){f.appendChild(D.createTextNode(t.slice(last,m.index)));var s=D.createElement('span');s.className='qs';s.tabIndex=0;s.dataset.q=m[1];s.setAttribute('role','button');s.setAttribute('aria-label',m[1]+' – Kartentext anzeigen');s.textContent=m[1];f.appendChild(s);last=m.index+m[1].length}
  f.appendChild(D.createTextNode(t.slice(last)));n.parentNode.replaceChild(f,n)})}
 /* Nur sichtbaren Bereich markieren: aktive Seite bzw. Kopfleiste + offener Reiter einer Fraktion */
 function scope(){var p=D.querySelector('.page.on');if(!p)return;if(p.classList.contains('fpage')){mark(p.querySelector('.stats'));mark(p.querySelector('.tabp.on'))}else mark(p)}
 window.TI4qsScope=scope;scope();addEventListener('hashchange',function(){setTimeout(scope,0)});
 D.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('.tabbtn,.tabnext button'))setTimeout(scope,0)});
 function show(el){var q=Q[el.dataset.q];if(!q)return;
  pop.classList.remove('ttp','tc-b','tc-g','tc-y','tc-r','tc-u','tc-x');
  pop.innerHTML='<b>'+esc(el.dataset.q)+'</b><span class="ttm">Quantensprung · '+esc(q.f)+'</span>'+esc(q.t);pop.classList.add('on','qsp');
  var r=el.getBoundingClientRect(),wd=Math.min(360,innerWidth-24);pop.style.maxWidth=wd+'px';var x=Math.max(12,Math.min(r.left,innerWidth-wd-12)),y=r.bottom+8;pop.style.left=x+'px';pop.style.top=y+'px';
  var ph=pop.offsetHeight;if(y+ph>innerHeight-10)pop.style.top=Math.max(10,r.top-ph-8)+'px';pop._el=el}
 function hide(){pop.classList.remove('on','qsp');pop._el=null}
 var hov=matchMedia('(hover:hover)');
 D.addEventListener('mouseover',function(e){var t=e.target.closest&&e.target.closest('.qs');if(t&&hov.matches)show(t)});
 D.addEventListener('mouseout',function(e){var t=e.target.closest&&e.target.closest('.qs');if(t&&hov.matches&&!(e.relatedTarget&&e.relatedTarget.closest&&e.relatedTarget.closest('.qs')===t))hide()});
 D.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('.qs');if(t){if(t.closest('a'))return;e.stopPropagation();show(t)}},true);
 D.addEventListener('focusin',function(e){if(e.target.classList&&e.target.classList.contains('qs'))show(e.target)});
 D.addEventListener('keydown',function(e){if(e.key==='Escape')hide();else if(e.key==='Enter'&&e.target.classList&&e.target.classList.contains('qs'))show(e.target)});
 addEventListener('scroll',function(){if(pop.classList.contains('qsp'))hide()},{passive:true});
})();

/* ---------- v45: Bedienung – Zurück-Knopf, Kartensuche, Filter, Lernfortschritt ---------- */
(function(){
 if(window.TI4_UX45)return;window.TI4_UX45=1;
 var D=document,B=D.body,LS='ti4ux';
 var S=(function(){try{return JSON.parse(localStorage.getItem(LS)||'{}')}catch(e){return{}}})();S.read=S.read||[];
 function save(){try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}}
 function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 function norm(s){return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss')}
 function curHash(){return decodeURIComponent(location.hash.slice(1))||'home'}
 function titleFor(id){var el=D.getElementById(id);if(!el)return 'vorherige Stelle';var pg=el.closest('.page');
  var h=pg&&pg.querySelector('.fhead h1');var t=h?h.textContent.replace(/^\d+ · /,''):'Startseite';
  var sub=el.classList.contains('sub')?el:null;if(!sub&&pg){var subs=pg.querySelectorAll('.sub'),y=scrollY+120;[].forEach.call(subs,function(s){if(s.offsetParent&&s.getBoundingClientRect().top+scrollY<=y)sub=s})}
  if(sub)t+=' · '+sub.childNodes[0].textContent.replace(/^\d+ · /,'').trim();return t}

 /* ===== 1. Zurück zur letzten Stelle ===== */
 var back=D.createElement('button');back.type='button';back.id='uxBack';back.hidden=true;
 back.innerHTML='<span aria-hidden="true">←</span> <span class="t"></span><span class="x" role="button" aria-label="Ausblenden">✕</span>';B.appendChild(back);
 var stack=null,skip=false,hideT;
 function remember(){stack={hash:curHash(),y:scrollY,label:titleFor(curHash())}}
 function showBack(){if(!stack)return;back.querySelector('.t').textContent='Zurück zu '+stack.label;back.hidden=false;back.classList.add('on');
  clearTimeout(hideT);hideT=setTimeout(function(){back.classList.remove('on');setTimeout(function(){back.hidden=true},250)},12000)}
 D.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented)return;
  if(a.closest('aside,#topbar,.pager,.tabs,.ttree,#qres')||a.classList.contains('nx'))return;
  var h=decodeURIComponent(a.getAttribute('href').slice(1));if(!h||h===curHash())return;remember();skip=true},true);
 var nav0=window.TI4nav;if(nav0)window.TI4nav=function(id){if(!skip){remember();skip=true}nav0(id)};
 addEventListener('hashchange',function(){if(skip){skip=false;setTimeout(showBack,60)}else if(!back._going){back.classList.remove('on');back.hidden=true}});
 back.addEventListener('click',function(e){if(e.target.classList.contains('x')){back.classList.remove('on');back.hidden=true;stack=null;return}
  if(!stack)return;var s=stack;stack=null;back.classList.remove('on');back.hidden=true;back._going=1;
  if(curHash()===s.hash)scrollTo(0,s.y);else location.hash=s.hash;
  setTimeout(function(){scrollTo(0,s.y);back._going=0},90)});

 /* ===== 2. Kartensuche: gruppiert, mit Vorschau, öffnet aufgeklappt ===== */
 var TYP=[['sk-','Strategiekarte'],['pa-','Öffentlicher Auftrag'],['ga-','Geheimer Auftrag'],['tech-','Technologie'],['ac-','Aktionskarte'],['ag-','Agenda'],['ex-','Erkundung'],['ge-','Galaktisches Ereignis'],['rel-','Relikt'],['lp-','Legendärer Planet']];
 var CI=null;
 function buildCI(){CI=[];[].forEach.call(D.querySelectorAll('main .card[id]'),function(c){
  var t=null;TYP.forEach(function(p){if(c.id.indexOf(p[0])===0)t=p[1]});if(!t)return;
  var h=c.querySelector('h3');if(!h)return;var nm=h.textContent.replace(/\s+/g,' ').trim();
  var r=c.querySelector('.rule');var pv=(r?r.textContent:c.textContent).replace(/\s+/g,' ').trim();
  CI.push({id:c.id,typ:t,name:nm,pv:pv,n:norm(nm),all:norm(c.textContent)})})}
 var q=D.getElementById('q'),res=D.getElementById('qres'),tq;
 function cardHits(){var v=norm(q.value.trim());if(v.length<2)return '';if(!CI)buildCI();
  var w=v.split(/\s+/).filter(Boolean);
  var hits=CI.filter(function(c){return w.every(function(x){return c.all.indexOf(x)>-1})});
  hits.sort(function(a,b){return (a.n.indexOf(w[0])>-1?0:1)-(b.n.indexOf(w[0])>-1?0:1)});
  var g={};hits.slice(0,30).forEach(function(c){(g[c.typ]=g[c.typ]||[]).push(c)});
  var out='';TYP.forEach(function(p){var L=g[p[1]];if(!L)return;
   out+='<div class="qh qg">'+esc(p[1])+(L.length>1?' ('+L.length+')':'')+'</div>'+L.map(function(c){
    return '<a href="#'+c.id+'" data-id="'+c.id+'" data-card="1">'+esc(c.name)+'<small>'+esc(c.pv.slice(0,120))+(c.pv.length>120?' …':'')+'</small></a>'}).join('')});
  return out}
 function inject(){if(!q||!res)return;var old=res.querySelector('.uxcards');if(old)old.remove();var h=cardHits();if(!h)return;
  var head=res.querySelector('.qh:not(.qg)');if(head&&/Keine Treffer/.test(head.textContent))head.textContent='Keine Abschnitte gefunden';
  var box=D.createElement('div');box.className='uxcards';box.innerHTML='<div class="qh qtop">Karten</div>'+h+'<div class="qh qtop">Abschnitte</div>';
  res.insertBefore(box,res.firstChild);res.classList.add('on')}
 if(q&&res){
  q.addEventListener('input',function(){clearTimeout(tq);tq=setTimeout(inject,170)});
  res.addEventListener('click',function(e){var a=e.target.closest('a[data-card]');if(!a)return;e.preventDefault();e.stopPropagation();openCard(a.dataset.id)},true);
  q.addEventListener('keydown',function(e){if(e.key!=='Enter')return;var f=res.querySelector('a');if(f&&f.dataset.card){e.preventDefault();e.stopImmediatePropagation();openCard(f.dataset.id)}},true);
  res.addEventListener('keydown',function(e){if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;var L=[].slice.call(res.querySelectorAll('a')),i=L.indexOf(D.activeElement);if(i<0)return;
   e.preventDefault();e.stopImmediatePropagation();if(e.key==='ArrowDown'&&L[i+1])L[i+1].focus();else if(e.key==='ArrowUp')(i>0?L[i-1]:q).focus()},true);
 }
 function clearSearch(){if(!q)return;q.value='';q.dispatchEvent(new Event('input'));res.classList.remove('on');if(matchMedia('(max-width:1100px)').matches)B.classList.remove('nav-open')}
 function openCard(id){var card=D.getElementById(id);if(!card)return;clearSearch();
  var pg=card.closest('.page'),node=pg&&pg.querySelector('.ttree a.tnode[href="#'+id+'"]');
  remember();skip=true;
  if(!node){window.TI4nav?window.TI4nav(id):(location.hash=id);return}
  var tree=node.closest('.ttree'),s=tree.previousElementSibling;while(s&&!s.classList.contains('sub'))s=s.previousElementSibling;
  location.hash=s?s.id:id;
  setTimeout(function(){var o=tree.querySelector('.tdrop');if(!(o&&o._node===node))node.click();node.scrollIntoView({block:'center'});node.focus({preventScroll:true})},120)}
 window.TI4openCard=openCard;

 /* ===== 3. Filter und Ein-/Ausklappen in den Kartenübersichten ===== */
 var ED=[['Grundspiel','Grundspiel'],['Prophezeiung','Prophezeiung der Könige'],['Codex','Codex'],["Thunder",'Thunder’s Edge']];
 function edOf(c){var t=((c.querySelector('.tag')||{}).textContent||'')+' '+[].map.call(c.querySelectorAll('.hint'),function(h){return /Erweiterung/.test(h.textContent)?h.textContent:''}).join(' ');
  t=t.toLowerCase();for(var i=0;i<ED.length;i++)if(t.indexOf(ED[i][0].toLowerCase())>-1)return ED[i][1];return ''}
 function vdOf(c){var v=c.querySelector('.ftc-h .vd');return v?v.textContent.replace(/^[^\wÄÖÜäöü]+/,'').trim():''}
 /* Kurzansicht: Karten zeigen zuerst nur Name, Bewertung und Kartentext */
 var ALLE=[];
 function setAnsicht(zu){ALLE.forEach(function(c){klapp(c,zu)});S.lang=zu?0:1;save();knoepfe()}
 function knoepfe(){[].forEach.call(D.querySelectorAll('.uxt.uxc'),function(x){var on=(x.dataset.a==='auf')===!!S.lang;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on?'true':'false')})}
 function klapp(c,zu){c.classList.toggle('uxkz',zu);var h=c.querySelector('.fkh,.ftc-h');if(h)h.setAttribute('aria-expanded',zu?'false':'true')}
 function zeig(){var c=D.getElementById(curHash());c=c&&c.closest('.kurz .ftgrid > .card, .fk');if(c)klapp(c,false)}
 /* Fraktionsseiten: Kopf und Kartentext bleiben stehen, Erklärung und Tipps klappen auf */
 function fkarten(){[].forEach.call(D.querySelectorAll('.fpage .tabp'),function(t){var n=0;
  [].forEach.call(t.querySelectorAll('.card'),function(c){var kern=c.querySelector(':scope > .rule');
   if(!kern&&c.classList.contains('tpc'))kern=[].filter.call(c.children,function(x){return x.tagName==='P'&&!x.classList.contains('hint')})[0];
   if(!kern)return;var h=c.querySelector(':scope > .ftc-h, :scope > .lk, :scope > h3');if(!h)return;
   if(![].some.call(c.children,function(x){return x!==h&&x!==kern}))return;
   n++;c.classList.add('fk');h.classList.add('fkh');kern.classList.add('fkk');h.tabIndex=0;h.setAttribute('role','button');ALLE.push(c);klapp(c,!S.lang);
   h.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();klapp(c,!c.classList.contains('uxkz'))}});
   c.addEventListener('click',function(e){if(e.target.closest('a,.tt,.qs,.gl,button'))return;var zu=c.classList.contains('uxkz');if(zu)klapp(c,false);else if(h.contains(e.target))klapp(c,true)})});
  if(n){var b=D.createElement('div');b.className='uxbar fkbar';b.setAttribute('role','group');b.setAttribute('aria-label','Ansicht der Karten');b.innerHTML='<span class="fkt">Antippen zeigt mehr</span><div class="uxg uxr"><button type="button" class="uxc uxt" data-a="zu">Kurz</button><button type="button" class="uxc uxt" data-a="auf">Ausführlich</button></div>';
   b.addEventListener('click',function(e){var x=e.target.closest('.uxt');if(x)setAnsicht(x.dataset.a==='zu')});
   var i=t.querySelector(':scope > .inreiter');t.insertBefore(b,i?i.nextSibling:t.firstChild)}})}
 function bar(pg){var tree=pg.querySelector('.ttree');if(!tree||pg.querySelector('.uxbar'))return;
  var cards=[].slice.call(pg.querySelectorAll('.ftgrid > .card[id]'));if(cards.length<4)return;
  var vds=[],eds=[];cards.forEach(function(c){c._vd=vdOf(c);c._ed=edOf(c);if(c._vd&&vds.indexOf(c._vd)<0)vds.push(c._vd);if(c._ed&&eds.indexOf(c._ed)<0)eds.push(c._ed)});
  var RK=['Komplexität 1','Komplexität 2','Komplexität 3','Sehr gefragt','Sehr stark','Stark','Lohnt sich','Leicht','Mittel','Schwer','Große Wirkung','Gut','Situativ','Mittlere Wirkung','Ordentlich','Kleine Wirkung','Riskant','Eher nicht','Fraktionsplanet'];vds.sort(function(a,b){var i=RK.indexOf(a),j=RK.indexOf(b);return (i<0?99:i)-(j<0?99:j)});eds.sort(function(a,b){var o=ED.map(function(e){return e[1]});return o.indexOf(a)-o.indexOf(b)});
  pg.classList.add('kurz');
  var b=D.createElement('div');b.className='uxbar';b.setAttribute('role','group');b.setAttribute('aria-label','Karten filtern');
  function grp(lbl,key,vals){if(vals.length<2)return '';return '<div class="uxg"><span class="uxl">'+lbl+'</span><button type="button" class="uxc on" data-k="'+key+'" data-v="" aria-pressed="true">Alle</button>'+
   vals.map(function(v){return '<button type="button" class="uxc" data-k="'+key+'" data-v="'+esc(v)+'" aria-pressed="false">'+esc(v)+'</button>'}).join('')+'</div>'}
  b.innerHTML=grp('Bewertung','vd',vds)+grp('Erweiterung','ed',eds)+
   '<div class="uxg uxr"><span class="uxn" aria-live="polite"></span><span class="uxl">Ansicht</span><button type="button" class="uxc uxt" data-a="zu">Kurz</button><button type="button" class="uxc uxt" data-a="auf">Ausführlich</button></div>';
  var first=cards[0].closest('.ftgrid'),anchor=first.previousElementSibling&&first.previousElementSibling.classList.contains('tcolh')?first.previousElementSibling:first;
  var top=anchor;var sub=null,p=anchor.previousElementSibling;while(p&&!sub){if(p.classList.contains('sub'))sub=p;p=p.previousElementSibling}
  if(sub){var after=sub.nextElementSibling;while(after&&after.classList&&after.classList.contains('hinfo'))after=after.nextElementSibling;top=after||anchor}
  top.parentNode.insertBefore(b,top);
  var F={vd:'',ed:''};
  function apply(){var n=0;cards.forEach(function(c){var ok=(!F.vd||c._vd===F.vd)&&(!F.ed||c._ed===F.ed);c.classList.toggle('uxhide',!ok);if(ok)n++;
    var nd=pg.querySelector('.ttree a.tnode[href="#'+c.id+'"]');if(nd)nd.classList.toggle('uxdim',!ok)});
   [].forEach.call(pg.querySelectorAll('.ftgrid'),function(g){var any=g.querySelector('.card[id]:not(.uxhide)');g.classList.toggle('uxhide',!any&&!!g.querySelector('.card[id]'));
    var h=g.previousElementSibling;if(h&&h.classList.contains('tcolh'))h.classList.toggle('uxhide',!any&&!!g.querySelector('.card[id]'))});
   b.querySelector('.uxn').textContent=(F.vd||F.ed)?n+' von '+cards.length+' Karten':cards.length+' Karten'}
  b.addEventListener('click',function(e){var c=e.target.closest('.uxc:not(.uxt)');if(c){F[c.dataset.k]=c.dataset.v;[].forEach.call(b.querySelectorAll('.uxc[data-k="'+c.dataset.k+'"]'),function(x){var on=x===c;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on?'true':'false')});apply();return}
   var t=e.target.closest('.uxt');if(!t)return;var zu=t.dataset.a==='zu';setAnsicht(zu)});
  ALLE=ALLE.concat(cards);
  cards.forEach(function(c){var h=c.querySelector('.ftc-h');if(!h)return;h.classList.add('uxhd');h.tabIndex=0;h.setAttribute('role','button');h.setAttribute('aria-expanded','true');
   c.addEventListener('click',function(e){if(!c.classList.contains('uxkz')||h.contains(e.target)||e.target.closest('a,.tt,.qs,.gl'))return;klapp(c,false)});
   h.addEventListener('click',function(e){if(e.target.closest('a,.tt,.qs,.gl'))return;var z=!c.classList.contains('uxkz');c.classList.toggle('uxkz',z);h.setAttribute('aria-expanded',z?'false':'true')});
   h.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();h.click()}})});
  if(!S.lang)cards.forEach(function(c){klapp(c,true)});
  apply()}

 /* ===== 4. Fortschritt im Lernpfad ===== */
 var CH=[].slice.call(D.querySelectorAll('.page:not(.fpage) .fhead[id]')).filter(function(f){var k=f.querySelector('.kick');return k&&/GRUNDLAGEN · SCHRITT/.test(k.textContent)});
 var NCH=CH.length;
 function navEntry(id){var a=D.querySelector('aside details.fx a[href="#'+id+'"]');return a&&a.closest('details.fx')}
 function renderProg(){var done=CH.filter(function(f){return S.read.indexOf(f.id)>-1}).length;
  CH.forEach(function(f){var d=navEntry(f.id),r=S.read.indexOf(f.id)>-1;if(d)d.classList.toggle('uxdone',r);
   var pb=f.parentNode.querySelector('.uxprog');if(pb){pb.querySelector('.uxpf').style.width=Math.round(done/NCH*100)+'%';
    pb.querySelector('.uxpt').textContent=done+' von '+NCH+' Kapiteln gelesen'+(r?' · dieses ✓':'');
    var mb=pb.querySelector('.uxmk');mb.textContent=r?'Als ungelesen markieren':'Als gelesen markieren';mb.setAttribute('aria-pressed',r?'true':'false')}});
  var nx=null;CH.forEach(function(f){var r=S.read.indexOf(f.id)>-1,a=D.querySelector('.lp8 a[href="#'+f.id+'"]');if(!r&&!nx)nx=f;if(a){a.classList.toggle('fertig',r);a.classList.remove('dran')}});
  var na=nx&&D.querySelector('.lp8 a[href="#'+nx.id+'"]'),ln=D.getElementById('lpNext'),li=D.getElementById('lpInfo');if(na)na.classList.add('dran');
  if(ln){ln.href=nx?'#'+nx.id:'#galerie';ln.textContent=!nx?'Fraktion lesen →':done?'Weiter mit Schritt '+(CH.indexOf(nx)+1)+' →':'Los geht’s →'}
  if(li)li.textContent=done?done+' von '+NCH+' Schritten gelesen':NCH+' Grundlagen-Schritte, danach deine Fraktion';
  var sm=D.querySelector('aside details.ag[data-g="grund"] > summary .agt');if(sm){var c=sm.querySelector('.uxcnt');if(!c){c=D.createElement('span');c.className='uxcnt';sm.appendChild(c)}c.textContent=' '+done+'/'+NCH}}
 function mark(id,on){var i=S.read.indexOf(id);if(on&&i<0)S.read.push(id);if(!on&&i>-1)S.read.splice(i,1);save();renderProg()}
 CH.forEach(function(f){var pb=D.createElement('div');pb.className='uxprog';
  pb.innerHTML='<div class="uxpb" aria-hidden="true"><div class="uxpf"></div></div><span class="uxpt"></span><button type="button" class="uxmk">Als gelesen markieren</button>';
  f.insertAdjacentElement('afterend',pb);
  /* Die Nummer steht schon groß im Kreis – im Titel nur für Suche und Pfadzeile behalten */
  var h1=f.querySelector('h1');if(h1&&f.querySelector('.em'))h1.innerHTML=h1.innerHTML.replace(/^(\d+ · )/,'<span class="hnr">$1</span>');
  pb.querySelector('.uxmk').addEventListener('click',function(){mark(f.id,S.read.indexOf(f.id)<0)});
  var pg=f.closest('.page'),pager=pg.querySelector('.gpager');
  if(pager&&'IntersectionObserver'in window){new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&pg.classList.contains('on')&&S.read.indexOf(f.id)<0){mark(f.id,true)}})},{threshold:.6}).observe(pager)}
  if(pager)pager.addEventListener('click',function(e){if(e.target.closest('a.nx'))mark(f.id,true)},true)});
 renderProg();

 function init(){[].forEach.call(D.querySelectorAll('main .page:not(.fpage)'),bar);fkarten();knoepfe();zeig();addEventListener('hashchange',zeig)}
 if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',init);else init();
})();

/* ---------- v46: Handy-Bedienung, Tooltip-Karte, Einsteiger-Modus ---------- */
(function(){
 if(window.TI4_UX46)return;window.TI4_UX46=1;
 var D=document,B=D.body;
 var small=matchMedia('(max-width:640px)'),touchish=matchMedia('(max-width:900px)');

 /* ===== 5. Fraktionsseite: Reiter per Wischen wechseln ===== */
 var NOSWIPE='.sbild,.stats,.tabs,.ttree,table,.tdrop,.uxbar,.shnav,pre,input,select,textarea,#glpop,[data-noswipe]';
 function hScrollable(el){while(el&&el!==D.body){if(el.scrollWidth>el.clientWidth+4){var o=getComputedStyle(el).overflowX;if(o==='auto'||o==='scroll')return true}el=el.parentElement}return false}
 var sx=0,sy=0,st=0,ok=false;
 D.addEventListener('touchstart',function(e){ok=false;if(e.touches.length!==1||!touchish.matches)return;
  var t=e.target;if(!t.closest||!t.closest('.page.on.fpage .tabp.on'))return;if(t.closest(NOSWIPE)||hScrollable(t))return;
  var x=e.touches[0].clientX;if(x<24||x>innerWidth-24)return;/* Systemgesten am Rand nicht stören */
  sx=x;sy=e.touches[0].clientY;st=Date.now();ok=true},{passive:true});
 D.addEventListener('touchend',function(e){if(!ok)return;ok=false;var c=e.changedTouches[0],dx=c.clientX-sx,dy=c.clientY-sy;
  if(Date.now()-st>700||Math.abs(dx)<70||Math.abs(dx)<Math.abs(dy)*1.8)return;
  var sec=D.querySelector('.page.on.fpage');if(!sec)return;
  var btns=[].slice.call(sec.querySelectorAll('.tabbtn')).filter(function(b){return b.offsetParent!==null});
  var i=btns.findIndex(function(b){return b.getAttribute('aria-selected')==='true'});if(i<0)return;
  var n=btns[i+(dx<0?1:-1)];if(!n){edge(sec,dx<0?'r':'l');return}
  sec.classList.remove('swl','swr');void sec.offsetWidth;sec.classList.add(dx<0?'swl':'swr');
  n.click();n.scrollIntoView({block:'nearest',inline:'nearest'});
  setTimeout(function(){sec.classList.remove('swl','swr')},320)},{passive:true});
 function edge(sec,d){var p=sec.querySelector('.tabp.on');if(!p)return;p.classList.remove('swe-l','swe-r');void p.offsetWidth;p.classList.add('swe-'+d);setTimeout(function(){p.classList.remove('swe-l','swe-r')},300)}
 /* Einmaliger Hinweis */
 (function(){var K='ti4swipe';try{if(localStorage.getItem(K))return}catch(e){return}
  function hint(){if(!small.matches||!D.querySelector('.page.on.fpage'))return;var x=D.getElementById('toast');if(!x)return;
   x.textContent='Tipp: Nach links oder rechts wischen wechselt den Reiter';x.classList.add('on');clearTimeout(x._t);x._t=setTimeout(function(){x.classList.remove('on')},3200);
   try{localStorage.setItem(K,'1')}catch(e){}removeEventListener('hashchange',later);
   addEventListener('hashchange',function(){if(!D.querySelector('.page.on.fpage'))x.classList.remove('on')},{once:true})}
  function later(){setTimeout(hint,600)}addEventListener('hashchange',later);later()})();

 /* ===== 6. Tooltips auf dem Handy: Karte unten mit ✕ ===== */
 var pop=D.getElementById('glpop');
 if(pop){
  function addX(){if(!pop.classList.contains('on')||pop.querySelector('.popx'))return;
   var b=D.createElement('button');b.type='button';b.className='popx';b.setAttribute('aria-label','Erklärung schließen');b.textContent='✕';
   b.addEventListener('click',function(e){e.stopPropagation();close()});pop.insertBefore(b,pop.firstChild);
   if(small.matches){pop.scrollTop=0}}
  var shownAt=0;
  function close(){pop.classList.remove('on','ttp','qsp');pop._el=null;if(D.activeElement&&D.activeElement.closest&&D.activeElement.closest('.gl,.tt,.qs'))D.activeElement.blur()}
  new MutationObserver(function(){if(pop.classList.contains('on')&&!pop._seen){shownAt=Date.now()}pop._seen=pop.classList.contains('on');addX()}).observe(pop,{childList:true,attributes:true,attributeFilter:['class']});
  /* Antippen: Fokus öffnet, der folgende Klick darf nicht gleich wieder schließen */
  D.addEventListener('click',function(e){var g=e.target.closest&&e.target.closest('.gl');if(g&&pop._el===g&&pop.classList.contains('on')&&Date.now()-shownAt<600)e.stopPropagation()},true);
  /* Tippen daneben schließt – auch bei Technologie- und Quantensprung-Tooltips */
  D.addEventListener('click',function(e){if(!pop.classList.contains('on'))return;var t=e.target;
   if(t.closest&&(t.closest('#glpop')||t.closest('.gl,.tt,.qs')))return;close()},true);
  D.addEventListener('keydown',function(e){if(e.key==='Escape'&&pop.classList.contains('on'))close()});
  /* Auf dem Handy nicht beim Scrollen der Seite schließen, wenn die Karte offen ist (sie sitzt fest unten) */
  pop.addEventListener('touchmove',function(e){e.stopPropagation()},{passive:true});
 }

 /* ===== 8. Einsteiger-Modus: Quellenzeilen und Prüf-Hinweise markieren ===== */
 var SRC=/^\s*(Quellen?|Weitere Quellen|Kartentext|Belege?)\s*:/i;
 function tagSources(root){[].forEach.call((root||D).querySelectorAll('p.hint,p.note,div.hint'),function(p){if(!p.classList.contains('srcline')&&SRC.test(p.textContent))p.classList.add('srcline')});
  [].forEach.call((root||D).querySelectorAll('.mk,.chk'),function(m){if(m.closest('.legend'))return;if(m.classList.contains('chk')||/prüfen|ohne quelle|widersprüchlich|uneinig/i.test(m.textContent))m.classList.add('mk-chk')})}
 tagSources(D);
 /* Fraktionsseiten werden beim Bauen eingesetzt – trotzdem nach jedem Seitenwechsel nachziehen */
 addEventListener('hashchange',function(){setTimeout(function(){var p=D.querySelector('.page.on');if(p&&!p.dataset.src){p.dataset.src='1';tagSources(p)}},0)});
})();

/* ---------- v47: Feinschliff – Lesbarkeit fester Akzentfarben im hellen Modus ---------- */
(function(){
 if(window.TI4_V47)return;window.TI4_V47=1;
 var D=document,B=D.body;
 function rgb(s){s=String(s);var m=s.match(/[\d.]+/g);if(!m)return null;m=m.map(Number);if(/^color\(srgb/.test(s)){m=m.map(function(v,i){return i<3?v*255:v})}return m}
 function lin(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)}
 function L(c){return .2126*lin(c[0])+.7152*lin(c[1])+.0722*lin(c[2])}
 function cr(a,b){var x=L(a),y=L(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
 function bgOf(el){var st=[];while(el&&el.nodeType===1){var b=rgb(getComputedStyle(el).backgroundColor);if(b&&(b[3]===undefined||b[3]>0)){st.push(b);if(b[3]===undefined||b[3]>=.99)break}el=el.parentElement}
  var base=el?[255,255,255]:(rgb(getComputedStyle(B).backgroundColor)||[255,255,255]).slice(0,3);
  st.reverse().forEach(function(b){var a=b[3]===undefined?1:b[3];base=base.map(function(v,i){return v*(1-a)+b[i]*a})});return base}
 function fix(){if(!B.classList.contains('light'))return;var p=D.querySelector('.page.on');if(p)fixEls(p.querySelectorAll('*'))}
 function fixEls(list){
  [].forEach.call(list,function(el){if(el.dataset.lc)return;
   var own=[].some.call(el.childNodes,function(n){return n.nodeType===3&&n.textContent.trim()});if(!own||(!el.offsetParent&&!el.closest('#glpop')))return;
   var s=getComputedStyle(el);if(s.webkitBackgroundClip==='text'||s.backgroundClip==='text')return;
   var fg=rgb(s.color);if(!fg||(fg[3]!==undefined&&fg[3]<.5))return;fg=fg.slice(0,3);
   var bg=bgOf(el),fs=parseFloat(s.fontSize),big=fs>=24||(fs>=18.66&&+s.fontWeight>=700),need=big?3.2:4.6;
   if(cr(fg,bg)>=need)return;
   var k=1,c=fg;while(k>0&&cr(c,bg)<need){k-=.06;c=fg.map(function(v){return Math.round(v*k)})}
   el.dataset.lc=el.style.color||'-';el.style.setProperty('color','rgb('+c.join(',')+')','important')})}
 function undo(){[].forEach.call(D.querySelectorAll('[data-lc]'),function(el){var o=el.dataset.lc;el.style.removeProperty('color');if(o!=='-')el.style.color=o;delete el.dataset.lc})}
 function run(){if(B.classList.contains('light'))fix();else undo()}
 var t;function later(){clearTimeout(t);t=setTimeout(run,60)}
 addEventListener('hashchange',later);
 D.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('.tabbtn,.tabnext button,.tnode,.uxc,.uxt'))later()});
 new MutationObserver(function(m){later()}).observe(B,{attributes:true,attributeFilter:['class']});
 var pop=D.getElementById('glpop');
 function fixPop(){if(!pop.classList.contains('on'))return;[pop].concat([].slice.call(pop.querySelectorAll('*'))).forEach(function(el){if(el.dataset.lc){el.style.removeProperty('color');delete el.dataset.lc}});if(B.classList.contains('light'))fixEls([pop].concat([].slice.call(pop.querySelectorAll('*'))))}
 if(pop)new MutationObserver(function(){setTimeout(fixPop,0)}).observe(pop,{childList:true,attributes:true,attributeFilter:['class']});
 if('requestIdleCallback'in window)requestIdleCallback(run);else setTimeout(run,200);
})();

/* ---------- v56: Untere Leiste auf dem Handy (außerhalb der Fraktionsseiten) ---------- */
(function(){
 var D=document,B=D.body;
 function ic(p){return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'}
 var n=D.createElement('nav');n.id='unav';n.setAttribute('aria-label','Hauptbereiche');
 n.innerHTML='<a href="#home" data-u="home">'+ic('<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>')+'Start</a>'+
  '<a href="#galerie" data-u="galerie">'+ic('<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>')+'Fraktionen</a>'+
  '<a href="#lernpfad" data-u="lernpfad">'+ic('<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>')+'Lernen</a>'+
  '<a href="#zst" data-u="zst">'+ic('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/>')+'Spielhilfe</a>'+
  '<button type="button">'+ic('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>')+'Suche</button>';
 B.appendChild(n);
 function akt(){var pg=D.querySelector('.page.on');if(!pg)return;var h=location.hash.slice(1),k=pg.id==='pg-home'?(h==='galerie'||h==='lernpfad'?h:'home'):pg.querySelector('#zst')?'zst':pg.querySelector('.uxprog')?'lernpfad':'';
  [].forEach.call(n.querySelectorAll('a'),function(a){if(a.dataset.u===k)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})}
 addEventListener('hashchange',function(){setTimeout(akt,0)});akt();
 /* Erneutes Antippen springt wieder an die Stelle, auch wenn die Adresse gleich bleibt */
 n.addEventListener('click',function(e){var a=e.target.closest('a');if(a){if(location.hash===a.getAttribute('href')){e.preventDefault();window.TI4nav(a.dataset.u)}return}
  if(e.target.closest('button')){D.getElementById('menuBtn').click();var q=D.getElementById('q');q.scrollIntoView({block:'nearest'});q.focus()}});
})();
