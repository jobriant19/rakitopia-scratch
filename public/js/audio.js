// Suara game: efek + musik dibuat langsung dengan Web Audio (tanpa berkas audio).
window.SND = (() => {
let ctx, master, mus, sfxG, timer, step = 0;
const saved = JSON.parse(localStorage.getItem('snd') || '{}');
const st = { music: saved.music !== false, sfx: saved.sfx !== false, vol: saved.vol ?? .7 };
const mf = m => 440 * 2 ** ((m - 69) / 12);
const apply = () => { if (!ctx) return; master.gain.value = st.vol; mus.gain.value = st.music ? .32 : 0; sfxG.gain.value = st.sfx ? 1 : 0; };
function init() {
  if (ctx) { ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ctx = new AC(); master = ctx.createGain(); mus = ctx.createGain(); sfxG = ctx.createGain();
  mus.connect(master); sfxG.connect(master); master.connect(ctx.destination); apply();
}
function tone(f, t0, d, type = 'sine', v = .3, dest = sfxG, f2) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + d);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + .01); g.gain.exponentialRampToValueAtTime(.001, t0 + d);
  o.connect(g); g.connect(dest); o.start(t0); o.stop(t0 + d + .05);
}
const FX = {
  coin: t => { tone(988, t, .08, 'square', .14); tone(1319, t + .07, .2, 'square', .14); },
  gem: t => [880, 1175, 1568].forEach((f, i) => tone(f, t + i * .07, .22, 'triangle', .25)),
  heart: t => [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * .06, .28, 'sine', .3)),
  jump: t => tone(260, t, .22, 'sine', .3, sfxG, 720),
  dash: t => tone(900, t, .25, 'sawtooth', .1, sfxG, 150),
  hit: t => { tone(180, t, .3, 'sawtooth', .3, sfxG, 50); tone(90, t, .3, 'square', .18, sfxG, 40); },
  win: t => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, t + i * .12, .45, 'triangle', .3)),
  shoot: t => { tone(880, t, .12, 'square', .12, sfxG, 220); },
  shoot2: t => { tone(300, t, .18, 'sawtooth', .16, sfxG, 70); tone(120, t, .2, 'square', .12, sfxG, 50); },
  laser: t => { tone(1400, t, .35, 'sawtooth', .1, sfxG, 200); tone(700, t, .35, 'sine', .12, sfxG, 120); },
  rocket: t => { tone(200, t, .4, 'sawtooth', .14, sfxG, 60); tone(90, t, .4, 'square', .1, sfxG, 40); },
  slash: t => { tone(1800, t, .14, 'triangle', .12, sfxG, 300); tone(900, t + .03, .12, 'sawtooth', .06, sfxG, 200); },
  zap: t => { for (let i = 0; i < 5; i++) tone(500 + Math.random() * 1500, t + i * .035, .06, 'square', .09); },
  boom: t => { tone(110, t, .6, 'sawtooth', .35, sfxG, 30); tone(60, t, .6, 'square', .3, sfxG, 25); tone(2500, t, .15, 'square', .06, sfxG, 300); },
  kill: t => { tone(520, t, .1, 'square', .14, sfxG, 160); tone(260, t + .08, .18, 'sawtooth', .12, sfxG, 70); },
  hit2: t => tone(420, t, .07, 'square', .1, sfxG, 220),
  warn: t => { tone(980, t, .08, 'square', .08); tone(980, t + .12, .08, 'square', .08); },
  swap: t => { tone(600, t, .06, 'triangle', .14); tone(900, t + .06, .08, 'triangle', .14); },
  reload: t => { tone(300, t, .05, 'square', .12, sfxG, 180); tone(520, t + .18, .05, 'square', .12, sfxG, 300); tone(700, t + .36, .07, 'triangle', .1, sfxG, 900); },
  ready: t => { tone(1000, t, .05, 'square', .1); tone(1500, t + .06, .09, 'triangle', .14); },
  lose: t => [392, 330, 262, 196].forEach((f, i) => tone(f, t + i * .22, .45, 'sawtooth', .2))
};
const SONGS = {
  jungle:  { bpm: 104, root: 52, wave: 'triangle', ch: [[0, 4, 7], [-3, 0, 4], [-5, -1, 2], [-3, 0, 4]] },
  volcano: { bpm: 120, root: 40, wave: 'sawtooth', ch: [[0, 3, 7], [-2, 1, 5], [-4, -1, 3], [-5, -2, 2]] },
  ocean:   { bpm: 84,  root: 54, wave: 'sine',     ch: [[0, 4, 7], [5, 9, 12], [3, 7, 10], [-2, 2, 5]] },
  ice:     { bpm: 76,  root: 60, wave: 'triangle', ch: [[0, 3, 7], [-4, 0, 3], [-2, 2, 5], [-7, -3, 0]] }
};
function stopMusic() { clearInterval(timer); timer = 0; }
function music(name) {
  stopMusic(); if (!ctx) return;
  const s = SONGS[name] || SONGS.jungle; step = 0;
  timer = setInterval(() => {
    const i = step++, ch = s.ch[(i >> 4) % 4], t = ctx.currentTime + .05;
    tone(mf(s.root + 12 + ch[[0, 1, 2, 1][i % 4]] + (i % 16 > 7 ? 12 : 0)), t, .2, s.wave, .1, mus);
    if (i % 4 === 0) { tone(mf(s.root - 12 + ch[0]), t, .45, 'triangle', .3, mus); tone(120, t, .12, 'sine', .35, mus, 40); }
    if (i % 2 === 1) tone(6000, t, .03, 'square', .02, mus);
  }, 60000 / s.bpm / 2);
}
return {
  st, NAMES: Object.keys(FX), init, music, stopMusic,
  sfx: n => { if (ctx && st.sfx && FX[n]) FX[n](ctx.currentTime); },
  set: (k, v) => { st[k] = v; localStorage.setItem('snd', JSON.stringify(st)); apply(); }
};
})();