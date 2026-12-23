'use strict';
const PK = [
  { id: 'b1', n: 'Mehndi', u: 'مہندی', l: ['Fresh, bright makeup', 'Hairstyling with flowers', 'Jewellery setting', 'Touch-up kit for the night'], p: 25000, m: 150, img: 'henna', bg: '#f2b01e', fg: '#430b22', pos: '45% 50%' },
  { id: 'b2', n: 'Barat', u: 'بارات', l: ['HD or airbrush bridal makeup', 'Hairdo and dupatta setting', 'Pre-bridal facial', 'Manicure and pedicure'], p: 65000, m: 240, img: 'barat', bg: '#7d0f2c', fg: '#ffe9ec', pos: '50% 50%' },
  { id: 'b3', n: 'Walima', u: 'ولیمہ', l: ['Soft, glowing makeup', 'Loose waves or a low bun', 'Lashes and jewellery setting'], p: 40000, m: 180, img: 'walima', bg: '#f3cdd2', fg: '#430b22', pos: '50% 35%' }
];
const CATS = [
  ['Hair', 'hair', [['h1', 'Haircut and blow-dry', 'Wash, cut and styling', 2500, 60], ['h2', 'Full hair colour', 'Ammonia-free, any length', 7500, 120], ['h3', 'Keratin treatment', 'Smooth hair for months', 18000, 180], ['h4', 'Hair spa', 'Deep conditioning and massage', 3500, 60]]],
  ['Makeup', 'makeup', [['m1', 'Party makeup', 'Soft glam with lashes', 6000, 60], ['m2', 'Engagement makeup', 'HD makeup, hair and dupatta setting', 15000, 120], ['m3', 'Eye makeup only', 'Smokey or glitter, with lashes', 2500, 30]]],
  ['Skin', 'skin', [['s1', 'Deep cleansing facial', 'Cleanse, scrub, mask and massage', 4500, 60], ['s2', 'Hydra facial', 'Deep clean and hydration', 9000, 75], ['s3', 'Threading', 'Eyebrows and upper lip', 500, 15]]],
  ['Nails', 'nails', [['n1', 'Manicure and pedicure', 'Soak, shape and polish', 4000, 90], ['n2', 'Gel polish', 'Long-lasting shine', 3000, 45], ['n3', 'Nail extensions', 'Acrylic or gel, with design', 6500, 120]]]
];
const ALL = Object.fromEntries([...PK.map(p => [p.id, { n: p.n + ' bridal look', p: p.p, m: p.m }]), ...CATS.flatMap(c => c[2].map(([id, n, , p, m]) => [id, { n, p, m }]))]);
const dur = m => [m >= 60 ? Math.floor(m / 60) + ' h' : '', m % 60 ? m % 60 + ' min' : ''].filter(Boolean).join(' ');
let sel = (store('velvet-sel') || []).filter(id => ALL[id]), F = { day: 1, time: 13 };

$('#rail').innerHTML = PK.map(p => `<article class="n" style="background:${p.bg};color:${p.fg}"><div class="ph"><img src="img/${p.img}.webp" alt="${p.n} look" style="object-position:${p.pos}"></div><h2 class="big">${p.n}</h2><div class="in"><div class="u" lang="ur">${p.u}</div><ul>${p.l.map(x => `<li>${x}</li>`).join('')}</ul><div class="pr">${rs(p.p)}<button class="btn" data-sel="${p.id}"></button></div></div></article>`).join('');
$('#cats').innerHTML = CATS.map(([c, img, L]) => `<section class="cat"><div class="ci"><h3>${c}</h3><img src="img/${img}.webp" alt="" loading="lazy"></div><div>${L.map(([id, n, d, p, m]) => `<button class="sv" data-sel="${id}"><span class="m"><b>${n}</b><small>${d}, ${dur(m)}</small></span><span class="p">${rs(p)}</span><span class="a"></span></button>`).join('')}</div></section>`).join('');
function sync() { store('velvet-sel', sel); count(sel.length); $$('[data-sel]').forEach(b => { const on = sel.includes(b.dataset.sel); b.setAttribute('aria-pressed', on); (b.querySelector('.a') || b).textContent = on ? 'Added' : b.querySelector('.a') ? 'Add' : 'Add to booking'; }); }
const sum = k => sel.reduce((t, id) => t + ALL[id][k], 0), OPEN = 11, SHUT = 20;
const times = i => { const first = sel.some(id => id[0] === 'b') ? 7 : OPEN, last = Math.max(first, SHUT - sum('m') / 60), h = NOW.getHours() + 1; return Array.from({ length: 27 }, (_, k) => 7 + k / 2).filter(t => t >= first && t <= last && (i || t >= h)); };
function drawBag() {
  const ok = DAYS.map((_, i) => times(i)); if (!ok[F.day].length) F.day = ok.findIndex(t => t.length); if (!ok[F.day].includes(F.time)) F.time = ok[F.day][0];
  $('#bag').innerHTML = `<div class="dh"><h2>Your booking</h2><button class="x" data-close aria-label="Close booking">${X}</button></div>` + (sel.length ? `<div class="lines" style="flex:none;max-height:32vh">${sel.map(id => `<div class="lnb"><span><b>${ALL[id].n}</b><small>${rs(ALL[id].p)}, ${dur(ALL[id].m)}</small></span><button class="x" data-sel="${id}" aria-label="Remove ${ALL[id].n}">${X}</button></div>`).join('')}</div><form novalidate><fieldset><legend>Day</legend><div class="chips">${DAYS.map((d, i) => chip('day', i, dayName(d, i), i === F.day, !ok[i].length)).join('')}</div></fieldset><fieldset><legend>Time</legend><div class="chips">${ok[F.day].map(t => chip('time', t, hm(t), t === F.time)).join('')}</div></fieldset><div class="f2">${NAME(F.name || '')}${PHONE(F.phone || '')}</div><div class="tot" style="margin-top:12px"><span>Finishes around</span><span>${hm(F.time + sum('m') / 60)}</span></div><div class="tot g"><span>Total</span><span>${rs(sum('p'))}</span></div><button class="btn full">Book now</button></form>` : `<div style="margin:auto;text-align:center"><img src="img/brushes.webp" alt="" style="width:200px;aspect-ratio:1;object-fit:cover;border-radius:50%;margin:auto"><p style="font-weight:700;font-size:20px;margin:18px 0">Pick a service to start.</p><button class="btn" data-close data-go="#menu">See services</button></div>`);
  const f = $('#bag form'); if (!f) return;
  f.oninput = e => { const { name, value } = e.target; F[name] = name === 'day' || name === 'time' ? +value : value; if (e.target.type === 'radio') { const x = e.target.closest('.chips').scrollLeft; drawBag(); const r = $(`#bag [name=${name}][value="${value}"]`); r?.focus({ preventScroll: true }); if (r) r.closest('.chips').scrollLeft = x; } };
  f.onsubmit = e => {
    e.preventDefault(); if (!valid(f)) return; const no = 'VB' + String(Date.now()).slice(-4), t = `Booking ${no}, Velvet Beauty (demo)\n${sel.map(id => `${ALL[id].n}, ${rs(ALL[id].p)}`).join('\n')}\nTotal: ${rs(sum('p'))}\n${long(DAYS[F.day])}, ${hm(F.time)}\n${F.name}, ${F.phone}`;
    $('#bag').innerHTML = `<div class="dh"><span></span><button class="x" data-close aria-label="Close">${X}</button></div><div style="margin:auto 0" role="status"><h2 style="font-size:62px">See you ${F.day ? DAYS[F.day].toLocaleDateString('en-GB', { weekday: 'long' }) : 'today'}, ${esc(F.name.trim().split(' ')[0])}</h2><p style="font-size:19px;margin:16px 0 24px">${hm(F.time)}, booking ${no}. ${rs(sum('p'))}, paid at the salon.</p><a class="btn full" target="_blank" rel="noopener" href="${wa(t)}">Send on WhatsApp</a></div>`; sel = []; sync();
  };
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-sel]'); if (t) { const id = t.dataset.sel, had = sel.includes(id); sel = had ? sel.filter(x => x !== id) : [...sel, id]; sync(); if ($('#bag').open) drawBag(); else toast(had ? 'Removed from your booking' : `${ALL[id].n} added`); }
  const g = e.target.closest('[data-go]'); if (g) $(g.dataset.go).scrollIntoView();
});
$('#bagBtn').onclick = () => { drawBag(); $('#bag').showModal(); };
sync();

/* motion: once the brush strokes are done the mask goes, so resizing stays cheap */
const vb = () => hero.setAttribute('viewBox', innerWidth < 900 ? '740 0 500 1000' : '0 0 1600 1000');
setTimeout(() => $('#paint').removeAttribute('mask'), CALM ? 0 : 2400);
const N = $('#nights'), rail = $('#rail'), slides = $$('.n'), bars = $$('.prg i'), band = $('#band'), head = $('#head'), hero = $('.hero svg'); let np = 0; vb(); addEventListener('resize', vb);
frames(() => {
  if (scrollY < innerHeight) hero.style.transform = `scale(${1 + scrollY / innerHeight * .12}) translateY(${scrollY * .12}px)`;
  const n = prog(N); np = ease(np, n.p);
  if (n.on) { const f = np * 2; rail.style.transform = `translateX(${-f * 100}vw)`; slides.forEach((s, i) => { const k = i - f; $('.ph img', s).style.transform = `translateX(${-k * 7}%)`; $('.big', s).style.transform = `translateX(${k * 32}vw)`; }); bars.forEach((b, i) => b.style.setProperty('--p', cl(np * 3 - i))); }
  const b = band.getBoundingClientRect(); if (b.bottom > 0 && b.top < innerHeight) $('img', band).style.transform = `translateY(${-(innerHeight - b.top) / (innerHeight + b.height) * 19}%)`;
  const on = n.bottom < 60; head.classList.toggle('solid', on); head.classList.toggle('dark', !on); if (n.top < 40) head.style.setProperty('--fg', innerWidth < 900 ? '#fff' : PK[cl(Math.round(np * 2), 0, 2)].fg); else head.style.setProperty('--fg', '#fff');
});
if (CALM) addEventListener('scroll', () => head.classList.toggle('solid', scrollY > 80), { passive: true });
