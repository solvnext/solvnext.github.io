'use strict';
const trim = v => v.includes('.') ? v.replace(/\.?0+$/, '') : v, fmt = n => n >= 1e7 ? trim((n / 1e7).toFixed(2)) + ' Crore' : n >= 1e5 ? trim((n / 1e5).toFixed(1)) + ' Lakh' : Math.round(n).toLocaleString('en-PK');
/* id, mode, type, area, title, price, beds, baths, size, photos, facts, photo position */
const L = [
  ['p1', 'Buy', 'House', 'Garden City Phase 6', 'Modern house near the park', 12e7, 5, 6, '1 Kanal', ['villa2', 'int5', 'int2'], 'Basement, solar, servant quarter', '50% 70%'],
  ['p2', 'Buy', 'House', 'Garden City Phase 5', 'Corner house with a lawn', 145e6, 5, 6, '1 Kanal', ['dha', 'int4', 'int1'], 'Corner plot, double garage', '40% 40%'],
  ['p3', 'Buy', 'House', 'River Park', 'Family house with a terrace', 425e5, 4, 5, '10 Marla', ['villa5', 'int1', 'int2'], 'Gated community, near mosque', '50% 60%'],
  ['p4', 'Buy', 'Apartment', 'City Centre', 'Garden apartment', 32e6, 2, 2, '1,250 sq ft', ['apt2', 'int8', 'int6'], 'Lift, backup power, parking', '50% 60%'],
  ['p5', 'Buy', 'Plot', 'Garden City Phase 9', 'Residential plot', 38e6, 0, 0, '1 Kanal', ['dusk2', 'villa4', 'build'], 'Possession, main boulevard', '50% 80%'],
  ['p6', 'Buy', 'Commercial', 'Hillside', 'Shops in a new plaza', 185e5, 0, 1, '450 sq ft', ['build', 'city', 'villa4'], 'On booking, easy instalments', '50% 60%'],
  ['p7', 'Buy', 'Plot', 'River Park', 'Plot on a tree-lined street', 95e5, 0, 0, '5 Marla', ['villa4', 'dusk2', 'build'], '3-year plan, near school', '50% 60%'],
  ['r1', 'Rent', 'House', 'Garden City Phase 5', 'Black brick house', 38e4, 4, 5, '1 Kanal', ['villa1', 'int3', 'int4'], 'Separate gate, family only', '50% 60%'],
  ['r2', 'Rent', 'Apartment', 'City Centre', 'Furnished open-plan apartment', 18e4, 2, 2, '1,400 sq ft', ['int8', 'int6', 'int7'], 'Furnished, security, lift', '50% 60%'],
  ['r3', 'Rent', 'House', 'River Park', 'Single-storey house', 16e4, 3, 3, '10 Marla', ['villa7', 'int7', 'int6'], 'Covered parking for two', '50% 70%'],
  ['r4', 'Rent', 'House', 'Hillside', 'Whole house near the market', 12e4, 4, 4, '7 Marla', ['apt1', 'int4', 'int1'], 'Near market, car porch', '50% 55%']
].map(([id, mode, type, area, title, price, beds, baths, size, ph, facts, pos]) => ({ id, mode, type, area, title, price, beds, baths, size, ph, facts, pos }));
const BUD = { Buy: [1e7, 3e7, 5e7, 15e7], Rent: [15e4, 2e5, 4e5] }, price = x => `Rs ${fmt(x.price)}${x.mode === 'Rent' ? ' a month' : ''}`;
const spec = x => [x.beds && `${x.beds} beds`, x.baths && x.beds && `${x.baths} baths`, x.size, x.area].filter(Boolean).join(', ');
const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20S4 15 4 9a4.2 4.2 0 0 1 8-2 4.2 4.2 0 0 1 8 2c0 6-8 11-8 11Z"/></svg>';
let mode = 'Buy', favs = (store('skyline-favs') || []).filter(id => L.some(x => x.id === id)), only = false; const ff = $('#ff'), E = ff.elements;
E.area.innerHTML = '<option value="">Any area</option>' + [...new Set(L.map(x => x.area))].sort().map(a => `<option>${a}</option>`).join('');
E.type.innerHTML = '<option value="">Any type</option>' + [...new Set(L.map(x => x.type))].map(a => `<option>${a}</option>`).join('');
const budgets = () => { E.max.innerHTML = '<option value="">Any budget</option>' + BUD[mode].map(v => `<option value="${v}">Up to ${fmt(v)}</option>`).join(''); };
function draw(fresh = true) {
  const list = L.filter(x => only ? favs.includes(x.id) : x.mode === mode && (!E.area.value || x.area === E.area.value) && (!E.type.value || x.type === E.type.value) && x.price <= (+E.max.value || Infinity));
  $('#title').textContent = only ? 'Your saved homes' : `For ${mode === 'Buy' ? 'sale' : 'rent'} in ${E.area.value || 'every area'}`; $$('[data-mode]').forEach(b => b.setAttribute('aria-pressed', !only && b.dataset.mode === mode)); $('#favBtn').setAttribute('aria-pressed', only); count(favs.length); store('skyline-favs', favs);
  const ls = $('#ls'); ls.innerHTML = list.map((x, i) => `<article class="pc" style="--i:${i}"><div class="im"><img src="img/${x.ph[0]}.webp" alt="${x.title}" style="object-position:${x.pos}" loading="lazy"></div><button class="sv" data-fav="${x.id}" aria-pressed="${favs.includes(x.id)}" aria-label="Save ${x.title}">${HEART}</button><button class="open" data-open="${x.id}" aria-label="${x.title}, see details"></button><div class="t"><h3>${x.title}</h3><div class="p">${price(x)}</div></div><p>${spec(x)}</p></article>`).join('') || `<p class="none">${only ? 'Nothing saved yet. Tap the heart on any property.' : 'Nothing matches yet. Try a bigger budget or another area.'}</p>`;
  if (fresh) { ls.classList.remove('re'); void ls.offsetWidth; ls.classList.add('re'); } else ls.classList.remove('re');
}
budgets(); draw();
ff.onchange = () => { only = false; draw(); };
$('#ar').innerHTML = [...new Set(L.map(x => x.area))].map(a => `<button data-area="${a}">${a}<span>${(n => `${n} ${n > 1 ? 'properties' : 'property'}`)(L.filter(x => x.area === a).length)}</span></button>`).join('');

const V = { day: 1, time: 16 };
function openP(id) {
  const x = L.find(p => p.id === id), D = $('#pd');
  D.innerHTML = `<div class="g">${x.ph.map((p, i) => `<img src="img/${p}.webp" alt="" style="${i ? '' : `object-position:${x.pos}`}">`).join('')}<button class="x" data-close aria-label="Close">${X}</button></div><div class="b"><div><h2>${x.title}</h2><div class="price">${price(x)}</div><dl>${[['Area', x.area], ['Size', x.size], ['Type', x.type], x.beds ? ['Rooms', `${x.beds} beds, ${x.baths} baths`] : ['Status', 'Ready to transfer']].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p style="margin-top:14px">${x.facts}.${x.mode === 'Buy' && x.type !== 'House' ? ` With 25% down over 3 years, about Rs ${fmt(x.price * .75 / 36)} a month.` : ''}</p></div><form novalidate><fieldset><legend>Visit it in person</legend><div class="chips">${DAYS.slice(1, 6).map((d, i) => chip('day', i + 1, dayName(d, i + 1), i + 1 === V.day)).join('')}</div></fieldset><fieldset><div class="chips">${[11, 14, 16, 18].map(t => chip('time', t, hm(t), t === V.time)).join('')}</div></fieldset><div class="f2">${NAME('')}${PHONE('')}</div><button class="btn full">Book a visit</button></form></div>`;
  const f = $('form', D); f.onsubmit = e => { e.preventDefault(); if (!valid(f)) return; const d = DAYS[f.elements.day.value], t = hm(+f.elements.time.value), n = f.elements.name.value.trim(); f.outerHTML = `<div role="status"><h2>See you there, ${esc(n.split(' ')[0])}</h2><p style="font-size:19px;margin:14px 0 6px">${long(d)}, ${t}. We will send the exact location before you leave.</p><a class="btn full" target="_blank" rel="noopener" href="${wa(`Site visit, Skyline Estates (demo)\n${x.title}, ${x.area}\n${price(x)}\n${long(d)}, ${t}\n${n}, ${f.elements.phone.value}`)}">Send on WhatsApp</a></div>`; };
  D.showModal(); D.scrollTop = 0;
}
document.addEventListener('click', e => {
  const t = e.target.closest('button,a'); if (!t) return; const d = t.dataset;
  if (d.mode) { mode = d.mode; only = false; budgets(); draw(); }
  else if (d.fav) { const on = !favs.includes(d.fav); favs = on ? [...favs, d.fav] : favs.filter(x => x !== d.fav); draw(only && !on); toast(on ? 'Saved' : 'Removed from saved'); $(`[data-fav=${d.fav}]`)?.focus({ preventScroll: true }); }
  else if (d.open) openP(d.open);
  else if (d.area) { only = false; if (!L.some(x => x.area === d.area && x.mode === mode)) { mode = mode === 'Buy' ? 'Rent' : 'Buy'; budgets(); } E.area.value = d.area; E.type.value = E.max.value = ''; draw(); $('#find').scrollIntoView(); }
  else if (t.id === 'favBtn') { only = !only; draw(); $('#find').scrollIntoView(); }
});

/* payment plan */
const calc = () => { const [p, d, y] = [1, 2, 3].map(i => { const r = $('#r' + i); r.style.setProperty('--v', (r.value - r.min) / (r.max - r.min) * 100 + '%'); return +r.value; }), P = p * 1e5; $('#l1').textContent = 'Rs ' + fmt(P); $('#l2').textContent = d + '%'; $('#l3').textContent = y; $('#now').textContent = `Rs ${fmt(P * d / 100)} now, then every month`; $('#mon').textContent = rs(P * (1 - d / 100) / y / 12); };
$$('#plan input').forEach(i => { i.oninput = calc; }); calc();

/* walk in: each room opens out of a doorway in the one before. x, y: where the doorway is; w, h: its size, as shares of the photo */
const RM = [
  { i: 'villa2', x: .547, y: .815, w: .062, h: .16, r: 1600 / 900, t: 'h1', c: 'Walk in before you visit', p: 'Houses, apartments and plots, checked by us before they are listed.', b: '<a class="btn" href="#find">See properties</a>' },
  { i: 'int5', x: .325, y: .53, w: .15, h: .32, r: 1.5, c: 'A hall made for guests', p: 'Marble floor, double doors and a chandelier you see from the street.' },
  { i: 'int2', x: .865, y: .58, w: .2, h: .4, r: 1.5, c: 'Dinner for ten', p: 'A dining room with its own garden windows, next to the kitchen.' },
  { i: 'int6', x: .5, y: .5, w: 1, h: 1, r: 1.51, c: 'Rs 12 Crore', p: '1 Kanal in Garden City Phase 6, with 5 bedrooms and 6 bathrooms.', b: '<button class="btn" data-open="p1">See this house</button><a class="btn w" href="#find">See all properties</a>' }
];
/* a phone only sees part of the dining room, so walk through the bookcase side instead */
if (innerWidth < 900) Object.assign(RM[2], { x: .56, y: .47, w: .2, h: .36 });
$('#rooms').innerHTML = RM.map((r, n) => `<div class="rm" style="z-index:${n === 0 ? 0 : 1}"><img src="img/${r.i}.webp" alt=""${n ? '' : ' fetchpriority="high"'}></div>`).join('');
$('#caps').innerHTML = RM.map(r => { const h = r.t || 'h2'; return `<div class="cp"><${h}>${r.c}</${h}><p>${r.p}</p>${r.b ? `<div class="row">${r.b}</div>` : ''}</div>`; }).join('');
const walk = $('#walk'), rooms = $$('.rm'), caps = $$('.cp'), head = $('#head'), city = $('#area>img'), go = $('#go'); let wp = 0;
frames(() => {
  const w = prog(walk); wp = ease(wp, w.p);
  if (w.on) {
    const W = document.documentElement.clientWidth, H = innerHeight, f = wp * (RM.length - .45), n = Math.min(RM.length - 1, Math.floor(f)), k = f - n, z = n < RM.length - 1 ? ss(.22, 1, k) : 0;
    rooms.forEach((e, i) => { e.style.visibility = i === n || (i === n + 1 && z > 0) ? 'visible' : 'hidden'; e.style.zIndex = i === n + 1 ? 2 : 1; });
    const R = RM[n], ow = Math.max(W, H * R.r), oh = ow / R.r, ox = cl(W / 2 - R.x * ow, W - ow, 0), px = ox + R.x * ow, py = (H - oh) / 2 + R.y * oh, dw = R.w * ow, dh = R.h * oh, full = Math.max(W / dw, H / dh) * 1.02, s = Math.pow(full, z);
    /* keep the doorway heading to the middle of the screen as the camera moves in */
    const cx = cl(lerp(px, W / 2, z), W - (W - px) * s, px * s), cy = cl(lerp(py, H / 2, z), H - (H - py) * s, py * s), im = rooms[n].firstElementChild; im.style.objectPosition = `${ow > W + 1 ? ox / (W - ow) * 100 : 50}% 50%`; im.style.transformOrigin = `${px}px ${py}px`; im.style.transform = `translate(${cx - px}px,${cy - py}px) scale(${s})`; rooms[n].style.clipPath = 'none';
    if (n < RM.length - 1) { const a = rooms[n + 1], hw = dw * s / 2, hh = dh * s / 2, o = ss(.05, .3, z); a.style.opacity = o; a.style.clipPath = `inset(${Math.max(0, cy - hh)}px ${Math.max(0, W - cx - hw)}px ${Math.max(0, H - cy - hh)}px ${Math.max(0, cx - hw)}px)`; const i2 = a.firstElementChild, s2 = lerp(.5, 1, z); i2.style.transformOrigin = '50% 50%'; const N = RM[n + 1], nw = Math.max(W, H * N.r); i2.style.objectPosition = `${nw > W + 1 ? cl(W / 2 - N.x * nw, W - nw, 0) / (W - nw) * 100 : 50}% 50%`; i2.style.transform = `translate(${cx - W / 2}px,${cy - H / 2}px) scale(${Math.max(s2, 2 * hw / W, 2 * hh / H)})`; }
    rooms[n].style.opacity = 1;
    caps.forEach((c, i) => { const t = f - i, o = Math.min(i ? ss(-.14, .04, t) : 1, i < RM.length - 1 ? 1 - ss(.2, .38, t) : 1); c.style.opacity = o; c.style.visibility = o > .02 ? 'visible' : 'hidden'; c.style.transform = `translateY(${(1 - o) * (t > .1 ? -40 : 50)}px)`; });
    go.style.opacity = 1 - ss(.01, .05, wp);
  }
  const a = $('#area').getBoundingClientRect(); if (a.bottom > 0 && a.top < innerHeight) city.style.transform = `translateY(${((a.top + a.height / 2) / innerHeight - .5) * -8}%)`;
  head.classList.toggle('solid', w.bottom < 70);
});
if (CALM) addEventListener('scroll', () => head.classList.toggle('solid', scrollY > innerHeight - 80), { passive: true });
