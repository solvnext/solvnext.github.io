'use strict';
/* n: class, a: age, f: monthly fee, t: school hours, s: students in a class */
const C = [['Playgroup', 3, 8500, '9:00 to 12:00', 15], ['Nursery', 4, 8900, '8:30 to 12:30', 18], ['Prep', 5, 9200, '8:30 to 12:30', 20], ...[1, 2, 3, 4, 5].map(n => ['Class ' + n, n + 5, 9800 + n * 300, '7:45 to 1:45', 24]), ...[6, 7, 8].map(n => ['Class ' + n, n + 5, 11200 + n * 250, '7:45 to 1:45', 26]), ['Class 9', 14, 14200, '7:45 to 2:15', 26], ['Class 10', 15, 14600, '7:45 to 2:15', 26]].map(([n, a, f, t, s]) => ({ n, a, f, t, s }));
const ADM = 15000, SEC = 10000;
/* the same name in the handwriting of each stage. k: size against the four lines, y: shift, j: how shaky */
const PEN = { crayon: ['#e2443f', '#c9302c', '#8d1d1a'], pencil: ['#2b2b33', '#ffc31f', '#ef7f9a'], pen: ['#1c3fc4', '#1c3fc4', '#0d2275'], ink: ['#101018', '#23222c', '#c9a24a'] };
const HAND = [{ f: "700 1em Gaegu", k: 2.5, y: .02, j: 1, c: ['#d92b34', '#1c3fc4', '#0c8a4d', '#d97a00', '#8a35b8'], p: 'crayon' }, { f: "600 1em 'Edu VIC WA NT Beginner'", k: 1.95, y: .06, j: .6, c: ['#33333c'], p: 'pencil' }, { f: "500 1em 'Edu VIC WA NT Beginner'", k: 1.8, y: .06, j: .14, c: ['#33333c'], p: 'pencil' }, { f: "400 1em 'Playwrite IN'", k: 1.16, y: .02, j: 0, c: ['#1c3fc4'], p: 'pen' }, { f: "700 1em Caveat", k: 1.95, y: .05, j: 0, c: ['#1c3fc4'], p: 'pen' }, { f: "400 1em 'Homemade Apple'", k: 1.25, y: .06, j: 0, c: ['#14131c'], p: 'ink' }];
const stage = i => i < 1 ? 0 : i < 3 ? 1 : i < 6 ? 2 : i < 8 ? 3 : i < 11 ? 4 : 5;
let ci = 1, wt = 0, w0 = 0, wdur = 900, st = -1, nameNow = '';
const nm = $('#nm'), W = $('#w'), pen = $('#pen'), clss = $('#cl'), area = $('.lines4');
nm.value = store('siyahi-name') || 'Zara';
const jit = i => { const s = Math.sin(i * 91.7 + 3) * 43758.5; return (s - Math.floor(s)) * 2 - 1; };
function write(now) {
  const h = HAND[stage(ci)], t = nm.value.trim() || 'Your name', ur = /[\u0600-\u06ff]/.test(t), g = parseFloat(getComputedStyle($('.rl')).height) / 3;
  if (!now && st === stage(ci) && nameNow === t) return; st = stage(ci); nameNow = t;
  const letters = !ur && h.j ? [...t].map((c, i) => `<i style="color:${h.c[i % h.c.length]};transform:translateY(${jit(i) * h.j * 9}%) rotate(${jit(i + 9) * h.j * 11}deg) scale(${1 + jit(i + 4) * h.j * .16})">${esc(c)}</i>`).join('') : esc(t);
  W.innerHTML = `<span dir="${ur ? 'rtl' : 'ltr'}">${letters}</span>`; const s = W.firstChild; s.style.font = ur ? `700 1em 'Noto Nastaliq Urdu'` : h.f; s.style.lineHeight = 'inherit'; s.style.color = h.c[0]; s.style.fontSize = g * (ur ? 1.1 : h.k) + 'px'; s.style.top = g * (ur ? -.25 : h.y) + 'px';
  const max = innerWidth - W.offsetLeft - (innerWidth < 901 ? 30 : 190); W.style.transform = `translateY(-50%) scale(${Math.min(innerWidth < 901 ? 1 : 1.15, max / s.offsetWidth)})`;
  const c = PEN[h.p]; $('#p2').setAttribute('fill', c[0]); $('#p3').setAttribute('fill', c[1]); $('#p4').setAttribute('fill', c[2]); $('#p1').setAttribute('fill', h.p === 'ink' ? '#c9a24a' : h.p === 'pen' ? '#dfe5f5' : '#f0cf9c');
  w0 = performance.now(); wt = 1; wdur = 420 + t.length * 90; if (CALM) s.style.clipPath = 'none';
}
function pencil(t) {
  if (!wt) return; const s = W.firstChild, k = cl((t - w0) / wdur), e = k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2, r = s.dir === 'rtl'; s.style.clipPath = k >= 1 ? 'none' : r ? `inset(-90% -10% -90% ${100 - e * 110}%)` : `inset(-90% ${100 - e * 110}% -90% -10%)`;
  const b = s.getBoundingClientRect(), a = area.getBoundingClientRect(), x = (r ? lerp(b.right, b.left, e) : lerp(b.left, b.right, e)) - a.left, y = Math.sin(e * nameNow.length * 5.2) * a.height * .07 * (1 - ss(.94, 1, k)), pw = pen.clientWidth, off = ss(.92, 1, k) * 22;
  pen.style.transform = `translate(${x - pw * .0625 + off}px,${y - pw * .94 + a.height * .06 - off * .4}px) rotate(${Math.sin(t / 60) * 3 * (1 - k)}deg)`; if (k >= 1) wt = 0;
}
$('#tks').insertAdjacentHTML('afterbegin', C.map((c, i) => `<div class="tk${[0, 3, 6, 9, 12].includes(i) ? ' k' : ''}" style="left:${i / 12 * 100}%"><span>${c.n.replace('Class ', '')}</span></div>`).join(''));
function setClass(i) { ci = i; const c = C[i]; clss.value = i; clss.setAttribute('aria-valuetext', c.n); $('#kn').style.left = i / 12 * 100 + '%'; $$('.tk').forEach((t, k) => { t.classList.toggle('on', k === i); t.classList.toggle('nr', Math.abs(k - i) === 1 || (k === 0 && i > 0 && i < 4) || (i === 0 && k > 0 && k < 4)); }); $('#facts').innerHTML = `<div class="d">${c.n}</div><div><dt>Age</dt><dd>${c.a} to ${c.a + 1} years</dd></div><div><dt>Hours</dt><dd>${c.t}</dd></div><div><dt>In a class</dt><dd>${c.s} students</dd></div><div><dt>Monthly fee</dt><dd>${rs(c.f)}</dd></div><button class="btn" data-apply>Apply for ${c.n}</button>`; write(); }
let touched = 0; clss.oninput = () => { touched = 1; setClass(+clss.value); }; nm.oninput = () => { touched = 1; store('siyahi-name', nm.value); write(1); }; nm.onfocus = () => { touched = 1; nm.select(); };
setClass(1); (document.fonts?.ready || Promise.resolve()).then(() => write(1));
/* on load the child grows up once, then returns to Nursery */
if (!CALM) [[1700, 5], [3100, 7], [4500, 9], [5900, 12], [8200, 1]].forEach(([t, i]) => setTimeout(() => { if (!touched && scrollY < 300) setClass(i); }, t));

/* ---------- the school day ---------- */
const DAY = [['assembly', 7.75, 'Assembly', 'Tilawat, the anthem and the news of the day.'], ['music', 8.5, 'First lessons', 'English and Urdu while minds are fresh. Juniors have music twice a week.'], ['science', 9.75, 'Science', 'Look first, then write it down. Every topic starts with something to touch.'], ['sports', 10.75, 'Break and sports', 'Lunch from home, then cricket, athletics or drill practice.'], ['computer', 11.5, 'Computer lab', 'One child, one computer. Coding starts in Class 4.'], ['library', 12.5, 'Reading period', 'Thirty minutes with a book they picked themselves.'], ['art', 13.25, 'Art in the courtyard', 'Paint, clay and calligraphy with a real qalam.']];
$('#pile').innerHTML = DAY.map((d, i) => `<figure style="z-index:${i}"><img src="img/${d[0]}.webp" alt="${d[2]}"${i ? ' loading="lazy"' : ''}><figcaption>${hm(d[1])}, ${d[2].toLowerCase()}</figcaption></figure>`).join('');
$('#clk').innerHTML = `<circle r="104" fill="#fff"/><circle r="104" fill="none" stroke="#12205e" stroke-width="8"/>${Array.from({ length: 60 }, (_, i) => `<path d="M0-94v${i % 5 ? 5 : 12}" stroke="#12205e" stroke-width="${i % 5 ? 1.4 : 4}" transform="rotate(${i * 6})"/>`).join('')}${Array.from({ length: 12 }, (_, i) => { const a = (i + 1) * Math.PI / 6; return `<text x="${Math.sin(a) * 68}" y="${-Math.cos(a) * 68 + 7.5}" text-anchor="middle" font-family="Lexend" font-weight="700" font-size="21" fill="#12205e">${i + 1}</text>`; }).join('')}<path id="hh" d="M0 12V-46" stroke="#12205e" stroke-width="9" stroke-linecap="round"/><path id="mh" d="M0 16V-74" stroke="#12205e" stroke-width="5.5" stroke-linecap="round"/><path id="sh" d="M0 22V-82" stroke="#d92b34" stroke-width="2.2"/><circle r="7" fill="#d92b34"/>`;
const figs = $$('.pile figure'), day = $('#day'); let dq = 0, said = -1;
function clock(p, t) {
  const v = p * (DAY.length - .5), i = Math.min(DAY.length - 1, Math.floor(v)), f = cl(v - i), n = DAY[Math.min(i + 1, DAY.length - 1)], h = lerp(DAY[i][1], n[1], ss(.35, 1, f));
  $('#hh').setAttribute('transform', `rotate(${h * 30})`); $('#mh').setAttribute('transform', `rotate(${h * 360})`); $('#sh').setAttribute('transform', `rotate(${Math.floor(t / 1000) * 6})`);
  figs.forEach((g, k) => { const q = k ? ss(k - .42, k + .02, v) : 1; g.style.visibility = q <= 0 ? 'hidden' : ''; g.style.transform = `translate(${jit(k + 2) * 16 + (1 - q) * 90}px,${(1 - q) * -innerHeight * .95 + jit(k) * 12}px) rotate(${jit(k + 5) * 4.4 + (1 - q) * 16}deg)`; });
  const now = Math.min(DAY.length - 1, Math.floor(v + .2)); if (now !== said) { said = now; $('#say').innerHTML = `<b>${hm(DAY[now][1])}, ${DAY[now][2]}</b><p>${DAY[now][3]}</p>`; }
}
clock(0, 0);

/* ---------- fees ---------- */
let kids = store('siyahi-kids') || [1]; kids = kids.filter(k => C[k]); if (!kids.length) kids = [1];
const off = i => i === 0 ? 0 : i === 1 ? .1 : .2, sel = (n, v) => `<select name="${n}">${C.map((c, i) => `<option value="${i}"${i === v ? ' selected' : ''}>${c.n}</option>`).join('')}</select>`;
function fees() {
  $('#kids').innerHTML = kids.map((k, i) => `<div class="kid"><label class="f">Child ${i + 1}${i ? `, ${off(i) * 100}% off monthly` : ''}${sel('k' + i, k)}</label>${kids.length > 1 ? `<button class="x" data-rm="${i}" aria-label="Remove child ${i + 1}">${X}</button>` : ''}</div>`).join(''); $('#more').hidden = kids.length > 3;
  const m = kids.map((k, i) => C[k].f * (1 - off(i))), mt = m.reduce((a, b) => a + b, 0), n = kids.length;
  $('#sum').innerHTML = `<h3 style="font-size:27px;margin-bottom:12px">First month</h3><div class="tot"><span>Admission${n > 1 ? `, ${n} children` : ''}</span><span>${rs(ADM * n)}</span></div><div class="tot"><span>Security, returned on leaving</span><span>${rs(SEC * n)}</span></div>${kids.map((k, i) => `<div class="tot"><span>${C[k].n} fee${off(i) ? ` less ${off(i) * 100}%` : ''}</span><span>${rs(m[i])}</span></div>`).join('')}<div class="tot big"><span>First bill</span><span>${rs(ADM * n + SEC * n + mt)}</span></div><div class="tot hd" style="border:0"><span>Every month after that</span><span>${rs(mt)}</span></div><svg class="tick go" viewBox="0 0 100 80" fill="none" aria-hidden="true"><path pathLength="1" d="M8 46q10 8 18 26Q46 26 94 6" stroke="#d92b34" stroke-width="8" stroke-linecap="round"/></svg>`; store('siyahi-kids', kids);
}
fees(); $('#more').onclick = () => { kids.push(Math.min(12, kids[kids.length - 1] + 2)); fees(); }; $('#kids').onchange = e => { kids[+e.target.name.slice(1)] = +e.target.value; fees(); $(`[name=${e.target.name}]`).focus(); }; $('#kids').onclick = e => { const b = e.target.closest('[data-rm]'); if (b) { kids.splice(+b.dataset.rm, 1); fees(); } };

/* ---------- results: sample marks made from the roll number ---------- */
const NM = ['Hania Tariq', 'Bilal Ashraf', 'Eman Fatima', 'Saad Khalid', 'Minahil Raza', 'Hamza Yousaf', 'Areeba Noor', 'Daniyal Akhtar'], SUB = ['English', 'Urdu', 'Maths', 'Science', 'Islamiat'];
$('#rf').onsubmit = e => {
  e?.preventDefault(); const r = +$('#roll').value, o = $('#res'); if (!(r >= 101 && r <= 140)) { o.innerHTML = '<p style="font-weight:600">No student has this roll number. Use a number from 101 to 140.</p>'; return; }
  const k = SUB.map((_, i) => Math.round(74 + jit(r * 7 + i * 13) * 22)), t = k.reduce((a, b) => a + b, 0) / 5, g = t >= 85 ? 'A+' : t >= 75 ? 'A' : t >= 65 ? 'B' : 'C';
  o.innerHTML = `<div class="card"><div class="hd"><div><h3 style="font-size:27px">${NM[r % 8]}</h3><p style="margin:6px 0 14px">Roll ${r}, ${C[3 + r % 8].n}. First term, sample result</p></div><span class="gr">${g}</span></div>${SUB.map((s, i) => `<div class="mk"><span>${s}</span><i style="--v:${k[i] / 100}"></i><b>${k[i]}</b></div>`).join('')}<div class="tot g"><span>Total</span><span>${k.reduce((a, b) => a + b, 0)} of 500</span></div></div>`;
};
$('#rf').onsubmit();
const nd = n => { const d = new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate() + n); if (!d.getDay()) d.setDate(d.getDate() + 1); return d; };
$('#nots').innerHTML = [[5, 'Entry test, Class 1 to 5', 'English, Urdu and maths. Bring a pencil and a recent photo.'], [11, 'Parent and teacher meeting', '9 am to 1 pm. Your time slot is on the report card.'], [18, 'Science fair', 'Families are welcome from 10 am in the courtyard.'], [32, 'Admissions close for Nursery', 'Forms are checked in the order they arrive.']].map(([n, t, s]) => { const d = nd(n); return `<div class="no"><time>${d.getDate()}<small>${d.toLocaleDateString('en-GB', { month: 'short' })}, ${d.toLocaleDateString('en-GB', { weekday: 'short' })}</small></time><div><b>${t}</b><span>${s}</span></div></div>`; }).join('');

/* ---------- admission ---------- */
RULE.child = v => v.trim().length > 1 ? '' : 'Enter the child’s name.'; RULE.dob = v => !v ? 'Choose the date of birth.' : (NOW - new Date(v)) / 31557600000 < 2.4 || (NOW - new Date(v)) / 31557600000 > 18 ? 'We take children from 3 to 16 years.' : '';
const VD = Array.from({ length: 9 }, (_, i) => new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate() + i + 1)).filter(d => d.getDay()).slice(0, 6);
const next = () => { const y = NOW.getMonth() > 3 ? NOW.getFullYear() + 1 : NOW.getFullYear(); return new Date(y, 3, 1); }; /* the school year starts on 1 April */
document.addEventListener('click', e => {
  if (!e.target.closest('[data-apply]')) return; const d = $('#adm'), me = store('siyahi-me') || {}, typed = nm.value.trim() === 'Zara' && !touched ? '' : nm.value.trim();
  d.innerHTML = `<div class="dh"><h2>Admission form</h2><button class="x" data-close aria-label="Close">${X}</button></div><form novalidate><div class="f2">${field('child', 'Child’s name', 'autocomplete="off"', typed)}${field('dob', 'Date of birth', `type="date" max="${NOW.toISOString().slice(0, 10)}"`)}<label class="f w">Class from April ${next().getFullYear()}${sel('cls', ci)}<span class="hint" id="hint">Enter the date of birth and we suggest the class.</span></label>${field('name', 'Parent’s name', 'autocomplete="name"', me.name)}${PHONE(me.phone)}</div>
  <fieldset style="margin-top:24px"><legend>Visit us on</legend><div class="chips">${VD.map((x, i) => chip('day', long(x), `<small>${x.toLocaleDateString('en-GB', { weekday: 'short' })}</small>${x.getDate()}`, !i)).join('')}</div></fieldset><fieldset><legend>At</legend><div class="chips">${[9, 10, 11].map((h, i) => chip('time', hm(h), hm(h), i === 1)).join('')}</div></fieldset><button class="btn full">Send the form</button></form>`;
  const f = $('form', d); f.dob.onchange = () => { if (!f.dob.value || RULE.dob(f.dob.value)) return; const a = Math.floor((next() - new Date(f.dob.value)) / 31557600000 + .02), i = cl(C.findIndex(c => c.a === a) === -1 ? (a < 3 ? 0 : 12) : C.findIndex(c => c.a === a), 0, 12); f.cls.value = i; $('#hint').textContent = `${a} years old on 1 April, so ${C[i].n} fits. You can change it.`; };
  f.onsubmit = ev => { ev.preventDefault(); if (!valid(f)) return; const v = Object.fromEntries(new FormData(f)), c = C[v.cls], no = 'S' + String(Date.now()).slice(-4); store('siyahi-me', { name: v.name, phone: v.phone });
    const msg = [`Admission form ${no}`, `Child: ${v.child}, born ${new Date(v.dob).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`, `Class: ${c.n}`, `Parent: ${v.name}, ${v.phone}`, `Visit: ${v.day} at ${v.time}`, `First bill shown: ${rs(ADM + SEC + c.f)}`, '(Demo form from the Siyahi School sample website)'].join('\n');
    d.innerHTML = `<div class="dh"><h2>Form ${no} is ready</h2><button class="x" data-close aria-label="Close">${X}</button></div><p class="ok">We would keep a chair for ${esc(v.child)} in ${c.n} on ${v.day} at ${v.time}. Bring the B-form, two photos and the last report card. This is a demo, so nothing is sent until you press the button.</p><a class="btn full" target="_blank" rel="noopener" href="${wa(msg)}">Send on WhatsApp</a>`; d.scrollTop = 0; };
  d.showModal(); d.scrollTop = 0;
});

const head = $('#head'), vis = $('#visit'), vi = $('#visit>img');
addEventListener('scroll', () => head.classList.toggle('solid', scrollY > 40), { passive: true }); let rw = innerWidth; addEventListener('resize', () => { if (innerWidth !== rw) { rw = innerWidth; write(1); } });
new IntersectionObserver((e, o) => e.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); o.disconnect(); } }), { threshold: .3 }).observe($('#tak'));
frames(t => { pencil(t); const d = prog(day); if (d.on) { dq = ease(dq, d.p); clock(dq, t); } const v = vis.getBoundingClientRect(); if (v.top < innerHeight && v.bottom > 0) vi.style.transform = `translateY(${-14 * cl((innerHeight - v.top) / (innerHeight + v.height))}%)`; });
