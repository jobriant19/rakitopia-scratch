// UI header: tab bar bergeser halus + status toggle tema
(() => {
const bar = document.getElementById('tabs'), pill = bar.querySelector('.pill'), tabs = [...bar.querySelectorAll('.tab')];
const home = Math.max(0, tabs.findIndex(x => x.classList.contains('on')));
const put = i => {
  const x = tabs[i];
  pill.style.transform = `translateX(${x.offsetLeft}px)`;
  pill.style.width = x.offsetWidth + 'px';
  tabs.forEach((y, j) => y.classList.toggle('hot', j === i));
};
const jump = i => { pill.style.transition = 'none'; put(i); pill.offsetWidth; pill.style.transition = ''; };

// Mulai dari tab sebelumnya lalu meluncur ke tab sekarang (animasi antar halaman)
const prev = sessionStorage.getItem('tab');
if (prev !== null && tabs[+prev] && +prev !== home) jump(+prev); else jump(home);
requestAnimationFrame(() => put(home));

tabs.forEach((x, i) => {
  x.onmouseenter = x.onfocus = () => put(i);
  x.onclick = () => sessionStorage.setItem('tab', i);
});
bar.onmouseleave = () => put(home);
addEventListener('resize', () => jump(home));

const th = document.getElementById('theme');
const sync = () => th.setAttribute('aria-checked', document.documentElement.dataset.theme === 'dark');
sync(); th.addEventListener('click', sync);
})();
