'use strict';
/* h: head height as a part of the picture, used to show everyone at the same scale. b: colour behind, x: extra room in inches */
const P = [
  { id: 'kurti', n: 'Paisley A-line kurti', w: 'kurti', g: 'Women', p: 3450, b: '#e2a91f', d: '#cc9410', h: .135, x: 4, t: 'Printed cotton, knee length, three-quarter sleeves.' },
  { id: 'jacket', n: 'Tan leather jacket', w: 'jacket', g: 'Men', p: 18900, b: '#b9cbe0', d: '#a2b8d2', h: .125, x: 5, t: 'Soft sheep leather with a shirt collar and two chest pockets.', out: ['S'] },
  { id: 'coord', n: 'Rose garden co-ord', w: 'co-ord', g: 'Women', p: 5950, b: '#f3a4ae', d: '#ea8e9b', h: .135, x: 6, t: 'Relaxed shirt and straight trousers in printed viscose.' },
  { id: 'check', n: 'Cobalt check shirt', w: 'shirt', g: 'Men', p: 3250, b: '#f0c945', d: '#e2b72c', h: .235, x: 5, t: 'Brushed cotton flannel. Wear it closed or over a tee.' },
  { id: 'hoodie', n: 'Heavy fleece hoodie', w: 'hoodie', g: 'Men', p: 4950, b: '#d8553c', d: '#c4452d', h: .2, x: 8, t: '380 gsm brushed cotton fleece, dyed after stitching.', c: { sage: '#8ea9a4', brick: '#b7472f', navy: '#26345c', mustard: '#d39c22', plum: '#6d3c5e' } },
  { id: 'puff', n: 'Puff sleeve blouse', w: 'blouse', g: 'Women', p: 3150, b: '#8fb3e8', d: '#78a0dc', h: .135, x: 4, t: 'Cotton with a full sleeve and shell buttons.' },
  { id: 'tee', n: 'Curved hem long tee', w: 'tee', g: 'Men', p: 1850, b: '#9fd0c0', d: '#87bfad', h: .24, x: 4, t: 'Washed cotton jersey with a long curved hem.', c: { rust: '#b5494a', bottle: '#1f5a45', ink: '#2b3440', sand: '#c9a878' } },
  { id: 'wide', n: 'Wide faux-leather trousers', w: 'trousers', g: 'Women', p: 5250, b: '#e9e4da', d: '#d8d1c3', h: .13, x: 4, t: 'High waist, wide leg, soft matt finish.', out: ['XL'] },
  { id: 'sweat', n: 'Raglan sweatshirt', w: 'sweat', g: 'Men', p: 3650, b: '#f2b48c', d: '#e7a073', h: .22, x: 6, t: 'Loopback cotton with raglan sleeves.', c: { grey: '#a09a94', cobalt: '#2f55b5', olive: '#6d7040', rose: '#cf8a94' } },
  { id: 'rust', n: 'Embroidered rust kurti', g: 'Women', p: 4850, b: '#4b4a3a', x: 4, ph: 1, t: 'White thread embroidery on cotton, three-quarter sleeves.' },
  { id: 'chambray', n: 'Chambray shirt', g: 'Men', p: 2950, b: '#efe3cf', h: .15, x: 5, t: 'Light chambray, washed soft. Button cuffs.' },
  { id: 'black', n: 'Zip pocket black hoodie', g: 'Men', p: 4650, b: '#c9ccd2', h: .2, x: 8, t: 'Black fleece with a doubled hood.', out: ['L'] },
  { id: 'blouse', n: 'Office white blouse', g: 'Women', p: 2450, b: '#c8d9d0', h: .235, x: 4, t: 'Crisp poplin with short sleeves. Non-iron.' },
  { id: 'bomber', n: 'Red bomber', g: 'Men', p: 7450, b: '#0f5a62', x: 6, ph: 1, t: 'Water-resistant shell, ribbed cuffs, zip front.' },
  { id: 'trousers', n: 'Charcoal pleated trousers', g: 'Men', p: 3850, b: '#dcd3e4', h: .135, x: 5, t: 'Single pleat, tapered leg, wool blend.' },
  { id: 'polo', n: 'Chest stripe polo', g: 'Men', p: 2350, b: '#e4d9a8', h: .14, x: 4, t: 'Pique cotton with a knitted stripe.' }
];
const M = Object.fromEntries(P.map(p => [p.id, p])), SZ = ['S', 'M', 'L', 'XL'], BODY = { S: 36, M: 39, L: 42, XL: 45 }, FREE = 5000;
let my = store('girah-size') || 'M', bag = (store('girah-bag') || []).filter(l => M[l.id] && SZ.includes(l.s) && l.q > 0);
const src = (p, c) => `img/${p.id}${c && Object.keys(p.c || {})[0] !== c ? '-' + c : ''}.webp`, c0 = p => p.c ? Object.keys(p.c)[0] : '';
const sizes = (p, n, on) => SZ.map(s => chip(n, s, s, s === on && !p.out?.includes(s), p.out?.includes(s))).join('');
const can = p => p.out?.includes(my) ? SZ.find(s => !p.out.includes(s)) : my;

/* ---------- the line-up ---------- */
const L = P.filter(p => p.w), cast = $('#cast'), tag = $('#tag'), small = () => innerWidth < 901;
$('#ms').innerHTML = L.map((p, i) => `<img class="m" src="${src(p)}" alt="${i ? '' : esc(p.n)}" draggable="false" data-i="${i}">`).join('');
const ms = $$('.m'); let cur = 0, pos = 0, last = 0, ang = 0, vel = 0, hold = 0;
function look() {
  const p = L[cur]; cast.style.setProperty('--fl', p.b); cast.style.setProperty('--dk', p.d);
  const w = $('#word'); w.style.setProperty('--ws', Math.min(30, 118 / p.w.length) + 'vw'); w.style.setProperty('--wm', Math.min(40, 128 / p.w.length) + 'vw'); w.innerHTML = `<b>${p.w}</b>`;
  $('h2', tag).textContent = p.n; $('p', tag).textContent = rs(p.p); $('.chips', tag).innerHTML = sizes(p, 'hs', can(p));
}
const mod = (a, n) => ((a % n) + n) % n;
function place() {
  const W = innerWidth, H = cast.offsetHeight, s = small(), N = L.length, head = H * (s ? .125 : .175);
  ms.forEach((m, i) => {
    let o = mod(i - pos + 2, N) - 2; const p = L[i], h = Math.max(head / p.h, H * (s ? .56 : .8)), w = h * (m.naturalWidth / m.naturalHeight || .45);
    const top = H * (s ? .33 : .1), k = o > 0 ? 1 - Math.min(o, 3) * .1 : 1, x = o < 0 ? lerp(s ? .4 : .5, s ? -.6 : -.1, cl(-o)) : s ? .4 + o * .62 : .5 + .19 * Math.min(o, 1) + Math.max(0, o - 1) * .16 + (o > 0 ? cl(o) * .11 : 0);
    m.style.height = h + 'px'; m.style.transform = `translate(${x * W - w / 2}px,${Math.max(0, h - (H - top)) + (1 - k) * 0}px) scale(${k})`;
    m.style.opacity = o < -1.02 || o > 4 ? 0 : o < 0 ? 1 - cl(-o * 1.5) : 1; m.style.zIndex = 3 - Math.round(Math.abs(o)); m.style.visibility = o > 4 || o < -1.02 ? 'hidden' : '';
  });
}
const go = d => { cur = mod(cur + d, L.length); last = performance.now(); vel += d * .05; let t = cur; while (t - pos > L.length / 2) t -= L.length; while (pos - t > L.length / 2) t += L.length; go.to = t; look(); if (CALM) { pos = t; place(); } };
go.to = 0; $('#nx').onclick = () => { go(1); hold = 1; }; $('#pv').onclick = () => { go(-1); hold = 1; };
let dx = null; cast.addEventListener('pointerdown', e => { if (!e.target.closest('#tag,.say')) dx = e.clientX; }); addEventListener('pointerup', e => { if (dx === null) return; const m = e.clientX - dx, i = e.target.dataset?.i; dx = null; if (Math.abs(m) > 40) { go(m < 0 ? 1 : -1); hold = 1; } else if (i !== undefined) +i === cur ? open(L[cur]) : (go(mod(+i - cur, L.length)), hold = 1); });
tag.onpointerdown = () => hold = 1; tag.onfocusin = () => hold = 1;
tag.onsubmit = e => { e.preventDefault(); const p = L[cur]; add(p, new FormData(tag).get('hs'), c0(p), ms[cur]); };
look(); place(); ms.forEach(m => m.onload = place);

/* ---------- dip dye: each colour rises up the hoodie as you scroll ---------- */
const HC = Object.entries(M.hoodie.c), BGC = { sage: '#4b6863', brick: '#17454d', navy: '#b3481c', mustard: '#5a3a0b', plum: '#2c5b48' };
$('#dls').innerHTML = HC.map(([k], i) => `<div class="dl" style="background:${BGC[k]};z-index:${i}"><img src="${src(M.hoodie, k)}" alt="${i ? '' : 'Man in the fleece hoodie'}" loading="lazy"></div>`).join('');
$('#dsw').innerHTML = HC.map(([k, v], i) => `<button style="--c:${v}" aria-label="${k}" aria-pressed="${!i}" data-k="${i}"></button>`).join('');
const dls = $$('.dl'), dye = $('#dye'); let dp = 0, dc = 0;
function dyeAt(p, t) {
  const v = p * (HC.length - 1) * 1.08; dls.forEach((d, i) => { if (!i) return; const k = cl(v - i + 1), a = Math.sin(k * Math.PI) * 3.2; if (k <= 0) { d.style.clipPath = 'inset(100% 0 0 0)'; return; } if (k >= 1) { d.style.clipPath = 'none'; return; }
    let s = ''; for (let x = 0; x <= 100; x += 5) s += `${x}% ${(1 - k) * 104 - 2 + Math.sin(x * .11 + t * .0024 + i) * a + Math.sin(x * .05 - t * .0017) * a * .7}%,`; d.style.clipPath = `polygon(${s}100% 101%,0 101%)`; });
  const n = Math.min(HC.length - 1, Math.floor(v + .5)); if (n !== dc) { dc = n; $$('#dsw button').forEach((b, i) => b.setAttribute('aria-pressed', i === n)); }
}
dyeAt(0, 0);
$('#dsw').onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.k; if (CALM) return dyeAt(i / (HC.length - 1), 0); scrollTo({ top: dye.offsetTop + (dye.offsetHeight - innerHeight) * i / (HC.length - 1) / 1.08 + (i ? 14 : 0), behavior: 'smooth' }); };
$('#dadd').onclick = () => open(M.hoodie, HC[dc][0]);

/* ---------- shop ---------- */
$('#flt').innerHTML = ['All', 'Women', 'Men'].map((x, i) => chip('g', x, x, !i)).join('');
const crop = (p, big) => p.ph ? '' : `style="height:${(p.h > .19 ? 98 : big ? 170 : 128)}%;top:${p.h > .19 ? 7 : 6}%"`;
function grid(g = 'All') {
  const S = P.filter(p => g === 'All' || p.g === g);
  const A = (4 - S.length % 4) % 4 || 4, bigs = []; let at = 0; for (let k = 0, b = (S.length - 3 * A) / 4; k < A; k++) { bigs.push(at + [1, 0, 2][k % 3]); at += 3; if (b > 0 && k % 2 === 0) { at += 4; b--; } } /* one wide card in some rows, so that the last row is full */
  $('#grid').innerHTML = S.map((p, i) => { const big = bigs.includes(i) && !small(); return `<article class="c${big ? ' b' : ''}" data-id="${p.id}"><button class="im${p.ph ? ' p' : ''}" style="--b:${p.b}" aria-label="Open ${esc(p.n)}"><img src="${src(p)}" alt="" loading="lazy" ${crop(p, big)}></button><div class="r"><h3>${esc(p.n)}</h3><b>${rs(p.p)}</b></div><div class="dt">${p.c ? Object.entries(p.c).map(([k, v], j) => `<button style="--c:${v}" data-c="${k}" aria-label="${k}" aria-pressed="${!j}"></button>`).join('') : `<span style="align-self:center">${p.g}, ${p.out ? 'few sizes left' : 'all sizes'}</span>`}</div></article>`; }).join('');
}
grid(); $('#flt').onchange = e => { const f = () => grid(e.target.value); document.startViewTransition && !CALM ? document.startViewTransition(f) : f(); };
$('#grid').onclick = e => { const a = e.target.closest('.c'); if (!a) return; const p = M[a.dataset.id], c = e.target.closest('[data-c]'); if (c) { $$('[data-c]', a).forEach(b => b.setAttribute('aria-pressed', b === c)); $('.im img', a).src = src(p, c.dataset.c); } else if (e.target.closest('.im')) open(p, $('[data-c][aria-pressed=true]', a)?.dataset.c); };

/* ---------- product ---------- */
function open(p, col = c0(p)) {
  const d = $('#pd'); d.innerHTML = `<div class="pg"><div class="pi${p.ph ? ' p' : ''}" style="--b:${p.b}"><img src="${src(p, col)}" alt="${esc(p.n)}"></div><form><div class="dh" style="align-items:start"><h2>${esc(p.n)}</h2><button type="button" class="x" data-close aria-label="Close">${X}</button></div><p class="pr">${rs(p.p)}</p><p style="margin-top:10px">${esc(p.t)}</p>
  ${p.c ? `<fieldset><legend>Colour</legend><div class="sw">${Object.entries(p.c).map(([k, v]) => `<button type="button" style="--c:${v}" data-c="${k}" aria-label="${k}" aria-pressed="${k === col}"></button>`).join('')}</div></fieldset>` : ''}
  <fieldset><legend>Size</legend><div class="chips">${sizes(p, 's', can(p))}</div></fieldset>
  <table><tr><th>Size</th><th>Fits chest</th><th>Garment chest</th></tr>${SZ.map(s => `<tr class="${s === my ? 'me' : ''}"><td>${s}</td><td>${BODY[s] - 2} to ${BODY[s] + 1} in</td><td>${BODY[s] + p.x} in</td></tr>`).join('')}</table>
  <button class="btn full">Add to bag</button></form></div>`;
  d.onclick = e => { const c = e.target.closest('[data-c]'); if (c) { col = c.dataset.c; $$('[data-c]', d).forEach(b => b.setAttribute('aria-pressed', b === c)); $('.pi img', d).src = src(p, col); } };
  $('form', d).onsubmit = e => { e.preventDefault(); const s = new FormData(e.target).get('s'), im = $('.pi img', d), box = im.getBoundingClientRect(); d.close(); add(p, s, col, { src: im.src, getBoundingClientRect: () => box }); };
  d.showModal(); d.scrollTop = 0;
}

/* ---------- bag ---------- */
const sum = () => bag.reduce((a, l) => a + M[l.id].p * l.q, 0), n = () => bag.reduce((a, l) => a + l.q, 0), del = () => sum() >= FREE ? 0 : 250;
const keep = () => { store('girah-bag', bag); count(n()); };
function add(p, s, c, el) { const l = bag.find(l => l.id === p.id && l.s === s && l.c === c); l ? l.q++ : bag.push({ id: p.id, s, c, q: 1 }); fly(el.src, el.getBoundingClientRect(), () => { keep(); toast(`${p.n}, ${s} added`); }); }
const tots = () => `<div class="tot"><span>Items</span><span>${rs(sum())}</span></div><div class="tot"><span>Delivery</span><span>${del() ? rs(250) : 'Free'}</span></div><div class="tot g"><span>Total</span><span>${rs(sum() + del())}</span></div>`;
function drawBag() {
  const b = $('#bag'); b.innerHTML = `<div class="dh"><h2>Your bag</h2><button class="x" data-close aria-label="Close">${X}</button></div>` + (bag.length ? `<div class="lines">${bag.map((l, i) => { const p = M[l.id]; return `<div class="ln"><div class="th${p.ph ? ' p' : ''}" style="--b:${p.b}"><img src="${src(p, l.c)}" alt=""></div><div><b>${esc(p.n)}</b><small>${l.c ? l.c + ', ' : ''}size ${l.s}</small><span>${rs(p.p * l.q)}</span></div><div class="qty"><button data-q="${i},-1" aria-label="One less">−</button><span>${l.q}</span><button data-q="${i},1" aria-label="One more">+</button></div></div>`; }).join('')}</div><div>${del() ? `<p style="font-weight:600;margin-bottom:6px">Add ${rs(FREE - sum())} more for free delivery.</p>` : ''}${tots()}<button class="btn full" id="toco">Checkout</button></div>` : '<p style="margin:26px 0">Nothing here yet. Pick a piece and it will wait for you.</p><button class="btn" data-close>Keep looking</button>');
  b.onclick = e => { const q = e.target.closest('[data-q]'); if (q) { const [i, d] = q.dataset.q.split(',').map(Number); bag[i].q += d; if (!bag[i].q) bag.splice(i, 1); keep(); drawBag(); } if (e.target.closest('#toco')) { b.close(); checkout(); } };
}
$('#openbag').onclick = () => { drawBag(); $('#bag').showModal(); };
function checkout() {
  const d = $('#co'), me = store('girah-me') || {};
  d.innerHTML = `<div class="dh"><h2>Checkout</h2><button class="x" data-close aria-label="Close">${X}</button></div><form novalidate><div class="f2">${NAME(me.name)}${PHONE(me.phone)}<label class="f w">City<select name="city">${['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Peshawar', 'Another city'].map(c => `<option${c === me.city ? ' selected' : ''}>${c}</option>`).join('')}</select></label>${field('address', 'Address', 'autocomplete="street-address"', me.address)}</div>
  <fieldset style="margin-top:24px"><legend>Pay by</legend><div class="pick">${[['Cash on delivery', 'Pay the rider'], ['JazzCash', 'We send the number'], ['Easypaisa', 'We send the number'], ['Bank transfer', 'We send the details']].map(([a, b], i) => `<label><input type="radio" name="pay" value="${a}"${i ? '' : ' checked'}><span>${a}<small>${b}</small></span></label>`).join('')}</div></fieldset>${tots()}<button class="btn full">Place order</button></form>`;
  $('form', d).onsubmit = e => { e.preventDefault(); if (!valid(e.target)) return; const f = Object.fromEntries(new FormData(e.target)); store('girah-me', { name: f.name, phone: f.phone, city: f.city, address: f.address });
    const no = 'G' + String(Date.now()).slice(-5), fast = f.city === 'Lahore', msg = [`New order ${no}`, ...bag.map(l => `${l.q} x ${M[l.id].n}, ${l.c ? l.c + ', ' : ''}size ${l.s}: ${rs(M[l.id].p * l.q)}`), `Delivery: ${del() ? rs(250) : 'free'}`, `Total: ${rs(sum() + del())} (${f.pay})`, `${f.name}, ${f.phone}`, `${f.address}, ${f.city}`, '(Demo order from the Girah sample website)'].join('\n');
    d.innerHTML = `<div class="dh"><h2>Order ${no} is ready</h2><button class="x" data-close aria-label="Close">${X}</button></div><p class="ok">Thank you, ${esc(f.name.split(' ')[0])}. ${n()} ${n() === 1 ? 'piece' : 'pieces'} for ${rs(sum() + del())} would reach ${esc(f.city)} in ${fast ? '1 to 2' : '3 to 4'} days. This is a demo, so nothing is sent until you press the button.</p><a class="btn full" target="_blank" rel="noopener" href="${wa(msg)}">Send on WhatsApp</a>`; d.scrollTop = 0; bag = []; keep(); };
  d.showModal(); d.scrollTop = 0;
}

/* ---------- tape measure ---------- */
const U = 92, tp = $('#tp'), ch = $('#ch'); let tx = +ch.value, tw = tx;
tp.setAttribute('width', 40 * U); tp.setAttribute('viewBox', `0 0 ${40 * U} 190`); tp.setAttribute('preserveAspectRatio', 'none');
tp.innerHTML = Array.from({ length: 40 * 8 }, (_, i) => { const m = i % 8 === 0, h = m ? 84 : i % 4 === 0 ? 58 : i % 2 === 0 ? 40 : 26; return `<path d="M${i * U / 8} 0v${h}" stroke="#15130f" stroke-width="${m ? 5 : 2.5}"/>` + (m ? `<text x="${i * U / 8}" y="152" text-anchor="middle" font-family="Archivo" font-weight="850" font-size="${(i / 8 + 20) % 1 ? 0 : 58}">${i / 8 + 20}</text>` : ''); }).join('');
const pick = v => SZ.find(s => v <= BODY[s] + 1) || 'XL';
function fit() { const v = +ch.value, s = pick(v); $('#sz').textContent = s; ch.setAttribute('aria-valuetext', `${v} inches, size ${s}`); $('#rl').innerHTML = [M.hoodie, M.check, M.kurti, M.tee].map(p => `<li>${esc(p.n)}<span>${BODY[s] + p.x - v} in of room</span></li>`).join(''); $('#svz').textContent = my === s ? `${s} is your size` : `Use ${s} everywhere`; $('#svz').disabled = my === s; }
const tape = () => tp.style.transform = `translateX(${-(tw - 20) * U}px)`;
ch.min = 32; ch.oninput = () => { fit(); if (CALM) { tw = +ch.value; tape(); } }; ch.value = store('girah-chest') || 39; tw = +ch.value; fit(); tape();
$('#svz').onclick = () => { my = pick(+ch.value); store('girah-size', my); store('girah-chest', +ch.value); fit(); look(); toast(`Size ${my} is now picked in every piece`); };

/* ---------- motion ---------- */
const head = $('#head'), big = $('#big'); let fs = 62;
addEventListener('scroll', () => head.classList.toggle('solid', scrollY > cast.offsetHeight - 80), { passive: true });
frames(t => {
  if (scrollY < innerHeight) { if (!hold && t - last > 4200 && !document.querySelector('dialog[open]')) go(1); const o = pos; pos = Math.abs(go.to - pos) < .001 ? go.to : lerp(pos, go.to, .085); if (o !== pos || !place.done) { place(); place.done = ms.every(m => m.complete); } vel += -ang * .012 - vel * .035 + (pos - o) * .03; ang += vel; tag.style.transform = `rotate(${cl(ang * 16, -14, 14)}deg)`; }
  const d = prog(dye); if (d.on) { dp = ease(dp, d.p); dyeAt(dp, t); }
  if (tw !== +ch.value) { tw = Math.abs(tw - ch.value) < .004 ? +ch.value : lerp(tw, +ch.value, .16); tape(); }
  const b = big.getBoundingClientRect(); if (b.top < innerHeight) big.style.setProperty('--fs', lerp(62, 125, ss(0, .9, (innerHeight - b.top) / b.height)) + '%');
});
addEventListener('resize', () => { place(); grid($('#flt :checked').value); }); addEventListener('keydown', e => { if (scrollY > innerHeight / 2 || document.querySelector('dialog[open]') || e.target.matches('input')) return; if (e.key === 'ArrowRight') { go(1); hold = 1; } if (e.key === 'ArrowLeft') { go(-1); hold = 1; } });
keep();
