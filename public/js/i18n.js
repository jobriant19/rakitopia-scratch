(() => {
const D = {
id: {
'nav.studio':'Studio','nav.admin':'Admin',
's.title':'Nama Game','s.new':'Baru','s.def':'Default','s.save':'Simpan','s.run':'Jalankan','s.stop':'Berhenti','s.play':'Main','s.load':'Muat game…',
's.blocks':'Blok','s.hint':'Seret blok ke area. Seret balik untuk hapus.','s.stage':'Arena 3D','s.tip':'Simulasi otomatis. Geser mouse = parallax, klik lantai = riak.',
's.saved':'Tersimpan!','s.full':'Maksimal 10 blok per area. Hapus satu blok untuk menambah yang baru.','s.drop':'Lepas blok di sini','s.err':'Gagal menyimpan',
'ev.start':'Saat game dimulai','ev.key':'Kontrol tombol','ev.collect':'Saat ambil koin/permata','ev.hit':'Saat kena musuh',
'b.say':'Pesan','b.char':'Karakter','b.arena':'Arena','b.floor':'Lantai','b.sound':'Suara','b.score':'Skor +','b.life':'Nyawa −','b.lives':'Atur nyawa','b.goal':'Target skor','b.spawn':'Munculkan','b.speed':'Kecepatan','b.wait':'Tunggu (dtk)','b.effect':'Efek','b.key':'Tombol',
'o.robot':'Robot','o.slime':'Slime','o.rocket':'Roket','o.jungle':'Hutan','o.volcano':'Gunung api','o.ocean':'Laut','o.ice':'Es','o.burst':'Ledakan','o.shake':'Getar','o.flash':'Kilat','o.coin':'Koin','o.gem':'Permata','o.enemy':'Duri',
'k.up':'Maju','k.down':'Mundur','k.left':'Kiri','k.right':'Kanan','k.jump':'Lompat','k.dash':'Lari cepat',
'p.sim':'SIMULASI','p.simhint':'Bot sedang main · tekan Jalankan','p.reload':'ISI ULANG','p.fs':'Main layar penuh','p.exit':'Keluar layar penuh','p.pause':'Jeda','p.paused':'Jeda','p.resume':'Lanjut','p.sound':'Suara','p.music':'Musik','p.sfx':'Efek suara','p.vol':'Volume',
'sfx.coin':'Koin','sfx.gem':'Permata','sfx.heart':'Hati','sfx.jump':'Lompat','sfx.dash':'Lari cepat','sfx.hit':'Terkena','sfx.win':'Menang','sfx.lose':'Kalah','o.ufo':'UFO','o.heart':'Hati',
'b.weapon':'Senjata','b.aim':'Bidik','b.winui':'Layar menang','k.attack':'Serang','k.swap':'Ganti senjata',
'o.golem':'Golem','o.shooter':'Penembak','o.bat':'Kelelawar','o.drone':'Drone','o.ghost':'Hantu',
'w.blaster':'Blaster','w.shotgun':'Senapan sebar','w.laser':'Laser','w.launcher':'Peluncur roket','w.sword':'Pedang energi','w.staff':'Tongkat petir',
'wd.blaster':'Tembakan cepat lurus. Seimbang untuk semua situasi.','wd.shotgun':'Menyebar 5 peluru. Kuat untuk jarak dekat.','wd.laser':'Sinar menembus semua musuh sejajar. Jeda lama.','wd.launcher':'Roket meledak dengan area luas. Lambat tapi dahsyat.','wd.sword':'Tebasan busur di sekitar karakter, menangkis peluru.','wd.staff':'Petir melompat ke hingga 4 musuh terdekat.',
'am.mouse':'Arahkan mouse','am.auto':'Bidik otomatis','am.autofire':'Bidik + tembak otomatis','am.move':'Searah gerak',
'amd.mouse':'Senjata mengikuti kursor. Klik atau tekan tombol Serang untuk menembak.','amd.auto':'Senjata mengunci musuh terdekat. Tembak dengan tombol Serang.','amd.autofire':'Mengunci dan menembak sendiri. Fokus menghindar!','amd.move':'Senjata menghadap arah berjalan.',
'wu.classic':'Klasik','wu.trophy':'Piala emas','wu.fireworks':'Kembang api','wu.podium':'Podium juara','wu.rainbow':'Pelangi',
'wud.classic':'Judul sederhana dengan bintang.','wud.trophy':'Piala berkilau, sinar, dan konfeti.','wud.fireworks':'Kembang api 3D meledak di arena.','wud.podium':'Podium dengan mahkota juara.','wud.rainbow':'Pelangi dengan huruf menari.',
'od.robot':'Layar wajah neon, syal, jetpack.','od.slime':'Tembus pandang, memantul, bunga di kepala.','od.rocket':'Jendela berwajah, tangan melambai.','od.ufo':'Alien pilot dengan lampu berputar.',
'od.jungle':'Kuil, totem obor, air terjun, kupu-kupu.','od.volcano':'Lava, geyser, letusan, rangka naga.','od.ocean':'Karang, ubur-ubur, ikan, kapal karam.','od.ice':'Pinus salju, penguin, igloo, aurora.',
'od.burst':'Ledakan partikel di karakter.','od.shake':'Layar bergetar.','od.flash':'Kilatan cahaya putih.',
'od.coin':'Kumpulkan untuk memicu skor.','od.gem':'Langka, memicu area ambil juga.','od.heart':'Menambah 1 nyawa.','od.enemy':'Darat. Mengejar, lalu menerjang di garis peringatan.','od.golem':'Darat, kuat. Membanting di lingkaran peringatan, lompat untuk menghindar.','od.shooter':'Darat. Menembak dari jauh sepanjang garis bidik merah.','od.bat':'Udara. Menukik ke tanda silang, menyingkirlah.','od.drone':'Udara. Laser menyapu garis peringatan, geser ke samping.','od.ghost':'Udara. Melepas bola pengejar, tembak untuk menghancurkan.',
'p.noweapon':'Belum ada senjata: tambahkan blok Senjata','pk.g.pick':'Benda','pk.g.ground':'Musuh darat','pk.g.air':'Musuh udara','p.kills':'KO','pk.none':'Tidak ada',
'p.ready':'Pratinjau arena. Tekan Jalankan','p.win':'Menang!','p.lose':'Game Over','p.final':'Skor akhir','p.again':'Main lagi','p.nokey':'Tambahkan blok Tombol di area kontrol','p.nogl':'WebGL tidak tersedia di browser ini',
'a.title':'Panel Admin','a.upload':'Unggah aset','a.name':'Nama aset','a.add':'Unggah','a.assets':'Aset tersedia','a.games':'Game tersimpan',
'a.logout':'Keluar','a.login':'Masuk','a.user':'Pengguna','a.pass':'Kata sandi','a.bad':'Pengguna atau kata sandi salah','a.confirm':'Yakin ingin menghapus?','a.empty':'Belum ada','a.open':'Buka'},
en: {
'nav.studio':'Studio','nav.admin':'Admin',
's.title':'Game Name','s.new':'New','s.def':'Default','s.save':'Save','s.run':'Run','s.stop':'Stop','s.play':'Play','s.load':'Load game…',
's.blocks':'Blocks','s.hint':'Drag blocks to an area. Drag back to delete.','s.stage':'3D Arena','s.tip':'Auto simulation. Move mouse = parallax, click floor = ripple.',
's.saved':'Saved!','s.full':'Maximum 10 blocks per area. Remove a block to add a new one.','s.drop':'Drop blocks here','s.err':'Could not save',
'ev.start':'When game starts','ev.key':'Key controls','ev.collect':'When coin/gem collected','ev.hit':'When hit by enemy',
'b.say':'Say','b.char':'Character','b.arena':'Arena','b.floor':'Floor','b.sound':'Sound','b.score':'Score +','b.life':'Life −','b.lives':'Set lives','b.goal':'Goal score','b.spawn':'Spawn','b.speed':'Speed','b.wait':'Wait (sec)','b.effect':'Effect','b.key':'Key',
'o.robot':'Robot','o.slime':'Slime','o.rocket':'Rocket','o.jungle':'Jungle','o.volcano':'Volcano','o.ocean':'Ocean','o.ice':'Ice','o.burst':'Burst','o.shake':'Shake','o.flash':'Flash','o.coin':'Coin','o.gem':'Gem','o.enemy':'Spiker',
'k.up':'Forward','k.down':'Back','k.left':'Left','k.right':'Right','k.jump':'Jump','k.dash':'Dash',
'p.sim':'SIMULATION','p.simhint':'Bot is playing · press Run','p.reload':'RELOAD','p.fs':'Play full screen','p.exit':'Exit full screen','p.pause':'Pause','p.paused':'Paused','p.resume':'Resume','p.sound':'Sound','p.music':'Music','p.sfx':'Sound effects','p.vol':'Volume',
'sfx.coin':'Coin','sfx.gem':'Gem','sfx.heart':'Heart','sfx.jump':'Jump','sfx.dash':'Dash','sfx.hit':'Hit','sfx.win':'Win','sfx.lose':'Lose','o.ufo':'UFO','o.heart':'Heart',
'b.weapon':'Weapon','b.aim':'Aim','b.winui':'Win screen','k.attack':'Attack','k.swap':'Swap weapon',
'o.golem':'Golem','o.shooter':'Shooter','o.bat':'Bat','o.drone':'Drone','o.ghost':'Ghost',
'w.blaster':'Blaster','w.shotgun':'Scatter gun','w.laser':'Laser','w.launcher':'Rocket launcher','w.sword':'Energy sword','w.staff':'Lightning staff',
'wd.blaster':'Fast straight shots. Balanced for any situation.','wd.shotgun':'Spreads 5 pellets. Strong up close.','wd.laser':'A beam piercing every enemy in line. Long cooldown.','wd.launcher':'Rocket with a wide blast. Slow but devastating.','wd.sword':'Arc slash around the character, deflects bullets.','wd.staff':'Lightning chains to up to 4 nearest enemies.',
'am.mouse':'Mouse aim','am.auto':'Auto aim','am.autofire':'Auto aim + fire','am.move':'Move direction',
'amd.mouse':'Weapon follows the cursor. Click or press Attack to fire.','amd.auto':'Weapon locks the nearest enemy. Fire with Attack.','amd.autofire':'Locks and fires by itself. Focus on dodging!','amd.move':'Weapon faces the walking direction.',
'wu.classic':'Classic','wu.trophy':'Golden trophy','wu.fireworks':'Fireworks','wu.podium':'Champion podium','wu.rainbow':'Rainbow',
'wud.classic':'Simple title with stars.','wud.trophy':'Shiny trophy, rays and confetti.','wud.fireworks':'3D fireworks burst in the arena.','wud.podium':'Podium with a champion crown.','wud.rainbow':'Rainbow with dancing letters.',
'od.robot':'Neon face screen, scarf, jetpack.','od.slime':'Translucent, bouncy, flower on top.','od.rocket':'Window with a face, waving hands.','od.ufo':'Alien pilot with spinning lights.',
'od.jungle':'Temples, torch totems, waterfall, butterflies.','od.volcano':'Lava, geysers, eruptions, dragon bones.','od.ocean':'Coral, jellyfish, fish, shipwreck.','od.ice':'Snowy pines, penguins, igloo, aurora.',
'od.burst':'Particle burst on the character.','od.shake':'Screen shake.','od.flash':'White flash.',
'od.coin':'Collect to trigger score.','od.gem':'Rare, also triggers the collect area.','od.heart':'Adds 1 life.','od.enemy':'Ground. Chases, then lunges along the warning line.','od.golem':'Ground, tough. Slams in the warning circle, jump to dodge.','od.shooter':'Ground. Fires from afar along a red aim line.','od.bat':'Air. Dives at the cross mark, step aside.','od.drone':'Air. Laser sweeps the warning line, sidestep.','od.ghost':'Air. Releases homing orbs, shoot them down.',
'p.noweapon':'No weapon yet: add a Weapon block','pk.g.pick':'Items','pk.g.ground':'Ground enemies','pk.g.air':'Air enemies','p.kills':'KO','pk.none':'None',
'p.ready':'Arena preview. Press Run','p.win':'You win!','p.lose':'Game Over','p.final':'Final score','p.again':'Play again','p.nokey':'Add a Key block in the controls area','p.nogl':'WebGL is not available in this browser',
'a.title':'Admin Panel','a.upload':'Upload asset','a.name':'Asset name','a.add':'Upload','a.assets':'Available assets','a.games':'Saved games',
'a.logout':'Log out','a.login':'Log in','a.user':'Username','a.pass':'Password','a.bad':'Wrong username or password','a.confirm':'Delete this item?','a.empty':'None yet','a.open':'Open'}
};
let L = localStorage.getItem('lang') || 'id';
window.t = k => (D[L] || D.id)[k] || k;
function apply() {
  document.documentElement.lang = L;
  document.querySelectorAll('[data-i18n]').forEach(e => e.textContent = t(e.dataset.i18n));
  document.querySelectorAll('[data-ph]').forEach(e => e.placeholder = t(e.dataset.ph));
  document.querySelectorAll('#lang button').forEach(b => b.classList.toggle('on', b.dataset.l === L));
  window.onLang && window.onLang();
}
{
  document.querySelectorAll('#lang button').forEach(b => b.onclick = () => { L = b.dataset.l; localStorage.setItem('lang', L); apply(); });
  document.getElementById('theme').onclick = () => {
    const d = document.documentElement, n = d.dataset.theme === 'dark' ? 'light' : 'dark';
    d.dataset.theme = n; d.dataset.sw = n === 'dark' ? 'night' : 'day'; localStorage.setItem('theme', n);
    clearTimeout(window.__sw); window.__sw = setTimeout(() => delete d.dataset.sw, 1000);
  };
  apply();
}
})();