'use strict';
/* one clock for the whole page: the sky, what is open and the restaurant list all follow it */
const T = $('#t'), sky = $$('#sky img'), real = () => { const h = new Date().getHours() + new Date().getMinutes() / 60; return cl(h < 3 ? h + 24 : h, 10, 24); };
const clock = h => h >= 24 ? '12:00 am' : hm(h);
const EAT = [['Olive & Ash', 'Charcoal grill', 2, 12, 24], ['Marlow', 'All-day café', 0, 10, 22.5], ['Kumo', 'Ramen and dumplings', 1, 12, 23], ['Tandoor Lane', 'Breads, curries, kebabs', 2, 12.5, 24], ['Fig & Honey', 'Desserts and tea', 1, 13, 23.5]];
const LV = ['Ground floor', 'First floor', 'Top floor'];
function time(h) {
  T.value = h; $('#clk').textContent = clock(h); sky[2].style.opacity = 1 - ss(15.5, 17.5, h); sky[1].style.opacity = 1 - ss(18.5, 20, h);
  const o = EAT.filter(e => h >= e[3] && h < e[4]).length, s = h < 22;
  $('#say').textContent = h >= 24 ? 'Closed. See you at 10 am.' : [s ? 'Stores open' : 'Stores closed', `${o} ${o === 1 ? 'restaurant' : 'restaurants'} open`, h >= 13 ? 'cinema open' : 'cinema from 1 pm'].join(', ') + '.';
  $('#es').textContent = `At ${clock(h)}, ${o} of ${EAT.length} are open.`;
  $('#el').innerHTML = EAT.map(([n, k, l, a, b], i) => { const op = h >= a && h < b; return `<li><h3>${n}</h3><span>${k}. ${LV[l]}</span><span class="${op ? 'o' : 'c'}">${op ? `Open until ${clock(b)}` : h < a ? `Opens ${clock(a)}` : 'Closed now'}</span><button class="btn" data-eat="${i}">Book a table</button></li>`; }).join('');
}
T.oninput = () => time(+T.value); $('#nowb').onclick = () => time(Math.round(real() * 4) / 4); time(Math.round(real() * 4) / 4);

/* stores: name, kind, what they sell, floor, unit. Units 1 to 9 are on the upper side of the plan, 10 to 18 below */
const K = ['Fashion', 'Beauty', 'Home', 'Tech', 'Kids', 'Food'];
const S = [['Aldane', 0, 'coats, tailoring, knitwear', 0, 1], ['North Row', 0, 'shirts, denim, menswear', 0, 3], ['Maison Verre', 1, 'perfume, candles', 0, 4], ['Lumen', 3, 'phones, headphones, repairs', 0, 6], ['Harlow Shoes', 0, 'shoes, boots, bags', 0, 8], ['Marlow', 5, 'coffee, breakfast, cakes', 0, 11], ['Petal & Stem', 2, 'flowers, vases', 0, 13], ['Ostrea', 0, 'jewellery, watches', 0, 14], ['Paper Garden', 2, 'books, pens, gifts', 0, 16], ['Saffron Silk', 0, 'dresses, scarves', 0, 18],
  ['Little Atlas', 4, 'toys, puzzles, school bags', 1, 2], ['Kumo', 5, 'ramen, dumplings', 1, 3], ['Bright & Co', 1, 'skincare, make-up', 1, 5], ['Field Notes', 0, 'outdoor jackets, sportswear', 1, 7], ['Pixel Yard', 3, 'games, consoles, laptops', 1, 9], ['Fig & Honey', 5, 'desserts, tea', 1, 10], ['Tiny Steps', 4, 'baby clothes, prams', 1, 12], ['Oak Table', 2, 'cookware, plates', 1, 15], ['Bluebird Optics', 1, 'glasses, sunglasses', 1, 17],
  ['Olive & Ash', 5, 'charcoal grill', 2, 1], ['Tandoor Lane', 5, 'kebabs, curries', 2, 3], ['The Glasshouse Cinema', 3, 'films, popcorn', 2, 6], ['Woven', 2, 'rugs, bedding, lamps', 2, 9], ['Barber Nine', 1, 'haircuts, beard trims', 2, 11], ['Sprout', 4, 'soft play, children’s books', 2, 14], ['Mercer Audio', 3, 'speakers, records', 2, 17]].map((s, i) => ({ i, n: s[0], k: s[1], w: s[2], l: s[3], u: s[4] }));
let kind = -1, lev = 0, pick = 4;
const UX = u => 60 + ((u - 1) % 9) * 82.2, UP = u => u <= 9;
$('#cat').innerHTML = ['Everything', ...K].map((k, i) => `<button data-k="${i - 1}">${k}</button>`).join(''); $('#lv').innerHTML = LV.map((l, i) => `<button data-l="${i}">${l}</button>`).join('');
const match = s => { const q = $('#q').value.trim().toLowerCase(); return (kind < 0 || s.k === kind) && (!q || (s.n + ' ' + s.w + ' ' + K[s.k]).toLowerCase().includes(q)); };
/* the walk: from the main doors, up the hall, by the nearer lift to other floors */
function walk(s) { const x = UX(s.u) + 41, ground = s.l === 0, lift = x < 430 ? 40 : 820, from = ground ? 14 : lift, m = Math.abs(x - from) * .28 + (ground ? 0 : Math.abs(lift - 14) * .28); return { x, from, lift, min: Math.max(1, Math.round(m / 70 + (ground ? 0 : 1))) }; }
function draw() {
  $$('#cat button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.k === kind)); $$('#lv button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.l === lev));
  const L = S.filter(match).sort((a, b) => a.n.localeCompare(b.n)); $('#ls').innerHTML = L.map(s => `<button data-s="${s.i}" aria-pressed="${s.i === pick}"><b>${s.n}</b><small>${LV[s.l]}</small></button>`).join('') || '<p>Nothing by that name. Try “shoes”, “gifts” or “coffee”.</p>';
  const here = S.filter(s => s.l === lev), by = u => here.find(s => s.u === u), p = S[pick], w = p && walk(p); let g = '<rect x="8" y="142" width="844" height="116" fill="#fff"/>';
  for (let u = 1; u <= 18; u++) { const s = by(u), x = UX(u), y = UP(u) ? 20 : 262, on = s && s.i === pick, m = s && match(s); g += `<path class="un ${on ? 'on' : s ? m ? 'm' : 'off' : 'off'}" ${s ? `data-s="${s.i}"` : ''} d="${UP(u) ? `M${x} ${y + 118}V${y}h76v118` : `M${x} ${y}v118h76V${y}`}z"/><text class="${on ? 'w' : ''}" x="${x + 38}" y="${y + 63}">${u}</text>`; }
  for (const x of [22, 820]) g += `<rect x="${x - 10}" y="186" width="28" height="28" fill="#10261f"/><path d="M${x + 4} 191l5 7h-10zM${x + 4} 209l5-7h-10z" fill="#fff"/>`;
  for (let i = 0; i < 9; i++) g += `<circle cx="${101 + i * 82}" cy="200" r="9" fill="#a9cdb4"/>`;
  if (lev === 0) g += '<text x="30" y="250">Doors</text>';
  if (p && p.l === lev) { const y = UP(p.u) ? 150 : 250, yy = UP(p.u) ? 172 : 228; g += `<path class="rt" id="rt" d="M${lev ? w.from < 430 ? 40 : 808 : 14} ${lev ? 200 : 228}V${yy}H${w.x - 3}V${y}"/><circle cx="${w.x - 3}" cy="${y}" r="7" fill="#d9731a"/>`; }
  $('#map').innerHTML = g; const r = $('#rt'); if (r && !CALM) { const n = r.getTotalLength(); r.animate([{ strokeDasharray: `0 ${n}` }, { strokeDasharray: `${n} 0` }], { duration: 900, easing: 'cubic-bezier(.4,0,.2,1)' }); }
  $('#wy').innerHTML = p ? `<div><h3>${p.n}</h3><p>${p.w[0].toUpperCase() + p.w.slice(1)}. ${LV[p.l]}, unit ${p.u}.</p></div><p style="font-weight:600;color:var(--ink)">${w.min} ${w.min > 1 ? 'minutes' : 'minute'} from the doors${p.l ? `,<br>by the ${w.lift < 430 ? 'west' : 'east'} lift` : ''}</p>` : '';
}
const choose = i => { pick = i; lev = S[i].l; const y = $('#ls').scrollTop; draw(); $('#ls').scrollTop = y; };
$('#cat').onclick = e => { const b = e.target.closest('button'); if (b) { kind = +b.dataset.k; draw(); } }; $('#lv').onclick = e => { const b = e.target.closest('button'); if (b) { lev = +b.dataset.l; draw(); } };
$('#q').oninput = () => { const f = S.filter(match); if ($('#q').value && f.length === 1) { pick = f[0].i; lev = f[0].l; } draw(); }; for (const id of ['#ls', '#map']) $(id).onclick = e => { const b = e.target.closest('[data-s]'); if (b) choose(+b.dataset.s); }; draw();

/* events: always in the coming days */
const at = n => new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate() + n), sat = (6 - NOW.getDay() + 7) % 7 || 7;
const EV = [[at(2), '6 pm', 'Strings under the glass', 'A quartet plays in the main hall. Free, no booking.', 0], [at(sat), '11 am', 'Kids’ clay morning', 'Ages 5 to 10, all materials included. 24 places.', 1], [at(sat + 1), '4 pm', 'Meet the makers', 'Twenty small brands on the first floor for one day.', 0], [at(sat + 6), '9 pm', 'Late screening on the roof', 'An open-air film, blankets and hot chocolate.', 1]];
EV.sort((a, b) => a[0] - b[0] || parseInt(a[1]) % 12 + (a[1].endsWith('pm') ? 12 : 0) - parseInt(b[1]) % 12 - (b[1].endsWith('pm') ? 12 : 0));
$('#ev').innerHTML = EV.map(([d, t, n, x, b], i) => `<li><time datetime="${d.toLocaleDateString('en-CA')}">${d.getDate()} ${d.toLocaleDateString('en-GB', { month: 'short' })}<small>${d.toLocaleDateString('en-GB', { weekday: 'long' })}, ${t}</small></time><h3>${n}</h3><p>${x}</p>${b ? `<button class="btn" data-ev="${i}">Save a place</button>` : '<span></span>'}</li>`).join('');

/* gift card */
const GA = [25, 50, 100, 250]; let gv = 100; $('#ga').innerHTML = GA.map(v => chip('amt', v, '$' + v, v === gv)).join('');
const gift = () => { $('#gv').textContent = '$' + gv; $('#gt').textContent = $('#gn').value.trim() ? 'For ' + $('#gn').value.trim() : 'For someone you like'; }; gift(); $('#gf').oninput = e => { if (e.target.name === 'amt') gv = +e.target.value; gift(); };
$('#gf').onsubmit = e => { e.preventDefault(); ask('Send a gift card', `$${gv} for ${$('#gn').value.trim() || 'someone you like'}. You pay after we confirm by message.`, '', () => [`Gift card: $${gv}`, `For: ${$('#gn').value.trim() || 'not given'}`]); };
if (matchMedia('(hover:hover)').matches && !CALM) { const c = $('#gc'); c.onpointermove = e => { const r = c.getBoundingClientRect(); c.style.transform = `perspective(900px) rotateY(${((e.clientX - r.left) / r.width - .5) * 16}deg) rotateX(${(.5 - (e.clientY - r.top) / r.height) * 12}deg)`; }; c.onpointerleave = () => c.style.transform = ''; }

/* parking bay, kept on this phone */
$('#pb').innerHTML = [...'ABCDEF'].flatMap(a => [1, 2, 3, 4, 5, 6, 7, 8].map(n => `<option>${a}${n}</option>`)).join('');
const park = () => { const p = store('solenne-car'); $('#ps').textContent = p ? `Your car is on ${p.l}, bay ${p.b}. Take the ${'ABC'.includes(p.b[0]) ? 'west' : 'east'} lift.` : 'Save your bay and this page will remember it on your phone.'; if (p) { $('#pl').value = p.l; $('#pb').value = p.b; } }; park();
$('#pk').onsubmit = e => { e.preventDefault(); store('solenne-car', { l: $('#pl').value, b: $('#pb').value }); park(); toast('Bay saved'); };

/* one form for tables, places, cards and units */
RULE.phone = v => /^\+?[\d\s()-]{8,18}$/.test(v.trim()) ? '' : 'Enter a phone number with 8 or more digits.';
function ask(title, sub, extra, lines) {
  const d = $('#go'), me = store('solenne-me') || {}; d.innerHTML = `<div class="dh"><h2>${title}</h2><button class="x" data-close aria-label="Close">${X}</button></div><p class="ok">${esc(sub)}</p><form novalidate>${extra}<div class="f2">${NAME(me.name)}${field('phone', 'Phone number', 'inputmode="tel" autocomplete="tel"', me.phone)}</div><button class="btn full">Continue</button></form>`; const f = $('form', d);
  f.onsubmit = e => { e.preventDefault(); if (!valid(f)) return; const v = Object.fromEntries(new FormData(f)); store('solenne-me', { name: v.name, phone: v.phone }); const L = [title, ...lines(v), `${v.name}, ${v.phone}`, '(Demo request from the Solenne sample website)']; d.innerHTML = `<div class="dh"><h2>Ready to send</h2><button class="x" data-close aria-label="Close">${X}</button></div><p class="ok">${L.slice(0, -1).map(esc).join('<br>')}</p><p class="ok">This is a demo, so nothing is sent until you press the button.</p><a class="btn full" target="_blank" rel="noopener" href="${wa(L.join('\n'))}">Send on WhatsApp</a>`; d.scrollTop = 0; };
  d.showModal(); d.scrollTop = 0;
}
const days = () => `<fieldset><legend>Day</legend><div class="chips">${DAYS.slice(0, 6).map((x, i) => chip('day', long(x), dayName(x, i), i === 1)).join('')}</div></fieldset>`;
document.addEventListener('click', e => {
  const t = e.target.closest('[data-eat]'), v = e.target.closest('[data-ev]');
  if (t) { const r = EAT[t.dataset.eat], H = [13, 15, 18, 19.5, 21, 22].filter(h => h >= r[3] && h <= r[4] - 1); ask(`Table at ${r[0]}`, `${r[1]}. ${LV[r[2]]}.`, days() + `<fieldset><legend>Time</legend><div class="chips">${H.map((h, i) => chip('time', hm(h), hm(h), i === 2)).join('')}</div></fieldset><fieldset><legend>People</legend><div class="chips">${[1, 2, 3, 4, 5, 6, 8].map(n => chip('n', n, n, n === 2)).join('')}</div></fieldset>`, x => [`${x.day} at ${x.time}`, `${x.n} ${x.n === '1' ? 'person' : 'people'}`]); }
  if (v) { const x = EV[v.dataset.ev]; ask(x[2], `${long(x[0])}, ${x[1]}.`, `<fieldset><legend>Places</legend><div class="chips">${[1, 2, 3, 4].map(n => chip('n', n, n, n === 1)).join('')}</div></fieldset>`, y => [`${long(x[0])}, ${x[1]}`, `${y.n} ${y.n === '1' ? 'place' : 'places'}`]); }
});
$('#ls2').onclick = () => ask('Open a store', 'The leasing team replies with the units that are free.', `<fieldset><legend>I sell</legend><div class="chips">${K.map((k, i) => chip('kind', k, k, !i)).join('')}</div></fieldset><fieldset><legend>Space</legend><div class="chips">${['Kiosk', 'Up to 50 m²', '50 to 150 m²', 'More'].map((k, i) => chip('size', k, k, i === 1)).join('')}</div></fieldset>`, v => [`Store: ${v.kind}`, `Space: ${v.size}`]);

const head = $('#head'), roof = $('#roof'), ri = $('img', roof), onS = () => head.classList.toggle('solid', scrollY > innerHeight * .8); onS(); addEventListener('scroll', onS, { passive: true });
frames(() => { const r = prog(roof); if (r.on) ri.style.transform = `translateY(${(r.p - .5) * -7}%) scale(${1.08 - r.p * .08})`; });
