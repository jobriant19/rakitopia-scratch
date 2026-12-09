// Mesin game 3D v3 (Three.js r149 lokal): arena tematik (hutan, gunung api, laut, es), karakter berekspresi,
// simulasi bot, layar penuh, suara.
window.QB = (() => {
const TH = {
  jungle:  { sky: ['#9fe3ff', '#5fa85a'], fog: 0x7fb585, fn: 40, ff: 150, hemi: [0xfffbe0, 0x3a5a2a, .62], dir: [0xfff2c0, .55], edge: 0xffc94d, gr: 0x2b5a2a, stars: 0, beam: [0xfff2a0, .09], dust: { c: 0xeaff80, s: .24, d: 1, v: .25, sw: 1 }, fe: .05 },
  volcano: { sky: ['#12040a', '#8a2208'], fog: 0x3a0f0a, fn: 40, ff: 150, hemi: [0xff9a66, 0x220a05, .75], dir: [0xff7a3a, .65], edge: 0xff5a00, gr: 0x120a0c, stars: .4, beam: [0, 0], dust: { c: 0xff9a3a, s: .22, d: 1, v: 1.2, sw: 1 }, fe: .55 },
  ocean:   { sky: ['#3bc2ef', '#04284d'], fog: 0x0b5a86, fn: 18, ff: 100, hemi: [0xaee9ff, 0x06314f, .7], dir: [0xcdf6ff, .4], edge: 0x4df2e0, gr: 0x2b7f93, stars: 0, beam: [0xbdf4ff, .13], dust: { c: 0xe6fbff, s: .24, d: 1, v: .9, sw: 1.5 }, fe: .06 },
  ice:     { sky: ['#06173a', '#3a7aa8'], fog: 0x4f86b5, fn: 40, ff: 170, hemi: [0xd6efff, 0x3a5f88, .55], dir: [0xeaf6ff, .45], edge: 0x9fe8ff, gr: 0xb9d9ee, stars: .9, beam: [0, 0], dust: { c: 0xffffff, s: .24, d: -1, v: 1.3, sw: 1.2 }, fe: .04 }
};
const KEYS = [['ArrowUp', '↑'], ['ArrowDown', '↓'], ['ArrowLeft', '←'], ['ArrowRight', '→'], ['KeyW', 'W'], ['KeyA', 'A'], ['KeyS', 'S'], ['KeyD', 'D'], ['Space', 'Space'], ['ShiftLeft', 'Shift'], ['Mouse0', 'Klik'], ['KeyJ', 'J'], ['KeyK', 'K'], ['KeyQ', 'Q']];
const ACTS = ['up', 'down', 'left', 'right', 'jump', 'dash', 'attack', 'swap'];
const EN = { enemy: { hp: 2, spd: 2.1, r: .75, air: 0 }, golem: { hp: 7, spd: 1, r: 1.25, air: 0 }, shooter: { hp: 3, spd: 1.3, r: .9, air: 0 }, bat: { hp: 1, spd: 3.4, r: .55, air: 1 }, drone: { hp: 3, spd: 1.9, r: .85, air: 1 }, ghost: { hp: 4, spd: 1.4, r: .85, air: 1 } };
const WP = { blaster: { cd: .28, sfx: 'shoot', range: 16, mag: 12, rl: 1.1 }, shotgun: { cd: .8, sfx: 'shoot2', range: 9, mag: 4, rl: 1.4 }, laser: { cd: 1.1, sfx: 'laser', range: 20, mag: 3, rl: 1.6 }, launcher: { cd: 1.3, sfx: 'rocket', range: 15, mag: 2, rl: 2 }, sword: { cd: .5, sfx: 'slash', range: 3.8, mag: 0, rl: 0 }, staff: { cd: .95, sfx: 'zap', range: 13, mag: 6, rl: 1.6 } }; // shortcut: magasin isi ulang otomatis (tanpa tombol R); mag: 0 = peluru tak terbatas.
const WCOL = { blaster: '#38e1ff', shotgun: '#ff9f45', laser: '#ff5dd8', launcher: '#ff7a1a', sword: '#bff4ff', staff: '#b48cff' };
const WIC = { blaster: '<svg viewBox="0 0 24 24"><path d="M3 8h14v4H9l-1 6H5l1-6H3z"/><path d="M17 9h4"/></svg>', shotgun: '<svg viewBox="0 0 24 24"><path d="M2 9h19M2 12h19M17 9v3M6 12l-1 6h3l1-6"/></svg>', laser: '<svg viewBox="0 0 24 24"><path d="M3 12h12l3-3v6l-3-3M18 12h4M8 12v5h3"/></svg>', launcher: '<svg viewBox="0 0 24 24"><rect x="3" y="8" width="15" height="5" rx="2"/><path d="M18 8l4 2.5-4 2.5M7 13l-1 6h3"/></svg>', sword: '<svg viewBox="0 0 24 24"><path d="M20 4l-10 10M13 11l-2 2M8 16l-4 4M6 12l6 6"/></svg>', staff: '<svg viewBox="0 0 24 24"><path d="M5 20L15 10"/><circle cx="17" cy="8" r="3"/><path d="M17 2v2M22 8h-2M21 4l-1.5 1.5"/></svg>' };
const R = 13, MAX_ITEMS = 60, TAU = 6.283; // shortcut: 60 objects max keeps low-end laptops smooth, raise only after testing on them.
const WCOLX = { blaster: 0x7df9ff, shotgun: 0xffb347, laser: 0xff5dd8, launcher: 0xff9a40, staff: 0xc9a7ff };
const hex = n => '#' + n.toString(16).padStart(6, '0');
const rnd = (a, b) => a + Math.random() * (b - a);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const lbl = c => (KEYS.find(k => k[0] === c) || [0, c])[1];
const ICON = {
  pause: '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>',
  snd: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11"/></svg>',
  exit: '<svg viewBox="0 0 24 24"><path d="M4 9h5V4M20 9h-5V4M4 15h5v5M20 15h-5v5"/></svg>'
};

function run(el, cfg, assets, opt = {}) {
  const T = window.THREE;
  let C = cfg, mode = opt.mode || 'sim', alive = true, raf = 0, gen = 0, S, over = false, paused = false, overT = 0;
  let thName = '', th = TH.jungle, floorImg = null, floorId = '', kind = '', rules = [], has = {}, fsOn = false, ex = 'idle', exT = 0, flashK = 0;
  el.innerHTML = '<div class="hud"><b class="qh-sc"></b><b class="qh-ko"></b><b class="qh-hp"></b></div><div class="qw"></div><div class="msg"></div><div class="keys"></div><div class="hint"></div>' +
    '<div class="ctl"><button data-a="pause">' + ICON.pause + '</button><button data-a="snd">' + ICON.snd + '</button><button data-a="exit">' + ICON.exit + '</button>' +
    '<div class="snd"><label><input type="checkbox" data-k="music"><span></span></label><label><input type="checkbox" data-k="sfx"><span></span></label><label><span></span><input type="range" min="0" max="1" step=".05" data-k="vol"></label></div></div>' +
    '<div class="fin"></div>' + (opt.splash ? '<div class="splash"><h2></h2><button class="btn"></button></div>' : '');
  const cv = document.createElement('canvas'); el.prepend(cv);
  let rd;
  try { rd = new T.WebGLRenderer({ canvas: cv, antialias: true }); }
  catch (e) { el.textContent = t('p.nogl'); return { stop() {}, set() {}, play() {}, sim() {}, refresh() {}, emote() {} }; }
  rd.setPixelRatio(Math.min(devicePixelRatio, 2));
  const $ = s => el.querySelector(s), hud = el.querySelectorAll('.hud b');
  const A = id => assets.find(a => a.id == id);
  const sfx = n => { if (mode === 'play' && window.SND) SND.sfx(n); };
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, .1, 260);

  // ---------- Bahan & geometri bersama ----------
  const M = (c, e = 0, m = .1, r = .45) => new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: e, roughness: r, metalness: m });
  const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); return o; };
  const gt = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
  const tint = [];
  const glow = (color, size, op = .8, themed = false) => {
    const s = new T.Sprite(new T.SpriteMaterial({ map: gt, color, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false }));
    s.scale.setScalar(size); if (themed) tint.push(s); return s;
  };
  const blob = r => { const m = new T.Mesh(new T.CircleGeometry(r, 20), new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: .35 })); m.rotation.x = -Math.PI / 2; m.position.y = .03; return m; };
  const gBox = new T.BoxGeometry(1, 1, 1), gS = new T.SphereGeometry(1, 16, 12), gHalf = new T.SphereGeometry(1, 16, 8, 0, TAU, 0, 1.571), gCone = new T.ConeGeometry(1, 1, 8),
    gCyl = new T.CylinderGeometry(1, 1, 1, 12), gCyl6 = new T.CylinderGeometry(1, 1, 1, 6), gDod = new T.DodecahedronGeometry(1), gIco = new T.IcosahedronGeometry(1, 1),
    gWingR = new T.PlaneGeometry(.3, .26).translate(.15, 0, 0), gWingL = new T.PlaneGeometry(.3, .26).translate(-.15, 0, 0);
  const fxM = [new T.MeshBasicMaterial({ color: 0xffd166 }), new T.MeshBasicMaterial({ color: 0xffffff }), new T.MeshBasicMaterial({ color: th.edge })];
  const gP = new T.BoxGeometry(.18, .18, .18), gRing = new T.RingGeometry(.2, .32, 40);

  // ---------- Cahaya ----------
  const hemi = new T.HemisphereLight(0xffffff, 0x333355, 1), dir = new T.DirectionalLight(0xffffff, .8), pl = new T.PointLight(0xffffff, .8, 12);
  dir.position.set(6, 14, 5); pl.position.y = 2.4; sc.add(hemi, dir, pl);

  // ---------- Lantai arena: dilukis berbeda untuk tiap tema (kanvas 1024) ----------
  const fc = document.createElement('canvas'); fc.width = fc.height = 1024;
  const fx = fc.getContext('2d'), ftex = new T.CanvasTexture(fc); ftex.anisotropy = rd.capabilities.getMaxAnisotropy();
  const W = 1024, c0 = 512;
  const dot = (x, y, r, col, a = 1) => { fx.globalAlpha = a; fx.fillStyle = col; fx.beginPath(); fx.arc(x, y, r, 0, TAU); fx.fill(); fx.globalAlpha = 1; };
  const disc = r => { const a = rnd(0, TAU), d = Math.sqrt(Math.random()) * r; return [c0 + Math.cos(a) * d, c0 + Math.sin(a) * d]; };
  const tiles = (r0, r1, step, cols, edge) => {
    for (let r = r0; r < r1; r += step) {
      const n = Math.max(6, Math.round(TAU * r / (step * 1.3)));
      for (let k = 0; k < n; k++) {
        const a0 = k / n * TAU, a1 = (k + 1) / n * TAU;
        fx.fillStyle = cols[(k + Math.round(r / step)) % cols.length]; fx.beginPath(); fx.arc(c0, c0, r + step, a0, a1); fx.arc(c0, c0, r, a1, a0, true); fx.closePath(); fx.fill();
        fx.strokeStyle = edge; fx.lineWidth = 3; fx.stroke();
      }
    }
  };
  const spoke = (r0, r1, n, rot = 0) => { for (let k = 0; k < n; k++) { const a = rot + k / n * TAU; fx.beginPath(); fx.moveTo(c0 + Math.cos(a) * r0, c0 + Math.sin(a) * r0); fx.lineTo(c0 + Math.cos(a) * r1, c0 + Math.sin(a) * r1); fx.stroke(); } };
  const crack = (n, d0, d1, steps, len, draw) => {
    for (let i = 0; i < n; i++) { let a = rnd(0, TAU), d = rnd(d0, d1), x = c0 + Math.cos(a) * d, y = c0 + Math.sin(a) * d; fx.beginPath(); fx.moveTo(x, y);
      for (let s = 0; s < steps; s++) { a += rnd(-.9, .9); x += Math.cos(a) * rnd(len * .5, len); y += Math.sin(a) * rnd(len * .5, len); fx.lineTo(x, y); } draw(); }
  };
  const FLOORS = {
    jungle() {
      fx.fillStyle = '#2f7a35'; fx.fillRect(0, 0, W, W);
      for (let i = 0; i < 800; i++) { const [x, y] = disc(520); dot(x, y, rnd(12, 60), ['#1f5f2b', '#4fa043', '#3a8c3a', '#6bbf55'][i % 4], .12); }
      fx.strokeStyle = '#8a6a3f'; fx.lineWidth = 64; fx.beginPath(); fx.arc(c0, c0, 335, 0, TAU); fx.stroke();
      for (let i = 0; i < 500; i++) { const a = rnd(0, TAU), d = rnd(300, 370); dot(c0 + Math.cos(a) * d, c0 + Math.sin(a) * d, rnd(1.5, 6), ['#6b4f2a', '#a08052', '#5a4020', '#c4a46b'][i % 4], .8); }
      fx.fillStyle = '#7d796a'; fx.beginPath(); fx.arc(c0, c0, 262, 0, TAU); fx.fill();
      tiles(20, 262, 40, ['#9a9680', '#86826d', '#a8a48e'], '#4a4638');
      for (let i = 0; i < 160; i++) { const [x, y] = disc(262); dot(x, y, rnd(5, 22), '#3f7f2f', .4); }
      fx.shadowColor = '#ffc94d'; fx.shadowBlur = 18; fx.strokeStyle = '#ffd166'; fx.lineWidth = 6; fx.beginPath(); fx.arc(c0, c0, 215, 0, TAU); fx.stroke();
      fx.lineWidth = 5; spoke(228, 252, 24); fx.lineWidth = 7; fx.beginPath(); fx.arc(c0, c0, 46, 0, TAU); fx.stroke();
      for (let k = 0; k < 16; k++) { const a = k / 16 * TAU, r1 = k % 2 ? 90 : 112; fx.beginPath(); fx.moveTo(c0 + Math.cos(a) * 62, c0 + Math.sin(a) * 62); fx.lineTo(c0 + Math.cos(a) * r1, c0 + Math.sin(a) * r1); fx.stroke(); }
      fx.shadowBlur = 0;
      for (let i = 0; i < 320; i++) { const [x, y] = disc(505), d = Math.hypot(x - c0, y - c0); if (d < 275 || (d > 300 && d < 375)) continue; dot(x, y, rnd(2.5, 5.5), ['#ff7aa8', '#ffd84d', '#fff', '#b58cff'][i % 4], .95); }
    },
    volcano() {
      fx.fillStyle = '#150e11'; fx.fillRect(0, 0, W, W);
      for (let i = 0; i < 700; i++) { const [x, y] = disc(520); dot(x, y, rnd(10, 50), i % 2 ? '#2a1b20' : '#0b0709', .25); }
      fx.lineCap = fx.lineJoin = 'round';
      crack(52, 40, 430, 9, 52, () => { fx.shadowColor = '#ff7a1a'; fx.shadowBlur = 18; fx.strokeStyle = '#ff5a00'; fx.lineWidth = rnd(4, 9); fx.stroke(); fx.shadowBlur = 0; fx.strokeStyle = '#ffd24d'; fx.lineWidth = 2; fx.stroke(); });
      fx.fillStyle = '#0a0608'; fx.beginPath(); fx.arc(c0, c0, 190, 0, TAU); fx.fill();
      fx.shadowColor = '#ff3a1a'; fx.shadowBlur = 20; fx.strokeStyle = '#ff5a2a'; fx.lineWidth = 6;
      [190, 150, 110].forEach(r => { fx.beginPath(); fx.arc(c0, c0, r, 0, TAU); fx.stroke(); }); fx.lineWidth = 4; spoke(60, 190, 12);
      fx.shadowColor = '#ff6a1a'; fx.lineWidth = 8; fx.beginPath(); fx.arc(c0, c0, 60, 0, TAU); fx.stroke(); fx.fillStyle = '#ff5a00'; fx.globalAlpha = .55; fx.beginPath(); fx.arc(c0, c0, 40, 0, TAU); fx.fill(); fx.globalAlpha = 1; fx.shadowBlur = 0;
    },
    ocean() {
      const g = fx.createRadialGradient(c0, c0, 0, c0, c0, 520); g.addColorStop(0, '#d9c28a'); g.addColorStop(.55, '#b99d63'); g.addColorStop(1, '#2d7d8e'); fx.fillStyle = g; fx.fillRect(0, 0, W, W);
      for (let i = 0; i < 900; i++) { const [x, y] = disc(520); dot(x, y, rnd(1, 4), i % 2 ? '#fff6d8' : '#a98d57', .5); }
      fx.strokeStyle = '#fff'; fx.lineWidth = 3; for (let i = 0; i < 46; i++) { const r = rnd(60, 500), a = rnd(0, TAU); fx.globalAlpha = .13; fx.beginPath(); fx.arc(c0, c0, r, a, a + rnd(.3, 1.2)); fx.stroke(); }
      for (let i = 0; i < 220; i++) { const [x, y] = disc(500); fx.globalAlpha = .16; fx.lineWidth = rnd(1.5, 3.5); fx.beginPath(); fx.moveTo(x, y); fx.bezierCurveTo(x + rnd(-40, 40), y + rnd(-40, 40), x + rnd(-40, 40), y + rnd(-40, 40), x + rnd(-30, 30), y + rnd(-30, 30)); fx.stroke(); }
      fx.globalAlpha = 1; tiles(20, 230, 38, ['#2b8fb5', '#f2d27a', '#e07a5f', '#3d5a80'], '#173a52');
      fx.strokeStyle = '#f2d27a'; fx.lineWidth = 6; fx.beginPath(); fx.arc(c0, c0, 236, 0, TAU); fx.stroke();
      for (let i = 0; i < 18; i++) { const [x, y] = disc(480); if (Math.hypot(x - c0, y - c0) < 250) continue; const r = rnd(10, 20), a0 = rnd(0, TAU); fx.fillStyle = ['#ff7f6b', '#ff9f45', '#e85d9a'][i % 3]; fx.beginPath(); for (let k = 0; k < 10; k++) { const aa = a0 + k * .628, rr = k % 2 ? r * .45 : r; fx.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr); } fx.closePath(); fx.fill(); }
    },
    ice() {
      const g = fx.createRadialGradient(c0, c0, 0, c0, c0, 520); g.addColorStop(0, '#cfeefc'); g.addColorStop(.6, '#86bfe3'); g.addColorStop(1, '#4f86b8'); fx.fillStyle = g; fx.fillRect(0, 0, W, W);
      for (let i = 0; i < 400; i++) { const [x, y] = disc(520); dot(x, y, rnd(10, 50), '#fff', .1); }
      fx.lineCap = 'round';
      crack(50, 30, 470, 6, 60, () => { fx.globalAlpha = .55; fx.lineWidth = 2; fx.strokeStyle = '#fff'; fx.stroke(); fx.globalAlpha = .2; fx.lineWidth = 6; fx.strokeStyle = '#3a7fb0'; fx.stroke(); });
      fx.globalAlpha = 1; fx.shadowColor = '#7fdcff'; fx.shadowBlur = 16; fx.strokeStyle = '#d8f4ff'; fx.lineWidth = 6;
      for (let k = 0; k < 6; k++) { fx.save(); fx.translate(c0, c0); fx.rotate(k * TAU / 6); fx.beginPath(); fx.moveTo(0, 0); fx.lineTo(0, -190); fx.stroke();
        [60, 110, 150].forEach(d => { fx.beginPath(); fx.moveTo(0, -d); fx.lineTo(-d * .32, -d - d * .25); fx.moveTo(0, -d); fx.lineTo(d * .32, -d - d * .25); fx.stroke(); }); fx.restore(); }
      fx.lineWidth = 4; [215, 250].forEach(r => { fx.beginPath(); fx.arc(c0, c0, r, 0, TAU); fx.stroke(); }); fx.shadowBlur = 0;
      for (let i = 0; i < 90; i++) { const [x, y] = disc(515); if (Math.hypot(x - c0, y - c0) > 420) dot(x, y, rnd(14, 36), '#fff', .55); }
      for (let i = 0; i < 160; i++) { const [x, y] = disc(500); dot(x, y, rnd(1, 2.5), '#fff', .95); }
    }
  };
  function drawFloor() {
    fx.globalAlpha = 1; fx.shadowBlur = 0; fx.lineCap = 'butt'; FLOORS[thName]();
    if (floorImg) { fx.globalAlpha = .6; fx.drawImage(floorImg, 0, 0, W, W); fx.globalAlpha = 1; }
    const v = fx.createRadialGradient(c0, c0, 330, c0, c0, 512); v.addColorStop(0, '#00000000'); v.addColorStop(1, '#00000066'); fx.fillStyle = v; fx.fillRect(0, 0, W, W);
    ftex.needsUpdate = true;
  }
  const floorM = new T.Mesh(new T.CircleGeometry(R, 72), new T.MeshStandardMaterial({ map: ftex, emissiveMap: ftex, emissive: 0xffffff, emissiveIntensity: .3, roughness: .85 }));
  floorM.rotation.x = -Math.PI / 2; sc.add(floorM);
  const ground = new T.Mesh(new T.CircleGeometry(130, 48), new T.MeshStandardMaterial({ color: th.gr, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -.12; sc.add(ground);
  const ring = new T.Mesh(new T.TorusGeometry(R, .12, 10, 96), new T.MeshBasicMaterial({ color: th.edge })); ring.rotation.x = Math.PI / 2; ring.position.y = .06; sc.add(ring);
  const edgeG = []; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, g = glow(th.edge, 4.5, .5, true); g.position.set(Math.cos(a) * (R - .2), .5, Math.sin(a) * (R - .2)); sc.add(g); edgeG.push(g); }
  const beamMats = [], beams = [];
  for (let i = 0; i < 5; i++) {
    const g = new T.Group(), a = i / 5 * TAU + .4, mt = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .1, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }); beamMats.push(mt);
    g.position.set(Math.cos(a) * (R + 3), 0, Math.sin(a) * (R + 3)); const b = new T.Mesh(new T.CylinderGeometry(.08, 2, 26, 20, 1, true), mt); b.position.y = 13; g.add(b); sc.add(g); beams.push(g);
  }
  const SN = 700, sp = new Float32Array(SN * 3);
  for (let i = 0; i < SN; i++) { const u = Math.random() * TAU, v = Math.acos(rnd(.05, 1)), r = 110; sp[i * 3] = Math.cos(u) * Math.sin(v) * r; sp[i * 3 + 1] = Math.cos(v) * r; sp[i * 3 + 2] = Math.sin(u) * Math.sin(v) * r; }
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3));
  const stars = new T.Points(sg, new T.PointsMaterial({ color: 0xffffff, size: 1.8, sizeAttenuation: false, transparent: true, opacity: .9, fog: false, depthWrite: false })); sc.add(stars);
  const N = 300, dp = new Float32Array(N * 3), dg = new T.BufferGeometry();
  for (let i = 0; i < N; i++) { dp[i * 3] = rnd(-R - 10, R + 10); dp[i * 3 + 1] = rnd(0, 14); dp[i * 3 + 2] = rnd(-R - 10, R + 10); }
  dg.setAttribute('position', new T.BufferAttribute(dp, 3));
  const dust = new T.Points(dg, new T.PointsMaterial({ color: 0xffffff, size: .24, transparent: true, opacity: .85, depthWrite: false })); sc.add(dust);

  // ---------- Dekorasi tematik (dibangun ulang tiap ganti tema) ----------
  const scn = new T.Group(), scMats = [], scGeo = [], ticks = []; sc.add(scn);
  const sm = (c, e = 0, ei = 0, o = {}) => { const m = new T.MeshStandardMaterial({ color: c, emissive: e, emissiveIntensity: ei, roughness: .8, ...o }); scMats.push(m); return m; };
  const bm = (c, o = {}) => { const m = new T.MeshBasicMaterial({ color: c, transparent: true, blending: T.AdditiveBlending, depthWrite: false, ...o }); scMats.push(m); return m; };
  const gg = g => { scGeo.push(g); return g; };
  const put = (p, geo, mat, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); p.add(m); return m; };
  const grp = (x, y, z, a) => { const g = new T.Group(); g.position.set(x, y, z); if (a !== undefined) g.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a)); scn.add(g); return g; };
  const around = (n, d0, d1, f) => { for (let i = 0; i < n; i++) { const a = i / n * TAU + rnd(-.06, .06), d = rnd(d0, d1); f(Math.cos(a) * d, Math.sin(a) * d, a, i); } };
  const halo = (c, s, x, y, z, o = .8) => { const g = glow(c, s, o); g.position.set(x, y, z); scn.add(g); return g; };
  const bar = (a, b, mat, w, par = scn) => { const d = new T.Vector3().subVectors(b, a), len = d.length(), m = new T.Mesh(gBox, mat); m.position.copy(a).addScaledVector(d, .5); m.scale.set(w, len, w); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); par.add(m); return m; };
  const V = (x, y, z) => new T.Vector3(x, y, z);

  function jungle() {
    const stone = sm(0x8a8672), stone2 = sm(0x6f6b5a), moss = sm(0x4e8f3a), trunk = sm(0x6b4a2a), vine = sm(0x2f7a35), gold = sm(0xffc94d, 0xffc94d, .8), dk = sm(0x2a2418);
    const L = [sm(0x2f9e44), sm(0x58c24b), sm(0x1f6f35), sm(0x7bd05a)], flame = bm(0xff8a1c, { opacity: .85 }), flame2 = bm(0xfff1a8, { opacity: .9 }), tk = [], mush = [], bf = [];
    around(36, R + .9, R + .9, (x, z, a, i) => { const h = rnd(.5, 1.1), b = put(scn, gBox, i % 2 ? stone : stone2, x, h / 2, z, 1.5, h, .9); b.rotation.y = -a; put(scn, gBox, moss, x, h + .06, z, 1.55, .14, .95).rotation.y = -a; });
    around(12, R + 1.3, R + 1.3, (x, z, a, i) => {                                   // totem obor
      const g = grp(x, 0, z, a);
      put(g, gCyl, stone2, 0, .3, 0, .8, .6, .8); put(g, gBox, stone, 0, 1.7, 0, .9, 2.2, .9); put(g, gBox, stone2, 0, 3, 0, 1.1, .35, 1.1);
      [-.2, .2].forEach(o => put(g, gBox, gold, o, 2.1, .46, .2, .18, .06)); put(g, gBox, dk, 0, 1.55, .46, .5, .12, .06);
      const f1 = put(g, gCone, flame, 0, 3.5, 0, .4, .9, .4), f2 = put(g, gCone, flame2, 0, 3.45, 0, .2, .55, .2), gl = glow(0xffa030, 3.2, .8); gl.position.y = 3.6; g.add(gl); tk.push([f1, f2, gl, i]);
    });
    around(18, R + 5, R + 14, (x, z, a, i) => {                                      // pohon raksasa + sulur
      if (z > 4) return;
      const h = rnd(9, 17), r = rnd(.5, .85); put(scn, gCyl, trunk, x, h / 2, z, r, h, r);
      for (let k = 0; k < 3; k++) { const b = put(scn, gCone, trunk, x + Math.cos(k * 2.1) * r * 1.1, .8, z + Math.sin(k * 2.1) * r * 1.1, .45, 1.6, .45); b.rotation.set(Math.sin(k * 2.1) * .4, 0, -Math.cos(k * 2.1) * .4); }
      for (let k = 0; k < 5; k++) { const s = rnd(3, 5.5); put(scn, gS, L[(i + k) % 4], x + rnd(-3, 3), h + rnd(-1, 2.5), z + rnd(-3, 3), s, s * .7, s); }
      for (let k = 0; k < 3; k++) put(scn, gCyl, vine, x + rnd(-3, 3), h - 3, z + rnd(-3, 3), .07, rnd(3, 6), .07);
    });
    around(12, R + 3, R + 9, (x, z, a, i) => {                                       // pohon palem
      if (z > 6) return;
      const g = grp(x, 0, z); g.rotation.y = rnd(0, TAU); let ang = rnd(-.15, .15), px = 0, py = 0;
      for (let k = 0; k < 6; k++) { const s = put(g, gCyl, trunk, px + Math.sin(ang) * .8, py + Math.cos(ang) * .8, 0, .3, 1.6, .3); s.rotation.z = -ang; px += Math.sin(ang) * 1.6; py += Math.cos(ang) * 1.6; ang += .09; }
      for (let k = 0; k < 8; k++) { const f = new T.Group(); f.position.set(px, py, 0); f.rotation.y = k / 8 * TAU; g.add(f); const m = put(f, gCone, L[k % 4], 1.3, .15, 0, .38, 3.2, .06); m.rotation.z = -1.35; }
      put(g, gS, dk, px + .25, py - .3, 0, .2); put(g, gS, dk, px - .2, py - .25, .2, .2);
    });
    around(36, R + 1.8, R + 5, (x, z, a, i) => {                                      // semak & pakis
      const s = rnd(.7, 1.4); put(scn, gS, L[i % 4], x, s * .5, z, s, s * .7, s);
      if (i % 3 === 0) for (let k = 0; k < 5; k++) { const f = put(scn, gCone, L[(i + k) % 4], x + Math.cos(k * 1.26) * .5, .7, z + Math.sin(k * 1.26) * .5, .15, 1.4, .04); f.rotation.set(Math.sin(k * 1.26) * .9, 0, -Math.cos(k * 1.26) * .9); }
    });
    around(14, R + 1.5, R + 6, (x, z, a, i) => {                                      // jamur bercahaya
      const c = [0x38e1ff, 0xff6ad5, 0xb48cff][i % 3], s = rnd(.4, .9), cap = sm(c, c, .9);
      put(scn, gCyl, sm(0xf4ecd8), x, s * .5, z, .12 * s * 2.5, s, .12 * s * 2.5); put(scn, gHalf, cap, x, s, z, s * .8, s * .6, s * .8); mush.push(halo(c, s * 3.4, x, s * 1.1, z, .6));
    });
    around(26, R + 2, R + 12, (x, z, a, i) => { const s = rnd(.5, 1.5); put(scn, gDod, i % 3 ? stone2 : stone, x, s * .3, z, s, s * .6, s); if (i % 2) put(scn, gS, moss, x, s * .55, z, s * .8, s * .25, s * .8); });
    const temple = (x, z, s) => {                                                    // piramida kuil
      for (let k = 0; k < 4; k++) { const w = (16 - k * 3.6) * s; put(scn, gBox, k % 2 ? stone : stone2, x, (k * 2.2 + 1.1) * s, z, w, 2.2 * s, w); put(scn, gBox, moss, x, (k + 1) * 2.2 * s, z, w * .98, .25 * s, w * .98); }
      for (let k = 0; k < 8; k++) put(scn, gBox, stone, x, k * 1.05 * s, z + (7.4 - k * .8) * s, 3 * s, .5 * s, 1.1 * s);
      put(scn, gBox, gold, x, 9.4 * s, z + 1.6 * s, 1.2 * s, 1.6 * s, .2 * s);
      [-1.6, 1.6].forEach(o => { const f1 = put(scn, gCone, flame, x + o * s, 10.9 * s, z + 1.7 * s, .35 * s, .9 * s, .35 * s), gl = halo(0xffa030, 3 * s, x + o * s, 11 * s, z + 1.7 * s); tk.push([f1, f1, gl, o]); });
    };
    temple(0, -58, 1); temple(-52, -34, .7); temple(50, -38, .62);
    const wt = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d'); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${rnd(.25, .8)})`; g.fillRect(rnd(0, 60), rnd(0, 250), rnd(2, 5), rnd(20, 70)); } const t2 = new T.CanvasTexture(c); t2.wrapS = t2.wrapT = T.RepeatWrapping; return t2; })();
    put(scn, gBox, stone2, 36, 12, -46, 16, 24, 8); put(scn, gBox, moss, 36, 24.2, -46, 16.5, .8, 8.5);
    const wfm = new T.MeshBasicMaterial({ map: wt, color: 0x8fe0ff, transparent: true, opacity: .85, side: T.DoubleSide }); scMats.push(wfm);
    put(scn, gg(new T.PlaneGeometry(5, 22)), wfm, 36, 12.5, -41.8); put(scn, gCyl, sm(0x2ec4d6, 0x2ec4d6, .35), 36, .1, -38, 7, .2, 7); halo(0xffffff, 8, 36, 1, -40, .5);
    for (let i = 0; i < 10; i++) {                                                   // kupu-kupu
      const g = new T.Group(), c = [0xff7ac8, 0xffd84d, 0x7ad7ff, 0xb48cff][i % 4], m = new T.MeshBasicMaterial({ color: c, side: T.DoubleSide }); scMats.push(m);
      const w1 = new T.Mesh(gWingR, m), w2 = new T.Mesh(gWingL, m); g.add(w1, w2); scn.add(g); bf.push({ g, w1, w2, p: rnd(0, 6), r: rnd(5, 15), h: rnd(1.5, 4.5), s: rnd(.3, .7) });
    }
    around(8, R + 7.5, R + 7.5, (x, z, a, i) => {                                    // lengkung batu kuno
      const g = grp(x, 0, z, a); put(g, gBox, stone, -2.2, 2.2, 0, 1.1, 4.4, 1.1); put(g, gBox, stone, 2.2, 2.2, 0, 1.1, 4.4, 1.1);
      put(g, gg(new T.TorusGeometry(2.2, .55, 8, 20, Math.PI)), stone2, 0, 4.4, 0); put(g, gBox, moss, 0, 6.8, 0, 1.4, .3, 1.2); put(g, gBox, gold, 0, 5.6, .55, .5, .5, .12);
      for (let k = 0; k < 5; k++) put(g, gCyl, vine, rnd(-2, 2), 5.6, .3, .06, rnd(1, 2.6), .06);
    });
    [[-26, -16], [27, -20]].forEach(([x, z]) => {                                    // patung kepala batu
      const g = grp(x, 0, z, Math.atan2(z, x)); put(g, gBox, stone, 0, 1.5, 0, 3, 3, 3); put(g, gBox, stone2, 0, 4.2, 0, 2.6, 2.4, 2.6); put(g, gBox, stone, 0, 5.7, 0, 3.2, .5, 3.2);
      [-.7, .7].forEach(o => put(g, gBox, gold, o, 4.4, 1.31, .5, .4, .1)); put(g, gBox, dk, 0, 3.6, 1.32, 1.2, .35, .1); halo(0xffc94d, 4, x, 4.4, z, .5);
    });
    ticks.push((tt) => {
      tk.forEach(([a, b, g, i]) => { const f = 1 + Math.sin(tt * 14 + i) * .2 + Math.random() * .15; a.scale.y = .9 * f; b.scale.y = .55 * f; g.material.opacity = .6 + Math.random() * .3; });
      mush.forEach((g, i) => g.material.opacity = .4 + .3 * Math.sin(tt * 2 + i)); wt.offset.y = -(tt * .8) % 1;
      bf.forEach(b => { const a = tt * b.s + b.p; b.g.position.set(Math.cos(a) * b.r, b.h + Math.sin(tt * 2 + b.p) * .4, Math.sin(a) * b.r); b.g.rotation.y = -a; const f = Math.sin(tt * 18 + b.p) * .9; b.w1.rotation.y = f; b.w2.rotation.y = -f; });
    });
  }

  function volcano() {
    const rock = sm(0x2a1d20, 0x300a02, .25, { flatShading: true }), rock2 = sm(0x3b2a2c, 0x300a02, .2, { flatShading: true }), obs = sm(0x0b0709, 0x330a0a, .5, { roughness: .2, metalness: .6, flatShading: true });
    const lava = sm(0xff5a00, 0xff5a00, 1.3), bone = sm(0xe8dfcc, 0x201810, .1), ember = sm(0xff7a1a, 0xff7a1a, 1.1), bombs = [], gey = [], orbs = [];
    const moat = new T.Mesh(gg(new T.RingGeometry(R + .7, R + 3.4, 72)), lava); moat.rotation.x = -Math.PI / 2; moat.position.y = .03; scn.add(moat);
    around(40, R + .55, R + .55, (x, z, a, i) => { const m = put(scn, gDod, rock, x, .35, z, 1.1, .55, .8); m.rotation.y = -a; });
    around(48, R + 3.4, R + 4.2, (x, z) => put(scn, gDod, rock, x, .4, z, rnd(.9, 1.7), rnd(.6, 1.3), rnd(.9, 1.7)));
    around(24, R + .9, R + 3.2, (x, z, a, i) => halo(0xff6a1a, rnd(4, 7), x, .8, z, .6));
    around(10, R + 5.2, R + 5.2, (x, z, a, i) => {                                   // tiang obsidian
      for (let k = 0; k < 3; k++) { const h = rnd(3, 6), c = put(scn, gCone, obs, x + rnd(-.6, .6), h / 2, z + rnd(-.6, .6), .75, h, .75); c.rotation.set(rnd(-.15, .15), 0, rnd(-.15, .15)); }
      orbs.push([put(scn, gS, ember, x, 6.6, z, .42), halo(0xff7a1a, 3.4, x, 6.6, z)]);
    });
    around(6, R + 8.5, R + 8.5, (x, z, a, i) => {                                    // geyser api
      put(scn, gDod, rock2, x, .5, z, 1.8, .9, 1.8); const f = put(scn, gCone, bm(0xff8a1c, { opacity: .7 }), x, 0, z, 1, 1, 1), g2 = halo(0xffa040, 5, x, 1, z); gey.push({ f, g2, p: i * 1.1, x, z });
    });
    const top = V(0, 46, -84), mt = put(scn, gCone, rock, 0, 23, -84, 34, 46, 34); 
    for (let k = 0; k < 9; k++) { const a = k / 9 * TAU, b = V(Math.cos(a) * 28, 1, -84 + Math.sin(a) * 28), mid = top.clone().lerp(b, .9); bar(top.clone().lerp(b, .08), mid, lava, .9 + (k % 3) * .4); }
    halo(0xff6a1a, 44, 0, 46, -84, .9); put(scn, gCyl, lava, 0, 46.3, -84, 6.5, .3, 6.5);
    [[-58, -44, 16, 24], [60, -50, 18, 26], [-20, -96, 20, 30]].forEach(([x, z, r, h]) => { put(scn, gCone, rock2, x, h / 2, z, r, h, r); halo(0xff5a1a, 12, x, h, z, .6); });
    const smoke = []; for (let i = 0; i < 14; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: gt, color: 0x3a2a2a, transparent: true, opacity: .5, depthWrite: false })); scn.add(s); smoke.push(s); }
    for (let i = 0; i < 7; i++) { const b = put(scn, gS, ember, 0, 50, -84, 1.2); b.add(glow(0xff8a1c, 6, .9)); bombs.push({ b, vx: rnd(-26, 26), vz: rnd(-10, 14), p: i / 7 }); }
    const cl = new T.Group(); scn.add(cl); const cm = sm(0x2a1518, 0x601008, .25);
    for (let i = 0; i < 14; i++) { const a = rnd(0, TAU), d = rnd(20, 70), s = rnd(7, 14); put(cl, gS, cm, Math.cos(a) * d, rnd(38, 52), Math.sin(a) * d - 20, s * 1.6, s * .45, s); }
    for (let k = 0; k < 7; k++) { const s = 1 + Math.sin(k / 6 * Math.PI) * .6, r = put(scn, gg(new T.TorusGeometry(5 * s, .42, 8, 22, Math.PI)), bone, -40, 0, -18 + k * 2.8); r.scale.setScalar(s); }  // rangka naga
    bar(V(-40, 5.2, -18), V(-40, 5.2, 4), bone, .6); const sk = put(scn, gS, bone, -40, 3, 8, 2.4, 2, 2.8); put(scn, gBox, bone, -40, 2.2, 11, 1.6, 1, 2.2);
    [-.9, .9].forEach(o => { put(scn, gS, ember, -40 + o, 3.5, 10, .4); halo(0xff2a1a, 2.4, -40 + o, 3.5, 10.4); });
    const orbit = []; for (let i = 0; i < 8; i++) orbit.push(halo(0xffc04a, 4.5, 0, .9, 0, .9));
    const isl = []; for (let i = 0; i < 6; i++) { const g = grp(rnd(-30, 30), rnd(8, 16), rnd(-40, -8)); put(g, gDod, rock2, 0, 0, 0, rnd(2, 4), rnd(1, 2), rnd(2, 4)); put(g, gCone, lava, 0, -1.8, 0, .7, 2.4, .7).rotation.x = Math.PI; isl.push([g, g.position.y, i]); }
    const pits = []; around(8, R + 7, R + 12, (x, z) => { put(scn, gCyl, lava, x, .06, z, 1.4, .1, 1.4); pits.push(halo(0xff7a1a, 3.2, x, 1, z, .6)); });
    ticks.push((tt, dt) => {
      orbit.forEach((o, i) => { const a = tt * .25 + i / 8 * TAU; o.position.set(Math.cos(a) * (R + 2), .9, Math.sin(a) * (R + 2)); o.material.opacity = .6 + Math.sin(tt * 4 + i) * .3; });
      isl.forEach(([g, y, i]) => { g.position.y = y + Math.sin(tt * .8 + i) * .8; g.rotation.y = tt * .1 + i; }); pits.forEach((p, i) => p.material.opacity = .4 + .3 * Math.sin(tt * 3 + i * 1.7));
      moat.material.emissiveIntensity = 1.1 + Math.sin(tt * 1.5) * .3; orbs.forEach(([o, g], i) => { const f = .8 + Math.sin(tt * 3 + i) * .3; o.scale.setScalar(.42 * f); g.material.opacity = .5 + .3 * Math.sin(tt * 3 + i); });
      gey.forEach(o => { const c = (tt * .5 + o.p) % 1.4, k = c < 1 ? Math.sin(c * Math.PI) : 0; o.f.scale.set(.9 * k + .01, 5 * k + .01, .9 * k + .01); o.f.position.y = 2.5 * k; o.g2.material.opacity = .25 + .6 * k; });
      smoke.forEach((s, i) => { const p = (tt * .08 + i / 14) % 1; s.position.set(Math.sin(p * 4 + i) * 6, 46 + p * 40, -84 + Math.cos(i) * 4); s.scale.setScalar(8 + p * 20); s.material.opacity = (1 - p) * .5; });
      bombs.forEach(o => { const p = (tt * .35 + o.p) % 1; o.b.position.set(o.vx * p, 46 + 70 * p - 95 * p * p, -84 + o.vz * p); });
      cl.rotation.y = tt * .01; flashK = Math.max(0, flashK - dt * 4); if (Math.random() < dt * .12) flashK = 1.2;
    });
  }

  function ocean() {
    const sand = sm(0xd9c28c), rockM = sm(0x4a6a78, 0, 0, { flatShading: true }), ks = [sm(0x1f8f4a), sm(0x2fb36a)], col = [0xff6f91, 0xff9f45, 0xb36bff, 0xff5252].map(c => sm(c, c, .25));
    const stoneM = sm(0xb9c9c4), gold = sm(0xffd166, 0xffd166, .6), kelp = [], fish = [], jel = [], orbs = [];
    around(26, R + 1.2, R + 3.6, (x, z, a, i) => {                                   // karang
      const c = col[i % 4], g = grp(x, 0, z); g.rotation.y = rnd(0, TAU);
      if (i % 3 === 0) put(g, gIco, c, 0, .6, 0, 1, .8, 1);
      else { put(g, gCyl, c, 0, .7, 0, .2, 1.4, .2); for (let k = 0; k < 5; k++) { const cx = Math.cos(k * 1.26), cz = Math.sin(k * 1.26), b = put(g, gCyl, c, cx * .35, 1.4, cz * .35, .11, 1, .11); b.rotation.set(cz * .5, 0, -cx * .5); put(g, gS, c, cx * .6, 1.9, cz * .6, .17); } }
    });
    around(10, R + 2, R + 2, (x, z, a, i) => {                                       // tiang Atlantis
      const g = grp(x, 0, z, a); put(g, gCyl, stoneM, 0, 1.6, 0, .55, 3.2, .55); [.4, 1.4, 2.4].forEach(y => put(g, gCyl, stoneM, 0, y, 0, .72, .16, .72)); put(g, gCone, stoneM, 0, 3.5, 0, .5, .7, .5);
      const o = put(g, gS, sm(0x7df9ff, 0x7df9ff, 1), 0, 4.2, 0, .38); const h = glow(0x7df9ff, 3.6, .7); h.position.y = 4.2; g.add(h); orbs.push([o, h, i]);
    });
    around(44, R + 3, R + 16, (x, z, a, i) => {                                      // rumput laut
      const g = grp(x, 0, z), h = rnd(5, 12), m = ks[i % 2]; put(g, gCyl, m, 0, h / 2, 0, .09, h, .09); for (let k = 0; k < 3; k++) { const b = put(g, gS, m, k % 2 ? .25 : -.25, h * (.3 + k * .25), 0, .45, 1.2, .05); b.rotation.z = k % 2 ? -.3 : .3; } kelp.push([g, i]);
    });
    around(20, R + 3, R + 20, (x, z, a, i) => put(scn, gDod, rockM, x, .5, z, rnd(.8, 2.4), rnd(.6, 1.6), rnd(.8, 2.4)));
    const clam = grp(-8, 0, -32), shell = sm(0xf6c1d6, 0xf6c1d6, .15); put(clam, gHalf, shell, 0, 0, 0, 4, 2.4, 3); const top = put(clam, gHalf, shell, 0, 0, 0, 4, 2.4, 3); top.rotation.x = Math.PI - .65; put(clam, gS, sm(0xffffff, 0xffffff, 1), 0, 1.1, 0, .9); halo(0xffffff, 8, -8, 1.3, -32, .9);
    const chest = grp(R + 6, 0, 4); put(chest, gBox, sm(0x6b4a2a), 0, .6, 0, 2.2, 1.2, 1.4); const lid = put(chest, gCyl, sm(0x7d5a34), 0, 1.3, 0, .7, 2.2, .7); lid.rotation.z = Math.PI / 2; lid.position.y = 1.45; put(chest, gS, gold, 0, 1.3, 0, .9, .35, .5); halo(0xffd166, 5, R + 6, 1.6, 4, .9);
    const ship = grp(-40, -1, -36); ship.rotation.set(.1, .5, .3); put(ship, gBox, sm(0x5a3d28), 0, 2, 0, 16, 5, 6); put(ship, gCone, sm(0x5a3d28), 9.5, 2, 0, 3, 6, 3).rotation.z = -Math.PI / 2;
    [-3, 3].forEach(x => { put(ship, gCyl, sm(0x4a2f1c), x, 9, 0, .25, 12, .25); put(ship, gBox, sm(0xe9e2cf, 0, 0, { side: T.DoubleSide }), x, 10, 0, .1, 5, 3.4); });
    [[34, -46], [-14, -64]].forEach(([x, z]) => { put(scn, gDod, rockM, x - 5, 5, z, 4, 10, 4); put(scn, gDod, rockM, x + 5, 5, z, 4, 10, 4); put(scn, gDod, rockM, x, 10.5, z, 10, 3, 4); });
    const fm = [0xffb347, 0x6ee7ff, 0xff6fa5].map(c => sm(c, c, .3)), fe = sm(0xffffff);
    for (let s = 0; s < 3; s++) for (let i = 0; i < 9; i++) {
      const g = new T.Group(); put(g, gS, fm[s], 0, 0, 0, .5, .24, .2); const tl = put(g, gCone, fm[s], -.55, 0, 0, .22, .4, .06); tl.rotation.z = Math.PI / 2; put(g, gS, fe, .3, .06, .14, .06); scn.add(g);
      fish.push({ g, r: 15 + s * 5 + rnd(-1.5, 1.5), h: 2 + s * 2.5 + rnd(-.7, .7), sp: .35 + s * .08, p: i * .35 + s * 2 });
    }
    for (let i = 0; i < 6; i++) {
      const g = grp(rnd(-20, 20), rnd(6, 11), rnd(-30, 4)), c = [0xff8fd0, 0x7df9ff, 0xb48cff][i % 3], bm2 = sm(c, c, .6, { transparent: true, opacity: .6 });
      put(g, gHalf, bm2, 0, 0, 0, 1.6, 1.2, 1.6); put(g, gS, sm(0xffffff, c, .8), 0, .3, 0, .5); g.add(glow(c, 6, .5));
      const tn = []; for (let k = 0; k < 6; k++) { const t2 = new T.Group(); t2.position.set(Math.cos(k * 1.05) * .9, 0, Math.sin(k * 1.05) * .9); g.add(t2); put(t2, gCyl, bm2, 0, -1.4, 0, .06, 2.8, .06); tn.push(t2); }
      jel.push({ g, tn, p: i, y: g.position.y });
    }
    const mantas = [], mm = sm(0x2b4a6a);
    for (let i = 0; i < 2; i++) { const g = new T.Group(), ws = [-1, 1].map(k => { const w = new T.Group(); g.add(w); put(w, gCone, mm, k * 1.5, 0, 0, 1.6, 2.6, .1).rotation.z = -k * 1.5; return w; }); put(g, gS, mm, 0, 0, 0, 1.2, .25, 1.1); put(g, gCone, mm, 0, 0, -1.9, .06, 2.2, .06).rotation.x = Math.PI / 2; scn.add(g); mantas.push({ g, ws, p: i * 3, r: 20 + i * 8, h: 10 + i * 4 }); }
    const whale = grp(0, 26, -75); put(whale, gS, sm(0x1d3c5a), 0, 0, 0, 5, 3, 13); put(whale, gS, sm(0xb9d3e6), 0, -1.2, 1, 3.6, 1.4, 9); [-1, 1].forEach(k => put(whale, gCone, sm(0x1d3c5a), k * 2.2, .3, -12, 2.6, 4.2, .2).rotation.z = -k * 1.2); put(whale, gS, sm(0xffffff), 2.2, .8, 9, .25);
    ticks.push((tt) => {
      mantas.forEach(m => { const a = tt * .18 + m.p; m.g.position.set(Math.cos(a) * m.r, m.h + Math.sin(tt * .7 + m.p) * 1.2, Math.sin(a) * m.r - 8); m.g.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a)) + Math.PI / 2 * 0; m.ws.forEach((w, k) => w.rotation.z = Math.sin(tt * 2 + m.p) * .35 * (k ? 1 : -1)); });
      whale.position.x = Math.sin(tt * .03) * 40; whale.rotation.y = Math.cos(tt * .03) * .3;
      kelp.forEach(([g, i]) => { g.rotation.z = Math.sin(tt * 1.2 + i) * .12; g.rotation.x = Math.cos(tt + i) * .08; });
      orbs.forEach(([o, h, i]) => { o.scale.setScalar(.38 * (.85 + Math.sin(tt * 2 + i) * .25)); h.material.opacity = .5 + .3 * Math.sin(tt * 2 + i); });
      fish.forEach(f => { const a = tt * f.sp + f.p; f.g.position.set(Math.cos(a) * f.r, f.h + Math.sin(tt * 2 + f.p) * .5, Math.sin(a) * f.r); f.g.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a)); f.g.children[1].rotation.y = Math.sin(tt * 12 + f.p) * .5; });
      jel.forEach(j => { j.g.position.y = j.y + Math.sin(tt * .8 + j.p) * 1.2; j.g.scale.y = 1 + Math.sin(tt * 2 + j.p) * .1; j.tn.forEach((t2, k) => t2.rotation.z = Math.sin(tt * 2 + k + j.p) * .25); });
    });
  }

  function ice() {
    const iceM = sm(0x9fdcff, 0x5fb8ff, .35, { transparent: true, opacity: .78, roughness: .2, flatShading: true }), snow = sm(0xffffff, 0x9fb8d0, .25), pine = sm(0x1e5a4a), pine2 = sm(0x2a7a5c), trunk = sm(0x5a3d28);
    const mtn = sm(0xcfe6f7, 0x5a8fc0, .15, { flatShading: true }), orange = sm(0xff8a1c, 0xff8a1c, .3), black = sm(0x15151c), red = sm(0xe0314a), pen = [], spark = [], aur = [];
    around(34, R + .8, R + .8, (x, z, a, i) => { const h = rnd(.6, 1.4), b = put(scn, gBox, iceM, x, h / 2, z, 1.7, h, .9); b.rotation.y = -a; put(scn, gS, snow, x, h + .05, z, .95, .28, .55).rotation.y = -a; });
    around(10, R + 1.9, R + 1.9, (x, z, a, i) => {                                   // pilar kristal es
      const g = grp(x, 0, z, a); put(g, gCyl6, iceM, 0, 2, 0, .75, 4, .75); put(g, gS, snow, 0, 4.1, 0, .85, .3, .85); halo(0x8fe9ff, 5, x, 2.2, z, .7);
      for (let k = 0; k < 5; k++) { const s = put(g, gCone, iceM, Math.cos(k * 1.26) * .9, .9, Math.sin(k * 1.26) * .9, .28, rnd(1.6, 3), .28); s.rotation.set(Math.sin(k * 1.26) * .35, 0, -Math.cos(k * 1.26) * .35); }
    });
    around(30, R + 5, R + 17, (x, z, a, i) => {                                      // pinus bersalju
      const h = rnd(6, 14); put(scn, gCyl, trunk, x, h * .12, z, .35, h * .25, .35);
      for (let k = 0; k < 4; k++) { const r = (3.2 - k * .65) * h / 10, y = h * .22 + k * h * .19; put(scn, gCone, k % 2 ? pine : pine2, x, y + h * .13, z, r, h * .4, r); put(scn, gCone, snow, x, y + h * .2, z, r * .86, h * .3, r * .86); }
    });
    around(4, R + 3.2, R + 3.2, (x, z, a, i) => {                                    // manusia salju
      const g = grp(x, 0, z, a); put(g, gS, snow, 0, .9, 0, 1); put(g, gS, snow, 0, 2.2, 0, .75); put(g, gS, snow, 0, 3.2, 0, .55);
      [-.2, .2].forEach(o => put(g, gS, black, o, 3.35, .48, .07)); const nose = put(g, gCone, orange, 0, 3.2, .75, .09, .5, .09); nose.rotation.x = Math.PI / 2;
      [2.3, 2, 1.7].forEach(y => put(g, gS, black, 0, y, .72, .07)); put(g, gg(new T.TorusGeometry(.5, .13, 8, 20)), red, 0, 2.75, 0).rotation.x = Math.PI / 2;
      put(g, gCyl, black, 0, 3.95, 0, .42, .5, .42); put(g, gCyl, black, 0, 3.72, 0, .7, .08, .7);
      [-1, 1].forEach(s => { const arm = put(g, gCyl, trunk, s * 1.1, 2.4, 0, .05, 1.6, .05); arm.rotation.z = s * -.9; });
    });
    around(6, R + 2.8, R + 5, (x, z, a, i) => {                                      // penguin
      const g = grp(x, 0, z, a + rnd(-.5, .5)); put(g, gS, black, 0, .7, 0, .42, .62, .38); put(g, gS, snow, 0, .65, .13, .32, .5, .25); put(g, gS, black, 0, 1.3, 0, .3);
      put(g, gS, snow, 0, 1.25, .12, .2, .16, .12); put(g, gCone, orange, 0, 1.28, .3, .07, .2, .07).rotation.x = Math.PI / 2;
      [-.1, .1].forEach(o => put(g, gS, snow, o, 1.38, .22, .06)); [-1, 1].forEach(s => { const f = put(g, gS, black, s * .45, .75, 0, .08, .35, .2); f.rotation.z = s * .4; put(g, gBox, orange, s * .16, .04, .12, .2, .06, .3); });
      pen.push([g, i]);
    });
    put(scn, gHalf, snow, -34, 0, -40, 6, 4.5, 6); [1, 2, 3].forEach(k => put(scn, gCyl, sm(0xc9dff0), -34, k * 1.1, -40, 5.9 - k * 1.1, .1, 5.9 - k * 1.1)); // igloo
    const door = put(scn, gCyl, snow, -34, .9, -34.6, 1.6, 2.2, 1.8); door.rotation.x = Math.PI / 2; door.scale.set(1.6, 2.2, 1.6); put(scn, gBox, sm(0xffa040, 0xffa040, 1), -34, 1, -34.3, 1.5, 1.8, .1); halo(0xffa040, 8, -34, 1.2, -34, .8);
    around(26, 44, 66, (x, z, a, i) => { const h = rnd(14, 38), r = rnd(7, 13); put(scn, gCone, mtn, x, h / 2, z, r, h, r); put(scn, gCone, snow, x, h * .82, z, r * .4, h * .36, r * .4); });
    around(40, R + 6, R + 30, (x, z) => put(scn, gS, snow, x, .2, z, rnd(2, 5), rnd(.6, 1.4), rnd(2, 5)));
    put(scn, gS, new T.MeshBasicMaterial({ color: 0xeaf6ff, fog: false }), -40, 48, -95, 7); halo(0xcfeaff, 46, -40, 48, -95, .5);
    for (let k = 0; k < 3; k++) {                                                    // aurora
      const geo = gg(new T.PlaneGeometry(120, 18, 48, 1)), n = geo.attributes.position.count, col = new Float32Array(n * 4), base = geo.attributes.position.array.slice();
      for (let i = 0; i < n; i++) { const top = i < 49, hue = .36 + .3 * (base[i * 3] / 120 + .5) + k * .05, c = new T.Color().setHSL(hue % 1, 1, .55); col.set([c.r, c.g, c.b, top ? 0 : .85], i * 4); }
      geo.setAttribute('color', new T.BufferAttribute(col, 4));
      const m = new T.Mesh(geo, bm(0xffffff, { vertexColors: true, opacity: .6, side: T.DoubleSide })); m.position.set(0, 40 + k * 5, -80 + k * 10); m.rotation.x = -.15; scn.add(m); aur.push({ m, base, k });
    }
    for (let i = 0; i < 40; i++) { const a = rnd(0, TAU), d = rnd(R + 1, R + 30), g = halo(0xffffff, rnd(.8, 1.8), Math.cos(a) * d, rnd(.3, 1), Math.sin(a) * d, 1); spark.push(g); }
    const shards = []; for (let i = 0; i < 12; i++) { const sh = put(scn, gCone, iceM, rnd(-30, 30), rnd(8, 20), rnd(-40, 0), .6, rnd(1.5, 3), .6); sh.userData.y = sh.position.y; shards.push(sh); }
    const igloo = (x, z, k) => { put(scn, gHalf, snow, x, 0, z, 5 * k, 3.6 * k, 5 * k); [1, 2].forEach(n => put(scn, gCyl, sm(0xc9dff0), x, n * 1.1 * k, z, (4.8 - n * 1.1) * k, .08, (4.8 - n * 1.1) * k)); put(scn, gBox, sm(0xffa040, 0xffa040, 1), x, .9 * k, z + 4.3 * k, 1.5 * k, 1.7 * k, .1); halo(0xffa040, 6 * k, x, 1.1 * k, z + 4.4 * k, .7); };
    igloo(-24, 4, .6); igloo(28, -24, .7);
    around(8, R + 8, R + 8, (x, z, a, i) => { const g = grp(x, 0, z, a); put(g, gCyl6, iceM, -2, 2.5, 0, .7, 5, .7); put(g, gCyl6, iceM, 2, 2.5, 0, .7, 5, .7); put(g, gg(new T.TorusGeometry(2, .55, 6, 14, Math.PI)), iceM, 0, 5, 0); });
    ticks.push((tt) => {
      shards.forEach((s2, i) => { s2.position.y = s2.userData.y + Math.sin(tt * .8 + i) * .8; s2.rotation.y = tt * .3 + i; });
      pen.forEach(([g, i]) => { g.rotation.z = Math.sin(tt * 5 + i) * .1; g.position.y = Math.abs(Math.sin(tt * 5 + i)) * .12; });
      spark.forEach((g, i) => g.material.opacity = Math.max(0, Math.sin(tt * 2 + i * 1.7)));
      aur.forEach(({ m, base, k }) => { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3]; p.array[i * 3 + 2] = base[i * 3 + 2] + Math.sin(x * .08 + tt * .6 + k) * 7; p.array[i * 3 + 1] = base[i * 3 + 1] + Math.sin(x * .15 + tt + k * 2) * 2; } p.needsUpdate = true; });
    });
  }

  function theme(n) {
    n = TH[n] ? n : 'jungle'; if (n === thName) return;
    thName = n; th = TH[n];
    scn.traverse(o => { if (o.isSprite) o.material.dispose(); }); scn.children.slice().forEach(c => scn.remove(c));
    scMats.forEach(m => m.dispose()); scGeo.forEach(g => g.dispose()); scMats.length = scGeo.length = ticks.length = 0;
    const c = document.createElement('canvas'); c.width = 2; c.height = 256;
    const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, th.sky[0]); gr.addColorStop(1, th.sky[1]); g.fillStyle = gr; g.fillRect(0, 0, 2, 256);
    if (sc.background) sc.background.dispose();
    sc.background = new T.CanvasTexture(c); sc.fog = new T.Fog(th.fog, th.fn, th.ff);
    hemi.color.setHex(th.hemi[0]); hemi.groundColor.setHex(th.hemi[1]); dir.color.setHex(th.dir[0]); pl.color.setHex(th.edge);
    ring.material.color.setHex(th.edge); ground.material.color.setHex(th.gr); tint.forEach(s => s.material.color.setHex(th.edge)); fxM[2].color.setHex(th.edge);
    dust.material.color.setHex(th.dust.c); dust.material.size = th.dust.s; stars.material.opacity = th.stars; stars.visible = th.stars > 0;
    beams.forEach(b => b.visible = th.beam[1] > 0); beamMats.forEach(m => { m.color.setHex(th.beam[0] || 0xffffff); m.opacity = th.beam[1]; });
    drawFloor(); ({ jungle, volcano, ocean, ice }[n])();
    if (mode === 'play' && window.SND) SND.music(n);
  }
  function floor(id) {
    id = id || ''; if (id === floorId) return; floorId = id; const a = id && A(id);
    if (!a) { floorImg = null; drawFloor(); return; }
    const im = new Image(); im.onload = () => { if (floorId === id) { floorImg = im; drawFloor(); } }; im.src = a.url;
  }

  // ---------- Wajah berekspresi (kanvas): idle, happy, hurt, dash, win, lose + kedip + arah pandang ----------
  function mkFace(style, alien) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 160;
    const g = c.getContext('2d'), tex = new T.CanvasTexture(c), ink = '#1d1b3a', E = [82, 174], EY = 66; let key = '';
    const star = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -1.571 + i * .628, rr = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); };
    function toon(ex_, bl, lx, ly) {
      g.lineCap = g.lineJoin = 'round';
      if (!alien && ex_ !== 'dash') { g.fillStyle = ex_ === 'hurt' ? 'rgba(255,90,90,.35)' : 'rgba(255,120,160,.5)'; [[44, 104], [212, 104]].forEach(p => { g.beginPath(); g.ellipse(p[0], p[1], 20, 12, 0, 0, TAU); g.fill(); }); }
      E.forEach((x, i) => {
        const s = i ? 1 : -1, ox = x + s * 22, ix = x - s * 22, by = EY - 44; g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = 8;
        if (ex_ === 'happy') { g.beginPath(); g.arc(x, EY + 14, 20, 3.5, 5.92); g.stroke(); }
        else if (ex_ === 'hurt') { g.beginPath(); g.moveTo(x + s * 18, EY - 18); g.lineTo(x - s * 14, EY); g.lineTo(x + s * 18, EY + 18); g.stroke(); }
        else if (ex_ === 'win') { star(x, EY, 32, '#ffd84d'); g.lineWidth = 4; g.stroke(); }
        else if (bl) { g.beginPath(); g.moveTo(x - 20, EY + 4); g.lineTo(x + 20, EY + 4); g.stroke(); }
        else {
          const h = ex_ === 'dash' ? 20 : ex_ === 'lose' ? 30 : 34, w = alien ? 30 : 25; g.lineWidth = 5;
          if (alien) { g.fillStyle = '#05050f'; g.beginPath(); g.ellipse(x, EY, w, h + 6, s * .35, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 8 + lx * 6, EY - 12, 8, 0, TAU); g.fill(); }
          else {
            g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, EY, w, h, 0, 0, TAU); g.fill(); g.stroke();
            const px = x + lx * 9, py = EY + ly * 8 + (ex_ === 'lose' ? 10 : 0); g.fillStyle = '#17163a'; g.beginPath(); g.arc(px, py, ex_ === 'dash' ? 11 : 14, 0, TAU); g.fill();
            g.fillStyle = '#fff'; g.beginPath(); g.arc(px - 5, py - 6, 4.5, 0, TAU); g.fill();
          }
          if (ex_ === 'lose') { g.fillStyle = '#6fd3ff'; g.beginPath(); g.ellipse(x + s * 6, EY + 52, 6, 11, 0, 0, TAU); g.fill(); }
        }
        if (!alien) {                                                                  // alis
          g.strokeStyle = ink; g.lineWidth = 7; g.beginPath();
          if (ex_ === 'dash') { g.moveTo(ox, by - 4); g.lineTo(ix, by + 14); }
          else if (ex_ === 'hurt') { g.moveTo(ox, by + 6); g.lineTo(ix, by - 8); }
          else if (ex_ === 'lose') { g.moveTo(ox, by + 10); g.lineTo(ix, by - 10); }
          else if (ex_ === 'happy' || ex_ === 'win') { g.moveTo(ox, by + 2); g.quadraticCurveTo(x, by - 12, ix, by + 2); }
          else { g.moveTo(ox, by + 4); g.quadraticCurveTo(x, by - 4, ix, by + 4); }
          g.stroke();
        }
      });
      const my = 112; g.strokeStyle = ink; g.lineWidth = 7; g.fillStyle = '#7a1f3d';
      if (ex_ === 'happy' || ex_ === 'win') { g.beginPath(); g.moveTo(88, my - 6); g.quadraticCurveTo(128, my + 62, 168, my - 6); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ff8fb0'; g.beginPath(); g.ellipse(128, my + 24, 18, 10, 0, 0, TAU); g.fill(); }
      else if (ex_ === 'hurt') { g.beginPath(); g.ellipse(128, my + 10, 14, 19, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#6fd3ff'; g.beginPath(); g.ellipse(214, 34, 7, 12, 0, 0, TAU); g.fill(); }
      else if (ex_ === 'dash') { g.fillStyle = '#fff'; g.fillRect(100, my, 56, 22); g.strokeRect(100, my, 56, 22); g.lineWidth = 3; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(100 + k * 14, my); g.lineTo(100 + k * 14, my + 22); g.stroke(); } }
      else if (ex_ === 'lose') { g.beginPath(); g.arc(128, my + 44, 26, 3.6, 5.8); g.stroke(); }
      else { g.beginPath(); g.arc(128, my - 18, 26, .5, 2.64); g.stroke(); }
    }
    function screen(ex_, bl, lx, ly) {
      g.fillStyle = '#06101f'; g.fillRect(0, 0, 256, 160);
      const col = ex_ === 'hurt' ? '#ff6b7a' : ex_ === 'lose' ? '#7aa8ff' : '#6ff4ff'; g.strokeStyle = g.fillStyle = col; g.lineCap = g.lineJoin = 'round'; g.shadowColor = col; g.shadowBlur = 16; g.lineWidth = 10;
      E.forEach((x, i) => {
        const s = i ? 1 : -1, ox = lx * 8, oy = ly * 6;
        if (ex_ === 'happy') { g.beginPath(); g.arc(x, EY + 16, 22, 3.4, 6.02); g.stroke(); }
        else if (ex_ === 'hurt') { g.beginPath(); g.moveTo(x - 18, EY - 18); g.lineTo(x + 18, EY + 18); g.moveTo(x + 18, EY - 18); g.lineTo(x - 18, EY + 18); g.stroke(); }
        else if (ex_ === 'win') star(x, EY, 34, col);
        else if (bl) { g.beginPath(); g.moveTo(x - 20, EY); g.lineTo(x + 20, EY); g.stroke(); }
        else if (ex_ === 'dash') { g.beginPath(); g.moveTo(x - 22, EY - s * 10 - 6); g.lineTo(x + 22, EY + s * 10 + 6); g.lineTo(x + 22, EY + s * 10 + 18); g.lineTo(x - 22, EY - s * 10 + 6); g.fill(); }
        else if (ex_ === 'lose') { g.beginPath(); g.arc(x, EY + 20, 20, 3.5, 5.9); g.stroke(); g.beginPath(); g.ellipse(x + s * 8, EY + 48, 5, 9, 0, 0, TAU); g.fill(); }
        else { g.beginPath(); g.ellipse(x + ox, EY + oy, 18, 26, 0, 0, TAU); g.fill(); }
      });
      g.lineWidth = 9; g.beginPath();
      if (ex_ === 'happy' || ex_ === 'win') { g.moveTo(92, 108); g.quadraticCurveTo(128, 160, 164, 108); g.closePath(); g.fill(); }
      else if (ex_ === 'hurt') { g.moveTo(92, 124); for (let k = 1; k <= 6; k++) g.lineTo(92 + k * 12, 124 + (k % 2 ? -10 : 10)); g.stroke(); }
      else if (ex_ === 'dash') { g.moveTo(98, 120); g.lineTo(158, 120); g.stroke(); }
      else if (ex_ === 'lose') { g.arc(128, 150, 28, 3.6, 5.8); g.stroke(); }
      else { g.arc(128, 100, 28, .5, 2.64); g.stroke(); }
      g.shadowBlur = 0;
    }
    function set(ex_, bl, lx, ly) {
      const k = ex_ + bl + Math.round(lx * 3) + '_' + Math.round(ly * 3); if (k === key) return; key = k;
      g.clearRect(0, 0, 256, 160); (style === 'screen' ? screen : toon)(ex_, bl, lx, ly); tex.needsUpdate = true;
    }
    set('idle', 0, 0, 0); return { tex, set };
  }

  // ---------- Karakter 3D: robot, slime, roket, UFO (detail + ekspresi) ----------
  // shortcut: characters and items are built from Three.js primitives, load .glb models with GLTFLoader once real 3D art exists.
  const cy3 = (m, x, y, z, sx, sy, sz) => { const o = mesh(gCyl, m, x, y, z); o.scale.set(sx, sy, sz); return o; };
  const anchor = (par, x, y, z) => { const o = new T.Object3D(); o.position.set(x, y, z); par.add(o); return o; };
  const cap = (r, h, m, x = 0, y = 0, z = 0) => mesh(new T.CapsuleGeometry(r, h, 6, 12), m, x, y, z);
  const sph = (r, m, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const o = mesh(new T.SphereGeometry(r, 20, 14), m, x, y, z); o.scale.set(sx, sy, sz); return o; };
  const tor = (r, tb, m, x, y, z, rx = Math.PI / 2) => { const o = mesh(new T.TorusGeometry(r, tb, 8, 24), m, x, y, z); o.rotation.x = rx; return o; };
  const faceM = (F, w, h, x, y, z, solid) => mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: F.tex, transparent: !solid }), x, y, z);
  const patch = (F, r, L, H, x, y, z) => mesh(new T.SphereGeometry(r, 24, 16, Math.PI / 2 - L / 2, L, Math.PI / 2 - H * .55, H), new T.MeshBasicMaterial({ map: F.tex, transparent: true }), x, y, z);

  function robot() {
    const g = new T.Group(), F = mkFace('screen'), blue = M(0x3d6bff, .12, .45, .35), white = M(0xf1f4ff, .05, .2, .35), dark = M(0x1c2350, 0, .6, .4), gold = M(0xffc233, .35, .5, .35), cy = M(0x38e1ff, 1.3, 0), red = M(0xff4d6d, .6, .3);
    g.add(cap(.42, .3, blue, 0, 1.42, 0), tor(.43, .05, gold, 0, 1.2, 0), mesh(new T.BoxGeometry(.46, .34, .06), dark, 0, 1.54, .4), mesh(heartG, M(0xff4d6d, .9), 0, 1.54, .44),
      sph(.2, white, -.52, 1.72), sph(.2, white, .52, 1.72), mesh(new T.BoxGeometry(.5, .12, .5), dark, 0, 1.05, 0), cap(.12, .05, dark, 0, 1.92, 0));
    g.children[3].scale.setScalar(.2);
    g.add(tor(.3, .09, red, 0, 1.98, 0), mesh(new T.BoxGeometry(.6, .7, .28), dark, 0, 1.45, -.5), cap(.1, .12, gold, -.17, 1.05, -.5), cap(.1, .12, gold, .17, 1.05, -.5));
    const sc1 = new T.Group(), sc2 = new T.Group(); sc1.position.set(-.18, 1.95, -.28); sc1.add(mesh(new T.BoxGeometry(.2, .5, .05), red, 0, -.25, 0)); sc2.position.y = -.5; sc2.add(mesh(new T.BoxGeometry(.2, .4, .05), red, 0, -.2, 0)); sc1.add(sc2); g.add(sc1);
    const flames = [-.17, .17].map(x => { const f = mesh(gCone, bm(0xffa81c, { opacity: .85 }), x, .78, -.5); f.scale.set(.12, .6, .12); f.rotation.x = Math.PI; g.add(f); return f; });
    const head = new T.Group(); head.position.y = 2.5; g.add(head);
    head.add(sph(.58, white, 0, 0, 0, 1, .82, .9), sph(.47, dark, 0, .01, .3, 1, .7, .5), faceM(F, .7, .44, 0, .01, .548, true));
    [-1, 1].forEach(s => head.add(cap(.1, .05, blue, s * .6, 0, 0).rotateZ(Math.PI / 2), cy3(cy, s * .72, 0, 0, .07, .04, .07).rotateZ(Math.PI / 2)));
    for (let k = 0; k < 4; k++) head.add(tor(.07 + k * .005, .018, gold, 0, .5 + k * .06, 0));
    head.add(cap(.025, .2, white, 0, .55, 0)); const ant = sph(.1, red, 0, .84, 0); head.add(ant);
    const arm = x => { const a = new T.Group(); a.position.set(x, 1.72, 0); a.add(sph(.17, dark), cap(.1, .22, white, 0, -.3, 0), tor(.11, .03, gold, 0, -.52, 0), cap(.11, .2, blue, 0, -.8, 0), sph(.14, dark, 0, -1.08, 0), sph(.06, white, Math.sign(x) * .1, -1.04, .07)); g.add(a); return a; };
    const leg = x => { const l = new T.Group(); l.position.set(x, 1, 0); l.add(sph(.15, dark), cap(.13, .18, dark, 0, -.3, 0), tor(.14, .03, gold, 0, -.52, 0), cap(.14, .18, blue, 0, -.74, 0), sph(.2, white, 0, -.98, .07, 1, .55, 1.5)); g.add(l); return l; };
    const aL = arm(-.64), aR = arm(.64), lL = leg(-.24), lR = leg(.24);
    [-1, 1].forEach(k => { g.add(mesh(gCone, gold, k * .7, 2.0, 0).rotateZ(-k * .5)); g.children[g.children.length - 1].scale.set(.1, .32, .1); g.add(mesh(gBox, dark, k * .43, 1.35, .3)); g.children[g.children.length - 1].scale.set(.04, .3, .16); });
    [aL, aR].forEach(A => { A.add(tor(.12, .03, gold, 0, -.95, 0)); [-.06, 0, .06].forEach(o => A.add(sph(.04, white, o, -1.2, .08))); });
    g.add(tor(.2, .03, cy, 0, 1.5, .43, 0), mesh(gCyl, gold, 0, 1.04, 0));
    g.children[g.children.length - 1].scale.set(.3, .04, .3);
    head.add(glow(0x38e1ff, 1.6, .5));
    g.userData.rig = { arms: [aL, aR], sh: [anchor(g, -.6, 1.72, 0), anchor(g, .6, 1.72, 0)], m1: white, m2: blue, cm: gold, hm: dark, r: .1, lc: .72, gy: 1.3, gz: .78 };
    g.userData.anim = (tt, mv, dash, e, bl, lx, ly) => {
      F.set(e, bl, lx, ly); const s = Math.sin(tt * 11) * .85 * mv, win = e === 'win', lose = e === 'lose', hurt = e === 'hurt';
      lL.rotation.x = s; lR.rotation.x = -s;
      aL.rotation.x = win ? -2.7 + Math.sin(tt * 12) * .35 : lose ? .25 : hurt ? -1.1 : -s * .9 - (dash ? 1.2 : 0); aR.rotation.x = win ? -2.7 - Math.sin(tt * 12) * .35 : lose ? .25 : hurt ? -1.1 : s * .9 - (dash ? 1.2 : 0);
      aL.rotation.z = win ? -.5 : .08; aR.rotation.z = win ? .5 : -.08;
      head.rotation.y = lx * .35 + Math.sin(tt * 1.3) * .1 * (1 - mv); head.rotation.x = lose ? .45 : hurt ? -.25 : Math.sin(tt * 2) * .03; ant.scale.setScalar(1 + Math.sin(tt * 6) * .25);
      sc1.rotation.x = .5 + mv * .7 + Math.sin(tt * 6) * .2; sc2.rotation.x = Math.sin(tt * 6 + 1) * .35;
      const f = .6 + (dash ? 1.2 : mv * .6) + Math.random() * .3; flames.forEach(m => m.scale.y = f); return Math.abs(Math.sin(tt * 11)) * .08 * mv;
    };
    return g;
  }
  function slime() {
    const g = new T.Group(), bg = new T.Group(), bodyG = new T.Group(), F = mkFace('toon'); g.add(bg); bg.add(bodyG); bodyG.scale.y = .92;
    const shell = new T.MeshStandardMaterial({ color: 0x3ddc84, emissive: 0x1faa5a, emissiveIntensity: .35, roughness: .12, transparent: true, opacity: .8 }), jelly = M(0x2fb86f, .3, 0);
    bodyG.add(mesh(new T.SphereGeometry(.95, 32, 24), shell, 0, .92, 0), mesh(new T.SphereGeometry(.42, 20, 16), M(0xcaffdf, .9, 0), 0, .7, -.15), patch(F, .955, 1.9, 1, 0, .92, 0));
    const drops = [0, 1, 2].map(i => { const d = sph(.07, M(0xb6ffd0, .6, 0)); g.add(d); return d; }); bodyG.add(sph(.12, M(0xffffff, 1, 0), -.45, 1.5, .5, 1, .6, .4), sph(.06, M(0xffffff, 1, 0), -.3, 1.62, .62));
    const bub = [0, 1, 2, 3].map(i => { const b = sph(.08 + i * .015, M(0xe9fff2, .7, 0)); bodyG.add(b); return b; });
    const arm = x => { const a = new T.Group(); a.position.set(x, .75, .15); a.add(sph(.2, jelly, x * .25, 0, 0), sph(.15, jelly, x * .6, .02, .05)); bg.add(a); return a; }, aL = arm(-.95), aR = arm(.95);
    [-.4, .4].forEach(x => bg.add(sph(.22, jelly, x, .12, .45, 1, .5, 1.3)));
    const sprout = new T.Group(); sprout.position.y = 1.78; bg.add(sprout); sprout.add(mesh(new T.CylinderGeometry(.03, .045, .35, 8), M(0x1f8f4a), 0, .17, 0));
    [-1, 1].forEach(s => { const l = sph(1, M(0x56e08a, .3, 0), s * .17, .32, 0, .2, .06, .12); l.rotation.z = s * .4; sprout.add(l); });
    for (let k = 0; k < 6; k++) sprout.add(sph(.1, M(0xff8fc0, .35, 0), Math.cos(k * 1.047) * .15, .46, Math.sin(k * 1.047) * .15, 1, .5, 1)); sprout.add(sph(.08, M(0xffd84d, .6, 0), 0, .48, 0));
    g.add(mesh(new T.CylinderGeometry(1.15, 1.15, .02, 24), new T.MeshStandardMaterial({ color: 0x3ddc84, transparent: true, opacity: .35, roughness: .1 }), 0, .02, 0));
    g.userData.rig = { arms: [aL, aR], sh: [anchor(bg, -.8, .8, .15), anchor(bg, .8, .8, .15)], m1: jelly, m2: jelly, cm: jelly, hm: jelly, r: .15, lc: .65, gy: .9, gz: 1.4 };
    g.userData.anim = (tt, mv, dash, e, bl, lx, ly) => {
      F.set(e, bl, lx, ly); const mvg = mv > .3, sq = Math.sin(tt * (mvg ? 12 : 3)) * (mvg ? .12 : .045) + (e === 'hurt' ? -.2 : e === 'lose' ? -.15 : 0);
      bg.scale.set(1 - sq * .5, 1 + sq, 1 - sq * .5); sprout.rotation.z = Math.sin(tt * 4) * .25; sprout.rotation.x = Math.cos(tt * 3) * .15;
      aL.rotation.z = e === 'win' ? -2.2 + Math.sin(tt * 10) * .4 : -.5 - Math.sin(tt * 4) * .25 * (1 - mv); aR.rotation.z = e === 'win' ? 2.2 - Math.sin(tt * 10) * .4 : .5 + Math.sin(tt * 4) * .25 * (1 - mv);
      bub.forEach((b, i) => { b.position.set(Math.sin(tt * 2 + i * 2) * .38, .35 + ((tt * .3 + i * .25) % 1) * 1.1, Math.cos(tt + i) * .3); }); drops.forEach((d, i) => d.position.set(Math.cos(tt * 1.5 + i * 2.1) * 1.25, 1.2 + Math.sin(tt * 2 + i) * .3, Math.sin(tt * 1.5 + i * 2.1) * 1.25)); return Math.max(sq, 0) * .3;
    };
    return g;
  }
  function rocket() {
    const g = new T.Group(), F = mkFace('toon'), white = M(0xf4f6ff, .08, .4, .4), red = M(0xff4d6d, .25, .3, .4), gold = M(0xffc233, .3, .6, .35), dark = M(0x2a2f55, 0, .6, .4);
    const prof = [[0, 0], [.3, .02], [.48, .25], [.55, .8], [.52, 1.5], [.4, 2.05], [.2, 2.5], [0, 2.72]].map(p => new T.Vector2(p[0], p[1]));
    g.add(mesh(new T.LatheGeometry(prof, 32), white, 0, .6), mesh(new T.LatheGeometry(prof.slice(5), 32), red, 0, .6)); g.children[1].scale.setScalar(1.012);
    [.55, .95, 1.6].forEach((y, i) => g.add(tor(y < 1 ? .545 : .52, .032, i === 1 ? red : dark, 0, .6 + y, 0)));
    for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; g.add(sph(.03, gold, Math.cos(a) * .545, 1.75, Math.sin(a) * .545)); }
    g.add(tor(.35, .05, gold, 0, 2.05, .5, 0), mesh(new T.CircleGeometry(.34, 28), M(0x7fe6ff, .6, 0), 0, 2.05, .515), faceM(F, .6, .375, 0, 2.05, .54), sph(.09, red, 0, 3.35, 0), cy3(gold, 0, 3.2, 0, .02, .3, .02));
    g.add(mesh(new T.CircleGeometry(.12, 5), M(0xffd84d, .5, 0), .4, 1.3, .38).rotateY(.9));
    const fs = new T.Shape(); fs.moveTo(0, 0); fs.lineTo(.55, -.35); fs.lineTo(.55, .2); fs.lineTo(0, .9); fs.closePath(); const fg = new T.ExtrudeGeometry(fs, { depth: .07, bevelEnabled: false }), fins = [];
    for (let i = 0; i < 3; i++) { const w = new T.Group(); w.rotation.y = 1.571 + i * 2.094; w.add(mesh(fg, red, .46, .95, -.035), mesh(new T.BoxGeometry(.3, .08, .09), white, .72, .85, 0)); g.add(w); fins.push(w); }
    g.add(mesh(new T.CylinderGeometry(.22, .32, .3, 16), dark, 0, .5));
    const fo = mesh(gCone, new T.MeshBasicMaterial({ color: 0xff8a1c, transparent: true, opacity: .85 }), 0, 0), fm = mesh(gCone, new T.MeshBasicMaterial({ color: 0xffd25a, transparent: true, opacity: .9 }), 0, .05), fi = mesh(gCone, new T.MeshBasicMaterial({ color: 0xfff7c8 }), 0, .1);
    [fo, fm, fi].forEach((f, i) => { f.rotation.x = Math.PI; f.scale.set(.26 - i * .07, .9 - i * .25, .26 - i * .07); g.add(f); }); const fgl = glow(0xffa030, 1.9, .9); fgl.position.y = -.2; g.add(fgl);
    const arm = x => { const a = new T.Group(); a.position.set(x, 1.65, .15); a.add(cap(.07, .3, white, x * .35, -.1, 0), sph(.12, gold, x * .6, -.28, 0)); g.add(a); return a; }, aL = arm(-.52), aR = arm(.52);
    [-1, 1].forEach(k => { g.add(cy3(white, k * .74, 1.0, -.15, .09, .85, .09), mesh(gCone, red, k * .74, .5, -.15).rotateX(Math.PI)); g.children[g.children.length - 1].scale.set(.09, .25, .09); g.add(mesh(gS, M(0xffd84d, 1, 0), k * .74, 1.5, -.15)); g.children[g.children.length - 1].scale.setScalar(.08); });
    g.add(tor(.57, .03, gold, 0, 2.8, 0), mesh(gHalf, white, 0, 3.0, 0)); g.children[g.children.length - 1].scale.set(.2, .18, .2);
    g.userData.hover = .55;
    g.userData.rig = { arms: [aL, aR], sh: [anchor(g, -.5, 1.65, .15), anchor(g, .5, 1.65, .15)], m1: white, m2: white, cm: red, hm: gold, r: .09, lc: .62, gy: 1.2, gz: 1.0 };
    g.userData.anim = (tt, mv, dash, e, bl, lx, ly) => {
      F.set(e, bl, lx, ly); const f = .8 + Math.random() * .4 + (dash ? .9 : mv * .4); [fo, fm, fi].forEach((m, i) => m.scale.y = (.9 - i * .25) * f); fgl.scale.setScalar(1.7 + f);
      g.rotation.x += ((e === 'lose' ? .5 : mv * .35) - g.rotation.x) * .15; g.rotation.z = Math.sin(tt * 2) * .03;
      aL.rotation.z = e === 'win' ? -2.4 + Math.sin(tt * 12) * .3 : e === 'hurt' ? Math.sin(tt * 30) * .5 : -.25 - Math.sin(tt * 3) * .1; aR.rotation.z = e === 'win' ? 2.4 - Math.sin(tt * 12) * .3 : e === 'hurt' ? -Math.sin(tt * 30) * .5 : .25 + Math.sin(tt * 3) * .1;
      fins.forEach((w, i) => w.children[0].rotation.z = Math.sin(tt * 3 + i) * .05); return Math.sin(tt * 3) * .1;
    };
    return g;
  }
  function ufo() {
    const g = new T.Group(), F = mkFace('toon', true), prof = [[0, 0], [.6, .02], [1.15, .18], [1.3, .3], [1.1, .42], [.6, .5], [0, .52]].map(p => new T.Vector2(p[0], p[1])), skin = M(0x8ee66a, .3, 0, .6), dark = M(0x2a2f55, 0, .6, .4);
    g.add(mesh(new T.LatheGeometry(prof, 36), M(0x9aa6e8, .2, .3, .35), 0, 0), tor(.7, .05, M(0x38e1ff, 1.2, 0), 0, .06, 0), tor(1.05, .04, dark, 0, .34, 0), mesh(new T.CylinderGeometry(.5, .6, .12, 20), dark, 0, -.05));
    const lights = new T.Group(), mats = []; g.add(lights);
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, m = M(0xffffff, 1.2, 0); mats.push(m); lights.add(sph(.09, m, Math.cos(a) * 1.13, .28, Math.sin(a) * 1.13)); }
    g.add(mesh(new T.SphereGeometry(.64, 24, 16, 0, TAU, 0, Math.PI / 2), new T.MeshStandardMaterial({ color: 0x9fe8ff, emissive: 0x38e1ff, emissiveIntensity: .25, transparent: true, opacity: .4, roughness: .1 }), 0, .46));
    const al = new T.Group(); al.position.y = .5; g.add(al); al.add(cap(.13, .16, skin, 0, .22, 0)); const head = new T.Group(); head.position.y = .72; al.add(head); head.add(sph(.28, skin, 0, 0, 0, 1.1, 1, 1), patch(F, .285, 1.6, 1.15, 0, 0, 0));
    const ants = [-.1, .1].map(x => { const a = new T.Group(); a.position.set(x, .26, 0); a.add(cy3(skin, 0, .12, 0, .012, .25, .012), sph(.05, M(0xffd84d, 1, 0), 0, .26, 0)); head.add(a); return a; });
    const arm = s => { const a = new T.Group(); a.position.set(s * .17, .18, .05); a.add(cap(.035, .16, skin, s * .06, 0, 0).rotateZ(-s * .6), sph(.05, skin, s * .12, -.05, 0)); al.add(a); return a; }, aL = arm(-1), aR = arm(1);
    for (let k = 0; k < 4; k++) { const an = k * 1.571 + .78; g.add(sph(.14, dark, Math.cos(an) * 1.2, .24, Math.sin(an) * 1.2, 1, .7, 1)); }
    for (let k = 0; k < 8; k++) { const an = k / 8 * TAU; g.add(mesh(gBox, M(0x38e1ff, 1, 0), Math.cos(an) * .92, .4, Math.sin(an) * .92)); g.children[g.children.length - 1].scale.set(.1, .1, .06); g.children[g.children.length - 1].rotation.y = -an; }
    g.add(mesh(gHalf, M(0xffd166, .4, .6, .3), 0, .52, -.75)); g.children[g.children.length - 1].scale.set(.25, .2, .25); g.add(cy3(dark, 0, .52, -.75, .02, .4, .02));
    const legs = new T.Group(); g.add(legs); for (let k = 0; k < 3; k++) { const a = k * 2.094, l = new T.Group(); l.position.set(Math.cos(a) * .6, 0, Math.sin(a) * .6); l.add(cy3(dark, 0, -.25, 0, .04, .5, .04), sph(.1, dark, 0, -.5, 0, 1.4, .4, 1.4)); legs.add(l); }
    const beam = mesh(new T.CylinderGeometry(.12, .75, .9, 18, 1, true), bm(0x7df9ff, { side: T.DoubleSide, opacity: .22 }), 0, -.45); g.add(beam, glow(0x7df9ff, 2, .5));
    g.userData.hover = .95;
    g.userData.rig = { arms: [aL, aR], sh: [anchor(al, -.17, .18, .05), anchor(al, .17, .18, .05)], m1: skin, m2: skin, cm: dark, hm: skin, r: .05, lc: .75, gy: .85, gz: 1.5 };
    g.userData.anim = (tt, mv, dash, e, bl, lx, ly) => {
      F.set(e, bl, lx, ly); lights.rotation.y = tt * 2; mats.forEach((m, i) => m.emissive.setHSL((i / 10 + tt * .4) % 1, 1, .55));
      g.rotation.x += (mv * .25 - g.rotation.x) * .15; g.rotation.z = Math.sin(tt * 1.7) * .06; beam.material.opacity = .18 + Math.sin(tt * 5) * .06; legs.scale.y += ((1 - mv * .8) - legs.scale.y) * .1;
      head.rotation.y = lx * .5; head.rotation.x = e === 'lose' ? .4 : 0; ants.forEach((a, i) => a.rotation.z = Math.sin(tt * 4 + i) * .3 + (e === 'win' ? Math.sin(tt * 12) * .4 : 0));
      aL.rotation.z = e === 'win' ? -1.8 + Math.sin(tt * 12) * .4 : Math.sin(tt * 3) * .2; aR.rotation.z = e === 'win' ? 1.8 - Math.sin(tt * 12) * .4 : -Math.sin(tt * 3) * .2; return Math.sin(tt * 2.5) * .08;
    };
    return g;
  }

  // ---------- Benda pungut: koin, permata, hati ----------
  const ph = (1 + Math.sqrt(5)) / 2, DIRS = [[0, 1, ph], [0, 1, -ph], [0, -1, ph], [0, -1, -ph], [1, ph, 0], [1, -ph, 0], [-1, ph, 0], [-1, -ph, 0], [ph, 0, 1], [ph, 0, -1], [-ph, 0, 1], [-ph, 0, -1]].map(v => new T.Vector3(...v).normalize());
  const hs = new T.Shape(); hs.moveTo(0, -.5); hs.bezierCurveTo(-.9, .1, -.5, .8, 0, .35); hs.bezierCurveTo(.5, .8, .9, .1, 0, -.5);
  const heartG = new T.ExtrudeGeometry(hs, { depth: .25, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 2, curveSegments: 16 }); heartG.center();
  function mkItem(type) {
    const g = new T.Group(), s = new T.Group(); s.position.y = 1; g.add(s);
    if (type === 'coin') {
      const gold = M(0xffc928, .55, .7), b = mesh(new T.CylinderGeometry(.5, .5, .12, 32), gold), r = mesh(new T.TorusGeometry(.5, .05, 8, 32), gold), c = mesh(new T.CylinderGeometry(.3, .3, .14, 6), M(0xfff2a8, .7));
      [b, c].forEach(m => m.rotation.x = Math.PI / 2); s.add(b, r, c, glow(0xffc928, 2.3, .7));
    } else if (type === 'gem') {
      s.add(mesh(new T.OctahedronGeometry(.58), new T.MeshStandardMaterial({ color: 0x38e1ff, emissive: 0x38e1ff, emissiveIntensity: .6, transparent: true, opacity: .8, flatShading: true, metalness: .3 })), mesh(new T.OctahedronGeometry(.28), M(0xffffff, 1, 0)), glow(0x38e1ff, 2.4, .7));
    } else { s.add(mesh(heartG, M(0xff4d8d, .6, .2)), glow(0xff4d8d, 2.4, .7)); s.scale.setScalar(.9); }
    g.add(blob(.55)); g.userData.spin = s; return g;
  }

  // ---------- Musuh darat & udara ----------
  // shortcut: enemies are built from primitives like the characters, swap in .glb models with GLTFLoader when real art exists.
  function mkEnemy(type) {
    const g = new T.Group(), s = new T.Group(), U = g.userData, BA = Math.PI / 2, YV = new T.Vector3(0, 1, 0); g.add(s); U.body = s; U.type = type; U.bh = 2.4;
    const wing = (k, mem, bone) => { const sh = new T.Shape(); sh.moveTo(0, .2); sh.lineTo(1.9, .55); sh.lineTo(1.7, 0); sh.lineTo(1.35, .12); sh.lineTo(1.2, -.5); sh.lineTo(.8, -.1); sh.lineTo(.55, -.7); sh.lineTo(0, -.4); const m = new T.Mesh(new T.ShapeGeometry(sh), mem); m.geometry.rotateX(BA); m.scale.x = k; return m; };
    if (type === 'enemy') {
      const sp2 = new T.Group(), spM = M(0xffd1d9, .2, .2), tipM = M(0xffd84d, 1, 0), plate = M(0x8f0f2a, .25, .4, .4), gold = M(0xffd84d, .9, 0), wh = M(0xffffff, .5, 0); s.position.y = 1;
      s.add(sp2, mesh(new T.IcosahedronGeometry(.62, 1), M(0xff3b5c, .55, .2)), glow(0xff3b5c, 2.8, .6), tor(.8, .05, gold, 0, 0, 0));
      const r1 = tor(.7, .06, plate, 0, 0, 0, 0), r2 = tor(.7, .06, plate, 0, 0, 0, 0); r2.rotation.y = BA; sp2.add(r1, r2);
      DIRS.forEach(d => { const c = mesh(new T.ConeGeometry(.14, .5, 8), spM); c.position.copy(d).multiplyScalar(.74); c.quaternion.setFromUnitVectors(YV, d); sp2.add(c); const tp = mesh(gS, tipM); tp.position.copy(d).multiplyScalar(1.02); tp.scale.setScalar(.06); sp2.add(tp); });
      const eyes = new T.Group(); s.add(eyes);
      [-1, 1].forEach(k => { eyes.add(sph(.17, wh, k * .21, .12, .54), sph(.085, M(0x111111, 0, 0), k * .21, .12, .68), sph(.03, wh, k * .21 + .03, .16, .74)); const b = mesh(gBox, M(0x330010, 0, 0), k * .21, .34, .6); b.scale.set(.28, .06, .06); b.rotation.z = -k * .5; eyes.add(b); });
      eyes.add(sph(.22, M(0x330010, 0, 0), 0, -.2, .55, 1.4, .5, .5)); for (let k = -2; k <= 2; k++) { const f = mesh(gCone, wh, k * .085, -.12, .66); f.scale.set(.035, .12, .035); f.rotation.x = Math.PI; eyes.add(f); }
      U.spikes = sp2; U.bh = 2.4;
    } else if (type === 'golem') {
      const rock = M(0x7a7f8e, .05, .1, .9), dk = M(0x4a4f5e, .05, .1, .9), moss = M(0x4e8f3a, .1, 0, .9), lava = M(0xff7a1a, 1.2, 0), cry = M(0x38e1ff, .9, .2), bone = M(0xd9d2bd, .05, 0, .8);
      put(s, gDod, rock, 0, 1.7, 0, 1.05, 1.2, .9); put(s, gBox, lava, 0, 1.8, .82, .07, .95, .03); put(s, gBox, lava, .32, 1.5, .82, .24, .05, .03); put(s, gBox, lava, -.32, 2.0, .82, .22, .05, .03); put(s, gS, M(0xff9a30, 1.6, 0), 0, 1.65, .8, .2, .2, .08); put(s, gDod, dk, 0, 1.0, 0, .75, .35, .7); put(s, gBox, dk, 0, 1.12, .6, .9, .14, .1);
      put(s, gDod, rock, 0, 3.05, .1, .58, .52, .52); put(s, gBox, dk, 0, 2.98, .46, .52, .2, .1); put(s, gBox, dk, 0, 3.34, .3, .66, .08, .3); [-.19, .19].forEach(x => { put(s, gBox, lava, x, 3.02, .53, .14, .09, .06); put(s, gS, lava, x, 3.02, .55, .05); const h = put(s, gCone, bone, x * 2.1, 3.5, .1, .13, .55, .13); h.rotation.z = -x * 2.2; });
      for (let k = -2; k <= 2; k++) put(s, gBox, bone, k * .075, 2.9, .52, .04, .06, .03);
      put(s, gS, moss, -.5, 2.45, .1, .42, .2, .42); put(s, gS, moss, .6, 1.2, -.3, .36, .15, .36); put(s, gS, moss, -.2, 3.3, -.1, .3, .12, .3); for (let k = 0; k < 5; k++) put(s, gCone, cry, -.6 + k * .3, 2.6 + (k % 2) * .1, -.68, .13, .6 + (k % 2) * .35, .13);
      const arm = x => { const a = new T.Group(); a.position.set(x, 2.5, 0); put(a, gDod, rock, 0, 0, 0, .56); put(a, gCone, cry, x * .35, .35, 0, .1, .45, .1); put(a, gBox, rock, 0, -.8, 0, .42, 1.1, .42); put(a, gBox, dk, 0, -.55, 0, .5, .12, .5); put(a, gDod, dk, 0, -1.5, 0, .55, .5, .55); for (let k = -1; k <= 1; k++) put(a, gCone, bone, k * .2, -1.75, .22, .07, .22, .07).rotation.x = Math.PI; put(a, gS, lava, 0, -1.5, .5, .08); s.add(a); return a; };
      U.aL = arm(-1.2); U.aR = arm(1.2); [-.5, .5].forEach(x => { put(s, gBox, dk, x, .5, 0, .62, 1, .62); put(s, gBox, rock, x, .1, .15, .72, .26, .88); put(s, gDod, rock, x, .85, .1, .38, .3, .38); });
      U.glow = glow(0xff7a1a, 3.4, .35); U.glow.position.set(0, 1.9, .9); s.add(U.glow); U.bh = 4.2;
    } else if (type === 'shooter') {
      const metal = M(0x6b7aa0, .1, .6, .35), dk = M(0x232a45, 0, .5, .4), red = M(0xff3b5c, 1.2, 0), yel = M(0xffc233, .4, .4, .4), arm = M(0x4b5a85, .05, .6, .35);
      [-.78, .78].forEach(x => { const tr = cy3(dk, x, .38, 0, .32, 1.7, .32); tr.rotation.x = BA; s.add(tr); [-.62, -.2, .2, .62].forEach(z => { put(s, gS, metal, x, .38, z, .22, .22, .22); put(s, gCyl, yel, x + Math.sign(x) * .08, .38, z, .08, .05, .08).rotation.z = BA; }); put(s, gBox, metal, x, .72, 0, .36, .08, 1.6); });
      put(s, gBox, metal, 0, .78, 0, 1.3, .5, 1.4); put(s, gBox, arm, 0, 1.06, .1, 1.1, .1, 1.0); put(s, gBox, yel, 0, 1.12, -.5, .96, .05, .22); [-1, 1].forEach(k => { put(s, gBox, dk, k * .66, .95, .35, .12, .18, .5); put(s, gS, red, k * .66, .95, .62, .06); put(s, gCyl, dk, k * .3, 1.05, -.7, .07, .3, .07); });
      put(s, gBox, arm, 0, .62, .72, 1.1, .3, .1).rotation.x = -.5;
      const tg = new T.Group(); tg.position.y = 1.2; s.add(tg); U.tg = tg; put(tg, gHalf, metal, 0, 0, 0, .68, .55, .68); put(tg, gBox, arm, 0, .12, .1, .9, .1, .9); put(tg, gBox, dk, 0, .3, .5, .5, .1, .06); put(tg, gBox, red, 0, .22, .6, .4, .05, .04);
      const br = cy3(dk, 0, .15, .95, .14, 1.3, .14); br.rotation.x = BA; tg.add(br); [.5, 1.0].forEach(z => { const c = cy3(metal, 0, .15, z, .19, .12, .19); c.rotation.x = BA; tg.add(c); }); const mz = cy3(yel, 0, .15, 1.6, .21, .14, .21); mz.rotation.x = BA; tg.add(mz);
      put(tg, gS, red, 0, .28, .55, .16, .16, .1); tg.add(cy3(dk, -.32, .6, -.25, .03, .7, .03)); U.lamp = put(tg, gS, red, -.32, .96, -.25, .07);
      const dish = new T.Group(); dish.position.set(.35, .5, -.2); tg.add(dish); dish.add(cy3(dk, 0, .08, 0, .03, .3, .03)); put(dish, gHalf, metal, 0, .25, .05, .2, .12, .2).rotation.x = -.7; put(dish, gS, red, 0, .3, .12, .04); U.dish = dish;
      U.muz = glow(0xff7a3a, 2.4, 0); U.muz.position.set(0, .15, 1.75); tg.add(U.muz); U.bh = 2.7;
    } else if (type === 'bat') {
      const fur = M(0x3b2a5a, .1, 0, .8), mem = new T.MeshStandardMaterial({ color: 0x6b3fa0, emissive: 0x2a1250, emissiveIntensity: .4, roughness: .7, side: T.DoubleSide }), red = M(0xff3b5c, 1.4, 0), wh = M(0xffffff, .2, 0), bone = M(0x24183a, 0, .2, .6); s.position.y = 2.2;
      put(s, gS, fur, 0, 0, 0, .4, .44, .5); put(s, gS, M(0x5a4380, .1, 0, .8), 0, -.05, .22, .26, .3, .22); put(s, gS, fur, 0, .4, .24, .32); put(s, gS, fur, 0, .3, .5, .17, .14, .16);
      [-1, 1].forEach(k => { put(s, gCone, fur, k * .17, .74, .2, .09, .34, .07); put(s, gCone, M(0xff8fb0, .2, 0), k * .17, .72, .22, .05, .22, .04); put(s, gS, red, k * .12, .46, .47, .075, .05, .04); put(s, gCone, wh, k * .06, .2, .62, .026, .14, .026).rotation.x = Math.PI; const cl = put(s, gCone, bone, k * .2, -.4, .1, .04, .22, .04); cl.rotation.x = Math.PI; });
      put(s, gCone, fur, 0, -.1, -.65, .1, .7, .1).rotation.x = -BA - .3;
      U.wings = [-1, 1].map(k => { const w = new T.Group(); w.position.set(k * .3, .15, 0); s.add(w); w.add(wing(k, mem)); [[1.9, .55], [1.45, -.1], [.95, -.62]].forEach(([x, z]) => { const l = Math.hypot(x, z), b = put(w, gBox, bone, k * x / 2, .01, z / 2, .045, .045, l); b.rotation.y = Math.atan2(k * x, z); }); put(w, gS, bone, k * 1.9, 0, .45, .07); return w; });
      U.glow = glow(0xff3b5c, 2, .3); s.add(U.glow);
    } else if (type === 'drone') {
      const metal = M(0x8a96b8, .1, .6, .35), dk = M(0x232a45, 0, .5, .4), red = M(0xff3b5c, 1.4, 0), yel = M(0xffc233, .4, .4, .4), glass = new T.MeshStandardMaterial({ color: 0x9fe8ff, emissive: 0x38e1ff, emissiveIntensity: .3, transparent: true, opacity: .5 }); s.position.y = 2.3;
      put(s, gCyl, metal, 0, 0, 0, .68, .26, .68); put(s, gCyl, dk, 0, -.15, 0, .55, .1, .55); put(s, gHalf, glass, 0, .13, 0, .52, .42, .52); put(s, gBox, yel, 0, .1, -.58, .5, .05, .1); put(s, gS, dk, 0, -.1, .55, .26, .26, .2); put(s, gS, red, 0, -.1, .72, .12, .12, .06); put(s, gCone, red, 0, -.38, 0, .16, .32, .16).rotation.x = Math.PI;
      [-1, 1].forEach(k => { put(s, gBox, dk, k * .55, -.34, 0, .06, .08, .8); put(s, gS, red, k * .42, -.04, .45, .05); put(s, gBox, metal, k * .3, .2, 0, .1, .06, .5); });
      U.rotors = []; for (let k = 0; k < 4; k++) { const a = k * 1.571 + .785, x = Math.cos(a) * 1.0, z = Math.sin(a) * 1.0; const arm = put(s, gBox, dk, x / 2, 0, z / 2, .14, .1, 1.0); arm.rotation.y = -a + BA; put(s, gCyl, metal, x, .06, z, .14, .22, .14); put(s, gCyl, yel, x, .02, z, .16, .04, .16); U.rotors.push(put(s, gCyl, new T.MeshBasicMaterial({ color: 0xbfe9ff, transparent: true, opacity: .32 }), x, .22, z, .5, .02, .5)); put(s, gBox, dk, x, .22, z, .9, .015, .06); }
      s.add(cy3(dk, -.3, .5, -.2, .02, .6, .02)); put(s, gS, red, -.3, .8, -.2, .05); U.glow = glow(0xff3b5c, 2.2, .5); U.glow.position.set(0, -.1, .7); s.add(U.glow);
    } else {
      const gm = new T.MeshStandardMaterial({ color: 0xcfe6ff, emissive: 0x7aa8ff, emissiveIntensity: .45, transparent: true, opacity: .78, roughness: .3 }), gm2 = new T.MeshStandardMaterial({ color: 0xa9c8ff, emissive: 0x5a7fe0, emissiveIntensity: .5, transparent: true, opacity: .5, roughness: .3 }), dkm = M(0x0a0a18, 0, 0), eye = M(0x7df9ff, 1.4, 0); s.position.y = 2;
      put(s, gS, gm, 0, .8, 0, .68, .78, .62); put(s, gCone, gm, 0, -.1, 0, .76, 1.35, .66).rotation.x = Math.PI; put(s, gS, gm2, 0, .1, 0, .9, .45, .8);
      U.tail = []; for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; U.tail.push(put(s, gCone, gm, Math.cos(a) * .62, -.82, Math.sin(a) * .54, .17, .55, .17)); }
      [-1, 1].forEach(k => { put(s, gS, dkm, k * .25, .97, .47, .14, .22, .07); put(s, gS, eye, k * .25, .98, .52, .05); const a = new T.Group(); a.position.set(k * .7, .35, .15); s.add(a); put(a, gS, gm, k * .15, 0, .05, .3, .14, .14); put(a, gS, gm, k * .55, -.1, .25, .13); for (let f = -1; f <= 1; f++) { const c = put(a, gCone, M(0xffffff, .3, 0), k * .7, -.12 + f * .06, .45 + f * .09, .035, .2, .035); c.rotation.x = BA; } });
      put(s, gS, dkm, 0, .55, .54, .12, .17, .05); put(s, gCone, M(0x7df9ff, 1.2, 0), 0, 1.65, 0, .1, .35, .1); put(s, gS, M(0x7df9ff, 1.6, 0), 0, 1.5, 0, .09); for (let k = -1; k <= 1; k += 2) { const h = put(s, gCone, gm, k * .3, 1.45, 0, .08, .4, .08); h.rotation.z = -k * .5; }
      U.glow = glow(0x7aa8ff, 4, .45); U.glow.position.y = .5; s.add(U.glow);
    }
    g.add(blob(type === 'golem' ? 1.2 : EN[type].air ? .5 : .8)); return g;
  }
  function mkBar() { const c = document.createElement('canvas'); c.width = 64; c.height = 10; const tx = new T.CanvasTexture(c), sp = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, depthTest: false })); sp.scale.set(1.7, .27, 1); sp.renderOrder = 9; return { sp, c, tx, v: -1 }; }
  function drawBar(b, hp, max) { if (b.v === hp) return; b.v = hp; const g = b.c.getContext('2d'); g.clearRect(0, 0, 64, 10); g.fillStyle = 'rgba(0,0,0,.65)'; g.fillRect(0, 0, 64, 10); g.fillStyle = hp / max > .5 ? '#5dff9a' : hp / max > .25 ? '#ffd166' : '#ff5d73'; g.fillRect(2, 2, 60 * hp / max, 6); b.tx.needsUpdate = true; }

  // ---------- Senjata: 6 model unik ----------
  function mkWeapon(type) {
    const g = new T.Group(), U = g.userData, steel = M(0xaab4d4, .1, .7, .3), gun = M(0x3b4468, .05, .7, .35), dk = M(0x232a45, 0, .5, .4), gold = M(0xffc233, .4, .6, .3), em = [], BA = Math.PI / 2;
    const E = (c, e) => { const m = M(c, e, 0); m.userData.b = e; em.push(m); return m; };
    const cyl = (m, x, y, z, r, l) => { const o = cy3(m, x, y, z, r, l, r); o.rotation.x = BA; g.add(o); return o; };
    const bx = (m, x, y, z, w, h, d, rx = 0) => { const o = put(g, gBox, m, x, y, z, w, h, d); o.rotation.x = rx; return o; };
    const anc = (x, y, z) => { const o = new T.Object3D(); o.position.set(x, y, z); g.add(o); return o; };
    if (type === 'blaster') {
      const cy = E(0x38e1ff, 1.3);
      bx(steel, 0, 0, 0, .22, .3, .85); bx(gun, 0, .19, .05, .18, .08, .75); bx(gun, 0, .03, -.5, .18, .24, .3); cyl(dk, 0, .05, .66, .09, .55); cyl(steel, 0, .05, 1.0, .055, .3); cyl(gold, 0, .05, .92, .12, .08);
      [.28, .5].forEach(z => g.add(tor(.12, .018, gold, 0, .05, z, 0))); bx(cy, 0, .11, .12, .12, .08, .5); [-1, 1].forEach(k => bx(cy, k * .115, 0, .1, .02, .14, .42)); bx(dk, 0, -.28, -.2, .15, .4, .2, -.25); bx(steel, 0, -.33, .1, .12, .3, .16); bx(dk, 0, -.15, .06, .04, .03, .34);
      bx(steel, 0, .25, -.3, .06, .1, .1); put(g, gS, cy, 0, .22, 1.05, .03); g.add(glow(0x38e1ff, .9, .5)); U.mz = 1.15; U.g = [anc(0, -.1, .5), anc(0, -.36, -.2)];
    } else if (type === 'shotgun') {
      const wd = M(0x8a5a2b, .05, .1, .8), og = E(0xff9f45, .8);
      [-.1, .1].forEach(x => { cyl(dk, x, .06, .6, .075, 1.3); cyl(og, x, .06, 1.26, .09, .06); }); cyl(steel, 0, -.07, .5, .055, .9); [.2, .62, 1.0].forEach(z => bx(steel, 0, .0, z, .34, .22, .06));
      bx(steel, 0, 0, -.12, .32, .3, .5); bx(dk, 0, .16, -.08, .1, .02, .22); bx(wd, 0, -.09, .42, .22, .18, .5); [0, 1, 2, 3].forEach(k => bx(dk, 0, -.19, .24 + k * .1, .23, .02, .03));
      bx(wd, 0, -.07, -.68, .2, .3, .7, .12); bx(dk, 0, -.1, -1.05, .22, .36, .06); bx(wd, 0, -.27, -.3, .15, .32, .17, .3); put(g, gS, og, 0, .17, 1.27, .035);
      [0, 1, 2].forEach(k => { const sh = cy3(M(0xd23b3b, .1, .1, .6), .18, .0, -.55 - k * .12, .035, .13, .035); sh.rotation.z = BA; g.add(sh); }); U.mz = 1.35; U.g = [anc(0, -.1, .45), anc(0, -.34, -.3)];
    } else if (type === 'laser') {
      const pr = E(0xff5dd8, 1.4);
      bx(steel, 0, 0, .1, .16, .18, 1.8); [-1, 1].forEach(k => { bx(gun, k * .16, 0, .35, .05, .22, 1.2); bx(pr, k * .19, 0, .35, .015, .05, 1.0); }); bx(dk, 0, .2, -.25, .2, .12, .6); cyl(pr, 0, .2, -.25, .115, .4);
      put(g, gIco, pr, 0, .02, 1.05, .14, .14, .34); put(g, gIco, pmW, 0, .02, 1.05, .06, .06, .16); [.35, .6, .85].forEach((z, i) => g.add(tor(.2 - i * .02, .02, pr, 0, 0, z, 0))); cyl(dk, 0, .3, .15, .045, .7); put(g, gS, E(0x7df9ff, 1.5), 0, .3, .52, .05);
      bx(dk, 0, -.27, -.28, .14, .34, .18, -.2); [0, 1, 2].forEach(k => bx(dk, 0, .08 + k * .06, -.62, .2, .02, .2)); g.add(glow(0xff5dd8, 1.1, .5)); U.mz = 1.6; U.g = [anc(0, -.12, .4), anc(0, -.34, -.3)];
    } else if (type === 'launcher') {
      const og = E(0xff7a1a, .9), yl = M(0xffc233, .3, .3, .5);
      cyl(dk, 0, 0, 0, .22, 1.6); [-.55, .05, .6].forEach(z => cyl(steel, 0, 0, z, .26, .12)); [-.25, .3].forEach(z => g.add(tor(.225, .025, yl, 0, 0, z, 0))); cyl(steel, 0, 0, .88, .31, .14); g.add(tor(.29, .03, og, 0, 0, .96, 0)); put(g, gCone, M(0xff4d6d, .5, .2), 0, 0, .82, .17, .34, .17).rotation.x = BA;
      put(g, gCone, steel, 0, 0, -.95, .3, .36, .3).rotation.x = -BA; bx(steel, 0, .31, .1, .08, .12, .5); cyl(E(0x7df9ff, 1.4), 0, .4, .3, .05, .1); bx(dk, 0, -.3, .38, .1, .32, .12); bx(dk, 0, -.3, -.4, .12, .34, .14, -.2); bx(dk, 0, -.12, -.75, .26, .2, .16);
      U.lamps = [-.12, .12].map(x => { const l = put(g, gS, E(0x5dff9a, 1.2), .245, 0, x + .35, .035); return l; }); U.mz = 1.2; U.g = [anc(0, -.4, .38), anc(0, -.38, -.4)];
    } else if (type === 'sword') {
      const bl = new T.MeshBasicMaterial({ color: 0x7df9ff, transparent: true, opacity: .4, blending: T.AdditiveBlending, depthWrite: false }), core = E(0xdff6ff, 1.1), pom = E(0xff4d6d, 1.2); U.bl = bl;
      cyl(dk, 0, 0, .05, .055, .55); [-.12, .05, .22].forEach(z => g.add(tor(.06, .014, gold, 0, 0, z, 0))); put(g, gS, pom, 0, 0, -.24, .09); bx(gold, 0, 0, .38, .64, .07, .1); [-1, 1].forEach(k => { put(g, gS, E(0x38e1ff, 1.3), k * .33, 0, .38, .06); bx(gold, k * .26, 0, .3, .1, .06, .14); });
      bx(core, 0, 0, 1.3, .06, .04, 1.7); bx(bl, 0, 0, 1.3, .17, .07, 1.7); bx(bl, 0, 0, 1.3, .06, .2, 1.7); put(g, gCone, core, 0, 0, 2.25, .06, .26, .03).rotation.x = BA; [.9, 1.3, 1.7].forEach(z => { const gl = glow(0x7df9ff, 1.9, .55); gl.position.z = z; g.add(gl); });
      U.mz = 2.2; U.g = [anc(0, 0, .22), anc(0, 0, -.06)];
    } else {
      const gem = E(0xb48cff, 1.4), wd = M(0x6b4a2a, .05, .1, .8);
      cyl(wd, 0, 0, .3, .05, 2.1); cyl(dk, 0, 0, -.1, .07, .55); [.55, 1.0].forEach(z => g.add(tor(.06, .014, gold, 0, 0, z, 0))); cyl(gold, 0, 0, -.38, .075, .06);
      put(g, gIco, gem, 0, 0, 1.38, .21); put(g, gIco, pmW, 0, 0, 1.38, .09); for (let k = 0; k < 3; k++) { const a = k * 2.094, c = put(g, gCone, gold, Math.cos(a) * .2, Math.sin(a) * .2, 1.22, .05, .5, .05); c.rotation.x = BA; c.rotation.y = 0; }
      U.rings = [0, 1].map(k => { const r = tor(.34 + k * .06, .02, M(0xffd166, .8, 0), 0, 0, 1.38, k ? 0 : BA); g.add(r); return r; }); const gl = glow(0xb48cff, 2.2, .7); gl.position.z = 1.38; g.add(gl);
      const orb = [0, 1, 2].map(k => put(g, gS, pmW, 0, 0, 1.38, .045)); U.tick = (tt, dt) => { U.rings.forEach((r, i) => r.rotation.y += dt * (3 + i * 2)); orb.forEach((o, i) => o.position.set(Math.cos(tt * 4 + i * 2.1) * .3, Math.sin(tt * 4 + i * 2.1) * .3, 1.38 + Math.sin(tt * 3 + i) * .08)); };
      U.mz = 1.5; U.g = [anc(0, 0, .5), anc(0, 0, -.1)];
    }
    U.em = em; return g;
  }

  // ---------- Pemain, senjata, musuh, tembakan ----------
  const P = new T.Group(), model = new T.Group(), aura = glow(th.edge, 3.4, .55, true); aura.position.y = .1;
  const pLight = new T.PointLight(0xffffff, .8, 8); pLight.position.y = 2;
  const wp = new T.Group(), wHold = new T.Group(), mflash = glow(0xffe9a0, 2.4, 0); wp.position.y = 1.35; wp.add(wHold, mflash);
  P.add(model, blob(.8), aura, pLight, wp); sc.add(P);
  const rtM = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .85, side: T.DoubleSide, depthTest: false, blending: T.AdditiveBlending }), reticle = new T.Group();
  const rr = mesh(new T.RingGeometry(.55, .68, 32), rtM); rr.rotation.x = -Math.PI / 2; reticle.add(rr);
  for (let k = 0; k < 4; k++) { const b = mesh(gBox, rtM, 0, 0, 0); b.scale.set(.1, .02, .3); b.position.set(Math.cos(k * 1.571) * .85, 0, Math.sin(k * 1.571) * .85); b.rotation.y = -k * 1.571; reticle.add(b); }
  reticle.position.y = .12; reticle.visible = false; sc.add(reticle);
  const aimLine = new T.Mesh(gBox, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .2, blending: T.AdditiveBlending, depthWrite: false })); aimLine.visible = false; sc.add(aimLine);
  const tm = o => new T.MeshBasicMaterial({ color: 0xff3b3b, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
  const bmat = (c, o) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false }), pmW = new T.MeshBasicMaterial({ color: 0xffffff }), tlB = bmat(0x38e1ff, .55), tlP = bmat(0xffb347, .6), tlR = bmat(0xff8a1c, .8), trB = new T.MeshBasicMaterial({ color: 0x7df9ff }), trR = new T.MeshBasicMaterial({ color: 0xffb347 });
  const pmB = new T.MeshBasicMaterial({ color: 0x7df9ff }), pmP = new T.MeshBasicMaterial({ color: 0xffb347 }), pmE = new T.MeshBasicMaterial({ color: 0xff5d73 }), pmO = new T.MeshBasicMaterial({ color: 0xb48cff });
  const gDisc = new T.CircleGeometry(1, 40), gRingT = new T.RingGeometry(.93, 1, 48), fwM = [0xff5d73, 0xffd166, 0x7df9ff, 0xb48cff, 0x7aff9a, 0xff9ad5].map(c => new T.MeshBasicMaterial({ color: c }));
  let anim = null, hover = 0;
  const setChar = type => {
    type = ({ robot, slime, rocket, ufo })[type] ? type : 'robot'; if (type === kind) return; kind = type;
    model.clear(); const g = ({ robot, slime, rocket, ufo })[type](); model.add(g); anim = g.userData.anim; hover = g.userData.hover || 0; rigBuild(g.userData.rig);
  };
  // ---------- lengan memegang senjata: IK 2 tulang ----------
  const rigG = new T.Group(), rigA = [], YU = new T.Vector3(0, 1, 0), vS = new T.Vector3(), vH = new T.Vector3(), vE = new T.Vector3(), vD = new T.Vector3(), vU = new T.Vector3(), vA = new T.Vector3(), vB = new T.Vector3(); sc.add(rigG);
  function rigBuild(RG) {
    rigG.clear(); rigA.length = 0; if (!RG) return;
    [-1, 1].forEach(sd => { const o = { s: sd, up: mesh(gCyl, RG.m1), fo: mesh(gCyl, RG.m2), sj: mesh(gS, RG.m1), ej: mesh(gS, RG.m2), cf: mesh(gCyl, RG.cm), hd: mesh(gS, RG.hm), th: mesh(gS, RG.hm) }; rigG.add(o.up, o.fo, o.sj, o.ej, o.cf, o.hd, o.th); rigA.push(o); });
  }
  const seg = (m, a, b, r) => { vD.subVectors(b, a); const l = vD.length() || .001; m.position.copy(a).addScaledVector(vD, .5); m.scale.set(r, l, r); m.quaternion.setFromUnitVectors(YU, vD.divideScalar(l)); };
  function updRig(on) {
    const RG = model.children[0] && model.children[0].userData.rig, w = wHold.children[0]; if (!RG) return;
    const show = on && wp.visible && !!w && model.visible; rigG.visible = show; RG.arms.forEach(a => a.visible = !(on && wp.visible && w)); if (!show) return;
    P.updateMatrixWorld(true);
    rigA.forEach((o, i) => {
      RG.sh[i].getWorldPosition(vS); w.userData.g[i].getWorldPosition(vH); vU.subVectors(vH, vS); const L = vU.length() || .001, lc = RG.lc;
      vE.copy(vS).addScaledVector(vU, .5);
      if (L < lc * 2) { vA.set(o.s * .7, -1, -.15).applyAxisAngle(YU, model.rotation.y); vA.addScaledVector(vU, -vA.dot(vU) / (L * L)).normalize(); vE.addScaledVector(vA, Math.sqrt(lc * lc - L * L / 4)); }
      seg(o.up, vS, vE, RG.r); seg(o.fo, vE, vH, RG.r * .85); o.sj.position.copy(vS); o.sj.scale.setScalar(RG.r * 1.3); o.ej.position.copy(vE); o.ej.scale.setScalar(RG.r * 1.05);
      vB.subVectors(vH, vE).normalize(); vA.copy(vH).addScaledVector(vB, -.24); vD.copy(vH).addScaledVector(vB, -.1); seg(o.cf, vA, vD, RG.r * 1.25);
      o.hd.position.copy(vH); o.hd.scale.setScalar(RG.r * 1.55); o.th.position.copy(vH).add(vA.set(0, RG.r * 1.3, 0)); o.th.scale.setScalar(RG.r * .8);
    });
  }
  const emote = (name, dur) => { if (ex === 'win' || ex === 'lose') return; ex = name; exT = dur; };
  const items = [], foes = [], pb = [], eb = [], tele = [], fxs = [], mw = { x: 0, z: 0, ok: false };
  let py = 0, vy = 0, kx = 0, kz = 0, pvx = 0, pvz = 0, inv = 0, dashT = 0, dashCd = 0, shake = 0, pulse = 0, face = 0, cx = 0, cz = 0, mx = 0, my = 0, mv = 0, fov = 50, trail = 0, tt = 0, look = null;
  let weapons = [], wi = 0, wKind = '', aimMode = 'mouse', winStyle = 'classic', wcd = 0, aimA = 0, aimF = null, aimPt = null, recoil = 0, swing = 0, kills = 0, faceHold = 0, dashDir = 0, bt = null, muz = 0, fwT = 0, rflash = [], ron = '', tsw = 0;
  let am = {}, pSc = 0, pLv = 3, wy = 1.35, cmb = 0, cmbT = 0;
  let wcEl; const ammo = w => am[w] || (am[w] = { n: WP[w].mag, r: 0 });
  const bv = [0, 0], fwd = a => [Math.sin(a), Math.cos(a)], angd = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

  function applyWeapon() {
    const type = weapons[wi] || ''; if (type === wKind) return; wKind = type; wHold.clear(); wp.visible = !!type;
    if (type) { const w = mkWeapon(type); wHold.add(w); mflash.position.z = .9 + w.userData.mz; }
  }
  function spawn(type, n) {
    for (let i = 0; i < n; i++) {
      let x, z, k = 0;
      do { x = rnd(-1, 1) * (R - 2); z = rnd(-1, 1) * (R - 2); } while ((Math.hypot(x, z) > R - 2 || Math.hypot(x - P.position.x, z - P.position.z) < (EN[type] ? 7 : 3)) && ++k < 40);
      if (EN[type]) { if (foes.length < 14) mkFoe(type, x, z); } else if (items.length < MAX_ITEMS) addItem(type, x, z);
    }
  }
  function addItem(type, x, z) { const m = mkItem(type); m.position.set(x, 0, z); m.scale.setScalar(.01); sc.add(m); items.push({ m, type }); ripple(x, z); }
  function mkFoe(type, x, z) {
    const e = EN[type], m = mkEnemy(type), bar = mkBar(); m.position.set(x, 0, z); m.scale.setScalar(.01); sc.add(m, bar.sp);
    const f = { type, m, x, z, sc: .01, vx: 0, vz: 0, hp: e.hp, max: e.hp, st: 'move', tm: 0, cd: rnd(1.5, 3.5), lockA: 0, lx: 0, lz: 0, flash: 0, ang: 0, bar, ph: rnd(0, 6), orb: rnd(0, 6), hy: m.userData.body.position.y, tga: 0 };
    drawBar(bar, f.hp, f.max); foes.push(f); ripple(x, z); return f;
  }
  function burst(x, y, z, n = 24, v = 4) { for (let i = 0; i < n; i++) { const m = new T.Mesh(gP, fxM[i % 3]); m.position.set(x, y, z); sc.add(m); fxs.push({ m, k: 'p', vx: rnd(-v, v), vy: rnd(3, 8), vz: rnd(-v, v), l: 1 }); } }
  function spark(x, y, z, n, mat, v) { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), b = rnd(-1, 1), c = Math.sqrt(1 - b * b), m = new T.Mesh(gP, mat); m.position.set(x, y, z); sc.add(m); fxs.push({ m, k: 'p', vx: Math.cos(a) * c * v, vy: b * v + 2, vz: Math.sin(a) * c * v, l: 1 }); } }
  function ripple(x, z) { const m = new T.Mesh(gRing, new T.MeshBasicMaterial({ color: th.edge, transparent: true, side: T.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.set(x, .08, z); sc.add(m); fxs.push({ m, k: 'r', l: 1, d: [m.material] }); }
  function popup(txt, x, y, z, col = '#ffd166') {
    const c = document.createElement('canvas'); c.width = 320; c.height = 128; const g = c.getContext('2d'), F = s => 'italic 400 ' + s + 'px "Lilita One","Baloo 2","Arial Rounded MT Bold","Segoe UI Black","Segoe UI",Arial', cx = 160, cy = 62;
    let fs = 80; g.font = F(fs); while (g.measureText(txt).width > 280 && fs > 30) g.font = F(fs -= 4);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.shadowColor = col; g.shadowBlur = 22; g.lineWidth = 18; g.strokeStyle = '#1a0f4a'; g.strokeText(txt, cx, cy); g.shadowBlur = 0;
    g.fillStyle = 'rgba(0,0,0,.5)'; g.fillText(txt, cx, cy + 6);
    const gr = g.createLinearGradient(0, cy - fs / 2, 0, cy + fs / 2); gr.addColorStop(0, '#fff'); gr.addColorStop(.5, col); gr.addColorStop(1, col);
    g.lineWidth = 5; g.strokeStyle = '#fff'; g.strokeText(txt, cx, cy); g.fillStyle = gr; g.fillText(txt, cx, cy);
    const mt = new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthTest: false }), s = new T.Sprite(mt); s.scale.set(3.6, 1.44, 1); s.position.set(x, y, z); s.renderOrder = 10; sc.add(s); fxs.push({ m: s, k: 't', l: 1, d: [mt, mt.map] });
  }
  function fxMesh(g, mat, k, s0) { sc.add(g); fxs.push({ m: g, k, l: 1, s0, d: [mat] }); }

  // ----- kerusakan -----
  function hurt(x, z) {
    if (inv > 0 || dashT > 0 || over) return false;
    inv = 1.2; const an = Math.atan2(P.position.x - x, P.position.z - z); kx = Math.sin(an) * 11; kz = Math.cos(an) * 11; shake = .7; emote('hurt', 1.1);
    burst(P.position.x, 1, P.position.z, 18, 5); ripple(P.position.x, P.position.z); sfx('hit'); exec((C.scripts || {}).hit, gen, 'hit'); return true;
  }
  function dmgFoe(f, n, ax, az) {
    f.hp -= n; f.flash = .16; f.vx += ax * 3; f.vz += az * 3; drawBar(f.bar, Math.max(f.hp, 0), f.max); burst(f.x, 1.2 + EN[f.type].air, f.z, 5, 3);
    if (f.hp <= 0) killFoe(f); else sfx('hit2');
  }
  const KC = { enemy: [0xff3b5c, 0xffd1d9], golem: [0xff7a1a, 0xffd9a0], shooter: [0x7aa8ff, 0xdbe6ff], bat: [0xb48cff, 0xe6d9ff], drone: [0x38e1ff, 0xdff9ff], ghost: [0x7df9ff, 0xffffff] }, kmt = {}, kM = c => kmt[c] || (kmt[c] = new T.MeshBasicMaterial({ color: c }));
  const pmG = new T.MeshBasicMaterial({ color: 0xffd166 }), pmH = new T.MeshBasicMaterial({ color: 0xff7aa8 }), PICK = { coin: { c: 0xffd166, c2: 0xfff3c0, m: pmG }, gem: { c: 0x38e1ff, c2: 0xdff9ff, m: pmB }, heart: { c: 0xff4d6d, c2: 0xffc2d0, m: pmH } };
  function chips(x, y, z, n, v, mat) { for (let i = 0; i < n; i++) { const m = new T.Mesh(gP, mat); m.position.set(x, y, z); m.rotation.set(rnd(0, 3), rnd(0, 3), 0); m.scale.setScalar(rnd(.7, 1.3)); sc.add(m); fxs.push({ m, k: 'p', vx: rnd(-v, v), vy: rnd(3, 9), vz: rnd(-v, v), l: rnd(.8, 1.2) }); } }
  function wisps(x, y, z, n, c, v, up) { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), g = glow(c, rnd(.5, 1), .95); g.position.set(x, y, z); sc.add(g); fxs.push({ m: g, k: 'gm', l: 1, s0: g.scale.x, vx: Math.cos(a) * rnd(.4, 1) * v, vy: rnd(up * .6, up), vz: Math.sin(a) * rnd(.4, 1) * v, d: [g.material] }); } }
  function koFx(f) {
    const [c1, c2] = KC[f.type] || KC.enemy, y = 1.2 + EN[f.type].air, big = f.type === 'golem' ? 1.6 : 1, x = f.x, z = f.z, mt = bmat(c2, .9), g = new T.Group();
    flash(x, y, z, 0xffffff, 3 * big); flash(x, y, z, c1, 6.5 * big); wave(x, .2, z, 2.3 * big, c1); wave(x, .45, z, 1.4 * big, c2); wave(x, y, z, 1.6 * big, c2, rnd(0, 3.1));
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r = put(g, gBox, mt, Math.sin(a), 0, Math.cos(a), .09, .05, 1.3 + (i % 2) * .9); r.rotation.y = a; } g.position.set(x, y, z); g.rotation.y = rnd(0, 1); sc.add(g); fxs.push({ m: g, k: 'w', l: 1, s0: 1.4 * big, d: [mt] });
    chips(x, y, z, 14, 6 * big, kM(c1)); chips(x, y, z, 10, 5 * big, kM(c2)); spark(x, y, z, 12, pmW, 8); wisps(x, y, z, 8, c2, 4, 7); for (let i = 0; i < 3 + (big > 1 ? 4 : 0); i++) smoke(x + rnd(-.6, .6), y, z + rnd(-.6, .6), rnd(.5, 1) * big);
    if (f.type === 'golem') chips(x, y, z, 12, 6, kM(0x7a7f8e)); if (f.type === 'ghost') wisps(x, y, z, 8, 0x7df9ff, 1.5, 9); shake = Math.max(shake, .25 * big);
  }
  function pickFx(type, x, z) {
    const q = PICK[type], mt = bmat(q.c, .55), pl = new T.Mesh(gCyl, mt);
    flash(x, 1, z, q.c2, 3); flash(x, 1.2, z, q.c, 5.5); wave(x, .15, z, 1.7, q.c); wave(x, .5, z, 1, q.c2); pl.position.set(x, 2.6, z); sc.add(pl); fxs.push({ m: pl, k: 'pl', l: 1, s0: .6, d: [mt] });
    chips(x, 1, z, type === 'gem' ? 14 : 18, 4.5, q.m); spark(x, 1.2, z, 8, pmW, 5); wisps(x, 1, z, 10, q.c, 5, 7);
  }
  function killFoe(f) {
    const i = foes.indexOf(f); if (i < 0) return; foes.splice(i, 1); sc.remove(f.m, f.bar.sp); f.bar.tx.dispose(); f.bar.sp.material.dispose(); tele.forEach(q => { if (q.f === f) q.life = 0; });
    koFx(f); ripple(f.x, f.z); sfx('kill'); kills++; cmb = cmbT > 0 ? cmb + 1 : 1; cmbT = 2.2; popup(cmb > 1 ? 'KO ×' + cmb : 'KO', f.x, 3.4, f.z, ['#ff9ad5', '#ffd166', '#ff9f45', '#ff5d73'][Math.min(cmb, 4) - 1]); upd();
    const r = Math.random(); addItem(r < .7 ? 'coin' : r < .9 ? 'gem' : S.lives < 5 ? 'heart' : 'coin', f.x, f.z);
  }
  function killEb(i) { const b = eb[i]; sc.remove(b.m); burst(b.x, 1.3, b.z, 6, 3); eb.splice(i, 1); }

  // ----- serangan pemain -----
  function shoot(x, z, a, spd, dmg, kind, life = 1.6) {
    const m = new T.Group(), BA = Math.PI / 2; m.position.set(x, wy, z); m.rotation.y = a;
    if (kind === 'bolt') { put(m, gS, pmW, 0, 0, .05, .08, .08, .5); put(m, gS, pmB, 0, 0, 0, .17, .17, .85); put(m, gCone, tlB, 0, 0, -1, .17, 1.8, .17).rotation.x = -BA; m.add(glow(0x7df9ff, 1.9, .9)); }
    else if (kind === 'pellet') { put(m, gS, pmP, 0, 0, 0, .12, .12, .22); put(m, gCone, tlP, 0, 0, -.4, .09, .8, .09).rotation.x = -BA; m.add(glow(0xffb347, 1, .8)); }
    else {
      const body = M(0xdfe6ff, .1, .5), red = M(0xff4d6d, .5, .2); cy3(body, 0, 0, 0, .14, .75, .14).rotation.x = BA; put(m, gCone, red, 0, 0, .52, .14, .34, .14).rotation.x = BA;
      for (let k = 0; k < 4; k++) { const f = put(m, gBox, red, 0, 0, -.28, .03, .3, .22); f.rotation.z = 0; f.position.set(Math.cos(k * BA) * .16, Math.sin(k * BA) * .16, -.28); f.rotation.z = k * BA; f.scale.set(.03, .3, .22); f.rotation.order = 'ZXY'; }
      const fl = put(m, gCone, tlR, 0, 0, -.75, .17, 1.1, .17); fl.rotation.x = -BA; m.userData.fl = fl; m.add(glow(0xffa030, 2.2, .9));
    }
    sc.add(m); pb.push({ m, x, z, vx: Math.sin(a) * spd, vz: Math.cos(a) * spd, dmg, kind, life });
  }
  function boom(x, z, r, dmg) {
    flash(x, 1.2, z, 0xffe0a0, r * 3.4); wave(x, .2, z, r * 1.1, 0xffc060); wave(x, .5, z, r * .7, 0xffffff); spark(x, .8, z, 18, fxM[0], 9); for (let i = 0; i < 7; i++) smoke(x + rnd(-1, 1), rnd(.5, 1.5), z + rnd(-1, 1), rnd(.5, 1.1));
    const mt = new T.MeshBasicMaterial({ color: 0xffa030, transparent: true, opacity: .8, blending: T.AdditiveBlending, depthWrite: false }), m = new T.Mesh(gS, mt); m.position.set(x, 1, z); fxMesh(m, mt, 's', r);
    burst(x, 1, z, 28, 7); ripple(x, z); shake = Math.max(shake, .5); pulse = .8; sfx('boom');
    foes.slice().forEach(f => { const d = Math.hypot(f.x - x, f.z - z); if (d < r + EN[f.type].r) dmgFoe(f, Math.max(1, Math.round(dmg * (1 - d / (r + 2)) + .5)), (f.x - x) / (d + .1), (f.z - z) / (d + .1)); });
    for (let j = eb.length - 1; j >= 0; j--) if (Math.hypot(eb[j].x - x, eb[j].z - z) < r) killEb(j);
  }
  function beam(ox, oz, a, L, col, w, z0 = wy) {
    const mt = new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false }), m = new T.Mesh(gBox, mt), [fx_, fz_] = fwd(a);
    m.position.set(ox + fx_ * L / 2, z0, oz + fz_ * L / 2); m.scale.set(w, w, L); m.rotation.y = a; fxMesh(m, mt, 'b', w);
    const mt2 = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false }), m2 = new T.Mesh(gBox, mt2); m2.position.copy(m.position); m2.scale.set(w * .4, w * .4, L); m2.rotation.y = a; fxMesh(m2, mt2, 'b', w * .4);
  }
  function laser(ox, oz, a) {
    const [fx_, fz_] = fwd(a), L = 24;
    foes.slice().forEach(f => { const rx = f.x - ox, rz = f.z - oz, al = rx * fx_ + rz * fz_, pe = Math.abs(rx * fz_ - rz * fx_); if (al > 0 && al < L && pe < EN[f.type].r + .5) dmgFoe(f, 2, fx_, fz_); });
    for (let j = eb.length - 1; j >= 0; j--) { const rx = eb[j].x - ox, rz = eb[j].z - oz; if (rx * fx_ + rz * fz_ > 0 && Math.abs(rx * fz_ - rz * fx_) < .7) killEb(j); }
    beam(ox, oz, a, L, 0xff5dd8, .42); spark(ox + fx_ * 2, wy, oz + fz_ * 2, 8, fwM[1], 4); flash(ox, wy, oz, 0xffa0f0, 3.6);
    for (let k = 1; k <= 6; k++) wave(ox + fx_ * k * L / 6, wy, oz + fz_ * k * L / 6, .55 + k * .05, k % 2 ? 0xff9af0 : 0xffffff, a);
    foes.forEach(f => { const rx = f.x - ox, rz = f.z - oz; if (rx * fx_ + rz * fz_ > 0 && Math.abs(rx * fz_ - rz * fx_) < EN[f.type].r + .5) flash(f.x, 1.2 + EN[f.type].air, f.z, 0xff5dd8, 3.4); });
  }
  function slash(a) {
    swing = .28; const px = P.position.x, pz = P.position.z, g = new T.Group(), d = [];
    [[1.1, 3.5, .85, 0xbff4ff], [2.7, 3.8, .95, 0xffffff], [.7, 1.8, .4, 0x38e1ff]].forEach(([r0, r1, o, c]) => { const mt = new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }), geo = new T.RingGeometry(r0, r1, 28, 1, -1.15, 2.3), m = new T.Mesh(geo, mt); mt.userData.o = o; m.rotation.x = -Math.PI / 2; g.add(m); d.push(mt, geo); });
    g.position.set(px, wy - .2, pz); g.rotation.y = a - Math.PI / 2; sc.add(g); fxs.push({ m: g, k: 'z', l: 1, d });
    for (let i = 0; i <= 8; i++) { const an = a + (i / 8 - .5) * 2.3; spark(px + Math.sin(an) * 3.3, wy - .2, pz + Math.cos(an) * 3.3, 2, pmB, 3); } flash(px + Math.sin(a) * 3, wy, pz + Math.cos(a) * 3, 0xbff4ff, 3);
    foes.slice().forEach(f => { const dx = f.x - px, dz = f.z - pz, dd = Math.hypot(dx, dz); if (dd < 3.7 + EN[f.type].r && Math.abs(angd(Math.atan2(dx, dz), a)) < 1.2) { flash(f.x, 1.2, f.z, 0xbff4ff, 3); dmgFoe(f, 2, dx / dd * 2, dz / dd * 2); } });
    for (let j = eb.length - 1; j >= 0; j--) { const dx = eb[j].x - px, dz = eb[j].z - pz; if (Math.hypot(dx, dz) < 3.8 && Math.abs(angd(Math.atan2(dx, dz), a)) < 1.3) { flash(eb[j].x, 1.3, eb[j].z, 0xffffff, 2); killEb(j); } }
  }
  function zap(a) {
    const ox = P.position.x, oz = P.position.z; let left = foes.slice(), target = null, best = 14; const pts = [V(ox + Math.sin(a) * 1.5, wy + .1, oz + Math.cos(a) * 1.5)], hits = [];
    for (const f of left) { const d = Math.hypot(f.x - ox, f.z - oz) - Math.abs(angd(Math.atan2(f.x - ox, f.z - oz), a)) * 2; if (d < best) { best = d; target = f; } }
    for (let k = 0; k < 4 && target; k++) {
      hits.push(target); pts.push(V(target.x, 1.2 + EN[target.type].air, target.z)); const cur = target; left = left.filter(f => f !== cur); let nx = null, nb = 5.5;
      for (const f of left) { const d = Math.hypot(f.x - cur.x, f.z - cur.z); if (d < nb) { nb = d; nx = f; } } target = nx;
    }
    if (!hits.length) pts.push(V(pts[0].x + Math.sin(a) * 7, wy, pts[0].z + Math.cos(a) * 7));
    const mt = new T.MeshBasicMaterial({ color: 0xb48cff, transparent: true, opacity: .95, blending: T.AdditiveBlending, depthWrite: false }), mt2 = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .95, blending: T.AdditiveBlending, depthWrite: false }), g = new T.Group();
    for (let i = 0; i < pts.length - 1; i++) { let p0 = pts[i]; for (let s2 = 1; s2 <= 7; s2++) { const t2 = s2 / 7, p1 = s2 === 7 ? pts[i + 1] : pts[i].clone().lerp(pts[i + 1], t2).add(V(rnd(-.5, .5), rnd(-.4, .4), rnd(-.5, .5))); bar(p0, p1, mt, .2, g); bar(p0, p1, mt2, .07, g); if (s2 < 7 && Math.random() < .4) bar(p1, p1.clone().add(V(rnd(-1, 1), rnd(-.6, .6), rnd(-1, 1))), mt, .07, g); p0 = p1; } }
    sc.add(g); fxs.push({ m: g, k: 'l', l: 1, s0: 1, d: [mt, mt2] }); flash(pts[0].x, pts[0].y, pts[0].z, 0xc9a7ff, 2.8);
    hits.forEach((f, i) => { dmgFoe(f, i ? 1 : 2, 0, 0); spark(f.x, 1.3, f.z, 8, fwM[3], 4); flash(f.x, 1.3 + EN[f.type].air, f.z, 0xd9c2ff, 3.2); wave(f.x, .2, f.z, 1.4, 0xb48cff); });
  }
  function flash(x, y, z, c, size) { const g = glow(c, size, .95); g.position.set(x, y, z); sc.add(g); fxs.push({ m: g, k: 'g', l: 1, s0: size, d: [g.material] }); }
  function smoke(x, y, z, size, c = 0x666677) { const mt = new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .5, depthWrite: false }), m = new T.Mesh(gS, mt); m.position.set(x, y, z); m.scale.setScalar(size); sc.add(m); fxs.push({ m, k: 'sm', l: 1, s0: size, d: [mt] }); }
  function wave(x, y, z, r, c, ry) { const mt = new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }), m = new T.Mesh(gRingT, mt); m.position.set(x, y, z); if (ry === undefined) m.rotation.x = -Math.PI / 2; else m.rotation.y = ry; fxs.push({ m, k: 'w', l: 1, s0: r, d: [mt] }); sc.add(m); }
  const gCase = new T.BoxGeometry(.05, .05, .15), mCase = new T.MeshBasicMaterial({ color: 0xffc94d });
  function eject(a, n) { const rx = Math.cos(a), rz = -Math.sin(a); for (let i = 0; i < n; i++) { const m = new T.Mesh(gCase, mCase); m.position.set(P.position.x + Math.sin(a) * .6 + rx * .25, wy, P.position.z + Math.cos(a) * .6 + rz * .25); m.rotation.y = a; sc.add(m); fxs.push({ m, k: 'p', vx: rx * rnd(2, 3.6), vy: rnd(3, 5), vz: rz * rnd(2, 3.6), l: 1 }); } }
  function attack() {
    const wn = weapons[wi], A_ = wn && ammo(wn); if (!wn || wcd > 0 || over || paused || (WP[wn].mag && A_.r > 0)) return false;
    const a = aimA, [fx_, fz_] = fwd(a), mz = (wHold.children[0] ? wHold.children[0].userData.mz : 1) + .9, ox = P.position.x + fx_ * mz, oz = P.position.z + fz_ * mz;
    wcd = WP[wn].cd; recoil = 1; faceHold = .35; face = a;
    if (WP[wn].mag && --A_.n <= 0) { A_.r = WP[wn].rl; sfx('reload'); }
    if (wn === 'blaster') { shoot(ox, oz, a, 24, 1, 'bolt'); eject(a, 1); }
    else if (wn === 'shotgun') { for (let i = -2; i <= 2; i++) shoot(ox, oz, a + i * .15 + rnd(-.04, .04), 18, 1, 'pellet', .55); eject(a, 2); spark(ox, wy, oz, 8, pmP, 6); }
    else if (wn === 'launcher') { shoot(ox, oz, a, 12, 3, 'rocket', 2.2); flash(P.position.x - fx_ * .9, wy, P.position.z - fz_ * .9, 0xff9a40, 3.2); for (let i = 0; i < 4; i++) smoke(P.position.x - fx_ * rnd(.8, 1.6), wy, P.position.z - fz_ * rnd(.8, 1.6), rnd(.3, .5)); }
    else if (wn === 'laser') laser(ox, oz, a); else if (wn === 'sword') slash(a); else zap(a);
    if (wn !== 'sword') { muz = .09; flash(ox, wy, oz, WCOLX[wn], wn === 'launcher' ? 3.4 : 2.4); }
    sfx(WP[wn].sfx); return true;
  }
  function updPb(dt) {
    for (let i = pb.length - 1; i >= 0; i--) {
      const b = pb[i]; b.x += b.vx * dt; b.z += b.vz * dt; b.life -= dt; b.m.position.x = b.x; b.m.position.z = b.z;
      if (b.kind === 'rocket') {
        const fl = b.m.userData.fl; fl.scale.y = .8 + Math.random() * .6; if (Math.random() < .8) smoke(b.x - b.vx * .05, b.m.position.y, b.z - b.vz * .05, rnd(.18, .3));
        const m = new T.Mesh(gP, trR); m.position.set(b.x - b.vx * .04 + rnd(-.1, .1), b.m.position.y + rnd(-.1, .1), b.z - b.vz * .04 + rnd(-.1, .1)); sc.add(m); fxs.push({ m, k: 'tr', l: .8 });
      } else if (b.kind === 'bolt' || b.kind === 'pellet') { const m = new T.Mesh(gP, b.kind === 'bolt' ? trB : trR); m.position.set(b.x, b.m.position.y, b.z); m.scale.setScalar(b.kind === 'bolt' ? 1 : .6); sc.add(m); fxs.push({ m, k: 'tr', l: .7 }); }
      let kill = b.life <= 0 || Math.hypot(b.x, b.z) > R + 3, hf = null;
      if (!kill) for (const f of foes) if (Math.hypot(f.x - b.x, f.z - b.z) < EN[f.type].r + .35) { hf = f; kill = true; break; }
      if (!kill) for (let j = eb.length - 1; j >= 0; j--) if (eb[j].k === 'orb' && Math.hypot(eb[j].x - b.x, eb[j].z - b.z) < .85) { killEb(j); kill = true; break; }
      if (kill) { if (b.kind === 'rocket') boom(b.x, b.z, 3.2, b.dmg); else { if (hf) { flash(b.x, b.m.position.y, b.z, b.kind === 'bolt' ? 0x7df9ff : 0xffb347, 1.8); spark(b.x, b.m.position.y, b.z, 5, b.kind === 'bolt' ? pmB : pmP, 4); dmgFoe(hf, b.dmg, b.vx / 25, b.vz / 25); } } sc.remove(b.m); pb.splice(i, 1); }
    }
  }

  // ----- telegraf serangan musuh (penanda terlihat, bisa dihindari) -----
  function teleCircle(x, z, r, dur, f) {
    const g = new T.Group(), m1 = tm(.18), m2 = tm(.5), m3 = tm(.9), base = mesh(gDisc, m1), fill = mesh(gDisc, m2), rg = mesh(gRingT, m3);
    [base, fill, rg].forEach(o => { o.rotation.x = -Math.PI / 2; g.add(o); }); base.scale.setScalar(r); rg.scale.setScalar(r); fill.scale.setScalar(.01); g.position.set(x, .1, z); sc.add(g); tele.push({ k: 'c', g, fill, f, r, life: dur, max: dur, mats: [m1, m2, m3] });
  }
  function teleLine(f, len, dur) {
    const g = new T.Group(), m1 = tm(.3), m2 = tm(.8), a = mesh(gBox, m1, 0, 0, len / 2), b = mesh(gBox, m2, 0, .01, len / 2); a.scale.set(.9, .02, len); b.scale.set(.14, .02, len); g.add(a, b);
    for (let k = 3; k < len; k += 3) { const c = mesh(gBox, m2, 0, .01, k); c.scale.set(.5, .02, .12); g.add(c); }
    sc.add(g); tele.push({ k: 'l', g, f, life: dur, max: dur, mats: [m1, m2] });
  }
  function teleMark(x, z, dur, f) {
    const g = new T.Group(), m1 = tm(.9), rg = mesh(gRingT, m1); rg.rotation.x = -Math.PI / 2; rg.scale.setScalar(1.3); g.add(rg);
    for (let k = 0; k < 2; k++) { const c = mesh(gBox, m1, 0, 0, 0); c.scale.set(.12, .02, 3); c.rotation.y = k * 1.571; g.add(c); } g.position.set(x, .12, z); sc.add(g); tele.push({ k: 'm', g, f, life: dur, max: dur, mats: [m1] });
  }
  function updTele(dt) {
    for (let i = tele.length - 1; i >= 0; i--) {
      const q = tele[i]; q.life -= dt; const p = 1 - Math.max(q.life, 0) / q.max, fl = .55 + Math.sin(tt * 26) * .25 * (.5 + p);
      if (q.k === 'c') { q.fill.scale.setScalar(Math.max(.01, q.r * p)); q.mats[0].opacity = .15 + .12 * fl; q.mats[2].opacity = fl; }
      else if (q.k === 'l') { q.g.position.set(q.f.x, .14, q.f.z); q.g.rotation.y = q.f.lockA; q.mats[0].opacity = .2 + .45 * p; q.mats[1].opacity = fl; }
      else { q.g.rotation.y += dt * 3; q.g.scale.setScalar(1 + (1 - p) * .5); q.mats[0].opacity = fl; }
      if (q.life <= 0 || (q.f && foes.indexOf(q.f) < 0)) { sc.remove(q.g); q.mats.forEach(m => m.dispose()); tele.splice(i, 1); }
    }
  }
  function ebBolt(f, a) { const x = f.x + Math.sin(a) * 1.7, z = f.z + Math.cos(a) * 1.7, m = new T.Group(); put(m, gS, pmE, 0, 0, 0, .2, .2, .9); m.add(glow(0xff5d73, 1.9, .9)); m.position.set(x, 1.3, z); sc.add(m); eb.push({ m, k: 'bolt', x, z, vx: Math.sin(a) * 15, vz: Math.cos(a) * 15, life: 2.2 }); }
  function ebOrb(f, a) { const x = f.x + Math.sin(a) * 1.2, z = f.z + Math.cos(a) * 1.2, m = new T.Group(); put(m, gS, pmO, 0, 0, 0, .32); m.add(glow(0xb48cff, 2.6, .9)); m.position.set(x, 1.8, z); sc.add(m); eb.push({ m, k: 'orb', x, z, vx: Math.sin(a) * 3.8, vz: Math.cos(a) * 3.8, life: 6 }); }
  function updEb(dt) {
    for (let i = eb.length - 1; i >= 0; i--) {
      const b = eb[i]; b.life -= dt;
      if (b.k === 'orb') {
        const want = Math.atan2(P.position.x - b.x, P.position.z - b.z), cur = Math.atan2(b.vx, b.vz), turn = Math.max(-1.7 * dt, Math.min(1.7 * dt, angd(want, cur))), na = cur + turn; b.vx = Math.sin(na) * 3.8; b.vz = Math.cos(na) * 3.8;
        if (Math.random() < .4) { const m = new T.Mesh(gP, fwM[3]); m.position.set(b.x, 1.6, b.z); sc.add(m); fxs.push({ m, k: 'p', vx: 0, vy: 0, vz: 0, l: .5 }); }
      }
      b.x += b.vx * dt; b.z += b.vz * dt; b.m.position.set(b.x, b.k === 'orb' ? 1.6 + Math.sin(tt * 6 + i) * .15 : 1.3, b.z); b.m.rotation.y = Math.atan2(b.vx, b.vz);
      if (Math.hypot(b.x - P.position.x, b.z - P.position.z) < .8 && inv <= 0 && dashT <= 0 && !over) { hurt(b.x - b.vx, b.z - b.vz); killEb(i); continue; }
      if (b.life <= 0 || Math.hypot(b.x, b.z) > R + 4) killEb(i);
    }
  }
  function slam(f) {
    ripple(f.lx, f.lz); const mt = new T.MeshBasicMaterial({ color: 0xff8a3a, transparent: true, opacity: .7, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }), m = new T.Mesh(gRingT, mt);
    m.rotation.x = -Math.PI / 2; m.position.set(f.lx, .15, f.lz); m.scale.setScalar(3.4); fxMesh(m, mt, 'r2', 3.4); burst(f.lx, .5, f.lz, 24, 6); shake = Math.max(shake, .8); sfx('boom');
    if (Math.hypot(P.position.x - f.lx, P.position.z - f.lz) < 3.4 && py < .7) hurt(f.lx, f.lz);
  }

  // ----- AI musuh: telegraf -> serang -> jeda; gerak halus (tanpa getar) -----
  function updFoes(dt) {
    for (const f of foes) {
      const e = EN[f.type], m = f.m, U = m.userData, s = U.body, dx = P.position.x - f.x, dz = P.position.z - f.z, d = Math.hypot(dx, dz) || .001, ux = dx / d, uz = dz / d, toP = Math.atan2(ux, uz);
      f.tm -= dt; f.cd -= dt; f.flash = Math.max(0, f.flash - dt); f.sc = Math.min(1, f.sc + dt * 3.5);
      let wx = 0, wz = 0, sp = e.spd, prog = 0;
      if (f.type === 'enemy') {
        if (f.st === 'move') { if (d > e.r + .6) { wx = ux; wz = uz; } if (f.cd <= 0 && d < 11 && d > 3) { f.st = 'tele'; f.tm = .85; f.lockA = toP; teleLine(f, 12, .85); sfx('warn'); } }
        else if (f.st === 'tele') { sp = 0; if (f.tm > .35) f.lockA = toP; prog = 1 - f.tm / .85; if (f.tm <= 0) { f.st = 'atk'; f.tm = .5; sfx('dash'); } }
        else { wx = Math.sin(f.lockA); wz = Math.cos(f.lockA); sp = e.spd * 4.4; if (f.tm <= 0) { f.st = 'move'; f.cd = rnd(3.5, 5.5); } }
        if (d < e.r + .55 && py < .9) hurt(f.x, f.z);
      } else if (f.type === 'golem') {
        if (f.st === 'move') { if (d > e.r + 1) { wx = ux; wz = uz; } if (d < 8.5 && f.cd <= 0) { f.st = 'tele'; f.tm = 1.25; f.lx = P.position.x; f.lz = P.position.z; teleCircle(f.lx, f.lz, 3.4, 1.25, f); sfx('warn'); } }
        else if (f.st === 'tele') { sp = 0; prog = 1 - f.tm / 1.25; if (f.tm <= 0) { slam(f); f.st = 'rest'; f.tm = 1; } }
        else { sp = 0; prog = -1; if (f.tm <= 0) { f.st = 'move'; f.cd = rnd(2.5, 4); } }
      } else if (f.type === 'shooter') {
        if (f.st === 'move') { if (d < 6) { wx = -ux; wz = -uz; } else if (d > 10) { wx = ux; wz = uz; } else { wx = -uz * .6; wz = ux * .6; } if (f.cd <= 0 && d < 15) { f.st = 'tele'; f.tm = .95; teleLine(f, 24, .95); sfx('warn'); } }
        else { sp = 0; if (f.tm > .4) f.lockA = toP; prog = 1 - f.tm / .95; if (f.tm <= 0) { ebBolt(f, f.lockA); sfx('shoot2'); U.muzT = .12; f.st = 'move'; f.cd = rnd(2.2, 3.2); } }
      } else if (f.type === 'bat') {
        f.orb += dt * 1.1;
        if (f.st === 'move') { const tx = P.position.x + Math.cos(f.orb) * 6.5, tz = P.position.z + Math.sin(f.orb) * 6.5, ddx = tx - f.x, ddz = tz - f.z, dd = Math.hypot(ddx, ddz) || 1; wx = ddx / dd; wz = ddz / dd; sp = e.spd * Math.min(1, dd / 2 + .3); if (f.cd <= 0) { f.st = 'tele'; f.tm = 1; f.lx = P.position.x; f.lz = P.position.z; teleMark(f.lx, f.lz, 1, f); sfx('warn'); } }
        else if (f.st === 'tele') { sp = 0; prog = 1 - f.tm / 1; if (f.tm <= 0) { f.st = 'atk'; f.tm = 1.2; } }
        else if (f.st === 'atk') { const ddx = f.lx - f.x, ddz = f.lz - f.z, dd = Math.hypot(ddx, ddz); if (dd > .7 && f.tm > 0) { wx = ddx / dd; wz = ddz / dd; sp = 15; } else { f.st = 'rest'; f.tm = .9; } if (d < e.r + .6) hurt(f.x, f.z); }
        else { sp = 0; if (f.tm <= 0) { f.st = 'move'; f.cd = rnd(3, 5); } }
        f.hy = f.st === 'atk' ? .9 : f.st === 'tele' ? 3 : 2.2 + Math.sin(tt * 3 + f.ph) * .3;
      } else if (f.type === 'drone') {
        f.orb += dt * .5;
        if (f.st === 'move') { const tx = P.position.x + Math.cos(f.orb) * 7.5, tz = P.position.z + Math.sin(f.orb) * 7.5, ddx = tx - f.x, ddz = tz - f.z, dd = Math.hypot(ddx, ddz) || 1; wx = ddx / dd; wz = ddz / dd; sp = e.spd * Math.min(1, dd / 2); if (f.cd <= 0 && d < 16) { f.st = 'tele'; f.tm = 1; teleLine(f, 26, 1); sfx('warn'); } }
        else { sp = 0; if (f.tm > .4) f.lockA = toP; prog = 1 - f.tm / 1; if (f.tm <= 0) { const [bx, bz] = fwd(f.lockA); beam(f.x, f.z, f.lockA, 26, 0xff3b3b, .5, 2.3); sfx('laser'); const rx = P.position.x - f.x, rz = P.position.z - f.z; if (rx * bx + rz * bz > 0 && Math.abs(rx * bz - rz * bx) < .85) hurt(f.x, f.z); f.st = 'move'; f.cd = rnd(2.8, 4); } }
        f.hy = 2.3 + Math.sin(tt * 2 + f.ph) * .25;
      } else {
        if (f.st === 'move') { if (d > 7) { wx = ux; wz = uz; } else if (d < 4.5) { wx = -ux; wz = -uz; } else { wx = -uz * .5; wz = ux * .5; } if (f.cd <= 0 && d < 14) { f.st = 'tele'; f.tm = .9; sfx('warn'); } }
        else { sp = .3; prog = 1 - f.tm / .9; if (f.tm <= 0) { const n = f.hp >= 3 ? 2 : 1; for (let k = 0; k < n; k++) ebOrb(f, toP + (k - (n - 1) / 2) * .55); sfx('zap'); f.st = 'move'; f.cd = rnd(3.2, 4.4); } }
        f.hy = 2 + Math.sin(tt * 1.7 + f.ph) * .35;
      }
      let tvx = wx * sp, tvz = wz * sp;
      for (const o of foes) if (o !== f) { const sx = f.x - o.x, sz = f.z - o.z, sd = Math.hypot(sx, sz); if (sd < 1.8 && sd > .001) { tvx += sx / sd * 1.4; tvz += sz / sd * 1.4; } }
      f.vx += (tvx - f.vx) * Math.min(1, dt * 5); f.vz += (tvz - f.vz) * Math.min(1, dt * 5); f.x += f.vx * dt; f.z += f.vz * dt;
      const rd2 = Math.hypot(f.x, f.z); if (rd2 > R - .6) { f.x *= (R - .6) / rd2; f.z *= (R - .6) / rd2; }
      m.position.set(f.x, 0, f.z); m.scale.setScalar(f.sc * (1 + f.flash * 1.2));
      const spd = Math.hypot(f.vx, f.vz), face_ = f.type === 'enemy' && f.st === 'atk' ? f.lockA : f.type === 'bat' && spd > 1 ? Math.atan2(f.vx, f.vz) : toP;
      f.ang += angd(face_, f.ang) * Math.min(1, dt * 7); s.rotation.y = f.ang;
      if (f.type === 'enemy') { U.spikes.rotation.x += dt * (1.5 + prog * 10); U.spikes.rotation.z += dt * 1.2; s.position.y = 1 + Math.abs(Math.sin(tt * 5 + f.ph)) * .2 * Math.min(1, spd); }
      else if (f.type === 'golem') { const up = f.st === 'tele' ? -2.8 * prog : f.st === 'rest' ? -2.8 * Math.max(0, (f.tm - .7) / .3) : -.15 + Math.sin(tt * 3 + f.ph) * .1 * Math.min(1, spd); U.aL.rotation.x += (up - U.aL.rotation.x) * Math.min(1, dt * 14); U.aR.rotation.x = U.aL.rotation.x; s.rotation.z = Math.sin(tt * 3) * .04 * Math.min(1, spd); U.glow.material.opacity = .25 + Math.max(prog, 0) * .5; }
      else if (f.type === 'shooter') { U.dish.rotation.y += dt * 4; f.tga += angd(f.st === 'move' ? toP : f.lockA, f.tga) * Math.min(1, dt * 8); U.tg.rotation.y = f.tga - s.rotation.y; U.muzT = (U.muzT || 0) - dt; U.muz.material.opacity = U.muzT > 0 ? .9 : 0; U.lamp.scale.setScalar(.07 * (1 + (Math.sin(tt * 8) > 0 ? .6 : 0) + prog)); }
      else if (f.type === 'bat') { s.position.y += (f.hy - s.position.y) * Math.min(1, dt * 8); const fl = f.st === 'rest' ? 5 : 14; U.wings[0].rotation.z = Math.sin(tt * fl + f.ph) * .75 - .1; U.wings[1].rotation.z = -Math.sin(tt * fl + f.ph) * .75 + .1; s.rotation.x = f.st === 'atk' ? .7 : 0; U.glow.material.opacity = .3 + prog * .5; }
      else if (f.type === 'drone') { s.position.y += (f.hy - s.position.y) * Math.min(1, dt * 6); U.rotors.forEach(r => r.rotation.y += dt * 40); s.rotation.z += (-f.vx * .04 - s.rotation.z) * .1; U.glow.material.opacity = .4 + prog * .6; }
      else { s.position.y += (f.hy - s.position.y) * Math.min(1, dt * 6); U.tail.forEach((c, i) => c.position.y = -.75 + Math.sin(tt * 4 + i) * .12); s.rotation.z = Math.sin(tt * 1.5 + f.ph) * .08; U.glow.material.opacity = .45 + prog * .5; U.glow.scale.setScalar(4 + prog * 2); }
      f.bar.sp.visible = f.hp < f.max; f.bar.sp.position.set(f.x, e.air ? s.position.y + 1.7 : U.bh, f.z);
    }
  }
  function updItems(dt) {
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i], m = it.m, s = m.userData.spin; m.scale.setScalar(Math.min(1, m.scale.x + dt * 4));
      const tx = P.position.x - m.position.x, tz = P.position.z - m.position.z, dd = Math.hypot(tx, tz);
      if (dd < 3.4 && dd > .01) { const k = 7 * (1 - dd / 3.8) * dt / dd; m.position.x += tx * k; m.position.z += tz * k; }
      s.rotation.y += dt * 3; s.position.y = 1 + Math.sin(tt * 3 + i) * .15;
      if (dd < 1.1 && py < 1.8) {
        items.splice(i, 1); fxs.push({ m, k: 'up', l: 1 }); pickFx(it.type, m.position.x, m.position.z); pulse = 1; emote('happy', 1);
        if (it.type === 'heart') { S.lives = Math.min(5, S.lives + 1); upd(); popup('+♥', P.position.x, 3.4 + py, P.position.z, '#ff7aa8'); sfx('heart'); }
        else { sfx(it.type === 'gem' ? 'gem' : 'coin'); exec((C.scripts || {}).collect, gen, 'collect'); }
      }
    }
  }

  // ---------- HUD, layar menang, blok ----------
  const BOT = '<svg viewBox="0 0 32 32"><path d="M16 8V4"/><circle class="qa" cx="16" cy="3.5" r="2.2"/><rect x="5" y="8.5" width="22" height="17" rx="6.5"/><circle class="qe" cx="12" cy="16.5" r="2.4"/><circle class="qe" cx="20" cy="16.5" r="2.4"/><path d="M12.5 21.5h7M2 15v5M30 15v5"/></svg>';
  const STAR = '<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>';
  const TROPHY = '<svg class="trophy" viewBox="0 0 64 64"><defs><linearGradient id="gld" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a0"/><stop offset=".5" stop-color="#ffc83d"/><stop offset="1" stop-color="#e08a00"/></linearGradient></defs><path d="M20 8h24v14a12 12 0 01-24 0z" fill="url(#gld)"/><path d="M20 12H8v4a10 10 0 0010 10M44 12h12v4a10 10 0 01-10 10" fill="none" stroke="url(#gld)" stroke-width="4" stroke-linecap="round"/><path d="M28 34h8v10h-8z" fill="url(#gld)"/><path d="M22 44h20l2 8H20z" fill="url(#gld)"/><rect x="18" y="52" width="28" height="6" rx="2" fill="#b86e00"/><path d="M26 13l3 8 5-1" stroke="#fff" stroke-opacity=".75" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>';
  const CROWN = '<svg class="crown" viewBox="0 0 24 24"><path d="M3 18l-1-11 6 5 4-8 4 8 6-5-1 11z" fill="#ffd166" stroke="#e08a00" stroke-width="1.2" stroke-linejoin="round"/></svg>';
  const RAIN = '<svg class="rain" viewBox="0 0 120 64"><path d="M6 60a54 54 0 01108 0" stroke="#ff5d73"/><path d="M14 60a46 46 0 0192 0" stroke="#ffb347"/><path d="M22 60a38 38 0 0176 0" stroke="#ffe066"/><path d="M30 60a30 30 0 0160 0" stroke="#5dff9a"/><path d="M38 60a22 22 0 0144 0" stroke="#5dc8ff"/><path d="M46 60a14 14 0 0128 0" stroke="#b48cff"/></svg>';
  const STARS = n => '<div class="wstars">' + [1, 2, 3].map(i => '<i class="' + (i <= n ? 'on' : '') + '" style="--d:' + (i * .25 + .5) + 's">' + STAR + '</i>').join('') + '</div>';
  const SPK = Array.from({ length: 8 }, (_, i) => '<i class="sp" style="--x:' + [5, 93, 14, 85, 26, 72, 40, 60][i] + '%;--y:' + [12, 18, 72, 80, 6, 90, 92, 8][i] + '%;--d:' + i * .37 + 's">\u2726</i>').join('');
  const TTL = s => { let i = 0; return '<div class="wt">' + SPK + '<h2>' + s.split(' ').map(w => '<span class="wd">' + [...w].map(c => '<span style="--i:' + i++ + '">' + c + '</span>').join('') + '</span>').join(' ') + '</h2></div>'; };
  function winMarkup(st, stars, btn) {
    const sc_ = '<div class="wsc"><span class="c1"><small>' + t('p.final') + '</small><b>' + S.score + '</b></span><span class="c2"><small>KO</small><b>' + kills + '</b></span></div>', b = btn ? '<button class="btn">' + t('p.again') + '</button>' : '', h = TTL(t('p.win'));
    if (st === 'trophy') return '<div class="w w-trophy"><div class="rays"></div>' + TROPHY + h + STARS(stars) + sc_ + b + '<div class="cf">' + Array.from({ length: 26 }, (_, i) => '<s style="--x:' + i * 3.9 + '%;--d:' + (i % 7) * .3 + 's;--c:' + ['#ffd166', '#ff5d73', '#7df9ff', '#b48cff', '#7aff9a'][i % 5] + '"></s>').join('') + '</div></div>';
    if (st === 'fireworks') return '<div class="w w-fire">' + h + STARS(stars) + sc_ + b + '</div>';
    if (st === 'podium') return '<div class="w w-podium">' + h + '<div class="pod"><div class="s2"><span>2</span></div><div class="s1">' + CROWN + '<span>1</span></div><div class="s3"><span>3</span></div></div>' + STARS(stars) + sc_ + b + '</div>';
    if (st === 'rainbow') return '<div class="w w-rain">' + RAIN + h + STARS(stars) + sc_ + b + '</div>';
    return '<div class="w w-classic">' + h + STARS(stars) + sc_ + b + '</div>';
  }
  const HEART = '<svg viewBox="0 0 24 24"><path d="M12 21s-8.5-5.4-8.5-11.2A4.8 4.8 0 0112 7a4.8 4.8 0 018.5 2.8C20.5 15.6 12 21 12 21z"/></svg>';
  const AIMI = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="1.6"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>';
  const hset = (e, k, html, cls) => { if (e.dataset.k === k) return; const first = e.dataset.k === undefined; e.dataset.k = k; e.innerHTML = html; if (cls && !first) { e.classList.remove('bump', 'hurt', 'heal'); void e.offsetWidth; e.classList.add(cls); } };
  const upd = () => {
    const g = S.goal, pc = g ? Math.min(100, S.score / g * 100) : 0, n = Math.min(Math.max(S.mx = Math.max(S.mx || 3, S.lives), 3), 9);
    hset(hud[0], S.score + '/' + g, '<i class="qh-ic">' + STAR + '</i><div class="qh-tx"><span class="qh-num"><em>' + S.score + '</em>' + (g ? '<small>/ ' + g + '</small>' : '') + '</span>' + (g ? '<div class="qh-bar"><div style="width:' + pc + '%"></div></div>' : '') + '</div>', S.score > pSc ? 'bump' : '');
    hset(hud[1], '' + kills, '<i class="qh-ic">' + AIMI + '</i><div class="qh-tx"><span class="qh-num"><em>' + kills + '</em></span><span class="qh-lb">KO</span></div>', kills ? 'bump' : '');
    hud[2].classList.toggle('low', S.lives === 1); hud[2].style.setProperty('--n', n);
    hset(hud[2], S.lives + '/' + n, Array.from({ length: n }, (_, i) => '<i class="qh-h' + (i < S.lives ? ' on' : '') + '" style="--i:' + i + '">' + HEART + '</i>').join(''), S.lives < pLv ? 'hurt' : S.lives > pLv ? 'heal' : '');
    pSc = S.score; pLv = S.lives; drawWc();
  };
  function drawWc() {
    const e = wcEl || (wcEl = $('.qw')), wn = weapons[wi]; e.classList.toggle('on', !!wn); if (!wn) { e.dataset.k = ''; return; }
    const W = WP[wn], a = ammo(wn), m = W.mag, rl = a.r > 0, lit = rl ? Math.floor((1 - a.r / W.rl) * m) : a.n, k = wn + '|' + lit + '|' + rl + '|' + weapons.join() + '|' + wi + '|' + aimMode + '|' + document.documentElement.lang;
    if (e.dataset.k !== k) {
      e.dataset.k = k; e.dataset.w = wn; e.style.setProperty('--c', WCOL[wn]);
      e.innerHTML = '<div class="qw-h"><i class="qw-i">' + WIC[wn] + '</i><div class="qw-n"><b>' + t('w.' + wn) + '</b><span>' + t('am.' + aimMode) + '</span></div><div class="qw-c">' + (m ? (rl ? t('p.reload') : '<em>' + a.n + '</em>/' + m) : '∞') + '</div></div>' +
        '<div class="qw-p' + (m ? (rl ? ' rl' : '') : ' inf') + '">' + (m ? Array.from({ length: m }, (_, i) => '<i class="' + (i < lit ? 'on' : '') + '"></i>').join('') : '<i class="on"></i>') + '</div>' +
        (weapons.length > 1 ? '<div class="qw-t">' + weapons.map((w, i) => '<i class="' + (i === wi ? 'on' : '') + '" style="--c:' + WCOL[w] + '">' + WIC[w] + '</i>').join('') + '</div>' : '') + '<div class="qw-b"><div></div></div>';
    }
    e.style.setProperty('--cd', Math.max(0, Math.min(1, 1 - wcd / W.cd)));
  }
  function showFin(h, p, btn, fn) {
    const f = $('.fin'); f.innerHTML = '<div class="w w-classic"><h2></h2><p></p>' + (btn ? '<button class="btn"></button>' : '') + '</div>'; f.dataset.style = 'classic';
    f.querySelector('h2').textContent = h; f.querySelector('p').textContent = p || '';
    if (btn) { const b = f.querySelector('button'); b.textContent = btn; b.onclick = fn; }
    f.classList.add('on');
  }
  function clearBattle() { pb.forEach(b => sc.remove(b.m)); pb.length = 0; eb.forEach(b => sc.remove(b.m)); eb.length = 0; tele.forEach(q => { sc.remove(q.g); q.mats.forEach(x => x.dispose()); }); tele.length = 0; }
  const check = () => { if (over) return; if (S.lives <= 0) end(false); else if (S.goal > 0 && S.score >= S.goal) end(true); };
  function end(win) {
    over = true; overT = 0; gen++; ex = win ? 'win' : 'lose'; clearBattle();
    const f = $('.fin'), btn = mode === 'play';
    f.innerHTML = win ? winMarkup(winStyle, Math.max(1, Math.min(3, S.lives)), btn) : '<div class="w w-lose"><h2>' + t('p.lose') + '</h2><p>' + t('p.final') + ': <b>' + S.score + '</b> · ' + kills + ' KO</p>' + (btn ? '<button class="btn">' + t('p.again') + '</button>' : '') + '</div>';
    const b = f.querySelector('button'); if (b) b.onclick = reset; f.dataset.style = win ? winStyle : 'lose'; f.classList.add('on');
    sfx(win ? 'win' : 'lose'); if (win) { burst(0, 2, 0, 70, 6); pulse = 1; fwT = 0; }
  }
  function trace(zone, i) { if (mode === 'sim' && zone) opt.onTrace && opt.onTrace(zone, i); }
  const act = {
    say: async b => { const m = $('.msg'); m.textContent = b.v || ''; m.classList.add('on'); await sleep(1100); m.classList.remove('on'); },
    char: async b => setChar(b.v), arena: async b => theme(b.v), floor: async b => floor(b.v),
    weapon: async (b, z) => { if (!WP[b.v]) return; if (!weapons.includes(b.v)) weapons.push(b.v); if (z !== 'start') wi = weapons.indexOf(b.v); applyWeapon(); upd(); },
    aim: async b => { aimMode = b.v; }, winui: async b => { winStyle = b.v; },
    sound: async b => {
      if (mode !== 'play') return;
      const v = String(b.v || ''); if (v.startsWith('sfx:')) return sfx(v.slice(4));
      const a = A(v); if (a && SND.st.sfx) { const au = new Audio(a.url); au.volume = SND.st.vol; au.play().catch(() => {}); }
    },
    score: async b => { const n = +b.v || 0; S.score += n; if (n) popup((n > 0 ? '+' : '') + n, P.position.x, 3.4 + py, P.position.z); upd(); check(); },
    life: async b => { const n = +b.v || 0; S.lives -= n; if (n) popup('♥ −' + n, P.position.x, 3.4 + py, P.position.z, '#ff5d73'); upd(); check(); },
    lives: async b => { S.lives = Math.min(+b.v || 1, 9); upd(); },
    goal: async b => { S.goal = +b.v || 0; upd(); },
    speed: async b => { S.speed = Math.min(Math.max(+b.v || 6, 1), 20); },
    spawn: async b => spawn(b.v, Math.min(+b.w || 1, MAX_ITEMS)),
    wait: async b => sleep(Math.min(+b.v || 1, 10) * 1000),
    effect: async b => {
      if (b.v === 'shake') shake = .9;
      else if (b.v === 'flash') { el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 350); }
      else { burst(P.position.x, 1, P.position.z, 36, 6); ripple(P.position.x, P.position.z); pulse = 1; }
    }
  };
  const exec = async (list, g, zone) => { let i = 0; for (const b of list || []) { if (!alive || g !== gen) return; trace(zone, i++, b); if (act[b.t]) await act[b.t](b, zone); } };

  function ui() {
    el.dataset.mode = mode;
    const [ha] = t('p.simhint').split(' · ');
    $('.hint').innerHTML = mode === 'sim' ? '<i class="qb-bot">' + BOT + '</i><span class="qb-t"><b>' + ha + '</b></span><span class="qb-eq"><i></i><i></i><i></i><i></i></span>' : rules.length ? '' : t('p.nokey');
    $('.keys').innerHTML = rules.map((r, i) => '<span class="kc" data-i="' + i + '"><b>' + lbl(r.k) + '</b><i>' + t('k.' + r.a) + '</i></span>').join(''); ron = '';
    const c = $('.ctl'); c.querySelector('[data-a=pause]').title = t('p.pause'); c.querySelector('[data-a=snd]').title = t('p.sound'); c.querySelector('[data-a=exit]').title = t('p.exit');
    const sl = c.querySelectorAll('.snd label span'); sl[0].textContent = t('p.music'); sl[1].textContent = t('p.sfx'); sl[2].textContent = t('p.vol');
    if (window.SND) c.querySelectorAll('.snd input').forEach(i => { const k = i.dataset.k; if (i.type === 'checkbox') i.checked = SND.st[k]; else i.value = SND.st[k]; });
    const s = $('.splash'); if (s) { s.querySelector('h2').textContent = opt.title || ''; s.querySelector('button').textContent = '▶  ' + t('p.fs'); s.classList.toggle('on', mode === 'sim'); }
    upd();
  }
  function defaults() {
    const st = (C.scripts || {}).start || [], f = n => st.find(b => b.t === n);
    theme(f('arena') ? f('arena').v : 'jungle'); setChar(f('char') ? f('char').v : 'robot'); floor(f('floor') ? f('floor').v : '');
    weapons = [...new Set(st.filter(b => b.t === 'weapon' && WP[b.v]).map(b => b.v))]; wi = 0; aimMode = f('aim') ? f('aim').v : 'mouse'; winStyle = f('winui') ? f('winui').v : 'classic';
  }
  function reset() {
    gen++; const g = gen;
    items.forEach(i => sc.remove(i.m)); items.length = 0; foes.forEach(f => sc.remove(f.m, f.bar.sp)); foes.length = 0; clearBattle();
    S = { score: 0, lives: 3, goal: 0, speed: 6, mx: 3 }; am = {}; cmb = 0; cmbT = 0; pSc = 0; pLv = 3; $('.hud').querySelectorAll('b').forEach(b => delete b.dataset.k); over = false; paused = false; overT = 0; ex = 'idle'; exT = 0; kills = 0; wKind = '__'; wcd = 0; bt = null; bv[0] = bv[1] = 0;
    P.position.set(0, 0, 0); py = vy = kx = kz = pvx = pvz = inv = dashT = dashCd = 0;
    $('.fin').classList.remove('on'); $('.fin').innerHTML = ''; $('.msg').classList.remove('on');
    defaults(); applyWeapon();
    rules = ((C.scripts || {}).key || []).map(b => ({ k: b.v, a: b.w })); has = {}; rules.forEach(r => has[r.a] = true); rflash = rules.map(() => 0); ui();
    exec((C.scripts || {}).start, g, 'start');
  }

  // ---------- Mode: simulasi (bot, tanpa layar penuh) / main (layar penuh + suara) ----------
  const inFs = () => document.fullscreenElement === el || document.webkitFullscreenElement === el;
  function goFs() { const f = el.requestFullscreen || el.webkitRequestFullscreen; if (f) try { Promise.resolve(f.call(el)).catch(() => {}); } catch (e) {} }
  function leaveFs() { if (inFs()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); }
  function play() { if (mode === 'play') return; mode = 'play'; if (window.SND) { SND.init(); SND.music(thName); } goFs(); reset(); opt.onMode && opt.onMode(mode); }
  function sim() { if (mode === 'sim') return; mode = 'sim'; if (window.SND) SND.stopMusic(); leaveFs(); reset(); opt.onMode && opt.onMode(mode); }
  const onFs = () => { if (inFs()) fsOn = true; else if (fsOn) { fsOn = false; if (mode === 'play') sim(); } };
  document.addEventListener('fullscreenchange', onFs); document.addEventListener('webkitfullscreenchange', onFs);
  const sp0 = $('.splash'); if (sp0) sp0.querySelector('button').onclick = play;
  $('.ctl').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; b.blur(); const a = b.dataset.a;
    if (a === 'exit') sim();
    else if (a === 'snd') $('.snd').classList.toggle('on');
    else if (a === 'pause' && !over) { paused = !paused; paused ? showFin(t('p.paused'), '', t('p.resume'), () => { paused = false; $('.fin').classList.remove('on'); }) : $('.fin').classList.remove('on'); }
  });
  $('.snd').addEventListener('input', e => { const i = e.target, k = i.dataset.k; if (window.SND) SND.set(k, i.type === 'checkbox' ? i.checked : +i.value); });

  // ---------- Aksi (dipakai pemain & bot) ----------
  function flashRule(a) { rules.forEach((r, i) => { if (r.a === a) { rflash[i] = .3; if (mode === 'sim') trace('key', i, { t: 'key', v: r.k, w: r.a }); } }); }
  function doAction(a) {
    if (over || paused) return;
    if (a === 'jump') { if (py > 0) return; vy = 8; sfx('jump'); burst(P.position.x, .1, P.position.z, 6, 2); }
    else if (a === 'dash') { if (dashCd > 0) return; dashT = .25; dashCd = .9; dashDir = face; sfx('dash'); ripple(P.position.x, P.position.z); }
    else if (a === 'attack') { if (!attack()) return; }
    else if (a === 'swap') { if (weapons.length < 2) return; wi = (wi + 1) % weapons.length; applyWeapon(); upd(); sfx('swap'); popup(t('w.' + weapons[wi]), P.position.x, 3.4, P.position.z, '#7df9ff'); }
    flashRule(a);
  }
  const press = code => rules.forEach(r => { if (r.k === code && ['jump', 'dash', 'attack', 'swap'].includes(r.a)) doAction(r.a); });

  // ---------- Input ----------
  const keys = {};
  const kd = e => {
    if (mode !== 'play' || over || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.code === 'KeyP') { $('.ctl [data-a=pause]').click(); return; }
    if (!rules.some(r => r.k === e.code)) return;
    e.preventDefault(); keys[e.code] = true; if (!e.repeat && !paused) press(e.code);
  };
  const ku = e => { if (keys[e.code]) e.preventDefault(); keys[e.code] = false; }, clr = () => { for (const k in keys) keys[k] = false; };
  const rc = new T.Raycaster(), plane = new T.Plane(new T.Vector3(0, 1, 0), 0), hit = new T.Vector3();
  const aim = e => {
    const r = el.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width * 2 - 1; my = (e.clientY - r.top) / r.height * 2 - 1;
    rc.setFromCamera({ x: mx, y: -my }, cam); rc.ray.intersectPlane(plane, hit);
    if (Math.hypot(hit.x, hit.z) < R) pl.position.set(hit.x, 2.4, hit.z); mw.x = hit.x; mw.z = hit.z; mw.ok = true;
  };
  const click = e => {
    if (e.target.closest && e.target.closest('.ctl,.splash,.fin button')) return; aim(e);
    if (mode === 'play' && e.button === 0 && rules.some(r => r.k === 'Mouse0')) { keys.Mouse0 = true; press('Mouse0'); }
    else if (Math.hypot(hit.x, hit.z) < R) { ripple(hit.x, hit.z); pulse = Math.max(pulse, .6); }
  };
  const up = () => { keys.Mouse0 = false; };
  addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('blur', clr); addEventListener('pointerup', up);
  el.addEventListener('pointermove', aim); el.addEventListener('pointerdown', click);

  // ---------- Bot simulasi: ambil koin, hindari telegraf & peluru, menembak, hanya memakai tombol yang diaturkan ----------
  function bot(dt) {
    const px = P.position.x, pz = P.position.z; let dx = 0, dz = 0, danger = 0, slamNear = false;
    if (bt && items.indexOf(bt) < 0) bt = null;
    if (!bt) { let b = 1e9; for (const it of items) { const d = Math.hypot(it.m.position.x - px, it.m.position.z - pz) - (it.type === 'heart' && S.lives < 3 ? 6 : 0); if (d < b) { b = d; bt = it; } } }
    if (bt) { dx = bt.m.position.x - px; dz = bt.m.position.z - pz; } else { const wa = tt * .4; dx = Math.cos(wa) * 5 - px; dz = Math.sin(wa) * 5 - pz; }
    let l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    for (const f of foes) { const ex_ = px - f.x, ez = pz - f.z, d = Math.hypot(ex_, ez) || 1, r = f.type === 'golem' ? 4.2 : 3.2; if (d < r && (!EN[f.type].air || f.st === 'atk')) { const w = (1 - d / r) * 3; dx += ex_ / d * w; dz += ez / d * w; danger += w; } }
    for (const q of tele) {
      if (q.k === 'c') { const ex_ = px - q.g.position.x, ez = pz - q.g.position.z, d = Math.hypot(ex_, ez) || 1; if (d < q.r + 1.6) { dx += ex_ / d * 4; dz += ez / d * 4; danger += 3; if (d < q.r + .3 && q.life < .55) slamNear = true; } }
      else if (q.k === 'l') { const [sx, sz] = fwd(q.f.lockA), rx = px - q.f.x, rz = pz - q.f.z, al = rx * sx + rz * sz, cr = rx * sz - rz * sx; if (al > 0 && Math.abs(cr) < 2.4) { const sg = cr >= 0 ? 1 : -1; dx += sz * sg * 4; dz += -sx * sg * 4; danger += 2.5; } }
      else { const ex_ = px - q.g.position.x, ez = pz - q.g.position.z, d = Math.hypot(ex_, ez) || 1; if (d < 3) { dx += ex_ / d * 3; dz += ez / d * 3; danger += 2; } }
    }
    for (const b of eb) { const ex_ = px - b.x, ez = pz - b.z, d = Math.hypot(ex_, ez); if (d < 5) { const vl = Math.hypot(b.vx, b.vz) || 1, qx = -b.vz / vl, qz = b.vx / vl, sg = (ex_ * qx + ez * qz) >= 0 ? 1 : -1; dx += qx * sg * 3; dz += qz * sg * 3; danger += 2; } }
    const dr = Math.hypot(px, pz); if (dr > R - 2.5) { dx -= px / dr * 1.6; dz -= pz / dr * 1.6; }
    l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    bv[0] += (dx - bv[0]) * Math.min(1, dt * 6); bv[1] += (dz - bv[1]) * Math.min(1, dt * 6);
    let ox = bv[0], oz = bv[1]; if (ox < 0 && !has.left) ox = 0; if (ox > 0 && !has.right) ox = 0; if (oz < 0 && !has.up) oz = 0; if (oz > 0 && !has.down) oz = 0;
    if (danger > 4.5 && has.dash && dashCd <= 0) doAction('dash'); else if (slamNear && has.jump && py === 0) doAction('jump');
    return [ox, oz];
  }
  function computeAim(dt) {
    const px = P.position.x, pz = P.position.z, wn = weapons[wi], rng = wn ? WP[wn].range : 12; let best = 1e9, tA = aimA, pt = null; aimF = null;
    for (const f of foes) { const d = Math.hypot(f.x - px, f.z - pz); if (d < best) { best = d; aimF = f; } }
    if (aimMode === 'move') { tA = face; pt = [px + Math.sin(face) * 4, pz + Math.cos(face) * 4]; }
    else if (aimMode === 'mouse' && mode === 'play' && mw.ok) { tA = Math.atan2(mw.x - px, mw.z - pz); pt = [mw.x, mw.z]; }
    else if (aimF && best <= rng + 5) { const sp = wn === 'blaster' ? 24 : wn === 'launcher' ? 12 : 0, tl = sp ? best / sp : 0; tA = Math.atan2(aimF.x + aimF.vx * tl - px, aimF.z + aimF.vz * tl - pz); pt = [aimF.x, aimF.z]; }
    else tA = aimMode === 'mouse' && mode === 'play' ? aimA : face;
    aimA += angd(tA, aimA) * Math.min(1, dt * 16); aimPt = pt;
  }
  function updKeys(dt, dx, dz) {
    const on = rules.map((r, i) => { rflash[i] = Math.max(0, rflash[i] - dt); return r.a === 'up' ? dz < -.3 : r.a === 'down' ? dz > .3 : r.a === 'left' ? dx < -.3 : r.a === 'right' ? dx > .3 : rflash[i] > 0; }).map(x => x ? 1 : 0).join('');
    if (on === ron) return;
    const old = ron; ron = on; $('.keys').querySelectorAll('.kc').forEach((c, i) => { c.classList.toggle('on', on[i] === '1'); if (mode === 'sim' && on[i] === '1' && old[i] !== '1' && ['up', 'down', 'left', 'right'].includes(rules[i].a)) trace('key', i); });
  }

  // ---------- Loop ----------
  let last = performance.now(), cw = 0, ch = 0;
  function tick(now) {
    if (!alive) return; raf = requestAnimationFrame(tick);
    let dt = Math.min((now - last) / 1000, .05); last = now; if (paused) dt = 0; tt += dt;
    if (el.clientWidth !== cw || el.clientHeight !== ch) { cw = el.clientWidth; ch = el.clientHeight; if (cw && ch) { rd.setSize(cw, ch, false); cam.aspect = cw / ch; cam.updateProjectionMatrix(); } }

    pulse = Math.max(0, pulse - dt * 1.8);
    edgeG.forEach((g, i) => g.material.opacity = .32 + Math.sin(tt * 2 + i * .7) * .12 + pulse * .5);
    floorM.material.emissiveIntensity = th.fe + pulse * .35; hemi.intensity = th.hemi[2]; dir.intensity = th.dir[1] + flashK;
    const dd_ = th.dust;
    for (let i = 0; i < N; i++) { dp[i * 3 + 1] += dt * dd_.d * dd_.v; dp[i * 3] += Math.sin(tt * dd_.sw + i) * dt * .35; if (dp[i * 3 + 1] > 14) dp[i * 3 + 1] = 0; else if (dp[i * 3 + 1] < 0) dp[i * 3 + 1] = 14; }
    dg.attributes.position.needsUpdate = true; stars.rotation.y += dt * .004;
    beams.forEach((b, i) => { b.rotation.z = Math.sin(tt * .6 + i * 1.7) * .25; b.rotation.x = Math.cos(tt * .5 + i * 1.3) * .25; });
    ticks.forEach(f => f(tt, dt));

    let adx = 0, adz = 0;
    if (!paused && !over) {
      let dx = 0, dz = 0;
      if (mode === 'play') rules.forEach(r => { if (!keys[r.k]) return; if (r.a === 'up') dz--; if (r.a === 'down') dz++; if (r.a === 'left') dx--; if (r.a === 'right') dx++; });
      else [dx, dz] = bot(dt);
      const l = Math.hypot(dx, dz), mag = Math.min(1, l);
      dashT -= dt; dashCd -= dt; inv -= dt; wcd -= dt; faceHold -= dt; muz -= dt; cmbT -= dt;
      for (const k in am) if (am[k].r > 0 && (am[k].r -= dt) <= 0) { am[k].r = 0; am[k].n = WP[k].mag; if (k === weapons[wi]) sfx('ready'); }
      let nx = l > .05 ? dx / l : 0, nz = l > .05 ? dz / l : 0; if (l > .2 && faceHold <= 0) face = Math.atan2(dx, dz);
      if (dashT > 0 && l <= .2) { nx = Math.sin(dashDir); nz = Math.cos(dashDir); }
      const spd = S.speed * (dashT > 0 ? 2.6 : 1) * (dashT > 0 ? 1 : mag);
      pvx += (nx * spd - pvx) * Math.min(1, dt * 12); pvz += (nz * spd - pvz) * Math.min(1, dt * 12);
      P.position.x += (pvx + kx) * dt; P.position.z += (pvz + kz) * dt; kx *= Math.max(0, 1 - 6 * dt); kz *= Math.max(0, 1 - 6 * dt);
      const d = Math.hypot(P.position.x, P.position.z), lim = R - .8; if (d > lim) { P.position.x *= lim / d; P.position.z *= lim / d; }
      vy -= 22 * dt; py = Math.max(0, py + vy * dt); if (py === 0 && vy < 0) vy = 0;
      mv += ((Math.hypot(pvx, pvz) > 1 ? 1 : 0) - mv) * Math.min(1, dt * 8); adx = l > .2 ? dx / Math.max(l, 1) : 0; adz = l > .2 ? dz / Math.max(l, 1) : 0;
      let a = (wKind && dashT <= 0 ? aimA : face) - model.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); model.rotation.y += a * Math.min(1, dt * 12);
      model.visible = inv <= 0 || Math.floor(tt * 8) % 2 === 0;
      trail -= dt; if (mv > .5 && py === 0 && trail <= 0) { trail = .08; burst(P.position.x, .12, P.position.z, 1, 1.2); }
      exT -= dt; if (exT <= 0 && ex !== 'win' && ex !== 'lose') ex = 'idle';

      computeAim(dt);
      if (weapons.length) {
        const wn = weapons[wi], inR = aimF && Math.hypot(aimF.x - P.position.x, aimF.z - P.position.z) <= WP[wn].range;
        if (mode === 'play') { rules.forEach(r => { if (r.a === 'attack' && keys[r.k] && attack()) flashRule('attack'); }); if (aimMode === 'autofire' && inR) attack(); }
        else if (inR && (has.attack || aimMode === 'autofire') && wcd <= 0) { if (has.attack) doAction('attack'); else attack(); }
      }
      updFoes(dt); updPb(dt); updEb(dt); updTele(dt); updItems(dt);
      look = null; let lb = 7; for (const f of foes) { const dd = Math.hypot(f.x - P.position.x, f.z - P.position.z); if (dd < lb) { lb = dd; look = [f.x - P.position.x, f.z - P.position.z]; } }
      if (!look) for (const it of items) { const dd = Math.hypot(it.m.position.x - P.position.x, it.m.position.z - P.position.z); if (dd < lb) { lb = dd; look = [it.m.position.x - P.position.x, it.m.position.z - P.position.z]; } }
    } else if (over) {
      if (mode === 'sim' && !paused) { overT += dt; if (overT > 4.5) reset(); }
      if (ex === 'win' && winStyle === 'fireworks') { fwT -= dt; if (fwT <= 0) { fwT = .4; spark(rnd(-9, 9), rnd(4, 9), rnd(-7, 5), 36, fwM[(Math.random() * 6) | 0], 7); } }
    }
    updKeys(dt, adx, adz);

    // karakter: ekspresi, pandangan, pose
    const dsh = dashT > 0, cur = ex !== 'idle' ? ex : faceHold > 0 || dsh ? 'dash' : 'idle', bl = ((tt % 3.4) < .13 || ((tt + 1.3) % 5.1) < .1) ? 1 : 0;
    let lx = Math.sin(tt * .9) * .5, ly = Math.sin(tt * .6) * .2;
    if (look) { const an = model.rotation.y, n = Math.hypot(look[0], look[1]) || 1; lx = Math.max(-1, Math.min(1, (look[0] * Math.cos(an) - look[1] * Math.sin(an)) / n * 1.4)); ly = .15; }
    const bob = anim ? anim(tt, mv, dsh, cur, bl, lx, ly) : 0;
    model.position.y = py + hover + bob + (cur === 'win' ? Math.abs(Math.sin(tt * 7)) * .6 : 0);
    model.rotation.z = cur === 'hurt' ? Math.sin(tt * 40) * .06 : 0; model.rotation.x = cur === 'lose' ? .3 : 0; if (cur === 'win') model.rotation.y += dt * 4;
    P.children.forEach(c => { if (c.isSprite && c !== mflash) c.material.opacity = .45 + pulse * .3 + Math.sin(tt * 4) * .05; });

    // senjata & bidikan
    recoil = Math.max(0, recoil - dt * 5); swing = Math.max(0, swing - dt);
    const RG = model.children[0] && model.children[0].userData.rig, hz = RG ? RG.gz : .85, wu = wHold.children[0] && wHold.children[0].userData;
    wp.rotation.y = aimA; wp.position.y = model.position.y + (RG ? RG.gy : 1.3) + Math.sin(tt * 2.5) * .03; wy = wp.position.y; wHold.position.set(0, 0, (wKind === 'sword' ? hz - .5 : hz) - recoil * .38);
    wHold.rotation.y = wKind === 'sword' && swing > 0 ? -1.3 + (1 - swing / .28) * 2.6 : 0; wHold.rotation.x = wKind === 'sword' ? 0 : -recoil * .22; wHold.rotation.z = wKind === 'sword' && swing > 0 ? .5 : 0;
    mflash.material.opacity = muz > 0 ? .9 : 0; mflash.scale.setScalar(2 + Math.random());
    model.position.x = -Math.sin(aimA) * recoil * .1; model.position.z = -Math.cos(aimA) * recoil * .1;
    if (wu) { if (wu.em) wu.em.forEach(m => m.emissiveIntensity = m.userData.b * (1 + Math.sin(tt * 7) * .2 + recoil * .9)); if (wu.tick) wu.tick(tt, dt); if (wu.lamps) { const a_ = ammo(wKind); wu.lamps.forEach((l, i) => { const c = a_.r > 0 || a_.n <= i ? 0xff3b3b : 0x5dff9a; l.material.color.setHex(c); l.material.emissive.setHex(c); }); } if (wu.bl) wu.bl.opacity = .3 + Math.sin(tt * 9) * .08 + (swing > 0 ? .4 : 0); }
    updRig(cur !== 'win' && cur !== 'lose'); drawWc();
    if (weapons.length && aimPt && !over && !paused) {
      const lock = aimF && Math.hypot(aimPt[0] - aimF.x, aimPt[1] - aimF.z) < 1.5, sx = P.position.x, sz = P.position.z, ln = Math.hypot(aimPt[0] - sx, aimPt[1] - sz);
      reticle.visible = true; reticle.position.set(aimPt[0], .14, aimPt[1]); reticle.rotation.y += dt * 2; reticle.scale.setScalar((lock ? EN[aimF.type].r * 1.5 + .5 : 1) * (1 + Math.sin(tt * 6) * .06)); rtM.color.setHex(lock ? 0xff5d73 : 0xffffff);
      aimLine.visible = ln > 1.5; aimLine.position.set((sx + aimPt[0]) / 2, .16, (sz + aimPt[1]) / 2); aimLine.scale.set(.06, .02, ln); aimLine.rotation.y = Math.atan2(aimPt[0] - sx, aimPt[1] - sz);
    } else { reticle.visible = false; aimLine.visible = false; }

    // efek
    for (let i = fxs.length - 1; i >= 0; i--) {
      const f = fxs[i]; f.l -= dt * ({ p: 1.1, t: .8, r: 1.6, r2: 2.4, b: 3.5, s: 2.2, l: 4, z: 3.5, g: 4.5, w: 2.4, sm: 1.5, tr: 3.2, gm: 1.7, pl: 3, up: 1.8 }[f.k]);
      if (f.k === 'p') { f.vy -= 14 * dt; f.m.position.x += f.vx * dt; f.m.position.y = Math.max(.05, f.m.position.y + f.vy * dt); f.m.position.z += f.vz * dt; f.m.rotation.x += dt * 5; f.m.scale.setScalar(Math.max(f.l, .001)); }
      else if (f.k === 'r') { f.m.scale.addScalar(dt * 14); f.m.material.opacity = Math.max(f.l, 0) * .8; }
      else if (f.k === 'r2') { f.m.scale.setScalar(f.s0 * (1 + (1 - f.l) * .5)); f.m.material.opacity = Math.max(f.l, 0) * .7; }
      else if (f.k === 't') { f.m.position.y += dt * 2.2; f.m.material.opacity = Math.min(1, f.l * 2); }
      else if (f.k === 'b') { f.m.scale.x = f.m.scale.y = f.s0 * Math.max(f.l, 0); f.m.material.opacity = Math.max(f.l, 0) * .9; }
      else if (f.k === 's') { f.m.scale.setScalar(f.s0 * (1.2 - f.l * .9) + .2); f.m.material.opacity = Math.max(f.l, 0) * .8; }
      else if (f.k === 'l') f.d.forEach(x => x.opacity = Math.max(f.l, 0));
      else if (f.k === 'g') { f.m.scale.setScalar(f.s0 * (1.9 - f.l * .9)); f.d[0].opacity = Math.max(f.l, 0) * .95; }
      else if (f.k === 'w') { f.m.scale.setScalar(f.s0 * (.25 + (1 - f.l) * 1.5)); f.d[0].opacity = Math.max(f.l, 0) * .9; }
      else if (f.k === 'sm') { f.m.position.y += dt * .9; f.m.scale.setScalar(f.s0 * (1 + (1 - f.l) * 1.7)); f.d[0].opacity = Math.max(f.l, 0) * .45; }
      else if (f.k === 'tr') f.m.scale.setScalar(Math.max(f.l, .001));
      else if (f.k === 'gm') { const q = f.m.position; q.x += f.vx * dt; q.y += f.vy * dt; q.z += f.vz * dt; f.vy -= 9 * dt; f.vx *= .97; f.vz *= .97; f.m.scale.setScalar(f.s0 * (.4 + .6 * Math.max(f.l, 0))); f.d[0].opacity = Math.max(f.l, 0); }
      else if (f.k === 'pl') { const q = Math.max(f.l, 0); f.m.scale.set(f.s0 * q, 5.2, f.s0 * q); f.d[0].opacity = q * .55; }
      else if (f.k === 'up') { f.m.position.y += dt * 6; f.m.userData.spin.rotation.y += dt * 20; f.m.scale.setScalar(Math.max(f.l, .001)); }
      else { f.d.forEach(x => { if (x.opacity !== undefined) x.opacity = Math.max(f.l, 0) * (x.userData.o || .85); }); f.m.scale.setScalar(1 + (1 - f.l) * .15); }
      if (f.l <= 0) { sc.remove(f.m); (f.d || []).forEach(x => x.dispose()); fxs.splice(i, 1); }
    }

    // kamera
    cx += (P.position.x * .4 - cx) * Math.min(1, dt * 4 + .001); cz += (P.position.z * .4 - cz) * Math.min(1, dt * 4 + .001);
    shake = Math.max(0, shake - dt * 1.6); flashK = Math.max(0, flashK - dt * 4);
    fov += ((dsh ? 60 : 50) - fov) * Math.min(1, dt * 8 + .001); if (Math.abs(cam.fov - fov) > .05) { cam.fov = fov; cam.updateProjectionMatrix(); }
    const zf = (cam.aspect > 1.5 ? 1.16 : 1) * (opt.zoom || 1);
    cam.position.set(cx + mx * 2.2 + rnd(-1, 1) * shake * .6, (13 - my * 1.2) * zf + rnd(-1, 1) * shake * .4, cz + 14 * zf); cam.lookAt(cx, opt.zoom ? 1.7 : 0, cz);
    rd.render(sc, cam);
  }

  reset(); raf = requestAnimationFrame(tick);
  return {
    stop() {
      alive = false; cancelAnimationFrame(raf);
      removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('blur', clr); removeEventListener('pointerup', up);
      document.removeEventListener('fullscreenchange', onFs); document.removeEventListener('webkitfullscreenchange', onFs);
      el.removeEventListener('pointermove', aim); el.removeEventListener('pointerdown', click);
      if (window.SND) SND.stopMusic(); leaveFs(); rd.dispose(); rd.forceContextLoss();
    },
    set(c) { C = c; reset(); },
    play, sim, refresh: ui, emote,
    spawnAt: (type, x, z) => mkFoe(type, x, z), fire: () => { wcd = 0; return attack(); }, finish: end,
    get mode() { return mode; }
  };
}
return { run, KEYS, ACTS, WEAPONS: Object.keys(WP), ENEMIES: Object.keys(EN) };
})();