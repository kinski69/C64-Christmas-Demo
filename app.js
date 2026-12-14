{
'use strict';
const A = window.XMAS_ASSETS || {};
const cv = document.getElementById('scr'), ctx = cv.getContext('2d');
const img = ctx.createImageData(384, 256), px32 = new Uint32Array(img.data.buffer);
const $ = id => document.getElementById(id);
const C64 = [0x000000,0xffffff,0x9f4e44,0x6abfc6,0xa057a3,0x5cab5e,0x50459b,0xc9d487,0xa1683c,0x6d540b,0xcb7e75,0x626262,0x898989,0x9ae29b,0x887ecb,0xadadad];

// ---------- asset decoding ----------
const D = {};
async function gunzip(b64) {
  const bin = atob(b64), u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  if (typeof DecompressionStream === 'undefined') throw new Error('Browser zu alt (DecompressionStream fehlt)');
  const s = new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(s).arrayBuffer());
}
async function loadAll() {
  const keys = Object.keys(A);
  for (let i = 0; i < keys.length; i++) {
    D[keys[i]] = await gunzip(A[keys[i]]);
    $('load').textContent = 'Lade Daten … ' + Math.round((i + 1) / keys.length * 100) + ' %';
  }
  $('load').textContent = 'Bereit. Ton an!';
}
function pic(name) { const d = D[name]; const pal = []; for (let i = 0; i < 16; i++) pal.push(d[i*3] << 16 | d[i*3+1] << 8 | d[i*3+2]); return { pal, px: d.subarray(48) }; }

// ---------- state ----------
const fb = new Uint8Array(49152);
let pal = C64.slice(), palMode = 0, meterMode = 0, help = false;
let scene = -1, sceneT = 0, fade = 0, fadeDir = 0, pending = null, scroll = 0, scrollSub = 0;
let audio = null, songDur = 1, trk = null, trkN = 0, fx = null, flakes = [], snowOn = false, sparkles = [];
const SONG_DUR = [51.541, 64.512, 66.219, 60.416, 65.877, 65.877, 60.416];
const TITLES = ['', 'Good Christian Men, Rejoice', 'Jingle Bells', 'Silent Night', 'Rudolph the Red-Nosed Reindeer', 'Angels We Have Heard on High', 'Frosty the Snowman', 'Invention Nr. 13 (J. S. Bach)'];
const SCENES = [
  { name: 'Intro', audio: 'wind', fx: 'intro' },
  { n: 1, fx: 'snow' }, { n: 2, fx: 'twinkle' }, { n: 3, fx: 'flame' }, { n: 4, fx: 'city' },
  { n: 5, fx: 'glow' }, { n: 6, fx: 'frosty' }, { n: 7, fx: 'sales' },
  { n: 8, name: 'Kaminfeuer', audio: 'cal', fx: 'fire', dur: 150.528 }
];
const audios = {};
const blobs = {};
function mediaUrl(path, type) {
  const M = window.XMAS_MEDIA; if (!M || !M[path]) return path;   // single-file build carries media inline
  if (!blobs[path]) { const bin = atob(M[path]), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); blobs[path] = URL.createObjectURL(new Blob([u], { type })); M[path] = null; }
  return blobs[path];
}
function getAudio(name) { return audios[name] || (audios[name] = Object.assign(new Audio(mediaUrl('audio/' + name + '.mp3', 'audio/mpeg')), { preload: 'auto' })); }

function toast(t) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => e.classList.remove('on'), 2200); }

function startScene(i) {
  if (audio) { audio.pause(); }
  scene = (i + SCENES.length) % SCENES.length; if (scene === 0 && i > 0) scene = 1;
  const S = SCENES[scene];
  sceneT = 0; scroll = 0; scrollSub = 0; flakes = []; sparkles = []; snowOn = false; fx = null; trk = null;
  fb.fill(0); pal = C64.slice();
  if (S.n) { const p = pic('pic' + S.n); fb.set(p.px); pal = p.pal; }
  const an = S.audio || ('song0' + S.n);
  audio = getAudio(an); audio.loop = scene === 0; try { audio.currentTime = 0; } catch (e) {}
  audio.play().catch(() => {});
  songDur = S.dur || (S.n ? SONG_DUR[S.n - 1] : 40.6);
  if (S.n && S.n <= 7) { trk = D['trk' + S.n]; trkN = trk[6] | trk[7] << 8; }
  initFx(S.fx);
  fade = 0; fadeDir = 1;
  if (scene > 0) toast(S.name || (S.n + '/7 · ' + TITLES[S.n]));
}
function go(i) { if (pending !== null) return; pending = i; fadeDir = -1; }
function songFrame() { if (!audio || !trk) return 0; return Math.min(trkN - 1, Math.floor(audio.currentTime / songDur * trkN)); }

// ---------- effects ----------
function blitRecs(src, off, n, base, hide) {
  for (let k = 0; k < n; k++) {
    const r = off + k * 8; let nc = src[r+5]; if (!nc || (hide && hide(k))) continue;
    let a = (src[r] | src[r+1] << 8 | src[r+2] << 16) - base; const col = src[r+3], row = src[r+4], len = src[r+6];
    for (let c = 0; c < nc; c++) { const d = (col + c) * 256 + row; fb.set(src.subarray(a, a + len), d); a += len; }
  }
}
const SALES_THR = [0x1b7,0x244,0x2d1,0x35e,0x3eb,0x478,0x504,0x591,0x641];
function initFx(kind) {
  fx = { kind, t: 0 };
  if (kind === 'snow' || kind === 'city' || kind === 'intro') snowOn = true;
  if (kind === 'frosty') { fx.step = 0; blitRecs(D.frosty, 0, 10, 0x200000); }
  if (kind === 'sales') { fx.step = 0; salesStep(0); }
  if (kind === 'glow') { fx.base = -27; fx.i = 0; fx.pause = 0; fx.orig = fb.slice(); }
  if (kind === 'fire') {
    const d = D.fire; let i = 0; for (let f = 0; f < 900; f++) i += 1 + 3 * d[i];
    fx.hdr0 = 0; fx.pix0 = i; fx.h = 0; fx.p = i; fx.f = 0; fx.orig = fb.slice();
  }
  if (kind === 'twinkle') {
    // pick bright, saturated pixels on the tree as lights
    const cand = [];
    for (let c = 20; c < 172; c++) for (let y = 20; y < 240; y++) {
      const b = fb[c*256+y];
      for (const [n, x] of [[b >> 4, c*2], [b & 15, c*2+1]]) {
        const v = pal[n], r = v >> 16, g = v >> 8 & 255, bl = v & 255, mx = Math.max(r, g, bl), mn = Math.min(r, g, bl);
        if (mx > 170 && mx - mn > 90) cand.push([x, y]);
      }
    }
    for (let k = 0; k < 70 && cand.length; k++) { const p = cand[(Math.random() * cand.length) | 0]; sparkles.push({ x: p[0], y: p[1], ph: Math.random() * 6.28, sp: 0.03 + Math.random() * 0.05 }); }
  }
}
function salesStep(s) {
  const hide = k => { const line = k >> 1; return line < 9 && s < SALES_THR[line]; };
  blitRecs(D.sales, s * 0x90, 18, 0x200000, hide);
}
const GLOW_OFF = [0x1a,0x18,0x16,0x14,0x12,0x08,0x06,0x04,0x02,0x00], GLOW_FR = [1,2,3,4,5,4,3,2,1,0];
function tickFx() {
  const f = fx; if (!f) return; f.t++;
  switch (f.kind) {
    case 'flame': {
      const k = f.t % 480, src = D.flame;
      for (let c = 0; c < 16; c++) fb.set(src.subarray(k*832 + c*52, k*832 + c*52 + 52), (0x5b + c) * 256 + 18);
      break; }
    case 'frosty': {
      const sf = songFrame();
      while ((f.step + 1) * 4 <= sf && (f.step + 1) * 4 < 0x0bf8) { f.step++; blitRecs(D.frosty, f.step * 0x50, 10, 0x200000); }
      snowOn = sf >= 0x177 && sf < 0xa52; break; }
    case 'sales': {
      const sf = songFrame();
      while (f.step < sf && f.step < 0x0aa1) { f.step++; salesStep(f.step); }
      break; }
    case 'glow': {
      if (f.pause) { if (--f.pause === 0) f.base = -27; break; }
      for (let n = 0; n < 2; n++) {
        const col = f.base + GLOW_OFF[f.i], fr = GLOW_FR[f.i];
        if (col >= 0 && col < 192) {
          const d = col * 256 + 0x1c;
          fb.set(fr ? D.glow.subarray((fr - 1) * 49152 + d, (fr - 1) * 49152 + d + 0xd2) : f.orig.subarray(d, d + 0xd2), d);
        }
        if (++f.i === 10) { f.i = 0; if (++f.base === 192) { f.pause = 90; break; } }
      }
      break; }
    case 'fire': {
      const d = D.fire; let n = d[f.h++];
      const runs = []; for (let k = 0; k < n; k++) { runs.push([d[f.h], d[f.h+1], d[f.h+2]]); f.h += 3; }
      for (const [col, row, len] of runs) { fb.set(d.subarray(f.p, f.p + len), col * 256 + row); f.p += len; }
      if (++f.f >= 900) { f.f = 0; f.h = f.hdr0; f.p = f.pix0; fb.set(f.orig); }
      break; }
    case 'city': if (++scrollSub >= 8) { scrollSub = 0; scroll = (scroll + 1) % 192; } break;
  }
}
function tickSnow() {
  if (snowOn && flakes.length < 70 && Math.random() < 0.6) flakes.push({ x: Math.random() * 384, y: -2, vy: 0.25 + Math.random() * 0.45, ph: Math.random() * 6.28, s: Math.random() < 0.3 ? 2 : 1, g: 180 + Math.random() * 64 });
  for (const k of flakes) { k.y += k.vy; k.ph += 0.03; k.x += Math.sin(k.ph) * 0.3; if (k.x < 0) k.x += 384; if (k.x >= 384) k.x -= 384; }
  flakes = flakes.filter(k => k.y < k.g);
}

// ---------- rendering ----------
function nearestC64(v) { let best = 0, bd = 1e9; for (let i = 0; i < 16; i++) { const c = C64[i]; const d = ((c>>16)-(v>>16))**2 + ((c>>8&255)-(v>>8&255))**2 + ((c&255)-(v&255))**2; if (d < bd) { bd = d; best = i; } } return C64[best]; }
function abgr(v, l) { return 0xff000000 | (((v & 255) * l) << 16) | ((((v >> 8) & 255) * l) << 8) | (((v >> 16) * l) | 0); }
function render() {
  const l = Math.max(0, Math.min(1, fade));
  let src = fb, P = pal, sc = scroll;
  if (help) { const h = pic('help'); src = h.px; P = h.pal; sc = 0; }
  const P32 = new Uint32Array(16); for (let i = 0; i < 16; i++) P32[i] = abgr(palMode && !help ? nearestC64(P[i]) : P[i], help ? 1 : l);
  for (let c = 0; c < 192; c++) {
    const base = ((c + sc) % 192) * 256; let o = c * 2;
    for (let y = 0; y < 256; y++, o += 384) { const b = src[base + y]; px32[o] = P32[b >> 4]; px32[o + 1] = P32[b & 15]; }
  }
  if (!help) {
    const w = abgr(0xffffff, l * 0.95);
    for (const k of flakes) { const x = k.x | 0, y = k.y | 0; if (y < 0) continue; px32[y*384 + x] = w; if (k.s === 2 && x < 383 && y < 255) { px32[y*384+x+1] = w; px32[(y+1)*384+x] = w; px32[(y+1)*384+x+1] = w; } }
    for (const s of sparkles) { s.ph += s.sp; const a = Math.max(0, Math.sin(s.ph)); if (a < 0.55) continue; const c = abgr(0xfff6c8, l * a); const i = s.y*384 + s.x; px32[i] = c; if (a > 0.85) { if (s.x > 0) px32[i-1] = c; if (s.x < 383) px32[i+1] = c; if (s.y > 0) px32[i-384] = c; if (s.y < 255) px32[i+384] = c; } }
  }
  ctx.putImageData(img, 0, 0);
  if (!help && scene === 0) {
    ctx.save(); ctx.globalAlpha = l; ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
    ctx.font = 'bold 22px ui-monospace,Menlo,Consolas,monospace'; ctx.fillText('COMMODORE 64', 192, 92);
    ctx.fillText('CHRISTMAS ALBUM', 192, 118);
    ctx.font = '12px ui-monospace,Menlo,Consolas,monospace'; ctx.fillStyle = '#9ae29b';
    ctx.fillText('a remake for the C64 Ultimate', 192, 146); ctx.fillText('by Run Stop Restored', 192, 162);
    ctx.fillStyle = '#887ecb'; ctx.fillText('Web-Version  ·  F5 / Weiter: erstes Lied', 192, 214);
    ctx.restore();
  }
  if (!help && trk && meterMode < 2) {
    const e = 16 + 4 * songFrame(), L = trk[e + 2] / 255, R = trk[e + 3] / 255;
    const y = meterMode === 0 ? 248 : 226; ctx.fillStyle = `rgba(0,0,0,${0.5*l})`; ctx.fillRect(96, y - 1, 192, 8);
    ctx.fillStyle = `rgba(154,226,155,${l})`; ctx.fillRect(191 - L * 94, y, L * 94, 6);
    ctx.fillStyle = `rgba(203,126,117,${l})`; ctx.fillRect(193, y, R * 94, 6);
  }
}

// ---------- main loop ----------
let last = 0, acc = 0;
function frame(ts) {
  if (!last) last = ts; acc += Math.min(250, ts - last); last = ts;
  while (acc >= 1000 / 60) {
    acc -= 1000 / 60; sceneT++;
    if (fadeDir) { fade += fadeDir / 45; if (fade >= 1) { fade = 1; fadeDir = 0; } if (fade <= 0) { fade = 0; fadeDir = 0; const p = pending; pending = null; startScene(p); } }
    if (scene >= 0 && !mode82) {
      tickFx(); tickSnow();
      if (pending === null) {
        if (scene === 0 && sceneT > 60 * 14) go(1);
        else if (scene > 0 && audio && (audio.ended || audio.currentTime >= songDur - 0.05)) go(scene + 1 >= SCENES.length ? 1 : scene + 1);
      }
    }
  }
  render(); requestAnimationFrame(frame);
}

// ---------- 1982 mode: the original program, recorded from a C64 emulator ----------
const T82 = [0, 31.7, 62.3, 84.6, 118.0, 144.4, 177.8, 207.1];            // start time (s) of each 1982 scene: intro, 7 songs
const v82 = $('v82'); let mode82 = false;
if (window.XMAS_MEDIA && window.XMAS_MEDIA['orig82.mp4']) v82.src = mediaUrl('orig82.mp4', 'video/mp4');
function scene82() { const t = v82.currentTime; let i = 0; for (let k = 0; k < T82.length; k++) if (t >= T82[k] - 0.05) i = k; return i; }
function toggle82() {
  if (!mode82) {
    mode82 = true; help = false; if (audio) audio.pause();
    const s = Math.min(scene, T82.length - 1) === scene ? scene : 0;
    try { v82.currentTime = T82[s] || 0; } catch (e) {}
    v82.hidden = false; v82.play().catch(() => {}); toast('1982-Modus: das Original von Commodore');
  } else {
    mode82 = false; const s = scene82(); v82.pause(); v82.hidden = true;
    startScene(s); toast('Remake');
  }
}
function seek82(d) { const i = Math.max(0, Math.min(T82.length - 1, scene82() + d)); v82.currentTime = T82[i]; v82.play().catch(() => {}); }
v82.addEventListener('ended', () => { v82.currentTime = 0; v82.play().catch(() => {}); });

// ---------- input ----------
const act = {
  prev: () => go(Math.max(0, scene - 1)),
  next: () => go(scene + 1 >= SCENES.length ? 1 : scene + 1),
  help: () => { help = !help; },
  meter: () => { meterMode = (meterMode + 1) % 3; toast(['Pegel unten', 'Pegel weiter oben', 'Pegel aus'][meterMode]); },
  pal: () => { palMode ^= 1; toast(palMode ? 'Standard-C64-Farben' : 'Eigene Farben je Bild'); },
  full: () => { const e = document.documentElement; (document.fullscreenElement ? document.exitFullscreen() : (e.requestFullscreen || e.webkitRequestFullscreen).call(e)).catch?.(() => {}); }
};
$('bPrev').onclick = () => mode82 ? seek82(-1) : act.prev(); $('bNext').onclick = () => mode82 ? seek82(1) : act.next(); $('b82').onclick = () => toggle82(); $('bHelp').onclick = act.help;
$('bMeter').onclick = act.meter; $('bPal').onclick = act.pal; $('bFull').onclick = () => { try { act.full(); } catch (e) {} };
addEventListener('keydown', e => {
  const m = { F1: 'meter', F3: 'prev', F5: 'next', F7: 'help', F8: 'pal', ArrowLeft: 'prev', ArrowRight: 'next', h: 'help', f: 'full' }[e.key];
  if (e.key === 'Enter' && scene >= 0) { e.preventDefault(); toggle82(); return; }
  if (mode82 && scene >= 0) { const k = { F3: -1, ArrowLeft: -1, F5: 1, ArrowRight: 1 }[e.key]; if (k) { e.preventDefault(); seek82(k); } return; }
  if (e.key === 'Escape' && help) { help = false; return; }
  if (m && scene >= 0) { e.preventDefault(); act[m](); }
});
let ready = false, started = false;
function begin() { if (!ready || started) return; started = true; $('start').remove(); startScene(0); requestAnimationFrame(frame); }
$('start').addEventListener('click', begin);
$('start').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') begin(); });
addEventListener('keydown', e => { if (!started && ready) begin(); });
loadAll().then(() => { ready = true; for (const n of ['wind', 'song01']) getAudio(n); }).catch(err => { $('load').textContent = 'Fehler: ' + err.message; });
// test hook
window.__xmas = { toggle82, seek82, get mode82() { return mode82; }, startScene, go, get scene() { return scene; }, set fadeNow(v) { fade = v; fadeDir = 0; }, tick: n => { for (let i = 0; i < n; i++) { tickFx(); tickSnow(); } }, render, fx: () => fx, setAudioTime: t => { if (audio) audio.currentTime = t; } };
}
