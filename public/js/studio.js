// Editor Studio: blok drag & drop, pop-up pilihan bergaya, simulasi bot dengan penyorotan blok
(() => {
const MAX = 10; // shortcut: 10 blocks per area; the list scrolls inside its area when it no longer fits, add paging or zoom if longer scripts are needed.
const ZONES = ['start', 'key', 'collect', 'hit'];
const BL = [
  { t: 'say', c: 'looks', v: 'Halo!' }, { t: 'char', c: 'looks', v: 'robot' }, { t: 'arena', c: 'looks', v: 'jungle' }, { t: 'floor', c: 'looks', v: '' }, { t: 'winui', c: 'looks', v: 'trophy' },
  { t: 'sound', c: 'snd', v: 'sfx:coin' },
  { t: 'score', c: 'game', v: 10 }, { t: 'life', c: 'game', v: 1 }, { t: 'lives', c: 'game', v: 3 }, { t: 'goal', c: 'game', v: 50 }, { t: 'spawn', c: 'game', v: 'coin', w: 5 },
  { t: 'speed', c: 'ctl', v: 6 }, { t: 'wait', c: 'ctl', v: 1 }, { t: 'effect', c: 'ctl', v: 'burst' }, { t: 'key', c: 'ctl', v: 'ArrowUp', w: 'up' }, { t: 'weapon', c: 'ctl', v: 'blaster' }, { t: 'aim', c: 'ctl', v: 'auto' }
];
const BI = { say: 'say', char: 'robot', arena: 'world', floor: 'floor', winui: 'trophy', sound: 'speaker', score: 'score', life: 'life', lives: 'heart', goal: 'goal', spawn: 'spawn', speed: 'speed', wait: 'wait', effect: 'burst', key: 'key', weapon: 'blaster', aim: 'auto' };
const demo = () => ({ scripts: {
  start: [{ t: 'char', v: 'robot' }, { t: 'weapon', v: 'blaster' }, { t: 'aim', v: 'auto' }, { t: 'spawn', v: 'coin', w: 8 }, { t: 'spawn', v: 'enemy', w: 2 }, { t: 'spawn', v: 'bat', w: 1 }, { t: 'goal', v: 80 }, { t: 'winui', v: 'trophy' }],
  key: [{ t: 'key', v: 'ArrowUp', w: 'up' }, { t: 'key', v: 'ArrowDown', w: 'down' }, { t: 'key', v: 'ArrowLeft', w: 'left' }, { t: 'key', v: 'ArrowRight', w: 'right' }, { t: 'key', v: 'Space', w: 'jump' }, { t: 'key', v: 'ShiftLeft', w: 'dash' }, { t: 'key', v: 'Mouse0', w: 'attack' }],
  collect: [{ t: 'score', v: 10 }, { t: 'effect', v: 'burst' }],
  hit: [{ t: 'life', v: 1 }, { t: 'effect', v: 'shake' }, { t: 'say', v: 'Aduh!' }]
} });
const empty = () => ({ scripts: { start: [], key: [], collect: [], hit: [] } });
const norm = c => { if (!c.scripts || Array.isArray(c.scripts)) c.scripts = {}; ZONES.forEach(z => c.scripts[z] = c.scripts[z] || []); return c; };

let cfg = demo(), gid = null, view = null, playing = false, tm, sy, games = [];
const D = window.DATA, assets = D.assets, ELS = {};
const $ = s => document.querySelector(s), tok = $('meta[name=csrf-token]').content;
const mk = (tag, cls = '', txt = '') => { const e = document.createElement(tag); e.className = cls; e.textContent = txt; return e; };
const api = (u, o) => fetch(u, { headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'X-CSRF-TOKEN': tok }, ...o }).then(r => r.json());
const toast = m => { const e = $('#toast'); e.textContent = m; e.classList.add('on'); clearTimeout(tm); tm = setTimeout(() => e.classList.remove('on'), 1800); };
const upBtns = () => { let saved = false; try { saved = !!localStorage.getItem('rakitopia.game'); } catch { } $('#play').style.display = saved ? '' : 'none'; $('#play').href = '/play'; $('#run').style.display = playing ? 'none' : ''; $('#stop').style.display = playing ? '' : 'none'; };
const sync = () => { clearTimeout(sy); sy = setTimeout(() => view && view.set(cfg), 350); };

// ----- peringatan pop-up di tengah layar -----
const al = document.createElement('div'); al.id = 'al';
al.innerHTML = '<div class="al-card" role="alertdialog" aria-modal="true"><i class="al-i">' + IC.svg('warn') + '</i><p></p><button type="button" class="btn">OK</button></div>';
document.body.append(al);
const closeAl = () => al.classList.remove('on');
const warn = m => { al.querySelector('p').textContent = m; al.classList.add('on'); al.querySelector('button').focus(); };
al.addEventListener('pointerdown', e => { if (e.target === al) closeAl(); });
al.querySelector('button').onclick = closeAl;
addEventListener('keydown', e => { if (e.key === 'Escape' && al.classList.contains('on')) closeAl(); });

// ----- pop-up pilihan di tengah layar -----
const pk = document.createElement('div'); pk.id = 'pk';
pk.innerHTML = '<div class="pk-card" role="dialog" aria-modal="true"><button class="pk-x" aria-label="Close">' + IC.svg('close') + '</button><h3></h3><div class="pk-g"></div></div>';
document.body.append(pk);
const closePk = () => pk.classList.remove('on');
pk.addEventListener('pointerdown', e => { if (e.target === pk) closePk(); });
pk.querySelector('.pk-x').onclick = closePk;
addEventListener('keydown', e => { if (e.key === 'Escape' && pk.classList.contains('on')) closePk(); });
const TINTS = ['#4c6fff', '#8b4dff', '#d6247f', '#0e8f6e', '#c96a00', '#0891b2', '#e03256'];
function pick(title, list, cur, done) {
  pk.querySelector('h3').textContent = title; const g = pk.querySelector('.pk-g'); g.innerHTML = ''; let grp = null, n = 0;
  list.forEach((o, i) => {
    if (o.g && o.g !== grp) { grp = o.g; g.append(mk('h4', 'pk-h', t('pk.g.' + o.g))); }
    const b = mk('button', 'pk-o' + (String(o.v) === String(cur) ? ' sel' : '')); b.type = 'button'; b.style.setProperty('--c', o.c || TINTS[i % TINTS.length]); b.style.setProperty('--n', n++);
    const ic = mk('span', 'pk-i'); ic.innerHTML = o.img ? '<img src="' + o.img + '" alt="">' : o.key ? '<kbd>' + o.key + '</kbd>' : IC.svg(o.icon);
    b.append(ic, mk('b', '', o.label)); if (o.sub) b.append(mk('small', '', o.sub)); if (String(o.v) === String(cur)) { const ck = mk('span', 'pk-c'); ck.innerHTML = IC.svg('check'); b.append(ck); }
    b.onclick = () => { done(o.v); closePk(); }; g.append(b);
  });
  pk.classList.add('on');
}

// ----- daftar pilihan per jenis blok -----
const L = (list, ic, tk, sk) => list.map(v => ({ v, label: t(tk + v), sub: sk ? t(sk + v) : '', icon: ic ? ic(v) : v }));
const keyOpts = () => QB.KEYS.map(k => ({ v: k[0], label: k[1], key: k[1], sub: '' }));
const OPTS = {
  char: () => L(['robot', 'slime', 'rocket', 'ufo'], null, 'o.', 'od.'),
  arena: () => L(['jungle', 'volcano', 'ocean', 'ice'], null, 'o.', 'od.'),
  effect: () => L(['burst', 'shake', 'flash'], null, 'o.', 'od.'),
  weapon: () => L(QB.WEAPONS, null, 'w.', 'wd.'),
  aim: () => L(['mouse', 'auto', 'autofire', 'move'], null, 'am.', 'amd.'),
  winui: () => L(['classic', 'trophy', 'fireworks', 'podium', 'rainbow'], null, 'wu.', 'wud.'),
  action: () => QB.ACTS.map(a => ({ v: a, label: t('k.' + a), icon: a })),
  key: keyOpts,
  spawn: () => [['coin', 'pick'], ['gem', 'pick'], ['heart', 'pick'], ['enemy', 'ground'], ['golem', 'ground'], ['shooter', 'ground'], ['bat', 'air'], ['drone', 'air'], ['ghost', 'air']].map(([v, g]) => ({ v, g, label: t('o.' + v), sub: t('od.' + v), icon: v })),
  sound: () => [{ v: '', label: '—', icon: 'none' }, ...[...new Set(SND.NAMES)].map(n => ({ v: 'sfx:' + n, label: t('sfx.' + n), icon: 'music' })), ...assets.filter(a => a.type === 'sound').map(a => ({ v: String(a.id), label: a.name, icon: 'speaker' }))],
  floor: () => [{ v: '', label: '—', icon: 'none' }, ...assets.filter(a => a.type === 'image').map(a => ({ v: String(a.id), label: a.name, img: a.url }))]
};
function pickBtn(b, k, kind, title, cls = '') {
  const e = mk('button', 'pkb ' + cls); e.type = 'button';
  const list = () => OPTS[kind](), cur = () => list().find(x => String(x.v) === String(b[k])) || list()[0];
  if (b[k] === undefined || !list().some(x => String(x.v) === String(b[k]))) b[k] = list()[0].v;
  const paint = () => { const o = cur(); e.innerHTML = (o.img ? '<img src="' + o.img + '" alt="">' : o.key ? '<kbd>' + o.key + '</kbd>' : IC.svg(o.icon)) + '<span></span><i class="cr"></i>'; e.querySelector('span').textContent = o.key ? '' : o.label; };
  e.onclick = () => pick(title, list(), b[k], v => { b[k] = v; paint(); sync(); });
  paint(); return e;
}
function num(b, k) { const e = mk('input'); e.type = 'number'; e.min = 0; e.step = 'any'; e.value = b[k] ?? ''; e.oninput = () => { b[k] = e.value; sync(); }; return e; }
function fields(b) {
  if (b.t === 'say') { const e = mk('input'); e.type = 'text'; e.maxLength = 60; e.value = b.v ?? ''; e.oninput = () => { b.v = e.value; sync(); }; return [e]; }
  if (b.t === 'key') return [pickBtn(b, 'v', 'key', t('b.key')), pickBtn(b, 'w', 'action', t('b.key'), 'act')];
  if (b.t === 'spawn') return [pickBtn(b, 'v', 'spawn', t('b.spawn'), 'act'), num(b, 'w')];
  if (OPTS[b.t]) return [pickBtn(b, 'v', b.t, t('b.' + b.t))];
  return [num(b, 'v')];
}

// ----- blok & zona -----
function blockEl(b, z, i) {
  const meta = BL.find(x => x.t === b.t) || BL[0], d = mk('div', 'blk c-' + meta.c), g = mk('span', 'grip', '⋮⋮'), x = mk('button', 'x', '✕'), lb = mk('span', 'bll'); lb.innerHTML = IC.svg(BI[b.t]) + '<em></em>'; lb.querySelector('em').textContent = t('b.' + b.t);
  g.draggable = true;
  g.ondragstart = e => { e.dataTransfer.setData('text/plain', JSON.stringify({ z, i })); e.dataTransfer.setDragImage(d, 10, 10); };
  x.onclick = () => { cfg.scripts[z].splice(i, 1); draw(); sync(); };
  d.append(g, lb, ...fields(b), x); (ELS[z] = ELS[z] || [])[i] = d; return d;
}
function pal() {
  const p = $('#pal'); p.innerHTML = '';
  BL.forEach(b => {
    const d = mk('div', 'blk pal c-' + b.c); d.innerHTML = IC.svg(BI[b.t]) + '<em></em>'; d.querySelector('em').textContent = t('b.' + b.t); d.title = t('b.' + b.t); d.draggable = true;
    d.ondragstart = e => e.dataTransfer.setData('text/plain', JSON.stringify({ n: b.t })); p.append(d);
  });
}
const parse = e => { try { return JSON.parse(e.dataTransfer.getData('text/plain')); } catch { return null; } };
ZONES.forEach(z => {
  const el = $('#z-' + z);
  el.ondragover = e => { e.preventDefault(); el.classList.add('over'); };
  el.ondragleave = () => el.classList.remove('over');
  el.ondrop = e => {
    e.preventDefault(); el.classList.remove('over');
    const d = parse(e); if (!d) return;
    const kids = [...el.querySelector('.stack').children];
    let at = kids.findIndex(k => e.clientY < k.getBoundingClientRect().top + k.offsetHeight / 2); if (at < 0) at = kids.length;
    let b;
    if (d.n) { if (cfg.scripts[z].length >= MAX) return warn(t('s.full')); b = { ...BL.find(x => x.t === d.n) }; delete b.c; }
    else { if (d.z !== z && cfg.scripts[z].length >= MAX) return warn(t('s.full')); b = cfg.scripts[d.z].splice(d.i, 1)[0]; if (d.z === z && d.i < at) at--; }
    cfg.scripts[z].splice(at, 0, b); draw(); sync();
  };
});
$('#palp').ondragover = e => e.preventDefault();
$('#palp').ondrop = e => { const d = parse(e); if (d && d.z) { cfg.scripts[d.z].splice(d.i, 1); draw(); sync(); } };
function draw() {
  ZONES.forEach(z => {
    ELS[z] = []; const st = $('#z-' + z + ' .stack'); st.innerHTML = '';
    cfg.scripts[z].forEach((b, i) => st.append(blockEl(b, z, i)));
    st.classList.toggle('dense', cfg.scripts[z].length > 6); if (!cfg.scripts[z].length) st.append(mk('div', 'ph', t('s.drop')));
    const cn = $('#z-' + z + ' .cnt'); cn.textContent = cfg.scripts[z].length + '/' + MAX; cn.classList.toggle('full', cfg.scripts[z].length >= MAX);
  });
}
// Sorot blok/area yang sedang dijalankan oleh simulasi
const zt = {}, zoneOn = z => { const el = $('#z-' + z); el.classList.add('act'); clearTimeout(zt[z]); zt[z] = setTimeout(() => el.classList.remove('act'), 1200); };
function flash(z, i) {
  zoneOn(z);
  const e = (ELS[z] || [])[i], h = $('#z-' + z + ' .hat'); if (h) { h.classList.remove('run'); void h.offsetWidth; h.classList.add('run'); }
  if (e) { e.classList.remove('run'); void e.offsetWidth; e.classList.add('run'); }
}

// ----- simpan lokal (localStorage browser) / jalankan -----
const KEY = 'rakitopia.game', EI = { start: 'rocket', key: 'key', collect: 'coin', hit: 'ev_hit' };
const paintName = () => { const v = $('#title').value.trim(), e = $('#gname'); e.hidden = !v; e.querySelector('span').textContent = v; };
$('#title').oninput = paintName;
$('#run').onclick = () => { document.activeElement.blur(); view.play(); };
$('#stop').onclick = () => view.sim();
const setCfg = c => { cfg = c; draw(); view.set(cfg); };
$('#def').onclick = () => setCfg(demo());
$('#new').onclick = () => setCfg(empty());
$('#save').onclick = () => {
  try { localStorage.setItem(KEY, JSON.stringify({ title: $('#title').value.trim(), config: cfg })); toast(t('s.saved')); upBtns(); }
  catch { toast(t('s.err')); }
};
window.onLang = () => { pal(); draw(); view && view.refresh(); };

// Muat game terakhir dari penyimpanan lokal browser (jika ada).
try { const sv = JSON.parse(localStorage.getItem(KEY)); if (sv && sv.config) { cfg = norm(sv.config); $('#title').value = sv.title || ''; } } catch { }
view = QB.run($('#stage'), cfg, assets, { onMode: m => { playing = m === 'play'; upBtns(); }, onTrace: flash });
ZONES.forEach(z => $('#z-' + z + ' .hi').innerHTML = IC.svg(EI[z]));
pal(); draw(); upBtns(); paintName();
})();
