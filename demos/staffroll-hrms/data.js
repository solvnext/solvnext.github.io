// Shared by the HRMS and the face scan app: both read and write the same register.
'use strict';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const COMPANY = 'Noor Home Stores', ME = 8;
const BR = { office: { n: 'Head office', start: 540 }, gul: { n: 'Gulberg', start: 600 }, joh: { n: 'Johar Town', start: 600 }, dha: { n: 'DHA Phase 5', start: 660 } };
const GRACE = 15, WORK = 540; // minutes: grace after start, length of a shift
const ST = { P: 'On time', L: 'Late', V: 'On leave', A: 'Absent', N: 'Not in yet' };
const TYPES = { Casual: 10, Sick: 8, Annual: 14 }, DOCS = ['CNIC copy', 'Appointment letter', 'Education certificates', 'Emergency contact form'];

/* dates and times */
const key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const date = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const add = (k, n) => { const d = date(k); d.setDate(d.getDate() + n); return key(d); };
const isOff = k => date(k).getDay() === 0;
const fmt = (k, o = { day: 'numeric', month: 'short' }) => date(k).toLocaleDateString('en-GB', o);
const hm = m => m == null ? '' : `${(Math.floor(m / 60) % 12) || 12}:${String(m % 60).padStart(2, '0')} ${m < 720 ? 'AM' : 'PM'}`;
const toIn = m => m == null ? '' : `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const fromIn = v => v ? +v.slice(0, 2) * 60 + +v.slice(3) : null;
const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const TODAY = key(new Date());
const range = (a, b) => { const r = []; for (let k = a; k <= b; k = add(k, 1)) if (!isOff(k)) r.push(k); return r; };
const statusFor = (e, inn) => inn > BR[e.br].start + GRACE ? 'L' : 'P';

/* data */
const PEOPLE = [['Ayesha Khan', 'HR executive', 'office', 'fixed', 85000], ['Hamza Sheikh', 'Accounts officer', 'office', 'days', 70000], ['Zainab Tariq', 'Marketing executive', 'office', 'days', 65000], ['Faisal Mehmood', 'IT support', 'office', 'fixed', 75000], ['Nida Aslam', 'Admin assistant', 'office', 'days', 45000],
['Bilal Ahmad', 'Store manager', 'gul', 'inc', 70000, 1], ['Sana Rafiq', 'Cashier', 'gul', 'days', 48000], ['Usman Tahir', 'Sales associate', 'gul', 'inc', 42000, 2], ['Hira Saleem', 'Sales associate', 'gul', 'hours', 260], ['Waqas Javed', 'Stock keeper', 'gul', 'daily', 1800], ['Rabia Noor', 'Sales associate', 'gul', 'inc', 42000, 2],
['Imran Yousaf', 'Store manager', 'joh', 'inc', 70000, 1], ['Maryam Iqbal', 'Cashier', 'joh', 'days', 48000], ['Adeel Raza', 'Sales associate', 'joh', 'inc', 42000, 2], ['Kiran Shahid', 'Sales associate', 'joh', 'hours', 260], ['Tariq Aziz', 'Security guard', 'joh', 'fixed', 42000],
['Sadia Anwar', 'Store manager', 'dha', 'inc', 70000, 1], ['Omar Farooq', 'Cashier', 'dha', 'days', 48000], ['Laiba Nasir', 'Sales associate', 'dha', 'inc', 42000, 2], ['Junaid Akram', 'Stock keeper', 'dha', 'days', 45000], ['Fatima Riaz', 'Sales associate', 'dha', 'hours', 260], ['Shahzaib Malik', 'Delivery rider', 'dha', 'daily', 1900]];
const rnd = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h = Math.imul(h ^ h >>> 15, 2246822519); h = Math.imul(h ^ h >>> 13, 3266489917); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const lastWork = () => { let k = TODAY; if (nowMin() < 720) k = add(k, -1); while (isOff(k)) k = add(k, -1); return k; };
const firstMonth = () => { const d = new Date(); return key(new Date(d.getFullYear(), d.getMonth() - 1, 1)); };
const STORE = 'staffroll-v2';
let D;
function seed() {
  const lw = lastWork(), nextW = n => { let k = add(TODAY, n); while (isOff(k)) k = add(k, 1); return k; };
  D = { emps: PEOPLE.map((p, i) => ({ id: i + 1, n: p[0], job: p[1], br: p[2], pay: { t: p[3], rate: p[4], pct: p[5] || 0 }, ph: '0300 00000' + String(i + 1).padStart(2, '0'), joined: `${2021 + i % 5}-${String(1 + i * 7 % 12).padStart(2, '0')}-${String(1 + i * 5 % 27).padStart(2, '0')}`, docs: DOCS.map((_, j) => rnd('doc' + i + j) > .16), sample: 1 })), rec: {}, leaves: [], nid: 100, rules: { div: 'work', late: 3, ot: 1.5 }, sales: {}, paid: {},
    adv: [{ id: 1, emp: 6, date: add(firstMonth(), 4), amt: 30000, per: 10000 }, { id: 2, emp: 13, date: add(firstMonth(), 9), amt: 12000, per: 4000 }] };
  for (const m of [firstMonth(), TODAY]) { const k = m.slice(0, 7); D.sales[k] = {}; D.emps.filter(e => e.pay.t === 'inc').forEach(e => D.sales[k][e.id] = 1000 * Math.round((280 + rnd('s' + e.id + k) * 420) * (e.job === 'Store manager' ? 3 : 1))); }
  const L = (emp, type, from, to, reason, status) => D.leaves.push({ id: D.nid++, emp, type, from, to, reason, status });
  L(9, 'Sick', add(lw, -9), add(lw, -8), 'Fever', 'approved'); L(14, 'Annual', lw, add(lw, 2), 'Family wedding in Multan', 'approved'); L(3, 'Casual', add(lw, -15), add(lw, -15), 'Personal work', 'approved');
  L(7, 'Casual', nextW(2), nextW(2), 'Child\u2019s school event', 'pending'); L(18, 'Annual', nextW(5), nextW(8), 'Visiting parents in Sialkot', 'pending'); L(11, 'Sick', nextW(1), nextW(1), 'Dentist appointment', 'pending');
}
function fillDays() { // sample attendance for sample staff, up to the last finished working day
  for (const k of range(firstMonth(), lastWork())) {
    const day = D.rec[k] ??= {};
    for (const e of D.emps) {
      if (!e.sample || day[e.id] || (k === TODAY && e.id === ME)) continue; // the visitor checks in as ME
      const lv = D.leaves.find(l => l.emp === e.id && l.status === 'approved' && l.from <= k && l.to >= k);
      const r = rnd(e.id + k), late = .05 + rnd('lt' + e.id) * .16;
      if (lv) day[e.id] = { s: 'V' };
      else if (r < .025) day[e.id] = { s: 'A' };
      else { const g = rnd('t' + e.id + k), ot = rnd('ot' + e.id + k), inn = BR[e.br].start + (r < .025 + late ? 17 + Math.floor(g * 48) : Math.floor(g * 32) - 19); day[e.id] = { s: statusFor(e, inn), in: inn, out: k === TODAY && nowMin() < inn + WORK ? null : inn + WORK + (ot < .1 ? 45 + Math.floor(ot * 1100) : Math.floor(g * 25)) }; }
    }
  }
}
try { D = JSON.parse(localStorage.getItem(STORE)); } catch (e) {}
if (!D || !D.emps) seed();
fillDays();
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(D)); } catch (e) {} };
save();
const emp = id => D.emps.find(e => e.id === +id), rec = (k, id) => D.rec[k]?.[id];
const setRec = (k, id, r) => { (D.rec[k] ??= {})[id] = r; };
const faces = () => { try { return JSON.parse(localStorage.getItem('staffroll-faces')) || {}; } catch (e) { return {}; } };
/* face scan and phone check-in both use this, so the rules stay the same */
function punch(id, via) {
  const r = rec(TODAY, id), m = nowMin(), e = emp(id);
  if (isOff(TODAY)) return { what: 'off' };
  if (r?.s === 'V') return { what: 'leave' };
  if (r?.in == null) { setRec(TODAY, id, { s: statusFor(e, m), in: m, out: null, via }); save(); return { what: 'in', at: m, s: rec(TODAY, id).s }; }
  if (m - (r.out ?? r.in) < 1) return { what: 'again', at: r.out ?? r.in };
  r.out = m; r.via = via; save(); return { what: 'out', at: m };
}

/* salary */
const PAY = { fixed: 'Monthly, fixed', days: 'Monthly, by days', hours: 'By working hours', inc: 'Salary plus incentive', daily: 'Daily wages' };
const rs = n => (n < 0 ? '-' : '') + 'Rs ' + Math.abs(Math.round(n)).toLocaleString('en-PK');
const payText = p => ({ hours: `${rs(p.rate)} an hour`, daily: `${rs(p.rate)} a day`, inc: `${rs(p.rate)} plus ${p.pct}% of sales` }[p.t] || `${rs(p.rate)} a month`);
const advLeft = a => a.amt - Object.values(D.paid).reduce((n, m) => n + (m[a.emp]?.adv?.[a.id] || 0), 0);
/* Works out one person's pay for a month ("2026-11"). A month still running shows what is earned so far. */
function salaryOf(e, m) {
  if (D.paid[m]?.[e.id]) return D.paid[m][e.id];
  const [y, mo] = m.split('-').map(Number), work = range(m + '-01', key(new Date(y, mo, 0))), R = D.rules, p = e.pay;
  const c = { P: 0, L: 0, V: 0, A: 0 }; let mins = 0, ot = 0, noOut = 0, blank = 0;
  for (const k of work) {
    const r = rec(k, e.id);
    if (!r) { if (k >= e.joined && k < TODAY) blank++; continue; }
    if (k > TODAY) continue; // approved future leave counts when the day comes
    c[r.s]++;
    if (r.in == null) continue;
    if (r.out == null) { if (k !== TODAY) noOut++; continue; }
    const extra = r.out - r.in - WORK; mins += r.out - r.in; if (extra >= 30) ot += extra;
  }
  const div = R.div === 'work' ? work.length : +R.div, worked = c.P + c.L, paidDays = worked + c.V, L = [];
  const day = p.t === 'daily' ? p.rate : p.t === 'hours' ? p.rate * WORK / 60 : p.rate / div;
  const h = x => `${Math.floor(x / 60)}h ${String(x % 60).padStart(2, '0')}m`;
  const line = (t, v) => { v = Math.round(v); if (v) L.push([t, v]); };
  let basis = `${paidDays} of ${work.length} days`;
  if (p.t === 'fixed') { const before = work.filter(k => k < e.joined).length; line('Monthly salary', Math.max(0, before === work.length ? 0 : p.rate - before * day)); basis = 'Full month'; }
  if (p.t === 'days' || p.t === 'inc') line(`Salary for ${paidDays} of ${work.length} working days`, paidDays ? Math.max(0, p.rate - day * (work.length - paidDays)) : 0);
  if (p.t === 'inc') line(`Incentive, ${p.pct}% of ${rs(D.sales[m]?.[e.id] || 0)} sales`, (D.sales[m]?.[e.id] || 0) * p.pct / 100);
  if (p.t === 'hours') { line(`${h(mins - ot)} at ${rs(p.rate)} an hour`, (mins - ot) / 60 * p.rate); basis = h(mins); }
  if (p.t === 'daily') { line(`${worked} days at ${rs(p.rate)}`, worked * p.rate); basis = `${worked} days worked`; }
  const x = R.ot || (p.t === 'hours' ? 1 : 0);
  if (p.t !== 'fixed' && ot) line(`Overtime, ${h(ot)}${x === 1 ? '' : ` at ${x} times`}`, ot / WORK * day * x);
  const earned = L.reduce((n, l) => n + l[1], 0), cut = R.late && ['days', 'inc', 'daily'].includes(p.t) ? Math.floor(c.L / R.late) : 0;
  let net = earned;
  if (cut) { const v = Math.min(net, Math.round(cut * day)); line(`Late ${c.L} times, ${cut} day${cut === 1 ? '' : 's'} cut`, -v); net -= v; }
  const adv = {};
  for (const a of D.adv.filter(a => a.emp === e.id && a.date.slice(0, 7) <= m)) { const v = Math.min(a.per, advLeft(a), net); if (v > 0) { adv[a.id] = v; line(`Advance of ${rs(a.amt)}, ${rs(advLeft(a) - v)} left after this`, -v); net -= v; } }
  return { lines: L, earned, cuts: earned - net, net, basis, adv, noOut: p.t === 'hours' ? noOut : 0, blank: p.t === 'fixed' ? 0 : blank };
}
