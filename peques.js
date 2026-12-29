// RussTrainer · perfil para peques. Se prende en la rutina de la alumna: config.peques = true.
// Los ejercicios salen de la rutina normal (tipo checklist). El dibujo se elige por el nombre del ejercicio (o por item.pose).
(function(){
  'use strict';
  const esc = s=> String(s == null ? '' : s).replace(/[&<>"']/g, c=> ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  const norm = s=> String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  const DISCOS = ['#FF9440','#62BF4B','#FF6BAE','#3E82E8','#FFC42E'], NOMBRES = ['el disco naranja','el disco verde','el disco rosa','el disco azul','el asa amarilla'];
  // fondo, fuerte, botón, tinta, texto de color
  const COLOR = [['#FFE9D8','#FF9440','#FFAE6E','#4f2500','#9A4500'],['#E2F5DC','#62BF4B','#8FD67C','#17400d','#2A6E18'],['#FFE1EF','#FF6BAE','#FF8FC2','#4b0f2e','#B2266A'],['#DDEAFC','#3E82E8','#8AB6F7','#0d2f60','#1D56AA'],['#FFF3CF','#FFC42E','#FFD35E','#473300','#7A5800']];
  const TEMAS = { 'la selva':'🐸', 'punteria':'🎯', 'el circo':'🎪', 'superheroes':'🦸‍♀️', 'la fiesta del dado':'🎲' };

  // ---------- La muñequita: cada pose son 22 números (cabeza, hombros, cadera, 2 brazos, 2 piernas) y se mueve entre A y B ----------
  const espejo = a=>{ const m = []; for(let i = 0; i < 22; i += 2) m.push(200 - a[i], a[i+1]); return [...m.slice(0,6), ...m.slice(10,14), ...m.slice(6,10), ...m.slice(18,22), ...m.slice(14,18)]; };
  const swap = a=> [...a.slice(0,6), ...a.slice(10,14), ...a.slice(6,10), ...a.slice(18,22), ...a.slice(14,18)];
  const bi = (b, br, pi)=> [...b, ...br, 200-br[0], br[1], 200-br[2], br[3], ...pi, 200-pi[0], pi[1], 200-pi[2], pi[3]];
  const si = (b, br, pi)=> [...b, ...br, ...br, ...pi, ...pi];
  const F = [100,36,100,58,100,92], PIE = [92,117,88,140];
  const baile = [94,37,96,59,104,93, 73,52,64,32, 122,72,136,60, 92,116,88,140, 117,114,113,140];
  const cuerda = [95,36,97,58,101,92, 77,76,72,95, 120,72,128,83, 94,116,98,139, 118,108,130,122];
  const corre = [108,38,102,60,97,93, 118,76,129,66, 84,74,76,88, 118,102,112,122, 98,117,95,140];
  const pasea = [101,36,99,58,97,92, 99,77,100,96, 88,76,83,91, 107,115,113,139, 90,116,81,137];
  const oso = [156,88,134,84,74,74, 144,110,150,138, 130,112,124,138, 64,104,50,138, 82,108,78,138];
  const cangrejo = [56,84,72,102,120,108, 60,120,50,138, 72,120,66,138, 146,92,158,138, 140,94,142,138];
  const P = {
    'a bailar':      { a:baile, b:espejo(baile), ms:900, snd:'' , txt:'Muévete como quieras con la música.' },
    'el globo':      { a:bi(F,[82,78,77,95],[93,117,90,140]), b:bi([100,34,100,56,100,90],[74,42,86,16],[93,115,90,140]), ms:2800, snd:'aire', txt:'Sube los brazos y toma aire. Bájalos y suéltalo despacio.' },
    'rana':          { a:bi(F,[80,78,93,76],PIE), b:bi([100,62,100,84,100,115],[80,102,93,101],[70,112,78,140]), ms:1300, snd:'croac', prop:'pesa', txt:'Baja en cuclillas con la pesa en las manos y vuelve a subir.' },
    'oso':           { lado:1, a:oso, b:swap(oso), ms:800, snd:'paso', txt:'Camina en manos y pies, con la cola arriba.' },
    'canguro':       { lado:1, a:si([106,52,101,74,90,104],[108,88,120,80],[110,116,96,140]), b:si([102,24,99,46,96,80],[108,64,119,55],[103,101,92,121]), ms:620, snd:'boing', txt:'Da saltitos suaves y cae con las rodillas dobladas.' },
    'cangrejo':      { lado:1, a:cangrejo, b:swap(cangrejo), ms:800, snd:'paso', txt:'Panza arriba, camina con las manos y los pies.' },
    'flamenco':      { a:[100,36,100,58,100,92, 70,60,46,54, 130,60,154,54, 78,106,97,118, 102,116,101,140], b:[97,37,98,59,100,92, 70,64,46,66, 128,56,152,42, 77,105,97,117, 102,116,101,140], ms:1700, snd:'', txt:'Equilibrio en una pierna. En la segunda vuelta cambia de pierna.' },
    'tiro y rana':   { lado:1, a:[62,50,58,72,50,102, 52,88,42,96, 66,90,76,100, 68,114,56,140, 68,114,56,140], b:[66,36,62,58,60,92, 80,64,97,57, 56,76,52,92, 64,116,58,140, 64,116,58,140], ms:1400, snd:'aro', prop:'aro', txt:'Lanza un aro al poste y haz 3 sentadillas.' },
    'tiro flamenco': { lado:1, a:[60,37,58,59,58,92, 50,76,40,88, 68,76,78,88, 78,104,66,120, 58,116,55,140], b:[66,36,62,58,60,92, 80,64,97,57, 54,74,44,84, 80,106,66,120, 59,116,56,140], ms:1500, snd:'aro', prop:'aro', txt:'Lanza los aros parada en una sola pierna.' },
    'carrera de aros':{ lado:1, a:corre, b:swap(corre), ms:460, snd:'paso', prop:'aromano', txt:'Corre a buscar un aro, tráelo y ponlo en el poste.' },
    'puente':        { lado:1, a:si([40,126,62,131,102,134],[80,139,96,139],[134,110,138,139]), b:si([40,126,62,127,104,108],[80,137,96,139],[136,103,138,139]), ms:1500, snd:'sube', prop:'aropiso', txt:'Acuéstate, sube la cola y pasa el aro por debajo.' },
    'tiro sentada':  { lado:1, a:si([40,125,60,130,94,133],[72,118,86,124],[118,111,132,139]), b:si([92,72,88,95,92,130],[104,90,121,84],[118,109,132,139]), ms:1500, snd:'aro', prop:'aro', txt:'Acuéstate, siéntate y lanza el aro.' },
    'la forzuda':    { a:bi(F,[78,76,76,62],PIE), b:bi(F,[76,42,76,18],PIE), ms:1500, snd:'sube', prop:'barra', txt:'Levanta la barra sobre tu cabeza y bájala despacito.' },
    'cuerda floja':  { a:cuerda, b:espejo(cuerda), ms:1300, snd:'paso', prop:'barra', linea:1, txt:'Camina por una línea del piso con la barra en las manos.' },
    'la grua':       { lado:1, a:si([100,36,98,58,95,92],[101,76,107,92],[99,116,95,140]), b:si([134,60,113,73,82,92],[114,90,115,109],[97,115,95,140]), ms:1600, snd:'baja', prop:'discos', txt:'Espalda recta: baja la barra al piso y vuelve a subir.' },
    'payaso saltarin':{ a:bi(F,[82,77,80,93],[95,117,94,140]), b:bi([100,31,100,53,100,87],[73,42,80,19],[84,109,72,132]), ms:600, snd:'boing', txt:'Salta abriendo y cerrando brazos y piernas.' },
    'la estatua':    { lado:1, a:si([153,84,130,97,88,109],[131,137,153,138],[60,123,31,138]), b:si([153,82,130,95,88,107],[131,137,153,138],[60,122,31,138]), ms:1800, snd:'', txt:'Cuerpo recto como una tabla. ¡Que nadie te mueva!' },
    'cohete':        { a:bi([100,62,100,84,100,115],[72,100,71,82],[70,112,78,140]), b:bi([100,32,100,54,100,88],[74,42,72,18],[92,113,89,137]), ms:1200, snd:'cohete', prop:'mancuernas', txt:'Baja en cuclillas y despega con los brazos arriba.' },
    'superfuerza':   { a:bi(F,[78,79,70,97],PIE), b:bi(F,[78,79,66,62],PIE), ms:1200, snd:'sube', prop:'mancuernas', txt:'Dobla los brazos con las mancuernas y bájalas despacio.' },
    'a volar':       { lado:1, a:si([146,119,122,130,82,134],[146,134,166,137],[58,136,32,138]), b:si([146,100,122,118,82,133],[148,106,172,98],[57,129,32,114]), ms:1500, snd:'viento', txt:'Panza abajo, sube los brazos y las piernas a la vez.' },
    'escudo':        { lado:1, a:[152,74,130,88,86,108, 131,112,132,138, 132,112,136,138, 60,122,31,138, 60,122,31,138], b:[152,73,130,87,86,107, 131,112,132,138, 144,108,127,92, 60,122,31,138, 60,122,31,138], ms:1000, snd:'toc', txt:'En plancha, toca un hombro y después el otro.' },
    'supervelocidad':{ lado:1, a:corre, b:swap(corre), ms:360, snd:'paso', txt:'Corre en el lugar con las rodillas arriba.' },
    'paseo con la pesa':{ lado:1, a:pasea, b:[...pasea.slice(0,10), 108,76,114,90, 90,116,81,137, 107,115,113,139], ms:900, snd:'paso', prop:'pesalado', txt:'Pasea por la casa con la pesa. En la segunda vuelta cambia de mano.' },
    'baila y estatua':{ a:baile, b:espejo(baile), ms:900, snd:'', txt:'Baila y, cuando pare la música, quédate como estatua.' }
  };
  const DADO = [['rana'],['canguro'],['paseo con la pesa'],['baila y estatua'],['a volar'],['rana','oso','flamenco','payaso saltarin']];
  const TIT = { 'rana':'Rana','oso':'Oso','canguro':'Canguro','flamenco':'Flamenco','paseo con la pesa':'Paseo con la pesa','baila y estatua':'Baila y estatua','a volar':'A volar','payaso saltarin':'Payaso saltarín' };
  const L = (x1,y1,x2,y2,c,w)=> `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const C = (x,y,r,c)=> `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const ARO = (x,y,rx,ry,c)=> `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx}" ry="${ry}" fill="none" stroke="${c}" stroke-width="4"/>`;
  function mancuerna(x, y){ let o = L(x-13, y, x+13, y, '#F0503C', 5); [-1,1].forEach(s=> [[DISCOS[0],20],[DISCOS[1],15],[DISCOS[3],10]].forEach((d,i)=>{ o += `<rect x="${(x + s*(9+i*5) - 2.5).toFixed(1)}" y="${y - d[1]/2}" width="5" height="${d[1]}" rx="2" fill="${d[0]}"/>`; })); return o; }
  function pesaChica(x, y){ let o = `<path d="M${x-8} ${y+7}V${y+2}a8 8 0 0 1 16 0v5" fill="none" stroke="#FFC42E" stroke-width="5"/>`; [[DISCOS[3],16],[DISCOS[2],22],[DISCOS[1],27],[DISCOS[0],32]].forEach((d,i)=>{ o += `<rect x="${x-d[1]/2}" y="${y+6+i*6}" width="${d[1]}" height="6" rx="2.5" fill="${d[0]}"/>`; }); return o; }
  function poste(x){ return `<rect x="${x-14}" y="137" width="28" height="9" rx="4" fill="#3E82E8"/>` + L(x, 137, x, 100, '#FFC42E', 7); }
  // t: 0 en la pose A, 1 en la pose B. f: fase del ciclo completo (0 a 1), para lo que vuela en un solo sentido.
  function muneca(id, t, f){
    const g = P[id] || P['a bailar'], a = g.a.map((v, i)=> +(v + (g.b[i] - v) * t).toFixed(1)), lado = !!g.lado, q = lado ? 0 : 13, hq = lado ? 0 : 6, piel = '#F2B98F', pelo = '#6B3E26';
    const hx = a[0], hy = a[1], sx = a[2], sy = a[3], px = a[4], py = a[5]; let o = '';
    o += g.linea ? L(15,146,185,146,'#FF6BAE',5) : L(25,146,175,146,'rgba(47,42,74,.13)',4);
    if(g.prop === 'aro') o += poste(168);
    if(g.prop === 'aromano') o += poste(178);
    o += L(px-hq,py,a[14],a[15],piel,10) + L(a[14],a[15],a[16],a[17],piel,10) + L(px+hq,py,a[18],a[19],piel,10) + L(a[18],a[19],a[20],a[21],piel,10);
    o += L(a[16]-(lado?0:3),a[17]+1,a[16]+(lado?5:0),a[17]+1,'#F0503C',9) + L(a[20],a[21]+1,a[20]+(lado?5:3),a[21]+1,'#F0503C',9);
    const ux = px-sx, uy = py-sy, un = Math.hypot(ux, uy) || 1;
    const b1 = L(sx-q,sy+5,a[6],a[7],piel,8) + L(a[6],a[7],a[8],a[9],piel,8), b2 = L(sx+q,sy+5,a[10],a[11],piel,8) + L(a[10],a[11],a[12],a[13],piel,8);
    if(lado) o += b2;
    o += L(px-hq,py,px+hq,py+1,'#3E82E8',20) + L((sx+ux/un*8).toFixed(1),(sy+uy/un*8).toFixed(1),(px-ux/un*15).toFixed(1),(py-uy/un*15).toFixed(1),'#FFC42E',26);
    o += lado ? L(hx-12,hy-4,hx-24,hy+8,pelo,8) : C(hx-17,hy-9,7,pelo) + C(hx+17,hy-9,7,pelo);
    o += C(hx-(lado?2:0),hy-3,17,pelo) + C(hx+(lado?3:0),hy+1,14,piel);
    const e = lado ? 5 : 0; o += C(hx-5+e,hy,2,'#2f2a4a') + C(hx+5+e,hy,2,'#2f2a4a') + `<path d="M${hx-4+e} ${hy+6}q4 4 8 0" fill="none" stroke="#2f2a4a" stroke-width="2" stroke-linecap="round"/>`;
    const brazos = lado ? b1 : b1 + b2, mx = (a[8]+a[12])/2, my = (a[9]+a[13])/2;
    if(g.prop === 'barra'){
      const r = Math.atan2(a[13]-a[9], a[12]-a[8]) * 57.3; let b = `<g transform="translate(${mx} ${my}) rotate(${r.toFixed(1)})">` + L(-84,0,84,0,'#F0503C',6);
      [-1,1].forEach(s=> [0,1,2,3].forEach(i=>{ const h = [42,34,27,21][i]; b += `<rect x="${s*(50+i*9)-4}" y="${-h/2}" width="8" height="${h}" rx="3.5" fill="${DISCOS[i]}"/>`; }));
      o += brazos + b + '</g>' + C(a[8],a[9],5,piel) + C(a[12],a[13],5,piel);
    } else if(g.prop === 'discos'){ o += brazos; [21,17,13,9].forEach((r, i)=>{ o += C(a[8],a[9]+4,r,DISCOS[i]); }); o += C(a[8],a[9]+4,4,'#F0503C'); }
    else if(g.prop === 'pesa') o += pesaChica(mx, my-2) + brazos;
    else if(g.prop === 'pesalado') o += pesaChica(a[8], a[9]) + brazos + C(a[8],a[9]+1,5,piel);
    else if(g.prop === 'mancuernas') o += brazos + mancuerna(a[8],a[9]) + mancuerna(a[12],a[13]) + C(a[8],a[9],4,piel) + C(a[12],a[13],4,piel);
    else if(g.prop === 'aromano') o += brazos + ARO(a[8]+4, a[9]-2, 9, 9, DISCOS[1]);
    else if(g.prop === 'aropiso'){ if(t > .55) o += ARO(88 + 34 * Math.max(0, Math.min(1, (f-.3)/.4)), 140, 12, 4, DISCOS[1]); else o += ARO(f < .5 ? 88 : 122, 142, 12, 3, DISCOS[1]); o += brazos; }
    else if(g.prop === 'aro'){
      const mano = [a[8]+5, a[9]-3], sal = [g.b[8]+5, g.b[9]-3]; let x = mano[0], y = mano[1], ry = 9;
      if(f > .45){ const k = Math.min(1, (f-.45)/.27); x = sal[0] + (168-sal[0])*k; y = sal[1] + (130-sal[1])*k*k - Math.sin(k*Math.PI)*22; ry = 9 - 5*k; }
      o += brazos + ARO(x, y, 10, +ry.toFixed(1), DISCOS[1]);
    } else o += brazos;
    return o;
  }
  function pesaGrande(on5, cae){ // on5: qué discos están ganados, cae: cuál cae ahora (1 a 5)
    const w = [130,108,88,68]; let h = `<svg viewBox="0 0 150 150" aria-hidden="true"><g class="${cae === 5 ? 'pq-cae' : ''}"><path d="M62 47a19 19 0 1 1 26 0" fill="none" stroke="${on5[4] ? DISCOS[4] : '#DAD6EA'}" stroke-width="10" stroke-linecap="round"/></g>`;
    for(let i = 0; i < 4; i++){ const y = 122 - i*25, on = on5[i]; h += `<g class="${cae === i+1 ? 'pq-cae' : ''}"><rect x="${75-w[i]/2}" y="${y}" width="${w[i]}" height="22" rx="8" fill="${on ? DISCOS[i] : '#EAE7F4'}"/><text x="75" y="${y+16}" text-anchor="middle" font-size="14" font-weight="600" fill="${on ? '#fff' : '#8d87a8'}">${i+1}</text></g>`; }
    return h + '</svg>';
  }
  function dadoSvg(n){ const p = { 1:[[50,50]], 2:[[28,28],[72,72]], 3:[[28,28],[50,50],[72,72]], 4:[[28,28],[72,28],[28,72],[72,72]], 5:[[28,28],[72,28],[50,50],[28,72],[72,72]], 6:[[28,26],[72,26],[28,50],[72,50],[28,74],[72,74]] }[n]; return `<svg viewBox="0 0 100 100" aria-label="Dado: ${n}"><rect x="5" y="5" width="90" height="90" rx="20" fill="#fff" stroke="#FFC42E" stroke-width="6"/>${p.map(c=> C(c[0],c[1],8,'#2f2a4a')).join('')}</svg>`; }

  // ---------- Sonidos: todos se generan aquí, sin archivos ----------
  let ac = null, sal = null, ruidoBuf = null, musica = null;
  const lee = k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } };
  let mudo = lee('rt_pq_mudo') === '1';
  function audio(){
    if(!ac){
      try{ if(navigator.audioSession) navigator.audioSession.type = 'playback'; }catch(e){}
      try{ ac = new (window.AudioContext || window.webkitAudioContext)(); }catch(e){ return null; }
      const c = ac.createDynamicsCompressor(); sal = ac.createGain(); sal.gain.value = mudo ? 0 : .9; sal.connect(c); c.connect(ac.destination);
    }
    if(ac.state !== 'running'){ try{ const p = ac.resume(); if(p && p.catch) p.catch(()=>{}); }catch(e){} }
    return ac;
  }
  function tono(f0, f1, at, dur, tipo, vol, dest){
    if(!ac) return; const t = Math.max(ac.currentTime, at), o = ac.createOscillator(), g = ac.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f0, t); if(f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(dest || sal); o.start(t); o.stop(t + dur + .03);
  }
  function ruido(at, dur, f0, f1, vol, dest){
    if(!ac) return; if(!ruidoBuf){ ruidoBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = ruidoBuf.getChannelData(0); for(let i = 0; i < d.length; i++) d[i] = Math.random()*2 - 1; }
    const t = Math.max(ac.currentTime, at), s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruidoBuf; s.loop = true; b.type = 'bandpass'; b.Q.value = 1.2;
    b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur*.35); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(b); b.connect(g); g.connect(dest || sal); s.start(t); s.stop(t + dur + .03);
  }
  const SON = {
    pop: n=> tono(420, 760, n, .1, 'sine', .22),
    cuenta: n=> tono(660, 660, n, .16, 'triangle', .28),
    ya: n=>{ tono(990, 990, n, .4, 'triangle', .3); tono(1320, 1320, n + .02, .4, 'sine', .14); },
    tic: n=> tono(1100, 1100, n, .07, 'square', .06),
    descanso: n=>{ tono(784, 784, n, .3, 'sine', .22); tono(587, 587, n + .18, .45, 'sine', .22); },
    estrella: n=> [659,784,988,1319].forEach((f, i)=>{ tono(f, f, n + i*.08, .5, 'triangle', .2); tono(f*2, f*2, n + i*.08, .25, 'sine', .05); }),
    premio: n=>{ [523,523,523,698,880,784,880,1047].forEach((f, i)=> tono(f, f, n + [0,.14,.28,.42,.6,.78,.92,1.08][i], i === 7 ? .9 : .22, 'triangle', .24)); [262,349,440,523].forEach(f=> tono(f, f, n + 1.08, 1, 'sine', .1)); },
    disco: n=>{ tono(180, 90, n, .22, 'sine', .5); tono(1568, 1568, n + .05, .4, 'sine', .1); },
    dado: n=>{ for(let i = 0; i < 9; i++) ruido(n + i*.09 + i*i*.004, .05, 1800 - i*70, 900, .5); tono(740, 990, n + 1.1, .25, 'triangle', .22); },
    boing: n=> tono(170, 460, n, .22, 'sine', .16),
    croac: n=>{ tono(150, 105, n, .1, 'sawtooth', .09); tono(165, 95, n + .13, .16, 'sawtooth', .1); },
    paso: n=> tono(140, 70, n, .09, 'sine', .26),
    sube: n=> tono(330, 720, n, .3, 'triangle', .09),
    baja: n=> tono(620, 300, n, .35, 'triangle', .09),
    aro: n=>{ ruido(n, .25, 600, 1800, .12); tono(1480, 1480, n + .42, .35, 'triangle', .12); tono(2220, 2220, n + .44, .3, 'sine', .06); },
    cohete: n=>{ ruido(n, .5, 300, 2400, .45); tono(200, 700, n, .4, 'triangle', .07); },
    viento: n=> ruido(n, .8, 400, 1100, .45),
    toc: n=> tono(520, 380, n, .08, 'triangle', .18),
    aire: n=> ruido(n, 1.8, 500, 1300, .28)
  };
  function suena(k){ if(mudo || !SON[k]) return; try{ if(audio()) SON[k](ac.currentTime + .01); }catch(e){} }
  // Música propia para bailar: 4 compases que se repiten
  function musicaOn(){
    if(musica || mudo || !audio()) return;
    const g = ac.createGain(); g.gain.value = .55; g.connect(sal);
    const m = musica = { g, t: ac.currentTime + .08, c: 0, id: 0 }, paso = .24;
    const bajo = [131,196,110,175], mel = [[523,0,659,784,0,659,784,1047],[988,0,784,587,0,784,988,784],[880,0,659,523,0,659,880,1047],[698,0,880,1047,880,698,784,988]];
    const compas = ()=>{
      if(!musica || musica !== m) return; if(m.t < ac.currentTime) m.t = ac.currentTime + .05;
      while(m.t < ac.currentTime + 2.2){
        const k = m.c % 4;
        for(let i = 0; i < 8; i++){ const at = m.t + i*paso; if(mel[k][i]) tono(mel[k][i], mel[k][i], at, .2, 'triangle', .13, g); if(i % 2 === 0) tono(bajo[k]*(i % 4 ? 1.5 : 1), bajo[k]*(i % 4 ? 1.5 : 1), at, .2, 'sine', .28, g); if(i % 4 === 0) tono(130, 48, at, .14, 'sine', .45, g); if(i % 2) ruido(at, .05, 7000, 6000, .12, g); }
        m.t += 8*paso; m.c++;
      }
    };
    compas(); m.id = setInterval(compas, 700);
  }
  function musicaOff(){ const m = musica; if(!m) return; musica = null; clearInterval(m.id); try{ m.g.gain.setTargetAtTime(.0001, ac.currentTime, .05); setTimeout(()=>{ try{ m.g.disconnect(); }catch(e){} }, 500); }catch(e){} }
  // Voz del teléfono: lee el nombre y la explicación
  function callar(){ try{ window.speechSynthesis && speechSynthesis.cancel(); }catch(e){} }
  function habla(t){
    if(mudo) return; try{
      if(!window.speechSynthesis || !window.SpeechSynthesisUtterance) return; speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(t), vs = speechSynthesis.getVoices().filter(v=> /^es/i.test(v.lang));
      const v = vs.find(x=> /AR|UY|419|MX|US/i.test(x.lang.slice(3))) || vs[0]; if(v) u.voice = v; u.lang = v ? v.lang : 'es-MX'; u.rate = .95; u.pitch = 1.1; speechSynthesis.speak(u);
    }catch(e){}
  }

  // ---------- Pantallas ----------
  let cx = null, ui = null, raiz = null, raf = 0, luz = null;
  const seg = r=>{ const m = String(r || '').match(/(\d+(?:[.,]\d+)?)\s*(min|seg)?/i); if(!m) return 40; const n = parseFloat(m[1].replace(',', '.')); return Math.max(5, Math.round(/min/i.test(m[2] || '') ? n*60 : n)); };
  const nombreDia = d=> String(d).replace(/^(Mes \d+ - )?Semana \d+ - /, '').replace(/^Día \d+ - /, '');
  function semana(){ // la primera semana sin terminar; si están todas hechas, la última vuelve a empezar cada lunes
    const g = {}, or = []; Object.keys(cx.rutina).forEach(d=>{ const m = d.match(/^((?:Mes \d+ - )?Semana \d+) - /), k = m ? m[1] : 'Semana'; if(!g[k]){ g[k] = []; or.push(k); } g[k].push(d); });
    const fin = d=> (cx.data.completados[d] || {}).fin, hecho = d=> !!(fin(d) && fin(d).done);
    const k = or.find(s=> !g[s].every(hecho));
    if(k) return { dias:g[k], ok:hecho };
    const l = new Date(cx.hoy() + 'T12:00:00'); l.setDate(l.getDate() - (l.getDay() + 6) % 7); const lunes = l.getFullYear() + '-' + String(l.getMonth()+1).padStart(2,'0') + '-' + String(l.getDate()).padStart(2,'0');
    return { dias:g[or[or.length-1]] || [], ok:d=> hecho(d) && fin(d).date >= lunes };
  }
  // Con 5 días cada disco es el de su día; con otra cantidad se van sumando de abajo hacia arriba
  const discosDe = s=>{ if(s.dias.length === 5) return s.dias.map(s.ok); const n = Math.round(s.dias.filter(s.ok).length * 5 / (s.dias.length || 5)); return [0,1,2,3,4].map(i=> i < n); };
  function color(i){ const c = COLOR[((i % 5) + 5) % 5]; ['--f','--m','--b','--t','--a'].forEach((k, j)=> raiz.style.setProperty(k, c[j])); }
  function pinta(html, clase){ raiz.className = 'pq ' + (clase || ''); raiz.innerHTML = `<button type="button" class="pq-son" id="pq-son" aria-label="${mudo ? 'Prender sonidos' : 'Apagar sonidos'}" aria-pressed="${!mudo}">${icoSon()}</button><div class="pq-in">${html}</div>`; raiz.scrollTop = 0;
    const s = $('pq-son'); s.onclick = ()=>{ mudo = !mudo; try{ localStorage.setItem('rt_pq_mudo', mudo ? '1' : '0'); }catch(e){} if(mudo){ callar(); musicaOff(); } if(sal) sal.gain.value = mudo ? 0 : .9; s.innerHTML = icoSon(); s.setAttribute('aria-pressed', String(!mudo)); s.setAttribute('aria-label', mudo ? 'Prender sonidos' : 'Apagar sonidos'); if(!mudo){ suena('pop'); if(ui && ui.fase === 'juega' && bailable()) musicaOn(); } }; }
  const icoSon = ()=> `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4z" fill="currentColor"/>${mudo ? '<path d="M16 9.500l5 5M21 9.500l-5 5"/>' : '<path d="M15.500 9a4 4 0 0 1 0 6M18.300 6.500a8 8 0 0 1 0 11"/>'}</svg>`;
  const $ = id=> raiz.querySelector('#' + id);

  function inicio(){
    para(); ui = { scr:'inicio' }; const s = semana(), hoy = s.dias.findIndex(d=> !s.ok(d)); color(4);
    pinta(`<h1>¡Hola, ${esc(cx.nombre)}!</h1><p class="pq-sub">${hoy < 0 ? '¡Armaste tu pesa completa! El lunes empieza otra' : 'Cada día ganas un disco'}</p><div class="pq-pesa">${pesaGrande(discosDe(s))}</div>
      <div class="pq-dias">${s.dias.map((d, i)=>{ const c = COLOR[i % 5], nom = nombreDia(d), e = TEMAS[norm(nom)] || '⭐', ya = s.ok(d);
        return `<button type="button" data-d="${i}" class="${i === hoy ? 'hoy' : ''}" style="background:${i === hoy ? c[2] : c[0]};color:${c[3]}"><span class="pq-e" aria-hidden="true">${e}</span><span class="pq-n">${i === hoy ? '<small>Te toca · 15 minutos</small>' : ''}${esc(nom)}</span>${ya ? `<b style="color:${c[4]}">¡Hecho!</b>` : i === hoy ? '<b class="pq-j">Jugar</b>' : ''}</button>`; }).join('')}</div>
      <button type="button" class="pq-salir" id="pq-salir">${cx.salirTxt || 'Salir'}</button>`, 'pq-ini');
    raiz.querySelectorAll('[data-d]').forEach(b=> b.onclick = ()=>{ suena('pop'); abre(s.dias[+b.getAttribute('data-d')], +b.getAttribute('data-d')); });
    $('pq-salir').onclick = ()=>{ const c = cx; cerrar(); c.salir(); };
  }
  function abre(d, di){
    const its = cx.rutina[d] || [], juegos = its.map((it, i)=> ({ it, i })).filter(x=> x.it.tipo !== 'mensaje' && x.it.ejercicio);
    if(!juegos.length) return; ui = { scr:'dia', d, di, juegos, k:0, fase:'' }; color(di);
    const m = its.find(x=> x.tipo === 'mensaje'); if(!m || !(m.texto || m.audio)) return juego();
    const nom = nombreDia(d); para();
    pinta(`${atras()}<div class="pq-mid"><div class="pq-emo" aria-hidden="true">${TEMAS[norm(nom)] || '⭐'}</div><h1>${esc(nom)}</h1><p class="pq-txt">${esc(m.texto || '')}</p>${/^https:\/\//.test(m.audio || '') ? `<audio controls preload="none" src="${esc(m.audio)}"></audio>` : ''}</div><button type="button" class="pq-btn" id="pq-ok">¡Lista!</button>`);
    volver(); $('pq-ok').onclick = ()=>{ suena('pop'); juego(); }; habla(nom + '. ' + (m.texto || ''));
  }
  const atras = ()=> '<button type="button" class="pq-atras" id="pq-atras" aria-label="Volver al inicio"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>';
  const volver = ()=>{ $('pq-atras').onclick = ()=>{ suena('pop'); inicio(); }; };
  const actual = ()=> ui.juegos[ui.k];
  const esDado = ()=> /^tirada/.test(norm(actual().it.ejercicio));
  const pose = ()=>{ if(ui.pose) return ui.pose; const it = actual().it, k = norm(it.pose || it.ejercicio); return P[k] ? k : 'a bailar'; };
  const bailable = ()=> pose() === 'a bailar' || pose() === 'baila y estatua';
  function cabeza(){ const j = ui.juegos.map((x, i)=> i).filter(i=> i > 0 && i < ui.juegos.length - 1), n = j.indexOf(ui.k), total = j.length;
    const lab = n >= 0 ? 'Juego ' + (n+1) + ' de ' + total : ui.k === 0 ? 'Para empezar' : 'Para terminar', van = ui.k === 0 ? 0 : n >= 0 ? n : total;
    return `${atras()}<div class="pq-lab">${esc(nombreDia(ui.d))} · ${lab}</div><div class="pq-est" role="img" aria-label="${van} de ${total} estrellas">${j.map((x, i)=> `<i class="${i < van ? 'on' : ''}">★</i>`).join('')}</div>`; }
  function juego(){
    para(); const it = actual().it; ui.pose = null; ui.vueltas = Math.max(1, parseInt(String(it.series || '').match(/\d+/) || 1, 10)); ui.vuelta = 1; ui.seg = seg(it.reps);
    if(esDado()) return dado(); pantallaJuego(it.ejercicio, it.nota || P[pose()].txt);
  }
  function dado(){
    ui.fase = 'dado'; pinta(`${cabeza()}<div class="pq-mid"><h1>${esc(actual().it.ejercicio)}</h1><p class="pq-txt" id="pq-dt">Toca el dado y mira qué juego te toca.</p><button type="button" class="pq-dado" id="pq-dado" aria-label="Tirar el dado">${dadoSvg(5)}</button><div id="pq-op" class="pq-op" aria-live="polite"></div></div>`); volver();
    const b = $('pq-dado'); habla('Toca el dado'); b.onclick = ()=>{
      b.disabled = true; callar(); suena('dado'); b.classList.add('gira'); const mio = ui, k = ui.k; let v = 0; const gira = setInterval(()=>{ b.innerHTML = dadoSvg(1 + (v++ * 5 + 2) % 6); }, 90); ui.tirando = gira;
      let n = 1 + Math.floor(Math.random()*6); if(n === ui.ultimo) n = 1 + n % 6; ui.ultimo = n;
      setTimeout(()=>{ clearInterval(gira); if(ui !== mio || ui.k !== k || ui.fase !== 'dado') return; b.classList.remove('gira'); b.innerHTML = dadoSvg(n); const op = DADO[n-1];
        const va = id=>{ ui.pose = id; pantallaJuego(TIT[id], P[id].txt); };
        if(op.length === 1){ $('pq-dt').textContent = '¡Salió ' + n + '! ' + TIT[op[0]]; habla('¡Salió ' + n + '! ' + TIT[op[0]]); $('pq-op').innerHTML = '<button type="button" class="pq-btn" id="pq-va">¡Vamos!</button>'; $('pq-va').onclick = ()=>{ suena('pop'); va(op[0]); }; }
        else { $('pq-dt').textContent = '¡Salió 6! Tú eliges el juego.'; habla('¡Salió seis! Tú eliges'); $('pq-op').innerHTML = op.map(x=> `<button type="button" data-x="${x}">${TIT[x]}</button>`).join(''); raiz.querySelectorAll('[data-x]').forEach(z=> z.onclick = ()=>{ suena('pop'); va(z.getAttribute('data-x')); }); }
      }, 1100); };
  }
  function pantallaJuego(tit, txt){
    ui.fase = 'listo'; ui.left = ui.seg;
    pinta(`${cabeza()}<div class="pq-dib"><svg viewBox="0 -12 200 164" id="pq-m" role="img" aria-label="${esc(tit)}">${muneca(pose(), 1, .5)}</svg><div class="pq-321" id="pq-321" aria-live="assertive"></div></div>
      <h1>${esc(tit)}</h1><p class="pq-txt">${esc(txt)}</p><button type="button" class="pq-oye" id="pq-oye">Escuchar</button>
      <div class="pq-rel"><span id="pq-t">${reloj(ui.seg)}</span><small id="pq-v">${ui.vueltas > 1 ? 'Vuelta 1 de ' + ui.vueltas : ''}</small><div class="pq-bar"><b id="pq-b" style="width:100%"></b></div></div>
      <button type="button" class="pq-btn" id="pq-ok">¡Empezar!</button><button type="button" class="pq-pausa" id="pq-pausa" style="visibility:hidden">Pausa</button>`, 'pq-jue');
    volver(); const oir = ()=> habla(tit + '. ' + txt); $('pq-oye').onclick = oir; oir();
    $('pq-ok').onclick = ()=>{ if(ui.fase === 'listo') arranca(); else if(ui.fase === 'desc'){ ui.pausa = false; $('pq-pausa').textContent = 'Pausa'; ui.vuelta++; suena('ya'); callar(); corre1(); } else if(ui.fase !== 'cuenta' && ui.fase !== 'fin') hecho(); };
    $('pq-pausa').onclick = ()=>{ if(ui.pausa){ ui.pausa = false; ui.ult = Date.now(); if(ui.fase === 'juega' && bailable()) musicaOn(); } else { ui.pausa = true; musicaOff(); } suena('pop'); $('pq-pausa').textContent = ui.pausa ? 'Seguir' : 'Pausa'; };
    ui.pausa = false; ui.t0 = Date.now(); ui.lado = 0; anda();
  }
  const reloj = s=>{ s = Math.max(0, Math.ceil(s)); return s >= 60 ? Math.floor(s/60) + ':' + String(s % 60).padStart(2, '0') : String(s); };
  function arranca(){ callar(); audio(); ui.fase = 'cuenta'; ui.n = 3; $('pq-ok').textContent = 'Prepárate…'; prendeLuz(); const mio = ui, k = ui.k;
    const paso = ()=>{ if(ui !== mio || ui.k !== k || ui.fase !== 'cuenta') return; const e = $('pq-321'); if(ui.n > 0){ e.innerHTML = `<span>${ui.n}</span>`; suena('cuenta'); ui.n--; ui.tm = setTimeout(paso, 800); } else { e.innerHTML = ''; suena('ya'); corre1(); } }; paso(); }
  function corre1(){ ui.fase = 'juega'; ui.left = ui.seg; ui.tot = ui.seg; ui.ult = Date.now(); ui.t0 = Date.now(); ui.lado = 0; ui.tic = 0; $('pq-ok').textContent = '¡Lo hice!'; $('pq-pausa').style.visibility = 'visible'; raiz.classList.remove('desc'); $('pq-v').textContent = ui.vueltas > 1 ? 'Vuelta ' + ui.vuelta + ' de ' + ui.vueltas : ''; if(bailable()) musicaOn(); }
  function descansa(){ musicaOff(); ui.fase = 'desc'; ui.left = ui.tot = 20; ui.ult = Date.now(); ui.tic = 0; suena('descanso'); habla('Descansa y toma agua'); raiz.classList.add('desc'); $('pq-ok').textContent = '¡Ya puedo seguir!'; $('pq-v').textContent = 'Descansa y toma agua'; }
  function hecho(){
    if(ui.fase === 'fin') return; ui.fase = 'fin'; musicaOff(); callar(); cancelAnimationFrame(raf); clearTimeout(ui.tm); const hoy = cx.hoy(), ts = new Date().toISOString(), c = cx.data.completados[ui.d] || (cx.data.completados[ui.d] = {});
    c[actual().i] = { done:true, date:hoy, ts };
    const ultimo = ui.k === ui.juegos.length - 1;
    if(ultimo){ c.fin = { done:true, date:hoy, ts, pct:100 }; (cx.data.pqHist || (cx.data.pqHist = [])).push({ d:ui.d, date:hoy }); cx.guardar(); return premio(); }
    cx.guardar(); suena('estrella'); const mio = ui, est = raiz.querySelectorAll('.pq-est i'); if(ui.k > 0 && est[ui.k-1]) est[ui.k-1].className = 'on nuevo';
    $('pq-ok').textContent = '¡Muy bien!'; $('pq-pausa').style.visibility = 'hidden'; setTimeout(()=>{ if(ui !== mio || ui.fase !== 'fin') return; ui.k++; juego(); }, 1100);
  }
  function premio(){
    para(); const s = semana(), n = s.dias.filter(s.ok).length, g = discosDe(s), cae = s.dias.length === 5 ? ui.di + 1 : g.lastIndexOf(true) + 1, falta = s.dias.length - n, cual = NOMBRES[Math.max(0, cae - 1)]; ui = { scr:'premio' }; color(4);
    let conf = ''; for(let i = 0; i < 40; i++) conf += `<i style="left:${(i*37) % 100}%;background:${DISCOS[i % 5]};animation-delay:${(i % 10) * .18}s;animation-duration:${2.4 + (i % 7) * .3}s"></i>`;
    pinta(`<div class="pq-conf" aria-hidden="true">${conf}</div><div class="pq-mid"><h1>¡Bravo, ${esc(cx.nombre)}!</h1><p class="pq-sub">Ganaste ${cual}</p><div class="pq-pesa pq-gr">${pesaGrande(g, cae)}</div><p class="pq-txt">${falta > 0 ? (falta === 1 ? 'Te falta 1 para armar tu pesa completa' : 'Te faltan ' + falta + ' para armar tu pesa completa') : '¡Armaste tu pesa completa!'}</p></div><button type="button" class="pq-btn" id="pq-ok">Listo</button>`);
    suena('premio'); setTimeout(()=> suena('disco'), 500); setTimeout(()=>{ if(ui && ui.scr === 'premio') habla('¡Bravo, ' + cx.nombre + '! Ganaste ' + cual); }, 2100); $('pq-ok').onclick = ()=>{ suena('pop'); callar(); inicio(); };
  }
  const quieta = ()=>{ try{ return matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } };
  function anda(){
    cancelAnimationFrame(raf); const fijo = quieta(), paso = ()=>{
      raf = requestAnimationFrame(paso); if(!ui || !raiz || !raiz.isConnected) return cancelAnimationFrame(raf); const m = $('pq-m'); if(!m) return;
      const id = pose(), g = P[id], ah = Date.now(), dur = g.ms * 2, f = ((ah - ui.t0) % dur) / dur, mov = !ui.pausa && ui.fase !== 'desc' && ui.fase !== 'cuenta' && !ui.quieta;
      if(mov && !fijo) m.innerHTML = muneca(id, (1 - Math.cos(f * 2 * Math.PI)) / 2, f);
      if(ui.fase === 'juega' && !ui.pausa){ const h2 = Math.floor(((f + .25) % 1) * 2); const cada2 = g.snd === 'paso' || g.snd === 'toc'; if(cada2 ? h2 !== ui.lado : h2 === 1 && ui.lado === 0) suena(g.snd); ui.lado = h2; }
      if((ui.fase === 'juega' || ui.fase === 'desc') && !ui.pausa){
        ui.left -= (ah - ui.ult) / 1000; ui.ult = ah;
        if(id === 'baila y estatua' && ui.fase === 'juega'){ const q = Math.floor((ui.tot - ui.left) / 8) % 2 === 1; if(q !== !!ui.quieta){ ui.quieta = q; if(q){ musicaOff(); $('pq-v').textContent = '¡Estatua!'; suena('descanso'); } else { $('pq-v').textContent = '¡A bailar!'; musicaOn(); } } } else ui.quieta = false;
        const s = Math.ceil(ui.left); $('pq-t').textContent = reloj(ui.left); $('pq-b').style.width = Math.max(0, ui.left / ui.tot * 100) + '%';
        if(s <= 3 && s > 0 && s !== ui.tic){ ui.tic = s; suena('tic'); }
        if(ui.left <= 0){ ui.quieta = false; if(ui.fase === 'desc'){ ui.vuelta++; suena('ya'); corre1(); } else if(ui.vuelta < ui.vueltas) descansa(); else hecho(); }
      } else ui.ult = ah;
    }; raf = requestAnimationFrame(paso);
  }
  async function prendeLuz(){ try{ if(navigator.wakeLock && !luz){ luz = await navigator.wakeLock.request('screen'); luz.addEventListener('release', ()=>{ luz = null; }); } }catch(e){ luz = null; } }
  function para(){ cancelAnimationFrame(raf); if(ui){ clearTimeout(ui.tm); clearInterval(ui.tirando); } callar(); musicaOff(); if(luz){ try{ luz.release(); }catch(e){} luz = null; } }
  document.addEventListener('visibilitychange', ()=>{ if(document.visibilityState !== 'hidden' || !raiz || !ui) return; callar(); musicaOff(); const b = raiz.querySelector('#pq-pausa'); if((ui.fase === 'juega' || ui.fase === 'desc') && !ui.pausa && b) b.click(); });
  function cerrar(){ if(!raiz) return; para(); ui = null; cx = null; raiz.remove(); raiz = null; document.body.classList.remove('pq-on'); }

  const CSS = `body.pq-on{overflow:hidden}
.pq{position:fixed;inset:0;z-index:50;overflow-y:auto;background:var(--f);color:#2f2a4a;font-family:Fredoka,Nunito,system-ui,sans-serif;font-variant-ligatures:none;line-height:1.3;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.pq.pq-ini{background:#FFFDF6}.pq.desc{background:#DDF3F6}body.pv-on .pq{top:58px}
.pq *{box-sizing:border-box}.pq-in{max-width:440px;min-height:100%;margin:0 auto;padding:calc(16px + env(safe-area-inset-top)) 18px calc(18px + env(safe-area-inset-bottom));display:flex;flex-direction:column;text-align:center;position:relative}
.pq h1{font:600 32px/1.12 Fredoka,Nunito,system-ui,sans-serif;margin:6px 0 4px;color:#2f2a4a;letter-spacing:.2px}
.pq button{font-family:inherit;cursor:pointer;border:0;color:inherit;font-variant-ligatures:none}.pq button:focus-visible{outline:4px solid #2f2a4a;outline-offset:2px}
.pq-son,.pq-atras{width:46px;height:46px;border-radius:50%;background:#fff;display:grid;place-items:center;position:absolute;top:calc(12px + env(safe-area-inset-top));z-index:3;padding:0}.pq .pq-son,.pq .pq-atras{color:#4a4468}
.pq-son{right:max(14px,calc(50% - 206px))}.pq-atras{left:14px}
.pq-ini h1{margin:8px 50px 2px}.pq-sub{font-size:18px;margin:0;color:#5d5779}.pq-pesa svg{width:170px;display:block;margin:4px auto 12px}.pq-gr svg{width:min(240px,64vw);margin:18px auto}
.pq-pesa text{font-family:inherit}
.pq-dias{display:grid;gap:9px}.pq-dias button{display:flex;align-items:center;gap:12px;width:100%;min-height:58px;border-radius:20px;padding:8px 16px;font-size:19px;font-weight:500;text-align:left}
.pq-dias button.hoy{min-height:88px;font-size:25px;font-weight:600;animation:pqLate 2.2s ease-in-out infinite}.pq-e{font-size:30px;line-height:1}.pq-n{flex:1;min-width:0}.pq-n small{display:block;font-size:14.5px;font-weight:500}.pq-dias b{font-weight:600;font-size:16px}
.pq-j{background:#fff;border-radius:24px;padding:10px 18px;font-size:19px!important}
.pq-salir{background:none;font-size:15px;padding:14px;margin-top:10px;text-decoration:underline}.pq .pq-salir{color:#6b6586}
.pq-lab{font-size:16px;font-weight:500;color:var(--a);margin:0 54px;min-height:28px;padding-top:4px}.pq-est{display:flex;justify-content:center;gap:5px;min-height:34px}.pq-est i{font-style:normal;font-size:26px;line-height:34px;color:#fff;-webkit-text-stroke:1.5px var(--m)}.pq-est i.on{color:#FFC42E;-webkit-text-stroke-color:#E0A200}.pq-est i.nuevo{animation:pqEst .8s}
.pq-dib{position:relative;background:#fff;border-radius:28px;margin:6px 0 8px;padding:6px}.pq-dib svg{display:block;width:100%;max-height:36vh}
.pq-321{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none}.pq-321 span{font-size:120px;font-weight:600;color:var(--a);background:rgba(255,255,255,.75);width:170px;height:170px;border-radius:50%;display:grid;place-items:center;line-height:1;animation:pqNum .8s}
.pq-txt{font-size:19px;margin:2px auto 6px;max-width:22em}.pq-oye{align-self:center;background:none;font-size:15.5px;font-weight:500;text-decoration:underline;padding:8px 14px}.pq .pq-oye,.pq .pq-pausa{color:var(--a)}
.pq-rel{margin:auto 0 12px}.pq-rel span{font-size:46px;font-weight:600;line-height:1.05;display:block;font-variant-numeric:tabular-nums}.pq-rel small{display:block;font-size:16px;min-height:21px}.pq-bar{height:14px;border-radius:7px;background:#fff;overflow:hidden;margin-top:6px}.pq-bar b{display:block;height:14px;border-radius:7px;background:var(--m)}
.pq-btn{width:100%;min-height:62px;border-radius:31px;background:var(--b);font-size:23px;font-weight:600;flex:none}.pq .pq-btn{color:var(--t)}.pq-btn:active,.pq-dias button:active{transform:scale(.97)}
.pq-pausa{background:none;font-size:16px;padding:12px;align-self:center}.pq-mid{flex:1;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:56px 0 16px}.pq-emo{font-size:92px;line-height:1.1}
.pq-mid audio{width:100%;margin-top:14px}.pq-dado{background:none;padding:10px;width:200px;margin:14px 0}.pq-dado svg{display:block;width:100%}.pq-dado.gira svg{animation:pqGira .45s linear infinite}
.pq-op{display:grid;gap:10px;grid-template-columns:1fr 1fr;width:100%;min-height:62px}.pq-op .pq-btn{grid-column:1/-1}.pq-op button:not(.pq-btn){background:#fff;border-radius:20px;min-height:56px;font-size:18px;font-weight:500;padding:6px}
.pq-conf{position:absolute;inset:0;overflow:hidden;pointer-events:none}.pq-conf i{position:absolute;top:-20px;width:11px;height:11px;border-radius:3px;animation:pqCae linear infinite}.pq-cae{animation:pqDisco .7s cubic-bezier(.3,1.5,.6,1) .1s backwards}
@media (max-height:720px){.pq-in{padding-top:calc(10px + env(safe-area-inset-top));padding-bottom:calc(10px + env(safe-area-inset-bottom))}.pq h1{font-size:27px;margin:2px 0}.pq-jue .pq-dib svg{max-height:29vh}.pq-txt{font-size:17px;margin-bottom:2px}.pq-oye{padding:5px 12px}.pq-rel{margin-bottom:8px}.pq-rel span{font-size:36px}.pq-btn{min-height:54px;font-size:21px}.pq-pausa{padding:7px 12px}.pq-pesa svg{width:128px}.pq-gr svg{width:190px;margin:10px auto}.pq-dias{gap:7px}.pq-dias button{min-height:50px}.pq-dias button.hoy{min-height:74px}.pq-salir{padding:9px;margin-top:4px}.pq-mid{padding:50px 0 8px}.pq-dado{width:160px}}
@keyframes pqLate{50%{transform:scale(1.02)}}@keyframes pqEst{40%{transform:scale(2) rotate(20deg)}}@keyframes pqNum{0%{transform:scale(.4)}40%{transform:scale(1.1)}}@keyframes pqGira{to{transform:rotate(360deg)}}@keyframes pqCae{to{transform:translateY(105vh) rotate(500deg)}}@keyframes pqDisco{0%{transform:translateY(-160px);opacity:0}}
@media (prefers-reduced-motion:reduce){.pq *{animation:none!important}.pq-conf{display:none}}`;
  function estilo(){ if(document.getElementById('pq-css')) return; const s = document.createElement('style'); s.id = 'pq-css'; s.textContent = CSS; document.head.appendChild(s);
    if(!window.PQ_SIN_FUENTE){ const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600&display=swap'; document.head.appendChild(l); } }
  // ctx: { clave, nombre, rutina, data, guardar(), hoy(), salir(), salirTxt }
  function montar(ctx){
    if(raiz && cx && cx.clave === ctx.clave && raiz.isConnected){ cx = Object.assign(ctx, {}); return; } // ya está abierto: no corta el juego
    cerrar(); if(!ctx.data.completados) ctx.data.completados = {}; estilo(); cx = ctx; raiz = document.createElement('div'); document.body.appendChild(raiz); document.body.classList.add('pq-on'); inicio();
  }
  window.PQ = { montar, cerrar, muneca, poses:P, _ui:()=> ui };
})();
