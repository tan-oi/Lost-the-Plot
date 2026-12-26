// play.js: puts a film on the page: picture, sound, and a few buttons. Works from a file you double-click.
(function () {
const $ = (t, p, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h) e.textContent = h; if (p) p.appendChild(e); return e; };
// sound is worked out in the background so the picture never waits for it
let ac = null; const cache = {};
B.makeSound = (mood, sec, o, done) => {
  const key = JSON.stringify([mood, sec, o]); if (cache[key]) return done(cache[key]); const fin = r => { cache[key] = r; done(r); }, here = () => setTimeout(() => fin(B.score(mood, sec, o)), 30); const src = document.getElementById('js-score');
  if (!src || !window.Worker) return here();
  try { const w = new Worker(URL.createObjectURL(new Blob(['self.B={alias:{}};', src.textContent, ';onmessage=e=>{const r=B.score(...e.data);postMessage(r,[r.L.buffer,r.R.buffer])}'], { type: 'text/javascript' }))); w.onmessage = e => { w.terminate(); fin(e.data); }; w.onerror = () => { w.terminate(); here(); }; w.postMessage([mood, sec, o]); } catch (e) { here(); }
};
B.sound = () => { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; };
B.toBuffer = r => { const a = B.sound(), b = a.createBuffer(2, r.L.length, r.rate); b.getChannelData(0).set(r.L); b.getChannelData(1).set(r.R); return b; };
const NAMES = Object.fromEntries(Object.keys(B.MOODS).map(k => [k, k.replace(/_/g, ' ')]));

// ---- voice clips: files the person picked, or { name: address }. Gives { name: { seconds, rate, L, R } }, ready for B.film(list, { clips })
// other scripts have fonts of their own. They're fetched for the words in this film before it's drawn
B.fontsFor = (film, own) => document.fonts ? Promise.all([own, '700 40px "Plot Words"'].map(q => document.fonts.load(q, (film.title || '') + (film.shots || []).map(o => o.says || '').join(' ') || 'a').catch(() => 0))) : Promise.resolve();
B.loadClips = async src => {
  const out = {}, items = src && (src instanceof FileList || Array.isArray(src)) ? [...src].map(f => [f.name, f]) : Object.entries(src || {}), OA = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  for (const [name, v] of items) { try { const data = v && v.arrayBuffer ? await v.arrayBuffer() : v instanceof ArrayBuffer ? v.slice(0) : await (await fetch(v)).arrayBuffer(), b = await new OA(1, 1, 48000).decodeAudioData(data); out[name] = { seconds: b.duration, rate: b.sampleRate, L: b.getChannelData(0), R: b.numberOfChannels > 1 ? b.getChannelData(1) : null }; } catch (e) { B.notes.push(`${name} couldn't be read as sound`); } }
  return out;
};

// ---- how smooth is it? Counts real pictures on this screen while the film plays, shot by shot.
const meter = () => { const shots = {}; let recent = [], first = 0; return {
  shots, add: (o, gap, work, q) => { const r = shots[o.i] = shots[o.i] || { i: o.i, shot: o.shot, n: 0, ms: 0, work: 0, worst: 0, sharp: 1 }; r.n++; r.ms += gap; r.work += work; r.worst = Math.max(r.worst, gap); r.sharp = Math.min(r.sharp, q); recent.push(gap); if (recent.length > 40) recent.shift(); },
  now: () => recent.length > 5 ? 1000 * recent.length / recent.reduce((a, b) => a + b, 0) : 0, clear: () => { for (const k in shots) delete shots[k]; recent = []; },
  list: () => Object.values(shots).filter(r => r.n > 8).map(r => ({ ...r, fps: 1000 * r.n / r.ms, draw: r.work / r.n })), slowest: L => L.reduce((a, r) => !a || r.fps < a.fps - 1.5 || (Math.abs(r.fps - a.fps) <= 1.5 && r.draw > a.draw) ? r : a, null) }; };

B.player = (el, film) => {
  let f = film, t = 0, on = false, t0 = 0, src = null, mood = f.mood, ready = null, want = 0, q = 0, slow = 0, last = 0, n = 0, pending = null;
  const Q = [1, .8, .64, .5], M = meter(), box = $('div', el, 'screen'), cv = $('canvas', box), g = cv.getContext('2d', { alpha: false }), big = $('button', box, 'big'); big.setAttribute('aria-label', 'Play'); big.innerHTML = '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48"/><path d="M39 29 Q36 27 36 32 V68 Q36 73 40 71 L71 53 Q75 50 71 47 Z"/></svg>';
  const load = $('div', box, 'load'); load.hidden = true; const bar = $('div', el, 'row'), pp = $('button', bar, 'chip', 'play'), seek = $('input', bar, 'seek'); seek.type = 'range'; seek.min = 0; seek.max = 1000; seek.value = 0; seek.setAttribute('aria-label', 'Where in the film');
  const row = $('div', el, 'row'); $('span', row, 'lab', 'music'); const ms = {}; for (const k in NAMES) { const b = ms[k] = $('button', row, 'chip', NAMES[k]); b.onclick = () => setMood(k); } const off = ms.off = $('button', row, 'chip', 'none'); off.onclick = () => setMood('off'); $('span', row, 'gap'); const cap = $('button', row, 'chip', 'words'); cap.onclick = () => { f.captions = !f.captions; cap.setAttribute('aria-pressed', f.captions); paint(); }; const fs = $('button', row, 'chip', 'full screen'); fs.onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else if (box.requestFullscreen) box.requestFullscreen(); };
  const sm = $('details', el, 'smooth'), smT = $('summary', sm), smB = $('div', sm); smT.textContent = 'How smooth is it here? Play the film to find out';
  const size = () => { B.quality = Q[q]; cv.width = Math.round(1920 * Q[q]); cv.height = Math.round(1080 * Q[q]); };
  const paint = () => { B.g = g; g.setTransform(Q[q], 0, 0, Q[q], 0, 0); f.draw(t); };
  const mark = () => { for (const k in ms) ms[k].setAttribute('aria-pressed', k === mood); cap.setAttribute('aria-pressed', f.captions); pp.textContent = on ? 'pause' : t > 0 && t < f.seconds - .05 ? 'carry on' : t > 0 ? 'again' : 'play'; big.style.display = on || wantPlay ? 'none' : ''; };
  // what it says: pictures a second, and the shot that struggled most
  const nm = r => `shot ${r.i + 1}, ${String(r.shot).replace(/_/g, ' ')}`;
  const tell = done => { const v = M.now(), L = M.list(), w = M.slowest(L); if (!L.length) return; const all = 1000 * L.reduce((a, r) => a + r.n, 0) / L.reduce((a, r) => a + r.ms, 0); smT.textContent = done ? `${Math.round(all)} pictures a second. Slowest: ${nm(w)}, ${Math.round(w.fps)}` : `${Math.round(v)} pictures a second right now`;
    if (!done) return; smB.textContent = ''; const tb = $('table', smB), hd = $('tr', $('thead', tb)); ['shot', 'pictures a second', 'longest wait', 'drawing time', 'sharpness'].forEach(h => $('th', hd, '', h)); const bd = $('tbody', tb); L.forEach(r => { const tr = $('tr', bd, r === w ? 'worst' : ''); [nm(r), Math.round(r.fps), Math.round(r.worst) + ' ms', r.draw.toFixed(1) + ' ms', Math.round(r.sharp * 100) + '%'].forEach(c => $('td', tr, '', c)); });
    $('p', smB, '', 'Your screen shows at most as many pictures as it refreshes, usually 60. Above 50 looks smooth, below 30 looks jumpy. If it falls behind, the player lowers the sharpness by itself.'); const cp = $('button', smB, 'chip', 'copy these numbers'); cp.onclick = () => { const s = `${f.title}: ${Math.round(all)} a second, slowest ${nm(w)}\n` + L.map(r => `${nm(r)}: ${Math.round(r.fps)} a second, longest wait ${Math.round(r.worst)} ms, drawing ${r.draw.toFixed(1)} ms, sharpness ${Math.round(r.sharp * 100)}%`).join('\n') + '\n' + navigator.userAgent; const ok = () => { cp.textContent = 'copied'; }, ta = () => { const x = $('textarea', smB); x.value = s; x.select(); try { document.execCommand('copy'); ok(); } catch (e) {} x.remove(); }; navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(s).then(ok, ta) : ta(); }; };
  const stopSound = () => { if (src) { try { src.stop(); } catch (e) {} src = null; } };
  const startSound = () => { stopSound(); if (!on || !ready) return; const a = B.sound(); src = a.createBufferSource(); src.buffer = ready; src.connect(a.destination); src.start(0, Math.min(t, f.seconds - .01)); };
  const setMood = k => { mood = k; ready = null; pending = null; stopSound(); mark(); const id = ++want, F = f, got = r => { if (id !== want) return; const go = () => { ready = B.toBuffer(F.voices.length ? B.addVoices({ rate: r.rate, L: r.L.slice(), R: r.R.slice() }, F.voices) : r); startSound(); }; if (on) go(); else pending = go; }; if (k === 'off') { if (F.voices.length) got(B.noMusic(F.seconds)); return; } B.makeSound(k, F.seconds, B.soundPlan(F), got); };
  // cut every piece out before the film starts, so nothing stops halfway
  let prepped = false, busy = 0; const prep = async done => { const id = ++busy, F = f, c = B.newCanvas(1920 * Q[q], 1080 * Q[q]), pg = c.getContext('2d'), n = Math.ceil(F.seconds / .42); for (let i = 0; i < n; i++) { if (id !== busy || F !== f) return; B.g = pg; pg.setTransform(Q[q], 0, 0, Q[q], 0, 0); F.draw(i * .42); if (!on) { load.textContent = `cutting the paper, ${Math.round(100 * i / n)}%`; load.hidden = false; } await new Promise(r => setTimeout(r)); } if (id !== busy) return; prepped = true; load.hidden = true; if (done) done(); };
  let wantPlay = false; const play = () => { if (!prepped) { B.sound(); wantPlay = true; mark(); return prep(() => { if (wantPlay) { wantPlay = false; play(); } }); } if (t >= f.seconds - .05) t = 0; if (t === 0) M.clear(); on = true; B.sound(); if (pending) { const p = pending; pending = null; p(); } else startSound(); t0 = performance.now() - t * 1000; last = 0; n = slow = 0; mark(); requestAnimationFrame(tick); };
  const pause = () => { wantPlay = false; on = false; stopSound(); mark(); };
  let told = 0;
  const tick = now => { if (!on) return; const nt = (now - t0) / 1000, d = last ? now - last : 0; if (last) { n++; if (d > 23) slow++; if (n >= 45) { if (slow > 27 && q < Q.length - 1) { q++; size(); B.forget(); prepped = false; } n = slow = 0; } } last = now; t = Math.max(0, nt); if (t >= f.seconds) { on = false; stopSound(); t = f.seconds - .75; paint(); t = f.seconds; mark(); seek.value = 1000; tell(true); return; } const w0 = performance.now(); paint(); if (d) M.add(f.at(t), d, performance.now() - w0, Q[q]); if (now - told > 500) { told = now; tell(false); } seek.value = t / f.seconds * 1000; requestAnimationFrame(tick); };
  big.onclick = pp.onclick = () => on ? pause() : play(); cv.onclick = () => on ? pause() : play(); seek.oninput = () => { t = seek.value / 1000 * f.seconds; t0 = performance.now() - t * 1000; last = 0; if (on) startSound(); else { paint(); mark(); } };
  addEventListener('keydown', e => { if (/TEXTAREA|INPUT|BUTTON|SUMMARY/.test(e.target.tagName)) return; if (e.code === 'Space') { e.preventDefault(); on ? pause() : play(); } }); document.addEventListener('visibilitychange', () => { if (document.hidden && on) pause(); });
  const api = { load: nf => { pause(); prepped = false; f = nf; B.fontsFor(nf, '700 40px "Kit Slab"').then(() => { if (f === nf && !on && t === 0) first(); }); t = 0; seek.value = 0; mood = f.mood; B.forget(); M.clear(); smB.textContent = ''; smT.textContent = 'How smooth is it here? Play the film to find out'; first(); setMood(mood); }, play, pause, get t() { return t; }, get film() { return f; }, smooth: () => M.list() };
  const first = () => { t = Math.min(2.2, f.seconds * .4); paint(); t = 0; mark(); };
  size(); B.fontsFor(f, '700 40px "Kit Slab"').then(() => { if (!on && t === 0) first(); }); first(); setMood(mood); return api;
};

// ---- the play page: paste a list, press play. It says what's wrong as you type.
B.playPage = (el, films) => {
  const L = document.getElementById('list'), R = document.getElementById('said'), go = document.getElementById('go'), V = document.getElementById('clips'), vn = document.getElementById('clipnames'), ex = document.getElementById('films'); let clips = null, wait = 0, stale = false;
  const opt = () => clips ? { clips } : {}, make = () => B.film(L.value, opt());
  const check = () => { const r = B.check(L.value, opt()); R.textContent = ''; $('p', R, r.ok ? 'good' : 'bad', r.ok ? `All good. ${r.shots} shot${r.shots === 1 ? '' : 's'}, ${r.seconds} seconds.` : `${r.fix.length} thing${r.fix.length > 1 ? 's' : ''} to fix`); if (r.fix.length) { const u = $('ul', R); r.fix.forEach(m => $('li', u, '', m)); $('p', R, 'dim', r.lost ? 'Until then it can only play a stand-in.' : 'It still plays, with the closest option each time.'); } if (r.notes.length) { $('p', R, 'dim', 'It plays, but maybe not how you meant:'); const u = $('ul', R, 'dim'); r.notes.forEach(m => $('li', u, '', m)); } return r; };
  const P = B.player(el, make()); check(); const again = () => { P.load(make()); stale = false; check(); };
  L.addEventListener('input', () => { stale = true; clearTimeout(wait); wait = setTimeout(check, 350); }); go.onclick = () => { if (stale) again(); P.pause(); if (P.t > 0) P.load(P.film); P.play(); el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' }); };
  for (const [name, text] of films) { const b = $('button', ex, 'chip', name); b.onclick = () => { L.value = text; L.scrollTop = 0; again(); }; }
  V.onchange = async () => { if (!V.files.length) return; vn.textContent = 'reading them...'; clips = await B.loadClips(V.files); const k = Object.keys(clips); vn.textContent = k.length ? k.map(q => `${q} (${clips[q].seconds.toFixed(1)}s)`).join(', ') : "none of those could be read as sound"; if (!k.length) clips = null; again(); };
  return P;
};

})();
