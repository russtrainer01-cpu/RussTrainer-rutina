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
    'a bailar':      { a:baile, b:espejo(baile), ms:900, snd:'' , txt:'Baila como quieras.' },
    'el globo':      { a:bi(F,[82,78,77,95],[93,117,90,140]), b:bi([100,34,100,56,100,90],[74,42,86,16],[93,115,90,140]), ms:2800, snd:'aire', txt:'Sube los brazos y toma aire. Bájalos y sopla.' },
    'rana':          { a:bi(F,[80,78,93,76],PIE), b:bi([100,62,100,84,100,115],[80,102,93,101],[70,112,78,140]), ms:1300, snd:'croac', prop:'pesa', txt:'Baja con la pesa y vuelve a subir.' },
    'oso':           { lado:1, a:oso, b:swap(oso), ms:800, snd:'paso', txt:'Camina en manos y pies.' },
    'canguro':       { lado:1, a:si([106,52,101,74,90,104],[108,88,120,80],[110,116,96,140]), b:si([102,24,99,46,96,80],[108,64,119,55],[103,101,92,121]), ms:620, snd:'boing', txt:'Salta suave y dobla las rodillas.' },
    'cangrejo':      { lado:1, a:cangrejo, b:swap(cangrejo), ms:800, snd:'paso', txt:'Camina con la panza arriba.' },
    'flamenco':      { a:[100,36,100,58,100,92, 70,60,46,54, 130,60,154,54, 78,106,97,118, 102,116,101,140], b:[97,37,98,59,100,92, 70,64,46,66, 128,56,152,42, 77,105,97,117, 102,116,101,140], ms:1700, snd:'', txt:'Quédate en una pierna. Después cambia.' },
    'tiro y rana':   { lado:1, a:[62,50,58,72,50,102, 52,88,42,96, 66,90,76,100, 68,114,56,140, 68,114,56,140], b:[66,36,62,58,60,92, 80,64,97,57, 56,76,52,92, 64,116,58,140, 64,116,58,140], ms:1400, snd:'aro', prop:'aro', txt:'Lanza un aro y haz 3 sentadillas.' },
    'tiro flamenco': { lado:1, a:[60,37,58,59,58,92, 50,76,40,88, 68,76,78,88, 78,104,66,120, 58,116,55,140], b:[66,36,62,58,60,92, 80,64,97,57, 54,74,44,84, 80,106,66,120, 59,116,56,140], ms:1500, snd:'aro', prop:'aro', txt:'Lanza los aros en una pierna.' },
    'carrera de aros':{ lado:1, a:corre, b:swap(corre), ms:460, snd:'paso', prop:'aromano', txt:'Corre, trae un aro y ponlo en el poste.' },
    'puente':        { lado:1, a:si([40,126,62,131,102,134],[80,139,96,139],[134,110,138,139]), b:si([40,126,62,127,104,108],[80,137,96,139],[136,103,138,139]), ms:1500, snd:'sube', prop:'aropiso', txt:'Sube la cola y pasa el aro por debajo.' },
    'tiro sentada':  { lado:1, a:si([40,125,60,130,94,133],[72,118,86,124],[118,111,132,139]), b:si([92,72,88,95,92,130],[104,90,121,84],[118,109,132,139]), ms:1500, snd:'aro', prop:'aro', txt:'Acuéstate, siéntate y lanza.' },
    'la forzuda':    { a:bi(F,[78,76,76,62],PIE), b:bi(F,[76,42,76,18],PIE), ms:1500, snd:'sube', prop:'barra', txt:'Sube la barra y bájala despacito.' },
    'cuerda floja':  { a:cuerda, b:espejo(cuerda), ms:1300, snd:'paso', prop:'barra', linea:1, txt:'Camina por la línea con la barra.' },
    'la grua':       { lado:1, a:si([100,36,98,58,95,92],[101,76,107,92],[99,116,95,140]), b:si([134,60,113,73,82,92],[114,90,115,109],[97,115,95,140]), ms:1600, snd:'baja', prop:'discos', txt:'Espalda recta. Baja la barra y sube.' },
    'payaso saltarin':{ a:bi(F,[82,77,80,93],[95,117,94,140]), b:bi([100,31,100,53,100,87],[73,42,80,19],[84,109,72,132]), ms:600, snd:'boing', txt:'Salta y abre brazos y piernas.' },
    'la estatua':    { lado:1, a:si([153,84,130,97,88,109],[131,137,153,138],[60,123,31,138]), b:si([153,82,130,95,88,107],[131,137,153,138],[60,122,31,138]), ms:1800, snd:'', txt:'Recta como una tabla. ¡No te muevas!' },
    'cohete':        { a:bi([100,62,100,84,100,115],[72,100,71,82],[70,112,78,140]), b:bi([100,32,100,54,100,88],[74,42,72,18],[92,113,89,137]), ms:1200, snd:'cohete', prop:'mancuernas', txt:'Baja y despega con los brazos arriba.' },
    'superfuerza':   { a:bi(F,[78,79,70,97],PIE), b:bi(F,[78,79,66,62],PIE), ms:1200, snd:'sube', prop:'mancuernas', txt:'Sube las pesas y bájalas despacio.' },
    'a volar':       { lado:1, a:si([146,119,122,130,82,134],[146,134,166,137],[58,136,32,138]), b:si([146,100,122,118,82,133],[148,106,172,98],[57,129,32,114]), ms:1500, snd:'viento', txt:'Panza abajo. Sube brazos y piernas.' },
    'escudo':        { lado:1, a:[152,74,130,88,86,108, 131,112,132,138, 132,112,136,138, 60,122,31,138, 60,122,31,138], b:[152,73,130,87,86,107, 131,112,132,138, 144,108,127,92, 60,122,31,138, 60,122,31,138], ms:1000, snd:'toc', txt:'Toca un hombro y después el otro.' },
    'supervelocidad':{ lado:1, a:corre, b:swap(corre), ms:360, snd:'paso', txt:'Corre en tu lugar, rodillas arriba.' },
    'paseo con la pesa':{ lado:1, a:pasea, b:[...pasea.slice(0,10), 108,76,114,90, 90,116,81,137, 107,115,113,139], ms:900, snd:'paso', prop:'pesalado', txt:'Pasea con la pesa. Después cambia de mano.' },
    'baila y estatua':{ a:baile, b:espejo(baile), ms:900, snd:'', txt:'Baila. Si para la música, ¡estatua!' }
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
    const s = $('pq-son'); s.onclick = ()=>{ mudo = !mudo; try{ localStorage.setItem('rt_pq_mudo', mudo ? '1' : '0'); }catch(e){} if(mudo){ musicaOff(); } if(sal) sal.gain.value = mudo ? 0 : .9; s.innerHTML = icoSon(); s.setAttribute('aria-pressed', String(!mudo)); s.setAttribute('aria-label', mudo ? 'Prender sonidos' : 'Apagar sonidos'); if(!mudo){ suena('pop'); if(ui && ui.fase === 'juega' && bailable()) musicaOn(); } }; }
  const icoSon = ()=> `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4z" fill="currentColor"/>${mudo ? '<path d="M16 9.500l5 5M21 9.500l-5 5"/>' : '<path d="M15.500 9a4 4 0 0 1 0 6M18.300 6.500a8 8 0 0 1 0 11"/>'}</svg>`;
  const $ = id=> raiz.querySelector('#' + id);

  function inicio(){
    para(); ui = { scr:'inicio' }; const s = semana(), hoy = s.dias.findIndex(d=> !s.ok(d)); color(4);
    pinta(`<h1>¡Hola, ${esc(cx.nombre)}!</h1><p class="pq-sub">${hoy < 0 ? '¡Armaste tu pesa completa! El lunes empieza otra' : 'Cada día ganas un disco'}</p><div class="pq-pesa">${pesaGrande(discosDe(s))}</div>
      <div class="pq-dias">${s.dias.map((d, i)=>{ const c = COLOR[i % 5], nom = nombreDia(d), e = TEMAS[norm(nom)] || '⭐', ya = s.ok(d);
        return `<button type="button" data-d="${i}" class="${i === hoy ? 'hoy' : ''}" style="background:${i === hoy ? c[2] : c[0]};color:${c[3]}"><span class="pq-e" aria-hidden="true">${e}</span><span class="pq-n">${i === hoy ? '<small>Te toca · 15 minutos</small>' : ''}${esc(nom)}</span>${ya ? `<b style="color:${c[4]}">¡Hecho!</b>` : i === hoy ? '<b class="pq-j">Jugar</b>' : ''}</button>`; }).join('')}</div>
      <button type="button" class="pq-salir" id="pq-salir">${cx.salirTxt || 'Salir'}</button>${flota()}`, 'pq-ini' + (cx.chat ? ' con' : ''));
    raiz.querySelectorAll('[data-d]').forEach(b=> b.onclick = ()=>{ suena('pop'); abre(s.dias[+b.getAttribute('data-d')], +b.getAttribute('data-d')); });
    $('pq-salir').onclick = ()=>{ const c = cx; cerrar(); c.salir(); };
    if(cx.chat){ $('pq-flo').onclick = ()=>{ suena('pop'); chat(); }; const mio = ui; cx.chat.lista().then(l=>{ if(ui !== mio) return; const n = l.filter(m=> m.de === 'russ' && !m.leido).length, b = $('pq-flo'); if(n && b){ b.querySelector('.pq-ava').insertAdjacentHTML('beforeend', `<b>${n}</b>`); b.querySelector('.pq-dice').innerHTML = 'Tu entrenadora<br>te respondió'; b.setAttribute('aria-label', 'Tu entrenadora te respondió. Abrir mensajes'); } }).catch(()=>{}); }
  }
  // ---------- Flotante y mensajes con la entrenadora ----------
  const ava = ()=> `<span class="pq-ava">${/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(cx.chat.foto) ? `<img src="${cx.chat.foto}" alt="">` : '<i>R</i>'}</span>`;
  const flota = ()=> cx.chat ? `<button type="button" class="pq-flo" id="pq-flo" aria-label="Tu entrenadora está aquí. Abrir mensajes"><span class="pq-dice">Tu entrenadora<br>está aquí</span>${ava()}</button>` : '';
  const MIC = '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/></svg>';
  const CARAS = [['😄','¡Me divertí!'],['😅','Me costó'],['🙋‍♀️','Tengo una duda']];
  function chat(){
    para(); MS.estilo(); const mio = ui = { scr:'chat', msgs:null }; color(2);
    pinta(`<div class="pq-chcab">${ava()}<div><b>Russ</b><span>Tu entrenadora</span></div><button type="button" id="pq-x" aria-label="Cerrar mensajes">✕</button></div><div class="pq-lis" id="pq-lis" aria-live="polite"></div><div class="pq-chpie"><div id="pq-pie"></div><p class="pq-avi" id="pq-avi" role="status"></p><p class="pq-pap">Mamá y papá también pueden ver esto</p></div>`, 'pq-chat');
    const vivo = ()=> ui === mio, avisa = t=>{ if(vivo()) $('pq-avi').textContent = t || ''; };
    $('pq-x').onclick = ()=>{ suena('pop'); inicio(); };
    const lista = baja=>{ const l = $('pq-lis'), ms = mio.msgs || []; l.innerHTML = ms.length ? ms.map(m=> `<div class="pq-bu ${m.de === 'russ' ? 'ru' : 'yo'}">${m.audio ? MS.audioHtml(m.audio, m.seg) : esc(m.texto)}</div>`).join('') : `<div class="pq-bu ru">${mio.msgs ? '¡Hola, ' + esc(cx.nombre) + '! Cuéntame cómo te fue.' : '…'}</div>`; MS.ataAudios(l); if(baja) l.scrollTop = l.scrollHeight; };
    const trae = async ()=>{ try{ const n = await cx.chat.lista(); if(!vivo()) return; const cambio = !mio.msgs || n.length !== mio.msgs.length; if(cambio){ if(mio.msgs && n.length > mio.msgs.length && n[n.length-1].de === 'russ') suena('estrella'); mio.msgs = n; lista(true); } const ids = n.filter(m=> m.de === 'russ' && !m.leido).map(m=> m.id); if(ids.length) cx.chat.lee(ids).catch(()=>{}); }catch(e){ if(vivo() && !mio.msgs) avisa('No hay conexión. Prueba en un ratito.'); } };
    const manda = async m=>{ avisa('Enviando…'); try{ const d = cx.chat.dia(); const x = await cx.chat.envia(Object.assign(d ? { dia:d } : {}, m)); if(!vivo()) return true; (mio.msgs = mio.msgs || []).push(x); lista(true); suena('estrella'); avisa('¡Enviado!'); setTimeout(()=>{ if(vivo() && $('pq-avi').textContent === '¡Enviado!') avisa(''); }, 1800); return true; }catch(e){ avisa('No se pudo enviar. Prueba otra vez.'); return false; } };
    const pie = ()=>{ if(!vivo()) return; const p = $('pq-pie');
      p.innerHTML = `<div class="pq-caras">${CARAS.map((c, i)=> `<button type="button" data-c="${i}"><b aria-hidden="true">${c[0]}</b>${c[1]}</button>`).join('')}</div><div class="pq-esc"><input type="text" id="pq-in" maxlength="300" placeholder="Escríbeme aquí" aria-label="Escríbele a Russ" enterkeyhint="send" autocomplete="off"><button type="button" class="pq-mic" id="pq-mic" aria-label="Grabar un audio">${MIC}</button></div>`;
      const inp = $('pq-in'), b = $('pq-mic'); p.querySelectorAll('[data-c]').forEach(z=> z.onclick = async ()=>{ const c = CARAS[+z.getAttribute('data-c')]; p.querySelectorAll('[data-c]').forEach(q=>{ q.disabled = true; }); await manda({ texto:c[0] + ' ' + c[1] }); p.querySelectorAll('[data-c]').forEach(q=>{ q.disabled = false; }); });
      const ir = async ()=>{ const t = inp.value.trim(); if(!t || b.disabled) return; b.disabled = true; if(await manda({ texto:t })) inp.value = ''; b.disabled = false; boton(); };
      const boton = ()=>{ const t = !!inp.value.trim(); b.innerHTML = t ? '<svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 20.500l18.500-8.500L3 3.500l.1 6.600L15 12 3.100 13.900z"/></svg>' : MIC; b.setAttribute('aria-label', t ? 'Enviar' : 'Grabar un audio'); };
      inp.oninput = boton; inp.onkeydown = e=>{ if(e.key === 'Enter') ir(); }; b.onclick = ()=>{ if(inp.value.trim()) ir(); else graba(); }; };
    const graba = async ()=>{ MS.calla(); avisa(''); let g; try{ g = await MS.graba(30, s=>{ const t = vivo() && $('pq-seg'); if(t) t.textContent = MS.mmss(s); }); }catch(e){ avisa('El micrófono está apagado. Pide ayuda para prenderlo.'); return; }
      if(!vivo()){ g.tira(); return; } mio.g = g;
      $('pq-pie').innerHTML = `<div class="pq-grab"><span class="pq-late">${MIC}</span><div><b>Te escucho…</b><span id="pq-seg">0:00</span></div></div><div class="pq-dos"><button type="button" id="pq-bo">Borrar</button><button type="button" id="pq-li" class="si">¡Listo!</button></div>`;
      $('pq-bo').onclick = ()=>{ g.tira(); pie(); }; $('pq-li').onclick = ()=> g.para(); const a = await g.listo; mio.g = null; if(!vivo()) return; if(!a) return pie();
      const u = URL.createObjectURL(a.blob); let path = ''; $('pq-pie').innerHTML = `<div class="pq-bu yo oye">${MS.audioHtml('', a.seg)}</div><div class="pq-dos"><button type="button" id="pq-bo">Borrar</button><button type="button" id="pq-li" class="si">Enviar</button></div>`;
      const pl = $('pq-pie').querySelector('[data-au]'); pl.onclick = ()=> MS.toca(pl, u); $('pq-bo').onclick = ()=>{ MS.calla(); pie(); };
      $('pq-li').onclick = async ()=>{ const e = $('pq-li'); e.disabled = true; MS.calla(); avisa('Enviando…'); try{ if(!path) path = await cx.chat.sube(a.blob); }catch(x){ avisa('No se pudo enviar. Prueba otra vez.'); e.disabled = false; return; } if(await manda({ audio:path, seg:a.seg })) pie(); else if(vivo()) e.disabled = false; }; };
    lista(); pie(); trae(); mio.tirando = setInterval(()=>{ if(!document.hidden) trae(); }, 20000);
  }
  function abre(d, di){
    const its = cx.rutina[d] || [], juegos = its.map((it, i)=> ({ it, i })).filter(x=> x.it.tipo !== 'mensaje' && x.it.ejercicio);
    if(!juegos.length) return; ui = { scr:'dia', d, di, juegos, k:0, fase:'' }; color(di);
    const m = its.find(x=> x.tipo === 'mensaje'); if(!m || !(m.texto || m.audio)) return juego();
    const nom = nombreDia(d); para();
    pinta(`${atras()}<div class="pq-mid"><div class="pq-emo" aria-hidden="true">${TEMAS[norm(nom)] || '⭐'}</div><h1>${esc(nom)}</h1><p class="pq-txt">${esc(m.texto || '')}</p>${/^https:\/\//.test(m.audio || '') ? `<audio controls preload="none" src="${esc(m.audio)}"></audio>` : ''}</div><button type="button" class="pq-btn" id="pq-ok">¡Lista!</button>`);
    volver(); $('pq-ok').onclick = ()=>{ suena('pop'); juego(); };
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
    const b = $('pq-dado'); b.onclick = ()=>{
      b.disabled = true; suena('dado'); b.classList.add('gira'); const mio = ui, k = ui.k; let v = 0; const gira = setInterval(()=>{ b.innerHTML = dadoSvg(1 + (v++ * 5 + 2) % 6); }, 90); ui.tirando = gira;
      let n = 1 + Math.floor(Math.random()*6); if(n === ui.ultimo) n = 1 + n % 6; ui.ultimo = n;
      setTimeout(()=>{ clearInterval(gira); if(ui !== mio || ui.k !== k || ui.fase !== 'dado') return; b.classList.remove('gira'); b.innerHTML = dadoSvg(n); const op = DADO[n-1];
        const va = id=>{ ui.pose = id; pantallaJuego(TIT[id], P[id].txt); };
        if(op.length === 1){ $('pq-dt').textContent = '¡Salió ' + n + '! ' + TIT[op[0]]; $('pq-op').innerHTML = '<button type="button" class="pq-btn" id="pq-va">¡Vamos!</button>'; $('pq-va').onclick = ()=>{ suena('pop'); va(op[0]); }; }
        else { $('pq-dt').textContent = '¡Salió 6! Tú eliges el juego.'; $('pq-op').innerHTML = op.map(x=> `<button type="button" data-x="${x}">${TIT[x]}</button>`).join(''); raiz.querySelectorAll('[data-x]').forEach(z=> z.onclick = ()=>{ suena('pop'); va(z.getAttribute('data-x')); }); }
      }, 1100); };
  }
  function pantallaJuego(tit, txt){
    ui.fase = 'listo'; ui.left = ui.seg;
    pinta(`${cabeza()}<div class="pq-dib"><svg viewBox="0 -12 200 164" id="pq-m" role="img" aria-label="${esc(tit)}">${muneca(pose(), 1, .5)}</svg><div class="pq-321" id="pq-321" aria-live="assertive"></div></div>
      <div class="pq-nom">${esc(tit)}</div><p class="pq-fra" id="pq-fra">${esc(txt)}</p>
      <div class="pq-rel"><span id="pq-t">${reloj(ui.seg)}</span><small id="pq-v">${ui.vueltas > 1 ? 'Vuelta 1 de ' + ui.vueltas : ''}</small><div class="pq-bar"><b id="pq-b" style="width:100%"></b></div></div>
      <button type="button" class="pq-btn" id="pq-ok">¡Empezar!</button><button type="button" class="pq-pausa" id="pq-pausa" style="visibility:hidden">Pausa</button>`, 'pq-jue');
    volver();
    $('pq-ok').onclick = ()=>{ if(ui.fase === 'listo') arranca(); else if(ui.fase === 'desc'){ ui.pausa = false; $('pq-pausa').textContent = 'Pausa'; ui.vuelta++; suena('ya'); corre1(); } else if(ui.fase !== 'cuenta' && ui.fase !== 'fin') hecho(); };
    $('pq-pausa').onclick = ()=>{ if(ui.pausa){ ui.pausa = false; ui.ult = Date.now(); if(ui.fase === 'juega' && bailable()) musicaOn(); } else { ui.pausa = true; musicaOff(); } suena('pop'); $('pq-pausa').textContent = ui.pausa ? 'Seguir' : 'Pausa'; };
    ui.pausa = false; ui.frase = txt; ui.t0 = Date.now(); ui.lado = 0; anda();
  }
  const reloj = s=>{ s = Math.max(0, Math.ceil(s)); return s >= 60 ? Math.floor(s/60) + ':' + String(s % 60).padStart(2, '0') : String(s); };
  function arranca(){ audio(); ui.fase = 'cuenta'; ui.n = 3; $('pq-ok').textContent = 'Prepárate…'; prendeLuz(); const mio = ui, k = ui.k;
    const paso = ()=>{ if(ui !== mio || ui.k !== k || ui.fase !== 'cuenta') return; const e = $('pq-321'); if(ui.n > 0){ e.innerHTML = `<span>${ui.n}</span>`; suena('cuenta'); ui.n--; ui.tm = setTimeout(paso, 800); } else { e.innerHTML = ''; suena('ya'); corre1(); } }; paso(); }
  function corre1(){ ui.fase = 'juega'; ui.left = ui.seg; ui.tot = ui.seg; ui.ult = Date.now(); ui.t0 = Date.now(); ui.lado = 0; ui.tic = 0; $('pq-ok').textContent = '¡Lo hice!'; $('pq-pausa').style.visibility = 'visible'; raiz.classList.remove('desc'); $('pq-fra').textContent = ui.frase; $('pq-v').textContent = ui.vueltas > 1 ? 'Vuelta ' + ui.vuelta + ' de ' + ui.vueltas : ''; if(bailable()) musicaOn(); }
  function descansa(){ musicaOff(); ui.fase = 'desc'; ui.left = ui.tot = 20; ui.ult = Date.now(); ui.tic = 0; suena('descanso'); raiz.classList.add('desc'); $('pq-ok').textContent = '¡Ya puedo seguir!'; $('pq-fra').textContent = 'Descansa y toma agua.'; $('pq-v').textContent = 'Ya viene la vuelta ' + (ui.vuelta + 1); }
  function hecho(){
    if(ui.fase === 'fin') return; ui.fase = 'fin'; musicaOff(); cancelAnimationFrame(raf); clearTimeout(ui.tm); const hoy = cx.hoy(), ts = new Date().toISOString(), c = cx.data.completados[ui.d] || (cx.data.completados[ui.d] = {});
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
    suena('premio'); setTimeout(()=> suena('disco'), 500); $('pq-ok').onclick = ()=>{ suena('pop'); inicio(); };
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
        if(id === 'baila y estatua' && ui.fase === 'juega'){ const q = Math.floor((ui.tot - ui.left) / 8) % 2 === 1; if(q !== !!ui.quieta){ ui.quieta = q; if(q){ musicaOff(); $('pq-fra').textContent = '¡Estatua!'; suena('descanso'); } else { $('pq-fra').textContent = '¡A bailar!'; musicaOn(); } } } else ui.quieta = false;
        const s = Math.ceil(ui.left); $('pq-t').textContent = reloj(ui.left); $('pq-b').style.width = Math.max(0, ui.left / ui.tot * 100) + '%';
        if(s <= 3 && s > 0 && s !== ui.tic){ ui.tic = s; suena('tic'); }
        if(ui.left <= 0){ ui.quieta = false; if(ui.fase === 'desc'){ ui.vuelta++; suena('ya'); corre1(); } else if(ui.vuelta < ui.vueltas) descansa(); else hecho(); }
      } else ui.ult = ah;
    }; raf = requestAnimationFrame(paso);
  }
  async function prendeLuz(){ try{ if(navigator.wakeLock && !luz){ luz = await navigator.wakeLock.request('screen'); luz.addEventListener('release', ()=>{ luz = null; }); } }catch(e){ luz = null; } }
  function para(){ cancelAnimationFrame(raf); if(window.MS) MS.calla(); if(ui){ if(ui.g) ui.g.tira(); clearTimeout(ui.tm); clearInterval(ui.tirando); } musicaOff(); if(luz){ try{ luz.release(); }catch(e){} luz = null; } }
  document.addEventListener('visibilitychange', ()=>{ if(document.visibilityState !== 'hidden' || !raiz || !ui) return; musicaOff(); const b = raiz.querySelector('#pq-pausa'); if((ui.fase === 'juega' || ui.fase === 'desc') && !ui.pausa && b) b.click(); });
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
.pq-nom{font-size:21px;font-weight:500;color:var(--a);margin:4px 0 2px}.pq-fra{font-size:33px;font-weight:600;line-height:1.16;margin:0 auto;max-width:12em;text-wrap:balance;min-height:2.32em;display:grid;place-items:center}
.pq-mid .pq-txt{font-size:26px;font-weight:500;line-height:1.22}.pq-txt{font-size:19px;margin:2px auto 6px;max-width:22em}.pq .pq-pausa{color:var(--a)}
.pq-rel{margin:auto 0 12px}.pq-rel span{font-size:46px;font-weight:600;line-height:1.05;display:block;font-variant-numeric:tabular-nums}.pq-rel small{display:block;font-size:16px;min-height:21px}.pq-bar{height:14px;border-radius:7px;background:#fff;overflow:hidden;margin-top:6px}.pq-bar b{display:block;height:14px;border-radius:7px;background:var(--m)}
.pq-btn{width:100%;min-height:62px;border-radius:31px;background:var(--b);font-size:23px;font-weight:600;flex:none}.pq .pq-btn{color:var(--t)}.pq-btn:active,.pq-dias button:active{transform:scale(.97)}
.pq-pausa{background:none;font-size:16px;padding:12px;align-self:center}.pq-mid{flex:1;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:56px 0 16px}.pq-emo{font-size:92px;line-height:1.1}
.pq-mid audio{width:100%;margin-top:14px}.pq-dado{background:none;padding:10px;width:200px;margin:14px 0}.pq-dado svg{display:block;width:100%}.pq-dado.gira svg{animation:pqGira .45s linear infinite}
.pq-op{display:grid;gap:10px;grid-template-columns:1fr 1fr;width:100%;min-height:62px}.pq-op .pq-btn{grid-column:1/-1}.pq-op button:not(.pq-btn){background:#fff;border-radius:20px;min-height:56px;font-size:18px;font-weight:500;padding:6px}
.pq-ini.con .pq-in{padding-bottom:calc(138px + env(safe-area-inset-bottom))}.pq-flo{position:fixed;z-index:4;right:max(12px,calc(50% - 208px));bottom:calc(14px + env(safe-area-inset-bottom));display:flex;align-items:center;background:none;padding:0}.pq-dice{background:#2f2a4a;color:#fff;font-size:19px;font-weight:500;line-height:1.15;text-align:left;border-radius:22px;padding:13px 34px 13px 20px;margin-right:-24px}.pq-ava{position:relative;width:108px;height:108px;flex:none}.pq-ava img,.pq-ava i{width:100%;height:100%;border-radius:50%;border:5px solid #FF6BAE;object-fit:cover;display:grid;place-items:center;background:#FFE1EF;font:600 40px/1 Fredoka,sans-serif;color:#B2266A}.pq-ava b{position:absolute;right:0;top:0;min-width:32px;height:32px;border-radius:16px;background:#D9264F;color:#fff;font-size:18px;display:grid;place-items:center;border:3px solid #FFFDF6}.pq-flo{animation:pqSalta 5s ease-in-out infinite}
.pq-chat .pq-son{display:none}.pq-chat .pq-in{height:100%;padding:0;text-align:left}.pq-chcab{display:flex;align-items:center;gap:14px;background:#FF8FC2;color:#4b0f2e;padding:calc(12px + env(safe-area-inset-top)) 16px 12px}.pq-chcab .pq-ava{width:72px;height:72px}.pq-chcab .pq-ava img,.pq-chcab .pq-ava i{border-width:4px;border-color:#fff}.pq-chcab div{flex:1}.pq-chcab div b{display:block;font-size:25px;font-weight:600;line-height:1.1}.pq-chcab div span{font-size:17px}.pq-chcab button{width:48px;height:48px;padding:0;border-radius:50%;background:#fff;font-size:21px;line-height:48px;text-align:center}.pq .ms-pl{color:#fff}.pq .ms-pl svg{display:block}
.pq-lis{flex:1;min-height:90px;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:11px}.pq-bu{border-radius:24px;padding:12px 17px;font-size:21px;font-weight:500;max-width:84%;overflow-wrap:anywhere;color:#2f2a4a}.pq-bu.yo{background:#FFD35E;align-self:flex-end;border-bottom-right-radius:6px}.pq-bu.ru{background:#fff;align-self:flex-start;border-bottom-left-radius:6px}.pq-bu.oye{max-width:none;margin-bottom:11px}
.pq-chpie{padding:0 14px calc(10px + env(safe-area-inset-bottom))}.pq-caras{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:11px}.pq-caras button{background:#fff;border-radius:18px;padding:8px 3px;font-size:15px;font-weight:500;line-height:1.15}.pq-caras b{display:block;font-size:29px;line-height:1.2}.pq-chpie button:disabled{opacity:.55}
.pq-esc{display:flex;gap:10px;align-items:center}.pq-esc input{flex:1;min-width:0;height:62px;border:0;border-radius:31px;padding:0 20px;font:500 20px/1.2 Fredoka,Nunito,sans-serif;background:#fff;color:#2f2a4a}.pq-esc input::placeholder{color:#6f6a8c}.pq-mic{width:74px;height:74px;padding:0;border-radius:50%;background:#E0408A;display:grid;place-items:center;flex:none}.pq .pq-mic{color:#fff}
.pq-grab{display:flex;align-items:center;gap:16px;background:#fff;border-radius:28px;padding:14px 18px;margin-bottom:11px}.pq-grab b{display:block;font-size:24px;font-weight:600}.pq-grab span{font-size:20px}.pq-late{width:70px;height:70px;border-radius:50%;background:#E0408A;color:#fff;display:grid;place-items:center;animation:pqLate2 1s ease-in-out infinite}.pq-dos{display:flex;gap:10px}.pq-dos button{flex:1;min-height:60px;border-radius:30px;font-size:21px;font-weight:600;background:#fff}.pq-dos .si{background:#FF8FC2}.pq .pq-dos .si{color:#4b0f2e}
.pq-avi{font-size:16px;text-align:center;margin:8px 0 0;min-height:21px;color:#4b0f2e}.pq-pap{font-size:15px;text-align:center;margin:2px 0 0;color:#5d5779}@keyframes pqSalta{0%,86%,100%{transform:none}90%{transform:translateY(-9px)}94%{transform:translateY(0)}97%{transform:translateY(-4px)}}@keyframes pqLate2{50%{transform:scale(1.12)}}
.pq-conf{position:absolute;inset:0;overflow:hidden;pointer-events:none}.pq-conf i{position:absolute;top:-20px;width:11px;height:11px;border-radius:3px;animation:pqCae linear infinite}.pq-cae{animation:pqDisco .7s cubic-bezier(.3,1.5,.6,1) .1s backwards}
@media (max-height:830px){.pq-flo .pq-ava{width:88px;height:88px}.pq-flo .pq-dice{font-size:17px;padding:10px 32px 10px 17px}.pq-ini.con .pq-in{padding-bottom:calc(112px + env(safe-area-inset-bottom))}.pq-ini.con h1{font-size:28px;margin:2px 50px}.pq-ini.con .pq-pesa svg{width:120px;margin-bottom:8px}.pq-ini.con .pq-dias{gap:7px}.pq-ini.con .pq-dias button{min-height:50px}.pq-ini.con .pq-dias button.hoy{min-height:74px}.pq-ini.con .pq-salir{padding:8px;margin-top:2px}}
@media (max-height:720px){.pq-ava{width:84px;height:84px}.pq-dice{font-size:16.500px;padding:10px 30px 10px 16px}.pq-ini.con .pq-in{padding-bottom:calc(108px + env(safe-area-inset-bottom))}.pq-chcab .pq-ava{width:56px;height:56px}.pq-caras b{font-size:24px}.pq-bu{font-size:19px}.pq-mic{width:64px;height:64px}.pq-esc input{height:54px}.pq-in{padding-top:calc(10px + env(safe-area-inset-top));padding-bottom:calc(10px + env(safe-area-inset-bottom))}.pq h1{font-size:27px;margin:2px 0}.pq-jue .pq-dib svg{max-height:27vh}.pq-nom{font-size:18px;margin:2px 0 0}.pq-fra{font-size:27px}.pq-mid .pq-txt{font-size:22px}.pq-txt{font-size:17px;margin-bottom:2px}.pq-rel{margin-bottom:8px}.pq-rel span{font-size:36px}.pq-btn{min-height:54px;font-size:21px}.pq-pausa{padding:7px 12px}.pq-pesa svg{width:128px}.pq-gr svg{width:190px;margin:10px auto}.pq-dias{gap:7px}.pq-dias button{min-height:50px}.pq-dias button.hoy{min-height:74px}.pq-salir{padding:9px;margin-top:4px}.pq-mid{padding:50px 0 8px}.pq-dado{width:160px}}
@media (max-height:690px){.pq-ini.con .pq-pesa svg{width:92px}.pq-flo .pq-ava{width:78px;height:78px}.pq-ini.con .pq-in{padding-bottom:calc(98px + env(safe-area-inset-bottom))}}@media (max-height:610px){.pq-flo .pq-dice{display:none}.pq-flo .pq-ava{width:70px;height:70px}}
@keyframes pqLate{50%{transform:scale(1.02)}}@keyframes pqEst{40%{transform:scale(2) rotate(20deg)}}@keyframes pqNum{0%{transform:scale(.4)}40%{transform:scale(1.1)}}@keyframes pqGira{to{transform:rotate(360deg)}}@keyframes pqCae{to{transform:translateY(105vh) rotate(500deg)}}@keyframes pqDisco{0%{transform:translateY(-160px);opacity:0}}
@media (prefers-reduced-motion:reduce){.pq *{animation:none!important}.pq-conf{display:none}}`;
  function estilo(){ if(document.getElementById('pq-css')) return; const s = document.createElement('style'); s.id = 'pq-css'; s.textContent = CSS; document.head.appendChild(s);
    if(!window.PQ_SIN_FUENTE){ const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600&display=swap'; document.head.appendChild(l); } }
  // ctx: { clave, nombre, rutina, data, guardar(), hoy(), salir(), salirTxt, chat }
  function montar(ctx){
    if(raiz && cx && cx.clave === ctx.clave && raiz.isConnected){ cx = Object.assign(ctx, {}); return; } // ya está abierto: no corta el juego
    cerrar(); if(!ctx.data.completados) ctx.data.completados = {}; estilo(); cx = ctx; raiz = document.createElement('div'); document.body.appendChild(raiz); document.body.classList.add('pq-on'); inicio();
  }
  window.PQ = { montar, cerrar, muneca, poses:P, _ui:()=> ui };
})();
