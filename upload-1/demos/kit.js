'use strict';
/* shared by the demo websites */
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const rs = n => 'Rs ' + Math.round(n).toLocaleString('en-PK'), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>', PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M12 4v16M4 12h16"/></svg>';
const wa = t => 'https://wa.me/923154280937?text=' + encodeURIComponent(t);
const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
let toastT; const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2400); };
const count = n => { const c = $('#count'); if (c.textContent !== String(n)) { c.textContent = n; c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); } };
const RULE = { name: v => v.trim() ? '' : 'Enter your name.', phone: v => /^(\+?92|0)3\d{9}$/.test(v.replace(/[\s-]/g, '')) ? '' : 'Enter a mobile number like 0300 1234567.', address: v => v.trim().length > 7 ? '' : 'Enter the house, street and area.' };
function valid(f) { const bad = $$('input', f).filter(i => RULE[i.name] && i.offsetParent).filter(i => { const m = RULE[i.name](i.value), e = i.nextElementSibling; i.setAttribute('aria-invalid', !!m); e.textContent = m; e.hidden = !m; return m; }); bad[0]?.focus(); return !bad.length; }
document.addEventListener('input', e => { const i = e.target; if (i.getAttribute('aria-invalid') === 'true' && !RULE[i.name](i.value)) { i.setAttribute('aria-invalid', 'false'); i.nextElementSibling.hidden = true; } });
document.addEventListener('click', e => { if (e.target.matches('dialog:not(.stay)')) e.target.close(); else e.target.closest('[data-close]')?.closest('dialog').close(); });
const field = (n, t, x = '', v = '') => `<label class="f${n === 'address' ? ' w' : ''}">${t}<input name="${n}" value="${esc(v)}" ${x}><em hidden></em></label>`;
const NAME = v => field('name', 'Name', 'autocomplete="name"', v), PHONE = v => field('phone', 'Mobile number', 'inputmode="tel" autocomplete="tel" placeholder="03XX XXXXXXX"', v);
const chip = (n, v, t, on, off) => `<label><input type="radio" name="${n}" value="${esc(v)}"${on ? ' checked' : ''}${off ? ' disabled' : ''}><span>${t}</span></label>`;
const NOW = new Date(), DAYS = Array.from({ length: 7 }, (_, i) => new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate() + i));
const dayName = (d, i) => `<small>${i ? d.toLocaleDateString('en-GB', { weekday: 'short' }) : 'Today'}</small>${d.getDate()}`, long = d => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
const hm = h => { const m = Math.round(h % 1 * 60); h = Math.floor(h); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
/* calls fn every frame while the page is visible; prog() reports how far a pinned section has scrolled */
const frames = fn => { if (!CALM) requestAnimationFrame(function f(t) { requestAnimationFrame(f); if (!document.hidden) fn(t); }); };
const prog = el => { const b = el.getBoundingClientRect(); return { p: cl(-b.top / Math.max(1, b.height - innerHeight)), on: b.bottom > 0 && b.top < innerHeight, top: b.top, bottom: b.bottom }; };
const ease = (a, b) => Math.abs(b - a) < .0003 ? b : a + (b - a) * (Math.abs(b - a) > .4 ? 1 : .16);
const fly = (src, box, done) => { if (CALM || !box) return done(); const b = $('#count').getBoundingClientRect(), i = new Image(), w = 130; i.src = src; i.alt = ''; i.className = 'fly'; i.style.width = i.style.height = w + 'px'; document.body.append(i); const x0 = box.left + box.width / 2 - w / 2, y0 = box.top + box.height / 2 - w / 2, x1 = b.left + b.width / 2 - w / 2, y1 = b.top + b.height / 2 - w / 2; i.animate([{ transform: `translate(${x0}px,${y0}px)` }, { transform: `translate(${lerp(x0, x1, .5)}px,${Math.min(y0, y1) - 30}px) scale(.7) rotate(120deg)`, offset: .5 }, { transform: `translate(${x1}px,${y1}px) scale(.1) rotate(300deg)` }], { duration: 700, easing: 'cubic-bezier(.45,0,.3,1)' }).onfinish = () => { i.remove(); done(); }; };
if (CALM) document.documentElement.classList.add('calm');
