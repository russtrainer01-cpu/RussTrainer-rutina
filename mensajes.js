// RussTrainer · mensajes entre la alumna y Russ (texto, caritas y audios). Se prende en la rutina: config.chat = true.
// Tabla public.mensajes y carpeta privada audios-mensajes: cada alumna ve y escribe solo lo suyo; Russ ve todo.
(function(){
  'use strict';
  const esc = s=> String(s == null ? '' : s).replace(/[&<>"']/g, c=> ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  const EXT = { 'audio/webm':'webm', 'audio/mp4':'m4a', 'audio/x-m4a':'m4a', 'audio/aac':'aac', 'audio/mpeg':'mp3', 'audio/ogg':'ogg', 'audio/wav':'wav', 'audio/x-wav':'wav' };
  const mmss = s=>{ s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const urls = {};
  const real = {
    async pide(q){ const r = await fetch(SUPABASE_URL + '/rest/v1/mensajes?' + q + '&order=creado.desc&limit=300', { headers: await sbH() }); if(!r.ok) throw new Error('mensajes ' + r.status); return (await r.json()).reverse(); },
    lista: k=> real.pide('alumna=eq.' + encodeURIComponent(k)),
    todos: ()=> real.pide('select=*'),
    async envia(m){ const r = await fetch(SUPABASE_URL + '/rest/v1/mensajes', { method:'POST', headers: await sbH({ 'Content-Type':'application/json', Prefer:'return=representation' }), body: JSON.stringify(m) }); if(!r.ok) throw new Error('mensaje ' + r.status); return (await r.json())[0]; },
    async sube(k, blob){ const t = (blob.type || 'audio/webm').split(';')[0].replace('video/', 'audio/'), p = k + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + (EXT[t] || 'webm');
      const r = await fetch(SUPABASE_URL + '/storage/v1/object/audios-mensajes/' + p, { method:'POST', headers: await sbH({ 'Content-Type': t }), body: blob }); if(!r.ok) throw new Error('audio ' + r.status); return p; },
    async audio(p){ if(urls[p]) return urls[p]; const r = await fetch(SUPABASE_URL + '/storage/v1/object/authenticated/audios-mensajes/' + p, { headers: await sbH() }); if(!r.ok) throw new Error('audio ' + r.status); return urls[p] = URL.createObjectURL(await r.blob()); },
    async lee(ids){ if(!ids.length) return; await fetch(SUPABASE_URL + '/rest/v1/mensajes?id=in.(' + ids.join(',') + ')', { method:'PATCH', headers: await sbH({ 'Content-Type':'application/json' }), body: JSON.stringify({ leido:true }) }); }
  };
  let api = real;

  // ---------- Grabar: para sola a los `max` segundos ----------
  async function graba(max, tick){
    if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) throw new Error('sin-microfono');
    const ses = t=>{ try{ if(navigator.audioSession) navigator.audioSession.type = t; }catch(e){} };
    ses('play-and-record');
    let st; try{ st = await navigator.mediaDevices.getUserMedia({ audio:true }); }catch(e){ ses('playback'); throw e; }
    const tipo = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find(t=>{ try{ return MediaRecorder.isTypeSupported(t); }catch(e){ return false; } });
    const mr = new MediaRecorder(st, tipo ? { mimeType:tipo } : undefined), tr = [], t0 = Date.now(); let fin, seg = 0, vale = true;
    const listo = new Promise(ok=>{ fin = ok; });
    mr.ondataavailable = e=>{ if(e.data && e.data.size) tr.push(e.data); };
    const id = setInterval(()=>{ seg = (Date.now() - t0) / 1000; if(tick) tick(Math.min(seg, max)); if(seg >= max) para(); }, 200);
    const para = ()=>{ clearInterval(id); seg = Math.min(max, (Date.now() - t0) / 1000); if(mr.state !== 'inactive') mr.stop(); };
    mr.onstop = ()=>{ clearInterval(id); st.getTracks().forEach(t=> t.stop()); ses('playback'); fin(vale && tr.length ? { blob:new Blob(tr, { type:(mr.mimeType || tipo || 'audio/webm') }), seg:Math.max(1, Math.round(seg)) } : null); };
    mr.start(); return { para, tira(){ vale = false; para(); }, listo };
  }

  // Un solo reproductor para todos los audios
  let au = null, btn = null;
  const PLAY = '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M5 2.500v13l10-6.500z" fill="currentColor"/></svg>', STOP = '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><rect x="4" y="3" width="3.600" height="12" rx="1" fill="currentColor"/><rect x="10.400" y="3" width="3.600" height="12" rx="1" fill="currentColor"/></svg>';
  function calla(){ if(au){ try{ au.pause(); }catch(e){} } if(btn){ btn.innerHTML = PLAY; btn.setAttribute('aria-label', 'Escuchar'); btn = null; } }
  async function toca(b, url){
    const era = btn === b; calla(); if(era) return; if(!au) au = new Audio(); btn = b; b.innerHTML = STOP; b.setAttribute('aria-label', 'Parar');
    try{ au.onended = calla; au.src = typeof url === 'string' ? url : await url(); if(btn !== b) return; await au.play(); }catch(e){ if(btn === b) calla(); const n = b.parentNode.querySelector('.ms-seg'); if(n) n.textContent = 'No se pudo abrir'; }
  }
  const ondas = ()=> `<span class="ms-on" aria-hidden="true">${[10,18,26,14,30,20,12,24,16,28,12,18,8].map(h=> `<i style="height:${h}px"></i>`).join('')}</span>`;
  const audioHtml = (p, seg)=> `<span class="ms-au"><button type="button" class="ms-pl" data-au="${esc(p)}" aria-label="Escuchar">${PLAY}</button>${ondas()}<span class="ms-seg">${mmss(seg)}</span></span>`;
  const ataAudios = c=> c.querySelectorAll('[data-au]').forEach(b=> b.onclick = e=>{ e.stopPropagation(); toca(b, ()=> api.audio(b.getAttribute('data-au'))); });

  // ---------- Tarjeta del panel de Russ ----------
  let todo = [], abierto = {}, borr = {}, rec = null;
  const hora = iso=>{ const d = new Date(iso), h = new Date(), a = new Date(h); a.setDate(a.getDate() - 1); const q = d.toDateString() === h.toDateString() ? 'Hoy' : d.toDateString() === a.toDateString() ? 'Ayer' : d.toLocaleDateString('es-AR', { day:'numeric', month:'short' }); return q + ', ' + d.toLocaleTimeString('es-AR', { hour:'2-digit', minute:'2-digit', hour12:false }); };
  // o: { solo, nombre(k), abrir(k) }
  function panel(el, o){
    if(!el) return; estilo(); el._o = o; pinta(el); refresca(el);
  }
  async function refresca(el){ try{ const n = o_(el).solo ? await api.lista(o_(el).solo) : await api.todos(); todo = o_(el).solo ? todo.filter(m=> m.alumna !== o_(el).solo).concat(n) : n; el._err = false; }catch(e){ el._err = true; } if(el.isConnected && !rec && !(el.contains(document.activeElement) && /INPUT|TEXTAREA/.test(document.activeElement.tagName))) pinta(el); }
  const o_ = el=> el._o;
  function pinta(el){
    const o = o_(el), g = {}; todo.forEach(m=> (g[m.alumna] = g[m.alumna] || []).push(m));
    const sin = k=> (g[k] || []).filter(m=> m.de === 'alumna' && !m.leido).length;
    let ks = o.solo ? [o.solo] : Object.keys(g).filter(k=> sin(k) || Date.now() - new Date(g[k][g[k].length-1].creado) < 7*864e5).sort((a, b)=> sin(b) - sin(a) || String(g[b][g[b].length-1].creado).localeCompare(String(g[a][g[a].length-1].creado)));
    if(!ks.length){ el.innerHTML = ''; return; }
    el.innerHTML = ks.map(k=>{ const l = g[k] || [], n = sin(k), nom = o.nombre(k), ver = abierto[k] ? l : l.slice(-Math.max(3, n));
      return `<div class="ms-card" data-k="${esc(k)}"><div class="ms-cab"><span class="ms-ini" aria-hidden="true">${esc(nom.charAt(0))}</span><div style="flex:1;min-width:0">${o.solo ? '<b>Mensajes</b>' : `<button type="button" class="ms-nom">${esc(nom)}</button>`}<div class="ms-sub">${n ? 'Te dejó ' + n + (n === 1 ? ' mensaje' : ' mensajes') : l.length ? 'Todo visto' : 'Todavía no hay mensajes'}</div></div>${n ? `<span class="ms-n">${n}</span>` : ''}</div>
      ${l.length > ver.length ? '<button type="button" class="ms-mas">Ver los anteriores</button>' : ''}
      ${ver.map(m=> `<div class="ms-q ${m.de}"><small>${m.de === 'russ' ? 'Tú · ' : ''}${esc(hora(m.creado))}${m.dia ? ' · ' + esc(m.dia) : ''}</small>${m.audio ? audioHtml(m.audio, m.seg) : esc(m.texto)}</div>`).join('')}
      <div class="ms-pie"><input type="text" class="ms-in" maxlength="500" placeholder="Responderle a ${esc(nom)}…" aria-label="Responderle a ${esc(nom)}" value="${esc(borr[k] || '')}"><div class="ms-bts"><button type="button" class="ms-gr">Grabar audio</button><button type="button" class="ms-ok">Enviar</button></div>${n ? '<button type="button" class="ms-mas" data-visto>Marcar como visto</button>' : ''}</div><div class="ms-msg" role="status">${el._err ? 'No pude leer los mensajes nuevos.' : ''}</div></div>`; }).join('') + '<p class="ms-nota">Esto lo ves tú y quien entre al perfil de la alumna.</p>';
    ataAudios(el);
    el.querySelectorAll('.ms-card').forEach(c=>{
      const k = c.getAttribute('data-k'), msg = c.querySelector('.ms-msg'), inp = c.querySelector('.ms-in'), pie = c.querySelector('.ms-pie');
      const visto = async ()=>{ const ids = todo.filter(m=> m.alumna === k && m.de === 'alumna' && !m.leido).map(m=>{ m.leido = true; return m.id; }); try{ await api.lee(ids); }catch(e){} };
      const manda = async (m, b)=>{ b.disabled = true; msg.textContent = 'Enviando…'; try{ todo.push(await api.envia(Object.assign({ alumna:k, de:'russ' }, m))); borr[k] = ''; rec = null; await visto(); pinta(el); return true; }catch(e){ b.disabled = false; msg.textContent = 'No se pudo enviar. Revisa tu conexión y prueba otra vez.'; } };
      const nm = c.querySelector('.ms-nom'); if(nm) nm.onclick = ()=> o.abrir && o.abrir(k);
      c.querySelectorAll('.ms-mas').forEach(b=> b.onclick = async ()=>{ if(b.hasAttribute('data-visto')) await visto(); else abierto[k] = true; pinta(el); });
      inp.oninput = ()=>{ borr[k] = inp.value; };
      const env = c.querySelector('.ms-ok'), ir = ()=>{ const t = inp.value.trim(); if(t) manda({ texto:t }, env); else inp.focus(); }; env.onclick = ir; inp.onkeydown = e=>{ if(e.key === 'Enter') ir(); };
      c.querySelector('.ms-gr').onclick = async ()=>{
        calla(); msg.textContent = ''; let r; try{ r = await graba(60, s=>{ const t = pie.querySelector('.ms-t'); if(t) t.textContent = mmss(s); }); }catch(e){ msg.textContent = 'Necesito permiso del micrófono para grabar.'; return; }
        rec = r; pie.innerHTML = '<div class="ms-grab"><i></i>Grabando <span class="ms-t">0:00</span></div><div class="ms-bts"><button type="button" class="ms-gr" data-x>Borrar</button><button type="button" class="ms-ok" data-p>Listo</button></div>';
        pie.querySelector('[data-x]').onclick = ()=>{ r.tira(); rec = null; pinta(el); }; pie.querySelector('[data-p]').onclick = ()=> r.para();
        const a = await r.listo; if(!a || !c.isConnected){ rec = null; if(el.isConnected) pinta(el); return; }
        const u = URL.createObjectURL(a.blob); pie.innerHTML = `<div class="ms-q russ" style="margin-top:0">${audioHtml('', a.seg)}</div><div class="ms-bts"><button type="button" class="ms-gr" data-x>Borrar</button><button type="button" class="ms-ok" data-p>Enviar audio</button></div>`;
        const pl = pie.querySelector('[data-au]'); pl.onclick = ()=> toca(pl, u); pie.querySelector('[data-x]').onclick = ()=>{ calla(); rec = null; pinta(el); };
        const eb = pie.querySelector('[data-p]'); let p = ''; eb.onclick = async ()=>{ calla(); eb.disabled = true; msg.textContent = 'Enviando…'; try{ if(!p) p = await api.sube(k, a.blob); }catch(e){ eb.disabled = false; msg.textContent = 'No se pudo enviar. Revisa tu conexión y prueba otra vez.'; return; } manda({ audio:p, seg:a.seg }, eb); };
      };
    });
  }
  const CSS = `.ms-au{display:flex;align-items:center;gap:12px}.ms-pl{width:44px;height:44px;border-radius:50%;border:0;padding:0;background:#2f2a4a;color:#fff;display:grid;place-items:center;flex:none;cursor:pointer}.ms-on{display:flex;gap:3px;align-items:center}.ms-on i{width:4px;border-radius:2px;background:currentColor}.ms-seg{font-size:15px}
.ms-card{background:#fff;border:1px solid #eadfdc;border-radius:16px;padding:18px;margin-bottom:12px;color:#2b2521;text-align:left}.ms-cab{display:flex;align-items:center;gap:12px}.ms-ini{width:46px;height:46px;border-radius:50%;background:#FFE1EF;color:#B2266A;display:grid;place-items:center;font-weight:800;font-size:20px;flex:none}.ms-nom{border:0;background:none;padding:0;font:800 18px/1.2 inherit;font-family:inherit;color:#a85c68;text-decoration:underline;cursor:pointer}.ms-sub{font-size:14px;color:#7a716a}.ms-n{background:#a85c68;color:#fff;border-radius:14px;padding:4px 11px;font-weight:800;font-size:15px}
.ms-q{background:#faf5f3;border-radius:14px;padding:12px 14px;font-size:16px;margin-top:10px;overflow-wrap:anywhere}.ms-q.russ{background:#f6e9e8;margin-left:34px}.ms-q small{display:block;color:#7a716a;font-size:13px;margin-bottom:5px}.ms-card .ms-pl{background:#a85c68}
.ms-pie{margin-top:14px}.ms-in{width:100%;box-sizing:border-box;border:1.500px solid #e3d8d4;border-radius:12px;padding:13px;font:inherit;font-size:16px;background:#fff;color:#2b2521}.ms-bts{display:flex;gap:10px;margin-top:10px}.ms-bts button{flex:1;border:0;border-radius:12px;min-height:46px;font:700 16px/1.2 inherit;font-family:inherit;cursor:pointer}.ms-gr{background:#f6e9e8;color:#a85c68}.ms-ok{background:#a85c68;color:#fff}.ms-bts button:disabled{opacity:.6}
.ms-mas{border:0;background:none;padding:10px 0 0;font:600 14px/1.2 inherit;font-family:inherit;color:#a85c68;text-decoration:underline;cursor:pointer}.ms-msg{font-size:14px;color:#8a3b3b;margin-top:6px}.ms-msg:empty{display:none}.ms-nota{font-size:13.500px;color:#7a716a;margin:0 4px 16px}.ms-grab{display:flex;align-items:center;gap:9px;font-size:17px;font-weight:700}.ms-grab i{width:13px;height:13px;border-radius:50%;background:#e0453a;animation:msL 1s infinite}@keyframes msL{50%{opacity:.25}}`;
  function estilo(){ if(document.getElementById('ms-css')) return; const s = document.createElement('style'); s.id = 'ms-css'; s.textContent = CSS; document.head.appendChild(s); }
  // Lo que necesita la pantalla de la alumna
  function paraAlumna(k, x){ x = x || {}; return { foto:x.foto || '', lista:()=> api.lista(k), dia:x.dia || (()=> ''), 
    envia: async m=> x.previa ? Object.assign({ id:'p' + Date.now(), alumna:k, de:'alumna', creado:new Date().toISOString() }, m) : api.envia(Object.assign({ alumna:k, de:'alumna' }, m)),
    sube: async b=>{ if(!x.previa) return api.sube(k, b); const p = 'previa/' + Date.now(); urls[p] = URL.createObjectURL(b); return p; }, lee: async ids=> x.previa ? null : api.lee(ids) }; }
  window.MS = { panel, paraAlumna, graba, toca, calla, audioHtml, ataAudios, estilo, mmss, usa(a){ api = a; } };
})();
