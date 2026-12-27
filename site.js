const root = document.documentElement;
const mode = document.querySelector('.mode');
const copy = document.querySelector('.copy');
const toast = document.querySelector('.toast');
const contents = document.querySelector('details');
const narrow = matchMedia('(max-width: 900px)');
const links = [...contents.querySelectorAll('a')];
const sections = links.map(a => document.getElementById(a.hash.slice(1)));
const list = contents.querySelector('nav');

function updateMode() {
  mode.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
  mode.title = root.dataset.theme === 'dark' ? 'Use light mode' : 'Use dark mode';
}
mode.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('ct-theme', root.dataset.theme); } catch {}
  updateMode();
});
updateMode();

document.querySelector('.print').addEventListener('click', () => window.print());
let reset;
copy.addEventListener('click', async () => {
  const url = new URL(location.href);
  url.search = '';
  if (!sections.some(s => '#'+s.id === url.hash)) url.hash = '';
  try {
    await navigator.clipboard.writeText(url.href);
    copy.classList.add('copied');
    toast.textContent = 'Link copied';
    clearTimeout(reset);
    reset = setTimeout(() => { copy.classList.remove('copied'); toast.textContent = ''; }, 2100);
  } catch {
    window.prompt('Copy this link', url.href);
  }
});
document.querySelectorAll('button[hidden]').forEach(b => b.hidden = false);

function setContentsLayout() { contents.open = !narrow.matches; }
setContentsLayout();
narrow.addEventListener('change', setContentsLayout);
links.forEach(a => a.addEventListener('click', () => {
  if (narrow.matches) contents.open = false;
}));

let active;
function highlight() {
  const nearBottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
  let index = 0;
  sections.forEach((section, i) => {
    if (nearBottom || section.getBoundingClientRect().top <= 90) index = i;
  });
  const link = links[index];
  if (active === link) return;
  active?.removeAttribute('aria-current');
  link.setAttribute('aria-current', 'location');
  active = link;
  if (!narrow.matches && contents.open) {
    const delta = link.getBoundingClientRect().top - list.getBoundingClientRect().top;
    if (delta < 0 || delta + link.offsetHeight > list.clientHeight) list.scrollTop += delta - list.clientHeight / 2;
  }
}
window.addEventListener('scroll', highlight, {passive:true});
window.addEventListener('resize', highlight);
window.addEventListener('pageshow', highlight);
highlight();
