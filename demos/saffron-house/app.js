'use strict';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const rs = n => 'Rs ' + n.toLocaleString('en-PK'), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches, WA = '923154280937', FEE = 150, FREE = 3000;
const X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>', PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M12 4v16M4 12h16"/></svg>';

/* ---------- menu ---------- */
const SPICE = [['mild', 'Mild', 0], ['hot', 'Extra spicy', 0]];
const MENU = [
  ['Starters', 'شروعات', [['raita', 'Extra chutney and raita', 120]], [
    ['samosa', 'Samosa', 'سموسہ', 'Three, with potato and pomegranate, and green chutney.', 290],
    ['pakora', 'Pakora Platter', 'پکوڑا پلیٹر', 'Samosa, pakora and chaat for the table.', 890],
    ['fish', 'Masala Fish', 'مصالحہ مچھلی', 'Fried steaks with green chilli and lemon.', 1490]]],
  ['Grill', 'بار بی کیو', [...SPICE, ['naan', 'Add two naan', 180]], [
    ['tikka', 'Chicken Tikka', 'چکن تکہ', 'Marinated overnight, grilled over coal.', 890],
    ['kebab', 'Seekh Kebab', 'سیخ کباب', 'Four beef skewers with coriander and onion.', 1190],
    ['angara', 'Angara Boti', 'انگارہ بوٹی', 'Served on hot coal with mint chutney.', 1290],
    ['platter', 'Charcoal Platter', 'چارکول پلیٹر', 'Tikka, malai boti and wings for three.', 3450]]],
  ['Karahi', 'کڑاہی', [...SPICE, ['naan', 'Add two naan', 180]], [
    ['mutton', 'Mutton Karahi', 'مٹن کڑاہی', 'Cooked to order in tomato, ginger and black pepper.', 2890],
    ['chicken', 'Chicken Karahi', 'چکن کڑاہی', 'Tomato, green chilli and fresh coriander.', 1790],
    ['butter', 'Butter Chicken', 'بٹر چکن', 'Tikka in a tomato and cream gravy.', 1590],
    ['rogan', 'Beef Rogan Josh', 'روغن جوش', 'Slow cooked for four hours, with a naan.', 1690]]],
  ['Rice', 'چاول', [...SPICE, ['raita', 'Extra raita', 120]], [
    ['biryani', 'Chicken Biryani', 'چکن بریانی', 'Sealed and steamed, with raita and salad.', 790],
    ['mbiryani', 'Mutton Biryani', 'مٹن بریانی', 'Long grain rice, saffron, mint and tender mutton.', 1190],
    ['pulao', 'Shami Pulao', 'شامی پلاؤ', 'Yakhni pulao, shami kebab, roast and raita.', 990]]],
  ['Bread', 'نان', [], [
    ['naan', 'Tandoori Naan', 'تندوری نان', 'Straight from the tandoor.', 90],
    ['garlic', 'Garlic Naan', 'گارلک نان', 'Brushed with garlic butter.', 160]]],
  ['Sweets', 'میٹھا', [], [
    ['kheer', 'Saffron Kheer', 'زعفرانی کھیر', 'Rice and milk, saffron and almonds. Serves two.', 590],
    ['gulab', 'Gulab Jamun', 'گلاب جامن', 'Warm, with pistachio.', 390],
    ['kulfi', 'Mango Kulfi', 'مینگو قلفی', 'Frozen by hand, four sticks.', 480],
    ['jalebi', 'Jalebi', 'جلیبی', 'Fried to order, still hot.', 360]]],
  ['Drinks', 'مشروبات', [['sugar', 'Less sugar', 0]], [
    ['chai', 'Doodh Patti', 'دودھ پتی', 'Strong tea, boiled in milk.', 220],
    ['lassi', 'Mango Lassi', 'مینگو لسی', 'Yoghurt and ripe mango.', 390]]]
];
const ALL = MENU.flatMap(([cat, , opts, items]) => items.map(([id, n, u, d, p]) => ({ id, cat, n, u, d, p, opts, img: `img/${id}.webp` })));
const item = id => ALL.find(m => m.id === id);

/* ---------- bag: [{id, o: [option ids], q}] ---------- */
let bag = [];
try { bag = (JSON.parse(localStorage.getItem('saffron-bag')) || []).filter(l => item(l.id) && l.q > 0 && Array.isArray(l.o)); } catch (e) {}
const chosen = l => item(l.id).opts.filter(o => l.o.includes(o[0])), each = l => item(l.id).p + chosen(l).reduce((n, o) => n + o[2], 0);
const sub = () => bag.reduce((n, l) => n + each(l) * l.q, 0), qty = () => bag.reduce((n, l) => n + l.q, 0);
const fee = mode => mode === 'pickup' || !bag.length || sub() >= FREE ? 0 : FEE;
function saveBag() { try { localStorage.setItem('saffron-bag', JSON.stringify(bag)); } catch (e) {} const c = $('#count'); if (c.textContent !== String(qty())) { c.textContent = qty(); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); } }
function add(id, o = [], q = 1, box) {
  const k = [...o].sort().join(), l = bag.find(x => x.id === id && [...x.o].sort().join() === k); l ? l.q += q : bag.push({ id, o, q });
  const done = () => { saveBag(); toast(`${item(id).n} is in your bag`); };
  if (!box || CALM) return done();
  const b = $('#count').getBoundingClientRect(), i = new Image(), w = 150; i.src = item(id).img; i.alt = ''; i.className = 'fly'; i.style.width = i.style.height = w + 'px'; document.body.append(i);
  const x0 = box.left + box.width / 2 - w / 2, y0 = box.top + box.height / 2 - w / 2, x1 = b.left + b.width / 2 - w / 2, y1 = b.top + b.height / 2 - w / 2;
  i.animate([{ transform: `translate(${x0}px,${y0}px)` }, { transform: `translate(${lerp(x0, x1, .5)}px,${Math.min(y0, y1) - 30}px) scale(.7)`, offset: .5 }, { transform: `translate(${x1}px,${y1}px) scale(.1)` }], { duration: 750, easing: 'cubic-bezier(.45,0,.3,1)' }).onfinish = () => { i.remove(); done(); };
}
let tt; const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2400); };

/* ---------- menu and signature dishes ---------- */
$('#jump').innerHTML = MENU.map(([c]) => `<a href="#m-${c}">${c}</a>`).join('');
$('#secs').innerHTML = MENU.map(([c, u]) => `<section class="sec" id="m-${c}"><div class="hd"><h3 class="d">${c}</h3><div class="u" lang="ur">${u}</div></div><div class="items">${ALL.filter(m => m.cat === c).map(m => `<article class="it"><div class="im"><img src="${m.img}" alt="${esc(m.n)}" width="800" height="640" loading="lazy"></div><div class="n"><h4 class="d">${m.n}</h4><div class="u" lang="ur">${m.u}</div></div><p>${m.d}</p><div class="c">${rs(m.p)}</div><button class="open" data-open="${m.id}" aria-label="${m.n}, see details"></button><button class="add" data-add="${m.id}" aria-label="Add ${m.n} to bag">${PLUS}</button></article>`).join('')}</div></section>`).join('');
const SIG = [['mutton', 's-karahi', '#2b2437', '50% 60%'], ['angara', 's-tikka', '#a3132a', '60% 50%'], ['kebab', 's-kebab', '#1d4d31', '50% 50%'], ['kheer', 's-kheer', '#7a4a08', '45% 50%']];
$('#pics').innerHTML = SIG.map(([id, f, , pos]) => `<div><img src="img/${f}.webp" alt="${item(id).n}" style="object-position:${pos}"></div>`).join('');
$('#dishes').innerHTML = SIG.map(([id]) => { const m = item(id); return `<article class="dish"><h2 class="d">${m.n}</h2><span class="u" lang="ur">${m.u}</span><p>${m.d}</p><div class="pr">${rs(m.p)}<button class="btn s" data-add="${id}">Add to bag</button></div></article>`; }).join('');
$('#dots').innerHTML = SIG.map(() => '<i></i>').join('');
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) $$('#jump a').forEach(l => { const on = l.hash === '#' + e.target.id; l.classList.toggle('on', on); if (on) $('#jump').scrollTo({ left: l.offsetLeft - 18, behavior: CALM ? 'auto' : 'smooth' }); }); }), { rootMargin: '-35% 0px -60%' });
$$('.sec').forEach(x => io.observe(x));

/* ---------- bag and dish dialogs ---------- */
const bagD = $('#bag'), itemD = $('#item'), payD = $('#pay');
function drawBag() {
  const s = sub(), left = FREE - s;
  bagD.innerHTML = `<div class="dh"><h2 class="d">Your bag</h2><button class="x" data-close aria-label="Close bag">${X}</button></div>` + (bag.length ? `<div class="lines">${bag.map((l, i) => { const m = item(l.id); return `<div class="ln"><img src="${m.img}" alt=""><div><b>${m.n}</b><small>${esc(chosen(l).map(o => o[1]).join(', '))}</small></div><b>${rs(each(l) * l.q)}</b><span></span><span class="qty"><button data-q="${i}|-1" aria-label="One less ${m.n}">−</button><span>${l.q}</span><button data-q="${i}|1" aria-label="One more ${m.n}">+</button></span></div>`; }).join('')}</div><div class="ship">${left > 0 ? `${rs(left)} more for free delivery` : 'Delivery is free on this order'}<div><i style="transform:scaleX(${cl(s / FREE)})"></i></div></div><div class="tot"><span>Subtotal</span><span>${rs(s)}</span></div><div class="tot g"><span>Total with delivery</span><span>${rs(s + fee())}</span></div><button class="btn p full" id="checkout">Go to checkout</button>` : `<div style="margin:auto;text-align:center"><img src="img/plate.webp" alt="" style="width:220px;margin:auto"><p style="font-weight:700;font-size:20px;margin:16px 0">Nothing in here yet.</p><button class="btn s" data-close data-go="#menu">See the menu</button></div>`);
}
function openItem(id) {
  const m = item(id); let n = 1;
  itemD.innerHTML = `<div class="pic"><img src="${m.img}" alt="${m.n}"></div><form class="in"><div class="dh"><h2 class="d">${m.n}</h2><button type="button" class="x" data-close aria-label="Close">${X}</button></div><div class="u" lang="ur">${m.u}</div><p style="margin:2px 0 16px">${m.d}</p>${m.opts.map(o => `<label class="op"><input type="checkbox" name="o" value="${o[0]}">${o[1]}<span>${o[2] ? '+' + rs(o[2]) : 'Free'}</span></label>`).join('')}<div class="end2"><span class="qty"><button type="button" data-n="-1" aria-label="One less">−</button><span>1</span><button type="button" data-n="1" aria-label="One more">+</button></span><button class="btn p"></button></div></form>`;
  const f = $('form', itemD), o = () => $$('[name=o]:checked', f).map(i => i.value), up = () => { $('.qty span', f).textContent = n; $('.btn', f).textContent = `Add ${rs(each({ id, o: o() }) * n)}`; };
  f.onchange = e => { const v = e.target.value, other = { mild: 'hot', hot: 'mild' }[v]; if (other && e.target.checked) { const x = $(`[value=${other}]`, f); if (x) x.checked = false; } up(); };
  f.onclick = e => { const d = e.target.dataset.n; if (d) { n = cl(n + +d, 1, 20); up(); } };
  f.onsubmit = e => { e.preventDefault(); const L = o(), b = $('.pic', itemD).getBoundingClientRect(); itemD.close(); add(id, L, n, b); };
  up(); itemD.showModal();
}

/* ---------- form checks shared by booking and checkout ---------- */
const phoneOk = v => /^(\+?92|0)3\d{9}$/.test(v.replace(/[\s-]/g, ''));
const RULE = { name: v => v.trim() ? '' : 'Enter your name.', phone: v => phoneOk(v) ? '' : 'Enter a mobile number like 0300 1234567.', address: v => v.trim().length > 7 ? '' : 'Enter the house, street and area.' };
function valid(f) { const bad = $$('input', f).filter(i => RULE[i.name] && i.offsetParent).filter(i => { const m = RULE[i.name](i.value), e = i.nextElementSibling; i.setAttribute('aria-invalid', !!m); e.textContent = m; e.hidden = !m; return m; }); bad[0]?.focus(); return !bad.length; }
document.addEventListener('input', e => { const i = e.target; if (i.getAttribute('aria-invalid') === 'true' && !RULE[i.name](i.value)) { i.setAttribute('aria-invalid', 'false'); i.nextElementSibling.hidden = true; } });
const wa = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;

/* ---------- table booking ---------- */
const now = new Date(), days = Array.from({ length: 7 }, (_, i) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + i)), bf = $('#bf');
const chip = (n, v, t, on, off) => `<label><input type="radio" name="${n}" value="${v}"${on ? ' checked' : ''}${off ? ' disabled' : ''}><span>${t}</span></label>`;
const long = d => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
$('#gs').innerHTML = ['2', '3', '4', '5', '6', '8', '10+'].map(n => chip('g', n, n, n === '4')).join('');
const TIMES = [[13, '1:00 pm'], [15, '3:00 pm'], [19, '7:00 pm'], [20, '8:00 pm'], [21, '9:00 pm'], [22, '10:00 pm'], [23, '11:00 pm']];
const late = d => d === '0' && now.getHours() >= 22;
$('#ds').innerHTML = days.map((d, i) => chip('day', i, `<small>${i ? d.toLocaleDateString('en-GB', { weekday: 'short' }) : 'Today'}</small>${d.getDate()}`, i === (late('0') ? 1 : 0), late(String(i)))).join('');
const val = n => bf.elements[n].value;
function drawTimes() { const cur = $('[name=t]:checked')?.value || '8:00 pm', off = h => val('day') === '0' && h <= now.getHours(), ok = TIMES.filter(t => !off(t[0])), pick = (ok.find(t => t[1] === cur) || ok[0])[1]; $('#ts').innerHTML = TIMES.map(([h, t]) => chip('t', t, t, t === pick, off(h))).join(''); }
const drawTicket = () => { $('#tin').innerHTML = `<div class="u" lang="ur">خوش آمدید</div><div class="d">Table for ${val('g')}</div><p>${long(days[val('day')])}<br>${val('t')}</p>`; };
bf.addEventListener('change', e => { if (e.target.name === 'day') drawTimes(); drawTicket(); });
drawTimes(); drawTicket();
bf.onsubmit = e => {
  e.preventDefault(); if (!valid(bf)) return;
  const no = 'SH' + String(Date.now()).slice(-4), text = [`Table booking ${no}, Saffron House (demo)`, `${val('g')} guests, ${long(days[val('day')])}, ${val('t')}`, `Occasion: ${val('occ')}`, `${val('name')}, ${val('phone')}`].join('\n');
  $('#tin').innerHTML = `<div class="u" lang="ur">خوش آمدید</div><div class="d">See you soon, ${esc(val('name').trim().split(' ')[0])}</div><p>Table for ${val('g')}, ${long(days[val('day')])}, ${val('t')}. Booking ${no}.</p><a class="btn p" style="margin-top:16px" target="_blank" rel="noopener" href="${wa(text)}">Send on WhatsApp</a>`;
  $('#tick').scrollIntoView({ block: 'center' }); if (!CALM) $('#tick').animate([{ transform: 'scale(.94)' }, { transform: 'scale(1.02)' }, { transform: 'none' }], { duration: 600, easing: 'ease-out' });
};
const h = now.getHours(), dow = now.getDay(), wkend = d => d === 0 || d >= 5; // open past midnight only on the night after Fri, Sat, Sun
$('#open').textContent = h >= 13 ? `Open now until ${wkend(dow) ? '1 am' : '12 am'}` : h < 1 && wkend((dow + 6) % 7) ? 'Open now until 1 am' : 'Opens today at 1 pm';

/* ---------- checkout ---------- */
let F = { mode: 'delivery', pay: 'cash' }, tick;
const sumHtml = () => { const f = fee(F.mode); return `<h3 class="d">Your order</h3><ul>${bag.map(l => `<li><span>${l.q} × ${item(l.id).n}<small>${esc(chosen(l).map(o => o[1]).join(', '))}</small></span><span>${rs(each(l) * l.q)}</span></li>`).join('')}</ul><div class="tot"><span>${F.mode === 'pickup' ? 'Pick up' : 'Delivery'}</span><span>${f ? rs(f) : 'Free'}</span></div><div class="tot g"><span>Total</span><span>${rs(sub() + f)}</span></div>`; };
function openPay() {
  const r = (n, v, t, s) => `<label><input type="radio" name="${n}" value="${v}"${F[n] === v ? ' checked' : ''}><span>${t}<small>${s}</small></span></label>`, inp = (n, t, x) => `<label class="f${n === 'address' ? ' w' : ''}">${t}<input name="${n}" value="${esc(F[n] || '')}" ${x}><em hidden></em></label>`;
  payD.innerHTML = `<div class="co"><div class="dh"><h2 class="d" style="font-size:clamp(42px,6vw,72px)">Checkout</h2><button class="x" data-close aria-label="Close checkout">${X}</button></div><form class="cols" novalidate><div><fieldset><legend>How do you want it?</legend><div class="pick">${r('mode', 'delivery', 'Delivery', '45 to 60 minutes')}${r('mode', 'pickup', 'Pick up', 'Central Avenue, in 25 minutes')}</div></fieldset><fieldset><legend>Your details</legend><div class="f2">${inp('name', 'Name', 'autocomplete="name"')}${inp('phone', 'Mobile number', 'inputmode="tel" autocomplete="tel" placeholder="03XX XXXXXXX"')}${inp('address', 'Address', 'autocomplete="street-address" placeholder="House, street and area"')}</div></fieldset><fieldset><legend>Payment</legend><div class="pick">${r('pay', 'cash', 'Cash', 'Pay when you get it')}${r('pay', 'card', 'Card', 'Machine comes with the rider')}${r('pay', 'jazz', 'JazzCash', 'Request sent to your mobile')}${r('pay', 'easy', 'Easypaisa', 'Request sent to your mobile')}</div></fieldset></div><aside><div class="sum" id="sum"></div><button class="btn p full" id="place">Place order</button><p style="font-size:15px;margin-top:10px;text-align:center">This is a demo. Nothing is charged and no food is sent.</p></aside></form></div>`;
  const f = $('form', payD), sync = () => { Object.assign(F, Object.fromEntries(new FormData(f))); f.elements.address.closest('label').hidden = F.mode === 'pickup'; $('#sum').innerHTML = sumHtml(); };
  sync(); f.oninput = sync;
  f.onsubmit = e => { e.preventDefault(); sync(); if (!valid(f)) return; const b = $('#place'); b.disabled = true; b.textContent = 'Placing your order'; setTimeout(placed, 900); };
  payD.showModal(); payD.scrollTop = 0;
}
function placed() {
  const no = 'SH' + String(Date.now()).slice(-5), total = sub() + fee(F.mode), pick = F.mode === 'pickup', S = ['Received', 'Cooking', 'Packed', pick ? 'Ready' : 'On its way'];
  const text = [`New order ${no}, Saffron House (demo)`, ...bag.map(l => `${l.q} x ${item(l.id).n}${chosen(l).length ? ` (${chosen(l).map(o => o[1]).join(', ')})` : ''}`), `Total: ${rs(total)}`, pick ? 'Pick up: Central Avenue' : `Deliver to: ${F.address}`, `${F.name}, ${F.phone}`].join('\n');
  payD.innerHTML = `<div class="co"><div class="dh"><span></span><button class="x" data-close aria-label="Close">${X}</button></div><div class="track"><div class="u" lang="ur" style="font-size:30px">شکریہ</div><h2 class="d">Thank you, ${esc(F.name.trim().split(' ')[0])}</h2><p style="font-size:19px;margin-top:8px">Order ${no}, ${rs(total)}.</p><div class="pl"><img class="g" src="img/plate.webp" alt=""><img class="r" src="img/plate.webp" alt=""></div><div class="steps" role="status">${S.map(s => `<div>${s}</div>`).join('')}</div><div class="row" style="justify-content:center"><a class="btn s" target="_blank" rel="noopener" href="${wa(text)}">See it on WhatsApp</a><button class="btn p" data-close>Back to Saffron House</button></div><p style="margin-top:18px;font-size:15.5px">On a real site, this order also reaches the kitchen on WhatsApp.</p></div></div>`;
  payD.scrollTop = 0; bag = []; saveBag(); let i = 0; clearInterval(tick);
  const step = () => { const r = $('.pl .r', payD); if (!r) return clearInterval(tick); $$('.steps div', payD).forEach((d, j) => d.classList.toggle('on', j <= i)); r.style.setProperty('--a', (i + 1) * 90 + 'deg'); if (++i > 3) clearInterval(tick); };
  setTimeout(step, 250); tick = setInterval(step, 3000);
}

/* ---------- clicks ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('button,a'); if (!t) { if (e.target.matches('dialog:not(#pay)')) e.target.close(); return; }
  const d = t.dataset;
  if (d.add) add(d.add, [], 1, (t.closest('.it')?.querySelector('.im') || t).getBoundingClientRect());
  else if (d.open) openItem(d.open);
  else if (t.id === 'bagBtn') { drawBag(); bagD.showModal(); }
  else if (d.q) { const [i, n] = d.q.split('|').map(Number); bag[i].q += n; if (bag[i].q < 1) bag.splice(i, 1); saveBag(); drawBag(); }
  else if (t.id === 'checkout') { bagD.close(); openPay(); }
  else if (d.occ) bf.elements.occ.value = d.occ;
  if ('close' in d) { t.closest('dialog').close(); if (d.go) $(d.go).scrollIntoView(); }
});
saveBag();

/* ---------- motion: the plate turns, arches open onto the photos ---------- */
const archPath = (cx, w, yt, yb) => { const l = cx - w / 2, r = cx + w / 2, s = yt + w * .62, n = v => v.toFixed(1); return `path("M${n(l)} ${n(yb)}L${n(l)} ${n(s)}C${n(l)} ${n(s - w * .34)} ${n(cx - w * .12)} ${n(yt + w * .2)} ${n(cx)} ${n(yt)}C${n(cx + w * .12)} ${n(yt + w * .2)} ${n(r)} ${n(s - w * .34)} ${n(r)} ${n(s)}L${n(r)} ${n(yb)}Z")`; };
const tk = $('#tick'), setTick = () => tk.style.setProperty('--arch', archPath(tk.offsetWidth / 2, tk.offsetWidth, 0, 4000)); setTick(); addEventListener('resize', setTick);
const head = $('#head'), coal = $('#coal'), sig = $('#sig'), plate = $('#plate'), hero = $('#hero'), arch = $('#arch'), hall = $('#hall'), root = document.documentElement;
if (CALM) { document.body.classList.add('calm'); addEventListener('scroll', () => head.classList.toggle('solid', scrollY > 80), { passive: true }); }
else {
  const pics = $$('#pics div'), dishes = $$('.dish'), dots = $$('#dots i'), cap = $('#cap'), w1 = $('.w1'), w2 = $('.w2'), emb = $('#emb'), g = emb.getContext('2d'), N = SIG.length, rgb = SIG.map(s => [1, 3, 5].map(i => parseInt(s[2].substr(i, 2), 16)));
  const E = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), v: .05 + Math.random() * .16, s: .7 + Math.random() * 2.2, a: Math.random() * 7 }));
  let cp = 0, sp = 0, t0 = performance.now(), last = t0;
  const prog = el => { const b = el.getBoundingClientRect(); return { p: cl(-b.top / (b.height - innerHeight)), on: b.bottom > 0 && b.top < innerHeight }; }, follow = (a, b) => Math.abs(b - a) < .0003 ? b : a + (b - a) * (Math.abs(b - a) > .4 ? 1 : .16);
  const frame = now => {
    requestAnimationFrame(frame); if (document.hidden) return;
    const W = root.clientWidth, H = innerHeight, m = W <= 900, dt = Math.min(.05, (now - last) / 1000); last = now;
    const hb = hero.getBoundingClientRect();
    if (hb.bottom > 0) { const u = cl((now - t0 - 150) / 1500), k = 1 - Math.pow(1 - u, 4), y = -hb.top; plate.style.transform = `translate3d(${(1 - k) * 80}vw,${y * .12}px,0) rotate(${(k - 1) * -230 + y * .16}deg)`; }
    const c = prog(coal); cp = follow(cp, c.p);
    if (c.on) {
      const e = ss(.06, .62, cp), w = lerp(m ? W * .82 : W * .3, W * 1.04, e), top = lerp(m ? H * .36 : H * .13, -W * .72, e);
      arch.style.clipPath = archPath(W / 2, w, top, H); arch.firstElementChild.style.transform = `scale(${lerp(1.22, 1, e)})`; arch.style.setProperty('--o', ss(.4, .55, cp));
      const s = ss(.04, .42, cp) * W * .4; w1.style.translate = `${-s}px 0`; w2.style.translate = `${m ? -s : s}px 0`; w1.style.opacity = w2.style.opacity = 1 - ss(.2, .42, cp);
      const o = ss(.62, .78, cp); cap.style.opacity = o; cap.style.transform = `translateY(${(1 - o) * 60}px)`;
      const q = Math.min(1.5, devicePixelRatio); if (emb.width !== Math.round(W * q)) { emb.width = W * q; emb.height = H * q; }
      g.clearRect(0, 0, emb.width, emb.height); g.globalCompositeOperation = 'lighter';
      E.forEach(p => { p.y -= p.v * dt; if (p.y < -.02) { p.y = 1.02; p.x = Math.random(); } const f = Math.sin(p.y * Math.PI) * (.6 + .4 * Math.sin(now / 170 + p.a)); g.fillStyle = `rgba(255,${120 + p.s * 40 | 0},40,${f * .9})`; g.beginPath(); g.arc((p.x + Math.sin(p.y * 9 + p.a) * .018) * emb.width, p.y * emb.height, p.s * q, 0, 7); g.fill(); });
    }
    const s = prog(sig); sp = follow(sp, s.p);
    if (s.on) {
      const f = sp * (N - .001), i0 = Math.min(N - 1, Math.floor(f + .16)), PW = m ? W : W * .62, PH = m ? H * .56 : H;
      pics.forEach((d, i) => { const t = i ? ss(i - .3, i + .06, f) : 1; d.style.visibility = t > 0 ? 'visible' : 'hidden'; d.style.clipPath = t >= 1 ? 'none' : archPath(PW / 2, lerp(PW * .1, PW * 1.04, t), lerp(PH, -PW * .72, t), PH); d.firstElementChild.style.transform = `scale(${1.18 - .16 * cl(f - i + .3, 0, 1.3)})`; });
      const ct = ss(.68, 1.02, f % 1), a = Math.floor(f), b = Math.min(N - 1, a + 1), col = rgb[a].map((v, j) => Math.round(lerp(v, rgb[b][j], ct))); $('#sigPin').style.background = `rgb(${col})`;
      dishes.forEach((d, i) => { const t = f - i, o = Math.min(i ? ss(-.14, .04, t) : 1, i < N - 1 ? 1 - ss(.66, .82, t) : 1); d.style.opacity = o; d.style.visibility = o > .02 ? 'visible' : 'hidden'; d.style.transform = `translateY(calc(${m ? '0%' : '-50%'} + ${(t < .4 ? 1 - o : o - 1) * 70}px))`; });
      dots.forEach((d, i) => d.style.setProperty('--p', cl(f - i)));
    }
    const hl = hall.parentElement.getBoundingClientRect(); if (hl.bottom > 0 && hl.top < H) hall.style.transform = `translateY(${-(H - hl.top) / (H + hl.height) * 16}%)`;
    const cb = coal.getBoundingClientRect(), sb = sig.getBoundingClientRect(); head.classList.toggle('solid', sb.bottom < 70);
    root.style.setProperty('--fg', sb.top < 40 || (cb.top < 40 && cp > .5) ? '#fff' : '');
  };
  requestAnimationFrame(t => { t0 = last = t; frame(t); });
}
