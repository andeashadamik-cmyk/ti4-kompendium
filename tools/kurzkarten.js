// Bereitet die Kurzkarten im Browser vor und passt jede Karte in ihre Seite ein.
// SY (Technologiesymbole) setzt bauen.py davor.
window.fertig = (async () => {
  await document.fonts.ready;
  for (const i of document.querySelectorAll('.tsy')) { const m = new Image(); m.className = 'ts'; m.src = SY[i.dataset.t]; i.replaceWith(m); }
  const geladen = q => Promise.all([...document.querySelectorAll(q)].map(m => m.decode().catch(() => {})));
  await geladen('img');
  // Porträts als kleine JPEGs, sonst wird die PDF-Datei sehr groß
  for (const m of document.querySelectorAll('img.jp')) {
    const b = m.closest('.band') ? 288 : 150, c = document.createElement('canvas');
    c.width = b; c.height = Math.round(b * m.naturalHeight / m.naturalWidth);
    const x = c.getContext('2d'); x.fillStyle = '#10162b'; x.fillRect(0, 0, c.width, c.height); x.drawImage(m, 0, 0, c.width, c.height);
    m.src = c.toDataURL('image/jpeg', .84);
  }
  await geladen('img.jp');
// Probiert Anordnungen durch und nimmt die mit den wenigsten Kürzungen
for(const f of document.querySelectorAll(".fit")){const start=f.innerHTML;
function setze(lay){f.innerHTML=start;f.style.fontSize="7.9pt";let s=7.9,cut=0;const ov=()=>f.scrollHeight>f.clientHeight+1,$=q=>f.querySelector(q);
const links=$(".g").children[0];if(lay&2)links.append($(".mib"));if(lay&1)links.append($(".ftb"));if(lay&4)$(".win .g").children[0].append($(".held"));
while(ov()&&s>6.45){s-=.1;f.style.fontSize=s+"pt"}
const tr=[...f.querySelectorAll(".tr")].sort((a,b)=>(+b.dataset.p)-(+a.dataset.p));while(ov()&&tr.length){tr.shift().remove();cut++}
const shs=[...f.querySelectorAll(".sh")].reverse();while(ov()&&shs.length){const x=shs.shift();x.textContent=x.dataset.s;cut++}
return{lay,s,cut,ov:ov()?1:0}}
let best=null;for(let l=0;l<8;l++){const r=setze(l);if(!best||r.ov<best.ov||r.ov==best.ov&&(r.cut<best.cut||r.cut==best.cut&&r.s>best.s+.01))best=r}
setze(best.lay);f.dataset.cut=best.cut;f.dataset.ov=best.ov}
})();
