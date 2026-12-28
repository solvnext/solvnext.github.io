'use strict';
/* weight: colour, thickness and height of the plate seen from the side, button size on desktop and phone */
const PL = { 25: ['#d7261e', 50, 430, 96, 62], 20: ['#1b4fc4', 43, 430, 96, 62], 15: ['#f4b400', 36, 430, 96, 62], 10: ['#0a8048', 28, 430, 88, 56], 5: ['#f3f3ef', 20, 280, 74, 50], 2.5: ['#34383d', 15, 220, 62, 46], 1.25: ['#a9afb5', 12, 175] };
const KEY = Object.keys(PL).map(Number).sort((a, b) => b - a), shade = (c, f) => '#' + [1, 3, 5].map(i => Math.round(cl(parseInt(c.slice(i, i + 2), 16) * f + (f > 1 ? 255 * (f - 1) * .45 : 0), 0, 255)).toString(16).padStart(2, '0')).join('');
/* one side of the bar for a total weight, biggest plate first */
const side = t => { let r = (t - 20) / 2, o = []; KEY.forEach(k => { while (r >= k - .01) { o.push(k); r -= k; } }); return o; };
const fmt = n => String(Math.round(n * 10) / 10);
class Bar {
  constructor(svg, dark) {
    this.s = svg; this.p = []; this.a = 0; this.v = 0; this.y = 0; this.vy = 0; const id = svg.id;
    svg.innerHTML = `<defs>${KEY.map(k => { const c = PL[k][0]; return `<linearGradient id="${id}g${k * 10}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(c, .42)}"/><stop offset=".12" stop-color="${shade(c, .8)}"/><stop offset=".3" stop-color="${shade(c, 1.42)}"/><stop offset=".4" stop-color="${c}"/><stop offset=".72" stop-color="${shade(c, .82)}"/><stop offset="1" stop-color="${shade(c, .3)}"/></linearGradient>`; }).join('')}
      <linearGradient id="${id}e" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset=".16" stop-color="#fff" stop-opacity=".22"/><stop offset=".3" stop-opacity="0"/><stop offset=".8" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>
      <linearGradient id="${id}m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b7075"/><stop offset=".28" stop-color="#fdfefe"/><stop offset=".5" stop-color="#aeb4b9"/><stop offset=".78" stop-color="#555a60"/><stop offset="1" stop-color="#8d9399"/></linearGradient>
      <linearGradient id="${id}r" x1="0" x2="1"><stop offset="0" stop-color="#0c0d0f"/><stop offset=".12" stop-color="#4a4f55"/><stop offset=".3" stop-color="#24272b"/><stop offset="1" stop-color="#0c0d0f"/></linearGradient>
      <linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset=".5" stop-color="#fff"/><stop offset=".62" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="${id}w" maskUnits="userSpaceOnUse" x="-60" y="-400" width="120" height="1500"><rect x="-60" y="-400" width="120" height="1500" fill="url(#${id}f)"/></mask><pattern id="${id}k" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 0l6 6M6 0L0 6" stroke="#22262a" stroke-width=".9" opacity=".55"/></pattern></defs>
      ${[-1, 1].map(d => `<g transform="translate(${720 + d * 285} 0)" mask="url(#${id}w)"><rect x="-31" y="-400" width="62" height="1500" fill="url(#${id}r)"/>${Array.from({ length: 24 }, (_, i) => `<circle cy="${-370 + i * 62}" r="9" fill="${dark ? '#101214' : '#e8eae6'}"/>`).join('')}</g>`).join('')}
      <path class="sf" fill="none"/><path class="hi" fill="none"/><path class="kn" fill="none"/><g class="L"></g><g class="R"></g>
      ${[-1, 1].map(d => `<path d="M${720 + d * 285 - 42} 336v-52q0-9 9-9h6v44q0 8 8 8h38q8 0 8-8v-44h6q9 0 9 9v52q0 14-14 14h-56q-14 0-14-14z" fill="#101214" stroke="#4a4f55" stroke-width="2"/>`).join('')}`;
    this.sf = $('.sf', svg); this.hi = $('.hi', svg); this.kn = $('.kn', svg); this.G = [$('.L', svg), $('.R', svg)]; this.build();
  }
  get kg() { return 20 + 2 * this.p.reduce((a, b) => a + b.k, 0); }
  add(k, now) { this.p.push({ k, x: now || CALM ? 0 : 520, v: 0 }); this.build(); }
  pop() { const p = this.p.pop(); this.v -= .02 * (p?.k || 0) / 10; this.build(); return p; }
  set(t, now) { const w = side(t), h = this.p.map(p => p.k); let i = 0; while (i < h.length && h[i] === w[i]) i++; if (i === h.length && i === w.length) return; this.p.length = i; w.slice(i).forEach((k, n) => this.p.push({ k, x: now || CALM ? 0 : 420 + n * 120, v: 0 })); this.build(); }
  build() {
    const id = this.s.id, h = this.p.map(({ k }) => { const [, w, t] = PL[k]; return `<g class="pt"><rect x="0" y="${-t / 2}" width="${w}" height="${t}" rx="7" fill="url(#${id}g${k * 10})"/><rect x="0" y="${-t / 2}" width="${w}" height="${t}" rx="7" fill="url(#${id}e)"/>${w > 24 ? `<text transform="translate(${w / 2} ${-t * .28}) rotate(-90)" text-anchor="middle" dominant-baseline="central" font-family="Sofia Sans Extra Condensed" font-weight="900" font-size="${w * .78}" fill="${k === 15 ? '#17191c' : '#fff'}">${k} KG</text>` : ''}</g>`; }).join('');
    const sl = `<rect x="-4" y="-15" width="246" height="30" rx="4" fill="url(#${id}m)"/><rect x="-16" y="-25" width="17" height="50" rx="4" fill="url(#${id}m)"/>`; this.G.forEach(g => g.innerHTML = sl + h + `<g class="cp"><rect y="-24" width="20" height="48" rx="5" fill="#17191c" stroke="#5a6067" stroke-width="2"/></g>`); this.draw();
  }
  draw() {
    const a = this.a + Math.min(.085, (this.kg - 20) / 2600), y = 300 + this.y, d = Math.tan(a) * 185, path = `M250 ${y + d}Q${435 - 60} ${y - 2} 720 ${y - d * .35}Q${1005 + 60} ${y - 2} 1190 ${y + d}`;
    this.sf.setAttribute('d', path); this.hi.setAttribute('d', path); this.kn.setAttribute('d', path); this.sf.setAttribute('style', 'stroke:#767c82;stroke-width:17'); this.hi.setAttribute('style', 'stroke:#e9ecee;stroke-width:5;transform:translateY(-3px)'); this.kn.setAttribute('style', `stroke:url(#${this.s.id}k);stroke-width:17`);
    const g = a * 1.5 * 180 / Math.PI; this.G[0].setAttribute('transform', `translate(250 ${y + d}) scale(-1 1) rotate(${g})`); this.G[1].setAttribute('transform', `translate(1190 ${y + d}) rotate(${g})`);
    this.G.forEach(G => { let x = 2; $$('.pt', G).forEach((e, i) => { const p = this.p[i]; e.setAttribute('transform', `translate(${x + p.x} 0)`); x += PL[p.k][1] + 1.5; }); $('.cp', G).setAttribute('transform', `translate(${x + (this.p.length ? this.p[this.p.length - 1].x : 0)} 0)`); });
  }
  tick() {
    let mv = 0; this.p.forEach((p, i) => { if (p.x > 0) { mv = 1; if (i && this.p[i - 1].x > 60) return; p.v += 7; p.x -= p.v; if (p.x <= 0) { p.x = 0; this.v += .0035 + p.k * .00055; this.vy += 1 + p.k * .14; this.hit?.(p.k); } } });
    this.v += -this.a * .14 - this.v * .075; this.a += this.v; this.vy += -this.y * .16 - this.vy * .1; this.y += this.vy; if (mv || Math.abs(this.v) + Math.abs(this.a) > .0002 || Math.abs(this.vy) + Math.abs(this.y) > .06) { this.moving = 1; this.draw(); } else if (this.moving) { this.moving = this.a = this.y = 0; this.draw(); }
  }
}
const B1 = new Bar($('#b1')), B2 = new Bar($('#b2'), 1);

/* ---------- load the bar ---------- */
const MAX = 220; let my = Math.min(MAX, store('loha-kg') || 0), touched = !!my;
$('#pl').innerHTML = KEY.filter(k => PL[k][3]).map(k => `<button class="${k === 5 || k === 15 ? 'lt' : ''}" style="--c:${PL[k][0]};--s:${PL[k][3]}px;--m:${PL[k][4]}" data-k="${k}" aria-label="Add ${k} kg on each side"><span>${k}</span></button>`).join('');
let sh = 20; const bench = () => { const t = B1.kg; $('#say').textContent = t === 20 ? 'Pick a plate. It goes on both sides' : `${fmt(t)} kg with the bar`; $('#off').disabled = $('#clr').disabled = t === 20; my = t; if (touched) store('loha-kg', t); planW(); };
function put(k) { if (B1.kg + 2 * k > MAX) return toast('That is all this bar can hold'); B1.add(k); bench(); }
$('#pl').onclick = e => { const b = e.target.closest('button'); if (b) { if (!touched) { touched = 1; } put(+b.dataset.k); } };
$('#off').onclick = () => { touched = 1; B1.pop(); bench(); }; $('#clr').onclick = () => { touched = 1; while (B1.p.length) B1.pop(); bench(); };
B1.hit = k => { const m = $('#kg'); if (!CALM) m.animate([{ transform: 'none' }, { transform: `translateY(${k * .5}px)` }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); };

/* ---------- 12 weeks: 2.5 kg at a time (every second step for the bench), and a lighter week after every three ---------- */
const LIFT = { Squat: 1, Bench: 2, Deadlift: 1 }; let lift = 'Squat', wp = 0, wn = -1, PLAN = [];
const NOTE = ['Learn the lift. A coach watches every set.', 'Same lift, a little more weight.', 'Last hard week before a rest.', 'Lighter week. Sleep and eat well.', 'Back above where you were.', 'Your form is now a habit.', 'Heaviest week so far.', 'Lighter week again. It works.', 'New weights feel normal.', 'Fewer reps, more iron.', 'One more step up.', 'Test day. We film it for you.'];
function planW() { const s = Math.max(20, my), i = LIFT[lift]; let w = s, n = 0, o = []; for (let k = 0; k < 12; k++) { if (k % 4 === 3 && k < 11) o.push(Math.max(20, Math.round(w * .85 / 5) * 5)); else { o.push(w); if (++n % i === 0) w += 2.5; } } PLAN = o; wn = -1; if (B2) week(wp); }
$('#lf').innerHTML = Object.keys(LIFT).map(k => chip('lift', k, k, k === lift)).join(''); $('#lf').onchange = e => { lift = e.target.value; planW(); };
$('#stp').innerHTML = '<i></i>'.repeat(12); const stp = $$('#stp i');
function week(p) { const v = p * 12.4, n = Math.min(11, Math.floor(v)); stp.forEach((s, i) => s.style.setProperty('--p', cl(v - i))); if (n !== wn) { wn = n; $('#wk').textContent = 'Week ' + (n + 1); $('#wv').textContent = fmt(PLAN[n]) + ' kg'; $('#wd').textContent = NOTE[n] + (n === 11 && PLAN[11] > PLAN[0] ? ` That is ${fmt(PLAN[11] - PLAN[0])} kg more than week 1.` : ''); B2.set(PLAN[n]); } $('#cph').style.transform = `scale(${1.02 + p * .16})`; }
if (CALM) { B1.set(my || 80, 1); bench(); wp = 1; week(1); } else if (my > 20) { B1.set(my, 1); bench(); } else { bench(); setTimeout(() => touched || put(20), 700); setTimeout(() => touched || put(10), 1500); }

/* ---------- the floor ---------- */
$('#fls').innerHTML = [['plates', 'Racks and plates', 'Four racks, two platforms and bumper plates you can drop.', '#d7261e'], ['dumbbells', 'Dumbbells to 50', 'Pairs from 2 to 50 kg, in order, with room to use them.', '#1b4fc4'], ['cables', 'Machines', 'Leg press, cables and a full pulley row for steady progress.', '#0a8048'], ['cardio', 'Treadmills', 'Fourteen in a line, all facing a fan.', '#f4b400', '#17191c'], ['kettlebells', 'Kettlebells', 'From 4 to 32 kg, beside the open mats.', '#17191c']].map(([i, n, t, c, k]) => `<article class="fl" style="--c:${c}${k ? ';--t:' + k : ''}"><div class="in"><h3>${n}</h3><p>${t}</p></div><div class="im"><img src="img/${i}.webp" alt="${n}" loading="lazy"></div></article>`).join('');

/* ---------- busy hours: sample numbers. 10 to 1 is for ladies ---------- */
const DN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], base = [.42, .6, .55, .35, .3, .38, .34, .16, .14, .2, .34, .52, .78, .95, 1, .86, .6, .3], hr = h => `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`; let dd = NOW.getDay();
$('#dy').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(i => chip('day', i, DN[i], i === dd)).join('');
function busy() {
  const f = dd === 0 ? .55 : dd === 5 ? .8 : dd === 6 ? .85 : 1, V = base.map((b, i) => cl(b * f * (1 + Math.sin(dd * 5 + i * 3) * .12), .06, 1)), nh = NOW.getHours();
  const c = $('#ch'); c.innerHTML = c.children.length ? c.innerHTML : V.map((_, i) => `<div style="--v:0"><i></i><span>${(i + 6) % 12 || 12}</span></div>`).join('');
  requestAnimationFrame(() => [...c.children].forEach((d, i) => { const h = i + 6, l = h >= 10 && h < 13; d.style.setProperty('--v', V[i]); d.style.setProperty('--c', V[i] > .75 ? '#d7261e' : V[i] > .4 ? '#f4b400' : '#0a8048'); d.className = (l ? 'off ' : '') + (dd === NOW.getDay() && h === nh ? 'now' : ''); }));
  const m = V.map((v, i) => [v, i + 6]).filter(x => x[1] < 10 || x[1] > 12), q = m.reduce((a, b) => a[0] < b[0] ? a : b)[1], z = m.reduce((a, b) => a[0] > b[0] ? a : b)[1]; c.setAttribute('aria-label', `Busy hours. Quietest at ${hr(q)}, busiest at ${hr(z)}. Ladies only from 10 am to 1 pm.`);
  $('#tell').innerHTML = `<div><b>Quietest at ${hr(q)}, busiest at ${hr(z)}</b>Open 6 am to 12 midnight, every day.</div><div><b style="color:var(--blu)">10 am to 1 pm is ladies only</b>Female coaches and staff, and no men on the floor.</div>`;
}
busy(); $('#dy').onchange = e => { dd = +e.target.value; busy(); };

/* ---------- prices ---------- */
const PN = [['One month', 6500, 30, 'Pay as you go. No joining fee.'], ['Three months', 17000, 91, 'Freeze it once for up to two weeks.'], ['One year', 54000, 365, 'Freeze it for a month. Bring a friend every Sunday.']]; let pn = 1;
$('#pr').innerHTML = PN.map(([n, p, d, t], i) => `<label><input type="radio" name="plan" value="${i}"${i === pn ? ' checked' : ''}><h3>${n}</h3><span class="ds">${t}</span><span class="p">${rs(p)}<small>${rs(p / d)} a day</small></span></label>`).join('');
const cost = () => PN[pn][1] + ($('#coach').checked ? 9000 * [1, 3, 12][pn] : 0), jn = () => $('#join').textContent = `Join for ${rs(cost())}`; jn();
$('#pf').onchange = () => { pn = +$('#pf').plan.value; jn(); }; $('#pf').onsubmit = e => { e.preventDefault(); sheet(1); };

/* ---------- booking ---------- */
const TM = { m: [7, 9, 15, 17, 19, 21], l: [10, 11, 12] };
function sheet(join) {
  const d = $('#go'), me = store('loha-me') || {}; let who = me.who || 'm'; const D = DAYS.slice(1, 6), tm = () => TM[who].map((h, i) => chip('time', hr(h), hr(h), !i)).join('');
  d.innerHTML = `<div class="dh"><h2>${join ? 'Join Loha' : 'Free session'}</h2><button class="x" data-close aria-label="Close">${X}</button></div><p class="ok">${join ? `${PN[pn][0]}${$('#coach').checked ? ' with a coach' : ''}, <b>${rs(cost())}</b>. You pay at the desk on your first day.` : 'One hour with a coach. We check your form and find your starting weight.'}</p><form novalidate><fieldset><legend>I am coming in</legend><div class="chips">${chip('who', 'm', 'Men’s hours', who === 'm')}${chip('who', 'l', 'Ladies hours', who === 'l')}</div></fieldset><fieldset><legend>Day</legend><div class="chips">${D.map((x, i) => chip('day', long(x), `<small>${x.toLocaleDateString('en-GB', { weekday: 'short' })}</small>${x.getDate()}`, !i)).join('')}</div></fieldset><fieldset><legend>Time</legend><div class="chips" id="tm">${tm()}</div></fieldset><div class="f2">${NAME(me.name)}${PHONE(me.phone)}</div><button class="btn full">${join ? 'Send request' : 'Book my session'}</button></form>`;
  const f = $('form', d); f.onchange = e => { if (e.target.name === 'who') { who = e.target.value; $('#tm').innerHTML = tm(); } };
  f.onsubmit = e => { e.preventDefault(); if (!valid(f)) return; const v = Object.fromEntries(new FormData(f)); store('loha-me', { name: v.name, phone: v.phone, who });
    const msg = [join ? 'New membership request' : 'Free session request', ...(join ? [`Plan: ${PN[pn][0]}${$('#coach').checked ? ' with a coach' : ''}, ${rs(cost())}`] : []), `${v.day} at ${v.time}, ${who === 'l' ? 'ladies' : 'men’s'} hours`, `Starting weight: ${my > 20 ? fmt(my) + ' kg' : 'empty bar'}`, `${v.name}, ${v.phone}`, '(Demo request from the Loha Gym sample website)'].join('\n');
    d.innerHTML = `<div class="dh"><h2>See you ${v.day.split(' ')[0]}</h2><button class="x" data-close aria-label="Close">${X}</button></div><p class="ok">Thank you, ${esc(v.name.split(' ')[0])}. ${v.day} at ${v.time} is yours. Bring sports shoes and a towel. This is a demo, so nothing is sent until you press the button.</p><a class="btn full" target="_blank" rel="noopener" href="${wa(msg)}">Send on WhatsApp</a>`; d.scrollTop = 0; };
  d.showModal(); d.scrollTop = 0;
}
document.addEventListener('click', e => { if (e.target.closest('[data-go]')) sheet(0); });

const head = $('#head'), wks = $('#weeks'), kg = $('#kg');
head.classList.add('solid');
let last = 0; frames(t => {
  if (sh !== B1.kg) { sh = Math.abs(sh - B1.kg) < .3 ? B1.kg : lerp(sh, B1.kg, .16); kg.textContent = fmt(sh === B1.kg ? sh : Math.round(sh)); }
  if (scrollY < innerHeight * 1.2) B1.tick(); const w = prog(wks); if (w.on) { wp = ease(wp, w.p); week(wp); B2.tick(); }
}); if (CALM) kg.textContent = fmt(B1.kg);
