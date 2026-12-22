'use strict';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const rs = n => 'Rs ' + n.toLocaleString('en-PK'), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>', PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" aria-hidden="true"><path d="M12 4v16M4 12h16"/></svg>';

/* ---------- menu ---------- */
const FEE = 150, FREE = 2500, WA = '923154280937';
const M = [
  ['crunch', 'Burgers', 'The Crunch Double', 'Two smashed patties, cheddar, pickles, onion and Crunch sauce.', 1150, 'r big'],
  ['chicken', 'Burgers', 'Crispy Chicken', 'Fried chicken fillet, lettuce, pickles and garlic mayo.', 790, 'c'],
  ['classic', 'Burgers', 'Classic Smash', 'One patty, cheddar, tomato, pickles and ketchup.', 790, ''],
  ['fire', 'Burgers', 'Fire Chicken', 'Hot fried chicken, jalapeños, cheddar and chilli sauce.', 890, 'p'],
  ['mushroom', 'Burgers', 'Mushroom Melt', 'Smashed beef, white cheese, grilled mushrooms and onion.', 990, 'g'],
  ['little', 'Burgers', 'Little Crunch', 'A small cheeseburger for small hands.', 490, ''],
  ['fries', 'Sides', 'Fries', 'Cut thick, fried twice, salted hot.', 320, 'c tall'],
  ['masala', 'Sides', 'Masala Fries', 'Tossed in our red chilli and lime masala.', 360, 'tall'],
  ['tenders', 'Sides', 'Chicken Tenders', 'Five pieces with garlic mayo.', 690, 'r'],
  ['cookie', 'Sides', 'Chocolate Chip Cookie', 'Baked in store, soft in the middle.', 240, 'p'],
  ['cola', 'Drinks', 'Cola', 'Ice cold, 345 ml.', 150, 'g tall'],
  ['mint', 'Drinks', 'Mint Lemonade', 'Fresh mint, lemon and crushed ice.', 290, 'r tall'],
  ['vanilla', 'Drinks', 'Vanilla Shake', 'Thick, with whipped cream and a cherry.', 490, 'c tall'],
  ['choc', 'Drinks', 'Chocolate Shake', 'Dark chocolate, whipped cream and a cherry.', 520, 'tall']
].map(([id, cat, n, d, p, c]) => ({ id, cat, n, d, p, c, img: `img/${id}.webp` }));
const COMBO = [
  { id: 'two', n: 'Crunch for two', d: 'Two Crunch Doubles, two fries and two colas.', p: 2690, was: 3240, img: 'img/crunch.webp' },
  { id: 'crowd', n: 'The full table', d: 'Two Crunch Doubles, two Crispy Chicken, tenders, two masala fries and four colas.', p: 5290, was: 6090, img: 'img/chicken.webp' }
];
const item = id => M.find(x => x.id === id) || COMBO.find(x => x.id === id);
const OPT = { Burgers: [['meal', 'Make it a meal, with fries and a cola', 390], ['patty', 'Extra patty or fillet', 280], ['cheese', 'Extra cheddar', 90], ['noonion', 'No onion or pickles', 0]], Sides: [['large', 'Large', 130]], Drinks: [['large', 'Large', 90], ['noice', 'No ice', 0]] };
const optsOf = m => (OPT[m.cat] || []).filter(o => m.id !== 'cookie');

/* ---------- bag: [{id, o: [option ids], q}] ---------- */
let bag = [];
try { bag = (JSON.parse(localStorage.getItem('crunch-bag')) || []).filter(l => item(l.id) && l.q > 0 && Array.isArray(l.o)); } catch (e) {}
const chosen = l => optsOf(item(l.id)).filter(o => l.o.includes(o[0]));
const each = l => item(l.id).p + chosen(l).reduce((n, o) => n + o[2], 0);
const sub = () => bag.reduce((n, l) => n + each(l) * l.q, 0), qty = () => bag.reduce((n, l) => n + l.q, 0);
const fee = mode => mode === 'pickup' || !bag.length || sub() >= FREE ? 0 : FEE;
function saveBag() { try { localStorage.setItem('crunch-bag', JSON.stringify(bag)); } catch (e) {} const c = $('#count'); if (c.textContent !== String(qty())) { c.textContent = qty(); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); } }
function add(id, o = [], q = 1, from) {
  const k = [...o].sort().join(), l = bag.find(x => x.id === id && [...x.o].sort().join() === k); l ? l.q += q : bag.push({ id, o, q });
  const done = () => { saveBag(); toast(`${item(id).n} is in your bag`); };
  if (from && !CALM) fly(item(id).img, from, done); else done();
}
function fly(src, from, done) { // the food jumps from its tile into the bag
  const a = from.getBoundingClientRect(), b = $('#count').getBoundingClientRect(), i = new Image(), w = Math.min(a.width, 260) || 200; i.src = src; i.className = 'fly'; i.alt = ''; i.style.width = w + 'px'; document.body.append(i);
  const x0 = a.left + a.width / 2 - w / 2, y0 = a.top + a.height / 2 - w / 2, x1 = b.left + b.width / 2 - w / 2, y1 = b.top + b.height / 2 - w / 2, t = (x, y, s, r) => `translate(${x}px,${y}px) scale(${s}) rotate(${r}deg)`;
  i.animate([{ transform: t(x0, y0, 1, 0) }, { transform: t(lerp(x0, x1, .45), Math.min(y0, y1) - 60, .7, 160), offset: .5 }, { transform: t(x1, y1, .08, 360) }], { duration: 850, easing: 'cubic-bezier(.45,0,.3,1)' }).onfinish = () => { i.remove(); done(); };
}
let tt; const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2400); };

/* ---------- menu tiles ---------- */
let cat = 'All';
$('#tabs').innerHTML = ['All', 'Burgers', 'Sides', 'Drinks'].map(c => `<button data-cat="${c}" aria-pressed="${c === cat}">${c}</button>`).join('');
function drawTiles() {
  $('#tiles').innerHTML = M.filter(m => cat === 'All' || m.cat === cat).map(m => `<article class="tile ${m.c}${(m.id === 'choc' && cat === 'All') || (m.id === 'little' && cat === 'Burgers') ? ' big' : ''}" style="view-transition-name:t-${m.id}"><img src="${m.img}" alt="" width="640" height="640" loading="lazy"><button class="open" data-open="${m.id}" aria-label="${esc(m.n)}, choose options"></button><h3 class="d">${esc(m.n)}</h3><p>${esc(m.d)}</p><div class="buy">${rs(m.p)}<button class="plus" data-add="${m.id}" aria-label="Add ${esc(m.n)} to bag">${PLUS}</button></div></article>`).join('');
}
drawTiles();
const COL = { two: [['crunch', 47, 6, 40, -.10], ['fries', 78, 30, 25, .14], ['cola', 40, 44, 25, .2]], crowd: [['chicken', -3, 4, 37, -.12], ['tenders', 24, 34, 30, .16], ['vanilla', 27, -4, 23, .06], ['masala', -2, 48, 26, .22]] };
$('#combos').innerHTML = COMBO.map((c, i) => `<section class="combo ${'ab'[i]}">${COL[c.id].map(([f, x, y, w, k], j) => `<img src="img/${f}.webp" alt="" loading="lazy" width="640" height="640" data-k="${k}" style="left:${x}%;top:${y}%;width:${w}%;--ml:${[22, 60, -4, 2][i ? [0, 1, 3, 2][j] : j]}%;--mb:${[20, 0, 6, 150][i ? [0, 1, 3, 2][j] : j]}px;--mw:${[62, 42, 38, 40][j]}%">`).join('')}<div class="wrap"><div class="tx"><h2 class="d">${c.n}</h2><p>${c.d}</p><div class="pr"><b>${rs(c.p)}<s>${rs(c.was)}</s></b><button class="btn ${i ? 'b' : 'r'}" data-add="${c.id}">Add to bag</button></div></div></div></section>`).join('');

/* ---------- branches: open noon to 2 am ---------- */
const SHOPS = [['Gulberg', 'MM Alam Road, Gulberg III'], ['DHA', 'Y Block Market, DHA Phase 3'], ['Johar Town', 'Near Expo Centre, Johar Town']], hour = new Date().getHours(), openNow = hour >= 12 || hour < 2;
$('#shops').innerHTML = SHOPS.map(([n, a], i) => `<div class="shop"><h3 class="d">${n}</h3><p>${a}, Lahore</p><span class="on">${openNow ? 'Open until 2 am' : 'Opens at 12 noon'}</span><button class="btn b" data-shop="${i}">Pick up here</button></div>`).join('');

/* ---------- dialogs ---------- */
const bagD = $('#bag'), itemD = $('#item'), payD = $('#pay');
function drawBag() {
  const s = sub(), left = FREE - s;
  bagD.innerHTML = `<div class="dh"><h2 class="d">Your bag</h2><button class="x" data-close aria-label="Close bag">${X}</button></div>` + (bag.length ? `<div class="lines">${bag.map((l, i) => { const m = item(l.id); return `<div class="ln"><img src="${m.img}" alt=""><div><b>${esc(m.n)}</b><small>${esc(chosen(l).map(o => o[1]).join(', ') || m.d)}</small></div><b>${rs(each(l) * l.q)}</b><span></span><span class="qty"><button data-q="${i}|-1" aria-label="One less ${esc(m.n)}">−</button><span>${l.q}</span><button data-q="${i}|1" aria-label="One more ${esc(m.n)}">+</button></span></div>`; }).join('')}</div>
  <div class="ship">${left > 0 ? `${rs(left)} more for free delivery` : 'Delivery is free on this order'}<div><i style="transform:scaleX(${cl(s / FREE)})"></i></div></div><div class="tot"><span>Subtotal</span><span>${rs(s)}</span></div><div class="tot g"><span>Total with delivery</span><span>${rs(s + fee())}</span></div><button class="btn r full" id="checkout">Go to checkout</button>` : `<div style="margin:auto;text-align:center"><img src="img/fries.webp" alt="" style="width:210px;margin:auto"><p style="font-weight:700;font-size:20px;margin:10px 0 18px">Nothing in here yet.</p><button class="btn r" data-close data-go="#menu">See the menu</button></div>`);
}
function openItem(id) {
  const m = item(id); let n = 1;
  itemD.innerHTML = `<div class="pic"><img src="${m.img}" alt=""></div><form class="in"><div class="dh"><h2 class="d">${esc(m.n)}</h2><button type="button" class="x" data-close aria-label="Close">${X}</button></div><p style="margin:8px 0 16px">${esc(m.d)}</p>${optsOf(m).map(o => `<label class="op"><input type="checkbox" name="o" value="${o[0]}">${o[1]}<span>${o[2] ? '+' + rs(o[2]) : 'Free'}</span></label>`).join('')}<div class="end2"><span class="qty"><button type="button" data-n="-1" aria-label="One less">−</button><span>1</span><button type="button" data-n="1" aria-label="One more">+</button></span><button class="btn r"></button></div></form>`;
  const f = $('form', itemD), o = () => $$('[name=o]:checked', f).map(i => i.value), up = () => { $('.qty span', f).textContent = n; $('.btn', f).textContent = `Add ${rs(each({ id, o: o() }) * n)}`; };
  f.onchange = up; f.onclick = e => { const d = e.target.dataset.n; if (d) { n = cl(n + +d, 1, 20); up(); } };
  f.onsubmit = e => { e.preventDefault(); const L = o(), p = $('.pic img', itemD).getBoundingClientRect(); itemD.close(); add(id, L, n, { getBoundingClientRect: () => p }); };
  up(); itemD.showModal();
}

/* ---------- checkout ---------- */
let F = { mode: 'delivery', shop: 0, pay: 'cash', when: 'As soon as possible' }, tick;
const slots = () => { const d = new Date(), a = ['As soon as possible']; d.setMinutes(Math.ceil((d.getMinutes() + 45) / 30) * 30, 0, 0); for (let i = 0; i < 6; i++) { if (d.getHours() >= 12 || d.getHours() < 2) a.push(d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })); d.setMinutes(d.getMinutes() + 30); } return a; };
const phoneOk = v => /^(\+?92|0)3\d{9}$/.test(v.replace(/[\s-]/g, ''));
function sumHtml() { const f = fee(F.mode); return `<h3 class="d">Your order</h3><ul>${bag.map(l => `<li><span>${l.q} × ${esc(item(l.id).n)}<small>${esc(chosen(l).map(o => o[1]).join(', '))}</small></span><span>${rs(each(l) * l.q)}</span></li>`).join('')}</ul><div class="tot"><span>${F.mode === 'pickup' ? 'Pick up' : 'Delivery'}</span><span>${f ? rs(f) : 'Free'}</span></div><div class="tot g"><span>Total</span><span>${rs(sub() + f)}</span></div>`; }
function openPay() {
  const r = (name, v, t, s) => `<label><input type="radio" name="${name}" value="${v}"${String(F[name]) === String(v) ? ' checked' : ''}><span>${t}<small>${s}</small></span></label>`, inp = (n, t, x = '', w = '') => `<label class="f ${w}">${t}<input name="${n}" value="${esc(F[n] || '')}" ${x}><em hidden></em></label>`;
  payD.innerHTML = `<div class="co"><div class="dh"><h2 class="d" style="font-size:clamp(40px,6vw,68px)">Checkout</h2><button class="x" data-close aria-label="Close checkout" style="background:var(--butter)">${X}</button></div><form class="cols" novalidate><div>
  <fieldset><legend>How do you want it?</legend><div class="pickr">${r('mode', 'delivery', 'Delivery', '35 to 45 minutes')}${r('mode', 'pickup', 'Pick up', 'Ready in 15 minutes')}</div></fieldset>
  <fieldset><legend>Your details</legend><div class="f2">${inp('name', 'Name', 'autocomplete="name"')}${inp('phone', 'Mobile number', 'inputmode="tel" autocomplete="tel" placeholder="03XX XXXXXXX"')}<div id="addr">${inp('address', 'Address', 'autocomplete="street-address" placeholder="House, street and area"')}</div><label class="f w" id="shopw">Branch<select name="shop">${SHOPS.map((s, i) => `<option value="${i}"${+F.shop === i ? ' selected' : ''}>${s[0]}, ${s[1]}</option>`).join('')}</select></label><label class="f w">When<select name="when">${slots().map(s => `<option${s === F.when ? ' selected' : ''}>${s}</option>`).join('')}</select></label></div></fieldset>
  <fieldset><legend>Payment</legend><div class="pickr">${r('pay', 'cash', 'Cash', 'Pay when you get it')}${r('pay', 'card', 'Card', 'Machine comes with the rider')}${r('pay', 'jazz', 'JazzCash', 'Request sent to your mobile')}${r('pay', 'easy', 'Easypaisa', 'Request sent to your mobile')}</div></fieldset></div>
  <aside><div class="sum" id="sum">${sumHtml()}</div><button class="btn r full" id="place">Place order</button><p style="font-size:15px;margin-top:10px;text-align:center">This is a demo. Nothing is charged and no food is sent.</p></aside></form></div>`;
  const f = $('form', payD), sync = () => { Object.assign(F, Object.fromEntries(new FormData(f))); $('#addr').hidden = F.mode === 'pickup'; $('#shopw').hidden = F.mode !== 'pickup'; $('#sum').innerHTML = sumHtml(); };
  sync(); f.oninput = sync;
  const bad = { name: v => v.trim() ? '' : 'Enter your name.', phone: v => phoneOk(v) ? '' : 'Enter a mobile number like 0300 1234567.', address: v => F.mode === 'pickup' || v.trim().length > 7 ? '' : 'Enter the house, street and area.' };
  const check = i => { const m = bad[i.name]?.(i.value) || '', e = i.nextElementSibling; if (!bad[i.name]) return true; i.setAttribute('aria-invalid', !!m); e.textContent = m; e.hidden = !m; return !m; };
  f.addEventListener('focusout', e => { if (bad[e.target.name] && e.target.value) check(e.target); });
  f.onsubmit = e => { e.preventDefault(); sync(); const no = $$('input[name]', f).filter(i => i.type !== 'radio' && !check(i)); if (no[0]) return no[0].focus(); const b = $('#place'); b.disabled = true; b.textContent = 'Placing your order'; setTimeout(placed, 900); };
  if (!payD.open) payD.showModal(); payD.scrollTop = 0;
}
function placed() {
  const no = 'CB' + String(Date.now()).slice(-5), total = sub() + fee(F.mode), pick = F.mode === 'pickup', S = ['Received', 'On the grill', 'Stacked', pick ? 'Ready to collect' : 'On its way'];
  const text = [`New order ${no}, Crunch Burger Co. (demo)`, ...bag.map(l => `${l.q} x ${item(l.id).n}${chosen(l).length ? ` (${chosen(l).map(o => o[1]).join(', ')})` : ''}`), `Total: ${rs(total)}`, pick ? `Pick up: ${SHOPS[F.shop][0]}` : `Deliver to: ${F.address}`, `When: ${F.when}`, `${F.name}, ${F.phone}`].join('\n');
  payD.innerHTML = `<div class="co"><div class="dh"><span></span><button class="x" data-close aria-label="Close" style="background:var(--butter)">${X}</button></div><div class="track"><h2 class="d">Thanks, ${esc(F.name.trim().split(' ')[0])}</h2><p style="font-size:19px">Order ${no}, ${rs(total)}. ${pick ? `Collect from ${SHOPS[F.shop][0]}.` : 'We will call if we cannot find you.'}</p><div class="build"><img class="gh" src="img/crunch.webp" alt=""><img class="re" src="img/crunch.webp" alt="" style="clip-path:inset(78% 0 0 0)"></div><div class="steps" role="status">${S.map(s => `<div>${s}</div>`).join('')}</div><div class="pr" style="justify-content:center"><a class="btn r" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent(text)}">See it on WhatsApp</a><button class="btn c" data-close>Back to Crunch</button></div><p style="margin-top:18px;font-size:15.5px">On a real site, this order also reaches the kitchen on WhatsApp.</p></div></div>`;
  payD.scrollTop = 0; bag = []; saveBag(); let i = 0; clearInterval(tick);
  const step = () => { $$('.steps div', payD).forEach((d, j) => d.classList.toggle('on', j <= i)); const r = $('.re', payD); if (!r) return clearInterval(tick); r.style.clipPath = `inset(${[66, 46, 0, 0][i]}% 0 0 0)`; if (i >= 2) $('.build', payD).animate([{ transform: 'none' }, { transform: 'scale(1.06,.93)' }, { transform: 'none' }], { duration: CALM ? 0 : 420, easing: 'ease-out' }); if (++i > 3) clearInterval(tick); };
  setTimeout(step, 250); tick = setInterval(step, 3200);
}

/* ---------- clicks ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('button,a'); if (!t) { if (e.target.matches('dialog:not(#pay)')) e.target.close(); return; }
  const d = t.dataset;
  if (d.add) add(d.add, [], 1, t.closest('.tile')?.querySelector('img') || t);
  else if (d.open) openItem(d.open);
  else if (d.cat) { const go = () => { cat = d.cat; $$('#tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.cat === cat)); drawTiles(); }; document.startViewTransition && !CALM ? document.startViewTransition(go) : go(); }
  else if (t.id === 'bagBtn') { drawBag(); bagD.showModal(); }
  else if (d.q) { const [i, n] = d.q.split('|').map(Number); bag[i].q += n; if (bag[i].q < 1) bag.splice(i, 1); saveBag(); drawBag(); }
  else if (t.id === 'checkout') { bagD.close(); openPay(); }
  else if (d.shop) { F.mode = 'pickup'; F.shop = +d.shop; toast(`Pick up from ${SHOPS[d.shop][0]}`); $('#menu').scrollIntoView(); }
  if ('close' in d) { t.closest('dialog').close(); if (d.go) $(d.go).scrollIntoView(); }
});
saveBag();

/* ---------- scroll: header, running line, combo food ---------- */
const head = $('#head'), story = $('#story'), root = document.documentElement;
function onScroll() {
  const vh = innerHeight; head.classList.toggle('solid', story.getBoundingClientRect().bottom < 70);
  if (CALM) return;
  const r = $('#run').parentElement.getBoundingClientRect(); if (r.bottom > 0 && r.top < vh) $('#run').style.transform = `translateX(${-(vh - r.top) / (vh + r.height) * 55}%)`;
  $$('.combo').forEach(c => { const b = c.getBoundingClientRect(); if (b.bottom < 0 || b.top > vh) return; const m = (b.top + b.height / 2 - vh / 2) / vh; $$('img', c).forEach(i => { i.style.transform = `translate3d(${m * i.dataset.k * 900}px,${m * Math.abs(i.dataset.k) * 1100}px,0) rotate(${m * i.dataset.k * 110}deg)`; }); });
}
addEventListener('scroll', onScroll, { passive: true }); onScroll();
new IntersectionObserver((es, o) => es.forEach(e => { if (!e.isIntersecting) return; o.disconnect(); $$('.tile img').forEach((i, n) => { i.style.transitionDelay = n * 55 + 'ms'; }); $('#tiles').classList.remove('wait'); setTimeout(() => $$('.tile img').forEach(i => { i.style.transitionDelay = ''; }), 1500); }), { threshold: .08 }).observe($('#tiles'));

/* ---------- the burger ---------- */
function burger() {
  const T = THREE, cv = $('#cv'), stage = $('#stage'), small = innerWidth < 760;
  const R = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'high-performance' }), S = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 80);
  Food.studio(R, S); if (small) S.traverse(o => o.isDirectionalLight && o.castShadow && o.shadow.mapSize.set(1024, 1024));
  const B = Food.make.crunch(), P = B.userData.parts, H = B.userData.h, base = P.map(p => p.userData.y), G = 1.15; S.add(B);
  const idx = n => P.findIndex(p => p.userData.name === n), IX = i => [L, L - 1.5, L - 3, L - 4, (idx('tomato') + idx('lettuce')) / 2, 0][i];
  const L = P.length - 1, lift = [.3, 0, 0, 0, 0, .5], YY = (i, ex) => { const q = IX(i), a = Math.floor(q), b = Math.ceil(q); return lerp(base[a], base[b], q - a) + q * G * ex + lift[i]; };
  const BG = ['#c8200f', '#ffd98a', '#2c6330', '#f59a0a', '#260b06', '#d8e79a', '#f3b487', '#c8200f'], FG = ['#fff', '#260b06', '#fff', '#260b06', '#fff', '#260b06', '#260b06', '#fff'], rgb = BG.map(h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)));
  const stops = $$('.stop'), intro = $('#intro'), end = $('#end'), word = $('#word'), hint = $('#hint'), skip = $('#skip');
  const A = .1, Z = .76, N = 6; let p = 0, W = 0, Hh = 0, t0 = performance.now(), mx = 0, my = 0, sx = 0, sy = 0, fgNow = '';
  const size = () => { W = stage.clientWidth; Hh = stage.clientHeight; R.setPixelRatio(Math.min(devicePixelRatio, small ? 1.6 : 1.75)); R.setSize(W, Hh, false); cam.aspect = W / Hh; };
  size(); addEventListener('resize', size); addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  const bounce = t => { const n = 7.5625, d = 2.75; return t < 1 / d ? n * t * t : t < 2 / d ? n * (t -= 1.5 / d) * t + .75 : t < 2.5 / d ? n * (t -= 2.25 / d) * t + .9375 : n * (t -= 2.625 / d) * t + .984375; };
  const vis = (e, o, y = 0) => { e.style.opacity = o; e.style.visibility = o > .02 ? 'visible' : 'hidden'; e.style.transform = `translateY(${y}px)`; };
  const plateau = f => { const i = Math.floor(f); return i + ss(.34, .66, f - i); };
  function frame(now) {
    requestAnimationFrame(frame);
    const b = story.getBoundingClientRect(); if (b.bottom < 0 || document.hidden) return;
    const goal = cl(-b.top / (b.height - Hh)); p += (goal - p) * (Math.abs(goal - p) > .3 ? 1 : .13); if (Math.abs(goal - p) < .0002) p = goal;
    const s = (now - t0) / 1000, port = W / Hh < .85;
    const ex = ss(A * .5, A + .05, p) * (1 - ss(Z, Z + .075, p)), f = cl((p - A) / (Z - A)) * N, k = plateau(cl(f - .5, 0, N - 1)), i0 = Math.floor(k), i1 = Math.min(N - 1, i0 + 1), kf = k - i0, zoom = ss(A * .3, A + .05, p) * (1 - ss(Z - .01, Z + .07, p));
    /* parts: drop in on load, then open and close with the scroll */
    P.forEach((o, i) => { const u = cl((s - .25 - i * .1) / .85), d = CALM ? 0 : (1 - bounce(u)) * 7; o.position.y = base[i] + i * G * ex + d; o.visible = u > 0; o.rotation.y = ex * Math.sin(i * 2.1) * .7 + (1 - u) * 2; });
    const landed = s - .25 - L * .1 - .32, hit = landed > 0 && landed < .5 ? Math.sin(landed / .5 * Math.PI) * .1 : 0, q = cl((p - Z - .06) / .05), slam = q > 0 && q < 1 ? Math.sin(q * Math.PI) * .13 : 0;
    B.scale.set(1 + (hit + slam) * .6, 1 - hit - slam, 1 + (hit + slam) * .6);
    sx += (mx - sx) * .06; sy += (my - sy) * .06;
    B.rotation.y = .5 + s * .1 * (1 - zoom) + p * 7 + sx * .7; B.rotation.x = sy * .12 * (1 - zoom);
    /* camera */
    const tan = Math.tan(14 * Math.PI / 180), far = Math.max(H * (port ? 1.42 : lerp(1.06, 1.3, ss(Z, Z + .1, p))) / tan / 1.35, 2.75 / 2 / tan / cam.aspect * (port ? 1.02 : 1)), near = Math.max(2.5 / tan / 1.9, 2.7 / 2 / tan / cam.aspect * (port ? 1.1 : .5));
    const D = lerp(far, near, zoom), side = lerp(i0 % 2 ? -1 : 1, i1 % 2 ? -1 : 1, kf), y = lerp(H / 2, lerp(YY(i0, ex), YY(i1, ex), kf), zoom), el = lerp(.1, .3, zoom);
    const vw = D * tan * cam.aspect * 2, vhh = D * tan * 2, offX = port ? 0 : lerp(0, side * vw * .21, zoom) + (1 - zoom) * vw * .16 * (1 - ss(Z, Z + .1, p)), offY = port ? lerp(vhh * .13, vhh * .17, zoom) : lerp(0, 0, zoom) + (1 - zoom) * vhh * lerp(.02, .15, ss(Z, Z + .1, p));
    cam.position.set(-offX, y - offY + Math.sin(el) * D, Math.cos(el) * D); cam.lookAt(-offX, y - offY, 0); cam.updateProjectionMatrix();
    R.render(S, cam);
    /* colour and words */
    const c = p < A ? ss(A * .35, A, p) : p > Z ? 6 + ss(Z, Z + .06, p) : 1 + plateau(cl(f - .5, 0, N - 1)), ci = Math.min(6, Math.floor(c)), ct = c - ci, col = rgb[ci].map((v, j) => Math.round(lerp(v, rgb[ci + 1][j], ct)));
    stage.style.setProperty('--bg', `rgb(${col})`); const fg = FG[ct > .5 ? ci + 1 : ci]; if (fg !== fgNow) { fgNow = fg; stage.style.color = fg; root.style.setProperty('--fg', fg); }
    vis(intro, 1 - ss(.015, .05, p), -p * 900); vis(hint, 1 - ss(.005, .03, p)); vis(end, ss(Z + .1, Z + .15, p), (1 - ss(Z + .1, Z + .15, p)) * 50);
    const wo = Math.max(1 - ss(.02, .07, p), ss(Z + .05, Z + .1, p)); word.style.opacity = wo; word.style.transform = `translate(calc(-50% + ${-sx * 50 - p * 1400 * (p < .5)}px),${port ? -50 : -56}%)`;
    stops.forEach((e, i) => { const d = f - .5 - i, o = 1 - ss(.24, .42, Math.abs(d)); vis(e, i === 0 ? o * ss(A * .9, A + .03, p) : o * (1 - ss(Z - .005, Z + .02, p)), port ? -d * 60 : 0); if (!port) e.style.transform = `translateY(calc(-50% - ${d * 190}px))`; });
    skip.classList.toggle('on', p > .04 && p < Z + .08);
  }
  requestAnimationFrame(t => { t0 = t; frame(t); });
}
try { if (CALM) throw 0; burger(); } catch (e) { document.body.classList.add('static'); root.style.setProperty('--fg', '#fff'); }
