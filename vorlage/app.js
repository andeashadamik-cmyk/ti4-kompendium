(function(){
/* ---------- Navigation: Menü, Nach-oben ---------- */
var body=document.body,aside=document.querySelector('aside');
var mb=document.createElement('button');mb.type='button';mb.id='menuBtn';mb.setAttribute('aria-label','Menü öffnen');mb.setAttribute('aria-expanded','false');mb.innerHTML='<i>☰</i> <span>Menü</span>';
var sc=document.createElement('div');sc.id='scrim';
var tb=document.createElement('button');tb.type='button';tb.id='topBtn';tb.setAttribute('aria-label','Nach oben');tb.textContent='↑';
body.appendChild(mb);body.appendChild(sc);body.appendChild(tb);
function nav(o){var war=body.classList.contains('nav-open');body.classList.toggle('nav-open',o);
 if(o&&!war)aside.querySelector('.smark').focus({preventScroll:true});else if(!o&&war&&aside.contains(document.activeElement))mb.focus({preventScroll:true})}
/* Beschriftung folgt immer dem Zustand – auch wenn das Menü von anderer Stelle geschlossen wird */
var navAuf=false;new MutationObserver(function(){var o=body.classList.contains('nav-open');if(o===navAuf)return;navAuf=o;mb.setAttribute('aria-expanded',o?'true':'false');mb.setAttribute('aria-label',o?'Menü schließen':'Menü öffnen');mb.querySelector('i').textContent=o?'✕':'☰';mb.querySelector('span').textContent=o?'Schließen':'Menü';}).observe(body,{attributes:true,attributeFilter:['class']});
mb.addEventListener('click',function(){nav(!body.classList.contains('nav-open'))});
sc.addEventListener('click',function(){nav(false)});
document.addEventListener('keydown',function(e){if(e.key==='Escape')nav(false)});
aside.addEventListener('click',function(e){var a=e.target.closest('a[href^="#"]');if(a&&window.matchMedia('(max-width:1100px)').matches)nav(false)});
tb.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'})});
/* Der Pfeil erscheint nur beim Hochscrollen: Beim Lesen nach unten verdeckt er nichts */
var tbY=0,tbH=0;window.addEventListener('scroll',function(){var y=window.scrollY,d=y-tbY;tbY=y;if(y<900){tbH=0;tb.classList.remove('on');return}
 if(d>0){tbH=0;if(document.activeElement!==tb)tb.classList.remove('on')}else{tbH-=d;if(tbH>60)tb.classList.add('on')}},{passive:true});

/* ---------- Suche: eigenes Fenster mit Fraktionen, Karten und Kapiteln ---------- */
function norm(s){return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss');}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
(function(){var LS='ti4such',D=document;
 var knopf=D.getElementById('qBtn'),W=D.createElement('div');W.id='sov';W.hidden=true;W.setAttribute('role','dialog');W.setAttribute('aria-modal','true');W.setAttribute('aria-label','Suche');
 W.innerHTML='<div class="sob"><div class="soh"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="q" type="search" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search" placeholder="Was suchst du?" aria-label="Kompendium durchsuchen"><button type="button" class="sox">Schließen</button></div><div class="sof" role="group" aria-label="Treffer eingrenzen"></div><div id="qres" aria-live="polite"></div></div>';
 body.appendChild(W);
 var q=W.querySelector('#q'),res=W.querySelector('#qres'),fl=W.querySelector('.sof'),art='',IDX=null,vorher=null,mehr={};
 var TYP=[['sk-','Strategiekarte'],['pa-','Öffentlicher Auftrag'],['ga-','Geheimer Auftrag'],['tech-','Technologie'],['ac-','Aktionskarte'],['ag-','Agenda'],['ex-','Erkundung'],['ge-','Galaktisches Ereignis'],['rel-','Relikt'],['lp-','Legendärer Planet']];
 var SYN={'Direct Hit':'Direkttreffer Volltreffer','Sabotage':'aufheben annullieren'};
 var ARTEN=[['l','Kurz erklärt'],['f','Fraktionen'],['k','Karten'],['s','Kapitel']];
 /* Text eines Elements mit Leerzeichen zwischen Absätzen, Zellen und Listenpunkten */
 function wort(e){return glatt(e.innerHTML.replace(/<\/?(?:li|p|div|t[dhr]|h\d|ul|ol|summary|details|br|b)\b[^>]*>/g,' ').replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&')).replace(/ ([.,;:!?)])/g,'$1')}
 function glatt(t){return t.replace(/\s+/g,' ').trim()}
 function letzte(){try{var a=JSON.parse(localStorage.getItem(LS)||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}}
 function merke(t){t=t.trim();if(t.length<2)return;var a=letzte().filter(function(x){return norm(x)!==norm(t)});a.unshift(t);try{localStorage.setItem(LS,JSON.stringify(a.slice(0,6)))}catch(e){}}
 function bildK(id){return '<span class="soi" style="background-image:var(--sk-'+id+',none)" aria-hidden="true"></span>'}
 function bildF(sec){var id=sec.dataset.fid,b=(window.TI4BILDER||{})[id]||[],em=sec.querySelector('.fhead .em');
  return b.indexOf('held')>-1?'<span class="soi bi-'+id+'-held" aria-hidden="true"></span>':'<span class="soi" aria-hidden="true">'+esc(em?em.dataset.code||'':'')+'</span>'}
 function build(){IDX=[];
  [].forEach.call(D.querySelectorAll('section.fpage'),function(s){var k=s.querySelector('.fhead .kick'),z=s.querySelector('.quote'),n=s.querySelector('.fhead h1').textContent;
   IDX.push({a:'f',id:s.dataset.fid,t:n,sub:z?glatt(z.textContent):'',txt:glatt((k?k.dataset.raw||k.textContent:'')+' '+s.dataset.fid+' '+(z?z.textContent:'')),b:bildF(s)})});
  [].forEach.call(D.querySelectorAll('main .card[id]'),function(c){var t=null;TYP.forEach(function(p){if(c.id.indexOf(p[0])===0)t=p[1]});var h=c.querySelector('h3');if(!t||!h)return;
   var r=c.querySelector('.rule'),kap=c.closest('.page').id.slice(3);
   IDX.push({a:'k',id:c.id,t:glatt(h.textContent),typ:t,sub:wort(r||c),txt:wort(c),b:bildK(kap)})});
  [].forEach.call(D.querySelectorAll('main .sub[id], main .fhead[id]'),function(s){var sec=s.closest('.page');if(!sec||sec.id==='pg-home')return;var kopf=s.classList.contains('fhead'),h1=sec.querySelector('.fhead h1,.hero h1');
   if(kopf&&sec.dataset.fid)return;
   var t='',n=s.nextElementSibling;while(n&&!n.classList.contains('sub')&&!n.classList.contains('fhead')){t+=' '+wort(n);n=n.nextElementSibling}
   var tit=kopf?h1.textContent:s.childNodes[0].textContent,kap=h1?h1.textContent.replace(/^\d+ · /,''):'';
   IDX.push({a:'s',id:s.id,t:glatt(tit).replace(/^\d+ · /,''),typ:kopf?'Kapitel':kap,sub:glatt(t),txt:glatt(t+' '+kap),b:sec.dataset.fid?bildF(sec):bildK(sec.id.slice(3))})});
  [].forEach.call(D.querySelectorAll('.lxe'),function(x){var d=wort(x.querySelector('dd'));IDX.push({a:'l',id:x.id,t:x.querySelector('dt').textContent,sub:d,txt:x.dataset.s||'',b:'<span class="soi soe" aria-hidden="true">?</span>'})});
  IDX.forEach(function(e){for(var k in SYN)if(e.a==='k'&&e.t.indexOf(k)===0)e.txt+=' '+SYN[k];e.nt=norm(e.t);e.nx=norm(e.t+' '+(e.typ||'')+' '+e.txt)})}
 function mark(t,w){var o='',i=0,n=norm(t);if(n.length!==t.length)return esc(t);
  while(i<t.length){var p=-1,l=0;w.forEach(function(x){var y=n.indexOf(x,i);if(y>-1&&(p<0||y<p)){p=y;l=x.length}});if(p<0)break;o+=esc(t.slice(i,p))+'<mark>'+esc(t.slice(p,p+l))+'</mark>';i=p+l}return o+esc(t.slice(i))}
 function aus(e,w){if(e.a==='l')return e.sub;var t=e.sub,i=norm(t).indexOf(w[0]);if(i<0){t=e.txt;i=norm(t).indexOf(w[0]);if(i<0){t=e.sub;i=0}}var a=i>60?t.lastIndexOf(' ',i-35)+1:0;return (a?'… ':'')+t.slice(a,a+150)+(t.length>a+150?' …':'')}
 function rang(e,v,w){if(e.a==='l'){var W2=(e.nt+' '+norm(e.txt)).split(/[^a-z0-9]+/);return e.nt.indexOf(v)===0||norm(e.txt).split(' ').indexOf(v)>-1||(' '+norm(e.txt)+' ').indexOf(' '+v+' ')>-1?-2:w.every(function(x){return W2.some(function(y){return y.indexOf(x)===0})})?-1:9}
  if(e.a==='f'&&(e.id===v||e.nt.indexOf(v)>-1))return 0;return e.nt===v?0:e.nt.indexOf(v)===0?1:e.nt.split(/[^a-z0-9]+/).indexOf(w[0])>-1?2:e.nt.indexOf(w[0])>-1?3:4}
 function zeile(e,w){return '<a href="#'+e.id+'" data-id="'+e.id+'" data-a="'+e.a+'"'+(e.a==='l'?' class="sol1"':'')+'>'+e.b+'<span class="sot"><b>'+mark(e.t,w)+'</b>'+(e.typ?'<em>'+esc(e.typ)+'</em>':'')+'<small>'+mark(aus(e,w),w)+'</small></span></a>'}
 function start(){fl.innerHTML='';fl.hidden=true;var L=letzte();
  res.innerHTML=(L.length?'<div class="qh">Zuletzt gesucht<button type="button" class="sol">Löschen</button></div><div class="soc">'+L.map(function(x){return '<button type="button" data-q="'+esc(x)+'">'+esc(x)+'</button>'}).join('')+'</div>':'')+
   '<div class="qh">Beliebte Begriffe</div><div class="soc">'+['Sprecher','Kapazität','Wurmloch','Flottenpool','Mecatol Rex','Weltraumkanone'].map(function(x){return '<button type="button" data-q="'+x+'">'+x+'</button>'}).join('')+'</div>'}
 function run(){var v=norm(q.value.trim());if(v.length<2){start();return}if(!IDX)build();
  var w=v.split(/\s+/).filter(Boolean),T=IDX.filter(function(e){return w.every(function(x){return e.nx.indexOf(x)>-1})}),N={l:0,f:0,k:0,s:0};
  T.forEach(function(e){e.r=rang(e,v,w)});T=T.filter(function(e){return e.r<9});T.forEach(function(e){N[e.a]++});T.sort(function(a,b){return a.r-b.r});
  if(art&&!N[art])art='';
  fl.hidden=!T.length;fl.innerHTML=[['','Alle']].concat(ARTEN).map(function(a){var n=a[0]?N[a[0]]:T.length;return n?'<button type="button" data-a="'+a[0]+'" aria-pressed="'+(art===a[0])+'">'+a[1]+' <span>'+n+'</span></button>':''}).join('');
  if(!T.length){res.innerHTML='<div class="so0"><b>Nichts gefunden zu „'+esc(q.value.trim())+'“</b><p>Prüfe die Schreibweise oder suche nach einem kürzeren Wort. Karten findest du unter ihrem englischen Namen.</p></div>';return}
  /* Die Art mit dem besten Treffer steht oben */
  var R=ARTEN.filter(function(a){return N[a[0]]&&(!art||art===a[0])}).map(function(a){var L=T.filter(function(e){return e.a===a[0]});return {a:a,L:L,r:L[0].r}}).sort(function(a,b){return a.r-b.r});
  res.innerHTML=R.map(function(g){var max=art||mehr[g.a[0]]?60:g.a[0]==='l'?2:5;return '<div class="qh">'+g.a[1]+'</div>'+g.L.slice(0,max).map(function(e){return zeile(e,w)}).join('')+(g.L.length>max?(max<60?'<button type="button" class="som" data-a="'+g.a[0]+'">Alle '+g.L.length+' anzeigen</button>':'<p class="soz">Die ersten 60 von '+g.L.length+'. Ein weiteres Wort grenzt ein.</p>'):'')}).join('')}
 var tmr;q.addEventListener('input',function(){clearTimeout(tmr);mehr={};tmr=setTimeout(function(){run();res.scrollTop=0},110)});
 function auf(){if(!W.hidden)return;vorher=D.activeElement===body?(D.querySelector('.page.on h1')||knopf):D.activeElement;nav(false);W.hidden=false;body.classList.add('sucht');art='';mehr={};q.value='';start();res.scrollTop=0;q.focus();
  try{history.pushState({such:1},'')}catch(e){}}
 function weg(){if(W.hidden)return;W.hidden=true;body.classList.remove('sucht');if(vorher&&vorher.focus)vorher.focus({preventScroll:true})}
 /* Schließen nimmt den Verlaufseintrag der Suche wieder zurück; so schließt auch die Zurück-Taste des Handys */
 function zu(dann){if(W.hidden)return;var h=history.state&&history.state.such,v=vorher;weg();if(!h){if(dann)dann();else halt(v);return}
  var fertig=false;function f(){if(fertig)return;fertig=true;removeEventListener('popstate',f);if(dann)setTimeout(dann,0);else halt(v)}addEventListener('popstate',f);history.back();setTimeout(f,400)}
 /* Zurückgehen nimmt den Fokus weg; danach bekommt ihn das Element von vorher wieder */
 function halt(v){setTimeout(function(){if(!v||!W.hidden||!v.isConnected||D.activeElement!==body)return;if(v.tabIndex<0&&!v.hasAttribute('tabindex'))v.tabIndex=-1;v.focus({preventScroll:true})},60)}
 addEventListener('popstate',function(){var v=W.hidden?null:vorher;weg();halt(v)});
 function nimm(a){var id=a.dataset.id,k=a.dataset.a==='k';merke(q.value);zu(function(){if(k&&window.TI4openCard)window.TI4openCard(id);else window.TI4nav(id)})}
 W.addEventListener('click',function(e){if(e.target===W||e.target.closest('.sox')){zu();return}
  var a=e.target.closest('#qres a');if(a){if(e.ctrlKey||e.metaKey)return;e.preventDefault();e.stopPropagation();nimm(a);return}
  var b=e.target.closest('button');if(!b)return;
  if(b.dataset.q){q.value=b.dataset.q;run();q.focus()}
  else if(b.classList.contains('sol')){try{localStorage.removeItem(LS)}catch(x){}start();q.focus()}
  else if(b.classList.contains('som')){mehr[b.dataset.a]=1;var n=res.scrollTop;run();res.scrollTop=n}
  else if(b.closest('.sof')){art=b.dataset.a;run();res.scrollTop=0;var x=fl.querySelector('[aria-pressed=true]');if(x)x.focus()}});
 W.addEventListener('keydown',function(e){
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();zu();return}
  if(e.key==='Tab'){var F=[].filter.call(W.querySelectorAll('input,button,a'),function(x){return x.offsetParent});var i=F.indexOf(D.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();F[F.length-1].focus()}else if(!e.shiftKey&&i===F.length-1){e.preventDefault();F[0].focus()}return}
  var L=[].slice.call(res.querySelectorAll('a')),i=L.indexOf(D.activeElement);
  if(e.key==='Enter'&&e.target===q){e.preventDefault();clearTimeout(tmr);run();var a=res.querySelector('a');if(a)nimm(a)}
  else if(e.key==='ArrowDown'&&L.length&&(e.target===q||i>-1)){e.preventDefault();(L[i+1]||L[i]).focus()}
  else if(e.key==='ArrowUp'&&i>-1){e.preventDefault();(L[i-1]||q).focus()}});
 knopf.addEventListener('click',auf);window.TI4suche=auf;})();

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
function rates(f){var o={};var rows=f.sec.querySelectorAll('.profile .ptab tr');rows.forEach(function(r){var td=r.querySelectorAll('td');if(td.length>=3)o[td[0].textContent.trim()]=parseFloat(td[2].textContent.replace(',','.'))||0;});return o;}
/* Diese Abschnitte sind offen, die übrigen klappen auf; der Zustand bleibt beim Fraktionswechsel erhalten */
var AUF={ov:1,sw:1};
var ROWS=[['ov','Überblick'],['sw','Stärken & Schwächen'],['fn','So funktioniert sie'],['bt','Quantensprung'],['ld','Agent · Kommandant · Held'],['un','Mech & Flaggschiff'],['te','Technologiebaum'],['r1','Erste Runde'],['sp','Gegner-Spickzettel']];
function cell(f,k){var d=document.createElement('div');d.className='cc';d.dataset.n=f.name;d.style.setProperty('--cc',f.c);d.style.setProperty('--c',f.c);
 if(k==='sp'){var o=(window.TI4OPP||{})[f.id];d.innerHTML=o?'<ul><li><b>Gefahr:</b> '+esc(o.threat)+'</li><li><b>Will von dir:</b> '+esc(o.wants)+'</li><li><b>Wie begegnen:</b> '+esc(o.counter)+'</li></ul>':'<p class="hint">Kein Eintrag.</p>';}
 else d.appendChild(block(f.id,k));
 d.insertAdjacentHTML('beforeend','<p class="hint"><a href="#'+f.id+(k==='ov'||k==='sp'?'':'-'+k)+'">→ im Kompendium</a></p>');return d;}
/* Überblick: eine gemeinsame Zeile je Thema, damit gleiche Angaben auf gleicher Höhe stehen */
function zeilen(t,a,b){[['Kurz gesagt','.quote'],['Heimatsystem','.st-home'],['Massenprodukte','.stat:not([class*=st-])'],['Start-Technologie','.st-tech'],['Quantensprung','.st-bt'],['Startaufstellung','.st-start']].forEach(function(z){
 var r=document.createElement('section');r.className='cr';r.innerHTML='<h4>'+z[0]+'</h4>';
 [a,b].forEach(function(f){var q=f.sec.querySelector(z[1]==='.quote'?z[1]:'.stats2 '+z[1]),d=document.createElement('div');d.style.setProperty('--cc',f.c);d.style.setProperty('--c',f.c);
  if(q){d.innerHTML=z[1]==='.quote'?'<p class="crq">'+q.innerHTML+'</p>':q.innerHTML;var s=d.querySelector(':scope>small');if(s)s.remove();d.querySelectorAll('[id]').forEach(function(x){x.removeAttribute('id')})}else d.textContent='–';r.appendChild(d)});
 t.appendChild(r)})}
/* Herkunft und Schwierigkeit unter dem Namen */
function kicks(f,z){var k=(f.sec.querySelector('.fhead .kick').dataset.raw||f.sec.querySelector('.fhead .kick').textContent),d=(k.match(/SCHWIERIGKEIT (\w+)/)||[])[1],n={NIEDRIG:['d1','Leicht'],MITTEL:['d2','Mittel'],HOCH:['d3','Schwer']}[d];
 if(n)z.innerHTML='<span class="kt '+n[0]+'">'+n[1]+'</span>';}
function render(){var a=byId(cA.value),b=byId(cB.value);if(!a||!b){cOut.innerHTML='<p class="hint">Wähle zwei Fraktionen.</p>';return;}
 try{localStorage.setItem(CKEY,JSON.stringify({a:a.id,b:b.id}))}catch(e){}
 var g=document.createElement('div');g.className='cmp';var hs=document.createElement('div');hs.className='chs';g.appendChild(hs);
 [a,b].forEach(function(f){var h=document.createElement('div');h.className='ch';h.style.setProperty('--cc',f.c);var e0=f.sec.querySelector('.fhead .em');h.innerHTML='<span class="'+e0.className.replace('em ','')+'" style="--fc:'+e0.style.getPropertyValue('--fc')+';--ft:'+e0.style.getPropertyValue('--ft')+'">'+e0.dataset.code+'</span> <span class="cp bi-'+f.id+'-held" aria-hidden="true"></span>';var hn=document.createElement('div');hn.innerHTML='<b>'+esc(f.name)+'</b><small></small>';h.appendChild(hn);kicks(f,hn.lastChild);hs.appendChild(h);});
 var ra=rates(a),rb=rates(b),keys=Object.keys(ra);
 var t=document.createElement('div');t.className='crow cbw';t.innerHTML='Bewertung im Vergleich<small>◆ Einschätzung</small>';g.appendChild(t);
 var bx=document.createElement('div');bx.className='card';bx.style.gridColumn='1/-1';
 bx.className='card cbx';bx.style.setProperty('--ca',a.c);bx.style.setProperty('--cb',b.c);
 function vorn(f,c,q){return '<div style="--cc:'+c+'"><small>'+esc(f.name)+' liegt vorn bei</small><b>'+(q.length?q.map(esc).join(' · '):'keinem Wert')+'</b></div>'}
 bx.innerHTML='<div class="cvor">'+vorn(a,a.c,keys.filter(function(k){return (ra[k]||0)>(rb[k]||0)}))+vorn(b,b.c,keys.filter(function(k){return (rb[k]||0)>(ra[k]||0)}))+'</div>'+keys.map(function(k){var x=ra[k]||0,y=rb[k]||0;
  return '<div class="cbar'+(x>y?' va':y>x?' vb':'')+'"><b>'+String(x).replace('.',',')+'</b><div class="bar"><i style="width:'+x*10+'%"></i></div><span>'+esc(k)+'</span><div class="bar"><i style="width:'+y*10+'%"></i></div><b>'+String(y).replace('.',',')+'</b></div>'}).join('');
 g.appendChild(bx);
 ROWS.forEach(function(r){var k=r[0],t=document.createElement(k==='ov'?'div':'details');t.className='cdet';t.dataset.k=k;
  var h=document.createElement(k==='ov'?'div':'summary');h.className='crow';h.textContent=r[1];t.appendChild(h);
  if(k==='ov')zeilen(t,a,b);else{var w=document.createElement('div');w.className='cpair';w.appendChild(cell(a,k));w.appendChild(cell(b,k));t.appendChild(w)}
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
var KEY='ti4ui',P={mode:'easy',theme:'',fs:16,fav:[],recent:[],last:'',tabs:{}};
try{var sv=JSON.parse(localStorage.getItem(KEY)||'{}');for(var k in sv)P[k]=sv[k];}catch(e){}
if(P.fs===15.5)P.fs=16;/* alter Grundwert bis v100 */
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
if(window.matchMedia&&matchMedia('(min-width:1400px)').matches)[].forEach.call(document.querySelectorAll('.profile .ptab'),function(d){d.open=true});
F.forEach(function(f){f.rt={};[].forEach.call(f.sec.querySelectorAll('.profile .ptab tr'),function(r){var td=r.querySelectorAll('td');if(td.length>=3)f.rt[td[0].textContent.trim()]=parseFloat(td[2].textContent.replace(',','.'))||0});var v=Object.keys(f.rt).map(function(k){return f.rt[k]});f.avg=v.length?v.reduce(function(a,b){return a+b},0)/v.length:0;});
var FI={};F.forEach(function(f){FI[f.id]=f});
function oKey(o){return /PROPHEZEIUNG/.test(o)?'pok':/THUNDER/.test(o)?'te':'base'}
var ONAME={base:'Grundspiel',pok:'Prophezeiung der Könige',te:"Thunder's Edge"};

/* ---------- Grundgerüst: Topbar, Popover, Toast ---------- */
var tb=D.createElement('div');tb.id='topbar';
tb.innerHTML='<div id="crumb"></div><a id="tbmini" href="#" aria-label="Nach oben zur Fraktion"></a>'+
 '<div class="tb-grp"><button type="button" class="tbtn" id="prevBtn" title="Vorherige Fraktion (←)" aria-label="Vorherige Fraktion">‹</button><button type="button" class="tbtn" id="nextBtn" title="Nächste Fraktion (→)" aria-label="Nächste Fraktion">›</button><button type="button" class="tbtn" id="favBtn" aria-pressed="false" title="Als Favorit merken">☆<span class="lbl">Merken</span></button></div>'+
 '<button type="button" class="tbtn" id="setBtn" aria-expanded="false" aria-label="Ansicht einstellen" title="Ansicht einstellen">⚙</button><div id="tbset"><div class="seg" role="group" aria-label="Ansicht"><button type="button" data-m="easy" title="Einsteiger: ohne Quellen-Details">Einsteiger</button><button type="button" data-m="pro" title="Profi: mit Quellen und allen Markierungen">Profi</button></div>'+
 '<div class="tb-grp"><button type="button" class="tbtn" id="fsDown" aria-label="A− Schrift kleiner" title="Schrift kleiner">A−</button><button type="button" class="tbtn" id="fsUp" aria-label="A+ Schrift größer" title="Schrift größer">A+</button><button type="button" class="tbtn" id="thBtn" aria-label="Hell/Dunkel umschalten" title="Hell/Dunkel">◐</button></div></div>';
[].forEach.call(main.querySelectorAll('.vorab,.ladezeile'),function(x){x.remove()});main.insertBefore(tb,main.firstChild);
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
D.getElementById('fsUp').addEventListener('click',function(){P.fs=Math.min(20,Math.round((P.fs+1)*2)/2);save();applyPrefs();toast('Schriftgröße '+Math.round(P.fs/16*100)+' %')});
D.getElementById('fsDown').addEventListener('click',function(){P.fs=Math.max(13,Math.round((P.fs-1)*2)/2);save();applyPrefs();toast('Schriftgröße '+Math.round(P.fs/16*100)+' %')});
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
 if(user){var tabs=f.sec.querySelector('.tabs');var fixed=getComputedStyle(tabs).position==='fixed';var an=f.sec.querySelector('.tabp.on');var y=Math.max(0,an.getBoundingClientRect().top+window.scrollY-tbh()-(fixed?10:tabs.offsetHeight+14));
  if(window.scrollY>y||an.getBoundingClientRect().top>innerHeight*.45)window.scrollTo(0,y);
  var first=f.sec.querySelector('.tabp.on .sub');history.replaceState(history.state,'','#'+(t==='ov'?f.id:(first?first.id:f.id)));zHash=location.hash;glossPage(f.sec);}
}
function tbh(){return tb.offsetHeight||58}

/* ---------- Router ---------- */
var cur={page:D.querySelector('.page.on'),f:null};/* die Startseite steht schon im HTML */
if(window.TI4LAEDT)TI4LAEDT();
function pageOf(el){return el.closest('.page')}
/* Zurück und Vor führen an die Stelle, an der man war: Jeder Eintrag im Verlauf merkt sich seine Höhe (v103) */
var zy=null,zHash=null,zT=0;try{history.scrollRestoration='manual'}catch(e){}
function merkY(){clearTimeout(zT);zT=0;try{history.replaceState(Object.assign({},history.state,{y:Math.round(scrollY)}),'')}catch(e){}}
addEventListener('scroll',function(){if(!zT)zT=setTimeout(merkY,400)},{passive:true});
['click','keydown'].forEach(function(t){D.addEventListener(t,function(e){if(zT&&(t==='click'||e.key==='Enter'||e.altKey))merkY()},true)});
addEventListener('popstate',function(e){clearTimeout(zT);zT=0;zy=location.hash!==zHash&&e.state&&e.state.y!=null?e.state.y:null});
if(history.state&&history.state.y!=null)zy=history.state.y;
/* Nach einem Seitenwechsel beginnt der Fokus bei der neuen Überschrift */
function fokus(pg,el){var h=el.classList.contains('sub')?el:el.closest('#home')&&el.id!=='home'?el.querySelector('h2')||el:pg.querySelector('h1');
 if(!h||!B||B.classList.contains('sucht'))return;if(!h.hasAttribute('tabindex'))h.tabIndex=-1;h.focus({preventScroll:true})}
function route(ev){
 var alt=zy;zy=null;zHash=location.hash;
 var id=decodeURIComponent(location.hash.slice(1))||'home';var el=D.getElementById(id);
 if(!el){id='home';el=D.getElementById('home');}
 var pg=pageOf(el);if(!pg)return;
 if(cur.page!==pg){if(cur.page)cur.page.classList.remove('on');pg.classList.add('on');cur.page=pg;}
 cur.f=pg.classList.contains('fpage')?FI[pg.dataset.fid]:null;
 if(pg.style.display==='none')pg.style.display='';
 var scrollTo=null;
 if(cur.f){var tp=el.closest('.tabp');var t=tp?tp.dataset.tab:(P.tabs[cur.f.id]&&!(P.mode==='easy'&&P.tabs[cur.f.id]==='qc')?P.tabs[cur.f.id]:'ov');
  setTab(cur.f,t,false);
            if(tp&&el.id!==cur.f.id&&(tp.dataset.tab!=='ov'||tp.querySelector('.sub')!==el)){scrollTo=el;}
  else if(tp){var tabs=cur.f.sec.querySelector('.tabs');window.scrollTo(0,0);scrollTo=null;}
  addRecent(cur.f.id);}
 if(alt!=null)setTimeout(function(){window.scrollTo(0,alt)},30);
 else if(scrollTo){requestAnimationFrame(function(){scrollTo.scrollIntoView({block:'start'});flash(scrollTo)})}
 else if(el===pg||el.classList.contains('fhead')||id==='home'||id==='ov'||(cur.f)){window.scrollTo(0,0)}
 else{requestAnimationFrame(function(){el.scrollIntoView({block:'start'});flash(el)})}
 // Topbar
 B.classList.remove('hmin');var mini=D.getElementById('tbmini');if(cur.f){mini.innerHTML=badge(cur.f)+'<span>'+esc(cur.f.name)+'</span>';mini.href='#'+cur.f.id;}
 ['prevBtn','nextBtn','favBtn'].forEach(function(b){D.getElementById(b).hidden=!cur.f});updFav();
 crumb(pg,el);markAside(pg,id);renderAsMe();
 if(id!=='home'){P.last=id;save();}
 if(pg.id==='pg-home')renderHomeLists();
 glossPage(pg);hidePop();if(ev&&ev.type==='hashchange')fokus(pg,el);
 if(B.classList.contains('nav-open')){B.classList.remove('nav-open')}
}
function flash(el){var t=el.classList.contains('sub')?(el.nextElementSibling&&el.nextElementSibling.classList.contains('hint')?el.nextElementSibling.nextElementSibling:el.nextElementSibling):el;if(!t)return;t.classList.remove('flash');void t.offsetWidth;t.classList.add('flash');}
function pageTitle(pg){if(pg.id==='pg-home')return 'Startseite';var h=pg.querySelector('.fhead h1,.hero h1');return h?h.textContent:'';}
function crumb(pg,el){var c=D.getElementById('crumb');var t=pageTitle(pg);
 if(pg.id==='pg-home'){c.innerHTML='<b><svg viewBox=\"0 0 24 24\" width=\"15\" height=\"15\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" style=\"vertical-align:-2px\" aria-label=\"Startseite\"><path d=\"M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z\"/></svg> Startseite</b>';D.title='TI4 Strategie-Kompendium';return;}
 var mid=cur.f?'<a href="#home">Fraktionen</a> › ':(pg.id==='pg-about'?'':'<a href="#home">Lernen</a> › ');
 c.innerHTML='<a href="#home"><svg viewBox=\"0 0 24 24\" width=\"15\" height=\"15\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" style=\"vertical-align:-2px\" aria-label=\"Startseite\"><path d=\"M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z\"/></svg></a> › '+mid+'<b>'+esc(t)+'</b>';D.title=t+' · TI4 Kompendium';}
function markAside(pg,id){D.querySelectorAll('aside a.cur').forEach(function(a){a.classList.remove('cur')});
 var key=cur.f?cur.f.id:(pg.querySelector('.fhead[id]')||{}).id||id;
 var a=D.querySelector('aside .agb a[href="#'+key+'"]')||D.querySelector('aside .agb a[href="#'+id+'"]')||D.querySelector('aside a[href="#'+key+'"]');D.querySelectorAll('aside .sqk a').forEach(function(x){var h=x.getAttribute('href').slice(1);x.classList.toggle('cur',h===id||h===key)});
 if(a){a.classList.add('cur');if(cur.f||a.classList.contains('gall'))leiste('fak');else if(a.closest('[data-g="grund"]'))leiste('lern');D.querySelectorAll('aside details.ag details.fx[open]').forEach(function(x){if(!x.contains(a))x.open=false});var d=a.closest('details');while(d){d.open=true;d=d.parentElement&&d.parentElement.closest('details');}
  var r=a.getBoundingClientRect(),asd=D.querySelector('aside .srol');if(asd.contains(a)){var z=asd.getBoundingClientRect();if(r.top<z.top+40||r.bottom>z.bottom-10)asd.scrollTop+=r.top-z.top-z.height/3;}}}
/* Seitenleiste zeigt den Abschnitt, der gerade zu lesen ist */
(function(){var z=0,zuerst;function spur(){z=0;var pg=cur.page;if(!pg||cur.f)return;var k=(pg.querySelector('.fhead[id]')||{}).id,K=k&&D.querySelector('aside .agb a[href="#'+k+'"]'),L=K&&K.closest('details.fx');if(!L)return;
  var A=[].slice.call(L.querySelectorAll('a')),n=A[0],g=tbh()+innerHeight*.25,unten=innerHeight+scrollY>=D.documentElement.scrollHeight-4,m=-1e9;
  A.forEach(function(a){var e=D.getElementById(a.getAttribute('href').slice(1));if(!e||!e.offsetParent||!pg.contains(e))return;var y=e.getBoundingClientRect().top;if(y<=(unten?innerHeight:g)&&y>=m){m=y;n=a}});
  var neu=!n.classList.contains('cur');
  A.forEach(function(a){var o=a===n;a.classList.toggle('cur',o);if(o)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
  if(neu||zuerst!==pg){zuerst=pg;var S=D.querySelector('aside .srol'),r=n.getBoundingClientRect(),q=S.getBoundingClientRect();if(r.height&&(r.top<q.top+44||r.bottom>q.bottom-10))S.scrollTop+=r.top-q.top-q.height/2}}
 function an(){if(!z)z=requestAnimationFrame(spur)}
 addEventListener('scroll',an,{passive:true});addEventListener('hashchange',function(){setTimeout(an,60)});setTimeout(an,300)})();
/* Seitenleiste: Umschalter Fraktionen | Lernen und Filter nach Schwierigkeit */
function leiste(s){var A=D.querySelector('aside');A.dataset.s=s;A.querySelectorAll('.stab button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.s===s?'true':'false')});if(P.leiste!==s){P.leiste=s;save()}}
(function(){var A=D.querySelector('aside');leiste(P.leiste==='lern'?'lern':'fak');
 A.querySelectorAll('.fl').forEach(function(a){a.style.setProperty('--fc',a.querySelector('.fi').style.getPropertyValue('--fc'))});
 A.querySelector('.stab').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;leiste(b.dataset.s);var S=A.querySelector('.srol'),c=S.querySelector('a.cur');S.scrollTop=0;if(c&&c.offsetParent){var r=c.getBoundingClientRect(),z=S.getBoundingClientRect();if(r.bottom>z.bottom)S.scrollTop=r.top-z.top-z.height/3}});
 A.querySelector('.dlg').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var an=b.getAttribute('aria-pressed')!=='true',d=an?b.dataset.d:'';
  A.querySelectorAll('.dlg button').forEach(function(x){x.setAttribute('aria-pressed',x===b&&an?'true':'false')});
  A.querySelectorAll('.fl').forEach(function(a){a.classList.toggle('dhid',!!d&&!a.querySelector('.dd.'+d))});
  A.querySelectorAll('.srol details.ag:not([data-g="grund"])').forEach(function(g){g.classList.toggle('dhid',!g.querySelector('.fl:not(.dhid)'));if(d)g.open=true});A.querySelector('.srol').scrollTop=0});})();
function go(id){if(zT)merkY();if(location.hash==='#'+id)route();else location.hash=id;}
window.TI4nav=go;
window.addEventListener('hashchange',route);
function addRecent(id){var i=P.recent.indexOf(id);if(i>-1)P.recent.splice(i,1);P.recent.unshift(id);P.recent=P.recent.slice(0,6);save();renderAsMe();}
function renderAsMe(){var el=D.getElementById('asMe');if(!el)return;var h='';
 var fav=P.fav.map(function(i){return FI[i]}).filter(Boolean);
 if(fav.length)h+='<div class="mh">★ Favoriten</div><div class="mr">'+fav.map(function(f){return '<a href="#'+f.id+'" title="'+esc(f.name)+'">'+badge(f)+'<span>'+esc(f.name.replace(/^(Das|Die|Der) /,''))+'</span></a>'}).join('')+'</div>';
 var rec=P.recent.map(function(i){return FI[i]}).filter(Boolean).filter(function(f){return P.fav.indexOf(f.id)<0}).slice(0,4);
 if(rec.length)h+='<div class="mh">Zuletzt angesehen</div><div class="mr">'+rec.map(function(f){return '<a href="#'+f.id+'" title="'+esc(f.name)+'">'+badge(f)+'<span>'+esc(f.name.replace(/^(Das|Die|Der) /,''))+'</span></a>'}).join('')+'</div>';
 el.innerHTML=h;if(cur&&cur.f){var c=el.querySelector('a[href="#'+cur.f.id+'"]');if(c)c.classList.add('cur');}}
/* Gruppen auf/zu merken */
(function(){P.grp2=P.grp2||{};D.querySelectorAll('aside details.ag').forEach(function(d){var g=d.dataset.g;if(g==='grund'){d.open=true;return}if(g in P.grp2)d.open=P.grp2[g];
 d.addEventListener('toggle',function(){if(D.getElementById('q').value.trim())return;P.grp2[g]=d.open;save();});});})();

/* ---------- Startseite ---------- */
var home=D.getElementById('home');
/* Werkzeuge: Ziel, Zeichen, Name, Erklärung, Kurzname auf der Galaxiekarte */
var WZ=[
 ['#galerie','<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>','Alle Fraktionen','Alle 30 auf einen Blick, mit Filtern','Übersicht'],
 ['#zcb','<circle cx="12" cy="12" r="9"/><path d="M9.3 9.2a2.8 2.8 0 1 1 4 2.6c-.9.4-1.3 1-1.3 2M12 17h.01"/>','Fraktionsberater','6 Fragen, 3 passende Fraktionen','Berater'],
 ['#zd','<circle cx="12" cy="12" r="5"/><path d="M3.5 15.5c-1.5 2.6 7 .4 11.5-2.6s7.5-6.8 5.5-7.4"/>','Am Spieltisch','Eure Fraktionen, Nachbarn, Gegner','Spieltisch'],
 ['#zst','<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/>','Spielhilfe','Rundenablauf &amp; Timing zum Nachschlagen','Spielhilfe'],
 ['#zcmp','<path d="M12 4v16M8 20h8M5 7h14"/><path d="M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0z"/>','Vergleichen','Zwei Fraktionen nebeneinander','Vergleich'],
 ['#zhl','<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>','Spiel lernen','Vier kurze Schritte vor der ersten Partie','Lernen']];
/* Die PDF-Datei liegt nur neben der Webseite, nicht neben der heruntergeladenen Einzeldatei */
var NETZ=location.protocol!=='file:';
function wzIc(x){return '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+x+'</svg>'}
if(NETZ)F.forEach(function(f,i){var g=D.querySelector('.ckg[data-fid="'+f.id+'"]');if(g)g.insertAdjacentHTML('afterend','<p class="ckp"><a href="TI4_Kurzkarten_A5.pdf#page='+(i+2)+'" target="_blank" rel="noopener">Kurzkarte als PDF zum Ausdrucken</a></p>')});
/* Vor der ersten Partie: vier Pflichtkapitel mit Lesezeit, der Rest ist zum Nachschlagen */
var PFAD=window.TI4PFAD=[['zhl','Das Spiel in 2 Minuten',2],['zsk','Strategiekarten',6],['za','Allgemeine Strategie',6],['zc','Fraktion wählen',3]];
home.innerHTML='<div class="gx"><div class="gx-l"><div class="gx-k"><h1>Wähle deine Fraktion</h1><p>30 Fraktionen, erklärt für Einsteiger und mit Quellen geprüft.</p><div class="gx-w"><a href="#zcb">Meine Fraktion finden</a><a href="#zhl">Spiel lernen</a></div></div><div class="gx-f" role="group" aria-label="Galaxiekarte filtern">'+
 [['Niedrig','Leicht'],['Mittel','Mittel'],['Hoch','Schwer']].map(function(x){return '<button type="button" data-d="'+x[0]+'" aria-pressed="false">'+x[1]+'</button>'}).join('')+
 '<select data-g="str" aria-label="Stark in"><option value="">Stark in …</option>'+['Mobilität','Kampfkraft','Wirtschaft','Diplomatie','Expansion','Verteidigung','Spielende','Fehlertoleranz'].map(function(k){return '<option value="'+k+'">'+k+'</option>'}).join('')+'</select>'+
 '<select data-g="o" aria-label="Erweiterung"><option value="">Erweiterung …</option><option value="base">Grundspiel</option><option value="pok">Prophezeiung der Könige</option><option value="te">Thunder\'s Edge</option></select>'+
 '<p aria-live="polite"><span></span> <button type="button" data-x="1" hidden>Zurücksetzen</button></p></div><div class="gx-d"></div></div><div class="gx-m" role="group" aria-label="Galaxiekarte mit allen Fraktionen"></div></div>'+
 '<div id="hLists"></div>'+
 '<div class="wege"><div id="lernpfad"><h2>Neu bei Twilight Imperium?</h2><p id="lpInfo"></p><ol class="lw">'+PFAD.map(function(x,i){return '<li><a href="#'+x[0]+'"><i>'+(i+1)+'</i>'+x[1]+'<small>'+x[2]+' Minuten</small></a></li>'}).join('')+'</ol><a class="lpnext" id="lpNext" href="#zhl">Mit Schritt 1 beginnen</a><p class="lwn"><b>Zum Nachschlagen:</b> '+[['zau','Aufträge'],['ztb','Technologien'],['zak','Aktionskarten'],['zag','Agenden'],['zb','Expedition'],['zge','Ereignisse'],['zex','Erkundung'],['zrel','Relikte'],['zlp','Legendäre Planeten']].map(function(x){return '<a href="#'+x[0]+'">'+x[1]+'</a>'}).join(' ')+'</p></div>'+
 '<div><h2>Heute wird gespielt?</h2><p>Das brauchst du am Tisch.</p><ul class="wl">'+[2,3,4,1].map(function(i){var w=WZ[i];return '<li><a href="'+w[0]+'">'+wzIc(w[1])+'<b>'+w[2]+'</b><span>'+w[3]+'</span></a></li>'}).join('')+(NETZ?'<li><a href="TI4_Kurzkarten_A5.pdf" target="_blank" rel="noopener">'+wzIc('<path d="M6 9V3h12v6M6 18H3v-7h18v7h-3M7 14h10v7H7z"/>')+'<b>Kurzkarten drucken</b><span>PDF, je Fraktion ein Blatt in A5</span></a></li>':'')+'</ul></div></div>'+
 '<div class="hrow" id="galerie"><h2>Alle Fraktionen</h2><small id="gCount"></small><a class="lpnext" href="#zcb">Meine Fraktion finden</a></div>'+
 '<div class="filters"><input id="gQ" type="search" placeholder="Name oder Spielstil filtern, z. B. „Handel“ …" aria-label="Fraktionen filtern"><button type="button" id="gMore" aria-expanded="false">Filter &amp; Sortierung<span></span></button>'+
 '<div class="fgroup" data-k="o" role="group" aria-label="Erweiterung"><button type="button" data-v="" aria-pressed="true">Alle</button><button type="button" data-v="base">Grundspiel</button><button type="button" data-v="pok">Prophezeiung</button><button type="button" data-v="te">Thunder\'s Edge</button></div>'+
 '<div class="fgroup" data-k="d" role="group" aria-label="Schwierigkeit"><button type="button" data-v="" aria-pressed="true">Jede Schwierigkeit</button><button type="button" data-v="Niedrig">Leicht</button><button type="button" data-v="Mittel">Mittel</button><button type="button" data-v="Hoch">Schwer</button></div>'+
 '<div class="fgroup" data-k="f" role="group" aria-label="Favoriten"><button type="button" data-v="1" aria-pressed="false">★ Nur Favoriten</button></div></div>'+
 '<div class="sortbar"><label>Sortieren nach <select id="gSort"><option value="">Name (A–Z)</option><option value="_avg">Gesamtwert (Durchschnitt)</option><option value="Mobilität">Mobilität</option><option value="Kampfkraft">Kampfkraft</option><option value="Wirtschaft">Wirtschaft</option><option value="Diplomatie">Diplomatie</option><option value="Expansion">Expansion</option><option value="Verteidigung">Verteidigung</option><option value="Spielende">Spielende</option><option value="Fehlertoleranz">Fehlertoleranz</option><option value="_diff">Schwierigkeit (leicht zuerst)</option></select></label><label>Stark in <select id="gStr"><option value="">– egal –</option><option value="Mobilität">Mobilität</option><option value="Kampfkraft">Kampfkraft</option><option value="Wirtschaft">Wirtschaft</option><option value="Diplomatie">Diplomatie</option><option value="Expansion">Expansion</option><option value="Verteidigung">Verteidigung</option><option value="Spielende">Spielende</option><option value="Fehlertoleranz">Fehlertoleranz</option></select></label><label>mindestens <select id="gMin"><option>6</option><option selected>7</option><option>8</option><option>9</option></select></label><span class="sinfo" id="gStrHint" role="img" tabindex="0" title="Werte aus dem Stärkeprofil jeder Fraktion (1–10, ◆ Einschätzung)" aria-label="Werte aus dem Stärkeprofil jeder Fraktion, 1 bis 10, Einschätzung"><svg class="ic" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg></span></div>'+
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
 zeigFilter(L);
 D.getElementById('gal').innerHTML=L.length?L.map(card).join(''):'<div class="gempty">Keine Fraktion passt zu diesen Filtern. <button type="button" class="chip" id="gReset">Filter zurücksetzen</button></div>';
 var nf=[G.o,G.d,G.f,G.sort,G.str].filter(Boolean).length;D.querySelector('#gMore span').textContent=nf?' ('+nf+' aktiv)':'';
 D.getElementById('gCount').textContent=(L.length===F.length?'30 Fraktionen':L.length+' von 30')+(G.sort?' · sortiert nach '+(G.sort==='_avg'?'Gesamtwert':G.sort==='_diff'?'Schwierigkeit':G.sort):'');}
/* Ein Filter für beides: Galaxiekarte und Liste zeigen immer denselben Stand */
function zeigFilter(L){[].forEach.call(home.querySelectorAll('.fgroup'),function(g){var k=g.dataset.k;[].forEach.call(g.children,function(b){b.setAttribute('aria-pressed',(k==='f'?!!G.f:b.dataset.v===G[k])?'true':'false')})});
 D.getElementById('gStr').value=G.str;D.getElementById('gMin').value=String(G.min);D.getElementById('gMin').disabled=!G.str;
 var X=home.querySelector('.gx-f');[].forEach.call(X.querySelectorAll('[data-d]'),function(b){b.setAttribute('aria-pressed',b.dataset.d===G.d?'true':'false')});[].forEach.call(X.querySelectorAll('select'),function(s){s.value=G[s.dataset.g]});
 var an=!!(G.d||G.o||G.str||G.f||G.q.trim());X.querySelector('p span').textContent=!an?'':L.length===1?'1 Fraktion passt':(L.length||'Keine')+(L.length?' Fraktionen passen':' Fraktion passt');X.querySelector('[data-x]').hidden=!an;
 if(window.TI4GALAXIE)TI4GALAXIE(an?L.map(function(f){return f.id}):null)}
function filterLeer(){G={q:'',o:'',d:'',f:'',sort:G.sort,str:'',min:7};D.getElementById('gQ').value='';renderGal()}
home.querySelector('.gx-f').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if(b.dataset.x){filterLeer();home.querySelector('.gx-f button').focus({preventScroll:true});return}G.d=G.d===b.dataset.d?'':b.dataset.d;renderGal()});
home.querySelector('.gx-f').addEventListener('change',function(e){G[e.target.dataset.g]=e.target.value;renderGal()});
home.addEventListener('click',function(e){
 var s=e.target.closest('.gstar');if(s){e.preventDefault();e.stopPropagation();toggleFav(s.dataset.id);if(G.f)renderGal();return;}
 var fb=e.target.closest('.fgroup button');if(fb){var g=fb.parentNode,k=g.dataset.k;
  if(k==='f'){G.f=G.f?'':'1';fb.setAttribute('aria-pressed',G.f?'true':'false');}
  else{G[k]=fb.dataset.v;[].forEach.call(g.children,function(b){b.setAttribute('aria-pressed',b===fb?'true':'false')});}
  renderGal();return;}
 if(e.target.id==='gReset'){filterLeer();return;}
 var t=e.target.closest('a[data-scroll]');if(t){e.preventDefault();D.getElementById('galerie').scrollIntoView({behavior:'smooth'});setTimeout(function(){D.getElementById('gQ').focus({preventScroll:true})},400);}
});
D.getElementById('gMore').addEventListener('click',function(){var o=home.classList.toggle('fauf');this.setAttribute('aria-expanded',o?'true':'false')});
D.getElementById('gQ').addEventListener('input',function(){G.q=this.value;renderGal()});
['gSort','gStr','gMin'].forEach(function(id){D.getElementById(id).addEventListener('change',function(){G.sort=D.getElementById('gSort').value;G.str=D.getElementById('gStr').value;G.min=+D.getElementById('gMin').value;D.getElementById('gMin').disabled=!G.str;P.gsort=G.sort;save();renderGal()})});
if(P.gsort){G.sort=P.gsort;D.getElementById('gSort').value=P.gsort;}D.getElementById('gMin').disabled=true;
function chip(f){return '<a class="chip" href="#'+f.id+'" style="--cc:'+f.c+'">'+badge(f)+esc(f.name)+'</a>'}
function hkarte(href,kick,tit,txt,bild,c){return '<a class="hka" href="#'+esc(href)+'"'+(c?' style="--cc:'+c+'"':'')+'>'+bild+'<span class="hkt"><i>'+esc(kick)+'</i><b>'+esc(tit)+'</b><small>'+esc(txt)+'</small></span></a>'}
function renderHomeLists(){var h='',K='';
 var par=window.TI4PARTIE&&window.TI4PARTIE();
 if(par)K+='<a class="hka hpa" href="#'+par.ziel+'"><span class="hkt"><i>Eure Partie</i><b>'+esc(par.titel)+'</b><small>'+esc(par.text)+'</small></span><span class="hpw" aria-hidden="true">'+par.wappen.map(function(id){return badge(FI[id])}).join('')+'</span></a>';
 var el=P.last&&P.last!=='home'&&D.getElementById(P.last),pg=el&&pageOf(el);
 if(pg&&pg.id!=='pg-home'){var f=pg.dataset.fid?FI[pg.dataset.fid]:null,sub=el.classList.contains('sub')?el.childNodes[0].textContent.replace(/^\d+ · /,'').trim():'';
  K+=hkarte(P.last,'Weiterlesen',pageTitle(pg).replace(/^\d+ · /,''),sub||(f?f.tags.join(' · '):'Kapitel öffnen'),f&&hatBild(f.id,'held')?'<span class="hkb bi-'+f.id+'-held" aria-hidden="true"></span>':'<span class="hkb" style="background-image:var(--sk-'+pg.id.slice(3)+',var(--sk-fraktion))" aria-hidden="true"></span>',f?f.c:'')}
 if(K)h+='<div class="hks">'+K+'</div>';
 var fav=P.fav.map(function(i){return FI[i]}).filter(Boolean);
 if(fav.length)h+='<div class="hrow"><h2>★ Deine Favoriten</h2></div><div class="chips">'+fav.map(chip).join('')+'</div>';
 var rec=P.recent.map(function(i){return FI[i]}).filter(Boolean).filter(function(f){return !isFav(f.id)});
 if(rec.length)h+='<div class="hrow"><h2>Zuletzt angesehen</h2></div><div class="chips">'+rec.map(chip).join('')+'</div>';
 home.classList.toggle('wieder',!!K);D.getElementById('hLists').innerHTML=h;}

/* ---------- Fraktionsberater: 6 Fragen, 3 Vorschläge ---------- */
(function(){var W=D.getElementById('rat');if(!W)return;
 var IC={stern:'<path d="M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.5l6.3-.8z"/>',blitz:'<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>',berg:'<path d="M3 20l6-11 4 6 2-3 6 8z"/><path d="M9 9l1.5-4L12 9"/>',waage:'<path d="M12 4v16M8 20h8M5 7h14M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0z"/>',rad:'<circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3"/>',kasten:'<path d="M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10"/>'};
 function ic(n,k){var o='';for(var i=0;i<(k||1);i++)o+='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+IC[n]+'</svg>';return '<span class="rai">'+o+'</span>'}
 var Q=[
 {f:'Was macht dir am meisten Spaß?',a:[['kampf','Kämpfen','Große Flotten, offene Schlachten','bilder/schaubild/taktik-3.webp'],['handel','Handeln und verhandeln','Reich werden, Abmachungen treffen','bilder/schaubild/rat-handel.webp'],['tech','Technologien','Forschen und Aufträge erfüllen','ztb'],['raum','Ausbreiten','Viele Planeten, schnelle Schiffe','bilder/schaubild/taktik-2.webp'],['politik','Politik','Abstimmungen und Bündnisse','bilder/schaubild/runde-4.webp'],['trick','Tricks und Überraschungen','Karten, Timing, unerwartete Züge','zak']]},
 {f:'Wie viel Erfahrung hast du mit Twilight Imperium?',a:[['neu','Neu dabei','Meine ersten Partien',ic('stern')],['mittel','Etwas','Ich kenne den Ablauf',ic('stern',2)],['viel','Viel','Ich suche eine Herausforderung',ic('stern',3)]]},
 {f:'Wie willst du mit deinen Nachbarn umgehen?',a:[['frieden','Friedlich','Lieber reden als schießen','zc'],['abwehr','Abschrecken','Wer mich angreift, bereut es','bilder/schaubild/rat-schild.webp'],['angriff','Angreifen','Ich hole mir, was ich brauche','bilder/schaubild/inv-1.webp']]},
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
 var STREIT=['hacan','jolnar'];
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

/* ---------- Galaxiekarte: Mecatol Rex, 6 Werkzeuge, 12 Völker der Erweiterungen, 18 aus Grundspiel und Codex ---------- */
(function(){var G=home.querySelector('.gx'),M=G&&G.querySelector('.gx-m'),I=G&&G.querySelector('.gx-d');if(!M)return;
 var K={jolnar:'Jol-Nar',creuss:'Creuss',l1z1x:'L1Z1X',letnev:'Letnev',hacan:'Hacan',muaat:'Muaat',yin:'Yin',yssaril:'Yssaril',saar:'Saar',sol:'Sol',xxcha:'Xxcha',mentak:'Mentak',naalu:'Naalu',nekro:'Nekro',sardakk:'Sardakk',winnu:'Winnu',arborec:'Arborec',empyrean:'Empyrean',nomad:'Nomade',keleres:'Keleres',argent:'Argent',mahact:'Mahact',naazrokha:'Naaz-Rokha',titans:'Titanen',cabal:'Vuil’Raith',deepwrought:'Scholarat',firmament:'Firmament',bastion:'Bastion',crimson:'Rebellion',ralnel:'Ral Nel'};
 function ring(n){var S=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]],q=0,r=-n,o=[];for(var i=0;i<6;i++)for(var j=0;j<n;j++){o.push([q,r]);q+=S[i][0];r+=S[i][1]}return o}
 var innen=[],aussen=[];F.forEach(function(f){var o=oKey(f.origin);(!/CODEX/i.test(f.origin)&&o!=='base'?innen:aussen).push(f)});
 function feld(p,cls,cc,inh){return ' class="hx'+cls+'" style="--cc:'+cc+';left:'+(50+150*p[0]/11).toFixed(3)+'%;top:'+(50+173.205*(p[1]+p[0]/2)/12.124).toFixed(3)+'%"><span>'+inh+'</span>'}
 function volk(f,p){return '<a href="#'+f.id+'" data-id="'+f.id+'" aria-label="'+esc(f.name)+'"'+feld(p,'',f.c,(hatBild(f.id,'wappen')?'<i class="w bi-'+f.id+'-wappen"></i>':'<i class="w">'+f.code+'</i>')+'<b>'+(K[f.id]||esc(f.name.replace(/^(Das|Die|Der) /,'')))+'</b>')+'</a>'}
 var h='',R=[ring(1),ring(2),ring(3)];
 h+=WZ.map(function(w,i){return '<a href="'+w[0]+'" data-w="'+i+'" aria-label="'+w[2]+'"'+(i?'':' data-scroll="1"')+feld(R[0][i],' t','#8290bb',wzIc(w[1])+'<b>'+w[4]+'</b>')+'</a>'}).join('');
 h+='<button type="button" data-m="1" aria-label="Zufall: eine Fraktion auslosen"'+feld([0,0],' mr sy-mecatolfeld','#ffd166','<b>Zufall</b>')+'</button>';
 h+=innen.map(function(f,i){return R[1][i]?volk(f,R[1][i]):''}).join('')+aussen.map(function(f,i){return R[2][i]?volk(f,R[2][i]):''}).join('');
 M.innerHTML=h;
 /* Die Bühne wird zur Heimatwelt des gewählten Volks – erst, wenn jemand die Karte benutzt */
 var wach=false,WB=null,wt=0;
 if(window.TI4WELT){WB=D.createElement('div');WB.className='gx-welt';WB.setAttribute('aria-hidden','true');WB.innerHTML='<i></i><i></i>';G.insertBefore(WB,G.firstChild)}
 function welt(f){if(!WB||!wach)return;clearTimeout(wt);wt=setTimeout(function(){var da=f&&TI4WELT.indexOf(f.id)>-1,a=WB.querySelector('.an'),k=da?'welt-'+f.id:'';if(a&&da&&a.classList.contains(k))return;
  var n=WB.children[a===WB.children[0]?1:0];if(a)a.classList.remove('an');if(da)n.className=k+' an';WB.classList.toggle('da',!!da)},130)}
 function zeig(x){var a=M.querySelector('.an');if(a===x)return;if(a)a.classList.remove('an');x.classList.add('an');var f=FI[x.dataset.id],w=WZ[x.dataset.w];welt(f);
  I.className='gx-d'+(f&&hatBild(f.id,'held')?'':' ohne');I.style.setProperty('--cc',f?f.c:w?'#8290bb':'#ffd166');
  I.innerHTML=f?(hatBild(f.id,'held')?'<div class="p bi-'+f.id+'-held" aria-hidden="true"></div>':'')+'<h2>'+esc(f.name)+'</h2><p class="s">'+esc(/CODEX/i.test(f.origin)?'Codex':ONAME[oKey(f.origin)])+', '+esc((DIFFN[f.diff]||f.diff).toLowerCase())+'</p><p>'+esc(f.quote)+'</p><a href="#'+f.id+'">Fraktion öffnen</a>':
   w?'<h2>'+w[2]+'</h2><p>'+w[3]+'</p><a href="'+w[0]+'"'+(x.dataset.scroll?' data-scroll="1"':'')+'>Öffnen</a>':'<h2>Mecatol Rex entscheidet</h2><p>Klicke auf die Mitte, und der Zufall wählt ein Volk für dich.</p>'}
 window.TI4GALAXIE=function(ids){[].forEach.call(M.querySelectorAll('.hx'),function(x){x.classList.toggle('aus',!!ids&&(!x.dataset.id?!x.dataset.m:ids.indexOf(x.dataset.id)<0))});
  var a=M.querySelector('.an');if(ids&&ids.length&&(!a||a.classList.contains('aus')))zeig(M.querySelector('[data-id="'+ids[0]+'"]'))};
 var vor=null;
 M.addEventListener('pointerdown',function(){vor=M.querySelector('.an')});
 M.addEventListener('mouseover',function(e){var x=e.target.closest('.hx');if(x&&!matchMedia('(hover: none)').matches)zeig(x)});
 M.addEventListener('focusin',function(e){var x=e.target.closest('.hx');if(x&&x.matches(':focus-visible'))zeig(x)});
 /* Am Handy zeigt das erste Antippen die Kurzinfo, das zweite öffnet */
 M.addEventListener('click',function(e){var x=e.target.closest('.hx');if(!x)return;
  if(x.dataset.m){var L=M.querySelectorAll('[data-id]:not(.an):not(.aus)');if(L.length)zeig(L[Math.floor(Math.random()*L.length)]);return}
  if(e.detail&&matchMedia('(hover: none)').matches&&vor!==x){e.preventDefault();e.stopPropagation();zeig(x)}});
 zeig(M.querySelector('[data-id="'+((P.recent&&FI[P.recent[0]])?P.recent[0]:'sol')+'"]')||M.querySelector('[data-id]'));wach=true})();

/* ---------- Übersicht auf dem Handy: kompakte Zeilen, Details zum Aufklappen ---------- */
(function(){[].forEach.call(D.querySelectorAll('.ovt tr[style]'),function(r,i){var b=D.createElement('button'),n=r.querySelector('a').lastChild.textContent;b.type='button';b.className='ovk';b.setAttribute('aria-expanded','false');b.setAttribute('aria-label','Details zu '+n);
  r.lastElementChild.appendChild(b);r.addEventListener('click',function(e){if(e.target.closest('a,.tt,.qs')||!b.offsetParent)return;b.setAttribute('aria-expanded',r.classList.toggle('auf'))})})})();
/* ---------- Siegquote und Stärkeliste im Fraktionskopf (Werte stehen nur in der Übersicht) ---------- */
(function(){var L=D.querySelector('#siegquoten .sqo');if(!L)return;var m=L.style.getPropertyValue('--m');
 [].forEach.call(L.children,function(li){var f=li.querySelector('a').getAttribute('href').slice(1),h=D.querySelector('.fpage[data-fid="'+f+'"] .st-home');if(!h)return;
  var s=li.querySelector('small').textContent,d=D.createElement('div');d.className='st-sq';
  d.innerHTML='<a class="sq-q" href="#siegquoten"><small>Gewinnt online</small><b>'+li.querySelector('b').textContent+'</b><span class="sqb" style="--m:'+m+'"><i style="width:'+li.querySelector('.sqb i').style.width+'"></i></span><small class="sq-m">Strich = Durchschnitt</small></a><a class="sq-s t-'+s+'" href="#staerkeliste"><small>Stärkeliste</small><b>'+s+'</b></a>';
  var bt=h.querySelector('.n3,.obs')&&h.parentNode.querySelector('.st-bt');if(bt)d.className+=' quer';(bt||h).appendChild(d)})})();
/* ---------- Überblick: beim Öffnen eines Volks läuft der Film seines Helden im Kopf, sonst gleitet die Heimatwelt ins Bild ---------- */
(function(){if(!window.TI4WELT||!window.MutationObserver)return;var ruhig=matchMedia('(prefers-reduced-motion: reduce)'),spar=navigator.connection&&navigator.connection.saveData;
 TI4WELT.forEach(function(id){var pg=D.querySelector('.fpage[data-fid="'+id+'"]'),H=pg&&pg.querySelector('.fhead.welt');if(!H)return;
  var film=(window.TI4FILM||[]).indexOf('held-'+id)>-1,box=null,v=null,b=null,offen=false;
  function will(){return P.film===undefined?!(ruhig.matches||spar):P.film}
  function knopf(){var l=v&&!v.paused&&!v.ended,t=l?'Film anhalten':'Film abspielen';b.title=t;b.setAttribute('aria-label',t);b.innerHTML='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="'+(l?'M3 2h4v12H3zM9 2h4v12H9z':'M4 2l10 6-10 6z')+'"/></svg>'}
  function zu(){if(v){v.pause();v.removeAttribute('src');v.load()}if(box)box.remove();if(b)b.remove();box=v=b=null}
  function los(){if(!v.src)v.src='bilder/film/held-'+id+'.mp4';if(v.ended)v.currentTime=0;var p=v.play();if(p&&p.catch)p.catch(function(){if(b)knopf()})}
  function auf(){box=D.createElement('div');box.className='wfilm';box.setAttribute('aria-hidden','true');box.innerHTML='<i></i>';if(!ruhig.matches)box.classList.add('gleit');
   if(film){v=D.createElement('video');v.muted=true;v.playsInline=true;v.setAttribute('muted','');v.setAttribute('playsinline','');v.preload='none';v.tabIndex=-1;v.disablePictureInPicture=true;box.appendChild(v);
    b=D.createElement('button');b.type='button';b.className='bfb wfb';H.appendChild(b);var V=v;
    v.addEventListener('playing',function(){V.classList.add('da');if(v===V)knopf()});v.addEventListener('pause',function(){if(v===V)knopf()});v.addEventListener('ended',function(){if(v===V)knopf()});
    v.addEventListener('error',function(){if(v!==V||!V.getAttribute('src'))return;V.remove();b.remove();v=b=null});
    b.addEventListener('click',function(){if(!v.paused&&!v.ended){P.film=false;save();v.pause()}else{P.film=true;save();los()}});knopf()}
   H.insertBefore(box,H.firstChild);if(v&&will())los()}
  function stand(){var an=pg.classList.contains('on'),ov=(pg.dataset.cur||'ov')==='ov';if(!an){if(offen){offen=false;zu()}return}
   if(!offen&&ov){offen=true;auf()}else if(offen&&!ov&&v&&!v.paused)v.pause()}
  new MutationObserver(stand).observe(pg,{attributes:true,attributeFilter:['class','data-cur']});stand()})})();
/* ---------- Spielplan: die Punkte der Kurve wechseln die Lage der Heimatwelt ---------- */
D.addEventListener('click',function(e){var b=e.target.closest('.spl-f button');if(!b)return;var s=b.closest('.splan'),B=[].slice.call(s.querySelectorAll('.spl-f button')),L=s.querySelectorAll('.spl-l li'),i=B.indexOf(b);
 B.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});[].forEach.call(L,function(l,j){l.classList.toggle('an',i===j)});
 [].forEach.call(s.querySelectorAll('.spl-b'),function(x){x.classList.toggle('an',x.dataset.lage===b.dataset.lage)});
 s.querySelector('.spl-s small').textContent=L[i].querySelector('small').textContent;s.querySelector('.spl-s strong').textContent=L[i].querySelector('h4').textContent});
[].forEach.call(D.querySelectorAll('.mitwelt .spl-l li:first-child'),function(l){l.classList.add('an')});
/* ---------- Heimatsystem groß ansehen ---------- */
D.addEventListener('click',function(e){var b=e.target.closest('.ht');if(!b||!window.HTMLDialogElement)return;
 var d=D.createElement('dialog');d.className='htg';d.setAttribute('aria-label',b.getAttribute('aria-label').replace(' vergrößern',''));
 d.innerHTML='<div class="'+b.className.replace('ht ','')+'"></div><button type="button">Schließen</button>';D.body.appendChild(d);
 d.addEventListener('click',function(){d.close()});d.addEventListener('close',function(){d.remove();b.focus()});d.showModal()});

/* ---------- Bewegtes Startbild: ohne Ton, anhaltbar; sonst bleibt das Standbild ---------- */
(function(){var H=home.querySelector('.gx');if(!H||!window.TI4FILM||TI4FILM.indexOf('start')<0||!('IntersectionObserver' in window))return;
 var spar=navigator.connection&&navigator.connection.saveData,ruhig=matchMedia('(prefers-reduced-motion: reduce)').matches,an=P.film===undefined?!(spar||ruhig):P.film,sicht=false,box=null,v=null;
 var b=D.createElement('button');b.type='button';b.className='bfb';H.appendChild(b);
 function knopf(){var t=an?'Bewegtes Bild anhalten':'Bewegtes Bild abspielen';b.title=t;b.setAttribute('aria-label',t);b.innerHTML='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="'+(an?'M3 2h4v12H3zM9 2h4v12H9z':'M4 2l10 6-10 6z')+'"/></svg>'}
 function weg(){if(box)box.remove();b.remove();box=v=null;an=false}
 function stand(){var los=an&&sicht&&!D.hidden;if(los&&!v){box=D.createElement('div');box.className='bfilm';box.setAttribute('aria-hidden','true');v=D.createElement('video');
   v.muted=true;v.loop=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('muted','');v.tabIndex=-1;v.disablePictureInPicture=true;
   v.addEventListener('playing',function(){if(box)box.classList.add('da')});v.addEventListener('error',weg);
   v.src='bilder/film/start.mp4';box.appendChild(v);H.insertBefore(box,H.firstChild)}
  if(!v)return;if(los){var p=v.play();if(p&&p.catch)p.catch(function(e){if(e.name==='NotAllowedError'){an=false;knopf()}})}else v.pause()}
 b.addEventListener('click',function(){an=!an;P.film=an;save();knopf();stand()});
 D.addEventListener('visibilitychange',stand);
 new IntersectionObserver(function(e){sicht=e[e.length-1].isIntersecting;stand()}).observe(H);
 knopf()})();

/* ---------- Kampfrechner: spielt jeden Kampf 12.000-mal nach den Regeln durch ----------
   Einheit: k Name, w Kampfwert, n Würfel, s Schadensresistenz, c Kosten, j Jäger; ab Jägerabwehr [Wert,Würfel], wk Weltraumkanone, bo Bombardement */
var KAMPF=(function(){
 var RANG=['J','I','Z','H','K','M','T','S','F','W'];
 /* Flaggschiffe: Kampfwert, Würfel, Extras */
 var FL={arborec:[7,2],letnev:[5,2,{bo:[5,3]}],hacan:[7,2],sol:[5,2],creuss:[5,1],muaat:[5,2],l1z1x:[5,2],mentak:[7,2],naalu:[9,2],nekro:[9,2],saar:[5,2,{ab:[6,4]}],sardakk:[6,2],jolnar:[6,2],winnu:[7,1],xxcha:[7,2,{wk:[5,3]}],yin:[9,2],yssaril:[5,2],argent:[7,2],empyrean:[5,2],mahact:[5,2],naazrokha:[9,2],nomad:[7,2,{ab:[8,3]}],titans:[7,2],cabal:[5,2,{bo:[5,1]}],keleres:[7,2],deepwrought:[7,2],firmament:[5,2],bastion:[9,1],crimson:[5,2],ralnel:[8,2]};
 function einheit(f,k,zwei){
  if(k==='J')return {w:(f==='naalu'?8:9)-zwei,n:1,c:.5,j:1};
  if(k==='Z')return {w:(f==='argent'||f==='crimson'?8:9)-zwei,n:1,c:1,ab:zwei?[6,3]:[9,2]};
  if(k==='K')return {w:7-zwei,n:1,c:2,s:f==='titans'&&zwei};
  if(k==='T')return {w:9,n:1,c:3,s:f==='sol'&&zwei};
  if(k==='S')return {w:f==='l1z1x'&&zwei?4:5,n:1,c:4,s:1,bo:f==='sardakk'?[4,2]:[f==='l1z1x'&&zwei?4:5,1]};
  if(k==='W')return {w:3,n:3,c:f==='muaat'&&zwei?10:12,s:1,bo:[3,3]};
  if(k==='F'){if(f==='nomad'&&zwei)return {w:5,n:2,c:8,s:1,ab:[5,3]};var x=FL[f]||[7,2],e={w:x[0],n:x[1],c:8,s:1};for(var y in x[2]||{})e[y]=x[2][y];return e}
  if(k==='I')return {w:(f==='sol'?7:8)-zwei,n:1,c:.5};
  if(k==='M')return {w:6,n:f==='naazrokha'?2:1,c:2,s:1};
  if(k==='H')return {w:7-zwei,n:1,c:0,s:1}}
 /* Welche Einheiten haben eine Stufe II, die im Kampf etwas ändert? */
 function hatII(f,k){return 'JZKI'.indexOf(k)>-1||k==='P'||(k==='T'&&f==='sol')||(k==='S'&&f==='l1z1x')||(k==='F'&&f==='nomad')||(k==='W'&&f==='muaat')}
 function rechne(C,N){N=N||12000;
  var raum=C.m==='r',saat=20251;function z(){saat=saat+0x6D2B79F5|0;var t=Math.imul(saat^saat>>>15,1|saat);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}
  function p(wert,plus){return Math.max(0,Math.min(1,(11-wert+plus)/10))}
  function wurf(n,q){var h=0;while(n-->0)if(z()<q)h++;return h}
  function seite(X,ver){var f=X.f,u=X.u||{},st=X.s||{},o=X.o||{},S={f:f,o:o,L:[],P:u.P||0,p2:!!st.P,start:[],ver:ver};
   RANG.forEach(function(k){var n=u[k]||0;if(k==='H')n=!raum&&ver&&f==='titans'?S.P:0;
    else if(raum?(k==='I'||(k==='M'&&f!=='naazrokha')):'IM'.indexOf(k)<0)n=0;
    if(!n)return;var e=einheit(f,k,k==='H'?(st.P?1:0):(st[k]&&hatII(f,k)?1:0));e.k=k;
    if(raum&&k==='M')e.w=8;
    if(k==='M'&&f==='naazrokha'&&raum&&u.F)e.n++;
    S.L.push(e);S.start.push(n)});
   S.mod=(f==='sardakk'?1:f==='jolnar'?-1:0)+(X.b||0);S.b1=X.b1||0;S.schild=f==='letnev'&&o.neu?2:1;
   S.fl=S.L.findIndex(function(e){return e.k==='F'});S.hat=function(k){return S.L.some(function(e){return e.k===k})};
   /* Schiffe im Orbit für das Bombardement */
   S.bo=[];if(!raum&&!ver)['S','W','F'].forEach(function(k){var n=k==='F'?Math.min(1,u.F||0):u[k]||0,e=einheit(f,k,st[k]&&hatII(f,k)?1:0);if(n&&e.bo)S.bo.push([e.bo[0],e.bo[1]*n])});
   S.ohneSchild=!ver&&!!(u.W||(u.F&&f==='letnev'));return S}
  var A=seite(C.a,false),V=seite(C.v,true);
  function neu(S){S.n=S.start.slice();S.d=S.n.map(function(){return 0});S.g=S.d.slice()}
  function summe(S,ohneJ){var t=0;for(var i=0;i<S.n.length;i++)if(!ohneJ||!S.L[i].j)t+=S.n[i];return t}
  function lebt(S,i){return i>=0&&S.n[i]>0}
  function mechDa(S){var i=S.L.findIndex(function(e){return e.k==='M'});return lebt(S,i)}
  /* Treffer auf S verteilen: erst Schadensresistenz, dann die billigsten Einheiten. Gibt Gegentreffer zurück (Mech der Sardakk). */
  function treffer(S,G,h,nurNJ,kampf){var i,zu=0,sperre=raum?(G.f==='mentak'&&lebt(G,G.fl)):(G.f==='mentak'&&kampf&&mechDa(G));
   if(!sperre)for(i=S.L.length-1;i>=0&&h>0;i--){var e=S.L[i];if(!e.s)continue;while(h>0&&S.n[i]>S.d[i]){S.d[i]++;S.g[i]++;h-=S.schild;if(kampf&&!raum&&S.f==='sardakk'&&e.k==='M')zu++}}
   for(var r=nurNJ?0:1;r<2&&h>0;r++)for(i=0;i<S.L.length&&h>0;i++){if(!r&&S.L[i].j)continue;while(h>0&&S.n[i]>0){weg(S,i);h--}}
   return zu}
  function weg(S,i){S.n[i]--;if(S.d[i])S.d[i]--;if(S.g[i]>S.d[i])S.g[i]=S.d[i];if(S.L[i].k==='F'&&S.f==='yin'&&raum)S.knall=true}
  function knall(){if(!A.knall&&!V.knall)return false;[A,V].forEach(function(S){S.n=S.n.map(function(){return 0})});return true}
  function voll(S,G,h,nurNJ){while(h>0){h=treffer(S,G,h,nurNJ,true);var t=S;S=G;G=t;nurNJ=false}}
  function kanone(S,G){/* S schießt auf G */if(raum&&G.f==='argent'&&lebt(G,G.fl))return 0;if(!raum&&G.f==='l1z1x'&&G.o.l4)return 0;
   var w=[],i;if(S.P)w.push([S.p2?5:6,S.P]);
   if(raum){if(lebt(S,S.fl)&&S.L[S.fl].wk)w.push(S.L[S.fl].wk)}else if(S.f==='xxcha'){i=S.L.findIndex(function(e){return e.k==='M'});if(lebt(S,i))w.push([8,S.n[i]])}
   return feuer(S,w,G.o.anti?-1:0)}
  function feuer(S,w,plus){if(!w.length)return 0;var h=0,b=10;w.forEach(function(x){h+=wurf(x[1],p(x[0],plus));b=Math.min(b,x[0])});if(S.o.plasma)h+=wurf(1,p(b,plus));return h}
  function bomben(){if(!A.bo.length)return 0;var sch=(V.P>0||(V.f==='arborec'&&mechDa(V)))&&!A.ohneSchild;return sch?0:feuer(A,A.bo,0)}
  function abwehr(S){var h=0;S.L.forEach(function(e,i){if(e.ab)h+=wurf(e.ab[1]*S.n[i],p(e.ab[0],0))});return h}
  function abwehrTrifft(G,S,h){G.L.forEach(function(e,i){if(e.j)while(h>0&&G.n[i]>0){weg(G,i);h--}});
   if(S.f==='argent')for(var i=G.L.length-1;i>=0&&h>0;i--)while(h>0&&G.L[i].s&&G.n[i]>G.d[i]){G.d[i]++;h--}}
  function hinterhalt(S){if(S.f!=='mentak')return 0;var r=2,h=0;['K','Z'].forEach(function(k){var i=S.L.findIndex(function(e){return e.k===k});if(i<0)return;var x=Math.min(r,S.n[i]);r-=x;h+=wurf(x,p(S.L[i].w,0))});return h}
  function sturm(S,war){if(!S.o.sturm||war<3)return null;return true}
  function angriff(S,G,runde){var h=0,nj=0,mech=!raum&&S.f==='jolnar'&&mechDa(S),flagge=raum&&S.f==='sardakk'&&lebt(S,S.fl);
   for(var i=0;i<S.L.length;i++){if(!S.n[i])continue;var e=S.L[i],q=S.mod+(runde===1?S.b1:0),w=e.n,x=0;
    if(mech&&e.k==='I')q++;if(flagge&&e.k!=='F')q++;
    if(e.k==='F'){if(S.f==='mahact'&&S.o.mahact)q+=2;if(S.f==='bastion')q+=S.o.eg||0;if(S.f==='winnu')w=summe(G,true)}
    if(e.k==='M'&&S.f==='nekro'&&S.o.xy)q+=2;
    var c=p(e.w,q);
    if(e.k==='F'&&S.f==='jolnar'){for(var y=0;y<w*S.n[i];y++){var a=1+Math.floor(z()*10);if(a+q>=e.w)x++;if(a>=9)x+=2}}else x=wurf(w*S.n[i],c);
    if(raum&&S.f==='l1z1x'&&(e.k==='S'||e.k==='F')&&lebt(S,S.fl))nj+=x;else h+=x}
   return [h,nj]}
  function flicken(S){if(!S.o.dura)return;for(var i=S.L.length-1;i>=0;i--)if(S.d[i]>S.g[i]){S.d[i]--;return}}
  var E={a:0,v:0,p:0,runden:0,ra:A.L.map(function(){return 0}),rv:V.L.map(function(){return 0}),ka:0,kv:0,n:N};
  for(var t=0;t<N;t++){neu(A);neu(V);A.knall=V.knall=false;var r=0,h,k;
   if(raum){h=kanone(A,V);if(h)treffer(V,A,h);h=kanone(V,A);if(h)treffer(A,V,h);knall();
    if(summe(A)&&summe(V)){var na=summe(A,true),nv=summe(V,true),sa=sturm(A,na),sv=sturm(V,nv);
     [[sa,V],[sv,A]].forEach(function(x){if(x[0])for(var i=0;i<x[1].L.length;i++)if(!x[1].L[i].j&&x[1].n[i]>0){weg(x[1],i);break}});
     h=hinterhalt(A);k=hinterhalt(V);if(h)treffer(V,A,h);if(k)treffer(A,V,k);
     h=abwehr(A);k=abwehr(V);abwehrTrifft(V,A,h);abwehrTrifft(A,V,k);knall()}
   }else{h=bomben();if(h)treffer(V,A,h);h=kanone(V,A);if(h)treffer(A,V,h);
    if(V.o.magen&&summe(A)&&summe(V))voll(A,V,1)}
   while(summe(A)&&summe(V)&&r<60){r++;A.g.fill(0);V.g.fill(0);
    if(raum)[A,V].forEach(function(S){if(S.f==='letnev'&&lebt(S,S.fl))S.d[S.fl]=0});
    var x=angriff(A,V,r),y=angriff(V,A,r);
    if(!raum){var xa=x[0],ya=y[0];if(A.f==='sardakk'&&A.o.walk&&ya)x[0]++;if(V.f==='sardakk'&&V.o.walk&&xa)y[0]++}
    if(raum){if(x[1])treffer(V,A,x[1],true,true);if(y[1])treffer(A,V,y[1],true,true);treffer(V,A,x[0],false,true);treffer(A,V,y[0],false,true);knall()}
    else{var ga=treffer(V,A,x[0],false,true),gv=treffer(A,V,y[0],false,true);if(ga)voll(A,V,ga);if(gv)voll(V,A,gv)}
    flicken(A);flicken(V);
    if(!raum&&A.f==='l1z1x'&&summe(A)&&summe(V)){h=bomben();if(h)treffer(V,A,h)}}
   var la=summe(A),lv=summe(V);E.runden+=r;
   if(la&&!lv)E.a++;else if(lv&&!la)E.v++;else E.p++;
   A.L.forEach(function(e,i){E.ka+=(A.start[i]-A.n[i])*e.c;if(la&&!lv)E.ra[i]+=A.n[i]});V.L.forEach(function(e,i){E.kv+=(V.start[i]-V.n[i])*e.c;if(lv&&!la)E.rv[i]+=V.n[i]})}
  function rest(S,R,n){return S.L.map(function(e,i){return [e.k,n?R[i]/n:0,S.start[i]]})}
  return {a:E.a/N,v:E.v/N,p:E.p/N,runden:E.runden/N,ra:rest(A,E.ra,E.a),rv:rest(V,E.rv,E.v),ka:E.ka/N,kv:E.kv/N}}
 return {rechne:rechne,hatII:hatII,einheit:einheit}})();
window.TI4KAMPF=KAMPF;
(function(){var W=D.getElementById('kampf');if(!W)return;
 var LS='ti4kampf',NAME={J:['Jäger','jaeger'],Z:['Zerstörer','zerstoerer'],K:['Kreuzer','kreuzer'],T:['Träger','traeger'],S:['Schlacht\u00adschiff','schlacht'],W:['Kriegs\u00adsonne','sonne'],F:['Flagg\u00adschiff','flagg'],I:['Infanterie','inf'],M:['Mech','mech'],P:['PVS','pvs'],H:['PVS','pvs']},
  MAX={J:30,I:30,Z:8,K:8,T:4,S:5,W:2,F:1,M:4,P:6},EIN={J:'Jäger',I:'Infanterie',Z:'Zerstörer',K:'Kreuzer',T:'Träger',S:'Schlachtschiff',W:'Kriegssonne',F:'Flaggschiff',M:'Mech',H:'PVS'},MEHR={S:'Schlachtschiffe',W:'Kriegssonnen',F:'Flaggschiffe',M:'Mechs'};
 function leer(f){return {f:f||'',u:{},s:{},o:{},b:0,b1:0}}
 function beispiel(){return {m:'r',r:{a:leer(),v:leer()},b:{a:leer(),v:leer()}}}
 var K=null,uhr=0;
 try{K=JSON.parse(localStorage.getItem(LS)||'null');if(!K||!K.r||!K.b||!K.r.a.u||!K.b.v.u||(K.m!=='r'&&K.m!=='b'))K=null}catch(e){}
 if(!K){K=beispiel();K.r.a.u={J:3,K:1,T:1};K.r.v.u={J:2,Z:1,T:1};K.b.a.u={I:4,M:1};K.b.v.u={I:3,P:1};
  try{var T=JSON.parse(localStorage.getItem('ti4partie')||'null');if(T&&T.s){['r','b'].forEach(function(m){K[m].a.f=FI[T.s[0].f]?T.s[0].f:'';K[m].v.f=T.s[1]&&FI[T.s[1].f]?T.s[1].f:''})}}catch(e){}}
 ['r','b'].forEach(function(m){['a','v'].forEach(function(s){if(K[m][s].f&&!FI[K[m][s].f])K[m][s].f=''})});
 function X(s){return K[K.m][s]}
 function sichern(){try{localStorage.setItem(LS,JSON.stringify(K))}catch(e){}}
 function wer(s){var f=X(s).f;return f?FI[f].name.replace(/^(Der|Die|Das) /,''):s==='a'?'Angreifer':'Verteidiger'}
 function zeilen(){if(K.m==='r')return [['J','Z','K','T','S','W','F'].concat(X('a').f==='naazrokha'||X('v').f==='naazrokha'?['M']:[]).concat(['P'])];
  return [['I','M','P'],['S','W'].concat(['letnev','cabal'].indexOf(X('a').f)>-1?['F']:[])]}
 function darf(s,k){if(K.m==='r')return k!=='M'||X(s).f==='naazrokha';return k==='P'?s==='v':'SWF'.indexOf(k)<0||s==='a'}
 function knopf(s,k){if(!darf(s,k))return '<div class="kz kz-'+s+' kz0" aria-hidden="true">–</div>';var n=X(s).u[k]||0,nm=EIN[k]||'PVS',rolle=s==='a'?'Angreifer':'Verteidiger';
  return '<div class="kz kz-'+s+(n?' hat':'')+'"><div class="ks3"><button type="button" data-k="'+k+'" data-s="'+s+'" data-d="-1" aria-label="'+rolle+': 1 '+nm+' weniger"'+(n?'':' disabled')+'>−</button><output>'+n+'</output><button type="button" data-k="'+k+'" data-s="'+s+'" data-d="1" aria-label="'+rolle+': 1 '+nm+' mehr"'+(n>=MAX[k]?' disabled':'')+'>+</button></div>'+
   (n&&KAMPF.hatII(X(s).f,k)?'<button type="button" class="kii" data-ii="'+k+'" data-s="'+s+'" aria-pressed="'+!!X(s).s[k]+'" aria-label="'+rolle+': '+nm+' Stufe II">Stufe II</button>':'')+'</div>'}
 var OPT=[['sturm','r','Sturmkanone','ab 3 eigenen Schiffen ohne Jäger'],['dura','rb','Duranium-Panzerung','repariert jede Runde 1 Einheit'],['anti','rb','Antimassen-Deflektoren','−1 auf Weltraumkanonen gegen dich'],['plasma','rb','Plasmabrenner','1 Würfel mehr bei PVS oder Bombardement'],['magen','b','Magen-Abwehrschirm','mit Gebäude auf dem Planeten','v'],
  ['neu','rb','Nichteuklidischer Schutzschild','','','letnev'],['walk','b','Walküren-Partikelfeld','','','sardakk'],['l4','b','L4-Disruptoren','','a','l1z1x'],['mahact','r','Flaggschiff +2','der Gegner hat keinen Marker in deinem Flottenpool','','mahact'],['xy','b','Mechs +2','der Gegner hat einen X- oder Y-Marker','','nekro']];
 function plus(s,n,t,u,min,max){var w=n==='eg'?X(s).o.eg||0:X(s)[n]||0;return '<div class="kpl"><span><b>'+t+'</b><small>'+u+'</small></span><div class="ks3"><button type="button" data-pl="'+n+'" data-s="'+s+'" data-d="-1" aria-label="'+t+' senken"'+(w<=min?' disabled':'')+'>−</button><output>'+(w>0&&n!=='eg'?'+':'')+String(w).replace('-','−')+'</output><button type="button" data-pl="'+n+'" data-s="'+s+'" data-d="1" aria-label="'+t+' erhöhen"'+(w>=max?' disabled':'')+'>+</button></div></div>'}
 function extras(s){var x=X(s);return '<fieldset class="kex kz-'+s+'"><legend>'+esc(wer(s))+'</legend>'+plus(s,'b','Bonus auf jeden Kampfwurf','z. B. +1 für den Verteidiger im Nebel',-2,4)+plus(s,'b1','Nur in Runde 1','z. B. +1 durch Morale Boost',0,4)+(x.f==='bastion'&&K.m==='r'?plus(s,'eg','Systeme mit eigenem Planeten','ohne Heimat; je +1 für das Flaggschiff',0,8):'')+
  OPT.filter(function(o){return o[1].indexOf(K.m)>-1&&(!o[4]||o[4]===s)&&(!o[5]||o[5]===x.f)}).map(function(o){return '<label><input type="checkbox" data-o="'+o[0]+'" data-s="'+s+'"'+(x.o[o[0]]?' checked':'')+'><span><b>'+o[2]+'</b>'+(o[3]?'<small>'+o[3]+'</small>':'')+'</span></label>'}).join('')+'</fieldset>'}
 var AUTO={sardakk:'+1 auf Kampfwürfe (Unrelenting)',jolnar:'−1 auf Kampfwürfe (Fragile)',mentak:'Ambush und keine Schadensresistenz gegen Flaggschiff oder Mech',argent:'Raid Formation: überzählige Jägerabwehr beschädigt Schiffe',letnev:'Flaggschiff repariert sich jede Runde',l1z1x:'Harrow und Treffer auf Nicht-Jäger mit dem Flaggschiff',winnu:'Flaggschiff: 1 Würfel je gegnerischem Schiff ohne Jäger',yin:'Fällt das Flaggschiff, sind alle Schiffe zerstört',naazrokha:'Mechs kämpfen im Weltraum mit',titans:'PVS kämpfen am Boden mit',xxcha:'Weltraumkanonen von Flaggschiff und Mechs',nomad:'Jägerabwehr des Flaggschiffs',saar:'Jägerabwehr des Flaggschiffs'};
 function zahl(x){return x.toFixed(1).replace('.',',').replace(',0','')}
 function male(k,x){return zahl(x)+' '+(Math.abs(x-1)<.05?EIN[k]:MEHR[k]||EIN[k])}
 function rest(R){return R.filter(function(x){return x[1]>=.05}).map(function(x){return male(x[0],x[1])}).join(', ')}
 function proz(E){var a=Math.round(E.a*100),v=Math.round(E.v*100),p=100-a-v;if(p<0){if(a>v)a+=p;else v+=p;p=0}if(E.p<.005&&p){if(a>v)a+=p;else v+=p;p=0}return [a,p,v]}
 function text(E,P){var a=P[0],v=P[2],w=a>=v?'a':'v',x=Math.max(a,v),n=wer(w);
  return x>=99?'Fast sicherer Sieg: '+n:x>=75?'Klarer Vorteil: '+n:x>=58?'Leichter Vorteil: '+n:a+v<40?'Meist überlebt niemand':'Der Kampf ist offen'}
 function pz(x,e){return x===100&&e<1?'&gt; 99 %':x===0&&e>0?'&lt; 1 %':x+' %'}
 function bereit(){var g=function(s,L){return L.some(function(k){return (X(s).u[k]||0)>0&&darf(s,k)})},R=K.m==='r'?['J','Z','K','T','S','W','F','M']:['I','M'];
  if(!g('a',R))return K.m==='r'?'Gib dem Angreifer mindestens 1 Schiff.':'Gib dem Angreifer Infanterie oder Mechs, die landen.';
  if(!g('v',R.concat('P')))return K.m==='r'?'Gib dem Verteidiger mindestens 1 Schiff oder PVS.':'Gib dem Verteidiger Truppen oder PVS. Ohne beides landest du ohne Kampf.';return ''}
 function ergebnis(){var B=W.querySelector('.krb'),Z=W.querySelector('.krd'),f=bereit();if(f){B.innerHTML='<p class="krt">'+f+'</p>';Z.innerHTML='';return}
  var E=KAMPF.rechne({m:K.m,a:X('a'),v:X('v')}),P=proz(E),ra=rest(E.ra),rv=rest(E.rv);
  B.innerHTML='<p class="krt" role="status">'+esc(text(E,P))+'</p><div class="krz"><b class="kz-a">'+pz(P[0],E.a)+'</b>'+(P[1]?'<span>'+P[1]+' % '+(K.m==='r'?'beide zerstört':'niemand übrig')+'</span>':'')+'<b class="kz-v">'+pz(P[2],E.v)+'</b></div><div class="krl" aria-hidden="true"><i class="kz-a" style="width:'+P[0]+'%"></i><i style="width:'+P[1]+'%"></i><i class="kz-v" style="width:'+P[2]+'%"></i></div>';
  Z.innerHTML='<dl><div><dt>Übrig nach einem Sieg: '+esc(wer('a'))+'</dt><dd>'+(P[0]?ra||'–':'kommt kaum vor')+'</dd></div><div><dt>Übrig nach einem Sieg: '+esc(wer('v'))+'</dt><dd>'+(P[2]?rv||'nur das PVS':'kommt kaum vor')+'</dd></div><div><dt>Verluste im Schnitt, in Ressourcen</dt><dd>'+esc(wer('a'))+': '+zahl(E.ka)+'<br>'+esc(wer('v'))+': '+zahl(E.kv)+'</dd></div><div><dt>Dauer</dt><dd>'+(E.runden<.95?'meist keine ganze Runde':'etwa '+zahl(E.runden)+(zahl(E.runden)==='1'?' Runde':' Runden'))+'</dd></div></dl>'+
   (K.m==='b'&&P[1]?'<p class="hint">Bleibt niemand übrig, behält der Verteidiger den Planeten.</p>':'')+
   (K.m==='b'&&(X('v').u.P||(X('v').f==='arborec'&&X('v').u.M))&&(X('a').u.S||X('a').u.F)&&!X('a').u.W&&!(X('a').f==='letnev'&&X('a').u.F)?'<p class="hint">Der Planetare Schild verhindert dein Bombardement. Eine Kriegssonne hebt ihn auf.</p>':'')}
 function kopf(s){var x=X(s),r=s==='a'?'Angreifer':'Verteidiger';return '<div class="kf kz-'+s+'" style="--cc:'+(x.f?FI[x.f].c:'transparent')+'"><span class="kfb'+(x.f&&hatBild(x.f,'held')?' bi-'+x.f+'-held':'')+'" aria-hidden="true">'+(x.f?hatBild(x.f,'held')?'':FI[x.f].code:'')+'</span><label><b>'+r+'</b><select data-f="'+s+'"><option value="">Ohne Fraktion</option>'+F.slice().sort(function(a,b){return a.name.localeCompare(b.name,'de')}).map(function(f){return '<option value="'+f.id+'"'+(f.id===x.f?' selected':'')+'>'+esc(f.name)+'</option>'}).join('')+'</select></label></div>'}
 function male2(){var a=D.activeElement,m=a&&W.contains(a)?['data-k','data-s','data-d','data-ii','data-pl','data-o','data-f','data-m','data-t'].filter(function(n){return a.hasAttribute(n)}).map(function(n){return '['+n+'="'+a.getAttribute(n)+'"]'}).join(''):'',auf=W.querySelector('.kop'),offen=auf&&auf.open;
  var Z=zeilen(),au=['a','v'].filter(function(s){return AUTO[X(s).f]}).map(function(s){return '<li><b>'+esc(wer(s))+':</b> '+AUTO[X(s).f]+'</li>'}).join('');
  W.innerHTML='<div class="kkt"><div class="tz" role="group" aria-label="Art des Kampfs"><button type="button" data-m="r" aria-pressed="'+(K.m==='r')+'">Raumkampf</button><button type="button" data-m="b" aria-pressed="'+(K.m==='b')+'">Bodenkampf</button></div><span><button type="button" class="btn" data-t="tausch">Seiten tauschen</button><button type="button" class="btn" data-t="leer">Zurücksetzen</button></span></div>'+
   '<div class="kg"><div class="kl"><div class="kfs">'+kopf('a')+kopf('v')+'</div>'+Z.map(function(L,i){return (i?'<p class="kor">Angreifer im Orbit, für das Bombardement</p>':'')+L.map(function(k){return '<div class="kr">'+knopf('a',k)+'<div class="ke"><i class="sy sy-'+NAME[k][1]+'" aria-hidden="true"></i><span>'+NAME[k][0]+'</span></div>'+knopf('v',k)+'</div>'}).join('')}).join('')+'</div>'+
   '<div class="kb"><div class="krb"></div><div class="krd"></div></div></div>'+
   '<details class="kop"'+(offen?' open':'')+'><summary>Technologien und Boni</summary><div class="kexs">'+extras('a')+extras('v')+'</div></details>'+
   (au?'<div class="kau"><b>Schon eingerechnet</b><ul>'+au+'</ul></div>':'');
  if(m){var n=W.querySelector(m);if(n&&n.disabled)n=n.parentNode.querySelector('button:not(:disabled)');if(n)n.focus({preventScroll:true})}
  ergebnis()}
 function neu(){sichern();male2()}
 W.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var d=b.dataset,x=d.s&&X(d.s);
  if(d.k)x.u[d.k]=Math.max(0,Math.min(MAX[d.k],(x.u[d.k]||0)+ +d.d));
  else if(d.ii)x.s[d.ii]=!x.s[d.ii];
  else if(d.pl){if(d.pl==='eg')x.o.eg=(x.o.eg||0)+ +d.d;else x[d.pl]=(x[d.pl]||0)+ +d.d}
  else if(d.m)K.m=d.m;
  else if(d.t==='tausch'){var t=K[K.m].a;K[K.m].a=K[K.m].v;K[K.m].v=t}
  else if(d.t==='leer')['a','v'].forEach(function(s){K[K.m][s]=leer(X(s).f)});
  else return;neu()});
 W.addEventListener('change',function(e){var d=e.target.dataset;if(d.f)X(d.f).f=e.target.value;else if(d.o)X(d.s).o[d.o]=e.target.checked;else return;neu()});
 D.addEventListener('click',function(e){var a=e.target.closest('a[data-kampf]');if(a){K.m=a.dataset.kampf;neu()}});
 if('IntersectionObserver' in window)new IntersectionObserver(function(e){D.body.classList.toggle('kampfda',e[e.length-1].isIntersecting)}).observe(W);
 male2()})();

/* ---------- Technologieplaner: kürzester Weg zu den gewählten Zielen ----------
   Farben b g y r. Eine Technologie mit Farbe zählt für ihre Farbe, Einheiten-Aufwertungen zählen für keine.
   C: {f Fraktion, hat[], ziel[], pl{b,g,y,r} Technologie-Planeten, syn, vor[] bevorzugte Zwischenschritte} */
var TECHWEG=(function(){var Q=window.TI4TECH;if(!Q)return null;
 function alle(f){var e=f&&Q.f[f]?Q.f[f].t:[],weg={};e.forEach(function(t){if(t[4])weg[t[4]]=1});
  return Q.a.filter(function(t){return !weg[t[0]]}).map(function(t){return {k:t[0],n:t[1],c:t[2],v:t[3],w:t[4]}}).concat(e.map(function(t){return {k:t[0],n:t[1],c:t[2],v:t[3],w:1,eigen:true}}))}
 /* Geht t mit den vorhandenen Farben? Gibt zurück, was dafür genutzt wird, sonst null */
 function geht(t,z,C,syn,frei){var F4='bgyr'.split(''),b={},best=null;F4.forEach(function(c){b[c]=t.v.split(c).length-1});
  /* alle Verteilungen der Technologie-Planeten probieren: möglichst wenige erschöpfen, dann möglichst wenig Fähigkeiten nutzen */
  (function probe(i,pl,n){if(i<4){for(var x=0;x<=Math.min(b[F4[i]],C.pl[F4[i]]||0);x++){pl[F4[i]]=x;probe(i+1,pl,n+x)}pl[F4[i]]=0;return}
   var fehlt={},rest={},offen=0,s=0;F4.forEach(function(c){var m=b[c]-pl[c];fehlt[c]=Math.max(0,m-z[c]);rest[c]=Math.max(0,z[c]-m)});
   if(syn)[[syn[0],syn[1]],[syn[1],syn[0]]].forEach(function(p){var x=Math.min(fehlt[p[0]],rest[p[1]]);fehlt[p[0]]-=x;s+=x});
   F4.forEach(function(c){offen+=fehlt[c]});if(offen>frei)return;
   if(!best||n<best.n||(n===best.n&&offen<best.frei)){best={n:n,pl:{},syn:s,frei:offen};F4.forEach(function(c){if(pl[c])best.pl[c]=pl[c]})}})(0,{},0);
  return best}
 function plane(C){var T=alle(C.f),M={},hat={},z0={b:0,g:0,y:0,r:0},F=C.f&&Q.f[C.f],syn=C.syn&&F?F.y||'':'',pfad=F?F.p:[];T.forEach(function(t){M[t.k]=t});
  C.hat.forEach(function(k){var t=M[k];if(t&&!hat[k]){hat[k]=1;if(t.c)z0[t.c]++}});
  var ziel=C.ziel.filter(function(k){return M[k]&&!hat[k]});if(!ziel.length)return {s:[]};
  function rang(t){var i=(C.vor||[]).indexOf(t.k),p=pfad.indexOf(t.k);return (i>-1?1000-i:0)+(p>-1?100-p:0)+t.w*10-t.v.length}
  var fuell={};'bgyr'.split('').forEach(function(c){fuell[c]=T.filter(function(t){return t.c===c&&ziel.indexOf(t.k)<0&&!hat[t.k]}).sort(function(a,b){return rang(b)-rang(a)})});
  function lauf(x,ki){var z={},h={},o=[],q={b:x[0],g:x[1],y:x[2],r:x[3]},off=ziel.slice(),wert=0;for(var c in z0)z[c]=z0[c];for(var k in hat)h[k]=1;
   function frei(t){return C.f==='jolnar'&&t.c?1:!t.c&&h.aidev?1:0}
   function nimm(t,wie,art,andere){h[t.k]=1;if(t.c)z[t.c]++;o.push({t:t,wie:wie,ziel:art,andere:andere||[],womit:wie.frei?(t.c?'analytical':'aidev'):''})}
   while(off.length){var i,w=null;for(i=0;i<off.length;i++){w=geht(M[off[i]],z,C,syn,frei(M[off[i]]));if(w)break}
    if(w){nimm(M[off[i]],w,true);off.splice(i,1);continue}
    var beste=null;'bgyr'.split('').forEach(function(c){if(!q[c])return;var L=fuell[c].filter(function(t){return !h[t.k]&&geht(t,z,C,syn,frei(t))});if(!L.length)return;if(ki&&c==='r'&&!h.aidev&&fuell.r.some(function(t){return t.k==='aidev'})){L=L.filter(function(t){return t.k==='aidev'}).concat(L.filter(function(t){return t.k!=='aidev'}))}
     if(!beste||(ki&&L[0].k==='aidev')||(!(ki&&beste[0].k==='aidev')&&rang(L[0])>rang(beste[0])))beste=L});
    if(!beste)return null;var t=beste[0];q[t.c]--;wert+=rang(t);nimm(t,geht(t,z,C,syn,frei(t)),false,ki&&t.k==='aidev'?[]:beste.slice(1).filter(function(a){return a.c===t.c}))}
   if(q.b+q.g+q.y+q.r)return null;return {s:o,wert:wert}}
  for(var n=0;n<=12;n++){var best=null;for(var b=0;b<=n;b++)for(var g=0;b+g<=n;g++)for(var y=0;b+g+y<=n;y++)[false,true].forEach(function(ki){var r=n-b-g-y;if(ki&&!r)return;var e=lauf([b,g,y,r],ki);if(e&&(!best||e.wert>best.wert))best=e});if(best)return best}
  return null}
 return {plane:plane,alle:alle,geht:geht}})();
window.TI4TECHWEG=TECHWEG;
(function(){var W=D.getElementById('techplan');if(!W||!TECHWEG)return;
 var LS='ti4techplan',Q=window.TI4TECH,FN={b:'Blau',g:'Grün',y:'Gelb',r:'Rot'},FA={b:'blauer',g:'grüner',y:'gelber',r:'roter'},P=null,art='ziel';
 function start(f){return f&&Q.f[f]?Q.f[f].s.slice():[]}
 function neu(f){return {f:f,hat:start(f),ziel:[],pl:{b:0,g:0,y:0,r:0},syn:false,vor:[]}}
 try{P=JSON.parse(localStorage.getItem(LS)||'null');if(!P||!Array.isArray(P.hat)||!Array.isArray(P.ziel)||!Array.isArray(P.vor)||!P.pl||(P.f&&!Q.f[P.f]))P=null}catch(e){}
 if(!P){var f0='';try{var T0=JSON.parse(localStorage.getItem('ti4partie')||'null');if(T0&&T0.s&&Q.f[T0.s[0].f])f0=T0.s[0].f}catch(e){}P=neu(f0)}
 function sichern(){try{localStorage.setItem(LS,JSON.stringify(P))}catch(e){}}
 function sym(v){return v.split('').map(function(c){return '<i class="sy sy-'+'t'+c+'" aria-hidden="true"></i>'}).join('')}
 function vorText(v){if(!v)return 'keine Voraussetzung';var o=[];'bgyr'.split('').forEach(function(c){var n=v.split(c).length-1;if(n)o.push(n+'× '+FN[c])});return 'braucht '+o.join(', ')}
 function link(t){return t.eigen?'#'+P.f+'-ft':'#tech-'+t.k}
 function kachel(t,nr){var hat=P.hat.indexOf(t.k)>-1,z=P.ziel.indexOf(t.k)>-1&&!hat,n=nr[t.k];
  return '<button type="button" class="wgk'+(hat?' hat':'')+(z?' ziel':'')+(n?' weg':'')+'" data-k="'+t.k+'" style="--fc:var(--f'+(t.c||'x')+')" aria-pressed="'+(art==='ziel'?z:hat)+'" aria-label="'+esc(t.n)+', '+vorText(t.v)+(hat?', schon erforscht':'')+(z?', Ziel':'')+(n?', Schritt '+n:'')+'"><b>'+esc(t.n)+'</b><span>'+sym(t.v)+'</span>'+(n?'<em>'+n+'</em>':hat?'<em class="ok"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></em>':'')+'</button>'}
 function wie(s){var w=s.wie,o=[];if(s.t.v)'bgyr'.split('').forEach(function(c){if(w.pl[c])o.push(w.pl[c]>1?w.pl[c]+' Technologie-Planeten ('+FN[c]+') erschöpfen':FA[c]+' Technologie-Planet erschöpfen')});
  if(w.syn)o.push('Quantensprung: '+FN[Q.f[P.f].y[0]]+' und '+FN[Q.f[P.f].y[1]]+' zählen füreinander');
  if(s.womit==='aidev')o.push('AI Development Algorithm erschöpfen, ersetzt 1 Voraussetzung');
  if(s.womit==='analytical')o.push('Analytical ersetzt 1 Voraussetzung');
  return o.map(function(x){return x.charAt(0).toUpperCase()+x.slice(1)}).join('. ')}
 function name(k){var t=TECHWEG.alle(P.f).filter(function(t){return t.k===k})[0];return t?t.n:''}
 function plan(E){if(P.f==='nekro')return '<p class="wgt">Das Nekro-Virus forscht nicht</p><p>Du bekommst Technologien nur über deine Fähigkeiten von anderen. Voraussetzungen spielen für dich keine Rolle.</p>';
  var pf=P.f?Q.f[P.f].p:[],off=P.ziel.filter(function(k){return P.hat.indexOf(k)<0}),hin='';
  if(P.f&&Q.f[P.f].w&&P.hat.length<(/^2 /.test(Q.f[P.f].w)||/2×/.test(Q.f[P.f].w)?2:1))hin='<p class="wgh"><b>Start nach Wahl:</b> '+esc(Q.f[P.f].w)+'. '+(art==='hat'?'Tippe sie jetzt an.':'<button type="button" class="wgl" data-t="start">Jetzt eintragen</button>')+'</p>';
  if(!off.length)return hin+'<p class="wgt">'+(P.ziel.length?'Alle Ziele erreicht':'Wähle ein Ziel')+'</p><p>Tippe auf eine Technologie, die du haben willst. Du kannst auch mehrere wählen.</p>'+(pf.length?'<button type="button" class="btn" data-t="pfad">Empfohlenen Weg laden</button>':'');
  if(!E)return hin+'<p class="wgt">Dafür finde ich keinen Weg</p>';
  var n=E.s.length;return hin+'<p class="wgt" role="status">'+(n===1?'1 Forschung':n+' Forschungen')+' bis '+(off.length===1?esc(name(off[0])):off.length+' Ziele')+'</p><ol class="wgs">'+E.s.map(function(s,i){var w=wie(s);
   return '<li style="--fc:var(--f'+(s.t.c||'x')+')"'+(s.ziel?' class="ziel"':'')+'><em>'+(i+1)+'</em><div><a href="'+link(s.t)+'">'+esc(s.t.n)+'</a><span class="wgv">'+(s.t.v?sym(s.t.v):'')+'</span>'+(w?'<small>'+w+'</small>':'')+
    (s.andere.length?'<small class="wga"><span>oder</span>'+s.andere.slice(0,3).map(function(a){return '<button type="button" class="wgl" data-a="'+a.k+'">'+esc(a.n)+'</button>'}).join('')+'</small>':'')+'</div><button type="button" class="wgx" data-h="'+s.t.k+'" aria-label="'+esc(s.t.n)+' ist erforscht">Erforscht</button></li>'}).join('')+'</ol>'}
 function zeig(){var a=D.activeElement,m=a&&W.contains(a)?['data-k','data-c','data-d','data-m','data-t','data-f','data-s'].filter(function(n){return a.hasAttribute(n)}).map(function(n){return '['+n+'="'+a.getAttribute(n)+'"]'}).join(''):'';
  var L=TECHWEG.alle(P.f),E=P.f==='nekro'?null:TECHWEG.plane(P),nr={},x=P.f&&FI[P.f],F0=P.f&&Q.f[P.f];if(E)E.s.forEach(function(s,i){nr[s.t.k]=i+1});
  function gr(t,A,c){return A.length?'<div class="wgg'+(c?' f'+c:'')+'"'+(c?' style="--fc:var(--f'+c+')"':'')+'><h3>'+t+'</h3><div>'+A.map(function(q){return kachel(q,nr)}).join('')+'</div></div>':''}
  W.innerHTML='<div class="wgo"><label class="wgf"><span class="kfb'+(x&&hatBild(P.f,'held')?' bi-'+P.f+'-held':'')+'" aria-hidden="true">'+(x&&!hatBild(P.f,'held')?x.code:'')+'</span><span><b>Fraktion</b><select data-f="1"><option value="">Ohne Fraktion</option>'+F.slice().sort(function(a,b){return a.name.localeCompare(b.name,'de')}).map(function(f){return '<option value="'+f.id+'"'+(f.id===P.f?' selected':'')+'>'+esc(f.name)+'</option>'}).join('')+'</select></span></label>'+
   '<fieldset class="wgp"><legend>Deine Technologie-Planeten</legend><div>'+'bgyr'.split('').map(function(c){var n=P.pl[c]||0;return '<span><button type="button" data-c="'+c+'" data-d="-1" aria-label="'+FN[c]+': 1 weniger"'+(n?'':' disabled')+'>−</button><i class="sy sy-'+'t'+c+'" aria-hidden="true"></i><output aria-label="'+FN[c]+'">'+n+'</output><button type="button" data-c="'+c+'" data-d="1" aria-label="'+FN[c]+': 1 mehr"'+(n>2?' disabled':'')+'>+</button></span>'}).join('')+'</div></fieldset></div>'+
   (F0&&F0.y?'<label class="wgq"><input type="checkbox" data-s="1"'+(P.syn?' checked':'')+'><span>Quantensprung freigeschaltet: '+FN[F0.y[0]]+' und '+FN[F0.y[1]]+' zählen füreinander</span></label>':'')+
   '<div class="wgr"><div class="wgb"><div class="wgm"><div class="tz" role="group" aria-label="Was bedeutet ein Tipp auf eine Technologie?"><button type="button" data-m="ziel" aria-pressed="'+(art==='ziel')+'">Ziele wählen</button><button type="button" data-m="hat" aria-pressed="'+(art==='hat')+'">Schon erforscht</button></div><button type="button" class="btn" data-t="leer">Zurücksetzen</button></div>'+
   '<div class="wgc">'+'bgyr'.split('').map(function(c){return gr('<i class="sy sy-'+'t'+c+'" aria-hidden="true"></i>'+FN[c],L.filter(function(t){return t.c===c&&!t.eigen}).sort(function(a,b){return a.v.length-b.v.length}),c)}).join('')+'</div>'+gr('Einheiten-Aufwertungen',L.filter(function(t){return !t.c}))+gr('Eigene Technologien',L.filter(function(t){return t.eigen&&t.c}))+'</div>'+
   '<div class="wge">'+plan(E)+'</div></div>';
  if(m){var n=W.querySelector(m);if(n&&n.disabled)n=n.parentNode.querySelector('button:not(:disabled)');if(n)n.focus({preventScroll:true})}}
 function fertig(){sichern();zeig()}
 function um(A,k){var i=A.indexOf(k);if(i<0)A.push(k);else A.splice(i,1)}
 function pfad(){P.ziel=Q.f[P.f].p.filter(function(k){return P.hat.indexOf(k)<0})}
 W.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var d=b.dataset;
  if(d.k){if(art==='ziel'){if(P.hat.indexOf(d.k)>-1)return;um(P.ziel,d.k)}else{um(P.hat,d.k);P.ziel=P.ziel.filter(function(k){return P.hat.indexOf(k)<0})}}
  else if(d.c)P.pl[d.c]=Math.max(0,Math.min(3,(P.pl[d.c]||0)+ +d.d));
  else if(d.m)art=d.m;else if(d.a){P.vor=P.vor.filter(function(k){return k!==d.a});P.vor.unshift(d.a)}
  else if(d.h){if(P.hat.indexOf(d.h)<0)P.hat.push(d.h);P.ziel=P.ziel.filter(function(k){return k!==d.h})}
  else if(d.t==='pfad')pfad();else if(d.t==='start')art='hat';else if(d.t==='leer'){P=neu(P.f);art='ziel'}else return;fertig()});
 W.addEventListener('change',function(e){var d=e.target.dataset;if(d.f){var pl=P.pl;P=neu(e.target.value);P.pl=pl;art='ziel'}else if(d.s)P.syn=e.target.checked;else return;fertig()});
 D.addEventListener('click',function(e){var a=e.target.closest('a[data-plan]');if(!a)return;if(P.f!==a.dataset.plan){P=neu(a.dataset.plan);if(P.f!=='nekro')pfad()}art='ziel';fertig()});
 [].forEach.call(D.querySelectorAll('.fpage'),function(s){var w=s.querySelector('.path'),f=s.dataset.fid;if(!w||f==='nekro')return;var p=D.createElement('p');p.className='klk';p.innerHTML='<a class="btn" href="#ztp" data-plan="'+f+'">Im Technologieplaner öffnen</a>';w.parentNode.appendChild(p)});
 if('IntersectionObserver' in window)new IntersectionObserver(function(e){D.body.classList.toggle('planda',e[e.length-1].isIntersecting)}).observe(W);
 zeig()})();

/* ---------- Fraktionsseiten: Gegner antippen, Checkliste abhaken ---------- */
(function(){var O=window.TI4OPP,PA=window.TI4PAIR,AD=window.TI4ADV,VK=window.TI4VK||{},LS='ti4haken',H={};
 try{H=JSON.parse(localStorage.getItem(LS)||'{}')||{}}catch(e){}
 function paar(a,b){return PA[a+'|'+b]||PA[b+'|'+a]}
 function partie(f){try{var d=JSON.parse(localStorage.getItem('ti4partie')||'null'),s=(d&&d.s||[]).map(function(x){return x.f});return s.indexOf(f)>-1?s.filter(function(x){return x&&x!==f}):[]}catch(e){return[]}}
 function wappen(id){return '<span class="fi mpw'+(hatBild(id,'wappen')?' wp bi-'+id+'-wappen':'')+'" style="--fc:'+FI[id].c+'" aria-hidden="true">'+(hatBild(id,'wappen')?'':FI[id].code)+'</span>'}
 function knopf(f,id){return '<button type="button" data-id="'+id+'" aria-pressed="false"'+(paar(f,id)?' class="duell"':'')+'>'+wappen(id)+'<span>'+esc(O[id].n)+'</span></button>'}
 function fuellen(W){var f=W.dataset.fid,alle=Object.keys(O).filter(function(x){return x!==f&&FI[x]}).sort(function(a,b){return O[a].n.localeCompare(O[b].n,'de')}),am=partie(f),rest=alle.filter(function(x){return am.indexOf(x)<0});
  W.innerHTML='<p class="mpt">Tippe auf deinen Gegner. Ein goldener Punkt heißt: Hier gibt es einen Hinweis genau für euer Duell.</p>'+
   (am.length?'<h3 class="uet">In deiner Partie</h3><div class="mpg">'+am.map(function(x){return knopf(f,x)}).join('')+'</div><h3 class="uet">Alle anderen</h3>':'')+
   '<div class="mpg">'+rest.map(function(x){return knopf(f,x)}).join('')+'</div><div class="mpo" aria-live="polite"></div>';
  zeig(W,am[0]||alle.filter(function(x){return paar(f,x)})[0]||alle[0]);
  W.addEventListener('click',function(e){var b=e.target.closest('.mpg button');if(!b)return;zeig(W,b.dataset.id);var o=W.querySelector('.mpo'),r=o.getBoundingClientRect();
   if(r.top+140>innerHeight||r.top<0)o.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})})}
 function zeig(W,id){var f=W.dataset.fid,o=O[id],p=paar(f,id);
  [].forEach.call(W.querySelectorAll('.mpg button'),function(b){b.setAttribute('aria-pressed',b.dataset.id===id?'true':'false')});
  W.querySelector('.mpo').innerHTML='<article style="--fc:'+FI[id].c+'"><div class="mpb'+(hatBild(id,'held')?' bi-'+id+'-held':'')+'" aria-hidden="true"></div><div class="mpx"><h3>'+esc(FI[id].name)+'</h3>'+
   '<p class="mpd">'+esc(p||AD[o.typ])+'</p><dl><div><dt>Das kann dir passieren</dt><dd>'+esc(o.threat)+'.</dd></div><div><dt>So schützt du dich</dt><dd>'+esc(o.counter)+'.</dd></div>'+
   '<div><dt>Darüber könnt ihr verhandeln</dt><dd>'+esc(o.wants)+'.</dd></div>'+(VK[id]?'<div><dt>Das bringt dir die Vertragskarte</dt><dd>'+esc(VK[id])+'</dd></div>':'')+'</dl><p class="mpl"><a href="#'+id+'">Zur Fraktionsseite</a></p></div></article>'}
 /* Erst füllen, wenn die Seite offen ist: 30 Seiten mit je 29 Wappen wären sonst sofort im Speicher */
 function offen(){setTimeout(function(){var s=D.querySelector('.page.on.fpage'),w=s&&s.querySelector('.mpick');if(w&&!w.firstChild)fuellen(w)},0)}
 addEventListener('hashchange',offen);offen();
 /* Checkliste */
 function speichern(){try{localStorage.setItem(LS,JSON.stringify(H))}catch(e){}}
 [].forEach.call(D.querySelectorAll('.ckg'),function(g){var f=g.dataset.fid,I=[].slice.call(g.querySelectorAll('input')),fuss=D.createElement('p');fuss.className='ckf';fuss.innerHTML='<span></span><button type="button" class="btn">Haken entfernen</button>';
  function stand(){var n=I.filter(function(x){return x.checked}).length;fuss.firstChild.textContent=n?n+' von '+I.length+' erledigt':'Haken bleiben auf diesem Gerät gespeichert.';fuss.lastChild.hidden=!n}
  I.forEach(function(x){x.checked=(H[f]||[]).indexOf(+x.dataset.n)>-1});stand();g.parentNode.insertBefore(fuss,g.nextSibling);
  function merken(){var a=I.filter(function(x){return x.checked}).map(function(x){return +x.dataset.n});if(a.length)H[f]=a;else delete H[f];speichern();stand()}
  g.addEventListener('change',merken);fuss.lastChild.addEventListener('click',function(){I.forEach(function(x){x.checked=false});merken();I[0].focus({preventScroll:true})})})})();

/* ---------- Spieltisch: Sitzordnung, Rundenbegleiter, Nachbarn ---------- */
(function(){var W=D.getElementById('tisch'),R=D.getElementById('runde'),N=D.getElementById('nOut'),SW=D.getElementById('spWahl');if(!W||!R||!N)return;
 var LS='ti4partie',O=window.TI4OPP,PA=window.TI4PAIR,AD=window.TI4ADV,SE=window.TI4SELF,TY=window.TI4TYP;
 function leer(n){var a=[];for(var i=0;i<n;i++)a.push({f:'',p:0});return a}
 function neu(){return {n:6,s:leer(6),r:1,p:0,c:[],sp:-1,z:10,m:false,an:false,los:false,sk:[],us:[],pa:[],zug:'',sek:0,tg:[],nul:'',ho:[],ab:{nr:1,v:{}},h:[]}}
 var T=neu(),platz=-1,filter='',alle=false,sicher=false;
 function gut(d){return d&&d.n>=3&&d.n<=8&&Array.isArray(d.s)&&d.s.length===d.n&&d.s.every(function(x){return x&&(x.f===''||FI[x.f])})}
 try{var d=JSON.parse(localStorage.getItem(LS)||'null');if(gut(d)){for(var k in d)T[k]=d[k]}
  else{/* Auswahl aus früheren Versionen übernehmen */var a=JSON.parse(localStorage.getItem('ti4tisch')||'null');if(a&&a.sel&&a.sel.length){var L=a.sel.filter(function(x){return FI[x]}).slice(0,8);T.n=Math.max(3,L.length);T.s=leer(T.n);L.forEach(function(x,i){T.s[i].f=x});T.an=!!a.on}}}catch(e){}
 ['c','sk','us','pa','tg','ho','h'].forEach(function(k){if(!Array.isArray(T[k]))T[k]=[]});if(!T.ab||!T.ab.v)T.ab={nr:1,v:{}};
 function sichern(){try{localStorage.setItem(LS,JSON.stringify(T))}catch(e){}}
 function da(){return T.s.filter(function(x){return x.f})}
 function kurz(id){return id==='crimson'?'Rebellion':id==='bastion'?'Bastion':O[id]?O[id].n:FI[id].name}
 function pic(id,c){return hatBild(id,'held')?'<span class="'+c+' bi-'+id+'-held" aria-hidden="true"></span>':'<span class="'+c+'" aria-hidden="true">'+FI[id].code+'</span>'}
 var PH=[
  {n:'Strategiephase',k:'Strategie',t:'Strategiekarten wählen',l:function(){return ['Der Sprecher wählt zuerst, dann reihum im Uhrzeigersinn.',proK()>1?'Zu dritt oder viert nimmt jeder 2 Strategiekarten, in zwei Runden.':'Jeder nimmt 1 Strategiekarte.','Auf jede übrige Karte kommt 1 Handelsware.',proK()>1?'Zugreihenfolge festlegen: Bei zwei Karten zählt die niedrigere Zahl.':'Zugreihenfolge festlegen: niedrigste Zahl zuerst.']}},
  {n:'Aktionsphase',k:'Aktion',t:'Reihum je 1 Aktion, bis alle gepasst haben',l:function(){return ['Reihum genau eine Aktion: Taktik, Strategie oder Material („AKTION:“).','Bei jeder Strategieaktion fragen: Wer nutzt die Sekundärfähigkeit?','Passen geht erst, wenn die eigene Strategiekarte benutzt ist.','Alle haben gepasst.']}},
  {n:'Statusphase',k:'Status',t:'Werten und aufräumen',l:function(){return ['Aufträge werten, in Initiativreihenfolge: je höchstens 1 öffentlichen und 1 geheimen.','Der Sprecher deckt einen öffentlichen Auftrag auf.','Jeder zieht 1 Aktionskarte.','Kommandomarker vom Spielplan zurücknehmen.','2 Kommandomarker erhalten und alle neu verteilen.','Karten bereit machen.','Einheiten reparieren.','Strategiekarten zurücklegen.']}},
  {n:'Agendaphase',k:'Agenda',t:'Zwei Abstimmungen',l:function(){return ['Erste Agenda aufdecken, vorlesen und abstimmen. Der Sprecher stimmt zuletzt.','Ergebnis abhandeln.','Zweite Agenda aufdecken, vorlesen und abstimmen.','Ergebnis abhandeln, danach alle Planeten bereit machen.']}}];
 var SB=[].map.call(D.querySelectorAll('.sbild img[src*="runde-"], #zst1 ~ .sbild img'),function(x){return x.getAttribute('src')}).slice(0,4);

 /* --- Tisch --- */
 function tisch(){var n=T.n,h='<div class="tk"><span id="tkL">Spieler</span><div class="tz" role="group" aria-labelledby="tkL">';
  for(var i=3;i<=8;i++)h+='<button type="button" data-n="'+i+'" aria-pressed="'+(i===n)+'">'+i+'</button>';
  h+='</div></div><div class="tw"><div class="tt0" data-anz="'+n+'"><div class="tm"><div><small>'+(T.los?'Runde '+T.r:da().length<n?(da().length?da().length+' von '+n+' gewählt':'Plätze antippen'):'Alle sitzen')+'</small><b>'+(T.los?PH[T.p].n:da().length<n?'Wer sitzt wo?':'Bereit')+'</b></div></div>';
  T.s.forEach(function(x,i){var w=(90+i*360/n)*Math.PI/180,l=50+39*Math.cos(w),t=50+37*Math.sin(w),nb=i===1||i===n-1;
   h+='<button type="button" class="tps'+(x.f?'':' leer')+(i===platz?' an':'')+(i===0?' ich':nb?' nb':'')+'" data-i="'+i+'" style="left:'+l.toFixed(2)+'%;top:'+t.toFixed(2)+'%;--cc:'+(x.f?FI[x.f].c:'#8fa3d8')+'" aria-label="'+(i===0?'Dein Platz':'Platz '+(i+1))+(nb?', Nachbar':'')+': '+(x.f?esc(FI[x.f].name)+(T.los?', '+x.p+' Punkte':''):'frei')+'">'+
    (x.f?pic(x.f,'tsb'):'<span class="tsb" aria-hidden="true">+</span>')+(x.f?badge(FI[x.f]):'')+(T.los&&x.f?'<span class="tsp">'+x.p+'</span>':'')+(T.sp===i?'<span class="tss" title="Sprecher"><i class="sy sy-sprecher"></i></span>':'')+'<span class="tsn">'+(x.f?esc(kurz(x.f)):i===0?'Du':'Frei')+'</span>'+(i===0&&x.f?'<span class="tsd">Du</span>':'')+'</button>'});
  h+='</div><div class="tp'+(platz>-1?' auf':'')+'" id="tpick">'+wahl()+'</div></div>';
  h+='<div class="tbar">'+(T.los?'<a class="btn" href="#zdr">Zum Rundenbegleiter</a>':'<button type="button" class="btn tgo" data-t="los"'+(da().length<2?' disabled':'')+'>Partie starten</button>')+
   '<button type="button" class="btn" data-t="misch"'+(da().length<2?' disabled':'')+'>Plätze mischen</button><button type="button" class="btn" data-t="neu"'+(da().length?'':' disabled')+'>'+(sicher?'Wirklich alles löschen?':'Neue Partie')+'</button></div>'+
   '<label class="tsw"><input type="checkbox"'+(T.an?' checked':'')+(da().length?'':' disabled')+'><span>Im Menü nur unsere Fraktionen zeigen</span></label>';
  W.innerHTML=h}
 function wahl(){if(platz<0){var m=T.s[0].f,na=m?[1,T.n-1].filter(function(i){return T.s[i].f}):[];
   if(na.length)return '<b class="tpt">Deine Nachbarn</b>'+na.map(function(i){var id=T.s[i].f;return '<a class="tpm" href="#zd2" style="--cc:'+FI[id].c+'">'+pic(id,'tpb')+'<span><b>'+esc(kurz(id))+'</b><small>'+(i===1?'links':'rechts')+' von dir</small>'+esc(O[id].threat)+'</span></a>'}).join('')+'<p class="tph">Tippe einen Platz an, um die Fraktion zu ändern.</p>';
   return '<p class="tph">'+(da().length?'Tippe einen Platz an, um die Fraktion zu ändern.':'')+'</p>'+(da().length?'':'<ol class="tph3"><li><b>Setz dich</b>Tippe den Platz ganz unten an und wähle deine Fraktion.</li><li><b>Setz deine Nachbarn</b>Sie sitzen links und rechts von dir. Hier steht dann, was dir von ihnen droht.</li><li><b>Startet die Partie</b>Der Rundenbegleiter führt euch durch jede Phase und zählt die Siegpunkte.</li></ol>')}
  var x=T.s[platz],q=norm(filter.trim()),L=F.slice().sort(function(a,b){return kurz(a.id).localeCompare(kurz(b.id),'de')}).filter(function(f){return !q||norm(f.name+' '+f.id+' '+kurz(f.id)+' '+f.tags.join(' ')).indexOf(q)>-1});
  return '<div class="tpk"><b>'+(platz===0?'Deine Fraktion':'Platz '+(platz+1)+(platz===1?' · links von dir':platz===T.n-1?' · rechts von dir':''))+'</b>'+(x.f?'<button type="button" data-t="raus">Platz leeren</button>':'')+'<button type="button" data-t="fertig">Fertig</button></div>'+
   '<input type="search" class="tpq" placeholder="Fraktion suchen" aria-label="Fraktion suchen" value="'+esc(filter)+'"><div class="tpl">'+(L.length?L.map(function(f){var i=T.s.map(function(y){return y.f}).indexOf(f.id);
    return '<button type="button" data-f="'+f.id+'" style="--cc:'+f.c+'" class="'+(i===platz?'an':i>-1?'weg':'')+'" aria-pressed="'+(i===platz)+'">'+pic(f.id,'tpb')+'<span>'+esc(kurz(f.id))+(i>-1&&i!==platz?'<small>sitzt schon</small>':'')+'</span></button>'}).join(''):'<p class="hint">Keine Fraktion gefunden.</p>')+'</div>'}
 function pick(){var p=D.getElementById('tpick');p.classList.toggle('auf',platz>-1);p.innerHTML=wahl()}
 function oeffne(i){platz=i;filter='';tisch();var b=W.querySelector('.tps[data-i="'+i+'"]');if(b)b.focus({preventScroll:true});
  if(matchMedia('(max-width:900px)').matches){var y=W.querySelector('.tt0').getBoundingClientRect().top;scrollTo({top:y+scrollY-64,behavior:'smooth'})}}
 function schliesse(){var i=platz;platz=-1;filter='';tisch();var b=W.querySelector('.tps[data-i="'+i+'"]');if(b)b.focus({preventScroll:true})}

 /* --- Rundenbegleiter --- */
 var SKN=['Führungsstärke','Diplomatie','Politik','Infrastruktur','Handel','Kriegsführung','Technologie','Imperium'],SKI=['leadership','diplomacy','politics','construction','trade','warfare','technology','imperial'],
  SKC=['#ff6b6b','#ff9f43','#e8c43a','#3fcf7f','#4fe0a0','#4aa8ff','#7d97ff','#c9a2ff'],
  AUF=[].map.call(D.querySelectorAll('.tcard[id^="pa-"]'),function(k){return {id:k.id,n:k.querySelector('h3').textContent.trim(),t:k.querySelector('.rule').textContent.trim(),p:/STUFE II\b/i.test(k.querySelector('.tag').textContent)?2:1}}),AI={},UN=[],wach=null;
 AUF.forEach(function(a){AI[a.id]=a});
 function sitz(id){for(var i=0;i<T.s.length;i++)if(T.s[i].f===id)return i;return -1}
 function ids(){return da().map(function(x){return x.f})}
 function proK(){return da().length<=4?2:1}
 function rum(i){/* im Uhrzeigersinn ab Platz i */var o=[];for(var k=0;k<T.n;k++){var f=T.s[(i+k)%T.n].f;if(f)o.push(f)}return o}
 function karten(id){return [0,1,2,3,4,5,6,7].filter(function(k){return id&&T.sk[k]===id})}
 function hatSp(){return T.sp>-1&&T.s[T.sp]&&T.s[T.sp].f}
 function waehlt(){if(!hatSp())return '';var L=rum(T.sp);for(var r=0;r<proK();r++)for(var i=0;i<L.length;i++)if(karten(L[i]).length<=r)return L[i];return ''}
 function verteilt(){return ids().every(function(f){return karten(f).length>=proK()})}
 function nul(){return T.nul&&sitz(T.nul)>-1?T.nul:sitz('naalu')>-1?'naalu':''}
 function ini(id){var k=karten(id);return id===nul()?0:k.length?k[0]+1:99}
 function folge(){return rum(0).sort(function(a,b){return ini(a)-ini(b)})}
 function amZug(){var L=folge().filter(function(f){return T.pa.indexOf(f)<0});return L.indexOf(T.zug)>-1?T.zug:L[0]||''}
 function naechster(id){var L=folge(),i=L.indexOf(id);for(var k=1;k<=L.length;k++){var f=L[(i+k)%L.length];if(T.pa.indexOf(f)<0)return f}return ''}
 function ware(k){return T.tg[k]||0}
 function pkt(id,d){var x=T.s[sitz(id)];if(x)x.p=Math.max(0,Math.min(20,x.p+d))}
 function putz(){/* nur, was zu den Fraktionen am Tisch gehört */var L=ids(),da1=function(f){return L.indexOf(f)>-1};for(var k=0;k<8;k++)if(T.sk[k]&&!da1(T.sk[k])){T.sk[k]='';T.us[k]=0}T.pa=T.pa.filter(da1);T.ho=T.ho.filter(function(a){return a&&AI[a.id]});T.ho.forEach(function(a){a.w=(a.w||[]).filter(da1)})}
 function sieger(){return da().filter(function(x){return x.p>=T.z}).sort(function(a,b){return ini(a.f)-ini(b.f)})}
 function kn(id,a,v,an,zu,mehr){return '<button type="button" class="rqw" data-a="'+a+'" data-v="'+esc(v)+'" style="--cc:'+FI[id].c+'"'+(an===null?'':' aria-pressed="'+!!an+'"')+(zu?' disabled':'')+'>'+badge(FI[id])+'<span>'+esc(kurz(id))+'</span>'+(mehr||'')+'</button>'}
 function sprWahl(){return '<div class="rqs">'+T.s.map(function(x,i){return x.f?kn(x.f,'spr',i,T.sp===i,T.sp===i):''}).join('')+(hatSp()?'':'<button type="button" class="rqw" data-a="los">Auslosen</button>')+'</div>'}
 function reihe(L,an){return '<ol class="rqo">'+L.map(function(f){return '<li'+(f===an?' class="an"':'')+' style="--cc:'+FI[f].c+'">'+badge(FI[f])+esc(kurz(f))+'</li>'}).join('')+'</ol>'}
 function text(k,i){var r=D.querySelectorAll('#sk-'+SKI[k]+' .rule')[i];return r?r.innerHTML:''}
 function tafel(){var w=waehlt(),fertig=hatSp()&&!w;
  var h='<p class="rqz" role="status">'+(!hatSp()?'<b>Wer ist Sprecher?</b>':w?'<b>'+esc(kurz(w))+' wählt</b>'+(proK()>1?' die '+(karten(w).length+1)+'. Karte':''):'<b>Alle Karten sind verteilt</b>')+'</p>'+(hatSp()?'':sprWahl());
  h+='<div class="rqk">'+SKN.map(function(n,k){var f=sitz(T.sk[k])>-1?T.sk[k]:'',g=f?0:ware(k)+(fertig?1:0);
   return '<button type="button" data-a="karte" data-v="'+k+'" class="'+(f?'weg':'')+'" style="--kc:'+SKC[k]+(f?';--cc:'+FI[f].c:'')+'"'+(hatSp()?'':' disabled')+' aria-label="'+(k+1)+' '+n+(f?', bei '+esc(kurz(f))+', zurücklegen':g?', '+g+(g>1?' Handelswaren':' Handelsware'):'')+'"><i class="sy sy-'+'sk'+(k+1)+'" aria-hidden="true"></i>'+(f?'<em>'+badge(FI[f])+'</em>':g?'<em class="hw"><i class="sy sy-hw" aria-hidden="true"></i>'+g+'</em>':'')+'<b>'+n+'</b></button>'}).join('')+'</div>';
  if(fertig){h+='<p class="rqh">Auf jeder übrigen Karte liegt jetzt 1 Handelsware mehr. So geht es weiter:</p>'+reihe(folge());
   if(sitz('naalu')>-1)h+='<label class="rqn"><span>Der „0“-Marker liegt bei</span><select data-a="nul">'+ids().map(function(f){return '<option value="'+f+'"'+(f===nul()?' selected':'')+'>'+esc(kurz(f))+'</option>'}).join('')+'</select></label>'}
  return h}
 function zuege(){if(!verteilt())return '<p class="rqh">Mit verteilten Strategiekarten zeigt der Begleiter hier, wer am Zug ist.</p><button type="button" class="btn" data-p="0">Karten verteilen</button>';
  var z=amZug(),L=folge(),h='';
  if(!z)h='<p class="rqz" role="status"><b>Alle haben gepasst</b></p>';
  else{var K=karten(z),of=K.filter(function(k){return !T.us[k]});
   h='<div class="rqa" style="--cc:'+FI[z].c+'">'+pic(z,'nkb')+'<div><p class="rqz" role="status"><b>'+esc(kurz(z))+'</b> am Zug</p><div class="rqs">'+K.map(function(k){return '<button type="button" class="rqw rqc" data-a="spiel" data-v="'+k+'" style="--cc:'+SKC[k]+'" aria-pressed="'+!!T.us[k]+'"><b>'+(k+1)+'</b><span>'+SKN[k]+(T.us[k]?' benutzt':' ausspielen')+'</span></button>'}).join('')+'</div></div></div>';
   if(T.sek&&T.sk[T.sek-1]===z){var q=T.sek-1,R2=rum((sitz(z)+1)%T.n).filter(function(f){return f!==z});h+='<div class="rqt" style="--cc:'+SKC[q]+'"><p><b>'+esc(kurz(z))+':</b> '+text(q,0)+'</p>'+(q===2?'<p class="rqh">Wer bekommt den Sprechermarker?</p>'+sprWahl():'')+'<p><b>Danach alle anderen, wenn sie wollen:</b> '+text(q,1)+'</p>'+reihe(R2)+'</div>'}
   h+='<div class="rqb"><button type="button" class="btn tgo" data-a="zug">Zug fertig</button><button type="button" class="btn" data-a="pass"'+(of.length?' disabled aria-describedby="rqpass"':'')+'>Passen</button>'+(of.length?'<small id="rqpass">Passen geht erst nach der Strategiekarte.</small>':'')+'</div>'}
  h+='<ol class="rqi" aria-label="Zugreihenfolge">'+L.map(function(f){var p=T.pa.indexOf(f)>-1;return '<li><button type="button" data-a="dran" data-v="'+f+'" style="--cc:'+FI[f].c+'" class="'+(f===z?'an':p?'aus':'')+'"'+(f===z?' aria-current="true"':'')+' aria-label="'+esc(kurz(f))+', Initiative '+ini(f)+(p?', hat gepasst':'')+'"><i>'+ini(f)+'</i>'+badge(FI[f])+'<span>'+esc(kurz(f))+(p?'<small>gepasst</small>':'')+'</span></button></li>'}).join('')+'</ol>';
  if(!T.m)h+='<details class="rqd" data-d="mec"><summary>Mecatol Rex: Hütermarker genommen</summary><p class="rqh">Wer war es? Das gibt 1 Siegpunkt, und ab jetzt spielt ihr die Agendaphase.</p><div class="rqs">'+ids().map(function(f){return kn(f,'mecatol',f,null)}).join('')+'</div></details>';
  return h}
 function wreihe(){var L=rum(((hatSp()?T.sp:0)+(hatSp()?1:0))%T.n);if(L.indexOf('argent')>0){L.splice(L.indexOf('argent'),1);L.unshift('argent')}return L}
 function stand(){var S={},o=[];ids().forEach(function(f){var v=T.ab.v[f];if(f!=='nekro'&&v&&v.w&&v.s>0)S[v.w]=(S[v.w]||0)+v.s});for(var k in S)o.push([k,S[k]]);o.sort(function(a,b){return b[1]-a[1]});
  if(!o.length)return 'Noch keine Stimmen. Bleibt es dabei, entscheidet der Sprecher.';
  return o.map(function(x,i){var n=sitz(x[0])>-1?kurz(x[0]):x[0];return (i?'':'<b>')+esc(n)+' '+x[1]+(i?'':'</b>')}).join(', ')+(o[1]&&o[1][1]===o[0][1]?'. Gleichstand: Der Sprecher entscheidet.':'')}
 function wahlen(){var h='<div class="rqx"><p class="rqz"><b>'+(T.ab.nr>1?'Zweite':'Erste')+' Agenda</b></p><button type="button" class="btn" data-a="agenda">'+(T.ab.nr>1?'Zurück zur ersten':'Zur zweiten Agenda')+'</button></div>';
  if(!hatSp())h+='<p class="rqh">Wer ist Sprecher? Danach richtet sich, wer zuerst abstimmt.</p>'+sprWahl();
  h+='<ol class="rqv">'+wreihe().map(function(f){var v=T.ab.v[f]||{s:0,w:''},n=esc(kurz(f));return '<li>'+badge(FI[f])+'<span><b>'+n+'</b>'+(f==='argent'?'<small>stimmt immer zuerst</small>':T.s[T.sp]&&T.s[T.sp].f===f?'<small>Sprecher</small>':'')+'</span>'+(f==='nekro'?'<small class="rqno">stimmt nicht ab, darf 1× vorhersagen</small>':
   '<input type="number" inputmode="numeric" min="0" max="99" data-a="st" data-v="'+f+'" value="'+(v.s||'')+'" placeholder="0" aria-label="Stimmen von '+n+'"><select data-a="wf" data-v="'+f+'" aria-label="'+n+' stimmt für"><option value="">Enthaltung</option>'+['Dafür','Dagegen'].concat(ids(),['Anderes']).map(function(o){return '<option value="'+o+'"'+(o===v.w?' selected':'')+'>'+(sitz(o)>-1?esc(kurz(o)):o)+'</option>'}).join('')+'</select>')+'</li>'}).join('')+'</ol><p class="rqe" role="status">'+stand()+'</p>';return h}
 function auftr(){var L=folge(),h='<div class="ra1"><div class="rph"><b>Aufträge</b></div>'+(T.p===2&&verteilt()?'<p class="rqh">Gewertet wird von links nach rechts, je höchstens 1 öffentlicher und 1 geheimer.</p>':'');
  h+=T.ho.map(function(o,i){var a=AI[o.id];return '<div class="rao"><div><a href="#'+a.id+'">'+esc(a.n)+'</a><em>'+a.p+(a.p>1?' Punkte':' Punkt')+'</em><button type="button" data-a="aweg" data-v="'+i+'" aria-label="'+esc(a.n)+' entfernen">×</button><small>'+esc(a.t)+'</small></div><div class="raw">'+L.map(function(f){var j=o.w.indexOf(f)>-1;return '<button type="button" data-a="wert" data-v="'+i+'|'+f+'" aria-pressed="'+j+'" aria-label="'+esc(kurz(f))+(j?' hat gewertet':' wertet')+'" title="'+esc(kurz(f))+'">'+badge(FI[f])+'</button>'}).join('')+'</div></div>'}).join('');
  h+='<select data-a="adazu" aria-label="Aufgedeckten Auftrag hinzufügen"><option value="">'+(T.ho.length?'Auftrag aufgedeckt …':'Aufgedeckte Aufträge eintragen …')+'</option>'+[1,2].map(function(p){return '<optgroup label="Stufe '+(p>1?'II · 2 Punkte':'I · 1 Punkt')+'">'+AUF.filter(function(a){return a.p===p&&!T.ho.some(function(o){return o.id===a.id})}).sort(function(a,b){return a.n.localeCompare(b.n)}).map(function(a){return '<option value="'+a.id+'">'+esc(a.n)+': '+esc(a.t)+'</option>'}).join('')+'</optgroup>'}).join('')+'</select>';
  return h+'<div class="rao"><div><b>Geheime Aufträge</b><em>je 1 Punkt</em><small>Jeder Tipp zählt einen dazu, höchstens 3.</small></div><div class="raw">'+L.map(function(f){var g=T.s[sitz(f)].g||0;return '<button type="button" data-a="geh" data-v="'+f+'" class="'+(g?'hat':'')+'" aria-label="'+esc(kurz(f))+': '+g+' geheime Aufträge" title="'+esc(kurz(f))+'">'+badge(FI[f])+'<i>'+g+'</i></button>'}).join('')+'</div></div></div>'}
 function runde(){if(!T.los){R.innerHTML='<div class="card rl"><p>Setzt mindestens zwei Fraktionen an den Tisch und tippt auf „Partie starten“. Der Rundenbegleiter führt euch dann durch jede Phase und zählt die Siegpunkte mit.</p><a class="btn" href="#zd1">Zum Spieltisch</a></div>';return}
  putz();var p=PH[T.p],L=p.l(),S=sieger(),max=Math.max.apply(null,da().map(function(x){return x.p}));
  var auf=[].map.call(R.querySelectorAll('details[data-d][open]'),function(d){return d.dataset.d}),h='<div class="rb"><ol class="rs" aria-label="Phasen">'+PH.map(function(x,i){var zu=i===3&&!T.m;return '<li class="'+(i===T.p?'an':i<T.p?'ok':'')+(zu?' zu':'')+'"><button type="button" data-p="'+i+'"'+(zu?' disabled title="Erst nach Mecatol Rex"':'')+(i===T.p?' aria-current="step"':'')+'>'+x.k+'</button></li>'}).join('')+'</ol>';
  h+='<div class="rm">'+(SB[T.p]?'<img src="'+SB[T.p]+'" alt="" width="1040" height="650">':'')+'<div class="rmt"><small>Runde '+T.r+'</small><b tabindex="-1">'+p.n+'</b><span>'+p.t+'</span></div></div>';
  h+='<div class="rqq">'+(T.p===0?tafel():T.p===1?zuege():T.p===3?wahlen():verteilt()?'<p class="rqh">Gewertet wird in dieser Reihenfolge:</p>'+reihe(folge()):'')+'</div>';
  h+=(T.p===2?'<div>':'<details class="rqd" data-d="p'+T.p+'"><summary>Ablauf der '+p.n+'</summary>')+'<ul class="rc">'+L.map(function(x,i){return '<li><label><input type="checkbox" data-c="'+i+'"'+(T.c.indexOf(i)>-1?' checked':'')+'><span>'+x+'</span></label></li>'}).join('')+'</ul>'+(T.p===2?'</div>':'</details>');
  if(T.p===2)h+='<label class="tsw"><input type="checkbox" data-t="mec"'+(T.m?' checked':'')+'><span>Der Hütermarker ist weg: Agendaphase spielen</span></label>';
  var letzte=T.p===3||(T.p===2&&!T.m);
  h+='<div class="rw"><button type="button" class="btn" data-t="zur"'+(T.r===1&&T.p===0?' disabled':'')+'>← Zurück</button><button type="button" class="btn tgo" data-t="wei">'+(letzte?'Runde '+(T.r+1)+' beginnen':PH[T.p+1].n)+' →</button></div></div>';
  h+='<div class="rr"><div class="rp"><div class="rph"><b>Siegpunkte</b><button type="button" class="rqu" data-a="undo"'+(UN.length?'':' disabled')+'>Rückgängig</button><div class="tz" role="group" aria-label="Ziel">'+[10,14].map(function(z){return '<button type="button" data-z="'+z+'" aria-pressed="'+(z===T.z)+'">bis '+z+'</button>'}).join('')+'</div></div>';
  if(S.length)h+='<p class="rpw">'+esc(S.map(function(x){return FI[x.f].name}).join(' und '))+(S.length>1?' haben ':' hat ')+T.z+' Punkte erreicht.'+(S.length>1&&ini(S[0].f)<99?' Vorn in der Initiative und damit Sieger: '+esc(FI[S[0].f].name)+'.':'')+'</p>';
  h+=T.s.map(function(x,i){if(!x.f)return '';var f=FI[x.f];return '<div class="rpz'+(x.p===max&&max>0?' vorn':'')+'" style="--cc:'+f.c+'">'+badge(f)+'<span class="rpn"><b>'+esc(kurz(x.f))+(i===0?' <em>Du</em>':'')+karten(x.f).map(function(k){return '<span class="rqm'+(T.us[k]?' aus':'')+'" style="--kc:'+SKC[k]+'" title="'+SKN[k]+(T.us[k]?', benutzt':'')+'">'+(k+1)+'</span>'}).join('')+'</b><i aria-hidden="true"><u style="width:'+Math.min(100,x.p/T.z*100)+'%"></u></i></span>'+
   '<button type="button" class="rps" data-sp="'+i+'" aria-pressed="'+(T.sp===i)+'" title="Sprecher" aria-label="'+esc(kurz(x.f))+' ist Sprecher"><i class="sy sy-sprecher"></i></button><button type="button" class="rpk" data-m="'+i+'" aria-label="'+esc(kurz(x.f))+': 1 Punkt abziehen"'+(x.p?'':' disabled')+'>−</button><output>'+x.p+'</output><button type="button" class="rpk" data-l="'+i+'" aria-label="'+esc(kurz(x.f))+': 1 Punkt dazu">+</button></div>'}).join('')+
   '<p class="hint">Der rote Marker zeigt, wer Sprecher ist. Antippen, um ihn weiterzugeben.</p>'+('wakeLock' in navigator?'<label class="tsw"><input type="checkbox" data-a="wach"'+(wach?' checked':'')+'><span>Bildschirm nicht abschalten</span></label>':'')+'</div>'+auftr()+'</div>';
  R.innerHTML='<div class="rg" data-ph="'+T.p+'">'+h+'</div>';auf.forEach(function(d){var e=R.querySelector('details[data-d="'+d+'"]');if(e)e.open=true})}
 function vor(){UN.push(JSON.stringify(T));if(UN.length>40)UN.shift()}
 function neuR(){var a=D.activeElement,s=a&&R.contains(a)&&a.dataset.a?'[data-a="'+a.dataset.a+'"]'+(a.dataset.v?'[data-v="'+a.dataset.v+'"]':''):'';sichern();tisch();runde();if(s){var e=R.querySelector(s);if(!e||e.disabled)e=R.querySelector('.rqq button:not(:disabled)');if(e)e.focus({preventScroll:true})}}
 function wachen(an){if(!an){if(wach&&wach!==true)wach.release();wach=null;return}wach=true;navigator.wakeLock.request('screen').then(function(w){if(!wach){w.release();return}wach=w}).catch(function(){wach=null;runde();toast('Der Browser erlaubt das gerade nicht')})}
 D.addEventListener('visibilitychange',function(){if(wach&&D.visibilityState==='visible')wachen(true)});
 function weiter(d){if(d>0){if(T.p===3||(T.p===2&&!T.m)){/* neue Runde: Karten zurück, Handelswaren bleiben liegen */var v=verteilt();T.h[T.r]={sk:T.sk,us:T.us,tg:T.tg,nul:T.nul,ab:T.ab};T.tg=SKN.map(function(n,k){return T.sk[k]?0:ware(k)+(v?1:0)});T.sk=[];T.us=[];T.pa=[];T.zug='';T.sek=0;T.nul='';T.ab={nr:1,v:{}};T.r++;T.p=0}else T.p++}
  else{if(T.p===0){T.r--;T.p=T.m?3:2;var a=T.h[T.r];if(a){T.sk=a.sk;T.us=a.us;T.tg=a.tg;T.nul=a.nul;T.ab=a.ab;T.pa=ids()}}else T.p--}T.c=[]}

 /* --- Nachbarn --- */
 function paar(a,b){return PA[a+'|'+b]||PA[b+'|'+a]}
 function block(m,id,wo){var o=O[id],f=FI[id],p=paar(m,id);
  return '<article class="nk" style="--cc:'+f.c+'"><header>'+pic(id,'nkb')+'<div><small>'+wo+'</small><h3>'+esc(f.name)+'</h3><span class="tagt">'+esc(TY[o.typ])+'</span></div></header>'+
   (p?'<div class="tip">'+esc(p)+'</div>':'')+'<dl><dt>Gefahr</dt><dd>'+esc(o.threat)+'</dd><dt>Will von dir</dt><dd>'+esc(o.wants)+'</dd><dt>So begegnen</dt><dd>'+esc(o.counter)+'</dd></dl>'+
   '<details><summary>Grundhaltung und dein Hebel</summary><p>'+esc(AD[o.typ])+'</p><p><b>Als '+esc(kurz(m))+':</b> '+esc(SE[O[m].typ])+'</p></details><p class="nkl"><a href="#'+id+'">Fraktion ansehen</a> · <a href="#'+id+'-mu">Matchups</a></p></article>'}
 function nachbarn(){var m=T.s[0].f,a=T.s[1].f,b=T.s[T.n-1].f;
  if(!m||!(a||b)){N.innerHTML='<div class="card rl"><p>'+(m?'Setze jetzt eine Fraktion links oder rechts von dir.':'Wähle am Spieltisch deine Fraktion und mindestens einen Nachbarn.')+' Dann stehen hier Gefahren, Wünsche und Gegenmittel.</p><a class="btn" href="#zd1">Zum Spieltisch</a></div>';return}
  var h='<div class="ng">'+(a?block(m,a,'Links von dir'):'')+(b?block(m,b,'Rechts von dir'):'')+'</div>';
  if(a&&b){var p=paar(a,b);h+='<div class="card" style="margin-top:14px"><h3>Zwischen deinen Nachbarn</h3><p>'+(p?esc(p):'Keine bekannte Spannung. Prüfe, ob sich '+esc(kurz(a))+' und '+esc(kurz(b))+' gegenseitig binden lassen: Wer mit dem anderen beschäftigt ist, greift dich nicht an.')+'</p><p class="hint">Faustregel: Nie gleichzeitig gegen beide Nachbarn kämpfen. Mit dem gefährlicheren einen frühen Grenz-Deal schließen.</p></div>'}
  N.innerHTML=h}

 /* --- Spickzettel und Menü folgen dem Tisch --- */
 function spick(){var L=da().map(function(x){return x.f}),nur=L.length&&!alle;
  D.querySelectorAll('#spick [data-id]').forEach(function(r){r.style.display=!nur||L.indexOf(r.dataset.id)>-1?'':'none'});if(window.TI4SPICK)window.TI4SPICK();
  SW.hidden=!L.length;SW.innerHTML='<div class="tz" role="group" aria-label="Fraktionen im Spickzettel"><button type="button" data-w="0" aria-pressed="'+!alle+'">Unser Tisch</button><button type="button" data-w="1" aria-pressed="'+alle+'">Alle 30</button></div>'}
 function menue(){var L=da().map(function(x){return x.f}),nur=T.an&&L.length>0;D.querySelectorAll('aside .fx[data-id]').forEach(function(d){d.style.display=nur&&L.indexOf(d.dataset.id)<0?'none':''})}
 function alles(){sichern();tisch();runde();nachbarn();spick();menue()}
 function still(id,fn){/* Knopf behält nach dem Neuzeichnen den Fokus */fn();var e=D.querySelector(id);if(e&&!e.disabled)e.focus({preventScroll:true})}

 W.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var war=sicher;sicher=false;
  if(b.dataset.i){var i=+b.dataset.i;if(i===platz)schliesse();else oeffne(i);return}
  if(b.dataset.n){var n=+b.dataset.n;if(n===T.n)return;
   if(n>T.n)T.s=T.s.concat(leer(n-T.n));
   else{/* zuerst freie Plätze streichen, dann von hinten */while(T.s.length>n){var w=-1;for(var j=T.s.length-1;j>0;j--)if(!T.s[j].f){w=j;break}if(w<0)w=T.s.length-1;T.s.splice(w,1);if(T.sp===w)T.sp=-1;else if(T.sp>w)T.sp--}}
   T.n=n;platz=-1;still('#tisch [data-n="'+n+'"]',alles);return}
  if(b.dataset.f){var id=b.dataset.f,alt=T.s.map(function(x){return x.f}).indexOf(id);
   if(alt===platz){schliesse();return}
   if(alt>-1){var t=T.s[alt];T.s[alt]=T.s[platz];T.s[platz]=t}else{T.s[platz].f=id;T.s[platz].p=0;T.s[platz].g=0}
   var fr=-1;for(var j2=1;j2<=T.n;j2++){var z=(platz+j2)%T.n;if(!T.s[z].f){fr=z;break}}
   platz=fr;filter='';alles();var g=W.querySelector(fr>-1?'.tps.an':'.tgo,.tbar .btn');if(g)g.focus({preventScroll:true});return}
  var t2=b.dataset.t;
  if(t2==='fertig')schliesse();
  else if(t2==='raus'){T.s[platz].f='';T.s[platz].p=0;T.s[platz].g=0;still('.tps.an',alles)}
  else if(t2==='misch'){var S=T.s.map(function(x,i){return{x:x,sp:T.sp===i}}).filter(function(y){return y.x.f});for(var a2=S.length-1;a2>0;a2--){var c=Math.floor(Math.random()*(a2+1)),h=S[a2];S[a2]=S[c];S[c]=h}
   T.sp=-1;T.s=leer(T.n);S.forEach(function(y,i){T.s[i]=y.x;if(y.sp)T.sp=i});platz=-1;still('[data-t=misch]',alles);toast('Plätze neu gemischt')}
  else if(t2==='neu'){if(!war){sicher=true;tisch();W.querySelector('[data-t=neu]').focus();return}T=neu();UN=[];platz=-1;alles();toast('Neue Partie: Der Tisch ist leer')}
  else if(t2==='los'){T.los=true;platz=-1;alles();go('zdr')}});
 W.addEventListener('input',function(e){if(e.target.classList.contains('tpq')){filter=e.target.value;var c=e.target.selectionStart;pick();var q=W.querySelector('.tpq');q.focus({preventScroll:true});try{q.setSelectionRange(c,c)}catch(x){}}});
 W.addEventListener('change',function(e){if(e.target.closest('.tsw')){T.an=e.target.checked;sichern();menue();toast(T.an?'Menü zeigt nur eure Fraktionen':'Menü zeigt alle Fraktionen')}});
 W.addEventListener('keydown',function(e){if(e.key==='Escape'&&platz>-1){e.stopPropagation();schliesse()}});
 R.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var x=b.dataset;
  if(x.a){tu(x.a,x.v);return}
  if(x.t==='wei'||x.t==='zur'||x.p){if(x.p&&+x.p===T.p)return;vor();if(x.p){T.p=+x.p;T.c=[]}else weiter(x.t==='wei'?1:-1);sichern();tisch();runde();var m=R.querySelector('.rmt b');m.focus({preventScroll:true});var y=D.getElementById('zdr').getBoundingClientRect().top;if(y<-40)scrollTo({top:y+scrollY-70,behavior:'smooth'})}
  else if(x.z){T.z=+x.z;still('#runde [data-z="'+x.z+'"]',function(){sichern();runde()})}
  else if(x.sp){vor();T.sp=T.sp===+x.sp?-1:+x.sp;still('#runde [data-sp="'+x.sp+'"]',function(){sichern();tisch();runde()})}
  else if(x.l||x.m){vor();var i=+(x.l||x.m);T.s[i].p=Math.max(0,Math.min(20,T.s[i].p+(x.l?1:-1)));still('#runde [data-'+(x.l?'l':'m')+'="'+i+'"]',function(){sichern();tisch();runde()})}});
 function tu(a,v){
  if(a==='undo'){if(!UN.length)return;T=JSON.parse(UN.pop());neuR();return}
  if(a==='karte'){var k=+v,w=waehlt();if(!T.sk[k]&&!w){toast('Alle haben gewählt. Tippe eine vergebene Karte an, um sie zurückzulegen');return}vor();T.sk[k]=T.sk[k]?'':w;T.us[k]=0;neuR();return}
  vor();var z=amZug();
  if(a==='spr')T.sp=+v;
  else if(a==='los'){var L=T.s.map(function(x,i){return x.f?i:-1}).filter(function(i){return i>-1});T.sp=L[Math.floor(Math.random()*L.length)];toast(kurz(T.s[T.sp].f)+' ist Sprecher')}
  else if(a==='spiel'){T.zug=z;T.us[+v]=T.us[+v]?0:1;T.sek=T.us[+v]?+v+1:0}
  else if(a==='zug'){T.zug=naechster(z);T.sek=0}
  else if(a==='pass'){T.zug=naechster(z);T.pa.push(z);T.sek=0}
  else if(a==='dran'){T.pa=T.pa.filter(function(f){return f!==v});T.zug=v;T.sek=0}
  else if(a==='mecatol'){T.m=true;pkt(v,1);toast(kurz(v)+' bekommt 1 Siegpunkt')}
  else if(a==='agenda')T.ab={nr:T.ab.nr>1?1:2,v:{}};
  else if(a==='wert'){var q=v.split('|'),o=T.ho[+q[0]],j=o.w.indexOf(q[1]);if(j<0)o.w.push(q[1]);else o.w.splice(j,1);pkt(q[1],(j<0?1:-1)*AI[o.id].p)}
  else if(a==='geh'){var s=T.s[sitz(v)],g=s.g||0;s.g=g>2?0:g+1;pkt(v,s.g-g)}
  else if(a==='aweg'){var x=T.ho.splice(+v,1)[0];x.w.forEach(function(f){pkt(f,-AI[x.id].p)});toast(AI[x.id].n+' entfernt')}
  neuR()}
 R.addEventListener('input',function(e){var c=e.target;if(c.dataset.a!=='st')return;var v=T.ab.v[c.dataset.v]=T.ab.v[c.dataset.v]||{s:0,w:''};v.s=Math.max(0,Math.min(99,parseInt(c.value,10)||0));if(v.s&&!v.w){v.w='Dafür';c.nextElementSibling.value='Dafür'}sichern();R.querySelector('.rqe').innerHTML=stand()});
 R.addEventListener('change',function(e){var c=e.target,a=c.dataset.a;if(a==='wach'){wachen(c.checked);return}if(a==='st')return;
  if(a==='wf'){var v=T.ab.v[c.dataset.v]=T.ab.v[c.dataset.v]||{s:0,w:''};v.w=c.value;sichern();R.querySelector('.rqe').innerHTML=stand();return}
  if(a==='nul'){vor();T.nul=c.value;neuR();return}
  if(a==='adazu'){if(!c.value)return;vor();T.ho.push({id:c.value,w:[]});neuR();return}
  if(c.dataset.c){var i=+c.dataset.c,k=T.c.indexOf(i);if(c.checked&&k<0)T.c.push(i);else if(!c.checked&&k>-1)T.c.splice(k,1);sichern()}
  else if(c.dataset.t==='mec'){T.m=c.checked;still('#runde [data-t=mec]',function(){sichern();runde()})}});
 SW.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;alle=b.dataset.w==='1';still('#spWahl [data-w="'+b.dataset.w+'"]',spick)});
 if('IntersectionObserver' in window)new IntersectionObserver(function(e){D.body.classList.toggle('rundeda',T.los&&e[e.length-1].isIntersecting)}).observe(R);
 window.TI4PARTIE=function(){var L=da();if(!L.length)return null;var best=L.slice().sort(function(a,b){return b.p-a.p})[0];
  return {ziel:T.los?'zdr':'zd1',titel:T.los?'Runde '+T.r+' · '+PH[T.p].n:'Spieltisch einrichten',text:T.los?(T.p===1&&verteilt()&&amZug()?'Am Zug: '+kurz(amZug()):best.p?kurz(best.f)+' führt mit '+best.p+(best.p===1?' Punkt':' Punkten'):'Noch keine Punkte'):L.length+' von '+T.n+' Fraktionen gewählt',wappen:L.map(function(x){return x.f})}};
 alles()})();

/* ---------- Schaubilder: am PC großes Bild mit Schrittliste, am Handy zum Wischen ---------- */
/* Bewegte Schaubilder: Die Bilder sind in Ebenen zerlegt (bilder/schaubild/bewegt/), jede Szene spielt einmal und endet im Originalbild.
   Je Ebene: [Name, Art, Start, Dauer, Werte]; Arten: fl fliegen [x,y,Größe,Drehung], st Strahl oder Pfeil ab Seite, ex Explosion, wu Würfel, zu einblenden, sc Schutzschild [x,y,Radius] */
var SZ={
 'taktik-1':[['r1','ex',620,700],['marke','fl',0,760,[0,-300,1.5,0],'fall']],
 'taktik-2':[['p1','st',900,600,'l'],['p2','st',1050,600,'l'],['a','fl',0,1100,[-440,130,.92,0]],['b','fl',120,1150,[-440,170,.92,0]]],
 'taktik-3':[['r','fl',0,850,[420,-50,.95,0]],['a','fl',0,850,[-460,60,.95,0]],['c','fl',150,850,[-420,110,.9,0]],['s2','st',950,260,'l'],['s1','st',1150,240,'r'],['s3','st',1300,240,'r'],['x1','ex',1180,620]],
 'taktik-4':[['s1','st',150,300,'o'],['x1','ex',420,600],['k1','fl',800,900,[-240,-60,.5,0]],['k2','fl',900,1000,[-300,-110,.5,0]],['k3','fl',1000,900,[-380,-40,.5,0]],['i1','zu',1750,350],['i2','zu',1900,350],['i3','zu',2050,350]],
 'taktik-5':[['x1','ex',100,380],['x2','ex',350,380],['x1','bl',700,300],['neu','fl',750,1300,[-190,-50,.55,0]]],
 'raum-1':[['j3','fl',0,800,[330,-60,.9,0]],['j1','fl',100,800,[420,-60,.9,0]],['schiff','fl',0,900,[-470,70,.95,0]],['s1','st',1000,220,'l'],['s3','st',1150,220,'l'],['s2','st',1300,240,'l'],['x1','ex',1480,650]],
 'raum-2':[['flagge','st',200,700,'u'],['p1','st',1000,700,'l']],
 'raum-3':[['w1','wu',0,1100,[-120,-520,-300]],['w2','wu',160,1050,[0,-480,250]],['w3','wu',320,1100,[140,-520,310]]],
 'raum-4':[['s1','st',250,300,'r'],['x1','ex',500,650],['','sc',520,900,[444,307,254]]],
 'raum-5':[['p1','st',100,600,'l'],['schiff','fl',650,1300,[-330,300,1.15,0]]],
 'inv-1':[['schiff','fl',0,1000,[-520,-40,.95,0]],['s1','st',1050,240,'o'],['s2','st',1250,240,'o'],['s3','st',1450,240,'o'],['x1','ex',1250,600],['x2','ex',1450,600],['x3','ex',1650,650]],
 'inv-2':[['k1','fl',100,1300,[70,-190,.45,0]],['k2','fl',300,1300,[20,-150,.45,0]],['k3','fl',200,1300,[-60,-200,.45,0]],['k4','fl',420,1200,[-70,-150,.45,0]]],
 'inv-3':[['k1','fl',0,1000,[0,-240,.9,0]],['k2','fl',0,1100,[10,-420,.9,0]],['s1','st',1050,260,'l'],['x1','ex',1270,700]],
 'inv-4':[['s3','st',150,240,'l'],['s1','st',420,240,'r'],['s2','st',650,240,'l'],['s3','bl',900,260],['s1','bl',1080,260],['s2','bl',1250,260]],
 'inv-5':[['flagge','fl',150,1500,[0,215,1,0],'ruhig']]};
var BEW=window.TI4BEWEGT||{},RUHIG=matchMedia('(prefers-reduced-motion: reduce)').matches,SPAR=!!(navigator.connection&&navigator.connection.saveData);
function szene(l){var n=((l.querySelector('img').getAttribute('src')||'').match(/schaubild\/([\w-]+)\.webp/)||[])[1];return !RUHIG&&BEW[n]&&SZ[n]&&l.animate?n:''}
function lade(n){if(!lade[n]){var q=['0'].concat(Object.keys(BEW[n]));lade[n]=Promise.all(q.map(function(k){var i=new Image();i.src='bilder/schaubild/bewegt/'+n+'_'+k+'.webp';i.alt='';return i.decode().then(function(){return [k,i]})})).then(function(a){var o={};a.forEach(function(x){o[x[0]]=x[1]});return o});lade[n].catch(function(){lade[n]=null})}return lade[n]}
/* Gibt eine Funktion zum Abbrechen zurück; fertig() läuft am Ende oder sofort, wenn es nichts zu bewegen gibt */
function spiele(l,fertig){var n=szene(l),weg=false,W=null,uhr=0;function ende(){if(!weg&&fertig)fertig()}
 if(!n){uhr=setTimeout(ende,300);return function(){weg=true;clearTimeout(uhr)}}
 lade(n).then(function(E){if(weg)return;var bild=l.querySelector('img'),b=bild.offsetWidth,h=bild.offsetHeight;if(!b||!h){ende();return}
  var w=Math.max(b,h*1.6),f=w/1040;W=D.createElement('div');W.className='sbw';W.setAttribute('aria-hidden','true');W.style.cssText='width:'+b+'px;height:'+h+'px';
  var s=D.createElement('div');s.className='sbs';s.style.cssText='width:'+w+'px;height:'+w/1.6+'px;left:'+(b-w)/2+'px;top:'+(h-w/1.6)/2+'px';W.appendChild(s);
  function setz(k,box){var i=E[k].cloneNode();i.style.cssText='left:'+box[0]*f+'px;top:'+box[1]*f+'px;width:'+box[2]*f+'px;height:'+box[3]*f+'px';s.appendChild(i);return i}
  setz('0',[0,0,1040,650]);var da={},max=0;
  SZ[n].forEach(function(z){var a=z[1],v=z[4],o={delay:z[2]+160,duration:z[3],fill:'both',easing:'linear'},e,K;max=Math.max(max,z[2]+z[3]+160);
   if(a==='sc'){e=D.createElement('i');e.style.cssText='left:'+(v[0]-v[2])*f+'px;top:'+(v[1]-v[2])*f+'px;width:'+2*v[2]*f+'px;height:'+2*v[2]*f+'px';s.appendChild(e);
    K=[{opacity:0,transform:'scale(.97)'},{opacity:1,transform:'scale(1.02)',offset:.2},{opacity:.5,transform:'scale(1)',offset:.5},{opacity:0,transform:'scale(1.04)'}]}
   else e=da[z[0]]||(da[z[0]]=setz(z[0],BEW[n][z[0]]));
   if(a==='fl'){o.easing=z[5]==='fall'?'linear':z[5]==='ruhig'?'cubic-bezier(.45,.05,.3,1)':'cubic-bezier(.16,.75,.3,1)';var x=v[0]*f,y=v[1]*f;
    K=z[5]==='fall'?[{opacity:0,transform:'translate('+x+'px,'+y+'px) scale('+v[2]+')',easing:'cubic-bezier(.5,0,.9,.6)'},{opacity:1,offset:.15},{transform:'none',offset:.62,easing:'ease-out'},{transform:'translateY('+-26*f+'px)',offset:.78,easing:'ease-in'},{opacity:1,transform:'none'}]
     :[{opacity:v[2]<.8?0:1,transform:'translate('+x+'px,'+y+'px) scale('+v[2]+')'},{opacity:1,offset:.25},{opacity:1,transform:'none'}]}
   if(a==='st'){var c={l:'inset(0 100% 0 0)',r:'inset(0 0 0 100%)',o:'inset(0 0 100% 0)',u:'inset(100% 0 0 0)'}[v];K=[{clipPath:c},{clipPath:'inset(0 0 0 0)'}];o.easing=z[3]>400?'ease-out':'linear'}
   if(a==='ex')K=[{opacity:0,transform:'scale(.1)',filter:'brightness(2.4)'},{opacity:1,transform:'scale(1.16)',filter:'brightness(1.7)',offset:.35,easing:'ease-out'},{opacity:1,transform:'scale(1)',filter:'brightness(1)'}];
   if(a==='zu')K=[{opacity:0,transform:'translateY('+-14*f+'px)'},{opacity:1,transform:'none'}];
   if(a==='bl'){o.fill='none';K=[{opacity:1,filter:'brightness(1)'},{opacity:.15,offset:.4},{opacity:1,filter:'brightness(1.9)',offset:.6},{opacity:1,filter:'brightness(1)'}]}
   if(a==='wu'){var p=function(t,y,r){return 'translate('+v[0]*t*f+'px,'+y*f+'px) rotate('+v[2]*r+'deg)'};
    K=[{transform:p(1,v[1],1),easing:'cubic-bezier(.4,0,.9,.6)'},{transform:p(.35,60,.35),offset:.5,easing:'cubic-bezier(.1,.6,.4,1)'},{transform:p(.12,-44,.1),offset:.72,easing:'cubic-bezier(.5,0,.8,.6)'},{transform:p(.02,12,-.02),offset:.88,easing:'ease-out'},{transform:'none'}]}
   e.animate(K,o)});
  l.insertBefore(W,bild.nextSibling);W.animate([{opacity:0},{opacity:1}],{duration:150});
  uhr=setTimeout(function(){W.animate([{opacity:1},{opacity:0}],{duration:260,fill:'forwards'});uhr=setTimeout(function(){W.remove();ende()},260)},max+120);
 }).catch(ende);
 return function(){weg=true;clearTimeout(uhr);if(W)W.remove()}}
[].forEach.call(D.querySelectorAll('.sbild'),function(o){var L=[].slice.call(o.children),jetzt=0,stopp=null,lauf=false,uhr=0,sicht=false,rad=0;
 var geht=L.some(szene),film=function(){return P.film!==false&&!SPAR},flach=function(){return o.scrollWidth>o.clientWidth+4};
 function an(l){L.forEach(function(x){x.classList.toggle('an',x===l);x.querySelector('.sbt').setAttribute('aria-current',x===l?'step':'false')})}
 function los(i,fertig){if(stopp)stopp();clearTimeout(uhr);jetzt=i;stopp=geht?spiele(L[i],fertig):null}
 function wahl(i,immer){halt();var neu=!L[i].classList.contains('an');an(L[i]);if(neu||immer)los(i)}
 L.forEach(function(l,i){var t=l.querySelector('.sbt');t.tabIndex=0;t.addEventListener('mouseenter',function(){if(!lauf&&!flach())wahl(i)});t.addEventListener('focus',function(){if(!lauf&&!flach())wahl(i)});t.addEventListener('click',function(e){if(!e.target.closest('a'))wahl(i,true)})});
 var p=D.createElement('div');p.className='sbp';p.setAttribute('aria-hidden','true');p.innerHTML=L.map(function(){return '<i></i>'}).join('');o.parentNode.insertBefore(p,o.nextSibling);
 function punkt(){var k=0,b=1e9;L.forEach(function(l,i){var d=Math.abs(l.offsetLeft-o.offsetLeft-o.scrollLeft);if(d<b){b=d;k=i}});if(o.scrollLeft+o.clientWidth>=o.scrollWidth-4&&o.scrollWidth>o.clientWidth+4)k=L.length-1;[].forEach.call(p.children,function(x,i){x.classList.toggle('an',i===k)});return k}
 o.addEventListener('scroll',function(){var k=punkt();if(lauf||!geht)return;clearTimeout(rad);rad=setTimeout(function(){if(!lauf&&sicht&&k!==jetzt&&film())los(k)},180)},{passive:true});punkt();
 if(!geht)return;
 var kn=D.createElement('button');kn.type='button';kn.className='sbk';p.parentNode.insertBefore(kn,p.nextSibling);
 function text(){kn.innerHTML=lauf?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>Anhalten':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>Ablauf abspielen'}
 function halt(){if(!lauf)return;lauf=false;clearTimeout(uhr);text()}
 function schritt(i){if(!lauf)return;an(L[i]);var warte=0;if(flach()){o.scrollTo({left:L[i].offsetLeft-L[0].offsetLeft,behavior:'smooth'});warte=i?420:150}
  if(stopp)stopp();stopp=null;uhr=setTimeout(function(){los(i,function(){if(!lauf)return;if(i+1>=L.length){halt();return}uhr=setTimeout(function(){schritt(i+1)},Math.min(3600,700+16*L[i].querySelector('.sbt').textContent.length))})},warte)}
 kn.addEventListener('click',function(){if(lauf){halt();return}lauf=true;text();schritt(0)});
 ['touchstart','wheel'].forEach(function(x){o.addEventListener(x,function(e){if(x==='touchstart'||Math.abs(e.deltaX)>Math.abs(e.deltaY))halt()},{passive:true})});text();
 if('IntersectionObserver' in window)new IntersectionObserver(function(e){var s=e[e.length-1].isIntersecting;if(s===sicht)return;sicht=s;
  if(!s){halt();if(stopp)stopp();stopp=null;return}
  if(film()){L.forEach(function(l){var n=szene(l);if(n)lade(n)});if(!lauf){var i=flach()?punkt():L.findIndex(function(l){return l.classList.contains('an')});los(Math.max(0,i))}}},{threshold:.45}).observe(o)});

/* ---------- Begriffe zum Antippen ---------- */
var GL=[
['Massenprodukte?n?','Massenprodukte','Deine Handelsware für andere Spieler. Gibst du sie weiter, werden sie beim Empfänger zu Handelswaren. Aufgefüllt werden sie über die Strategiekarte Handel.'],
['Handelswaren?','Handelswaren','Spielgeld: Jede Handelsware zählt als 1 Ressource oder 1 Einfluss, aber nicht als Stimme.'],
['Kommandomarkern?','Kommandomarker','Deine Währung für Züge. Sie liegen in drei Bereichen: Taktik (Aktionen), Flotte (wie viele Schiffe pro System) und Strategie (Sekundärfähigkeiten nutzen).'],
['Strategiemarkern?','Strategiemarker','Ein Kommandomarker aus deinem Strategiepool. Damit nutzt du die Sekundärfähigkeit der Strategiekarte eines anderen Spielers – oder bezahlst manche Fraktionsfähigkeiten.'],
['Strategiepools?','Strategiepool','Der Strategiepool auf deinem Kommandobogen. Marker dort nutzt du für Sekundärfähigkeiten.'],
['Flottenpools?','Flottenpool','Der Flottenpool auf deinem Kommandobogen. Er begrenzt, wie viele Schiffe (ohne Jäger) in einem System stehen dürfen.'],
['PVS','PVS','Planetares Verteidigungssystem: schießt mit Weltraumkanone auf Schiffe und schützt mit Planetarem Schild vor Bombardement.'],
['Schadensresistenz','Schadensresistenz','Die Einheit ignoriert einen Treffer und wird dafür nur beschädigt. Erst ein zweiter Treffer zerstört sie. In der Statusphase wird sie repariert.'],
['Jägerabwehr','Jägerabwehr','Manche Schiffe – vor allem Zerstörer – schießen vor dem Raumkampf gezielt auf gegnerische Jäger.'],
['Bombardements?','Bombardement','Schiffe beschießen vor der Landung die Bodentruppen auf einem Planeten.'],
['Weltraumkanonen?','Weltraumkanone','Fähigkeit z. B. von PVS: schießt auf Schiffe im selben System und auf landende Truppen. PVS II trifft auch Schiffe in Nachbarsystemen.'],
['Planetare[nr]? Schild','Planetarer Schild','Verhindert Bombardement auf diesen Planeten – außer durch eine Kriegssonne.'],
['Quantensprünge?n?','Quantensprung','Die besondere Fraktionsfähigkeit aus Thunder’s Edge. Du schaltest ihn mit deinem ersten Expeditions-Segment frei.'],
['Expeditions?(?:-Segment(?:e|s)?)?','Expedition','Neu in Thunder’s Edge: Am Ende deines Zuges bezahlst du ein Segment (z. B. 3 Handelswaren). Dein erstes Segment schaltet deinen Quantensprung frei.'],
['Zerbrochenen? Dimension','Zerbrochene Dimension','Zusätzlicher Spielbereich aus Thunder’s Edge. Seine Planeten bringen Relikte, einer sogar einen Siegpunkt.'],
['Mecatol Rex','Mecatol Rex','Der Planet in der Mitte. Wer ihn zuerst erobert, zahlt 6 Einfluss, bekommt 1 Siegpunkt und startet die Agendaphase. Mit der Strategiekarte Imperium bringt er einen Siegpunkt.'],
['Vertragskarten?','Vertragskarte','Jede Fraktion hat Vertragskarten, die sie anderen geben kann – meist als Teil einer Abmachung.'],
['Raumwerften?','Raumwerft','Das Gebäude, in dem du Einheiten baust. Wie viel du bauen kannst, zeigt der Wert Produktion.'],
['Relikte?n?','Relikt','Mächtige Einzelkarte. Du bekommst sie z. B. aus 3 passenden Fragmenten oder von Planeten der Zerbrochenen Dimension.'],
['Fragmente?n?','Fragment','Bekommst du beim Erkunden. Drei passende Fragmente tauschst du gegen ein Relikt.'],
['Wilde[nm]? Raum|Wilder Raum','Wilder Raum','Leere Systeme ohne Planeten mit einem Erkundungsmarker. Zum Erkunden brauchst du die Technologie Dark Energy Tap oder eine Karte, die es erlaubt.'],
['Spezialisierung(?:en)?','Technologie-Spezialisierung','Farbiges Symbol auf manchen Planeten. Erschöpfst du den Planeten beim Erforschen, ersetzt es eine Voraussetzung dieser Farbe.'],
['Abwartez[uü]ge?','Abwartezug','Eine billige Aktion statt zu passen – so siehst du erst, was die anderen tun.'],
['Startbereichs?','Startbereich','Die Systeme um dein Heimatsystem, die du in den ersten Runden normalerweise besetzt.'],
['Agenda-?[pP]hase','Agendaphase','Sobald der Hütermarker von Mecatol Rex entfernt ist, wird jede Runde über zwei Agenden abgestimmt. Deine Stimmen entsprechen dem Einfluss der Planeten, die du dafür erschöpfst.'],
['Geheimauftr[aä]ge?n?','Geheimauftrag','Ein Auftrag, den nur du kennst. Erfüllst du ihn, bekommst du einen Siegpunkt.'],
['Kriegssonnen?','Kriegssonne','Das stärkste Schiff im Spiel. Ihr Bombardement ignoriert Planetare Schilde.'],
['Koexist\\w*','Koexistenz','Eigene Einheiten stehen mit denen eines anderen Spielers auf demselben Planeten, ohne dass gekämpft wird.'],
['Statusphase','Statusphase','Rundenende: Aufträge werten, neue Kommandomarker nehmen, Planeten und Karten bereitmachen.'],
['Aktionsphase','Aktionsphase','Reihum macht jeder eine Aktion, bis alle gepasst haben.'],
['Strategiephase','Strategiephase','Rundenbeginn: Jeder wählt eine Strategiekarte.'],
['erschöpf(?:en|t|e|st)','Erschöpfen','Karte oder Planet umdrehen – für diese Runde verbraucht. In der Statusphase wird alles wieder bereitgemacht, Planeten auch nach der Agendaphase.'],
['Wurmloch-Nexus','Wurmloch-Nexus','Ein Sondersystem, das über Wurmlöcher erreichbar ist. Dort liegt der Planet Mallice.'],
['Gravitationsstrudels?','Gravitationsstrudel','Anomalie: Schiffe, die hindurchfliegen, bekommen +1 Bewegung, gehen aber bei einer gewürfelten 1–3 verloren.'],
['Asteroidenfelde?r?n?','Asteroidenfeld','Anomalie: Schiffe dürfen sich nicht hinein oder hindurch bewegen (Ausnahmen über Technologien).'],
['Synergie','Synergie','Die zwei Technologiefarben auf der Quantensprung-Karte. Technologien dieser Farben zählen beim Forschen wahlweise als die andere Farbe.'],
['Kommandant(?:en)?','Kommandant','Anführer, den du über eine Bedingung freischaltest. Danach wirkt er dauerhaft.'],
['Helden?','Held','Anführer, den du mit 3 erfüllten Aufträgen freischaltest. Er wirkt einmal im Spiel, dafür sehr stark.'],
['Aufwertung(?:en)?','Aufwertung','Technologie, die eine Einheit verbessert, z. B. Träger II.']
];
/* Spielsymbole: im Text nur die kleinen, in der Erklärung auch Einheiten und Systeme */
var SYT={Handelswaren:'hw',Massenprodukte:'mp',Relikt:'relikt','Wilder Raum':'raum'},SYE={PVS:'pvs',Raumwerft:'werft',Kriegssonne:'sonne','Mecatol Rex':'mecatol',Expedition:'expedition','Zerbrochene Dimension':'dimension','Wurmloch-Nexus':'mallice',Gravitationsstrudel:'riss',Asteroidenfeld:'asteroid'};
function sym(n){return n?'<i class="sy sy-'+n+'" aria-hidden="true"></i>':''}
var GLRE=new RegExp('(?<![\\p{L}\\d-])('+GL.map(function(g){return g[0]}).join('|')+')(?![\\p{L}\\d])','u');
var GLONE=GL.map(function(g){return new RegExp('^(?:'+g[0]+')$','u')});
var SKIP=/^(A|BUTTON|SELECT|OPTION|INPUT|TEXTAREA|H1|H2|SCRIPT|STYLE|TH|LABEL|SUMMARY)$/;
function glossPage(root){var scope=root.classList.contains('fpage')?root.querySelector('.tabp.on'):root;if(!scope||scope.dataset.gl)return;scope.dataset.gl='1';
 var used={},walker=D.createTreeWalker(scope,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
  var p=n.parentNode;while(p&&p!==scope){if(SKIP.test(p.nodeName)||(p.classList&&(p.classList.contains('syk')||p.classList.contains('ftc-h')||p.classList.contains('abl')||p.classList.contains('sub')||p.classList.contains('mk')||p.classList.contains('gl')||p.classList.contains('tt')||p.classList.contains('qs')||p.classList.contains('kick')||p.classList.contains('tag')||p.classList.contains('tabnext')||p.classList.contains('chk'))))return NodeFilter.FILTER_REJECT;p=p.parentNode;}
  return GLRE.test(n.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP;}});
 var nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
 nodes.forEach(function(n){var txt=n.nodeValue,re=new RegExp(GLRE.source,'gu'),m,last=0,frag=null;
  while((m=re.exec(txt))){var gi=-1;for(var i=0;i<GLONE.length;i++){if(GLONE[i].test(m[1])){gi=i;break;}}if(gi<0||used[gi])continue;used[gi]=1;
   frag=frag||D.createDocumentFragment();frag.appendChild(D.createTextNode(txt.slice(last,m.index)));
   var s=D.createElement('span');s.className='gl';s.tabIndex=0;s.dataset.g=gi;s.setAttribute('role','button');s.setAttribute('aria-label',m[1]+' – Erklärung anzeigen');s.innerHTML=sym(SYT[GL[gi][1]]);s.appendChild(D.createTextNode(m[1]));frag.appendChild(s);last=m.index+m[1].length;}
  if(frag){frag.appendChild(D.createTextNode(txt.slice(last)));n.parentNode.replaceChild(frag,n);}});}
function showPop(el){var g=GL[+el.dataset.g];pop.classList.remove('ttp','qsp','tc-b','tc-g','tc-y','tc-r','tc-u','tc-x');pop.innerHTML='<b>'+sym(SYT[g[1]]||SYE[g[1]])+esc(g[1])+'</b>'+esc(g[2]);pop.classList.add('on');
 var r=el.getBoundingClientRect(),w=Math.min(320,window.innerWidth-24);pop.style.maxWidth=w+'px';
 var x=Math.max(12,Math.min(r.left,window.innerWidth-w-12)),y=r.bottom+8;pop.style.left=x+'px';pop.style.top=y+'px';
 var ph=pop.offsetHeight;if(y+ph>window.innerHeight-10)pop.style.top=Math.max(10,r.top-ph-8)+'px';pop._el=el;}
function hidePop(){pop.classList.remove('on');pop._el=null}
D.addEventListener('click',function(e){var g=e.target.closest('.gl');if(g){if(pop._el===g)hidePop();else showPop(g);return;}if(!e.target.closest('#glpop'))hidePop();});
D.addEventListener('mouseover',function(e){var g=e.target.closest('.gl');if(g&&matchMedia('(hover:hover)').matches)showPop(g)});
D.addEventListener('mouseout',function(e){var g=e.target.closest('.gl');if(g&&matchMedia('(hover:hover)').matches&&!(e.relatedTarget&&e.relatedTarget.closest&&e.relatedTarget.closest('.gl')===g))hidePop()});
D.addEventListener('focusin',function(e){if(e.target.classList&&e.target.classList.contains('gl'))showPop(e.target)});
window.addEventListener('scroll',function(){if(pop.classList.contains('on'))hidePop()},{passive:true});
D.addEventListener('focusout',function(e){if(pop._el===e.target&&e.relatedTarget&&!pop.contains(e.relatedTarget))hidePop()});

/* ---------- Originalkarten vergrößern ---------- */
D.addEventListener('click',function(e){var b=e.target.closest('.skb');if(!b)return;e.stopPropagation();var g=b.classList.toggle('gross');b.setAttribute('aria-expanded',g);b.setAttribute('aria-label',g?'Originalkarte verkleinern':'Originalkarte vergrößern')});

/* ---------- Tastatur ---------- */
D.addEventListener('keydown',function(e){if(B.classList.contains('sucht'))return;var t=e.target,typing=/INPUT|TEXTAREA|SELECT/.test(t.nodeName);
 if(e.key==='Escape'){hidePop();if(typing)t.blur();return;}
 if(typing||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==='/'){e.preventDefault();window.TI4suche();return;}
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
applyPrefs();renderGal();route();

/* ---------- Wappen an Fraktionslinks, Suche im Gegner-Spickzettel (v80) ---------- */
(function(){
 D.querySelectorAll('.fchs a').forEach(function(a){var f=FI[a.getAttribute('href').slice(1)];if(f)a.insertAdjacentHTML('afterbegin',badge(f))});
 var S=D.getElementById('spick');if(!S)return;
 var K=[].slice.call(S.querySelectorAll('.spk')),ty=[];
 K.forEach(function(k){k.querySelector('summary').insertAdjacentHTML('afterbegin',badge(FI[k.dataset.id],'big'));if(ty.indexOf(k.dataset.t)<0)ty.push(k.dataset.t);k.dataset.q=(k.textContent+' '+FI[k.dataset.id].name).toLowerCase()});
 var b=D.createElement('div');b.className='spf';
 b.innerHTML='<input type="search" class="uxs" placeholder="Fraktion oder Stichwort suchen" aria-label="Gegner-Spickzettel durchsuchen"><select aria-label="Spieltyp"><option value="">Alle Spieltypen</option>'+ty.sort().map(function(t){return '<option>'+esc(t)+'</option>'}).join('')+'</select>';
 S.parentNode.insertBefore(b,S);
 var l=D.createElement('p');l.className='uxleer';l.hidden=true;l.textContent='Keine Fraktion passt. Suche kürzen oder „Alle Spieltypen“ wählen.';S.parentNode.insertBefore(l,S.nextSibling);
 var q=b.firstChild,t=b.lastChild;
 function f(){var w=q.value.trim().toLowerCase(),n=0;K.forEach(function(k){var ok=(!w||k.dataset.q.indexOf(w)>-1)&&(!t.value||k.dataset.t===t.value);k.classList.toggle('uxhide',!ok);if(ok&&k.style.display!=='none')n++});l.hidden=n>0}
 q.addEventListener('input',f);t.addEventListener('change',f);window.TI4SPICK=f;
})();

/* ---------- Spielhilfe: ein Abschnitt nach dem anderen (v80) ---------- */
(function(){
 var pg=D.getElementById('pg-zst'),nav=pg&&pg.querySelector('.shnav');if(!nav)return;
 var A=[].slice.call(nav.querySelectorAll('a')),B=[],knopf=nav.querySelector('button');
 A.forEach(function(a){var s=D.getElementById(a.getAttribute('href').slice(1)),w=D.createElement('div');w.className='sha';s.parentNode.insertBefore(w,s);
  var n=s;while(n&&!(n!==s&&n.nodeType===1&&(n.matches('.sub[id^="zst"],.pager,.qcwrap,footer,.sha')||n.querySelector(':scope>.pager')))){var x=n.nextSibling;w.appendChild(n);n=x}B.push(w)});
 B.forEach(function(w,i){var h='';if(i)h+='<a href="'+A[i-1].getAttribute('href')+'">← '+esc(A[i-1].textContent)+'</a>';if(A[i+1])h+='<a class="w" href="'+A[i+1].getAttribute('href')+'">'+esc(A[i+1].textContent)+' →</a>';w.insertAdjacentHTML('beforeend','<nav class="shw" aria-label="Weiterblättern">'+h+'</nav>')});
 var alle=false;
 function zeig(){var el=D.getElementById(decodeURIComponent(location.hash.slice(1))),w=el&&el.closest('.sha');if(!w)w=B.filter(function(x){return x.classList.contains('an')})[0]||B[0];
  var i=B.indexOf(w);pg.classList.toggle('alles',alle);knopf.setAttribute('aria-pressed',alle?'true':'false');
  B.forEach(function(x,j){x.classList.toggle('an',j===i)});A.forEach(function(a,j){if(j===i&&!alle)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
  if(nav.offsetHeight)pg.style.setProperty('--shh',nav.offsetHeight+'px');var a=A[i];if(nav.scrollWidth>nav.clientWidth+4&&!alle)nav.scrollLeft=a.offsetLeft-nav.offsetLeft-(nav.clientWidth-a.offsetWidth)/2}
 knopf.addEventListener('click',function(){alle=!alle;zeig();if(!alle)nav.scrollLeft=0});
 pg.classList.add('einzeln');addEventListener('hashchange',zeig);zeig();
})();

/* ---------- Lange Hinweise: erster Satz sichtbar, der Rest auf Knopfdruck (v80) ---------- */
(function(){
 D.querySelectorAll('.page .hinfo').forEach(function(p){
  if(p.textContent.length<105)return;var c=p.firstChild,len=0,m=null,bis=0;
  while(c){if(c.nodeType===3&&len+c.data.length>25){var re=/[^ .(][^ .(][.?!] (?=[A-ZÄÖÜ„])/g,x;while((x=re.exec(c.data)))if(len+x.index>22){m=c;bis=x.index+x[0].length;break}if(m)break}
   len+=c.textContent.length;c=c.nextSibling}
  if(!m)return;var r=m.splitText(bis),s=D.createElement('span');s.className='hmr';p.insertBefore(s,r);while(s.nextSibling)s.appendChild(s.nextSibling);
  if(s.textContent.trim().length<25){while(s.firstChild)p.insertBefore(s.firstChild,s);s.remove();return}
  var b=D.createElement('button');b.type='button';b.className='hmb';b.textContent='Mehr';b.setAttribute('aria-expanded','false');p.insertBefore(b,s);
  b.addEventListener('click',function(){var o=p.classList.toggle('auf');b.setAttribute('aria-expanded',o?'true':'false');b.textContent=o?'Weniger':'Mehr';if(o)p.appendChild(b);else p.insertBefore(b,s)})});
})();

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
 var w=D.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){RE.lastIndex=0;return RE.test(n.nodeValue)&&!n.parentNode.closest('.syk,.abl')&&!bad(n.parentNode,root)?1:3}}),L=[];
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

 /* ===== 2. Karte aus der Suche öffnen: im Technologiebaum aufgeklappt ===== */
 function openCard(id){var card=D.getElementById(id);if(!card)return;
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
   h.addEventListener('keydown',function(e){if(e.target===h&&(e.key==='Enter'||e.key===' ')){e.preventDefault();klapp(c,!c.classList.contains('uxkz'))}});
   c.addEventListener('click',function(e){if(e.target.closest('a,.tt,.qs,.gl,button'))return;var zu=c.classList.contains('uxkz');if(zu)klapp(c,false);else if(h.contains(e.target))klapp(c,true)})});
  if(n){var b=D.createElement('div');b.className='uxbar fkbar';b.setAttribute('role','group');b.setAttribute('aria-label','Ansicht der Karten');b.innerHTML='<span class="fkt">Antippen zeigt mehr</span><div class="uxg uxr"><button type="button" class="uxc uxt" data-a="zu">Kurz</button><button type="button" class="uxc uxt" data-a="auf">Ausführlich</button></div>';
   b.addEventListener('click',function(e){var x=e.target.closest('.uxt');if(x)setAnsicht(x.dataset.a==='zu')});
   var i=t.querySelector(':scope > .inreiter');if(i)i.appendChild(b);else t.insertBefore(b,t.firstChild)}})}
 function bar(pg){if(!pg.querySelector('.ttree,.card[data-th]')||pg.querySelector('.uxbar'))return;
  var cards=[].slice.call(pg.querySelectorAll('.ftgrid > .card[id]'));if(cards.length<4)return;
  var vds=[],eds=[];cards.forEach(function(c){c._vd=vdOf(c);c._ed=edOf(c);if(c._vd&&vds.indexOf(c._vd)<0)vds.push(c._vd);if(c._ed&&eds.indexOf(c._ed)<0)eds.push(c._ed)});
  var RK=['Komplexität 1','Komplexität 2','Komplexität 3','Sehr gefragt','Sehr stark','Stark','Lohnt sich','Leicht','Mittel','Schwer','Große Wirkung','Gut','Situativ','Mittlere Wirkung','Ordentlich','Kleine Wirkung','Riskant','Eher nicht','Fraktionsplanet'];vds.sort(function(a,b){var i=RK.indexOf(a),j=RK.indexOf(b);return (i<0?99:i)-(j<0?99:j)});eds.sort(function(a,b){var o=ED.map(function(e){return e[1]});return o.indexOf(a)-o.indexOf(b)});
  pg.classList.add('kurz');
  var b=D.createElement('div');b.className='uxbar';b.setAttribute('role','group');b.setAttribute('aria-label','Karten filtern');
  function grp(lbl,key,vals){if(vals.length<2)return '';return '<div class="uxg"><span class="uxl">'+lbl+'</span><button type="button" class="uxc on" data-k="'+key+'" data-v="" aria-pressed="true">Alle</button>'+
   vals.map(function(v){return '<button type="button" class="uxc" data-k="'+key+'" data-v="'+esc(v)+'" aria-pressed="false">'+esc(v)+'</button>'}).join('')+'</div>'}
  var ths=[];cards.forEach(function(c){var t=c.dataset.th;if(t&&ths.indexOf(t)<0)ths.push(t)});if(ths.length)pg.classList.add('liste');
  b.innerHTML='<input type="search" class="uxs" placeholder="Karte suchen" aria-label="Karte suchen">'+grp('Art','th',ths).replace('uxg','uxg uxa')+'<button type="button" class="uxf" aria-expanded="false"'+(vds.length<2&&eds.length<2&&ths.length<2?' hidden':'')+'>Filter<span></span></button>'+grp('Bewertung','vd',vds)+grp('Erweiterung','ed',eds)+
   '<div class="uxg uxr"><span class="uxn" aria-live="polite"></span><span class="uxl">Ansicht</span><button type="button" class="uxc uxt" data-a="zu">'+(ths.length?'Liste':'Kurz')+'</button><button type="button" class="uxc uxt" data-a="auf">Ausführlich</button></div>';
  var first=cards[0].closest('.ftgrid'),anchor=first.previousElementSibling&&first.previousElementSibling.classList.contains('tcolh')?first.previousElementSibling:first;
  var top=anchor;var sub=null,p=anchor.previousElementSibling;while(p&&!sub){if(p.classList.contains('sub'))sub=p;p=p.previousElementSibling}
  if(sub){var after=sub.nextElementSibling;while(after&&after.classList&&after.classList.contains('hinfo'))after=after.nextElementSibling;top=after||anchor}
  top.parentNode.insertBefore(b,top);
  var F={vd:'',ed:'',th:''},su=b.querySelector('.uxs'),leer=D.createElement('p');leer.className='uxleer';leer.hidden=true;leer.textContent='Keine Karte passt. Suche kürzen oder Filter auf „Alle“ stellen.';b.parentNode.insertBefore(leer,b.nextSibling);
  function glatt(t){return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘]/g,"'")}
  function apply(){var n=0,q=glatt(su.value.trim());cards.forEach(function(c){if(q&&!c._tx)c._tx=glatt(c.textContent);var ok=(!F.vd||c._vd===F.vd)&&(!F.ed||c._ed===F.ed)&&(!F.th||c.dataset.th===F.th)&&(!q||c._tx.indexOf(q)>-1);c.classList.toggle('uxhide',!ok);if(ok)n++;
    var nd=pg.querySelector('.ttree a.tnode[href="#'+c.id+'"]');if(nd)nd.classList.toggle('uxdim',!ok)});
   [].forEach.call(pg.querySelectorAll('.ftgrid'),function(g){var any=g.querySelector('.card[id]:not(.uxhide)');g.classList.toggle('uxhide',!any&&!!g.querySelector('.card[id]'));
    var h=g.previousElementSibling;if(h&&h.classList.contains('tcolh'))h.classList.toggle('uxhide',!any&&!!g.querySelector('.card[id]'))});
   var nf=(F.vd?1:0)+(F.ed?1:0)+(F.th?1:0);leer.hidden=n>0;b.querySelector('.uxf span').textContent=nf?' ('+nf+')':'';b.querySelector('.uxf').classList.toggle('an',!!nf);
   b.querySelector('.uxn').textContent=nf||F.th||q?n+' von '+cards.length+' Karten':cards.length+' Karten'}
  su.addEventListener('input',apply);
  b.addEventListener('click',function(e){var f=e.target.closest('.uxf');if(f){var o=b.classList.toggle('auf');f.setAttribute('aria-expanded',o?'true':'false');return}
   var c=e.target.closest('.uxc:not(.uxt)');if(c){F[c.dataset.k]=c.dataset.v;[].forEach.call(b.querySelectorAll('.uxc[data-k="'+c.dataset.k+'"]'),function(x){var on=x===c;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on?'true':'false')});apply();return}
   var t=e.target.closest('.uxt');if(!t)return;var zu=t.dataset.a==='zu';setAnsicht(zu)});
  ALLE=ALLE.concat(cards);
  cards.forEach(function(c){var h=c.querySelector('.ftc-h');if(!h)return;h.classList.add('uxhd');h.tabIndex=0;h.setAttribute('role','button');h.setAttribute('aria-expanded','true');
   c.addEventListener('click',function(e){if(!c.classList.contains('uxkz')||h.contains(e.target)||e.target.closest('a,.tt,.qs,.gl'))return;klapp(c,false)});
   h.addEventListener('click',function(e){if(e.target.closest('a,.tt,.qs,.gl'))return;var z=!c.classList.contains('uxkz');c.classList.toggle('uxkz',z);h.setAttribute('aria-expanded',z?'false':'true')});
   h.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();h.click()}})});
  if(!S.lang)cards.forEach(function(c){klapp(c,true)});
  apply()}

 /* ===== 4. Fortschritt im Lernpfad ===== */
 var CH=[].slice.call(D.querySelectorAll('.page:not(.fpage) .fhead[id]')).filter(function(f){var k=f.querySelector('.kick');return k&&/GRUNDLAGEN · KAPITEL/.test(k.textContent)});
 var NCH=CH.length;
 function navEntry(id){var a=D.querySelector('aside details.fx a[href="#'+id+'"]');return a&&a.closest('details.fx')}
 function renderProg(){var done=CH.filter(function(f){return S.read.indexOf(f.id)>-1}).length;
  CH.forEach(function(f){var d=navEntry(f.id),r=S.read.indexOf(f.id)>-1;if(d)d.classList.toggle('uxdone',r);
   var pb=f.parentNode.querySelector('.uxprog');if(pb){pb.querySelector('.uxpf').style.width=Math.round(done/NCH*100)+'%';
    pb.querySelector('.uxpt').textContent=done+' von '+NCH+' Kapiteln gelesen'+(r?' · dieses ✓':'');
    var mb=pb.querySelector('.uxmk');mb.textContent=r?'Als ungelesen markieren':'Als gelesen markieren';mb.setAttribute('aria-pressed',r?'true':'false')}});
  var nx=null,PF=TI4PFAD.map(function(x){return D.getElementById(x[0])}),pd=PF.filter(function(f){return S.read.indexOf(f.id)>-1}).length;PF.forEach(function(f){var r=S.read.indexOf(f.id)>-1,a=D.querySelector('.lw a[href="#'+f.id+'"]');if(!r&&!nx)nx=f;if(a){a.classList.toggle('fertig',r);a.classList.remove('jetzt')}});
  var na=nx&&D.querySelector('.lw a[href="#'+nx.id+'"]'),ln=D.getElementById('lpNext'),li=D.getElementById('lpInfo');if(na)na.classList.add('jetzt');
  if(ln){ln.href=nx?'#'+nx.id:'#galerie';ln.textContent=!nx?'Jetzt deine Fraktion lesen':'Mit Schritt '+(PF.indexOf(nx)+1)+(pd?' weitermachen':' beginnen')}
  if(li)li.textContent=!nx?'Alles gelesen. Jetzt fehlt nur noch deine Fraktion.':pd?pd+' von 4 Schritten vor der ersten Partie gelesen.':'Vier Schritte vor der ersten Partie, zusammen etwa 17 Minuten.';
  var sm=D.querySelector('aside details.ag[data-g="grund"] > summary .agt');if(sm){var c=sm.querySelector('.uxcnt');if(!c){c=D.createElement('span');c.className='uxcnt';sm.appendChild(c)}c.textContent=done+' von '+NCH+' gelesen';D.querySelector('aside').style.setProperty('--lp',Math.round(done/NCH*100)+'%')}}
 function mark(id,on){var i=S.read.indexOf(id);if(on&&i<0)S.read.push(id);if(!on&&i>-1)S.read.splice(i,1);save();renderProg()}
 CH.forEach(function(f){var pb=D.createElement('div');pb.className='uxprog';
  pb.innerHTML='<div class="uxpb" aria-hidden="true"><div class="uxpf"></div></div><span class="uxpt"></span><button type="button" class="uxmk">Als gelesen markieren</button>';
  f.insertAdjacentElement('afterend',pb);
  /* Die Nummer steht schon groß im Kreis – im Titel nur für Suche und Pfadzeile behalten */
  var h1=f.querySelector('h1');if(h1&&f.querySelector('.em'))h1.innerHTML=h1.innerHTML.replace(/^(\d+ · )/,'<span class="hnr">$1</span>');
  pb.querySelector('.uxmk').addEventListener('click',function(){mark(f.id,S.read.indexOf(f.id)<0)});
  var pg=f.closest('.page'),pager=pg.querySelector('.gpager');
  if(pager&&'IntersectionObserver'in window){new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&pg.classList.contains('on')&&S.read.indexOf(f.id)<0){mark(f.id,true)}})},{threshold:.6}).observe(pager)}
  if(pager)pager.addEventListener('click',function(e){if(e.target.closest('a.nx'))mark(f.id,true)},true);
  /* Kapitel 1: Mit dem Schnelldurchlauf ist Schritt 1 geschafft, das Lexikon ist zum Nachschlagen */
  var zn=pg.querySelector('.zwn');if(zn&&'IntersectionObserver'in window)new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&pg.classList.contains('on')&&S.read.indexOf(f.id)<0)mark(f.id,true)})},{threshold:.6}).observe(zn)});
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
  [].forEach.call(list,function(el){if(el.dataset.lc||el.classList.contains('syz'))return;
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
 function akt(){var pg=D.querySelector('.page.on');if(!pg)return;var h=location.hash.slice(1),k=pg.id==='pg-home'?(h==='galerie'||h==='lernpfad'?h:'home'):pg.classList.contains('fpage')?'galerie':pg.querySelector('#zst')?'zst':pg.querySelector('.uxprog')?'lernpfad':'';
  [].forEach.call(n.querySelectorAll('a'),function(a){if(a.dataset.u===k)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})}
 addEventListener('hashchange',function(){setTimeout(akt,0)});akt();
 /* Erneutes Antippen springt wieder an die Stelle, auch wenn die Adresse gleich bleibt */
 n.addEventListener('click',function(e){var a=e.target.closest('a');if(a){if(location.hash===a.getAttribute('href')){e.preventDefault();window.TI4nav(a.dataset.u)}return}
  if(e.target.closest('button')){window.TI4suche()}});
})();

/* ---------- Barrierefreiheit: Sprungknopf und Überschriften in richtiger Reihenfolge ---------- */
(function(){var D=document,s=D.querySelector('.sprung');
 if(s)s.addEventListener('click',function(e){e.preventDefault();var h=D.querySelector('.page.on h1');if(!h)return;h.tabIndex=-1;h.focus()});
 D.addEventListener('focusin',function(e){var a=e.target,z=a.closest&&a.closest('.spr');if(z&&a.matches(':focus-visible')){var r=a.getBoundingClientRect(),q=z.getBoundingClientRect();if(r.right>q.right-16)z.scrollLeft+=r.right-q.right+16;else if(r.left<q.left+16)z.scrollLeft-=q.left+16-r.left}});
 [].forEach.call(D.querySelectorAll('.page'),function(pg){var T=pg.querySelectorAll('.tabp');[].forEach.call(T.length?T:[pg],function(w){var vor=1;
  [].forEach.call(w.querySelectorAll('h1,h2,h3,h4,.sub'),function(h){if(h.getAttribute('role')==='button')return;
   var u=h.classList.contains('sub'),n=u?2:+h.tagName[1],l=Math.min(n,vor+1);if(u)h.setAttribute('role','heading');if(u||l!==n)h.setAttribute('aria-level',l);vor=l})})})})();
