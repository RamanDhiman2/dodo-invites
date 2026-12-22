import { world3d, S } from './world3d.js';
/* ---------- the wedding (sample data) ---------- */
const EV = [
  { k: 'haldi', name: 'Haldi', day: 10, when: 'Budhvaar, 10 Feb · subah 10 baje', where: 'Zenana Mahal ka aangan', dress: ['#f2c230', '#fff7e0'], dn: 'Peela aur safed', fan: 'fan_yellow', photo: 'haldi', cap: 'Haldi ka aangan', h: [10, 0], len: 3 },
  { k: 'mehndi', name: 'Mehndi', day: 10, when: 'Budhvaar, 10 Feb · shaam 4 baje', where: 'Bagh wala lawn', dress: ['#6f9a5c', '#e58fae'], dn: 'Hara aur gulabi', fan: 'fan_green', photo: 'mehndi', cap: 'Mehndi ka bagh', h: [16, 0], len: 4 },
  { k: 'sangeet', name: 'Sangeet', day: 11, when: 'Guruvaar, 11 Feb · raat 8 baje', where: 'Darbar Hall', dress: ['#8c6bb8', '#d9b468'], dn: 'Lavender aur sunehra', fan: 'fan_lav', photo: 'sangeet', cap: 'Sangeet ka stage', h: [20, 0], len: 4 },
  { k: 'shaadi', name: 'Shaadi', day: 12, when: 'Shukravaar, 12 Feb · phere 7:30 baje', where: 'Jheel kinare mandap', dress: ['#9c2f45', '#d9b468'], dn: 'Laal aur sunehra', fan: 'fan_rose', photo: 'mandap', cap: 'Phere ka mandap', h: [18, 0], len: 6 },
  { k: 'reception', name: 'Reception', day: 13, when: 'Shanivaar, 13 Feb · raat 8 baje', where: 'Sheesh Mahal ballroom', dress: ['#f3e3e6', '#2b2233'], dn: 'Blush aur kaala', fan: 'fan_pink', photo: 'reception', cap: 'Reception hall', h: [20, 0], len: 4 },
];
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const q = new URLSearchParams(location.search);
const guest = (q.get('to') || 'Sharma Parivar').slice(0, 40);
const asked = q.get('e') ? q.get('e').split(',').filter(k => EV.some(e => e.k === k)) : EV.map(e => e.k);
const invited = EV.filter(e => asked.includes(e.k));
$('#guest').textContent = guest;
$$('.gname').forEach(n => n.textContent = guest);

/* ---------- build ---------- */
$('#fans').innerHTML = invited.map((e, i) => `
  <div class="stop" id="${e.k}"><div class="txt ${i % 2 ? 'l' : 'r'}"><h3>${e.name}</h3><p>${e.when}</p><p><em>${e.where}</em></p>
      <p class="dress"><i style="background:${e.dress[0]}"></i><i style="background:${e.dress[1]}"></i> ${e.dn}</p>
      <button class="btn ghost" type="button" data-ics="${e.k}">Calendar mein jodiye</button></div></div>`).join('');

const shots = invited.map(e => ({ img: `p/${e.photo}.jpg`, cap: e.cap, back: `${e.name}<br>${e.where}` }))
  .concat([{ img: 'p/hero.jpg', cap: 'Swagat dwaar', back: 'Mehmaan yahin se<br>andar aayenge' }]);


const heart = '<svg viewBox="0 0 58 54"><path pathLength="160" d="M29 50C8 36 0 22 9 12c8-9 18-4 20 4 2-8 12-13 20-4 9 10 1 24-20 38Z"/></svg>';
$('#cal').innerHTML = ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => `<span class="h">${d}</span>`).join('') + '<span></span>' +
  Array.from({ length: 28 }, (_, i) => {
    const d = i + 1, ev = invited.filter(e => e.day === d).map(e => e.name).join(', ');
    return `<span class="${d === 12 ? 'day' : ev ? 'ev' : ''}"${ev ? ` title="${ev}"` : ''}>${d === 12 ? heart : ''}${d}</span>`;
  }).join('');
$('#which').insertAdjacentHTML('beforeend', invited.map(e => `<label><input type="checkbox" name="ev" value="${e.name}" checked> ${e.name}</label>`).join(''));
$('#gev').innerHTML = EV.map(e => `<label><input type="checkbox" value="${e.k}" ${e.k !== 'mehndi' ? 'checked' : ''}> ${e.name}</label>`).join('');

const NAV = [['hero', 'Swagat'], ['letter', 'Nyota'], ['date', 'Tareekh'], ['rasmein', 'Rasmein'], ['venue', 'Jagah'], ['rsvp', 'Jawab'], ['maker', 'Apna link']];
$('#nav').innerHTML = NAV.map(([id, t]) => `<a href="#${id}">${t}</a>`).join('');
$('#menu').addEventListener('click', () => { const n = $('#nav'); n.hidden = !n.hidden; $('#menu').setAttribute('aria-expanded', !n.hidden); });
$('#nav').addEventListener('click', ev => { if (ev.target.closest('a')) { $('#nav').hidden = true; $('#menu').setAttribute('aria-expanded', false); } });

function toast(t) {
  const d = Object.assign(document.createElement('div'), { className: 'toast', textContent: t, role: 'status' });
  document.body.append(d); setTimeout(() => d.remove(), 2600);
}

/* countdown */
const T0 = Date.UTC(2027, 1, 12, 14, 0); // 7:30 pm IST
function tick() {
  const s = Math.max(0, (T0 - Date.now()) / 1000);
  const v = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60) };
  for (const b of $$('#count b')) b.textContent = String(v[b.dataset.k]).padStart(2, '0');
}
tick(); setInterval(tick, 20000);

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
  const fd = new FormData(ev.target), evs = fd.getAll('ev');
  $('#doneline').textContent = `${guest}, ${n} log, ${evs.join(', ') || 'koi rasm nahi'}. Aapka jawab Aarav aur Meera tak pahunch gaya.`;
  const txt = `Namaste! ${guest} ki taraf se: hum ${n} log ${evs.join(', ')} mein aa rahe hain. Khaana: ${fd.get('food')}. ${fd.get('msg') || ''}`;
  $('#wa').href = 'https://wa.me/?text=' + encodeURIComponent(txt);
  ev.target.hidden = true; $('#done').hidden = false;
  toast('Jawab bhej diya');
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

/* ---------- opening: pull the ribbon ---------- */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FANS = { fan_yellow: [700, 856], fan_green: [700, 1101], fan_lav: [700, 977], fan_rose: [700, 908], fan_pink: [700, 783] };
const world = world3d($('#world'), reduce, { fans: invited.map(e => ({ img: `r/${e.fan}.webp`, w: FANS[e.fan][0], h: FANS[e.fan][1] })), shots });
const bow = $('#bow'), ha = $('.half.a'), hb = $('.half.b'), ba = $('.band.a'), bb = $('.band.b');
let pull = 0, target = 0, opened = false, drag = null;
const ease = x => 1 - Math.pow(1 - x, 3);
function drawBow(p) {
  const k = ease(Math.min(1, p)), fly = Math.max(0, p - 1);            // p>1: halves leave the screen
  const dx = k * 18 + fly * 90, rot = k * 16 + fly * 50, dy = fly * 30;
  ha.style.transform = `translate(${-dx}vw, ${dy}vh) rotate(${-rot}deg) rotateY(${k * 25}deg)`;
  hb.style.transform = `translate(${dx}vw, ${dy}vh) rotate(${rot}deg) rotateY(${-k * 25}deg)`;
  ba.style.transform = `translateX(${-dx * 1.4}vw)`; bb.style.transform = `translateX(${dx * 1.4}vw)`;
  const g = $('#gate'); g.style.opacity = p > 1 ? Math.max(0, 1 - fly * 2.2) : 1;
  for (const el of $$('#gate .to, #gate .names, #gate .hint, #skip')) el.style.opacity = Math.max(0, 1 - k * 1.6);
}
function open() {
  if (opened) return; opened = true; target = 2;
  document.body.classList.remove('tied'); document.body.classList.add('open'); world.open();
  scrollTo(0, 0);
}
bow.addEventListener('pointerdown', ev => { if (opened) return; ev.preventDefault(); drag = { x: ev.clientX, y: ev.clientY, p: pull }; bow.style.cursor = 'grabbing'; });
addEventListener('pointermove', ev => {
  if (!drag) return;
  const d = Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y);
  target = pull = Math.min(1, drag.p + d / Math.min(260, innerWidth * .5));
  if (pull >= 1) { drag = null; bow.style.cursor = ''; open(); }
});
function release(ev) {
  if (!drag) return; const moved = Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y);
  if (ev.type === 'pointerup') pull = Math.max(pull, Math.min(1, drag.p + moved / Math.min(260, innerWidth * .5)));
  drag = null; bow.style.cursor = '';
  if (pull > .45 || (moved < 6 && ev.type === 'pointerup')) open(); else target = 0;
}
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, release);
bow.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); open(); } });
$('#skip').addEventListener('click', open);
bow.addEventListener('click', open);
if (q.has('open')) { open(); pull = 3; }

/* ---------- motion: pointer, tilt, scroll ---------- */
let px = 0, py = 0, tx = 0, ty = 0;
addEventListener('pointermove', ev => { tx = ev.clientX / innerWidth * 2 - 1; ty = ev.clientY / innerHeight * 2 - 1; }, { passive: true });
addEventListener('deviceorientation', ev => {
  if (ev.gamma == null) return;
  tx = Math.max(-1, Math.min(1, ev.gamma / 25)); ty = Math.max(-1, Math.min(1, (ev.beta - 45) / 25));
}, { passive: true });

/* the film: camera poses tied to places on the page (like the dodo properties walk) */
let marks = [];
const mix = (a, b, k) => a + (b - a) * k, mix3 = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const ss = k => k * k * (3 - 2 * k);
function measure() {
  const vh = innerHeight, wide = innerWidth > 820, Y = el => el.getBoundingClientRect().top + scrollY, L = [];
  const add = (y, p, l, side = 0) => L.push({ y, p, l, sx: wide ? side * .17 : 0, sy: wide ? 0 : (side ? .2 : 0) });
  const far = wide ? 1 : 1.35, P = (x, y, z, lx, ly = 0, lz = 0) => [lx + (x - lx) * far, ly + (y - ly) * far, lz + (z - lz) * far];
  const sec = id => document.getElementById(id), end = el => Y(el) + el.offsetHeight - vh;
  add(0, P(S.hero - 1.5, .6, 12.5, S.hero, .4), [S.hero, .4, 0]);
  add(end(sec('hero')), P(S.hero + 1.2, .2, 8.6, S.hero, .2), [S.hero, .2, 0]);
  add(Y(sec('letter')) - vh * .2, P(S.letter - 3, 1.4, 10.5, S.letter, .8), [S.letter, .8, 0], 1);
  add(end(sec('letter')), P(S.letter + 2, .4, 8.5, S.letter, .8), [S.letter, .8, 0], 1);
  add(Y(sec('date')) - vh * .2, P(S.date + 3, 1.6, 10.5, S.date, .8), [S.date, .8, 0], -1);
  add(end(sec('date')), P(S.date - 2, .2, 8.5, S.date, .8), [S.date, .8, 0], -1);
  const fx = S.fanAt, mid = (fx[0][0] + fx[fx.length - 1][0]) / 2;
  add(Y(sec('rasmein')) - vh * .15, P(mid, 1.2, 25, mid, 1.2), [mid, 1.2, 0]);
  $$('.stop').forEach((st, i) => {
    const [x, y, z] = fx[i], side = i % 2 ? -1 : 1;
    add(Y(st) - vh * .3, P(x + side * 1.6, y + .4, z + 7, x, y, z), [x, y, z], side);
    add(Y(st) + st.offsetHeight - vh * .9, P(x - side * .8, y, z + 6, x, y, z), [x, y, z], side);
  });
  const [l0, l1] = S.lineEnds;
  add(Y(sec('yaadein')) - vh * .1, P(l0 - 2, 1.4, 9, l0 + 1.5, .6), [l0 + 1.5, .6, 0]);
  add(end(sec('yaadein')), P(l1 + 1, 1.4, 9, l1 - 1.5, .6), [l1 - 1.5, .6, 0]);
  add(Y(sec('venue')) - vh * .2, P(S.palace - 4, .6, 16, S.palace, .3), [S.palace, .3, 0], 1);
  add(end(sec('venue')), P(S.palace + 1, .2, 10, S.palace, .3), [S.palace, .3, 0], 1);
  add(Y(sec('rsvp')) - vh * .2, P(S.rsvp + 2, 1.5, 10, S.rsvp, 1), [S.rsvp, 1, 0], -1);
  add(end(sec('rsvp')), P(S.rsvp - 1, .8, 8.5, S.rsvp, 1), [S.rsvp, 1, 0], -1);
  add(Y(sec('maker')) - vh * .2, P(S.maker - 2, 1.5, 10, S.maker, 1), [S.maker, 1, 0], 1);
  add(end(sec('maker')), P(S.maker + 1, .8, 8.5, S.maker, 1), [S.maker, 1, 0], 1);
  add(Y(sec('end')) - vh * .2, P(S.end - 2, .4, 14, S.end, .4), [S.end, .4, 0]);
  add(end(sec('end')), P(S.end, .6, 8.5, S.end, .9), [S.end, .9, 0]);
  marks = L.sort((a, b) => a.y - b.y);
}
function poseAt(y) {
  const L = marks; let i = 0; while (i < L.length - 1 && L[i + 1].y <= y) i++;
  const a = L[i], b = L[Math.min(L.length - 1, i + 1)], k = b === a ? 0 : ss(Math.max(0, Math.min(1, (y - a.y) / Math.max(1, b.y - a.y))));
  return { p: mix3(a.p, b.p, k), l: mix3(a.l, b.l, k), sx: mix(a.sx, b.sx, k), sy: mix(a.sy, b.sy, k) };
}
const GATE = { p: [0, 0, 11], l: [0, 0, 0], sx: 0, sy: 0 };
let fly = 0, smooth = null;
measure(); addEventListener('resize', measure); document.fonts?.ready.then(measure);
const cal = $('#cal'); let draw = 0;
let lastY = scrollY, vy = 0, last = performance.now();

function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  const t = now / 1000, H = innerHeight, sy = scrollY;
  px += (tx - px) * Math.min(1, dt * 4); py += (ty - py) * Math.min(1, dt * 4);
  vy += ((sy - lastY) / Math.max(dt, .001) - vy) * .2; lastY = sy;
  const m = reduce ? 0 : 1;

  pull += (target - pull) * Math.min(1, dt * (opened ? 2.2 : 9));
  drawBow(pull);
  if (!opened) bow.style.transform = `translateY(${Math.sin(t * 1.6) * 6 * m}px) rotateY(${px * 10 * m}deg) rotateX(${-py * 8 * m}deg)`;
  if (opened && pull > 1.95) $('#gate').hidden = true;

  if (opened) fly = Math.min(1, fly + dt / 1.8);
  const want = poseAt(sy), f = ss(m ? fly : 1), goal = { p: mix3(GATE.p, want.p, f), l: mix3(GATE.l, want.l, f), sx: mix(0, want.sx, f), sy: mix(0, want.sy, f) };
  if (!smooth || !m) smooth = goal;
  else { const k = Math.min(1, dt * 5); smooth = { p: mix3(smooth.p, goal.p, k), l: mix3(smooth.l, goal.l, k), sx: mix(smooth.sx, goal.sx, k), sy: mix(smooth.sy, goal.sy, k) }; }
  world.frame(t, dt, smooth, px, py, Math.max(-1, Math.min(1, vy / 2500)) * m);

  const cr = cal.getBoundingClientRect();
  if (cr.top < H * .7) draw = Math.min(1, draw + dt * .9);
  cal.style.setProperty('--draw', ease(draw).toFixed(3));
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.__inv = {
  open, ready: true, stations: NAV.map(n => n[0]),
  go: id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }),
  pull: v => { target = pull = v; },
};
