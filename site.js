// Words, language, menu, CV and the plates on the wall. The film (photo, lens, 3D model) is in film.js.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const bus = { h: {}, on(k, f) { (this.h[k] ??= []).push(f); }, emit(k, v) { (this.h[k] || []).forEach(f => f(v)); } };
let L = store.get('ahmed-lang') === 'ar' ? 1 : 0;
const say = k => T[k][L], el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const nav = { to: id => $('#' + id)?.scrollIntoView() }; // film.js puts the smooth version here

function setLang(n) {
  L = n; store.set('ahmed-lang', n ? 'ar' : 'en'); document.documentElement.lang = n ? 'ar' : 'en'; document.documentElement.dir = n ? 'rtl' : 'ltr';
  $$('[data-t]').forEach(e => e.textContent = say(e.dataset.t)); const b = $('#lang'); b.textContent = n ? 'English' : 'العربية'; b.lang = n ? 'en' : 'ar'; $('#burger').setAttribute('aria-label', say('menu')); $('#face').alt = say('photo');
  $('#layers').replaceChildren(...[5, 4, 3, 2, 1].map(i => { const h = el('button', { type: 'button', textContent: say('k' + i) }); h.onclick = () => bus.emit('layer', i - 1); return el('li', {}, h, el('div', {}, el('span', {}, el('p', { textContent: say('t' + i) }), el('p', { textContent: say('d' + i) })))); }));
  $('#plates').replaceChildren(...CERTS.map((c, i) => { const screws = Array.from({ length: 4 }, (_, k) => { const s = el('i', { className: 'sc' }); s.style.setProperty('--r', (i * 47 + k * 71) % 180 + 'deg'); return s; }); return el('li', { className: 'plate ' + c.kind }, el('div', {}, el('i', { className: 'shine' }), ...screws, el('span', { className: 'by', textContent: c.by[L] }), ...(c.kind === 'k' && c.short ? [el('b', { className: 'big', textContent: c.short })] : []), el('section', {}, el('h3', { lang: 'en', textContent: c.name + (c.short && c.kind !== 'k' ? ` (${c.short})` : '') }), el('p', { className: 'tx', textContent: c.text[L] })))); }));
  $('#path').replaceChildren(...PATH.map(p => el('li', {}, el('b', { className: 'year', textContent: p.year }), el('div', {}, el('h3', { textContent: p.what[L] }), el('p', { textContent: p.where[L] }), el('span', { textContent: `${p.when[L]}${L ? '، ' : '. '}${p.more[L]}` })))));
  $$('.year').forEach(e => e.setAttribute('aria-hidden', 'true'));
  $('#facts').replaceChildren(...FACTS.map(([a, b]) => el('div', {}, el('dt', { textContent: a[L] }), el('dd', { textContent: b[L] }))));
  fillCv(); bus.emit('lang', n);
}
$('#lang').onclick = () => { const s = $$('main>section').find(s => { const r = s.getBoundingClientRect(); return r.top <= 2 && r.bottom > 2; }), k = s ? -s.getBoundingClientRect().top / s.offsetHeight : 0; setLang(L ? 0 : 1); if (s) requestAnimationFrame(() => scrollTo({ top: s.offsetTop + k * s.offsetHeight, behavior: 'instant' })); };

/* ---- the CV on one page ---- */
const cv = $('#cv');
function fillCv() {
  const row = (k, ...kids) => el('section', {}, el('h3', { textContent: say(k) }), el('div', {}, ...kids)), li = t => el('li', { textContent: t }), pair = (a, b) => el('li', {}, el('b', { textContent: a }), el('br'), el('em', { textContent: b }));
  $('article', cv).replaceChildren(el('h2', { id: 'cv-h', textContent: say('name') }), el('p', { className: 'r', textContent: say('cvRole') }), el('div', { className: 'c' }, el('span', { textContent: say('cvPlace') }), el('a', { href: 'mailto:' + MAIL, textContent: MAIL, dir: 'ltr' }), el('a', { href: LINKEDIN, textContent: 'linkedin.com/in/ahmedalabbasi', target: '_blank', rel: 'noopener', dir: 'ltr' })),
    row('cSum', el('p', { textContent: say('cSumT') })),
    row('cCert', el('ul', {}, ...CERTS.map(c => pair(c.name + (c.short ? ` (${c.short})` : ''), c.by[L])))),
    row('cExp', el('p', {}, el('b', { textContent: PATH[1].what[L] }), el('br'), el('em', { textContent: `${PATH[1].where[L]}${L ? '، ' : ', '}${PATH[1].when[L]}` })), el('ul', { className: 'b' }, ...CVJOB.map(x => li(x[L])))),
    row('cSkill', el('ul', {}, ...CVSKILLS.map(([a, b]) => pair(a[L], b[L])))),
    row('cEdu', el('p', {}, el('b', { textContent: PATH[0].what[L] }), el('br'), el('em', { textContent: `${PATH[0].where[L]}${L ? '، ' : ', '}${PATH[0].when[L]}` }), el('br'), el('em', { textContent: PATH[0].more[L] }))),
    row('cLang', el('ul', {}, ...FACTS.slice(0, 2).map(([a, b]) => pair(a[L], b[L])))), row('cMore', el('ul', { className: 'b' }, ...FACTS.slice(2).map(([, b]) => li(b[L])))));
}
$$('.cvopen').forEach(b => b.onclick = () => { menu(false); cv.showModal(); cv.scrollTop = 0; bus.emit('lock', true); });
// the original PDF: its pages as pictures, and a download where the browser allows one
const PDF = 'Ahmed-AlAbbasi-CV.pdf', pages = $('.pages', cv), claudeDl = window.claude?.use ? window.claude.use('downloads').catch(() => null) : null; let pdfFile = null;
$$('.tabs button', cv).forEach(b => b.onclick = () => { const p = b.dataset.cv === 'pdf'; $$('.tabs button', cv).forEach(x => x.setAttribute('aria-pressed', x === b)); $('article', cv).hidden = p; pages.hidden = !p; cv.scrollTop = 0; if (p && !$('img', pages)) { pages.append(...[1, 2].map(i => el('img', { src: `img/cv-${i}.webp`, width: 1240, height: 1754, alt: `${say('cvPage')} ${i}` }))); if (claudeDl) { claudeDl.then(d => { if (!d) $('#save').hidden = true; }); pdfFile = fetch('cv.pdf').then(r => r.blob()).catch(() => null); } } });
$('#save').onclick = async () => { const note = $('.get p', cv); note.textContent = ''; if (!claudeDl) { const a = el('a', { href: 'cv.pdf', download: PDF }); document.body.append(a); a.click(); a.remove(); return; } try { const d = await claudeDl, data = await pdfFile; if (!d || !data) throw 0; await d.save({ filename: PDF, data }); } catch (e) { if (e?.code !== 'declined') note.textContent = say('cvNo'); } };
$('.x', cv).onclick = () => cv.close(); cv.addEventListener('close', () => bus.emit('lock', false)); cv.addEventListener('click', e => { if (e.target === cv) cv.close(); });

/* ---- menu, links, copy ---- */
const sheet = $('#menu'), burger = $('#burger'); let opened = false;
function menu(on) { if (on === opened) return; opened = on; sheet.classList.toggle('on', on); $('#top').classList.toggle('open', on); sheet.inert = !on; burger.setAttribute('aria-expanded', on); bus.emit('lock', on); bus.emit('menu', on); }
burger.onclick = () => menu(!opened); addEventListener('keydown', e => e.key === 'Escape' && menu(false));
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey) return; const id = a.hash.slice(1); if (!$('#' + id)) return; e.preventDefault(); menu(false); nav.to(id); history.replaceState(null, '', a.hash); });
let copyT; $('#copy').onclick = async () => { const s = $('#copy span'); try { await navigator.clipboard.writeText(MAIL); s.textContent = say('copied'); } catch { const r = document.createRange(); r.selectNodeContents($('.mail')); getSelection().removeAllRanges(); getSelection().addRange(r); } clearTimeout(copyT); copyT = setTimeout(() => s.textContent = say('copy'), 2200); };
document.addEventListener('pointermove', e => { const b = e.target.closest?.('.btn'); if (!b) return; const r = b.getBoundingClientRect(); b.style.setProperty('--bx', e.clientX - r.left + 'px'); b.style.setProperty('--by', e.clientY - r.top + 'px'); }, { passive: true });

/* ---- one lamp for the wall of plates: where it hangs decides the shine and the shadow of each ---- */
const lampAt = { x: innerWidth * .74, y: innerHeight * .16, tx: innerWidth * .74, ty: innerHeight * .16 };
if (fine) addEventListener('pointermove', e => { lampAt.tx = e.clientX; lampAt.ty = e.clientY; }, { passive: true });
const wall = $('#certs');
function plates(first) { if (document.documentElement.classList.contains('gl')) return;
  const r = wall.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; if (!fine) { const k = Math.min(1, Math.max(0, (innerHeight - r.top) / (r.height + innerHeight))); lampAt.tx = innerWidth * (1.05 - k * 1.1); lampAt.ty = innerHeight * .22; }
  const s = first || calm ? 1 : .1; lampAt.x += (lampAt.tx - lampAt.x) * s; lampAt.y += (lampAt.ty - lampAt.y) * s; wall.style.setProperty('--wx', lampAt.x - r.left + 'px'); wall.style.setProperty('--wy', lampAt.y - r.top + 'px');
  const all = $$('.plate').map(p => [p, p.getBoundingClientRect()]); for (const [p, q] of all) { const x = lampAt.x - q.left, y = lampAt.y - q.top, dx = q.width / 2 - x, dy = q.height / 2 - y, m = Math.hypot(dx, dy) || 1, k = Math.min(26, 5 + m * .032); p.style.cssText = `--hx:${x.toFixed(1)}px;--hy:${y.toFixed(1)}px;--sx:${(dx / m * k).toFixed(1)}px;--sy:${(dy / m * k + 5).toFixed(1)}px`; }
}
setLang(L); plates(true); window.plates = plates;
