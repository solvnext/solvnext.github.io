'use strict';
const range = (a, b) => Array.from({ length: (b - a) * 2 }, (_, i) => a + i / 2);
const DOCS = [
  { id: 'ayesha', n: 'Dr. Ayesha Malik', sp: 'General physician', q: 'MBBS, FCPS, 12 years', days: [1, 2, 3, 4, 5, 6], h: [10, 14], fee: 2000, c: '#ffc9ba' },
  { id: 'hamza', n: 'Dr. Hamza Qureshi', sp: 'Child specialist', q: 'MBBS, DCH, 9 years', days: [1, 2, 3, 4, 5, 6], h: [17, 21], fee: 2500, c: '#ffe08a' },
  { id: 'sana', n: 'Dr. Sana Rehman', sp: 'Gynaecologist', q: 'MBBS, MCPS, 15 years', days: [1, 3, 5], h: [16, 20], fee: 3000, c: '#a9d8c0' },
  { id: 'bilal', n: 'Dr. Bilal Ahmed', sp: 'Skin specialist', q: 'MBBS, FCPS, 8 years', days: [2, 4, 6], h: [18, 21], fee: 2500, c: '#b9cdf2' }
];
const NEED = [['Fever or flu', 'ayesha'], ['My child is ill', 'hamza'], ['Pregnancy', 'sana'], ['Skin or hair', 'bilal'], ['Sugar or BP', 'ayesha'], ['Vaccination', 'hamza']];
const doc = id => DOCS.find(d => d.id === id), hour = NOW.getHours() + NOW.getMinutes() / 60;
const slots = (d, i) => d.days.includes(DAYS[i].getDay()) ? range(...d.h).filter(h => i || h > hour + .25) : [];
const next = d => { const i = DAYS.findIndex((_, i) => slots(d, i).length); return { i, h: slots(d, i)[0] }; };
const when = i => i ? i === 1 ? 'Tomorrow' : DAYS[i].toLocaleDateString('en-GB', { weekday: 'long' }) : 'Today';

/* hero */
$('#need').innerHTML = NEED.map(([t], i) => chip('need', i, t, i === 0)).join('');
$('#docs').innerHTML = DOCS.map((d, i) => { const n = next(d); return `<article class="doc" data-doc="${d.id}" style="--c:${d.c};--d:${i * .11}s"><img src="img/${d.id}.webp" alt="" fetchpriority="high"><div class="tab">${d.sp}</div><button class="hit" aria-label="Show ${d.n}, ${d.sp}"></button><div class="t"><h2>${d.n}</h2><p>${d.sp}<br>${d.q}</p><div class="nx"><small>Next free time</small>${when(n.i)}, ${hm(n.h)}</div><button class="btn" data-book="${d.id}">Book for ${rs(d.fee)}</button></div></article>`; }).join('');
const show = id => $$('.doc').forEach(e => e.classList.toggle('on', e.dataset.doc === id));
show('ayesha');
let auto = CALM ? 0 : setInterval(() => { if (scrollY > innerHeight / 2 || document.hidden) return; const i = DOCS.findIndex(d => $('.doc.on').dataset.doc === d.id), d = DOCS[(i + 1) % 4]; show(d.id); $(`[name=need][value="${NEED.findIndex(n => n[1] === d.id)}"]`).checked = true; }, 4200);
const stop = () => clearInterval(auto);
$('#need').onchange = e => { stop(); show(NEED[e.target.value][1]); };
$('#docs').onclick = e => { stop(); const b = e.target.closest('[data-book]'); if (b) { bf.elements.doc.value = b.dataset.book; day = -1; draw(); return $('#book').scrollIntoView(); } const d = e.target.closest('.doc'); if (d) { show(d.dataset.doc); $(`[name=need][value="${NEED.findIndex(n => n[1] === d.dataset.doc)}"]`).checked = true; } };

/* what we treat */
$('#sv').innerHTML = [['fever', 'Fever, flu and infections', 'Same-day visits with our general physician.'], ['skin', 'Skin and hair', 'Acne, allergies, rashes and hair fall.'], ['mother', 'Pregnancy care', 'Monthly check-ups, ultrasound and advice.'], ['child', 'Babies and children', 'Growth checks, vaccines and childhood illness.'], ['sugar', 'Sugar and blood pressure', 'Regular monitoring and a plan you can follow.'], ['lab', 'Lab and home sampling', 'Tests done here, or we come to your home for the sample.']].map(([i, t, p]) => `<article><img src="img/${i}.webp" alt="" loading="lazy"><div><h3>${t}</h3><p>${p}</p></div></article>`).join('');

/* timings: Monday to Saturday, 10 to 2 and 4 to 9 */
const wd = NOW.getDay(), open = wd && ((hour >= 10 && hour < 14) || (hour >= 16 && hour < 21));
$('#openNow').textContent = open ? `Open now until ${hour < 14 ? '2 pm' : '9 pm'}` : wd && hour < 10 ? 'Opens today at 10 am' : wd && hour < 16 ? 'Back at 4 pm today' : `Opens ${wd === 6 ? 'Monday' : 'tomorrow'} at 10 am`;
$('#week').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(i => `<div class="${i === wd ? 'now' : ''}"><dt>${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][i]}</dt><dd>${i ? '10 am to 2 pm, 4 pm to 9 pm' : 'Closed'}</dd></div>`).join('');

/* booking */
const bf = $('#bf'); let day = -1, time = 0;
$('#dp').innerHTML = DOCS.map((d, i) => `<label><input type="radio" name="doc" value="${d.id}"${i ? '' : ' checked'}><span style="--c:${d.c}"><img src="img/${d.id}.webp" alt="" loading="lazy">${d.n}<small>${d.sp}</small></span></label>`).join('');
$('#who').innerHTML = NAME('') + PHONE('');
const line = '<svg viewBox="0 0 400 70" aria-hidden="true"><path d="M0 40H130l12-9 12 9h14l8 8 12-44 14 62 10-26h12l14-12 14 12H400"/></svg>';
function draw() {
  const d = doc(bf.elements.doc.value); if (day < 0 || !slots(d, day).length) day = next(d).i; const S = slots(d, day); if (!S.includes(time)) time = S[0];
  $('#ds').innerHTML = DAYS.map((x, i) => chip('day', i, dayName(x, i), i === day, !slots(d, i).length)).join(''); $('#ts').innerHTML = S.map(h => chip('time', h, hm(h), h === time)).join('');
  $('#card').innerHTML = `<h3>${d.n}</h3><p>${d.sp}<br>${long(DAYS[day])}, ${hm(time)}</p>${line}<div class="tot fee"><span>Fee, paid at the clinic</span><span>${rs(d.fee)}</span></div>`;
}
bf.onchange = e => { if (e.target.name === 'day') day = +e.target.value; if (e.target.name === 'time') time = +e.target.value; if (['doc', 'day', 'time'].includes(e.target.name)) { const n = e.target.name, v = e.target.value; draw(); $(`[name=${n}][value="${v}"]`)?.focus({ preventScroll: true }); } };
draw();
bf.onsubmit = e => {
  e.preventDefault(); if (!valid(bf)) return; const d = doc(bf.elements.doc.value), n = bf.elements.name.value.trim(), no = 'MN' + String(Date.now()).slice(-4);
  $('#card').innerHTML = `<h3>You are booked, ${esc(n.split(' ')[0])}</h3><p>${d.n}, ${long(DAYS[day])} at ${hm(time)}. Your number is ${no}. Please come ten minutes early.</p>${line}<a class="btn full" target="_blank" rel="noopener" href="${wa(`Appointment ${no}, MediNest (demo)\n${d.n}, ${d.sp}\n${long(DAYS[day])}, ${hm(time)}\nPatient: ${n}, ${bf.elements.phone.value}`)}">Send on WhatsApp</a>`;
  $('#card').scrollIntoView({ block: 'center' }); if (!CALM) $('#card path').animate([{ strokeDasharray: '900', strokeDashoffset: 900 }, { strokeDasharray: '900', strokeDashoffset: 0 }], { duration: 1600, easing: 'ease-out' });
};

/* the visit: a heartbeat line runs through four stops as you scroll */
const ST = [['Book in a minute', 'Pick a doctor and a time. Your confirmation arrives on WhatsApp.', 'ecg'], ['Walk straight in', 'Booked patients go first, so you are not stuck in a waiting room.', 'reception'], ['Talk to your doctor', 'Time to explain what is wrong and ask your questions.', 'doctor'], ['Reports on your phone', 'Lab results and your prescription are sent the same day.', 'lab']];
$('#track').insertAdjacentHTML('beforeend', ST.map(([h, p, i], n) => `<div class="st" style="left:${n * 100}vw"><h2>${h}</h2>${i ? `<img src="img/${i}.webp" alt="" loading="lazy">` : ''}<p>${p}</p></div>`).join(''));
const beat = x => `H${x}l22-22 22 22h26l12 26 24-190 28 260 22-96h30l26-34 26 34`, pd = 'M0 560' + [330, 1330, 2330, 3330].map(beat).join('') + 'H4000'; $$('#track path').forEach(p => p.setAttribute('d', pd));
const pulse = $('#pulse'), visit = $('#visit'), track = $('#track'), head = $('#head');
let vp = 0;
frames(() => { const v = prog(visit); vp = ease(vp, v.p); if (v.on) { track.style.transform = `translateX(${-vp * 300}vw)`; pulse.style.clipPath = `inset(0 ${(1 - cl(.115 + vp * .885)) * 100}% 0 0)`; $$('.st').forEach((s, i) => { const k = vp * 3 - i; s.style.setProperty('--k', k); const im = $('img', s); if (im) im.style.transform = `translateX(${-k * 90}px) scale(${1 + Math.abs(k) * .08})`; }); } });
const onS = () => { head.classList.toggle('solid', scrollY > 60); }; addEventListener('scroll', onS, { passive: true }); onS();
