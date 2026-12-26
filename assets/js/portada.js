/* Portada RVA+: movimiento de ingredientes, vaso, packs y textos legales. */
(function () {
'use strict';
const LEGAL_DATA = {
            terminos: {
                title: "Términos y Condiciones",
                content: `
                    <p class="text-xs text-gray-400 mb-4 font-mono">Última actualización: 18 de julio de 2026</p>
                    <p>Estos Términos y Condiciones regulan el uso del sitio web y la compra de productos en fwpchile.lat, operado por una persona natural en Chile. Al navegar o comprar en este sitio, aceptas estos términos.</p>
                    <p><strong>Identificación del vendedor:</strong> por motivos de privacidad, los datos de identificación completos (nombre y RUT) no se publican en el sitio, pero serán proporcionados sin inconveniente a las autoridades competentes (SERNAC, Servicio de Impuestos Internos y tribunales de justicia) o a quien la ley faculte para requerirlos. Para cualquier gestión, escríbenos a robertoandresvs@gmail.com o por WhatsApp al +56 9 3620 0521.</p>
                `
            },
            privacidad: {
                title: "Política de Privacidad",
                content: `
                    <p class="text-xs text-gray-400 mb-4 font-mono">Última actualización: 18 de julio de 2026</p>
                    <p>En fwpchile.lat, operada por una persona natural en Chile, respetamos tu privacidad y protegemos tus datos personales conforme a la Ley N° 19.628 sobre Protección de la Vida Privada y demás normativa chilena aplicable.</p>
                `
            },
            devoluciones: {
                title: "Política de Devoluciones y Reembolsos",
                content: `
                    <p class="text-xs text-gray-400 mb-4 font-mono">Última actualización: 6 de noviembre de 2026</p>
                    <p>En fwpchile.lat queremos que compres con confianza. Aquí explicamos cómo funcionan las devoluciones y los reembolsos, respetando la Ley N° 19.496 sobre Protección de los Derechos de los Consumidores.</p>
                    <p><strong>Devolución en 10 días.</strong> Al tratarse de una compra a distancia, puedes poner término a tu compra dentro de 10 días corridos contados desde que recibes el producto, conforme al artículo 3° bis de la Ley N° 19.496. Como se trata de suplementos alimenticios de uso personal, la devolución aplica solo si el envase se encuentra sellado y sin abrir.</p>
                    <p><strong>Cómo solicitarla.</strong> Escríbenos por WhatsApp dentro del plazo, indicando tu nombre y tu pedido, y coordinamos contigo la devolución y el reembolso.</p>
                    <p><strong>Productos con defectos.</strong> Si tu pedido llega dañado, incompleto o con algún defecto, escríbenos de inmediato: esos casos se rigen por la garantía legal de la Ley N° 19.496, aunque el envase ya esté abierto.</p>
                    <p>Esta política no limita ninguno de los derechos que la ley te reconoce como consumidor.</p>
                `
            },
            envios: {
                title: "Política de Envíos",
                content: `
                    <p class="text-xs text-gray-400 mb-4 font-mono">Última actualización: 18 de julio de 2026</p>
                    <p>En las compras directas en fwpchile.lat (1 a 7 unidades), el envío es gratis a todo Chile. A continuación detallamos cómo funcionan nuestros despachos.</p>
                    <p>Los pedidos se procesan dentro de las primeras 24 horas hábiles y se despachan de forma prioritaria de norte a sur.</p>
                    <p><strong>Compras mayoristas en el portal oficial.</strong> Los pedidos mayoristas (desde 154 puntos) se pagan y despachan directamente desde el portal oficial de la compañía, que aplica su propio costo de envío (referencial: $6.530) y sus propias condiciones de despacho.</p>
                `
            }
        };

const $ = (s) => document.querySelector(s), $$ = (s) => Array.from(document.querySelectorAll(s));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x) => Math.max(0, Math.min(1, x));
const fmt = (n) => '$' + n.toLocaleString('es-CL');

/* Ingredientes girando alrededor del envase: pasan por delante y por detrás. */
const orb = $('#orb'), balls = Array.from(orb.querySelectorAll('div'));
function drawOrb(t) {
  const W = orb.clientWidth, H = orb.clientHeight;
  balls.forEach((b, i) => {
    const a = i / balls.length * 2 * Math.PI + t / 9000, front = (Math.sin(a) + 1) / 2;
    const x = Math.cos(a) * W * 0.395, y = Math.sin(a) * H * 0.3 + Math.cos(a) * H * 0.1 - H * 0.02;
    b.style.transform = `translate(${x}px,${y}px) scale(${0.62 + 0.42 * front})`;
    b.style.zIndex = front > 0.5 ? 60 + Math.round(front * 9) : 10;
    b.lastElementChild.style.opacity = clamp((front - 0.42) * 5);
  });
}

/* Vaso real: 45 cuadros de video que avanzan con el desplazamiento de la página. */
const sec = $('.vaso'), caps = $$('.cap>div'), dots = $$('.dots i'), drops = $$('.gl>img'), cv = $('#cv'), cx = cv.getContext('2d');
const N = caps.length, LAST = 49, frames = [];
/* Avance del scroll (en ingredientes) y cuadro de la escena que le toca: agua y sachet, mezcla con el batidor, vaso listo, bombilla. */
const KEYS = [[0, 0], [3, 19], [3.3, 21], [4.8, 36], [5, 37], [5.75, 49], [6, 49]];
const frameAt = (p) => { let i = 1; while (i < KEYS.length - 1 && p > KEYS[i][0]) i++; const [a, x] = KEYS[i - 1], [b, y] = KEYS[i]; return x + (y - x) * clamp((p - a) / (b - a)); };
let shown = -1;
function loadFrames() {
  if (frames.length) return;
  for (let i = 0; i <= LAST; i++) {
    const im = new Image();
    im.onload = () => { shown = -1; if (calm) drawGlass(); };
    im.src = `assets/img/vaso/v${String(i).padStart(2, '0')}.webp`;
    frames.push(im);
  }
}
const ok = (im) => im && im.complete && im.naturalWidth;
function nearest(i) {
  for (let d = 0; d <= LAST; d++) { if (ok(frames[i - d])) return frames[i - d]; if (ok(frames[i + d])) return frames[i + d]; }
  return null;
}
/* El cuadro llena el espacio; si hay que recortar, se cuida el vaso, que está abajo a la derecha. */
function cover(W, H) {
  const s = Math.max(W / 720, H / 960), w = 720 * s, h = 960 * s;
  return [(W - w) * 0.9, (H - h) * 0.8, w, h];
}
function paint(im) {
  if (!im) return;
  const [x, y, w, h] = cover(cv.width, cv.height);
  cx.drawImage(im, x, y, w, h);
}
function sizeGlass() {
  const r = Math.min(2, devicePixelRatio || 1), W = Math.round(cv.clientWidth * r), H = Math.round(cv.clientHeight * r);
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; shown = -1; }
}
function drawGlass() {
  const r = sec.getBoundingClientRect(), p = clamp((62 - r.top) / (r.height - innerHeight + 62)) * N;
  const n = Math.min(N - 1, Math.floor(p)), k = p >= N ? 1 : p - n;
  caps.forEach((c, i) => { c.classList.toggle('on', i === n); c.setAttribute('aria-hidden', i !== n); });
  dots.forEach((d, i) => d.classList.toggle('on', i <= n));
  const f = Math.round(frameAt(p));
  if (f !== shown) { paint(nearest(f)); shown = f; }
  /* Cada ingrediente aparece sobre el envase, hace un arco y desaparece dentro del vaso. */
  const X = cv.offsetLeft, Y = cv.offsetTop, W = cv.clientWidth, H = cv.clientHeight, [ox, oy, w, h] = cover(W, H);
  drops.forEach((im, i) => {
    if (i !== n || n === N - 1) { im.style.opacity = 0; return; }
    const q = clamp(k / 0.8), size = im.clientWidth, x = X + ox + w * (0.36 + 0.39 * q) - size / 2, y = Y + oy + h * (0.36 - 0.5 * q + 0.76 * q * q) - size / 2;
    im.style.opacity = clamp(k * 10) * (1 - clamp((k - 0.62) / 0.2));
    im.style.transform = `translate(${x}px,${y}px) rotate(${q * 60}deg) scale(${1 - clamp((k - 0.5) / 0.32) * 0.6})`;
  });
}

let orbOn = true, glOn = false;
const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.target === orb) orbOn = e.isIntersecting; else glOn = e.isIntersecting; }));
seen.observe(orb); seen.observe(sec);
drawOrb(0); sizeGlass(); drawGlass();
new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); loadFrames(); } }, { rootMargin: '1200px' }).observe(sec);
if (calm) addEventListener('scroll', () => glOn && drawGlass(), { passive: true });
else (function loop(t) { if (orbOn) drawOrb(t); if (glOn) drawGlass(); requestAnimationFrame(loop); })(0);
addEventListener('resize', () => { drawOrb(0); sizeGlass(); drawGlass(); });

const once = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('on'); once.unobserve(e.target); } }), { threshold: 0.15 });
once.observe($('#bars'));

/* Videos: solo se cargan y se mueven cuando están a la vista. */
const vids = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting && !calm) { const q = e.target.play(); if (q) q.catch(() => { e.target.controls = true; }); } else e.target.pause();
}), { threshold: 0.4 });
$$('.vd figure').forEach((g) => {
  const v = g.querySelector('video'), marks = Array.from(g.querySelectorAll('.mk button'));
  const light = (now) => {
    let k = 0;
    marks.forEach((b, i) => { if (now >= Number(b.dataset.t) - 0.05) k = i; });
    marks.forEach((b, i) => { b.classList.toggle('on', i === k); b.setAttribute('aria-pressed', i === k); });
  };
  light(0);
  v.addEventListener('timeupdate', () => light(v.currentTime));
  marks.forEach((b) => b.addEventListener('click', () => {
    const go = () => { v.currentTime = Number(b.dataset.t) + 0.02; light(Number(b.dataset.t)); };
    if (v.readyState) go(); else { v.addEventListener('loadedmetadata', go, { once: true }); v.load(); }
    if (!calm) v.play().catch(() => {});
  }));
  vids.observe(v);
});

/* Opiniones en texto: seis a la vista, el resto al tocar el botón. */
const qt = $('#qt'), qm = $('#qm');
qm.addEventListener('click', () => {
  const on = qt.classList.toggle('todo');
  qm.setAttribute('aria-expanded', on); qm.textContent = on ? 'Ver menos' : 'Ver más opiniones';
  if (!on) qt.scrollIntoView({ block: 'nearest' });
});

/* Video de los doctores: se reproduce con sonido solo si lo piden. */
const dv = $('#dv');
$('#dp').addEventListener('click', () => { dv.parentElement.classList.add('on'); dv.controls = true; dv.focus(); dv.play().catch(() => {}); });
new IntersectionObserver((es) => { if (!es[0].isIntersecting) dv.pause(); }).observe(dv);

/* Packs y compra */
const price = window.FWP_CONFIG.products.renova.price;
const qty = () => Number($('[name=pack]:checked').value);
$$('[data-price]').forEach((e) => { e.textContent = fmt(price * Number(e.dataset.price)); });
function sync() {
  const q = qty();
  $('[data-buy]').textContent = `Comprar ${q} RVA+ por ${fmt(price * q)}`;
  $('[data-total]').textContent = fmt(price * q); $('[data-qty]').textContent = `${q} RVA+, envío gratis`;
}
$$('[name=pack]').forEach((r) => r.addEventListener('change', sync)); sync();
const buy = () => window.FWP_CHECKOUT && window.FWP_CHECKOUT.checkout([{ key: 'renova', qty: qty() }], { label: 'RENÖVA+ x' + qty() });
$('[data-buy]').addEventListener('click', buy); $('[data-buy-bar]').addEventListener('click', buy);

/* Barra fija: aparece al pasar la portada y se esconde cuando el botón de compra ya está a la vista. */
let past = false, near = false, packs = false, glass = false;
const bar = () => { const on = past && !near; $('#bar').classList.toggle('on', on); $('#bar').inert = !on; $('.wa').classList.toggle('up', on); const wa = past && !packs && !glass; $('.wa').classList.toggle('on', wa); $('.wa').inert = !wa; };
/* En el celular el botón de WhatsApp taparía el vaso. */
new IntersectionObserver((es) => { glass = es[0].isIntersecting && innerWidth < 820; bar(); }, { rootMargin: '-50% 0px -50% 0px' }).observe(sec);
new IntersectionObserver((es) => { packs = es[0].isIntersecting; bar(); }).observe($('.pl'));
new IntersectionObserver((es) => { past = !es[0].isIntersecting; bar(); }).observe($('.hero .buy'));
new IntersectionObserver((es) => { near = es[0].isIntersecting; bar(); }).observe($('[data-buy]'));

const vc = new IntersectionObserver((es) => {
  if (!es[0].isIntersecting) return; vc.disconnect();
  if (window.FWP_ANALYTICS) window.FWP_ANALYTICS.track('ViewContent', { content_name: 'RENÖVA+', content_ids: ['renova'], content_type: 'product', value: price, currency: 'CLP' }, { dedupeKey: 'view-renova' });
});
vc.observe(sec);
if (window.FWP_WHATSAPP) window.FWP_WHATSAPP.bindLinks();

/* Textos legales */
const modal = $('#legalModal');
const shut = () => { modal.classList.add('hidden'); document.body.style.overflow = ''; };
$$('[data-legal]').forEach((b) => b.addEventListener('click', () => {
  const d = b.dataset.legal === 'terminos' && window.FWP_TERMS ? { title: window.FWP_TERMS.title, content: window.FWP_TERMS.html } : LEGAL_DATA[b.dataset.legal];
  $('#legalModalTitle').textContent = d.title; $('#legalModalContent').innerHTML = d.content;
  modal.classList.remove('hidden'); document.body.style.overflow = 'hidden';
}));
$('[data-legal-close]').addEventListener('click', shut);
modal.addEventListener('click', (e) => { if (e.target === modal) shut(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') shut(); });
}());
