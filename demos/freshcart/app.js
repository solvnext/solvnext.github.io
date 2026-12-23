'use strict';
const FEE = 200, FREE = 3000;
/* id, aisle, name, unit, price, tile colour, 1 when the photo is a cutout */
const P = [
  ['apple', 'Fruit', 'Red apples', '1 kg', 420, '#ffd9d2', 1], ['banana', 'Fruit', 'Bananas', '1 dozen', 220, '#fff0a8', 1], ['kinnow', 'Fruit', 'Kinnow', '1 dozen', 380], ['strawberry', 'Fruit', 'Strawberries', '250 g', 350, '#ffd3da', 1], ['lemon', 'Fruit', 'Lemons', '250 g', 120, '#fff3b0', 1],
  ['tomato', 'Vegetables', 'Tomatoes', '1 kg', 180, '#ffd6cc', 1], ['onion', 'Vegetables', 'Onions', '1 kg', 160], ['potato', 'Vegetables', 'Potatoes', '1 kg', 110], ['carrot', 'Vegetables', 'Carrots', '1 kg', 140, '#ffe2c4', 1], ['spinach', 'Vegetables', 'Spinach', '1 bunch', 90], ['cauliflower', 'Vegetables', 'Cauliflower', 'Each', 150, '#e2efc9', 1], ['cucumber', 'Vegetables', 'Cucumber', '500 g', 80, '#d5efcc', 1], ['broccoli', 'Vegetables', 'Broccoli', '500 g', 320, '#d3ecd0', 1], ['cabbage', 'Vegetables', 'Cabbage', 'Each', 130], ['garlic', 'Vegetables', 'Garlic', '250 g', 170, '#eee8f6', 1], ['ginger', 'Vegetables', 'Ginger', '250 g', 190, '#fbe7c6', 1], ['chilli', 'Vegetables', 'Green chillies', '250 g', 60], ['coriander', 'Vegetables', 'Coriander', '1 bunch', 40],
  ['milk', 'Dairy and eggs', 'Fresh milk', '1 litre', 230, '#d6e8fb', 1], ['eggs', 'Dairy and eggs', 'Farm eggs', '1 dozen', 390, '#fbe6cf', 1], ['yoghurt', 'Dairy and eggs', 'Plain yoghurt', '500 g', 160],
  ['bread', 'Bakery', 'Sandwich bread', 'Large', 200, '#fbe3c0', 1], ['croissant', 'Bakery', 'Butter croissant', 'Each', 180, '#ffe6bd', 1], ['cookie', 'Bakery', 'Chocolate cookies', 'Pack of 6', 420, '#f3dcc4', 1],
  ['chicken', 'Meat', 'Chicken breast', '1 kg', 980], ['mince', 'Meat', 'Beef mince', '1 kg', 1350],
  ['pulses', 'Pantry', 'Mixed daal', '1 kg', 360], ['honey', 'Pantry', 'Honey', '500 g', 1150], ['dates', 'Pantry', 'Dates', '500 g', 650], ['almonds', 'Pantry', 'Almonds', '250 g', 780], ['walnuts', 'Pantry', 'Walnuts', '250 g', 690], ['juice', 'Pantry', 'Orange juice', '1 litre', 380]
].map(([id, cat, n, u, p, c, cut]) => ({ id, cat, n, u, p, c: c || '#e8efe4', cut }));
const D = [
  { id: 'x1', n: 'Sabzi box', d: 'Tomatoes, onions, potatoes, carrots, cauliflower, garlic and ginger for a week.', p: 990, was: 1210, c: '#bfe6b4', im: [['cauliflower', 'right:16%;top:44%;width:40%'], ['carrot', 'left:6%;top:42%;width:44%'], ['tomato', 'right:2%;top:60%;width:32%']] },
  { id: 'x2', n: 'Nashta', d: 'Milk, a dozen eggs, bread and a croissant.', p: 890, was: 1000, c: '#ffcf9e', im: [['bread', 'left:10%;top:36%;width:34%'], ['milk', 'right:14%;top:34%;width:25%'], ['eggs', 'right:12%;top:60%;width:52%']] },
  { id: 'x3', n: 'Fruit bowl', d: 'Apples, bananas, strawberries and lemons.', p: 1020, was: 1110, c: '#ffc3cb', im: [['banana', 'left:4%;top:36%;width:54%'], ['apple', 'right:8%;top:44%;width:42%'], ['strawberry', 'left:12%;top:63%;width:44%']] }
];
const item = id => P.find(x => x.id === id) || D.find(x => x.id === id), pic = m => m.im ? `<img class="cut" src="img/${m.im[0][0]}.webp" alt="">` : `<img class="${m.cut ? 'cut' : 'pho'}" src="img/${m.id}.webp" alt="" loading="lazy">`;
let bag = store('freshcart-bag') || {}, cat = 'All', q = ''; if (typeof bag !== 'object' || Array.isArray(bag)) bag = {}; Object.keys(bag).forEach(k => { if (!item(k) || !(bag[k] > 0)) delete bag[k]; });
const ids = () => Object.keys(bag), sub = () => ids().reduce((t, k) => t + bag[k] * item(k).p, 0), fee = () => sub() && sub() < FREE ? FEE : 0;
const ctl = id => bag[id] ? `<div class="qty"><button data-n="${id}|-1" aria-label="One less ${item(id).n}">−</button><span>${bag[id]}</span><button data-n="${id}|1" aria-label="One more ${item(id).n}">+</button></div>` : `<button class="add" data-n="${id}|1" aria-label="Add ${item(id).n} to basket">${PLUS}</button>`;
const save = () => { store('freshcart-bag', bag); count(ids().reduce((t, k) => t + bag[k], 0)); $$('[data-ct]').forEach(e => { e.innerHTML = ctl(e.dataset.ct); }); if ($('#bag').open) drawBag(); };
function change(id, n, box) { const first = n > 0 && !bag[id]; bag[id] = (bag[id] || 0) + n; if (bag[id] < 1) delete bag[id]; if (first && box) fly(`img/${item(id).im ? item(id).im[0][0] : id}.webp`, box, save); else save(); }
const AI = ['All', ...new Set(P.map(p => p.cat))];
function shop() {
  $('#ai').innerHTML = AI.map(c => `<button data-cat="${c}" aria-pressed="${c === cat}">${c}</button>`).join(''); const L = P.filter(p => q ? (p.n + ' ' + p.cat).toLowerCase().includes(q) : cat === 'All' || p.cat === cat);
  $('#gr').innerHTML = L.map(p => `<article class="it"><div class="im" style="--c:${p.c}">${pic(p)}<div class="ct" data-ct="${p.id}">${ctl(p.id)}</div></div><h3>${p.n}</h3><small>${p.u}</small><div class="p">${rs(p.p)}</div></article>`).join('') || `<p style="grid-column:1/-1;font-size:20px;font-weight:600">We do not have “${esc(q)}”. Try another word.</p>`;
}
$('#dl').innerHTML = D.map(d => `<article class="dc" style="--c:${d.c}"><h3>${d.n}</h3><p>${d.d}</p>${d.im.map(([i, s]) => `<img src="img/${i}.webp" alt="" style="${s}" loading="lazy">`).join('')}<div class="pr"><b><s>${rs(d.was)}</s>${rs(d.p)}</b><div data-ct="${d.id}">${ctl(d.id)}</div></div></article>`).join('');
shop();

function drawBag() {
  const s = sub(), left = FREE - s;
  $('#bag').innerHTML = `<div class="dh"><h2>Your basket</h2><button class="x" data-close aria-label="Close basket">${X}</button></div>` + (s ? `<div class="lines">${ids().map(k => { const m = item(k); return `<div class="ln"><div class="th" style="--c:${m.c}">${pic(m)}</div><div><b>${m.n}</b><small>${m.u || 'Bundle'}, ${rs(m.p * bag[k])}</small></div>${ctl(k)}</div>`; }).join('')}</div><div><b>${left > 0 ? `${rs(left)} more for free delivery` : 'Delivery is free on this order'}</b><div class="free"><i style="transform:scaleX(${cl(s / FREE)})"></i></div></div><div class="tot"><span>Delivery</span><span>${fee() ? rs(fee()) : 'Free'}</span></div><div class="tot g"><span>Total</span><span>${rs(s + fee())}</span></div><button class="btn full" id="goCo">Go to checkout</button>` : `<div style="margin:auto;text-align:center"><img src="img/banana.webp" alt="" style="width:220px;margin:auto"><p style="font-weight:700;font-size:20px;margin:16px 0">Your basket is empty.</p><button class="btn" data-close data-go="#shop">Start shopping</button></div>`);
}
/* delivery slots start two hours from now, between 10 am and 10 pm */
const SL = (() => { const h = NOW.getHours(), a = []; for (let d = 0; d < 2; d++) for (let t = 10; t < 22; t += 2) if (d || t >= h + 1) a.push([d, `${d ? 'Tomorrow' : 'Today'}, ${hm(t).replace(':00', '')} to ${hm(t + 2).replace(':00', '')}`]); return a.slice(0, 6).map(x => x[1]); })();
const F = { slot: SL[0], pay: 'cash' };
function checkout() {
  const r = (v, t, s) => `<label><input type="radio" name="pay" value="${v}"${F.pay === v ? ' checked' : ''}><span>${t}<small>${s}</small></span></label>`, C = $('#co');
  C.innerHTML = `<div class="dh"><h2 style="font-size:52px">Checkout</h2><button class="x" data-close aria-label="Close checkout">${X}</button></div><form class="cg" novalidate><div><fieldset><legend>When should we come?</legend><div class="chips">${SL.map(s => chip('slot', s, s, s === F.slot)).join('')}</div></fieldset><fieldset><legend>Where to?</legend><div class="f2">${NAME(F.name || '')}${PHONE(F.phone || '')}${field('address', 'Address', 'autocomplete="street-address" placeholder="House, street and area"', F.address || '')}</div></fieldset><fieldset style="margin:0"><legend>Payment</legend><div class="pick">${r('cash', 'Cash', 'Pay the rider')}${r('card', 'Card', 'Rider brings the machine')}${r('jazz', 'JazzCash', 'Request sent to your mobile')}${r('easy', 'Easypaisa', 'Request sent to your mobile')}</div></fieldset></div><div><div class="sm"><h3>${ids().reduce((t, k) => t + bag[k], 0)} items</h3>${ids().map(k => `<div class="tot"><span>${bag[k]} × ${item(k).n}</span><span>${rs(item(k).p * bag[k])}</span></div>`).join('')}<div class="tot"><span>Delivery</span><span>${fee() ? rs(fee()) : 'Free'}</span></div><div class="tot g"><span>Total</span><span>${rs(sub() + fee())}</span></div></div><button class="btn full">Place order</button><p style="font-size:15px;text-align:center;margin-top:8px">This is a demo. Nothing is charged.</p></div></form>`;
  const f = $('form', C); f.oninput = () => Object.assign(F, Object.fromEntries(new FormData(f)));
  f.onsubmit = e => {
    e.preventDefault(); if (!valid(f)) return; Object.assign(F, Object.fromEntries(new FormData(f))); const no = 'FC' + String(Date.now()).slice(-5), T = rs(sub() + fee()), n = esc(F.name.trim().split(' ')[0]);
    const t = `Order ${no}, FreshCart (demo)\n${ids().map(k => `${bag[k]} x ${item(k).n}`).join('\n')}\nTotal: ${T}\n${F.slot}\n${F.address}\n${F.name}, ${F.phone}`, im = ids().slice(0, 6).map(k => item(k)).map((m, i) => `<img src="img/${m.im ? m.im[0][0] : m.id}.webp" alt="" style="height:96px;width:96px;object-fit:contain;border-radius:20px;animation:rise .7s ${i * .12}s cubic-bezier(.34,1.56,.64,1) both">`).join('');
    C.innerHTML = `<div class="dh"><span></span><button class="x" data-close aria-label="Close">${X}</button></div><div style="text-align:center;padding:10px 0 30px" role="status"><div class="row" style="justify-content:center">${im}</div><h2 style="font-size:clamp(48px,7vw,84px);margin-top:20px">Packing now, ${n}</h2><p style="font-size:20px;margin:10px 0 24px">Order ${no}, ${T}. We will be there ${F.slot[0].toLowerCase() + F.slot.slice(1)}.</p><a class="btn" target="_blank" rel="noopener" href="${wa(t)}">See it on WhatsApp</a></div>`; bag = {}; save();
  };
  C.showModal(); C.scrollTop = 0;
}
document.addEventListener('click', e => {
  const t = e.target.closest('button,a'); if (!t) return; const d = t.dataset;
  if (d.n) { const [id, n] = d.n.split('|'); change(id, +n, t.closest('.im,.dc')?.getBoundingClientRect()); }
  else if (d.cat) { cat = d.cat; q = ''; $$('[data-q]').forEach(i => { i.value = ''; }); shop(); }
  else if (t.id === 'bagBtn') { drawBag(); $('#bag').showModal(); }
  else if (t.id === 'goCo') { $('#bag').close(); checkout(); }
  if (d.go) $(d.go).scrollIntoView();
});
$$('[data-q]').forEach(i => { i.oninput = () => { q = i.value.trim().toLowerCase(); $$('[data-q]').forEach(o => { if (o !== i) o.value = i.value; }); shop(); if (q && $('#gr').getBoundingClientRect().top > innerHeight * .8) $('#shop').scrollIntoView(); }; });
save();

/* hero: real produce drops in and piles up. Each piece is a circle; pairs that overlap are pushed apart. */
const hero = $('#hero'), pile = $('#pile'), small = innerWidth < 900, U = small ? innerWidth / 390 * 1.02 : Math.min(innerWidth, 1700) / 1440 * 1.62;
const KIT = [['apple', 116], ['banana', 124], ['tomato', 112], ['broccoli', 122], ['lemon', 84], ['cauliflower', 126], ['croissant', 104], ['carrot', 118], ['garlic', 90], ['strawberry', 92], ['cucumber', 118], ['bread', 116], ['eggs', 122], ['cookie', 86], ['ginger', 92], ['apple', 98], ['lemon', 78], ['tomato', 92]].slice(0, small ? 15 : 18);
const B = KIT.map(([id, s], i) => { const e = new Image(); e.src = `img/${id}.webp`; e.alt = ''; e.draggable = false; e.dataset.id = id; pile.append(e); const o = { e, id, w: s * U, r: s * U * .42, x: (.08 + .84 * ((i * .618) % 1)) * innerWidth, y: -150 - i * 105 * U, vx: (i % 3 - 1) * 60, vy: 0, a: i, va: (i % 5 - 2) * .6 }; e.style.width = e.style.height = o.w + 'px'; e.style.objectFit = 'contain'; return o; });
let drag = null, last = 0;
const put = b => { b.e.style.transform = `translate(${b.x - b.w / 2}px,${b.y - b.w / 2}px) rotate(${b.a}rad)`; };
function step(dt) {
  const W = hero.clientWidth, H = hero.clientHeight - 6;
  B.forEach(b => { if (b === drag?.b) return; b.vy += 2300 * dt; b.vx *= .996; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; });
  for (let k = 0; k < 5; k++) {
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i], c = B[j], dx = c.x - a.x, dy = c.y - a.y, m = a.r + c.r, q2 = dx * dx + dy * dy; if (q2 >= m * m || !q2) continue; const l = Math.sqrt(q2), nx = dx / l, ny = dy / l, o = (m - l) / 2, fa = a === drag?.b ? 0 : c === drag?.b ? 2 : 1, fc = 2 - fa; a.x -= nx * o * fa; a.y -= ny * o * fa; c.x += nx * o * fc; c.y += ny * o * fc; const v = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny; if (v < 0) { const im = v * (v < -120 ? .62 : .5); a.vx += nx * im * fa; a.vy += ny * im * fa; c.vx -= nx * im * fc; c.vy -= ny * im * fc; const tq = ((c.vx - a.vx) * -ny + (c.vy - a.vy) * nx) * .0006; a.va += tq; c.va += tq; } }
    B.forEach(b => { if (b === drag?.b) return; if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * .4; } if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * .4; } if (b.y > H - b.r) { b.y = H - b.r; if (b.vy > 0) b.vy *= b.vy > 160 ? -.32 : 0; b.vx *= .94; b.va = lerp(b.va, b.vx / b.r, .12); } });
  }
  B.forEach(b => { b.va *= .985; });
}
if (CALM) { for (let i = 0; i < 500; i++) step(1 / 60); B.forEach(put); }
pile.addEventListener('pointerdown', e => { const b = B.find(x => x.e === e.target); if (!b) return; e.preventDefault(); b.e.setPointerCapture(e.pointerId); drag = { b, x: e.clientX, y: e.clientY, dx: b.x - e.clientX, dy: b.y - e.clientY, t: performance.now(), far: 0 }; b.vx = b.vy = 0; });
pile.addEventListener('pointermove', e => { if (!drag) return; const n = performance.now(), dt = Math.max(8, n - drag.t) / 1000, b = drag.b; b.vx = lerp(b.vx, (e.clientX - drag.x) / dt, .5); b.vy = lerp(b.vy, (e.clientY - drag.y) / dt, .5); drag.far += Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y); drag.x = e.clientX; drag.y = e.clientY; drag.t = n; b.x = e.clientX + drag.dx; b.y = e.clientY + drag.dy; if (CALM) put(b); });
const drop = e => { if (!drag) return; const b = drag.b; if (performance.now() - drag.t > 90) b.vx = b.vy = 0; b.vx = cl(b.vx, -2600, 2600); b.vy = cl(b.vy, -2600, 2600); if (drag.far < 7 && e.type === 'pointerup') { change(b.id, 1, b.e.getBoundingClientRect()); toast(`${item(b.id).n} in your basket`); b.vy = -900; b.va = 5; } drag = null; };
pile.addEventListener('pointerup', drop); pile.addEventListener('pointercancel', drop);
addEventListener('resize', () => B.forEach(b => { b.x = Math.min(b.x, hero.clientWidth - b.r); }));

/* the shopping rolls down the road as you scroll */
const road = $('#road'), RO = ['tomato', 'apple', 'lemon']; road.innerHTML = RO.map(i => `<img src="img/${i}.webp" alt="" loading="lazy">`).join('');
const head = $('#head');
frames(t => {
  const dt = Math.min(.033, (t - (last || t)) / 1000); last = t; if (scrollY < innerHeight) { step(dt / 2); step(dt / 2); B.forEach(put); }
  const r = road.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) { const k = (innerHeight - r.top) / (innerHeight + r.height); $$('img', road).forEach((e, i) => { const x = k * r.width * 1.25 - 80 - i * 150; e.style.transform = `translateX(${x}px) rotate(${x / 52}rad)`; }); }
});
const onS = () => head.classList.toggle('solid', scrollY > innerHeight - 140); addEventListener('scroll', onS, { passive: true }); onS();
