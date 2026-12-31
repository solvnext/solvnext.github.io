'use strict';
/* the film: 57 rendered frames, drawn by scroll. One pair of plates per stop */
const N = 57, film = $('#film'), cv = $('#cv'), cx = cv.getContext('2d'), F = [], cps = $$('.cp'), KG = [70, 120, 160, 180], KT = ['one pair of 25s', 'two pairs of 25s', 'and a pair of 20s', 'and a pair of 10s']; let cur = 0, last = -1;
const src = i => `seq/${String(i).padStart(2, '0')}.webp`;
if (!CALM) { const order = [...Array(N).keys()].sort((a, b) => (a % 8 ? a % 4 ? a % 2 ? 3 : 2 : 1 : 0) - (b % 8 ? b % 4 ? b % 2 ? 3 : 2 : 1 : 0) || a - b); (async () => { for (let i = 0; i < N; i += 4) await Promise.all(order.slice(i, i + 4).map(k => new Promise(r => { const im = new Image(); im.onload = () => { F[k] = im; last = -1; r(); }; im.onerror = r; im.src = src(k); }))); })(); }
const near = i => { for (let d = 0; d < N; d++) { if (F[i - d]) return F[i - d]; if (F[i + d]) return F[i + d]; } };
function size() { const k = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * k; cv.height = $('#st').clientHeight * k; last = -1; }
function paint(g) {
  const im = near(Math.round(g * 14)), W = cv.width, H = cv.height; if (!im) return; const ph = innerWidth <= 900, i = Math.min(3, Math.floor(g)), at = A => lerp(A[i], A[i + 1], g - i);
  const s = ph ? W * at([1.5, 1.5, 1.45, 1.16, 1.1]) / im.width : Math.max(W / im.width, H / im.height), w = im.width * s, h = im.height * s;
  const x = ph ? W / 2 - w * at([.5, .51, .58, .53, .5]) : (W - w) / 2 + W * at([.21, .14, .07, 0, 0]), y = ph ? H * at([.36, .36, .36, .36, .46]) - h / 2 : (H - h) / 2 + H * at([-.02, -.05, -.05, -.08, .1]);
  cx.fillStyle = '#08080a'; cx.fillRect(0, 0, W, H); cx.drawImage(im, x, y, w, h);
  const fade = (x0, y0, x1, y1) => { const l = cx.createLinearGradient(x0, y0, x1, y1); l.addColorStop(0, '#08080a'); l.addColorStop(1, 'rgba(8,8,10,0)'); cx.fillStyle = l; cx.fillRect(0, 0, W, H); };
  if (ph || y + h < H) fade(0, y + h, 0, y + h * .72); if (y > 0) fade(0, y, 0, y + h * .2); if (x > 0) fade(x, 0, x + w * .22, 0);
}
function tick() {
  const r = prog(film); if (!r.on) return; const p = cl(r.p) * 4.35, i = Math.floor(p), g = Math.min(4, i + ss(.18, .92, p - i)); cur = ease(cur, g); if (Math.abs(cur - last) < .0005) return; last = cur; paint(cur);
  cps.forEach((c, k) => { const d = cur - k, o = cl(1.3 - Math.abs(d) * 3.6); c.style.opacity = o; c.style.visibility = o ? '' : 'hidden'; c.style.transform = `translateY(${d * -90}px)`; });
  const n = cl(Math.round(cur - .35) , 0, 3); $('#kn').textContent = KG[n] + ' kg'; $('#ks').textContent = KT[n]; $('#kg').style.opacity = innerWidth <= 900 ? 1 - ss(3.2, 3.6, cur) : 1;
}
if (!CALM) { size(); addEventListener('resize', size); frames(tick); }

/* training week. Rules, not advice: lifts rotate by day, sets and reps follow the goal and the experience */
const GO = ['Stronger', 'Leaner', 'Fitter'], XP = ['Never', 'Under a year', 'Longer'], W7 = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], SP = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5] }; const st = { g: 0, d: 3, x: 1 };
const LF = [['Squat day', ['Goblet squat', 'Back squat', 'Back squat'], 'bench press, seated row'], ['Press day', ['Dumbbell press', 'Overhead press', 'Overhead press'], 'pull-ups, dips'], ['Pull day', ['Kettlebell deadlift', 'Deadlift', 'Deadlift'], 'lunges, face pulls'], ['Bench day', ['Push-ups', 'Bench press', 'Paused bench press'], 'rows, curls'], ['Full body', ['Kettlebell swing', 'Front squat', 'Power clean'], 'carries, planks']];
const EN = ['Sled and row intervals', 'Easy run on the turf', 'Bike sprints']; $('#gl').innerHTML = GO.map((t, i) => chip('g', i, t, i === st.g)).join(''); $('#dw').innerHTML = [2, 3, 4, 5].map(n => chip('d', n, n, n === st.d)).join(''); $('#xp').innerHTML = XP.map((t, i) => chip('x', i, t, i === st.x)).join('');
const scheme = () => [['3 × 8', '5 × 5', '5 × 3'], ['3 × 12', '4 × 10', '4 × 8'], ['3 × 10', '4 × 8', '4 × 6']][st.g][st.x];
function week() {
  const on = SP[st.d]; let c = 0; const cardio = i => st.g === 2 ? i % 2 === 1 : st.g === 1 ? i === st.d - 1 && st.d > 2 : false;
  $('#wk').innerHTML = W7.map((w, i) => { const k = on.indexOf(i); if (k < 0) return `<li class="of"><time>${w}</time><h3>Rest</h3></li>`; if (cardio(k)) return `<li><time>${w}</time><h3>Engine day</h3><span>${st.x ? 35 : 25} min</span><p>${EN[k % 3]}, then ten minutes of stretching.</p></li>`; const l = LF[c++ % 5]; return `<li><time>${w}</time><h3>${l[0]}</h3><span>${scheme()}</span><p>${l[1][st.x]}, then ${l[2]}.</p></li>`; }).join('');
}
$('#pf').onchange = e => { st[e.target.name] = +e.target.value; week(); }; $('#pf').onsubmit = e => e.preventDefault(); week();

/* classes by weekday */
const CL = [['6:30', 6.5, 'Barbell basics', 'Daniel', 12], ['8:00', 8, 'Engine', 'Marcus', 18], ['12:15', 12.25, 'Lunch lift', 'Tom', 10], ['17:30', 17.5, 'Olympic lifting', 'Daniel', 8], ['18:45', 18.75, 'Engine', 'Yusuf', 18], ['20:00', 20, 'Mobility', 'Tom', 16]]; let di = 0;
$('#dd').innerHTML = DAYS.slice(0, 6).map((d, i) => chip('cd', i, dayName(d, i), !i)).join('');
function classes() { const wd = DAYS[di].getDay(), h = NOW.getHours() + NOW.getMinutes() / 60; $('#cl').innerHTML = CL.filter((_, i) => (i + wd) % 5 !== 4).map(([t, a, n, c, m], i) => { const left = (wd * 7 + i * 5 + a * 2 | 0) % (m / 2) , past = !di && a < h; return `<li class="${past ? 'past' : ''}"><time>${t}</time><h3>${n}</h3><span>with ${c}</span><span class="${!past && left < 4 ? 'lo' : 'sp'}">${past ? 'Finished' : left ? `${left} ${left === 1 ? 'place' : 'places'} left` : 'Full'}</span><button class="btn" ${past || !left ? 'disabled' : ''} data-c="${n}, ${t}">${past ? '' : left ? 'Book' : 'Full'}</button></li>`; }).join(''); }
$('#dd').onchange = e => { di = +e.target.value; classes(); }; classes();

/* memberships */
const MB = [['Off-peak', 'Weekdays, 9 am to 4 pm. The whole club, half as busy.', 39], ['Full', 'Any hour, every floor, all classes and recovery.', 69], ['Coached', 'Full, plus two private sessions every week.', 189]]; let yr = 0; $('#tg').innerHTML = chip('y', 0, 'Pay monthly', true) + chip('y', 1, 'Pay yearly, two months free');
const plans = () => $('#mb').innerHTML = MB.map(([n, t, p], i) => `<li><h3>${n}</h3><p>${t}</p><span class="p">$${yr ? p * 10 : p}<small> ${yr ? 'a year' : 'a month'}</small></span><button class="btn" data-m="${i}">Join</button></li>`).join(''); plans(); $('#tg').onchange = e => { yr = +e.target.value; plans(); };

/* booking */
RULE.phone = v => /^\+?[\d\s()-]{8,18}$/.test(v.trim()) ? '' : 'Enter a phone number with 8 or more digits.';
function ask(title, sub, extra, lines) {
  const d = $('#go'), me = store('axle-me') || {}; d.innerHTML = `<div class="dh"><h2>${title}</h2><button class="x" data-close aria-label="Close">${X}</button></div><p class="ok">${esc(sub)}</p><form novalidate>${extra}<div class="f2">${NAME(me.name)}${field('phone', 'Phone number', 'inputmode="tel" autocomplete="tel"', me.phone)}</div><button class="btn full">Continue</button></form>`; const f = $('form', d);
  f.onsubmit = e => { e.preventDefault(); if (!valid(f)) return; const v = Object.fromEntries(new FormData(f)); store('axle-me', { name: v.name, phone: v.phone }); const L = [title, ...lines(v), `${v.name}, ${v.phone}`, '(Demo request from the Axle sample website)']; d.innerHTML = `<div class="dh"><h2>Ready to send</h2><button class="x" data-close aria-label="Close">${X}</button></div><p class="ok">${L.slice(0, -1).map(esc).join('<br>')}</p><p class="ok">This is a demo, so nothing is sent until you press the button.</p><a class="btn full" target="_blank" rel="noopener" href="${wa(L.join('\n'))}">Send on WhatsApp</a>`; d.scrollTop = 0; };
  d.showModal(); d.scrollTop = 0;
}
const when = () => `<fieldset><legend>Day</legend><div class="chips">${DAYS.slice(1, 7).map((x, i) => chip('day', long(x), dayName(x, 1), !i)).join('')}</div></fieldset><fieldset><legend>Time</legend><div class="chips">${['7:00', '10:00', '13:00', '17:00', '19:00'].map((t, i) => chip('time', t, t, i === 3)).join('')}</div></fieldset>`, slot = v => `${v.day} at ${v.time}`, plan = () => `Plan: ${GO[st.g].toLowerCase()}, ${st.d} days a week`;
document.addEventListener('click', e => {
  if (e.target.closest('[data-free]')) ask('Free session', 'One hour with a coach. Bring shoes and a towel.', when(), v => [slot(v)]);
  const c = e.target.closest('[data-c]'), m = e.target.closest('[data-m]'); if (c) ask('Book a class', `${c.dataset.c}, ${long(DAYS[di])}.`, '', () => [`${c.dataset.c}, ${long(DAYS[di])}`]);
  if (m) { const [n, , p] = MB[m.dataset.m], t = `$${yr ? p * 10 : p} ${yr ? 'a year' : 'a month'}`; ask(`Join ${n}`, `${t}. You pay at the desk on your first day.`, when(), v => [t, `First visit: ${slot(v)}`]); }
});
$('#ps').onclick = () => ask('Start my plan', `${plan()}. A coach walks you through the first day.`, when(), v => [plan(), slot(v)]);
const head = $('#head'), onS = () => head.classList.toggle('solid', scrollY > innerHeight * 4.2 || CALM); onS(); addEventListener('scroll', onS, { passive: true });
