// Mesin game: dipakai oleh pratinjau Studio dan halaman /play
window.QB = (() => {
const sleep = ms => new Promise(r => setTimeout(r, ms));
function run(el, cfg, assets) {
  const A = id => assets.find(a => a.id == id), Q = cfg.questions || [], sc = cfg.scripts || {};
  const S = { score: 0, lives: 3, i: 0 };
  let alive = true;
  el.innerHTML = '<div class="bgi"></div><div class="hud"><b></b><b></b></div><div class="msg"></div><img class="spr" alt=""><div class="qa"></div><div class="fin"></div>';
  const $ = s => el.querySelector(s), hud = el.querySelectorAll('.hud b');
  const upd = () => { hud[0].textContent = '⭐ ' + t('p.score') + ': ' + S.score; hud[1].textContent = '❤️'.repeat(Math.max(S.lives, 0)); };
  const confetti = () => {
    for (let k = 0; k < 26; k++) {
      const s = document.createElement('span');
      s.className = 'cf'; s.textContent = ['🎉', '⭐', '✨', '🎈'][k % 4];
      s.style.left = Math.random() * 100 + '%'; s.style.animationDelay = Math.random() * .4 + 's';
      el.appendChild(s); setTimeout(() => s.remove(), 2600);
    }
  };
  const act = {
    say: async b => { const m = $('.msg'); m.textContent = b.v || ''; m.classList.add('on'); await sleep(1100); m.classList.remove('on'); },
    score: async b => { S.score += +b.v || 0; upd(); },
    life: async b => { S.lives -= +b.v || 0; upd(); },
    sound: async b => { const a = A(b.v); if (a) new Audio(a.url).play().catch(() => {}); },
    image: async b => { const a = A(b.v), i = $('.spr'); if (a) { i.src = a.url; i.classList.remove('pop'); void i.offsetWidth; i.classList.add('pop', 'on'); } },
    bg: async b => { const a = A(b.v); $('.bgi').style.backgroundImage = a ? `url(${a.url})` : ''; },
    wait: async b => { await sleep((+b.v || 1) * 1000); },
    effect: async b => { if (b.v === 'shake') { el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 600); } else confetti(); }
  };
  const exec = async list => { for (const b of list || []) { if (!alive) return; if (act[b.t]) await act[b.t](b); } };
  const finish = async () => {
    $('.qa').innerHTML = '';
    await exec(sc.end);
    if (!alive) return;
    const f = $('.fin');
    f.innerHTML = '<h2></h2><p></p><button class="btn"></button>';
    f.querySelector('h2').textContent = '🏁 ' + t('p.done');
    f.querySelector('p').textContent = t('p.final') + ': ' + S.score;
    const b = f.querySelector('button'); b.textContent = t('p.again');
    b.onclick = () => { alive = false; run(el, cfg, assets); };
    f.classList.add('on');
  };
  const ask = () => {
    if (!alive) return;
    if (!Q.length) { $('.msg').textContent = t('p.empty'); $('.msg').classList.add('on'); return; }
    if (S.i >= Q.length || S.lives <= 0) return finish();
    const q = Q[S.i], box = $('.qa');
    box.classList.remove('lock');
    box.innerHTML = '<div class="q"></div><div class="os"></div>';
    box.firstChild.textContent = (S.i + 1) + '/' + Q.length + '  ' + (q.q || '');
    q.o.forEach((o, k) => {
      if (!o) return;
      const b = document.createElement('button'); b.textContent = o;
      b.onclick = async () => {
        box.classList.add('lock'); b.classList.add(k == q.c ? 'ok' : 'bad');
        await exec(k == q.c ? sc.right : sc.wrong);
        S.i++; ask();
      };
      box.lastChild.appendChild(b);
    });
  };
  upd();
  exec(sc.start).then(ask);
  return { stop() { alive = false; } };
}
return { run };
})();
