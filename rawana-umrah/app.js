'use strict';
/* sample prices in rupees; a real agency sets its own */
const FARE = 142000, VISA = 46000, COACH = 24000, CAR = 135000;
const RATE = { mk: d => 13000 + 66000 * Math.exp(-d / 330), md: d => 10500 + 42000 * Math.exp(-d / 300) };
const stars = d => d <= 300 ? '5 star' : d <= 700 ? '4 star' : '3 star', CITY = { mk: 'Makkah', md: 'Madinah' }, GATE = { mk: 'Masjid al-Haram', md: 'Masjid an-Nabawi' };
const hij = d => new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { month: 'long' }).format(d).replace('ʻ', '').replace('Shaʻban', 'Shaban'), hm_ = d => +new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { month: 'numeric' }).format(d).match(/\d+/)[0];
const add = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n), sd = d => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
/* every second Wednesday, starting two weeks from today */
const GO = (() => { let d = add(NOW, 14); while (d.getDay() !== 3) d = add(d, 1); return Array.from({ length: 8 }, (_, i) => add(d, i * 14)); })();
const D0 = { go: 0, mk: 7, md: 5, dmk: 450, dmd: 300, adults: 2, kids: 0, room: 2, car: false };
let S = { ...D0 }, town = 'md', shown = null;
const cost = s => {
  const d = GO[s.go], end = add(d, s.mk + s.md), ram = [0, .5].some(k => hm_(add(d, Math.round((s.mk + s.md) * k))) === 9), up = ram ? 1.75 : 1, ppl = s.adults + s.kids;
  const rooms = Math.ceil(ppl / s.room), hot = c => Math.round(RATE[c](s['d' + c]) * up * s[c] * rooms / 100) * 100, fare = Math.round(FARE * (ram ? 1.3 : 1) / 500) * 500;
  const L = [[`Return flight, ${s.adults} ${s.adults > 1 ? 'adults' : 'adult'}`, fare * s.adults], ...(s.kids ? [[`Return flight, ${s.kids} ${s.kids > 1 ? 'children' : 'child'}`, Math.round(fare * .78) * s.kids]] : []), ['Visa and insurance', VISA * ppl], [`Makkah, ${s.mk} nights, ${rooms} ${rooms > 1 ? 'rooms' : 'room'}`, hot('mk')], [`Madinah, ${s.md} nights, ${rooms} ${rooms > 1 ? 'rooms' : 'room'}`, hot('md')], [s.car ? 'Private car, all transfers' : 'Coach, all transfers', s.car ? CAR : COACH * ppl]].filter(l => l[1]);
  const total = L.reduce((a, l) => a + l[1], 0); return { L, total, per: total / ppl, ppl, rooms, ram, d, end };
};
const bar = s => `<div class="bar2" aria-hidden="true"><span style="flex-grow:${s.mk};flex-basis:0;background:var(--kiswa)">Makkah ${s.mk}</span><span style="flex-grow:${s.md};flex-basis:0;background:var(--dome)">Madinah ${s.md}</span></div>`;
const step = (k, t, sub, a, b) => `<div class="st"><span>${t}<small>${sub}</small></span><div class="qty"><button type="button" data-s="${k},-1,${a},${b}" aria-label="Less: ${t}">−</button><span id="v-${k}">${S[k]}</span><button type="button" data-s="${k},1,${a},${b}" aria-label="More: ${t}">+</button></div></div>`;
const rng = c => `<label class="rg"><div><span>Hotel in ${CITY[c]}</span><output id="o-${c}"></output></div><input type="range" name="d${c}" min="100" max="1500" step="50" value="${S['d' + c]}"></label>`;
function form() {
  $('#pf').innerHTML = `<fieldset><legend>Leaving Lahore on</legend><div class="chips">${GO.map((d, i) => chip('go', i, `${sd(d)}<small>${hij(d)}</small>`, i === S.go)).join('')}</div></fieldset>
  <fieldset><legend>Walk from the hotel</legend>${rng('mk')}${rng('md')}</fieldset>
  <fieldset><legend>Nights</legend>${step('mk', 'Makkah', 'Umrah on the first night', 2, 18)}${step('md', 'Madinah', 'By coach or car after Makkah', 0, 10)}</fieldset>
  <fieldset><legend>Travellers</legend>${step('adults', 'Adults', '12 years and older', 1, 9)}${step('kids', 'Children', '2 to 11 years', 0, 6)}</fieldset>
  <fieldset><legend>People in one room</legend><div class="chips">${[2, 3, 4, 5].map(n => chip('room', n, String(n), n === S.room)).join('')}</div></fieldset>
  <fieldset><legend>Transfers</legend><div class="pick"><label><input type="radio" name="car" value=""${S.car ? '' : ' checked'}><span>Coach<small>With the group</small></span></label><label><input type="radio" name="car" value="1"${S.car ? ' checked' : ''}><span>Private car<small>Only your family</small></span></label></div></fieldset>
  <div class="bill" id="bill"></div>`; calc();
}
function calc() {
  const c = cost(S), b = $('#bill'); ['mk', 'md'].forEach(k => $('#o-' + k).textContent = `${S['d' + k]} m, ${stars(S['d' + k])}`); ['mk', 'md', 'adults', 'kids'].forEach(k => $('#v-' + k).textContent = S[k]);
  if (!$('.bar2', b)) b.innerHTML = bar(S) + '<div id="bl"></div><button type="button" class="btn full" data-ask>Ask for this package</button>';
  const [x, y] = $$('.bar2 span', b); x.style.flexGrow = S.mk; y.style.flexGrow = S.md; x.textContent = `Makkah ${S.mk}`; y.textContent = S.md ? `Madinah ${S.md}` : '';
  $('#bl').innerHTML = `<p style="font-weight:700;margin-bottom:8px">${sd(c.d)} to ${sd(c.end)}, ${S.mk + S.md} nights${c.ram ? '. Ramadan prices' : ''}</p>` + c.L.map(l => `<div class="tot"><span>${l[0]}</span><span>${rs(l[1])}</span></div>`).join('') + `<div class="tot g"><span>Total for ${c.ppl}</span><span id="tt"></span></div><div class="tot" style="border:0;font-weight:700"><span>Per person</span><span>${rs(c.per)}</span></div>`;
  const a = shown ?? c.total, t0 = performance.now(), run = t => { const k = CALM ? 1 : cl((t - t0) / 450), v = lerp(a, c.total, 1 - (1 - k) ** 3); if (calc.id !== t0) return; shown = v; $('#tt').textContent = rs(v); if (k < 1) requestAnimationFrame(run); }; calc.id = t0; run(t0); $('#dkp').textContent = rs(c.per); see(); store('rawana-plan', { ...S });
}
function see() {
  const d = S['d' + town], min = Math.max(1, Math.round(d / 72)); $('#cd').textContent = d + ' m'; $('#ct').innerHTML = `<b>${min} ${min > 1 ? 'minutes' : 'minute'} on foot to ${GATE[town]}</b><br>Five prayers a day is ${(d * 10 / 1000).toFixed(1)} km of walking`;
  $('.win').classList.toggle('mk', town === 'mk'); $$('.win .v').forEach(v => v.classList.toggle('on', v.dataset.v === town)); $$('.tw button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === town)); zt = 1 + 2.3 * Math.pow(1 - (d - 100) / 1400, 2.2); if (CALM) { z = zt; zoom(); }
}
let z = 1.6, zt = 1.6; const zoom = () => $('.win').style.setProperty('--z', z);
const sv = store('rawana-plan'); if (sv && GO[sv.go]) S = { ...D0, ...sv };
form();
$('.tw').onclick = e => { const b = e.target.closest('button'); if (b) { town = b.dataset.t; see(); } };
$('#pf').addEventListener('input', e => { const t = e.target; if (t.name === 'dmk' || t.name === 'dmd') { S[t.name] = +t.value; town = t.name.slice(1); } if (t.name === 'go' || t.name === 'room') S[t.name] = +t.value; if (t.name === 'car') S.car = !!t.value; calc(); });
$('#pf').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; const [k, d, lo, hi] = b.dataset.s.split(','); S[k] = cl(S[k] + +d, +lo, +hi); calc(); });
$('#pf').onsubmit = e => e.preventDefault();

/* ---------- ready packages ---------- */
const R = [{ n: '10 nights', t: 'Short leave', s: { go: 0, mk: 6, md: 4, dmk: 800, dmd: 500, adults: 2, kids: 0, room: 4, car: false } }, { n: '14 nights', t: 'With parents', s: { go: 1, mk: 8, md: 6, dmk: 250, dmd: 200, adults: 4, kids: 0, room: 2, car: true } }, { n: '21 nights', t: 'Family with children', s: { go: 3, mk: 13, md: 8, dmk: 600, dmd: 350, adults: 2, kids: 2, room: 4, car: false } }];
$('#pks').innerHTML = R.map((r, i) => { const c = cost(r.s); return `<button class="pk" data-r="${i}"><span><h3>${r.n}</h3>${r.t}</span><span class="md" style="display:block">${bar(r.s)}Leaves ${sd(c.d)}. Hotels ${r.s.dmk} m and ${r.s.dmd} m away, ${r.s.room} to a room.</span><span class="p">${rs(c.per)}<small>per person</small></span></button>`; }).join('');
$('#pks').onclick = e => { const b = e.target.closest('[data-r]'); if (!b) return; S = { ...R[b.dataset.r].s }; town = 'mk'; form(); $('#plan').scrollIntoView(); toast('Package loaded. Change anything you like'); };

/* ---------- journey ---------- */
const J = [['aerial', 'Day 1', 'Lahore to Makkah', 'Our guide helps you put on ihram before the flight and leads your first Umrah that night.'], ['kaaba', 'Days 2 to 8', 'Your days in Makkah', 'Pray, rest and make tawaf at your own pace. The guide stays in the same hotel.'], ['view', 'Day 8', 'The road to Madinah', 'We carry the bags from room to room. Your new hotel is ready when you arrive.'], ['dusk', 'Days 9 to 13', 'Madinah', 'Rawdah permit, ziyarat of Quba and Uhud, then a direct flight home to Lahore.']];
$('#pin').innerHTML = J.map((j, i) => `<div class="sc" style="z-index:${i}"><img src="img/${j[0]}.webp" alt="" loading="lazy"><div class="tx"><b class="dy">${j[1]}</b><h3>${j[2]}</h3><p>${j[3]}</p></div></div>`).join('') + '<div class="rt"><i></i></div>';
const scs = $$('.sc'), way = $('#way'); let jp = 0;
function trip(p) { const v = p * (J.length - .35); scs.forEach((s, i) => { const k = i ? ss(i - .55, i, v) : 1, t = cl(v - i + .6, 0, 1.6); s.style.clipPath = k >= 1 ? 'none' : `circle(${k * 130}% at 66% 42%)`; s.style.visibility = k <= 0 ? 'hidden' : ''; $('img', s).style.transform = `scale(${i === 0 ? 1 + t * .5 : 1.22 - t * .13})`; const x = $('.tx', s), o = ss(i ? i - .18 : -1, i ? i + .08 : 0, v) * (i < J.length - 1 ? 1 - ss(i + .42, i + .58, v) : 1); x.style.opacity = o; x.style.transform = `translateY(${(1 - o) * 24}px)`; }); $('.rt i').style.transform = `scaleX(${p})`; }
if (!CALM) trip(0);

/* ---------- documents ---------- */
const DOC = [['Passport', 'Valid for at least 6 more months'], ['CNIC or B-form', 'A clear copy of both sides'], ['Two photos', 'White background, taken in the last 6 months'], ['Vaccination card', 'We tell you which ones are needed now'], ['Family papers', 'Nikah nama or FRC when you travel as a family']];
let have = store('rawana-docs') || [];
const dn = () => $('#ckn').textContent = have.length === DOC.length ? 'All done. You are ready to apply.' : `${DOC.length - have.length} left to collect`;
$('#cks').innerHTML = DOC.map((d, i) => `<label class="ck"><input type="checkbox" value="${i}"${have.includes(i) ? ' checked' : ''}><span><b>${d[0]}</b><span>${d[1]}</span></span></label>`).join(''); dn();
$('#cks').onchange = () => { have = $$('#cks :checked').map(c => +c.value); store('rawana-docs', have); dn(); };

/* ---------- inquiry ---------- */
$('#hwa').href = wa('Assalam o Alaikum, I am looking at the Rawana sample website and want to ask about Umrah.');
document.addEventListener('click', e => {
  if (!e.target.closest('[data-ask]')) return; const d = $('#ask'), c = cost(S), me = store('rawana-me') || {};
  d.innerHTML = `<div class="dh"><h2>Send your plan</h2><button class="x" data-close aria-label="Close">${X}</button></div><p class="ok">${sd(c.d)} to ${sd(c.end)}, ${S.mk} nights in Makkah and ${S.md} in Madinah for ${c.ppl}. <b>${rs(c.total)}</b></p><form novalidate><div class="f2">${NAME(me.name)}${PHONE(me.phone)}</div><fieldset style="margin-top:22px"><legend>Best time to call</legend><div class="chips">${['Morning', 'Afternoon', 'After Maghrib'].map((x, i) => chip('call', x, x, !i)).join('')}</div></fieldset><button class="btn full">Send my plan</button></form>`;
  $('form', d).onsubmit = ev => { ev.preventDefault(); if (!valid(ev.target)) return; const f = Object.fromEntries(new FormData(ev.target)); store('rawana-me', { name: f.name, phone: f.phone });
    const msg = ['Umrah inquiry', `${sd(c.d)} to ${sd(c.end)} (${S.mk + S.md} nights)`, `Makkah: ${S.mk} nights, hotel ${S.dmk} m (${stars(S.dmk)})`, `Madinah: ${S.md} nights, hotel ${S.dmd} m (${stars(S.dmd)})`, `Travellers: ${S.adults} adults, ${S.kids} ${S.kids === 1 ? 'child' : 'children'}, ${S.room} to a room`, `Transfers: ${S.car ? 'private car' : 'coach'}`, `Estimate: ${rs(c.total)} (${rs(c.per)} per person)`, `Papers still needed: ${DOC.filter((_, i) => !have.includes(i)).map(x => x[0]).join(', ') || 'none'}`, `${f.name}, ${f.phone}. Call: ${f.call}`, '(Demo inquiry from the Rawana sample website)'].join('\n');
    d.innerHTML = `<div class="dh"><h2>Your plan is ready</h2><button class="x" data-close aria-label="Close">${X}</button></div><p class="ok">Thank you, ${esc(f.name.split(' ')[0])}. We would call you ${f.call === 'After Maghrib' ? 'after Maghrib' : 'in the ' + f.call.toLowerCase()} with the hotel names and exact distances. This is a demo, so nothing is sent until you press the button.</p><a class="btn full" target="_blank" rel="noopener" href="${wa(msg)}">Send on WhatsApp</a>`; };
  d.showModal(); d.scrollTop = 0;
});

/* ---------- the sky follows the hour in Madinah: a day passes on load, then it settles on the real time ---------- */
/* hour, top, middle, horizon, building brightness, saturation, stars */
const SKY = [[0, '0a1030', '141d4a', '2a3470', .42, .75, 1], [4.8, '141c4c', '3a4384', '8d6c93', .5, .8, .7], [6.6, '3a5da5', '8fa9d8', 'f6c39a', .86, .95, 0], [9, '1c52a0', '3f7cc4', 'b9d4ee', 1.08, .8, 0], [14, '1c52a0', '3f7cc4', 'b9d4ee', 1.08, .8, 0], [16.6, '3c66b0', '7f9fd4', 'f0c9a8', 1, 1, 0], [17.9, '2b3b7a', '8a5f94', 'f59a63', .84, 1.1, .1], [19.2, '101844', '2a2f6c', '7b4c80', .52, .85, .8], [24, '0a1030', '141d4a', '2a3470', .42, .75, 1]];
const hx = s => [0, 2, 4].map(i => parseInt(s.slice(i, i + 2), 16)), sky = $('#sky');
function paint(h) { h = ((h % 24) + 24) % 24; let i = 0; while (SKY[i + 1][0] < h) i++; const A = SKY[i], B = SKY[i + 1], k = (h - A[0]) / (B[0] - A[0]); ['a', 'b', 'c'].forEach((n, j) => { const x = hx(A[j + 1]), y = hx(B[j + 1]); sky.style.setProperty('--' + n, `rgb(${x.map((v, q) => Math.round(lerp(v, y[q], k)))})`); }); ['br', 'sa', 'st'].forEach((n, j) => sky.style.setProperty('--' + n, lerp(A[4 + j], B[4 + j], k).toFixed(3))); const u = (h - 6) / 12; sky.style.setProperty('--sx', lerp(4, 96, u)); sky.style.setProperty('--sy', u < -.1 || u > 1.1 ? 130 : 78 - Math.sin(cl(u) * Math.PI) * 125); }
const real = () => { const [h, m] = new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Riyadh', hour: '2-digit', minute: '2-digit' }).split(':').map(Number); return h + m / 60; };
const said = () => $('#now').textContent = `It is ${hm(real())} in Madinah`; said(); setInterval(() => { said(); if (sky.dataset.ok) paint(real()); }, 60000);
const cv = $('#stars'), cx = cv.getContext('2d'); const dots = () => { cv.width = innerWidth; cv.height = cv.offsetHeight; for (let i = 0; i < 190; i++) { cx.fillStyle = `rgba(255,255,255,${.25 + Math.random() * .7})`; cx.beginPath(); cx.arc(Math.random() * cv.width, Math.random() * cv.height * .7, Math.random() * 1.3 + .3, 0, 7); cx.fill(); } }; dots();
if (CALM) paint(real()); else { const to = real() + (real() < 5 ? 24 : 0), from = to - 24, t0 = performance.now(), run = t => { const k = cl((t - t0) / 4200); paint(lerp(from, to, 1 - (1 - k) ** 3)); k < 1 ? requestAnimationFrame(run) : sky.dataset.ok = 1; }; requestAnimationFrame(run); }

const head = $('#head'), dock = $('#dock'), plan = $('#plan');
addEventListener('scroll', () => { head.classList.toggle('solid', scrollY > sky.offsetHeight - 70); const a = plan.getBoundingClientRect(), b = $('#bill').getBoundingClientRect(); dock.classList.toggle('on', a.top < 200 && b.top > innerHeight - 40); }, { passive: true });
addEventListener('resize', dots);
frames(() => { if (z !== zt) { z = Math.abs(z - zt) < .002 ? zt : lerp(z, zt, .12); zoom(); } const w = prog(way); if (w.on) { jp = ease(jp, w.p); trip(jp); } }); zoom();
