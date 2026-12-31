'use strict';
/* campus: pins sit on the picture, so their places follow the way the picture is cropped */
const camp = $('#camp'), PL = [
  ['main', 'Clock tower', [.5431, .3287], [.5338, .3954], 'Classrooms for ages 7 to 18, three floors, with the head’s office by the front door so parents can knock.'],
  ['library', 'Library', [.3097, .4663], [.1962, .4798], 'Under the blue dome: forty thousand books, and it stays open until six.'],
  ['early', 'Early years', [.2192, .5927], [.17, .5716], 'Three small houses for ages 3 to 6, with their own gate, garden and kitchen.'],
  ['arts', 'Theatre', [.8206, .5302], [.87, .5], 'A 300-seat stage, music rooms and two art studios with north light.'],
  ['sports', 'Sports ground', [.7093, .8675], [.7684, .7052], 'A full pitch inside a running track, with the pool next door.']];
let at = -1; const cu = $('#cu');
$('#pins').innerHTML = PL.map((p, i) => `<button class="pin2" data-i="${i}"><span>${p[1]}</span></button>`).join('');
function place() { const im = $('#vw img'), ph = innerWidth <= 900 ? 3 : 2, W = camp.clientWidth, H = camp.clientHeight, w = im.naturalWidth || 1584, h = im.naturalHeight || 990, [px, py] = getComputedStyle(im).objectPosition.split(' ').map(v => parseFloat(v) / 100); let s = Math.max(W / w, H / h), ox = (W - w * s) * px, oy = (H - h * s) * py; if (ph === 3) { s = im.offsetWidth / w; ox = im.offsetLeft; oy = im.offsetTop; } $$('.pin2').forEach((b, i) => { const x = ox + PL[i][ph][0] * w * s, y = oy + PL[i][ph][1] * h * s; b.style.left = cl(x, 62, W - 62) + 'px'; b.style.top = y + 'px'; }); PL.forEach(p => p.o = [ox + p[ph][0] * w * s, oy + p[ph][1] * h * s]); }
function go(i) {
  at = i; if (i < 0) { camp.classList.remove('in'); onS(); return; } const p = PL[i], was = camp.classList.contains('in'), im = new Image(); im.src = `img/${p[0]}.webp`;
  const show = () => { cu.src = im.src; cu.alt = p[1]; if (was && !CALM) cu.animate([{ opacity: .2, transform: 'scale(1.07)' }, { opacity: 1, transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)' }); $('#vw').style.transformOrigin = `${p.o[0]}px ${p.o[1]}px`; $('#pt').textContent = p[1]; $('#px').textContent = p[4]; camp.classList.add('in'); onS(); };
  im.complete ? show() : (im.onload = show);
}
$('#pins').onclick = e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); }; $('#tour').onclick = () => { go(0); }; $('#nx').onclick = () => go((at + 1) % PL.length); $('#bk').onclick = () => { go(-1); $('#tour').focus({ preventScroll: true }); };
addEventListener('keydown', e => { if (e.key === 'Escape' && at >= 0 && !$('dialog[open]')) go(-1); }); const i0 = $('#vw img'); i0.complete ? place() : i0.onload = place; addEventListener('resize', place); place();

/* a school day by age */
const ST = [[3, 'Early years', 'Up to 16 children with a teacher and an assistant. They learn by building, singing and getting muddy.', [['8:30', 'Free play and breakfast'], ['9:15', 'Story and first sounds'], ['10:30', 'Garden and sand'], ['11:45', 'Lunch together'], ['12:30', 'Home, or a nap and clubs']]],
  [7, 'Primary', 'Up to 20 in a class, one main teacher, and specialists for music, sport and languages.', [['8:15', 'Reading'], ['9:00', 'Maths with things to hold'], ['10:45', 'Science or art'], ['12:15', 'Lunch and football'], ['13:15', 'French or Arabic'], ['15:00', 'Clubs or home']]],
  [11, 'Middle school', 'Up to 22 in a class. A tutor sees every pupil each morning, and phones stay in the locker.', [['8:00', 'Tutor time'], ['8:20', 'English and history'], ['10:30', 'Lab science'], ['12:30', 'Lunch and rehearsals'], ['13:30', 'Maths and coding'], ['15:30', 'Sport or home']]],
  [14, 'Senior school', 'Up to 20 in a class. Nine subjects, three of them their own choice, with exams at 16.', [['8:00', 'Tutor time'], ['8:20', 'Two core subjects'], ['10:45', 'Chosen subject'], ['12:45', 'Lunch and societies'], ['13:45', 'Labs or studio'], ['15:45', 'Team practice']]],
  [16, 'Sixth form', 'Up to 12 in a class. Three or four subjects, a long project, and someone to help with university forms.', [['8:30', 'Seminar'], ['10:00', 'Independent study'], ['11:30', 'Seminar'], ['13:00', 'Lunch'], ['14:00', 'Project or work placement'], ['16:00', 'Library until six']]]];
const stage = a => ST.filter(s => a >= s[0]).pop(); let drawn;
function age(a) { $('#an').textContent = a; const s = stage(a); if (s === drawn) return; drawn = s; $('#as').textContent = s[1]; $('#ax').textContent = s[2]; $('#dl').innerHTML = s[3].map(([t, x]) => `<li><time>${t}</time><b>${x}</b></li>`).join(''); if (!CALM) $$('#dl li').forEach((l, i) => l.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: i * 45, fill: 'backwards', easing: 'ease-out' })); }
$('#ar').oninput = e => age(+e.target.value); age(8);

/* fees by stage, each term. Second child 10% less, third and later 20% less */
const FE = { 'Early years': 2400, Primary: 3600, 'Middle school': 4300, 'Senior school': 4900, 'Sixth form': 5400 }, usd = n => '$' + Math.round(n).toLocaleString('en-US'); let kids = [8];
function fees() {
  $('#ch').innerHTML = kids.map((a, i) => `<li><b>Child ${i + 1}</b><select data-i="${i}" aria-label="Age of child ${i + 1}">${Array.from({ length: 16 }, (_, k) => `<option value="${k + 3}"${k + 3 === a ? ' selected' : ''}>Age ${k + 3}</option>`).join('')}</select>${kids.length > 1 ? `<button type="button" class="x" data-x="${i}" aria-label="Remove child ${i + 1}">${X}</button>` : '<span></span>'}</li>`).join(''); $('#ad').hidden = kids.length > 4;
  const f = $('#ff'), n = kids.length, L = [...kids].sort((a, b) => FE[stage(b)[1]] - FE[stage(a)[1]]).map((a, i) => { const s = stage(a)[1], k = i ? i > 1 ? .8 : .9 : 1; return [`${s}, age ${a}${i ? `, ${i > 1 ? 20 : 10}% less` : ''}`, FE[s] * k]; });
  if (f.lunch.checked) L.push(['Lunch and snacks', 320 * n]); if (f.bus.checked) L.push(['School bus', 450 * n]); $('#fl').innerHTML = L.map(l => `<li><span>${l[0]}</span><span>${usd(l[1])}</span></li>`).join(''); $('#ft').textContent = usd(L.reduce((s, l) => s + l[1], 0));
}
$('#ff').onsubmit = e => e.preventDefault(); $('#ff').onchange = e => { if (e.target.dataset.i) kids[e.target.dataset.i] = +e.target.value; fees(); }; $('#ff').onclick = e => { const x = e.target.closest('[data-x]'); if (x) { kids.splice(+x.dataset.x, 1); fees(); } }; $('#ad').onclick = () => { kids.push(5); fees(); }; fees();

/* visit mornings: the next four Tuesdays and Thursdays, at least three days away */
const VD = []; for (let n = 3; VD.length < 4; n++) { const d = new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate() + n); if (d.getDay() === 2 || d.getDay() === 4) VD.push(d); }
$('#ov').innerHTML = VD.map((d, i) => `<li><h3>${long(d)}</h3><p>${i % 2 ? '10:00 to 11:30, primary and early years' : '9:00 to 10:30, whole school'}</p><button class="btn" data-visit="${i}">Book</button></li>`).join('');
RULE.phone = v => /^\+?[\d\s()-]{8,18}$/.test(v.trim()) ? '' : 'Enter a phone number with 8 or more digits.';
function visit(k) {
  const d = $('#go'), me = store('wrenfield-me') || {}; d.innerHTML = `<div class="dh"><h2>Book a visit</h2><button class="x" data-close aria-label="Close">${X}</button></div><p class="ok">Ninety minutes with the head of admissions. Bring your child if you like.</p><form novalidate><fieldset><legend>Morning</legend><div class="chips">${VD.map((x, i) => chip('day', long(x), `<small>${x.toLocaleDateString('en-GB', { weekday: 'short' })}</small>${x.getDate()} ${x.toLocaleDateString('en-GB', { month: 'short' })}`, i === k)).join('')}</div></fieldset><div class="f2">${NAME(me.name)}${field('phone', 'Phone number', 'inputmode="tel" autocomplete="tel"', me.phone)}</div><button class="btn full">Continue</button></form>`; const f = $('form', d);
  f.onsubmit = e => { e.preventDefault(); if (!valid(f)) return; const v = Object.fromEntries(new FormData(f)); store('wrenfield-me', { name: v.name, phone: v.phone }); const L = ['School visit', v.day, `Children: ${kids.map(a => 'age ' + a).join(', ')}`, `${v.name}, ${v.phone}`, '(Demo request from the Wrenfield sample website)']; d.innerHTML = `<div class="dh"><h2>Ready to send</h2><button class="x" data-close aria-label="Close">${X}</button></div><p class="ok">${L.slice(0, -1).map(esc).join('<br>')}</p><p class="ok">This is a demo, so nothing is sent until you press the button.</p><a class="btn full" target="_blank" rel="noopener" href="${wa(L.join('\n'))}">Send on WhatsApp</a>`; };
  d.showModal(); d.scrollTop = 0;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-visit]'); if (b) visit(+b.dataset.visit || 0); });
const head = $('#head'), onS = () => head.classList.toggle('solid', at >= 0 || scrollY > innerHeight * .8); onS(); addEventListener('scroll', onS, { passive: true });
