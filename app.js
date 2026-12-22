const $ = s => document.querySelector(s);
document.querySelectorAll('[data-c]').forEach(e => e.innerHTML = CONFIG[e.dataset.c]);
document.querySelectorAll('.names').forEach(e => e.innerHTML = `${CONFIG.bride}<br>&amp;<br>${CONFIG.groom}`);
$('#events').innerHTML = CONFIG.events.map(e => `<article class="card"><img src="art/${e.name.toLowerCase()}.svg" alt="" width="110"><h3 class="script">${e.name}</h3>
<p>${e.date}<br>${e.time}</p><p>${e.venue}</p>
<a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(e.map)}">Get Directions</a></article>`).join('');

// Audio
const music = $('#music'), sound = $('#sound');
music.src = CONFIG.audio;
const sync = () => sound.classList.toggle('off', music.paused || music.muted);
['play','pause','volumechange','error'].forEach(n => music.addEventListener(n, sync));
const play = () => music.play().catch(sync);
sound.onclick = () => { if (music.paused || music.muted) { music.muted = false; play(); } else music.pause(); };
sync();

// Curtain and optional auto-scroll
let timer;
const stop = () => clearInterval(timer);
['touchstart','wheel','mousedown','keydown'].forEach(n => addEventListener(n, stop, {passive:true}));
function enter(auto) {
  $('#gate').classList.add('open');
  document.body.classList.remove('locked');
  if (auto) setTimeout(() => timer = setInterval(() => scrollBy(0, 1), 30), 2000);
}
$('#open').onclick = () => { play(); enter($('#auto').checked); };
$('#skip').onclick = () => enter(false);

// Three scratch tiles: day, month, year
const [dd, mm, yy] = CONFIG.saveDate.split('.');
const parts = [dd, new Date(yy, mm - 1).toLocaleString('en', {month: 'long'}), yy];
$('#tiles').innerHTML = parts.map(p => `<div><b>${p}</b><canvas width="100" height="120"></canvas></div>`).join('');
let cheered = false;
const finish = c => {
  c.classList.add('done');
  if (!cheered && !document.querySelector('#tiles canvas:not(.done)')) { cheered = true; setTimeout(() => $('#bless').click(), 200); }
};
document.querySelectorAll('#tiles canvas').forEach(c => {
  const g = c.getContext('2d'), foil = g.createLinearGradient(0, 0, 100, 120);
  [['0', '#b8934e'], ['.5', '#f6e3b0'], ['1', '#c29c58']].forEach(([s, col]) => foil.addColorStop(+s, col));
  g.fillStyle = foil; g.fillRect(0, 0, 100, 120);
  g.globalCompositeOperation = 'destination-out';
  let down = false, hits = 0;
  c.onpointerdown = e => { down = true; c.setPointerCapture(e.pointerId); c.onpointermove(e); };
  c.onpointermove = e => {
    if (!down) return;
    const r = c.getBoundingClientRect();
    g.beginPath(); g.arc((e.clientX - r.left) * 100 / r.width, (e.clientY - r.top) * 120 / r.height, 18, 0, 7); g.fill();
    if (++hits > 14) finish(c);
  };
  c.onpointerup = c.onpointercancel = () => down = false;
});
$('#reveal').onclick = () => document.querySelectorAll('#tiles canvas').forEach(finish);

// Countdown
function tick() {
  const s = Math.max(0, Math.floor((new Date(CONFIG.countdownTarget) - Date.now()) / 1000));
  const v = {Days: s / 86400, Hours: s / 3600 % 24, Mins: s / 60 % 60, Secs: s % 60};
  $('#count').innerHTML = Object.entries(v).map(([k, n]) => `<div><b>${Math.floor(n)}</b>${k}</div>`).join('');
}
tick(); setInterval(tick, 1000);

// Carousel
const track = $('#track'), total = CONFIG.photos.length;
track.innerHTML = CONFIG.photos.map((p, i) => `<figure>${p ? `<img src="${p}" alt="Couple photo ${i + 1}" loading="lazy">` : `<div>Photo ${i + 1}</div>`}</figure>`).join('');
$('#dots').innerHTML = '<i></i>'.repeat(total);
const current = () => Math.round(track.scrollLeft / track.clientWidth) || 0;
const go = i => track.scrollTo({left: (i + total) % total * track.clientWidth, behavior: 'smooth'});
const mark = () => [...$('#dots').children].forEach((d, i) => d.classList.toggle('on', i === current()));
track.onscroll = mark; mark();
$('#prev').onclick = () => go(current() - 1);
$('#next').onclick = () => go(current() + 1);

// RSVP
const send = async e => {
  e.preventDefault();
  const form = e.target, status = form.querySelector('[role=status]'), button = form.querySelector('button');
  if (!form.elements.name.value.trim()) return status.textContent = 'Please enter your name.';
  if (!CONFIG.rsvpEndpoint) return status.textContent = 'Online RSVP is not set up yet, so this was not sent.';
  button.disabled = true; status.textContent = 'Sending...';
  try {
    const res = await fetch(CONFIG.rsvpEndpoint, {method: 'POST', body: new URLSearchParams(new FormData(form)), headers: {Accept: 'application/json'}});
    if (!res.ok || (await res.json()).ok !== true) throw new Error(res.status);
    form.reset(); status.textContent = 'Thank you, your message has been sent.';
    if (form.id === 'wish') $('#bless').click();
  } catch { status.textContent = 'Could not send. Check your connection and try again.'; }
  button.disabled = false;
};

$('#rsvp').onsubmit = $('#wish').onsubmit = send;

// Blessings: petals and butterflies
$('#bless').onclick = () => {
  for (let i = 0; i < 24; i++) {
    const p = document.createElement('span');
    p.className = 'fall'; p.textContent = ['🌸', '🌿', '🦋'][i % 3];
    p.style.left = Math.random() * 95 + 'vw';
    p.style.animationDelay = Math.random() + 's';
    p.onanimationend = () => p.remove();
    document.body.append(p);
  }
};

// Ambient falling petals after the doors open
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(() => {
  if (document.body.classList.contains('locked') || document.hidden) return;
  const p = document.createElement('i');
  p.className = 'fall petal';
  p.style.left = Math.random() * 100 + 'vw';
  p.onanimationend = () => p.remove();
  document.body.append(p);
}, 600);

// Theme switcher
const themes = ['ivory', 'emerald', 'rose'];
let theme = 0;
try { theme = Math.max(0, themes.indexOf(localStorage.getItem('theme-v2'))); } catch {}
const paint = () => document.documentElement.dataset.theme = themes[theme];
$('#theme').onclick = () => {
  theme = (theme + 1) % themes.length; paint();
  try { localStorage.setItem('theme-v2', themes[theme]); } catch {}
};
paint();

// Gold sparkles where the guest touches
addEventListener('pointerdown', e => {
  for (let i = 0; i < 8; i++) {
    const s = document.createElement('i');
    s.className = 'spark';
    s.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;--x:${Math.cos(i * .785) * 45}px;--y:${Math.sin(i * .785) * 45}px`;
    s.onanimationend = () => s.remove();
    document.body.append(s);
  }
});

// Timeline items rise into view as they are reached
const seen = new IntersectionObserver(list => list.forEach(x => x.isIntersecting && x.target.classList.add('in')), {threshold: .2});
document.querySelectorAll('.card').forEach(c => seen.observe(c));
