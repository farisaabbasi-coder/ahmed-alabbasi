// The film behind the page: his photo, the dive into the lens, the 3D network and the stack of skills. Scrolling moves the camera.
import * as T from 'three';
import { Portrait } from './portrait.js';
import { Network, V, CH, ss, lerp, clamp } from './network.js';
import { Wall } from './wall.js';

const canvas = $('#stage'), body = document.body, root = document.documentElement, load = $('#load');
let R = null; try { R = new T.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); } catch { /* handled below */ }
let vw = 0, vh = 0, vis = 0, dpr = 1, cap = 9, maxDpr = 1, sec = {}, tall = false;
const clock = { t: 0, busy: 0 }, ptr = { x: 0, y: 0, tx: 0, ty: 0 }, sm = { H: 0, W: 0, K: 0 }, anims = new Set();

const sharp = () => Math.min(cap, fine ? Math.min(2, Math.max(1.5, devicePixelRatio || 1)) : Math.min(1.75, devicePixelRatio || 1)); maxDpr = sharp();

function flat() { root.classList.add('flat'); $$('.still').forEach(i => { i.src = innerWidth / innerHeight < .92 && i.dataset.tall || i.dataset.src; i.hidden = false; }); const fc = $('#face'); fc.src = fc.dataset.flat; load.classList.add('off'); body.classList.remove('lit'); const f = () => { plates(); const y = scrollY + 40, on = $$('#hero .pin,#certs,#about').some(e => { const q = e.getBoundingClientRect(); return q.top + scrollY <= y && q.bottom + scrollY > y && !(e.closest('#hero') && scrollY > innerHeight * .8); }); body.classList.toggle('lit', on); }; addEventListener('scroll', f, { passive: true }); f(); }

/* ---- scrolling ---- */
const lenis = calm || !window.Lenis || !R ? null : new Lenis({ lerp: .1, anchors: false });
bus.on('lock', on => { if (lenis) on ? lenis.stop() : lenis.start(); root.style.overflow = on ? 'hidden' : ''; });
function goto(y) { if (!R || calm) return scrollTo({ top: y, behavior: 'instant' });
  if (Math.abs(y - scrollY) < vis * 2.4) return lenis ? lenis.scrollTo(y, { duration: 1.3, easing: x => 1 - Math.pow(1 - x, 4), force: true }) : scrollTo({ top: y, behavior: 'smooth' });
  // far away: lights off, move, lights on
  load.classList.add('dark'); load.style.transition = 'opacity .26s'; load.classList.remove('off'); setTimeout(() => { lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo({ top: y, behavior: 'instant' }); snap(); setTimeout(() => { load.style.transition = ''; load.classList.add('off'); }, 90); }, 280); }
nav.to = id => { if (!R || root.classList.contains('flat')) return document.getElementById(id).scrollIntoView(); const s = sec[id]; goto(id === 'hero' ? 0 : id === 'work' ? s.top + 4 : id === 'skills' ? s.top + (s.h - vis) * .1 : id === 'contact' ? s.top + s.h - vis : s.top); };
bus.on('layer', i => goto(sec.skills.top + (sec.skills.h - vis) * [.14, .31, .48, .65, .8][i]));

/* ---- sizes ---- */
let P = null, N = null, Q = null, stale = false; const intro = $('#hero .intro');
const drawn = { w: 0, h: 0 }; function measure() { vw = root.clientWidth; vis = $('#hero .pin').offsetHeight; vh = canvas.clientHeight; tall = vw / vis < .92; for (const id of ['hero', 'work', 'skills', 'certs', 'about', 'contact']) { const e = document.getElementById(id), q = e.getBoundingClientRect(); sec[id] = { top: q.top + scrollY, h: q.height }; } if (drawn.w && (vw !== drawn.w || vh !== drawn.h)) { stale = true; clock.busy = 1; } }
const later = () => { stale = true; clock.busy = 1; };
function resize() { drawn.w = 0; measure(); stale = false; drawn.w = vw; drawn.h = vh; dpr = maxDpr = sharp(); R.setPixelRatio(dpr); R.setSize(vw, vh, false); if (P) { P.layout(vw, vh, dpr, L, vis, tall ? vis - parseFloat(getComputedStyle(intro).bottom) - intro.offsetHeight : Math.max(...[...intro.children].map(e => e.offsetHeight)), open.m ? markAt() : null); const b = P.box; root.style.setProperty('--sur', (b.y2 - b.h2) / vis * 100 + '%'); } N?.size(vw, vh); if (Q) { clearTimeout(wallT); wallT = setTimeout(() => Q.build(dpr), 60); } clock.busy = 9; }
let wallT = 0; const markAt = () => { const b = load.firstElementChild.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, h: b.height }; };

/* ---- the camera. Every line: when, angle around, angle up, distance, what it looks at (x y z), where that sits on the screen (x y), what is in focus (x y z), how deep the sharp part is, how soft the rest ---- */
const WORK = { wide: [
  [0, -32, 25, 41, 0, -.1, 0, .185, .01, 0, 0, 0, 4.6, 46], [.10, -22, 31, 39, 0, -.1, 0, .185, .01, 0, 0, 0, 4.6, 46],
  [.155, -8, 44, 40, 0, 0, 0, .19, -.01, 0, 0, 0, 4.6, 40], [.235, 6, 46, 40, 0, 0, 0, .19, -.01, 0, 0, 0, 4.6, 40],
  [.305, -56, 19, 20, -3.7, .35, .1, .20, .03, -3.7, .5, .6, 2, 105], [.385, -43, 22, 19.5, -3.5, .35, .1, .20, .03, -3.6, .5, .6, 2, 105],
  [.465, 50, 24, 25, 2.2, .5, .2, .21, .02, 3, .6, .2, 2.4, 95], [.555, 61, 27, 24.5, 2.3, .5, .2, .21, .02, 3.2, .6, .4, 2.4, 95],
  [.625, -18, 26, 35, -1.6, .6, 0, .19, .03, -1.4, .5, 0, 3.4, 70], [.735, 2, 28, 35, 1.2, .6, 0, .19, .03, 1.6, .5, 0, 3.4, 70],
  [.80, -25, 36, 42.5, 0, 0, 0, .205, .01, 0, 0, 0, 6, 34], [1, -21, 36, 42.5, 0, 0, 0, .205, .01, 0, 0, 0, 6, 34]],
high: [
  [0, -68, 32, 76, 0, 0, 0, 0, -.205, 0, 0, 0, 6, 50], [.10, -62, 37, 74, 0, 0, 0, 0, -.205, 0, 0, 0, 6, 50],
  [.155, -64, 49, 77, 0, 0, 0, -.02, -.205, 0, 0, 0, 6, 46], [.235, -58, 51, 77, 0, 0, 0, -.02, -.205, 0, 0, 0, 6, 46],
  [.305, -58, 24, 38, -3.4, .4, 0, .02, -.21, -3.7, .5, .5, 2.6, 130], [.385, -46, 27, 38, -3.3, .4, 0, .02, -.21, -3.6, .5, .5, 2.6, 130],
  [.465, 14, 30, 47, 2.6, .4, -.1, 0, -.21, 2.7, .6, 0, 3, 120], [.555, 26, 32, 46, 2.7, .4, -.1, 0, -.21, 2.9, .6, .2, 3, 120],
  [.625, -60, 32, 70, -1, .6, 0, 0, -.205, -1.2, .5, 0, 4.4, 90], [.735, -50, 34, 70, 1, .6, 0, 0, -.205, 1.4, .5, 0, 4.4, 90],
  [.80, -62, 40, 75, 0, 0, 0, 0, -.235, 0, 0, 0, 7, 46], [1, -58, 40, 75, 0, 0, 0, 0, -.235, 0, 0, 0, 7, 46]] };
const LV = i => 3.05 * i, layerKeys = (d, x, ox, oy, rg, pw, el, z = 1) => [0, 1, 2, 3, 4].flatMap(i => { const a = [.12, .30, .47, .64, .79][i], b = [.225, .395, .565, .725, .845][i], y = LV(i) + .5; return [[a, -30, el, d, x, y, z, ox, oy, -2.4, y - .2, 4.2, rg, pw], [b, -23, el, d, x, y, z, ox, oy, -2.4, y - .2, 4.2, rg, pw]]; });
const STACK = { wide: [[0, -21, 36, 42.5, 0, 0, 0, .205, .01, 0, 0, 0, 6, 34], ...layerKeys(31, 0, .20, .03, 2.7, 88, 17), [.93, 6, 21, 46, 0, 3.2, 0, .19, .02, 0, 3, 2, 6, 36], [1, 24, 22, 43, 0, 2.5, 0, .19, .02, 0, 2.5, 2, 6, 36]],
  high: [[0, -58, 40, 75, 0, 0, 0, 0, -.235, 0, 0, 0, 7, 46], ...layerKeys(52, -1.4, .01, -.20, 3.4, 120, 19), [.93, 10, 22, 74, 0, 3.2, 0, 0, -.19, 0, 3, 2, 8, 50], [1, 28, 23, 72, 0, 2.6, 0, 0, -.19, 0, 2.6, 2, 8, 50]] };
// a smooth line through all those points, so the camera never stops hard or jumps
function along(K, t, out) { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], h = b[0] - a[0], x = clamp((t - a[0]) / h), x2 = x * x, x3 = x2 * x, p = K[i - 1], n = K[i + 2]; for (let k = 1; k < a.length; k++) { const s = (b[k] - a[k]) / h, sa = p ? (a[k] - p[k]) / (a[0] - p[0]) : 0, sb = n ? (n[k] - b[k]) / (n[0] - b[0]) : 0, ma = p && sa * s > 0 ? 2 * sa * s / (sa + s) : 0, mb = n && s * sb > 0 ? 2 * s * sb / (s + sb) : 0; out[k] = a[k] * (2 * x3 - 3 * x2 + 1) + ma * h * (x3 - 2 * x2 + x) + b[k] * (3 * x2 - 2 * x3) + mb * h * (x3 - x2); } return out; }
const EDGE = [0, .11, .25, .40, .57, .75, 1];

/* ---- names that point at the model ---- */
const TAGS = [['lNet', -8.5, -.05, -.1], ['lSg', -6.68, 0, .8], ['lSg', -1.12, 0, .8], ['lSg', 3.7, -3.83, .8], ['lPub', -4.6, -2.75, -.1, 'z'], ['lPri', .95, -2.75, -.1, 'z'], ['lJump', -3.7, .9, 1.0], ['lJen', 2.2, 2.4, 1.85], ['lDoc', 4.75, -1.1, 1.2], ['lAns', 0, 3.4, 3.05]].map(([k, x, y, z, c]) => ({ k, x, y, z, e: el('span', { className: c || '' }, el('b', { dir: 'auto' })) }));
$('#tags').append(...TAGS.map(t => t.e)); const nameTags = () => TAGS.forEach(t => t.e.firstChild.textContent = say(t.k)); nameTags();
const SHOW = [[], [1, 2, 3, 4, 5], [0, 6], [7, 8], [9], [0, 6, 7, 8]];

/* ---- step panels ---- */
const steps = $$('#work .step'), test = $('.test'), bars = $('#work .bars'); bars.append(...steps.map(() => el('i'))); let step = -1, layer = -1;
function setStep(i) { if (i === step) return; step = i; steps.forEach((s, k) => s.classList.toggle('on', k === i)); test.inert = i !== 5; TAGS.forEach((t, k) => t.e.classList.toggle('on', SHOW[i].includes(k))); if (i !== 5) stop(true); }
function setLayer(i) { if (i === layer) return; layer = i; $$('#layers li').forEach((l, k) => l.classList.toggle('on', 4 - k === i)); }

/* ---- the tests ---- */
let token = 0, quiet = 0; const answer = $('#answer'), opts = $$('.opts button'), glow = { base: .42 }, ride = { w: 0, on: 0, p: new T.Vector3(), to: new T.Vector3(), az: 0, el: 22, d: 21 };
const say2 = (k, no) => { answer.textContent = k ? say(k) : ''; answer.classList.toggle('no', !!no); answer.dataset.k = k || ''; };
const until = (ms, me) => new Promise((ok, no) => setTimeout(() => me === token ? ok() : no(0), calm ? 0 : ms));
const tween = (ms, me, f) => new Promise((ok, no) => { if (calm) { f(1); return ok(); } const t0 = clock.t; anims.add(function a(t) { if (me !== token) { anims.delete(a); return no(0); } const k = clamp((t - t0) * 1000 / ms); f(k); if (k === 1) { anims.delete(a); ok(); } }); });
const flatPath = (pts, z = .14) => pts.map(p => V(p[0], p[1], z)), rev = p => [...p].reverse();
function travel(pts, me, slot = 0, speed = 7) { const d = [0]; for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + pts[i].distanceTo(pts[i - 1])); const all = d[d.length - 1], q = N.u.pt.value[slot], v = new T.Vector3(); return tween(all / speed * 1000, me, k => { const s = k * all; let i = 1; while (i < d.length - 1 && d[i] < s) i++; v.lerpVectors(pts[i - 1], pts[i], (s - d[i - 1]) / Math.max(1e-6, d[i] - d[i - 1])); q.set(v.x, v.y, v.z, Math.min(1, k * 6 + .1) * .85); if (ride.on) ride.to.copy(v); }); }
const gate = (i, v, me) => { const a = N.st.gate[i]; return tween(380, me, k => N.st.gate[i] = lerp(a, v, ease(k))); };
const follow = (x, y, z, az, el, d) => { ride.on = 1; ride.to.copy(V(x, y, z)); ride.az = az; ride.el = el; ride.d = tall ? d * 1.9 : d; if (ride.w < .02) ride.p.copy(ride.to); };
const wirePts = () => Array.from({ length: 26 }, (_, i) => { const p = N.wire.getPoint((1 - i / 25) * .42); p.y += .16; return p; });
const led = (k, v, ms, me) => { const a = N.st.leds[k]; return tween(ms, me, x => N.st.leds[k] = lerp(a, v, x)); };
function stop(quiet) { token++; ride.on = 0; if (!N?.ready) return; N.u.pt.value.forEach(p => p.w = 0); N.u.refuse.value = 0; N.st.fan = 0; N.st.stage = [0, 0, 0, 0]; N.st.gate = [0, 0, 0]; glow.base = .42; opts.forEach(b => b.classList.remove('run')); if (quiet) { say2(''); N.st.spare = 0; } N.st.leds = { jump: .4, jenkins: .4, docker: .4 }; }
const off = () => N.u.pt.value[0].w = 0, near = () => wirePts().slice(9);
const RUN = {
  async web(me) { follow(-8.6, -.6, 0, -54, 21, 20); await until(500, me); await travel(near(), me); await gate(0, 1, me); await travel(flatPath(CH.in), me); off(); await led('jump', 1, 420, me); say2('rWeb'); await until(700, me); await travel(rev(flatPath(CH.in)), me); await travel(rev(near()), me, 0, 9); off(); await gate(0, 0, me); },
  async direct(me) { follow(3.7, -8, 0, -14, 23, 25); await until(500, me); await travel([V(3.7, -14, -.35), V(3.7, -4.9, -.35), V(3.7, -4.45, .15)], me, 0, 6.5); off(); say2('rDirect', true); await tween(700, me, k => N.u.refuse.value = ease(k) * .75); await until(500, me); await tween(1500, me, k => N.u.refuse.value = lerp(.75, .4, k)); },
  async jump(me) { follow(-8.6, -.6, 0, -48, 22, 21); await until(500, me); await travel(near(), me); await gate(0, 1, me); await travel(flatPath(CH.in), me); off(); await led('jump', 1, 420, me); await until(250, me); ride.az = -26; await gate(1, 1, me); await travel(flatPath([...CH.mid, ...CH.doc.slice(1)]), me); off(); ride.az = -8; ride.to.copy(V(3.2, -1.2, .4)); await led('docker', 1, 500, me); say2('rJump'); await until(900, me); },
  async ship(me) { follow(2.2, 1.2, 1, 24, 24, 21); if (N.st.spare > 0) await tween(500, me, k => N.st.spare = 1 - ease(k)); await until(400, me); N.st.fan = .8; for (let i = 0; i < 4; i++) { await tween(520, me, k => N.st.stage[i] = ease(k)); await until(110, me); } ride.az = 34; await travel(flatPath(CH.ship), me, 0, 5); off(); ride.to.copy(V(3.9, -1.3, .6)); await tween(1300, me, k => N.st.spare = 1 - (1 - k) ** 3); await led('docker', 1, 500, me); say2('rShip'); await until(1000, me); N.st.fan = 0; }
};
opts.forEach(b => b.onclick = async () => { if (!N?.ready) return; stop(); const me = token; b.classList.add('run'); say2(''); glow.base = .24; try { await RUN[b.dataset.run](me); await until(1300, me); ride.on = 0; glow.base = .42; } catch { /* another request took over */ } });

/* ---- turning the model by hand ---- */
let grab = null; $$('#work .pin,#skills .pin').forEach(p => { p.style.touchAction = 'pan-y'; p.addEventListener('pointerdown', e => { if (e.target.closest('button,a') || !N?.ready) return; grab = { x: e.clientX, a: N.drag, id: e.pointerId }; }); });
addEventListener('pointermove', e => { ptr.tx = e.clientX / innerWidth * 2 - 1; ptr.ty = e.clientY / innerHeight * 2 - 1; clock.busy = 1.4; if (grab && e.pointerId === grab.id) N.drag = clamp(grab.a - (e.clientX - grab.x) * .22, -70, 70); }, { passive: true }); const drop = () => grab = null; addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
if (fine) document.documentElement.addEventListener('pointerleave', () => { ptr.tx = .55; ptr.ty = -.7; });

/* ---- one frame ---- */
const ease = x => x * x * (3 - 2 * x), prog = s => clamp((scrollY - s.top) / Math.max(1, s.h - vis)); let first = true, lastY = -1, lastG = -1, slow = 0;
function snap() { first = true; clock.busy = 1; }
const net = {}, state = $('.state'), header = $('#top'); let upY = 0;
function frame(ms) {
  requestAnimationFrame(frame); if (stale) resize(); lenis?.raf(ms); const t = ms / 1000, dt = Math.min(.05, Math.max(.001, t - clock.t)); clock.t = t; const y = scrollY; if (y !== lastY) { clock.busy = .9; lastY = y; } clock.busy -= dt;
  const f = first || calm ? 1 : 1 - Math.pow(.0009, dt); first = false; sm.H += (prog(sec.hero) - sm.H) * f; sm.W += (prog(sec.work) - sm.W) * f; sm.K += (prog(sec.skills) - sm.K) * f; const fp = 1 - Math.pow(.004, dt); ptr.x += (ptr.tx - ptr.x) * fp; ptr.y += (ptr.ty - ptr.y) * fp; anims.forEach(a => a(t)); if (anims.size) clock.busy = .4;
  const H = sm.H, W = sm.W, K = sm.K, inFilm = y < sec.certs.top, end = y + vh > sec.contact.top, u = P.u; const wallOn = y + vh > sec.certs.top && y < sec.contact.top;
  body.classList.toggle('over', y > sec.certs.top + 24); if (Math.abs(y - upY) > 6) { header.classList.toggle('away', y > upY && y > sec.certs.top); upY = y; } const now = ['hero', 'work', 'skills', 'certs', 'about', 'contact'].filter(id => sec[id].top <= y + vis * .45).pop(); $$('#top nav a').forEach(a => a.hash === '#' + now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); plates();
  const show = inFilm || end || wallOn; canvas.classList.toggle('on', show); if (!show) return;
  // words over the first scene
  const a = 1 - ss(.012, .07, H); intro.style.opacity = a * open.ui; intro.style.visibility = a * open.ui > .01 ? '' : 'hidden'; state.style.opacity = ss(.585, .64, H) * (1 - ss(.775, .815, H));
  const wPos = EDGE.findIndex((e, i) => W < EDGE[i + 1] || i === 5); if (inFilm) { setStep(K > 0 && W >= 1 ? 5 : wPos); if (K > .015 && (token !== quiet)) { stop(true); quiet = token; } [...bars.children].forEach((b, i) => b.style.setProperty('--f', clamp((W - EDGE[i]) / (EDGE[i + 1] - EDGE[i])).toFixed(3))); }
  if (N?.ready && inFilm && H > .7) model(H, W, K, t, dt);
  body.classList.toggle('lit', H < .2 || (H > (tall ? .845 : .885) && inFilm && N && N.u.studio.value > .66) || (y + 40 >= sec.certs.top && y + 40 < sec.contact.top));
  // draw at full rate while something moves, otherwise only as often as the film grain changes
  const g = Math.floor(t * 14); if (clock.busy < 0 && g === lastG) return; lastG = g; const t0 = performance.now(), film = H > .795 && y < sec.certs.top;
  R.setClearColor(new T.Color().setScalar(Math.pow(.3 * (N ? N.u.studio.value : 1.38), .4545)), 1); R.clear();
  if (N?.ready && film) N.draw();
  if (inFilm && H < .999) { P.home(); u.rise.value.set(open.n, open.m); u.man.value = open.man; u.soft.value = open.soft; u.night.value = 0; u.front.value = 1; u.time.value = t; const go = H < .045 ? 0 : H < .6 ? .66 * ease((H - .045) / .555) : H < .8 ? lerp(.66, .705, (H - .6) / .2) : lerp(.705, 1.02, Math.pow((H - .8) / .2, 1.35)); u.iris.value = N?.ready ? ss(.80, .95, H) * 1.6 : 0; lampTo(tall ? 1340 : 1480, -110, 1, 640); P.pose(go, ptr.x * open.ptr, ptr.y * open.ptr); P.draw(); }
  if (Q && wallOn) { const a0 = Math.max(0, sec.certs.top - y), b0 = Math.min(vh, sec.contact.top - y); R.setScissorTest(true); R.setScissor(0, vh - b0, vw, b0 - a0); const kx = fine ? ptr.x * .5 + .5 : 1.02 - clamp((y + vh - sec.certs.top) / (sec.contact.top - sec.certs.top + vh)) * .5, ky = fine ? ptr.y * .5 + .5 : .12; wl.x += ((kx * 1.16 - .04) * vw - wl.x) * (first2 ? 1 : fp); wl.y += ((ky * .95 - .05) * vh - wl.y) * (first2 ? 1 : fp); wl.z = Math.max(430, Math.min(620, vw * .42)); first2 = false; Q.draw(vw, vh, dpr, wl, t, dt, hovered); R.setScissorTest(false); }
  if (end && !(inFilm && H < .999)) { const cut = Math.max(0, sec.contact.top - y); R.setScissorTest(true); R.setScissor(0, 0, vw, vh - cut); u.rise.value.set(1, 0); u.man.value = 1; u.soft.value = 0; u.night.value = .30; u.front.value = 0; u.iris.value = 0; u.time.value = t; lampTo(L && !tall ? 540 : 1330, L && !tall ? -60 : 10, .7, 600); P.rest(tall ? 0 : vw * .215 * (L ? -1 : 1), ptr.x, ptr.y, Math.max(0, y - (sec.contact.top + sec.contact.h - vis))); P.draw(); R.setScissorTest(false); }
  const ms1 = performance.now() - t0; slow = slow * .95 + (dt > .032 && clock.busy > 0 ? .05 : 0); if (slow > .6 && maxDpr > 1 && !window.film.hold) { cap = maxDpr = Math.max(1, maxDpr - .25); slow = 0; stale = true; }
}
const wl = new T.Vector3(innerWidth * .8, innerHeight * .1, 560); let first2 = true, hovered = null; addEventListener('pointerover', e => hovered = e.target.closest?.('.plate') || null, { passive: true });
// the opening: the AA mark stands on the wall and the lamp passes over it, then his name and Ahmed take its place
const open = { n: 1, m: 0, man: 1, soft: 0, ui: 1, ptr: 1 }; const opened = new Promise(ok => open.done = ok);
function openAt(s) { const k = (a, b) => ease(clamp((s - a) / (b - a))); lamp.on = 1 - (1 - clamp(s / 1.3)) ** 3; lamp.sweep = 1.8 * (1 - k(.1, 3.4)); open.m = 1 - k(1.4, 2); open.n = k(1.7, 2.8); open.man = k(1.8, 2.4); open.soft = 6.3 * (1 - clamp((s - 1.8) / 1.35)) ** 2; open.ptr = k(2.3, 3.4); open.ui = k(2.7, 3.4); body.classList.toggle('opening', s < 2.65); }
function opening() {
  openAt(0);
  return () => { let s = 0, last = clock.t, rate = 1; const hurry = () => rate = 3.2, on = ['wheel', 'touchstart', 'pointerdown', 'keydown']; on.forEach(e => addEventListener(e, hurry, { passive: true })); 
    anims.add(function up(t) { s += (t - last) * rate; last = t; openAt(s);
      if (s >= 3.4) { anims.delete(up); open.done(); on.forEach(e => removeEventListener(e, hurry)); } }); };
}
const lamp = { on: 0, sweep: 1 }; function lampTo(x, y, k, z) { const l = P.u.lamp.value, px = fine ? ptr.x : clamp(ptr.x, -1, 1) * .8, py = ptr.y; l.set(x + (px - .55) * 520 * k - lamp.sweep * (tall ? 560 : 900), y + (py + .7) * 250 * k, z); P.u.on.value = lamp.on; }

const cv_ = [], cw_ = [], look = new T.Vector3();
function model(H, W, K, t, dt) {
  const s = N.st, k = (a, b) => clamp((W - a) / (b - a)), out = x => 1 - (1 - x) ** 3, A = (a, b) => clamp((K - a) / (b - a));
  s.drop[0] = out(k(.25, .335)); s.drop[1] = out(k(.40, .475)); s.drop[2] = out(k(.435, .51)); s.box = k(.47, .575); s.gantry = lerp(-1, 1, k(.585, .765));
  const past = x => ss(-.02, .06, s.gantry - x / 17); if (W < .75) s.leds = { jump: past(-3.7) * .8, jenkins: past(2.2) * .8, docker: past(3.65) * .8 };
  // light: a bright studio, dusk for the test, bright again for the skills
  const dim = ss(.70, .81, W), day = ease(A(.0, .13)); let studio = lerp(lerp(1.38, .30, dim), 1.36, day), power = lerp(ss(.12, .17, W) * (1 - ss(.23, .27, W)) * .12, glow.base, dim) * (1 - A(0, .06));
  s.unplug = ease(A(0, .10)); s.lift = A(.0, .115); s.sink = ease(A(.13, .21)); s.layers = [out(A(.205, .31)), out(A(.375, .48)), out(A(.545, .65)), out(A(.71, .80))]; s.rods = ease(A(.80, .885)); s.close = ease(A(.875, .985)); if (K <= 0) { s.layers = [0, 0, 0, 0]; s.rods = 0; s.sink = 0; }
  setLayer(K < .245 ? 0 : K < .415 ? 1 : K < .585 ? 2 : K < .745 ? 3 : 4);
  const key = tall ? 'high' : 'wide', c = K > .0005 ? along(STACK[key], K, cv_) : along(WORK[key], W, cv_);
  // riding along with a request
  ride.w += (ride.on - ride.w) * (1 - Math.pow(ride.on ? .12 : .16, dt)); if (ride.w < .0005 && !ride.on) ride.w = 0; ride.p.lerp(ride.to, 1 - Math.pow(.05, dt)); ride.a = ride.a === undefined || ride.w < .02 ? ride.az : ride.a + (ride.az - ride.a) * (1 - Math.pow(.25, dt)); const w = ease(clamp(ride.w)) * (K > 0 ? 1 - A(0, .05) : 1);
  const o = N.cam; o.az = lerp(c[1], ride.a, w); o.el = lerp(c[2], ride.el, w); o.d = lerp(c[3], ride.d, w) * (tall ? 1 : Math.max(1, 1.58 * vis / vw)); o.x = lerp(c[4], ride.p.x, w); o.y = lerp(c[5], ride.p.y, w); o.z = lerp(c[6], ride.p.z, w); o.ox = lerp(c[7], tall ? c[7] : .235, w) * (L ? -1 : 1); o.oy = c[8]; N.lens.u.tone.value = .3 * studio * .98; tall ? N.lens.u.veil.value.set(.40, .50, 0, Math.max(w * .9, K > 0 ? ease(A(.10, .20)) * .97 : 0)) : N.lens.u.veil.value.set(.28, .43, L ? -1 : 1, w * .94); look.set(c[9], c[10], c[11]).lerp(ride.p, w); N.focus.p.copy(look); N.focus.range = lerp(c[12], tall ? 3 : 2.2, w); N.focus.power = lerp(c[13], tall ? 120 : 95, w);
  const enter = 1 - ss(.80, 1.02, H + W * 3); o.d += enter * 24; o.el += enter * 22; o.az += ptr.x * 3 * (fine ? 1 : .3); o.el -= ptr.y * 1.6 * (fine ? 1 : .3); if (!grab) N.drag *= Math.pow(clock.busy > .8 && Math.abs(scrollY - lastTurn) > 3 ? .02 : .6, dt); lastTurn = scrollY;
  N.u.studio.value = studio; N.u.power.value += (power - N.u.power.value) * Math.min(1, dt * 5); const an = -.72 - ptr.x * .5, up = 12 - ptr.y * 3; N.u.keyP.value.set(Math.cos(an) * 13.5, up, Math.sin(an) * 13.5);
  ['plate', 'os', 'box_layer', 'orch', 'auto'].forEach((n, i) => { const m = N.parts[n].material.uniforms.flash; m.value += (K > 0 ? (i === layer ? .32 : -.14) * (1 - s.close) - m.value : -m.value) * Math.min(1, dt * 4); });
  N.u.clear.value.set(tall ? -2 : L ? 1 - .30 : .30, tall ? 0 : L ? -1 : 1); const wake = ease(clamp((t - N.born) / 1.1)); if (wake < 1) N.lens.u.veil.value.set(10, 11, 1, 1 - wake); N.apply(t, dt); N.look(); const tagOff = w > .25; TAGS.forEach((q, i) => { if (!q.e.classList.contains('on')) return; q.e.style.opacity = tagOff ? 0 : ''; const gx = i === 9 ? s.gantry * 17 : 0, m = i === 6 ? N.parts.jump.position.y : i === 7 ? N.parts.jenkins.position.y : i === 8 ? N.parts.docker.position.y : 0, [x, y] = N.screen(q.x + gx, q.y, q.z + Math.min(m, 30)); q.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; });
}
let lastTurn = 0;

/* ---- start ---- */
bus.on('lang', () => { nameTags(); layer = -1; if (answer.dataset.k) say2(answer.dataset.k, answer.classList.contains('no')); later(); });
async function start() {
  if (!R) return flat(); R.outputColorSpace = T.LinearSRGBColorSpace; R.autoClear = false; let done = 0; const tick = () => load.style.setProperty('--p', Math.min(1, ++done / 5)); tick();
  const tl = new T.TextureLoader(), get = n => tl.loadAsync('img/' + n).then(t => { t.colorSpace = T.NoColorSpace; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; tick(); return t; });
  try { const [a, m, n] = await Promise.all([get('him.webp'), get('him-m.png'), get('him-n.webp'), document.fonts.load('680 20px "Mona Sans"').catch(() => {})]); P = new Portrait(R, { L: a, M: m, N: n }); } catch (e) { console.error(e); return flat(); }
  const begin = scrollY < 40 && !location.hash.slice(1) && !calm ? opening() : null; resize(); let rt, mt, last = 0;
  // a new size (a side panel, a turned phone, another window) is drawn again right away. Measuring the page has its own timer, so the two can't cancel each other
  const refit = () => { clearTimeout(rt); const go = () => { last = performance.now(); later(); }; performance.now() - last > 180 ? go() : rt = setTimeout(go, 150); }; const check = () => { if (canvas.clientWidth !== drawn.w || canvas.clientHeight !== drawn.h || Math.abs(sharp() - dpr) > .01) refit(); };
  addEventListener('resize', check); new ResizeObserver(check).observe(canvas); new ResizeObserver(() => { clearTimeout(mt); mt = setTimeout(measure, 150); }).observe($('main'));
  tick(); ptr.tx = ptr.x = .55; ptr.ty = ptr.y = -.7; const id = location.hash.slice(1); if (sec[id]) { nav.to(id); } history.scrollRestoration = 'manual'; requestAnimationFrame(t => { clock.t = t / 1000; frame(t); });
  setTimeout(() => { load.classList.add('off'); if (begin) return begin(); const t0 = clock.t; if (calm) { lamp.on = 1; lamp.sweep = 0; open.done(); } else anims.add(function up(t) { const k = clamp((t - t0) / 2.3), e = 1 - (1 - k) ** 3; lamp.on = e; lamp.sweep = 1 - ease(k); if (k === 1) { anims.delete(up); open.done(); } }); }, begin ? 640 : 160);
  // the rest waits until the opening has played, so nothing makes it stutter
  await opened; const [fl, fm, fn] = await Promise.all([get('about.webp'), get('about-m.png'), get('about-n.webp')]); root.classList.add('gl'); measure(); Q = new Wall(R, { L: fl, M: fm, N: fn }); await document.fonts.ready; Q.build(dpr); clock.busy = 2;
  N = new Network(R); N.size(vw, vh); N.load('./3d/').then(() => { N.size(vw, vh); N.born = clock.t; clock.busy = 2; }).catch(e => console.error('model', e));
}
window.film = { open, openAt, again: later, get N() { return N; }, get P() { return P; }, get Q() { return Q; }, ride, wl, sm, clock, snap, goto, sec, ptr, lamp, get step() { return step; } };
start();
