/* ---------- the wedding (sample data) ---------- */
const EV = [
  { k: 'haldi', name: 'Haldi', day: 10, when: 'Budhvaar, 10 Feb · subah 10 baje', where: 'Zenana Mahal ka aangan', dress: ['#f2c230', '#fff7e0'], dn: 'Peela aur safed', fan: 'fan_yellow', pv: .44, photo: 'haldi', cap: 'Haldi ki pehli chhuan', h: [10, 0], len: 3 },
  { k: 'mehndi', name: 'Mehndi', day: 10, when: 'Budhvaar, 10 Feb · shaam 4 baje', where: 'Bagh wala lawn', dress: ['#6f9a5c', '#e58fae'], dn: 'Hara aur gulabi', fan: 'fan_green', pv: .53, photo: 'mehndi', cap: 'Mehndi ki pehli lakeerein', h: [16, 0], len: 4 },
  { k: 'sangeet', name: 'Sangeet', day: 11, when: 'Guruvaar, 11 Feb · raat 8 baje', where: 'Darbar Hall', dress: ['#8c6bb8', '#d9b468'], dn: 'Lavender aur sunehra', fan: 'fan_lav', pv: .59, photo: 'sangeet', cap: 'Dholak ki pehli thaap', h: [20, 0], len: 4 },
  { k: 'shaadi', name: 'Shaadi', day: 12, when: 'Shukravaar, 12 Feb · phere 7:30 baje', where: 'Jheel kinare mandap', dress: ['#9c2f45', '#d9b468'], dn: 'Laal aur sunehra', fan: 'fan_rose', pv: .51, photo: 'mandap', cap: 'Saat phere, saath saath', h: [18, 0], len: 6 },
  { k: 'reception', name: 'Reception', day: 13, when: 'Shanivaar, 13 Feb · raat 8 baje', where: 'Sheesh Mahal ballroom', dress: ['#f3e3e6', '#2b2233'], dn: 'Blush aur kaala', fan: 'fan_pink', pv: .5, photo: 'reception', cap: 'Nayi jodi, pehli shaam', h: [20, 0], len: 4 },
];
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const q = new URLSearchParams(location.search);
const guest = (q.get('to') || 'Sharma Parivar').slice(0, 40);
const asked = q.get('e') ? q.get('e').split(',').filter(k => EV.some(e => e.k === k)) : EV.map(e => e.k);
const invited = EV.filter(e => asked.includes(e.k));
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ss = k => k * k * (3 - 2 * k);
$('#guest').textContent = guest;
$$('.gname').forEach(n => n.textContent = guest);
$('#who').value = guest;

/* ---------- build ---------- */
const bfly = '<svg class="bfly" viewBox="0 0 20 16"><path d="M10 8C7 1 1 0 1 4s4 5 9 4c-5 1-7 6-4 7s4-4 4-7c0 3 1 8 4 7s1-6-4-7c5 1 9 0 9-4s-6-3-9 4z"/></svg>';
$('#fans').style.setProperty('--n', invited.length);
$('#fans').innerHTML = invited.map((e, i) => `
  <div class="rasm" id="${e.k}">${i % 2 ? '' : bfly}
    <div class="hang"><img src="r/${e.fan}.webp" alt="${e.name} ka pankha" data-pv="${e.pv}"></div>
    <h3>${e.name}</h3><p>${e.when}</p><p><em>${e.where}</em></p>
    <button class="link" type="button" data-ics="${e.k}">Calendar mein jodiye</button>
  </div>`).join('');
$('#frames').innerHTML = invited.map(e => `
  <div class="pocket"><svg class="str" viewBox="0 0 100 30" preserveAspectRatio="none"><path d="M0 4 Q50 26 100 4" vector-effect="non-scaling-stroke"/></svg>
    <span class="peg a"></span><span class="peg b"></span>
    <div class="sleeve"><img src="p/${e.photo}.jpg" alt="${e.cap}" loading="lazy"></div><p>${e.cap}</p></div>`).join('');
$('#dress').innerHTML = invited.map(e => `<div><b>${e.name}</b><span><i style="background:${e.dress[0]}"></i><i style="background:${e.dress[1]}"></i> ${e.dn}</span></div>`).join('');
const heart = '<svg viewBox="0 0 58 54"><path pathLength="160" d="M29 50C8 36 0 22 9 12c8-9 18-4 20 4 2-8 12-13 20-4 9 10 1 24-20 38Z"/></svg>';
$('#cal').innerHTML = ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => `<span class="h">${d}</span>`).join('') + '<span></span>' +
  Array.from({ length: 28 }, (_, i) => {
    const d = i + 1, ev = invited.filter(e => e.day === d).map(e => e.name).join(', ');
    return `<span class="${d === 12 ? 'day12' : ev ? 'ev' : ''}"${ev ? ` title="${ev}"` : ''}>${d === 12 ? heart : ''}${d}</span>`;
  }).join('');
$('#which').innerHTML = invited.map(e => `<label><span><input type="checkbox" name="ev" value="${e.name}" checked> ${e.name}</span><small>${e.day} Feb</small></label>`).join('');
$('#gev').innerHTML = EV.map(e => `<label><input type="checkbox" value="${e.k}" ${e.k !== 'mehndi' ? 'checked' : ''}> ${e.name}</label>`).join('');
// small embroidered sprigs on the page margins, each drifting at its own speed
$$('.sec:not(#hero):not(#rsvp)').forEach((s, i) => {
  const im = Object.assign(document.createElement('img'), { className: 'sprig', src: 'r/corner.webp', alt: '' });
  const left = i % 2 === 0; Object.assign(im.style, { [left ? 'left' : 'right']: '-34px', top: (20 + (i * 37) % 50) + '%', rotate: (left ? -20 : 200) + 'deg' });
  im.dataset.sp = (.08 + (i % 3) * .05).toFixed(2); s.prepend(im);
});

const NAV = [['hero', 'Swagat'], ['letter', 'Nyota'], ['date', 'Tareekh'], ['rasmein', 'Rasmein'], ['moments', 'Chhote pal'], ['wear', 'Kya pehnein'], ['venue', 'Jagah'], ['rsvp', 'Jawab'], ['maker', 'Apna link']];
$('#nav').innerHTML = NAV.map(([id, t]) => `<a href="#${id}">${t}</a>`).join('');
$('#menu').addEventListener('click', () => { const n = $('#nav'); n.hidden = !n.hidden; $('#menu').setAttribute('aria-expanded', !n.hidden); });
$('#nav').addEventListener('click', ev => { if (ev.target.closest('a')) { $('#nav').hidden = true; $('#menu').setAttribute('aria-expanded', false); } });
function toast(t, s) {
  const d = Object.assign(document.createElement('div'), { className: 'toast', role: 'status' });
  d.innerHTML = `${t}<small>${s}</small>`; document.body.append(d); setTimeout(() => d.remove(), 3400);
}

/* countdown */
const T0 = Date.UTC(2027, 1, 12, 14, 0); // 7:30 pm IST
function tick() {
  const s = Math.max(0, (T0 - Date.now()) / 1000);
  const v = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600) };
  for (const b of $$('#count b')) b.textContent = v[b.dataset.k];
}
tick(); setInterval(tick, 60000);

/* calendar files */
function ics(list) {
  const f = n => String(n).padStart(2, '0');
  const body = list.map(e => {
    const s = `202702${f(e.day)}T${f(e.h[0])}${f(e.h[1])}00`, en = `202702${f(e.day)}T${f((e.h[0] + e.len) % 24)}${f(e.h[1])}00`;
    return `BEGIN:VEVENT\r\nUID:${e.k}-aarav-meera@dodoinvites\r\nDTSTAMP:20261221T000000Z\r\nDTSTART;TZID=Asia/Kolkata:${s}\r\nDTEND;TZID=Asia/Kolkata:${en}\r\nSUMMARY:${e.name} · Aarav & Meera\r\nLOCATION:${e.where}\\, Rajmahal Palace\\, Udaipur\r\nEND:VEVENT`;
  }).join('\r\n');
  const blob = new Blob([`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//dodo invites//EN\r\n${body}\r\nEND:VCALENDAR`], { type: 'text/calendar' });
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `aarav-meera-${list.length > 1 ? 'shaadi' : list[0].k}.ics` });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-ics]'); if (!b) return;
  ics(b.dataset.ics === 'all' ? invited : [EV.find(e => e.k === b.dataset.ics)]);
  b.textContent = 'Calendar mein jud gaya';
});

/* RSVP */
let n = 2;
$('#form').addEventListener('click', ev => {
  const b = ev.target.closest('[data-d]'); if (!b) return;
  n = Math.min(12, Math.max(1, n + +b.dataset.d)); $('#n').textContent = n;
});
$('#form').addEventListener('submit', ev => {
  ev.preventDefault();
  const fd = new FormData(ev.target), evs = fd.getAll('ev'), who = fd.get('who') || guest, yes = fd.get('yes') === 'Haan';
  $('#doneline').textContent = yes ? `${who}, ${n} log, ${evs.join(', ') || 'koi rasm nahi'}. Aapka jawab Aarav aur Meera tak pahunch gaya.` : `${who}, aapki kami khalegi. Aapka pyaar pahunch gaya.`;
  const txt = yes ? `Namaste! ${who} ki taraf se: hum ${n} log ${evs.join(', ')} mein aa rahe hain. ${fd.get('msg') || ''}` : `Namaste! ${who} ki taraf se: is baar aa nahi paayenge, dher saara pyaar. ${fd.get('msg') || ''}`;
  $('#wa').href = 'https://wa.me/?text=' + encodeURIComponent(txt);
  ev.target.hidden = true; $('#done').hidden = false;
  toast('Jawab ka preview', 'Yeh demo hai: asli jawab WhatsApp button se jaata hai');
});

/* guest link maker */
function mk() {
  const nm = $('#gname').value.trim() || 'Mehmaan', ks = $$('#gev input:checked').map(i => i.value);
  const url = `${location.origin}${location.pathname}?to=${encodeURIComponent(nm)}&e=${ks.join(',')}`;
  $('#glink').textContent = url;
  $('#gwa').href = 'https://wa.me/?text=' + encodeURIComponent(`${nm}, Aarav aur Meera ki shaadi mein aapko sadar amantran. Apna nyota yahan kholiye: ${url}`);
}
$('#maker').addEventListener('input', mk); mk();
$('#gcopy').addEventListener('click', () => { navigator.clipboard?.writeText($('#glink').textContent); $('#gcopy').textContent = 'Copy ho gaya'; });

/* music: a soft santoor-like loop made in the browser (no file) */
let actx = null, mtimer = 0;
function pluck(f, t, g) {
  const o = actx.createOscillator(), o2 = actx.createOscillator(), v = actx.createGain();
  o.type = 'triangle'; o2.type = 'sine'; o.frequency.value = f; o2.frequency.value = f * 2.01;
  v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + .005); v.gain.exponentialRampToValueAtTime(.0001, t + 1.6);
  o.connect(v); o2.connect(v); v.connect(actx.destination); o.start(t); o2.start(t); o.stop(t + 1.7); o2.stop(t + 1.7);
}
const SCALE = [293.66, 329.63, 369.99, 440, 493.88, 587.33, 659.25, 739.99];
const PAT = [0, 2, 4, 5, 4, 2, 3, 1, 0, 2, 4, 7, 6, 4, 5, 3];
function loop() { const t = actx.currentTime + .05; PAT.forEach((s, i) => pluck(SCALE[s], t + i * .32, i % 4 ? .035 : .055)); }
$('#music').addEventListener('click', () => {
  const on = $('#music').getAttribute('aria-pressed') !== 'true';
  $('#music').setAttribute('aria-pressed', on);
  if (on) { actx = actx || new AudioContext(); actx.resume(); loop(); mtimer = setInterval(loop, PAT.length * 320); } else { clearInterval(mtimer); actx?.suspend(); }
});

/* ---------- opening: pull the ribbon, then the curtain lifts ---------- */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, M = reduce ? 0 : 1;
const card = $('.gcard'), ha = $('.half.a'), hb = $('.half.b'), ba = $('.band.a'), bb = $('.band.b'), pa = $('.pearls.a'), pb = $('.pearls.b'), cur = $('#curtain');
let pull = 0, target = 0, opened = 0, drag = null;
function drawTie(p) {
  const k = ss(clamp(p)), d = clamp(p - .6, 0, 1) / .4;           // past .6 the loose ribbon drops
  ha.style.transform = `translate(${-k * 30}px, ${d * d * 520}px) rotate(${-k * 28 - d * 40}deg)`;
  hb.style.transform = `translate(${k * 30}px, ${d * d * 520}px) rotate(${k * 28 + d * 40}deg)`;
  ba.style.transform = `translateX(${-k * 105}%) rotate(${-d * 8}deg)`; bb.style.transform = `translateX(${k * 105}%) rotate(${d * 8}deg)`;
  pa.style.transform = `rotate(${-k * 70}deg)`; pb.style.transform = `rotate(${k * 70}deg)`;
  pa.style.opacity = pb.style.opacity = 1 - k;
  $('.hint').style.opacity = 1 - k * 2;
}
function open() {
  if (opened) return; opened = performance.now(); target = 1;
  document.body.classList.add('open');
}
const bow = $('#bow');
card.addEventListener('pointerdown', ev => { if (opened || !ev.target.closest('#tie')) return; ev.preventDefault(); drag = { x: ev.clientX, y: ev.clientY, p: pull }; });
addEventListener('pointermove', ev => {
  if (!drag) return;
  target = pull = clamp(drag.p + Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y) / 240);
  if (pull >= .95) { drag = null; open(); }
});
function release(ev) {
  if (!drag) return; const moved = Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y); drag = null;
  if (pull > .4 || (moved < 6 && ev.type === 'pointerup')) open(); else target = 0;
}
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, release);
bow.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); open(); } });
bow.addEventListener('click', open);
$('#skip').addEventListener('click', () => { open(); opened -= 1400; });
if (q.has('open')) { open(); opened -= 4000; }

/* ---------- scroll: every section has its own moving parts ---------- */
let px = 0, tx = 0;
addEventListener('pointermove', ev => { tx = ev.clientX / innerWidth * 2 - 1; }, { passive: true });
const flip = $('#flip'), front = $('.front'), back = $('.back'), cal = $('#cal');
const fans = $$('.rasm').map((el, i) => ({ el, hang: $('.hang', el), img: $('img', el), b: $('.bfly', el), pv: +$('img', el).dataset.pv, ph: i * 1.7 }));
const sleeves = $$('.sleeve img'), sprigs = $$('.sprig'), titles = $$('h2.t');
const pz = $('#hero .pz'), vimg = $('.varch img'), eb = $('.eb'), desk = $$('#desk img');
let draw = 0, last = performance.now();
const rel = el => { const r = el.getBoundingClientRect(); return (r.top + r.height / 2) / innerHeight; };   // 0 = top of screen, 1 = bottom
function sector(open, pv) {           // a fan's leaf revealed from its pivot, from folded (narrow) to fully open
  const a = (14 + open * 152) / 2 * Math.PI / 180, pts = [];
  for (let k = 0; k <= 12; k++) { const t = -a + 2 * a * k / 12; pts.push(`${50 + Math.sin(t) * 95}% ${pv * 100 - Math.cos(t) * 95 / .78}%`); }
  return `polygon(46% 100%, 46% ${pv * 100}%, ${pts.join(', ')}, 54% ${pv * 100}%, 54% 100%)`;
}

function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  const t = now / 1000, H = innerHeight, sy = scrollY;
  px += (tx - px) * Math.min(1, dt * 3);

  // opening
  if (!$('#gate').hidden) {
    pull += (target - pull) * Math.min(1, dt * (opened ? 3 : 10));
    const e = opened ? (now - opened) / 1000 : 0;
    drawTie(opened ? Math.max(pull, clamp(e / .9)) : pull);
    if (!opened) bow.style.transform = `translateY(${Math.sin(t * 1.6) * 4 * M}px)`;
    $('.gb').style.transform = `translateY(${opened ? ss(clamp(e / 1.2)) * 30 : 0}%)`;
    const up = ss(clamp((e - .7) / .6)), lift = ss(clamp((e - 1.6) / 1.2));     // curtain rises over the card, then lifts away
    cur.style.translate = `-50% ${101 - up * 101 - lift * 102}%`;
    card.style.opacity = e > 1.3 ? 0 : 1;
    if (e > 1.3) document.body.classList.remove('tied');
    if (e > 2.9) $('#gate').hidden = true;
  }

  // page
  if (pz) pz.style.transform = innerWidth >= 900 ? `translateY(${Math.min(sy, H) * .08 * M}px) rotate(${px * 1.2 * M}deg)` : `translateY(${Math.min(sy, H) * .3 * M}px) scale(${1 + Math.min(sy, H) / H * .08 * M})`;
  for (const h of titles) h.style.transform = `translateY(${(rel(h) - .5) * 26 * M}px)`;
  for (const s of sprigs) s.style.transform = `translateY(${(rel(s) - .5) * -H * s.dataset.sp * M}px) rotate(${Math.sin(t * .6 + +s.dataset.sp * 40) * 4 * M}deg)`;
  for (const d of desk) d.style.transform = `translateY(${-sy * .06 * M}px) rotate(${px * 2 * M}deg)` + (d.classList.contains('dr') ? ' scale(-1,1)' : '');

  const c = rel(flip), fk = reduce ? 1 : ss(clamp((.78 - c) / .36));            // the card turns over as it reaches the middle
  front.style.transform = `rotateY(${-fk * 180}deg)`; back.style.transform = `rotateY(${180 - fk * 180}deg)`;

  if (rel(cal) < .72) draw = Math.min(1, draw + dt * .8);
  cal.style.setProperty('--draw', ss(draw).toFixed(3));

  const wide = innerWidth >= 900, rs = $('#rasmein').getBoundingClientRect(), rp = clamp(-rs.top / Math.max(1, rs.height - H));
  for (const [i, f] of fans.entries()) {
    const r = rel(f.hang); if (r < -.5 || r > 1.5) continue;
    const o = reduce ? 1 : wide ? ss(clamp(rp * (fans.length + .6) - i))            // desktop: they open one after another along the string
      : ss(clamp(1.25 - Math.abs(r - .45) / .4));                                  // phone: open in the middle, folded at the edges
    f.img.style.clipPath = sector(o, f.pv);
    f.hang.style.transform = `rotate(${Math.sin(t * 1.1 + f.ph) * (3 + (1 - o) * 4) * M}deg)`;
    if (f.b) f.b.style.transform = `translate(${40 + Math.sin(t * .9 + f.ph) * 60}px, ${30 + Math.cos(t * 1.3 + f.ph) * 20}px) scaleX(${Math.sin(t * 14) * .4 + .6})`;
  }
  for (const im of sleeves) { const k = reduce ? 1 : ss(clamp((.95 - rel(im.parentNode)) / .4)); im.style.transform = `translateY(${(1 - k) * -112}%)`; }
  if (vimg) vimg.style.transform = `translateY(${(rel(vimg.parentNode) - .5) * -60 * M - 30}px)`;
  if (eb) eb.style.transform = `translateY(${(rel(eb) - .8) * 80 * M}px)`;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.__inv = {
  open, ready: true, stations: NAV.map(n => n[0]),
  go: id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }),
};
