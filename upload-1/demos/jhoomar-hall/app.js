'use strict';
/* sample prices in rupees */
const ST = [['gulab', 'Gulab', 'Barat', 145000, 'Red and white roses over crossed drapes, with velvet sofas.'], ['shahi', 'Shahi', 'Walima', 125000, 'Carved mirrors, cream sofas and a canopy of white flowers.'], ['leheriya', 'Leheriya', 'Mehndi', 85000, 'Striped chunri panels, paper umbrellas and a silver sofa.'], ['rani', 'Rani', 'Mehndi', 95000, 'Low takht seating under pink drapes and red rose walls.'], ['chandni', 'Chandni', 'Nikah', 90000, 'White net, fairy lights and hanging flower garlands.'], ['gulabi', 'Gulabi', 'Walima', 110000, 'Soft pink drapes around a single carved sofa.']].map(([id, n, f, p, d]) => ({ id, n, f, p, d }));
const DISH = { salan: ['Salan', [['karahi', 'Chicken karahi', 820], ['qorma', 'Chicken qorma', 780], ['mutton', 'Mutton karahi', 1590]]], rice: ['Rice', [['biryani', 'Chicken biryani', 560], ['pulao', 'Yakhni pulao', 490]]], sweet: ['Sweet', [['jamun', 'Gulab jamun', 240], ['kheer', 'Kesar kheer', 270]]] };
const BASE = 620, HALL = [[350, 'Hall one', 220000], [600, 'Both halls', 360000], [800, 'Both halls and the lawn', 480000]], SLOT = { lunch: ['Lunch', '1 to 4 pm'], dinner: ['Dinner', '7 to 10 pm'] };
let S = { st: 0, g: 300, sep: true, salan: 'karahi', rice: 'biryani', sweet: 'jamun', d: null, slot: 'dinner', ...(store('jhoomar') || {}) }; if (!ST[S.st]) S.st = 0; S.d = null;
const save = () => store('jhoomar', { ...S, d: undefined });

/* ---------- hall lights ---------- */
const room = $('#room'), sb = $('#sb'), L = { ch: 0, sg: 0, tb: 0, up: 0 }, UP = [['#ff4fa0', 'Pink'], ['#ff9d2e', 'Amber'], ['#2fbf83', 'Green'], ['#6a6cff', 'Blue']]; let uc = 0;
$('#cls').innerHTML = UP.map(([c, n], i) => `<button style="--c:${c}" data-c="${i}" aria-label="${n}" aria-pressed="${!i}"></button>`).join('');
function light(k, v) { L[k] = v ? 1 : 0; if (k !== 'up') { $('.l.' + k, room).classList.toggle('on', !!v); $('.l.al', room).classList.toggle('on', !!(L.ch && L.sg && L.tb)); } else $('.up', room).classList.toggle('on', !!v); if (k === 'ch') $('.gl', room).classList.toggle('on', !!v); $(`[data-l=${k}]`, sb).setAttribute('aria-pressed', !!v); }
function wash() { const c = UP[uc][0]; $('.up', room).style.background = `radial-gradient(30% 30% at 53% 58%,${c},transparent 96%),radial-gradient(12% 34% at 29% 50%,${c},transparent),radial-gradient(12% 34% at 77% 50%,${c},transparent)`; $$('#cls button').forEach((b, i) => b.setAttribute('aria-pressed', i === uc)); }
wash(); let mine = 0;
sb.onclick = e => { const b = e.target.closest('button'); if (!b) return; mine = 1; if (b.dataset.l) light(b.dataset.l, !L[b.dataset.l]); else { uc = +b.dataset.c; wash(); light('up', 1); } };
if (CALM) ['ch', 'sg', 'tb'].forEach(k => light(k, 1)); else [['tb', 700], ['sg', 1300], ['ch', 2100]].forEach(([k, t]) => setTimeout(() => mine || light(k, 1), t));

/* ---------- stages behind a curtain ---------- */
const ca = $('.ct.a'), cz = $('.ct.z'), stg = $('#stage'); let open = 0, want = 0, seen = 0;
$('#th').innerHTML = ST.map((s, i) => `<button data-s="${i}" aria-pressed="false"><img src="img/${s.id}.webp" alt="" loading="lazy"><span>${s.n}</span></button>`).join('');
function show(i, first) { const s = ST[i]; $('#sim').innerHTML = `<img src="img/${s.id}.webp" alt="${esc(s.n)} wedding stage">`; $('#sn').textContent = s.n; $('#sd').textContent = `${s.f}. ${s.d} ${rs(s.p).replace(' ', '\u00a0')}.`; $$('#th button').forEach((b, k) => b.setAttribute('aria-pressed', k === i)); const p = $('#spk'); p.textContent = S.st === i ? 'This is your stage' : 'Use this stage'; p.disabled = S.st === i; show.i = i; }
show(S.st);
$('#th').onclick = e => { const b = e.target.closest('button'); if (!b || +b.dataset.s === show.i) return; const i = +b.dataset.s; if (CALM) return show(i); want = 0; clearTimeout(show.t); show.t = setTimeout(() => { show(i); const im = $('#sim img'), go = () => want = 1; im.complete ? setTimeout(go, 120) : (im.onload = go); }, 620); };
$('#spk').onclick = () => { S.st = show.i; show(show.i); slip(); toast(`${ST[S.st].n} stage added to your plan`); };
const curtain = t => { const k = lerp(1, .13, open), w = Math.sin(t / 900) * .006 * (1 - Math.abs(open * 2 - 1) * .6); ca.style.transform = `scaleX(${k + w}) skewX(${-(1 - Math.abs(open * 2 - 1)) * 2}deg)`; cz.style.transform = `scaleX(${k - w}) skewX(${(1 - Math.abs(open * 2 - 1)) * 2}deg)`; };

/* ---------- seating plan ---------- */
$('#sep').innerHTML = chip('sep', '1', 'Men and women apart', S.sep) + chip('sep', '', 'Families together', !S.sep);
const gr = $('#gr'); gr.value = S.g;
const hallOf = g => HALL.find(h => g <= h[0]);
/* spots are filled from the stage outwards, in pairs left and right of the aisle */
const SPOT = (() => { const o = []; for (let r = 0; r < 8; r++) for (let c = 0; c < 5; c++) o.push([c, r]); return o.sort((a, b) => a[1] + a[0] * .55 - (b[1] + b[0] * .55)); })();
function map() {
  const g = S.g, n = Math.ceil(g / 10), half = Math.ceil(n / 2), h = hallOf(g), A = S.sep ? '#0b6b45' : '#c4122f', B = '#c4122f';
  const tb = (x, y, c, i) => `<g class="t" style="animation:none"><circle cx="${x}" cy="${y}" r="17" fill="${c}"/>${Array.from({ length: 10 }, (_, k) => { const a = k * Math.PI / 5; return `<circle cx="${(x + Math.cos(a) * 25).toFixed(1)}" cy="${(y + Math.sin(a) * 25).toFixed(1)}" r="4.6" fill="${c}" opacity=".6"/>`; }).join('')}</g>`;
  let o = `<rect x="3" y="3" width="894" height="614" rx="8" fill="#f1f7f3" stroke="#10372c" stroke-width="6"/><path d="M300 6h300v62q0 14-14 14H314q-14 0-14-14z" fill="#ffb01f"/><text x="450" y="52" text-anchor="middle" font-family="Rozha One" font-size="30" fill="#3a0c12">Stage</text><rect x="432" y="82" width="36" height="532" fill="#ffe2a6"/>`;
  for (let i = 0; i < n; i++) { const L_ = i % 2 === 0, [c, r] = SPOT[i >> 1], x = L_ ? 392 - c * 70 : 508 + c * 70, y = 128 + r * 62; o += tb(x, y, L_ ? A : B, i); }
  const bf = Math.max(2, Math.ceil(g / 150)); for (let i = 0; i < bf; i++) { const l = i % 2 === 0, y = 140 + (i >> 1) * 150; o += `<rect x="${l ? 14 : 868}" y="${y}" width="18" height="120" rx="3" fill="#10372c"/>`; }
  if (S.sep) o += `<path d="M450 92V608" stroke="#c4122f" stroke-width="8" stroke-dasharray="16 10"/>`;
  $('#map').innerHTML = o; $('#gn').textContent = g; gr.setAttribute('aria-valuetext', g + ' guests');
  $('#gt').innerHTML = `${n} round tables of 10 in ${h[1].toLowerCase()}, ${bf} buffet lines.${S.sep ? ' <span style="color:#0b6b45">Green is the men’s side</span>, <span style="color:#c4122f">red is the women’s side</span>, with a curtain between them.' : ''}`;
}
gr.oninput = () => { S.g = +gr.value; map(); slip(); }; $('#sep').onchange = e => { S.sep = !!e.target.value; map(); slip(); };

/* ---------- menu ---------- */
const TK = '<em><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 13l5 5L20 6"/></svg></em>';
const dish = k => `<div><h3>${DISH[k][0]}</h3><div class="dl${DISH[k][1].length === 2 ? ' t2' : ''}">${DISH[k][1].map(([id, n, p]) => `<label><input type="radio" name="${k}" value="${id}"${S[k] === id ? ' checked' : ''}><img src="img/${id}.webp" alt="" loading="lazy"><span class="c"><span><b>${n}</b>${rs(p)} a head</span>${TK}</span></label>`).join('')}</div></div>`;
$('#mf').innerHTML = dish('salan') + `<div class="mr">${dish('rice')}${dish('sweet')}</div>`;
$('#mf').onchange = e => { S[e.target.name] = e.target.value; slip(); };
const pick = k => DISH[k][1].find(x => x[0] === S[k]), head_ = () => BASE + ['salan', 'rice', 'sweet'].reduce((a, k) => a + pick(k)[2], 0);

/* ---------- dates: sample bookings, busier on weekends ---------- */
const M0 = new Date(NOW.getFullYear(), NOW.getMonth(), 1), min = new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate() + 5); let mo = min.getMonth() === NOW.getMonth() && NOW.getDate() < 20 ? 0 : 1;
const busy = (d, s) => { const x = Math.sin((d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate()) * (s === 'lunch' ? 12.9 : 78.2)) * 43758.5, r = x - Math.floor(x), w = d.getDay(); return r < (w === 0 || w === 6 ? .6 : w === 5 ? .5 : .22) * (s === 'lunch' ? .7 : 1); };
function cal() {
  const m = new Date(M0.getFullYear(), M0.getMonth() + mo, 1), days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(), lead = (m.getDay() + 6) % 7;
  $('#mt').textContent = m.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }); $('#pm').disabled = mo === 0; $('#nm').disabled = mo === 9;
  $('#cal').innerHTML = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(x => `<span>${x}</span>`).join('') + '<span></span>'.repeat(lead) + Array.from({ length: days }, (_, i) => { const d = new Date(m.getFullYear(), m.getMonth(), i + 1), l = busy(d, 'lunch'), n = busy(d, 'dinner'), off = d < min || (l && n); return `<button data-d="${+d}"${off ? ' disabled' : ''} aria-pressed="${!!S.d && +S.d === +d}" aria-label="${long(d)}, lunch ${l ? 'booked' : 'free'}, dinner ${n ? 'booked' : 'free'}">${i + 1}${d < min ? '' : `<i><b class="${l ? 'x' : ''}"></b><b class="${n ? 'x' : ''}"></b></i>`}</button>`; }).join('');
  $('#slot').innerHTML = Object.entries(SLOT).map(([k, v]) => chip('slot', k, `${v[0]}<small>${v[1]}</small>`, S.slot === k, !!S.d && busy(S.d, k))).join('');
}
const setDay = d => { S.d = d; if (busy(d, S.slot)) S.slot = S.slot === 'lunch' ? 'dinner' : 'lunch'; };
$('#cal').onclick = e => { const b = e.target.closest('button'); if (!b) return; setDay(new Date(+b.dataset.d)); cal(); slip(); $(`[data-d="${+S.d}"]`).focus(); };
$('#pm').onclick = () => { mo--; cal(); }; $('#nm').onclick = () => { mo++; cal(); }; $('#slot').onchange = e => { S.slot = e.target.value; slip(); };
/* start on the first free dinner after three weeks */
for (let i = 21; !S.d; i++) { const d = new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate() + i); if (!busy(d, 'dinner')) { S.d = d; S.slot = 'dinner'; mo = (d.getFullYear() - M0.getFullYear()) * 12 + d.getMonth() - M0.getMonth(); } }

/* ---------- price ---------- */
function bill() { const h = hallOf(S.g), week = [1, 2, 3, 4].includes(S.d.getDay()), hire = h[2] * (S.slot === 'lunch' ? .8 : 1), cut = week ? hire * .25 : 0, food = head_() * S.g, st = ST[S.st].p; const L = [[`${h[1]}, ${SLOT[S.slot][0].toLowerCase()}`, hire], ...(cut ? [['Weekday, 25% off the hall', -cut]] : []), [`Food, ${S.g} x ${rs(head_())}`, food], [`${ST[S.st].n} stage`, st]]; return { L, t: hire - cut + food + st, h }; }
const neg = n => n < 0 ? '- ' + rs(-n) : rs(n);
let was = 0;
function slip() {
  const b = bill(); $('#slip').innerHTML = `<h3>${S.d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</h3><p style="margin-bottom:14px">${pick('salan')[1]}, ${pick('rice')[1].toLowerCase()} and ${pick('sweet')[1].toLowerCase()}. ${S.sep ? 'Men and women apart.' : 'Families together.'}</p>${b.L.map(l => `<div class="tot"><span>${l[0]}</span><span>${neg(l[1])}</span></div>`).join('')}<div class="tot g"><span>Total</span><span id="tt"></span></div><p style="margin:4px 0 0;font-weight:600">${rs(b.t / S.g)} for each guest. Rs 100,000 holds the date.</p><button class="btn full" data-hold>Hold this date</button>`;
  $('#dt').textContent = rs(b.t); $('#ds').textContent = `${S.d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}, ${S.g} guests`;
  const a = was || b.t, t0 = performance.now(); slip.id = t0; const run = t => { if (slip.id !== t0) return; const k = CALM ? 1 : cl((t - t0) / 420); was = lerp(a, b.t, 1 - (1 - k) ** 3); $('#tt').textContent = rs(was); if (k < 1) requestAnimationFrame(run); }; run(t0); save();
}
map(); cal(); slip();

document.addEventListener('click', e => {
  if (!e.target.closest('[data-hold]')) return; const d = $('#hold'), b = bill(), me = store('jhoomar-me') || {}, V = Array.from({ length: 6 }, (_, i) => new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate() + i + 1)).slice(0, 5);
  d.innerHTML = `<div class="dh"><h2>Hold this date</h2><button class="x" data-close aria-label="Close">${X}</button></div><p class="ok">${long(S.d)}, ${SLOT[S.slot][0].toLowerCase()}, ${S.g} guests. <b>${rs(b.t)}</b></p><form novalidate><div class="f2">${NAME(me.name)}${PHONE(me.phone)}</div><fieldset style="margin-top:22px"><legend>Function</legend><div class="chips">${['Mehndi', 'Nikah', 'Barat', 'Walima'].map(x => chip('fn', x, x, x === ST[S.st].f)).join('')}</div></fieldset><fieldset><legend>See the hall on</legend><div class="chips">${V.map((x, i) => chip('visit', long(x), `<small>${x.toLocaleDateString('en-GB', { weekday: 'short' })}</small>${x.getDate()}`, !i)).join('')}</div></fieldset><button class="btn full">Send request</button></form>`;
  $('form', d).onsubmit = ev => { ev.preventDefault(); if (!valid(ev.target)) return; const f = Object.fromEntries(new FormData(ev.target)); store('jhoomar-me', { name: f.name, phone: f.phone });
    const msg = [`Hall request, ${f.fn}`, `${long(S.d)} ${S.d.getFullYear()}, ${SLOT[S.slot].join(' ')}`, `${S.g} guests, ${S.sep ? 'men and women apart' : 'families together'}, ${b.h[1].toLowerCase()}`, `Menu: ${pick('salan')[1]}, ${pick('rice')[1]}, ${pick('sweet')[1]}`, `Stage: ${ST[S.st].n}`, `Total: ${rs(b.t)}`, `Visit: ${f.visit}`, `${f.name}, ${f.phone}`, '(Demo request from the Jhoomar Hall sample website)'].join('\n');
    d.innerHTML = `<div class="dh"><h2>Your request is ready</h2><button class="x" data-close aria-label="Close">${X}</button></div><p class="ok">Thank you, ${esc(f.name.split(' ')[0])}. We would keep ${long(S.d)} for you until your visit on ${f.visit}. This is a demo, so nothing is sent until you press the button.</p><a class="btn full" target="_blank" rel="noopener" href="${wa(msg)}">Send on WhatsApp</a>`; };
  d.showModal(); d.scrollTop = 0;
});

const head = $('#head'), hall = $('#hall'), dock = $('#dock'), sl = $('#slip'), sm = $('#seat'); let hp = 0;
addEventListener('scroll', () => { head.classList.toggle('solid', stg.getBoundingClientRect().top < 70); const a = sm.getBoundingClientRect(), z = sl.getBoundingClientRect(); dock.classList.toggle('on', a.top < innerHeight * .4 && z.top > innerHeight - 60); }, { passive: true });
frames(t => {
  const h = prog(hall); if (h.on) { hp = ease(hp, h.p); room.style.transform = `scale(${1 + hp * .75})`; const o = 1 - ss(.15, .6, hp); $('#htx').style.opacity = $('#shd').style.opacity = o; sb.style.opacity = o; sb.style.pointerEvents = $('#htx').style.pointerEvents = o < .3 ? 'none' : ''; }
  const s = stg.getBoundingClientRect(); if (s.top < innerHeight && s.bottom > 0) { if (!seen && s.top < innerHeight * .35) { seen = 1; want = 1; } if (open !== want || t % 2 < 1) { open = Math.abs(open - want) < .002 ? want : lerp(open, want, want ? .055 : .12); curtain(t); } }
}); if (CALM) open = 1; curtain(0);
