/* Plantillas de invitación IKI.
   Todo se dibuja en un canvas de 1080 x 1920. Para agregar una plantilla,
   copia una entrada de PLANTILLAS y cambia su función dibujar(). */
(() => {
const W = 1080, H = 1920, TAU = Math.PI * 2;
const IMG = {};
const F = {
  pop: 'Poppins', bask: '"Libre Baskerville"', dm: '"DM Serif Display"', corm: '"Cormorant Garamond"',
  shi: '"Shippori Mincho"', maru: '"Zen Maru Gothic"', jp: '"Shippori JP"'
};

/* ---------- carga ---------- */
async function cargar() {
  const imgs = Object.entries(window.IKI_ASSETS).map(async ([k, src]) => {
    const i = new Image(); i.src = src; await i.decode(); IMG[k] = i;
  });
  const fuentes = [
    ['400', F.pop], ['500', F.pop], ['600', F.pop], ['400', F.bask], ['italic 400', F.bask], ['400', F.dm],
    ['500', F.corm], ['italic 500', F.corm], ['600', F.shi], ['500', F.maru], ['900', F.maru]
  ].map(([p, f]) => document.fonts.load(`${p} 40px ${f}`, 'Añé'));
  fuentes.push(document.fonts.load(`800 40px ${F.jp}`, '祝'));
  await Promise.all([...imgs, ...fuentes]);
}

/* ---------- utilidades ---------- */
const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const cache = new Map();
const memo = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const rgba = (h, a) => `rgba(${rgb(h)},${a})`;
const azar = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* Arte de línea de IKI teñido de un color */
const tinte = (nombre, color) => memo(nombre + color, () => {
  const i = IMG[nombre], c = lienzo(i.width, i.height), x = c.getContext('2d');
  x.drawImage(i, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height);
  return c;
});
function arte(c, nombre, color, x, y, w, o = {}) {
  const i = tinte(nombre, color), h = w * i.height / i.width;
  c.save(); c.globalAlpha *= o.a ?? 1; c.translate(x + w / 2, y + h / 2); c.rotate(o.rot || 0); c.scale(o.fx ? -1 : 1, o.fy ? -1 : 1);
  c.drawImage(i, -w / 2, -h / 2, w, h); c.restore();
}
const logo = (c, color, x, y, w) => arte(c, 'logo', color, x, y, w);

/* Fondo ilustrado del aniversario, recoloreado conservando luces y textura */
const fondoIlustrado = (oscuro, claro, original) => memo('fi' + oscuro + claro, () => {
  const i = IMG.rojo; if (original) return i;
  const c = lienzo(i.width, i.height), x = c.getContext('2d'); x.drawImage(i, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height), p = d.data, A = rgb(oscuro), B = rgb(claro);
  for (let k = 0; k < p.length; k += 4) {
    const t = Math.min(1, Math.max(0, (p[k + 1] - 14) / 200)), s = Math.min(1.45, p[k] / 142) * (1 - t) + t;
    for (let j = 0; j < 3; j++) p[k + j] = (A[j] * (1 - t) + B[j] * t) * s;
  }
  x.putImageData(d, 0, 0); return c;
});

/* Textura de papel washi */
const papel = () => memo('papel', () => {
  const n = 540, c = lienzo(n, n), x = c.getContext('2d'), r = azar(7), d = x.createImageData(n, n);
  for (let k = 0; k < d.data.length; k += 4) { const v = r() < .5 ? 0 : 255; d.data[k] = d.data[k + 1] = d.data[k + 2] = v; d.data[k + 3] = r() * 13; }
  x.putImageData(d, 0, 0);
  for (let k = 0; k < 90; k++) {
    const a = r() * n, b = r() * n; x.strokeStyle = r() < .5 ? 'rgba(255,255,255,.16)' : 'rgba(90,60,30,.07)'; x.lineWidth = .8;
    x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + r() * 50 - 25, b + r() * 50 - 25, a + r() * 80 - 40, b + r() * 80 - 40); x.stroke();
  }
  return c;
});
function base(c, color) { c.fillStyle = color; c.fillRect(0, 0, W, H); }
function textura(c) { c.save(); c.fillStyle = c.createPattern(papel(), 'repeat'); c.fillRect(0, 0, W, H); c.restore(); }

function petalo(c, x, y, s, rot, color, a = 1) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.globalAlpha *= a; c.fillStyle = color;
  c.beginPath(); c.moveTo(0, 1); c.bezierCurveTo(-.95, .35, -.8, -.75, -.22, -1); c.lineTo(0, -.76); c.lineTo(.22, -1); c.bezierCurveTo(.8, -.75, .95, .35, 0, 1); c.fill(); c.restore();
}
function lluvia(c, semilla, n, color, zona, a = .8) {
  const r = azar(semilla);
  for (let k = 0; k < n; k++) petalo(c, zona[0] + r() * zona[2], zona[1] + r() * zona[3], 9 + r() * 11, r() * TAU, color, a * (.5 + r() * .5));
}
function flor(c, x, y, r, color, centro) {
  for (let k = 0; k < 5; k++) { const a = k * TAU / 5; petalo(c, x + Math.sin(a) * r * .55, y - Math.cos(a) * r * .55, r * .52, a, color); }
  c.fillStyle = centro; c.beginPath(); c.arc(x, y, r * .17, 0, TAU); c.fill();
}
/* Seigaiha: olas japonesas */
function olas(c, x0, y0, w, h, R, linea, relleno, lw = 4) {
  c.save(); c.lineWidth = lw; c.strokeStyle = linea;
  for (let f = 0, y = y0 + R; y < y0 + h + R; y += R / 2, f++)
    for (let x = x0 + (f % 2 ? R : 0) - R; x < x0 + w + R; x += R * 2) {
      c.fillStyle = relleno; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill();
      for (const k of [.94, .7, .46, .22]) { c.beginPath(); c.arc(x, y, R * k, Math.PI, TAU); c.stroke(); }
    }
  c.restore();
}
const caja = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };

/* Foto con recorte: encuadra según zoom y desplazamiento; sin foto dibuja 祝 */
function foto(c, d, b, ruta, vacio) {
  c.save(); ruta(c); c.clip();
  c.fillStyle = vacio.fondo; c.fillRect(b.x - 20, b.y - 20, b.w + 40, b.h + 40);
  if (d.foto) {
    const e = encuadre(d, b); c.imageSmoothingQuality = 'high'; c.drawImage(d.foto, e.x, e.y, e.w, e.h);
  } else {
    const cx = b.x + b.w / 2, cy = b.y + (vacio.cy ?? .5) * b.h, m = Math.min(b.w, b.h);
    c.save(); c.globalAlpha = .5; c.strokeStyle = vacio.tinta; c.lineWidth = 3;
    c.beginPath(); c.arc(cx, cy, m * .33, 0, TAU); c.stroke(); c.restore();
    c.fillStyle = vacio.tinta; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${m * .36}px ${F.jp}`; c.fillText('祝', cx, cy);
  }
  c.restore();
}
function encuadre(d, b) {
  const iw = d.foto.width, ih = d.foto.height, s = Math.max(b.w / iw, b.h / ih) * d.zoom, w = iw * s, h = ih * s;
  return { x: b.x - (w - b.w) * d.px, y: b.y - (h - b.h) * d.py, w, h };
}

/* ---------- texto ---------- */
const fuente = (o, s) => `${o.it ? 'italic ' : ''}${o.p || 400} ${s}px ${o.f}`;
function ancho(c, t, tr) { return c.measureText(t).width + tr * Math.max(0, [...t].length - 1); }
function linea(c, t, x, y, al, tr) {
  c.textBaseline = 'alphabetic';
  if (!tr) { c.textAlign = al === 'c' ? 'center' : 'left'; c.fillText(t, x, y); return; }
  c.textAlign = 'left'; let q = al === 'c' ? x - ancho(c, t, tr) / 2 : x;
  for (const ch of t) { c.fillText(ch, q, y); q += c.measureText(ch).width + tr; }
}
function partir(c, t, max, tr) {
  const out = []; let l = '';
  for (const p of t.split(/\s+/)) { const n = l ? l + ' ' + p : p; if (l && ancho(c, n, tr) > max) { out.push(l); l = p; } else l = n; }
  if (l) out.push(l); return out;
}
/* Bloque de texto que se ajusta solo: baja de tamaño y usa más líneas si hace falta */
function T(t, o) {
  return c => {
    t = (t || '').trim(); if (!t) return null;
    if (o.may) t = t.toLocaleUpperCase('es');
    const max = o.w, tr = s => (o.tr || 0) * s, N = o.n || 1; let mejor = null;
    for (let s = o.s; s >= 14 && !mejor; s -= 2) {
      c.font = fuente(o, s); const ls = partir(c, t, max, tr(s));
      const cabe = ls.every(l => ancho(c, l, tr(s)) <= max);
      if (cabe && ls.length <= N && (ls.length === 1 || s <= (o.s2 || o.s))) {
        // evita una palabra suelta en la última línea
        if (ls.length > 1) for (let m = max * .5; m < max; m += max * .04) { const e = partir(c, t, m, tr(s)); if (e.length === ls.length && e.every(l => ancho(c, l, tr(s)) <= max)) { mejor = { s, ls: e }; break; } }
        mejor = mejor || { s, ls };
      }
    }
    if (!mejor) { c.font = fuente(o, 14); mejor = { s: 14, ls: partir(c, t, max, tr(14)) }; }
    const { s, ls } = mejor, lh = s * (o.lh || 1.2);
    return { h: lh * ls.length, g: o.g || 0, d(c, al) { c.font = fuente(o, s); c.fillStyle = o.c; ls.forEach((l, i) => linea(c, l, 0, lh * i + lh / 2 + s * .35, al, tr(s))); } };
  };
}
/* Apila bloques dentro de una zona; si no caben, encoge el conjunto */
function pila(c, x, y0, y1, al, bloques, va = .5) {
  const bs = bloques.map(b => b && b(c)).filter(Boolean); if (!bs.length) return;
  const tot = bs.reduce((s, b, i) => s + b.h + (i < bs.length - 1 ? b.g : 0), 0), k = Math.min(1, (y1 - y0) / tot);
  c.save(); c.translate(x, y0 + (y1 - y0 - tot * k) * va); c.scale(k, k);
  for (const b of bs) { b.d(c, al); c.translate(0, b.h + b.g); }
  c.restore();
}
const regla = (w, color, g = 24) => () => ({ h: 14, g, d(c, al) {
  const x = al === 'c' ? 0 : w / 2; c.strokeStyle = c.fillStyle = color; c.lineWidth = 2;
  c.beginPath(); c.moveTo(x - w / 2, 7); c.lineTo(x - 16, 7); c.moveTo(x + 16, 7); c.lineTo(x + w / 2, 7); c.stroke();
  c.beginPath(); c.arc(x, 7, 5, 0, TAU); c.fill(); } });

/* Fecha en tres columnas: día | número | mes */
const fecha = (d, o) => () => ({ h: o.s * 1.02, g: o.g || 20, d(c) {
  const s = o.s, m = s * .82, col = o.col || 250; c.fillStyle = o.c;
  c.font = fuente({ f: o.f, p: o.p }, s); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(d.num, 0, m);
  c.fillStyle = o.c2 || o.c; const o2 = { f: o.f2 || F.pop, p: 500, may: 1, w: col - 40, s: o.s * .27, tr: .08, c: c.fillStyle };
  for (const [t, x] of [[d.dia, -1], [d.mes, 1]]) { c.save(); c.translate(x * (s * .74 + col / 2), s * .53 - o2.s * .6); T(t, o2)(c).d(c, 'c'); c.restore(); }
  c.strokeStyle = o.linea || o.c2 || o.c; c.lineWidth = 2;
  for (const x of [-1, 1]) { c.beginPath(); c.moveTo(x * s * .7, s * .16); c.lineTo(x * s * .7, s * .86); c.stroke(); }
} });

const lugarT = d => [d.lugar, d.ubicacion].filter(Boolean).join(', ');
const extra = (d, o) => [
  d.invitados && T(d.invitados, { ...o, n: 2 }),
  d.confirma && T('Confirma tu asistencia: ' + d.confirma, { ...o, n: 2 })
];
const para = (d, o) => d.para && T('Para ' + d.para, { n: 2, ...o });
const sello = (c, x, y, s, fondo, tinta, k = '祝') => { c.save(); c.translate(x, y); c.rotate(-.05); caja(c, -s / 2, -s / 2, s, s, s * .14); c.fillStyle = fondo; c.fill(); c.fillStyle = tinta; c.font = `800 ${s * .7}px ${F.jp}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(k, 0, s * .03); c.restore(); };
function vertical(c, t, x, y, s, color, paso = 1.16) { c.fillStyle = color; c.font = `800 ${s}px ${F.jp}`; c.textAlign = 'center'; c.textBaseline = 'middle'; [...t].forEach((k, i) => c.fillText(k, x, y + i * s * paso)); }

/* ---------- plantillas ---------- */
const circulo = b => c => { c.beginPath(); c.arc(b.x + b.w / 2, b.y + b.h / 2, b.w / 2, 0, TAU); };

const sakura = {
  id: 'sakura', nombre: 'Sakura', foto: { x: 330, y: 215, w: 420, h: 420 },
  colores: [
    { n: 'Rojo IKI', a: '#8e0000', b: '#f8dfbd', orig: true }, { n: 'Noche', a: '#26344f', b: '#f3e3c6' },
    { n: 'Carbón', a: '#383633', b: '#e6d6bd' }, { n: 'Terracota', a: '#94573d', b: '#fbe9d2' }
  ],
  dibujar(c, d, p) {
    const i = fondoIlustrado(p.a, p.b, p.orig), k = W / i.width, corte = 900, baja = 140;
    c.drawImage(i, 0, 0, W, i.height * k);
    // baja la pagoda para dar aire al texto y funde la unión
    const t = memo('sk' + p.a, () => { const t = lienzo(W, H), x = t.getContext('2d'); x.drawImage(i, 0, baja, W, i.height * k); x.globalCompositeOperation = 'destination-in'; const g = x.createLinearGradient(0, corte, 0, corte + 220); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, W, H); return t; });
    c.drawImage(t, 0, 0);
    const b = this.foto; c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 40; c.shadowOffsetY = 14; c.fillStyle = p.b;
    c.beginPath(); c.arc(540, 425, 224, 0, TAU); c.fill(); c.restore();
    foto(c, d, b, circulo(b), { fondo: p.a, tinta: p.b });
    c.strokeStyle = rgba(p.b, .55); c.lineWidth = 2; c.beginPath(); c.arc(540, 425, 238, 0, TAU); c.stroke();
    flor(c, 372, 585, 52, p.b, p.a); flor(c, 432, 640, 32, p.b, p.a); lluvia(c, 4, 4, p.b, [40, 660, 70, 640], .55); lluvia(c, 9, 4, p.b, [970, 640, 70, 640], .55);
    pila(c, 540, 680, 1335, 'c', [
      para(d, { f: F.bask, it: 1, s: 34, w: 800, c: p.b, g: 12 }),
      T(d.intro + ' ' + d.evento, { f: F.bask, s: 36, w: 860, c: p.b, g: 6, n: 2 }),
      T(d.nombre, { f: F.dm, s: 158, s2: 122, w: 900, n: 2, lh: 1.04, c: p.b, g: 12 }),
      T(d.anios, { f: F.bask, it: 1, s: 42, w: 800, c: p.b, g: 22 }),
      fecha(d, { f: F.dm, s: 118, c: p.b, g: 14 }),
      T(d.hora, { f: F.pop, p: 500, s: 38, w: 800, c: p.b, g: 12 }),
      T(lugarT(d), { f: F.pop, s: 29, w: 800, n: 2, lh: 1.35, c: p.b, g: 6 }),
      ...extra(d, { f: F.pop, s: 27, w: 800, c: p.b, lh: 1.4, g: 2 }),
      T(d.mensaje, { f: F.bask, it: 1, s: 28, w: 780, n: 2, lh: 1.4, c: p.b })
    ]);
    logo(c, p.b, 440, 1372, 200);
  }
};

const washi = {
  id: 'washi', nombre: 'Washi', foto: { x: 270, y: 150, w: 540, h: 700 },
  colores: [
    { n: 'Borgoña', a: '#7c1f1f', b: '#f3e4cc' }, { n: 'Oliva IKI', a: '#6b6049', b: '#e9dcc8' },
    { n: 'Índigo', a: '#27406b', b: '#eee9dd' }, { n: 'Rosa', a: '#b0415a', b: '#fbe7e4' }
  ],
  dibujar(c, d, p) {
    base(c, p.b); textura(c);
    arte(c, 'pagoda', p.a, 0, 1218, W, { a: .2 });
    const b = this.foto, arco = k => c => { c.beginPath(); const r = b.w / 2 + k; c.moveTo(b.x - k, b.y + b.h + k); c.lineTo(b.x - k, b.y + b.w / 2); c.arc(b.x + b.w / 2, b.y + b.w / 2, r, Math.PI, 0); c.lineTo(b.x + b.w + k, b.y + b.h + k); c.closePath(); };
    foto(c, d, b, arco(0), { fondo: p.a, tinta: p.b });
    c.strokeStyle = p.a; c.lineWidth = 3; arco(18)(c); c.stroke();
    arte(c, 'rama2', p.a, -30, -14, 620); 
    vertical(c, d.jp, 930, 300, 62, p.a); sello(c, 930, 330 + [...d.jp].length * 72, 74, p.a, p.b);
    logo(c, p.a, 455, 1775, 170);
    pila(c, 540, 905, 1735, 'c', [
      para(d, { f: F.bask, it: 1, s: 34, w: 860, c: p.a, g: 12 }),
      T(d.intro + ' ' + d.evento, { f: F.bask, s: 38, w: 900, n: 2, c: p.a, g: 4 }),
      T(d.nombre, { f: F.bask, it: 1, s: 140, s2: 112, w: 920, n: 2, lh: 1.16, c: p.a, g: 4 }),
      T(d.anios, { f: F.bask, s: 42, w: 800, c: p.a, g: 22 }),
      regla(420, p.a, 22),
      fecha(d, { f: F.bask, s: 112, c: p.a, g: 18 }),
      T(d.hora, { f: F.pop, p: 500, s: 40, w: 800, c: p.a, g: 12 }),
      T(lugarT(d), { f: F.pop, s: 31, w: 860, n: 2, lh: 1.35, c: p.a, g: 6 }),
      ...extra(d, { f: F.pop, s: 29, w: 860, c: p.a, lh: 1.4, g: 2 }),
      T(d.mensaje, { f: F.bask, it: 1, s: 30, w: 820, n: 2, lh: 1.4, c: p.a })
    ]);
  }
};

function nube(c, x, y, w, color) { // kumo: nube de bandas
  c.fillStyle = color; for (const [dx, dy, k] of [[.16, 0, .5], [0, 1, .82], [.24, 2, .76]]) { caja(c, x + dx * w, y + dy * 40, k * w, 42, 21); c.fill(); }
}
const luna = {
  id: 'luna', nombre: 'Luna', foto: { x: 190, y: 130, w: 800, h: 800 },
  colores: [
    { n: 'Carbón IKI', a: '#2c2b2a', a2: '#474441', b: '#dbccb7', k: '#b8745a' }, { n: 'Medianoche', a: '#131f3a', a2: '#2b3f68', b: '#f0e2c4', k: '#c24b46' },
    { n: 'Ciruela', a: '#38152a', a2: '#66304c', b: '#f6dcd2', k: '#d0607a' }, { n: 'Bosque', a: '#16302a', a2: '#2f5447', b: '#ecdfc2', k: '#c06043' }
  ],
  dibujar(c, d, p) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, p.a); g.addColorStop(.55, p.a2); g.addColorStop(1, p.a); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const r = azar(21); for (let k = 0; k < 70; k++) { c.fillStyle = rgba(p.b, .15 + r() * .6); c.beginPath(); c.arc(r() * W, r() * 1000, .8 + r() * 2, 0, TAU); c.fill(); }
    const h = c.createRadialGradient(590, 530, 380, 590, 530, 640); h.addColorStop(0, rgba(p.b, .38)); h.addColorStop(1, rgba(p.b, 0)); c.fillStyle = h; c.fillRect(0, 0, W, 1250);
    textura(c); arte(c, 'pagoda', p.b, 60, 1240, 1080, { a: .13 });
    const b = this.foto; c.fillStyle = p.b; c.beginPath(); c.arc(590, 530, 412, 0, TAU); c.fill();
    foto(c, d, b, circulo(b), { fondo: p.b, tinta: p.k });
    nube(c, -90, 800, 430, p.a2); nube(c, 760, 770, 440, p.a2);
    arte(c, 'rama2', p.b, 540, -12, 560, { fx: 1 });
    logo(c, p.b, 72, 84, 190); lluvia(c, 12, 5, p.b, [1005, 960, 50, 330], .5);
    const L = { f: F.pop, s: 32, w: 900, n: 2, lh: 1.4, c: p.b, g: 4 };
    pila(c, 84, 985, 1835, 'l', [
      para(d, { f: F.corm, it: 1, s: 46, w: 900, c: p.b, g: 6 }),
      T(d.intro + ' ' + d.evento, { f: F.corm, s: 50, w: 910, n: 2, c: p.b, g: 0 }),
      T(d.nombre, { f: F.corm, it: 1, s: 190, s2: 150, w: 910, n: 2, lh: .98, c: p.b, g: 14 }),
      T(d.anios, { f: F.corm, s: 54, w: 800, c: p.b, g: 24 }),
      () => ({ h: 2, g: 28, d(c) { c.fillStyle = rgba(p.b, .55); c.fillRect(0, 0, 912, 2); } }),
      T(d.larga, { f: F.corm, s: 72, w: 910, lh: 1.1, c: p.b, g: 4 }),
      T(d.hora, { f: F.corm, s: 56, w: 910, c: p.b, g: 16 }),
      T(lugarT(d), L), ...extra(d, L), T(d.mensaje, { ...L, f: F.corm, it: 1, s: 38 })
    ], 0.35);
  }
};

const mar = {
  id: 'olas', nombre: 'Olas', foto: { x: 0, y: 0, w: 1080, h: 960 },
  colores: [
    { n: 'Terracota IKI', a: '#a97b61', x: '#8c573f', b: '#f4eadb', t: '#4a332a', s: '#dbccb7' }, { n: 'Índigo', a: '#24467a', b: '#f2ede2', t: '#1c2f52', s: '#d9584a' },
    { n: 'Rojo', a: '#a8261f', b: '#faeee0', t: '#5d1512', s: '#f2c9a5' }, { n: 'Oliva IKI', a: '#80745c', b: '#efe6d8', t: '#3d3d3d', s: '#dbccb7' }
  ],
  dibujar(c, d, p) {
    base(c, p.b);
    const b = this.foto;
    if (d.foto) foto(c, d, b, c => { c.beginPath(); c.rect(0, 0, 1080, 960); }, { fondo: p.s, tinta: p.a });
    else { c.fillStyle = p.s; c.fillRect(0, 0, W, 960); c.fillStyle = p.a; c.beginPath(); c.arc(540, 480, 300, 0, TAU); c.fill(); c.fillStyle = p.b; c.font = `800 300px ${F.jp}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('祝', 540, 490); nube(c, -60, 200, 420, p.b); nube(c, 760, 330, 460, p.b); }
    // olas que suben hacia los lados y abrazan la foto
    c.save(); c.beginPath(); c.moveTo(0, 700); c.bezierCurveTo(170, 700, 220, 880, 540, 880); c.bezierCurveTo(860, 880, 910, 700, 1080, 700); c.lineTo(1080, 1100); c.lineTo(0, 1100); c.clip();
    olas(c, 0, 690, W, 420, 90, p.b, p.a, 5); c.restore();
    c.strokeStyle = p.b; c.lineWidth = 12; c.beginPath(); c.moveTo(-10, 700); c.bezierCurveTo(170, 700, 220, 880, 540, 880); c.bezierCurveTo(860, 880, 910, 700, 1090, 700); c.stroke();
    c.fillStyle = p.b; c.beginPath(); c.moveTo(0, 1130); c.bezierCurveTo(120, 1130, 190, 975, 540, 975); c.bezierCurveTo(890, 975, 960, 1130, 1080, 1130); c.lineTo(1080, 1920); c.lineTo(0, 1920); c.fill();
    pila(c, 540, 1030, 1715, 'c', [
      para(d, { f: F.shi, p: 600, s: 34, w: 560, c: p.t, g: 8 }),
      T(d.intro + ' ' + d.evento, { f: F.shi, p: 600, s: 38, w: 620, n: 2, c: p.t, g: 2 }),
      T(d.nombre, { f: F.shi, p: 600, s: 150, s2: 112, w: 930, n: 2, lh: 1.12, c: p.x || p.a, g: 2 }),
      T(d.anios, { f: F.shi, p: 600, s: 44, w: 800, c: p.t, g: 18 }),
      fecha(d, { f: F.shi, p: 600, s: 122, c: p.x || p.a, c2: p.t, linea: p.a, g: 12 }),
      T(d.hora, { f: F.pop, p: 600, s: 40, w: 800, c: p.t, g: 12 }),
      T(lugarT(d), { f: F.pop, s: 31, w: 900, n: 2, lh: 1.35, c: p.t, g: 6 }),
      ...extra(d, { f: F.pop, s: 29, w: 900, c: p.t, lh: 1.4, g: 2 }),
      T(d.mensaje, { f: F.shi, p: 600, s: 30, w: 860, n: 2, lh: 1.4, c: p.t })
    ]);
    c.save(); c.beginPath(); c.rect(0, 1850, W, 70); c.clip(); olas(c, 0, 1850, W, 90, 60, p.b, p.a, 3); c.restore();
    logo(c, p.a, 450, 1732, 180); textura(c);
  }
};

/* Personajes kawaii */
const cara = (c, x, y, s, t = '#4a2c2a') => {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = t;
  for (const k of [-1, 1]) { c.beginPath(); c.ellipse(k * 26, 0, 7, 9, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(k * 26 + 2.5, -3, 2.8, 0, TAU); c.fill(); c.fillStyle = 'rgba(244,120,120,.55)'; c.beginPath(); c.ellipse(k * 44, 13, 11, 7, 0, 0, TAU); c.fill(); c.fillStyle = t; }
  c.strokeStyle = t; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.arc(-6, 7, 6, 0, Math.PI); c.stroke(); c.beginPath(); c.arc(6, 7, 6, 0, Math.PI); c.stroke(); c.restore();
};
const NORI = '#33403a', ARROZ = '#fffdf7';
const bichos = {
  salmon(c) { // nigiri de salmón
    c.fillStyle = ARROZ; caja(c, -105, -20, 210, 105, 48); c.fill();
    c.fillStyle = '#ff8f6b'; c.beginPath(); c.moveTo(-122, 12); c.bezierCurveTo(-128, -75, -50, -98, 10, -92); c.bezierCurveTo(90, -88, 132, -50, 122, 14); c.bezierCurveTo(80, -6, -70, -8, -122, 12); c.fill();
    c.strokeStyle = '#ffd3bf'; c.lineWidth = 9; c.lineCap = 'round'; for (const x of [-70, -20, 30, 78]) { c.beginPath(); c.moveTo(x, -20); c.quadraticCurveTo(x + 6, -50, x + 26, -70); c.stroke(); }
    cara(c, 0, 32, 1);
  },
  maki(c) {
    c.fillStyle = NORI; c.beginPath(); c.arc(0, 0, 92, 0, TAU); c.fill(); c.fillStyle = ARROZ; c.beginPath(); c.arc(0, 0, 76, 0, TAU); c.fill();
    c.fillStyle = '#ff8f6b'; c.beginPath(); c.arc(-16, -36, 21, 0, TAU); c.fill(); c.fillStyle = '#9cc47c'; c.beginPath(); c.arc(20, -38, 19, 0, TAU); c.fill();
    cara(c, 0, 16, .95);
  },
  onigiri(c) {
    c.fillStyle = ARROZ; c.beginPath(); c.moveTo(-24, -100); c.quadraticCurveTo(0, -128, 24, -100); c.lineTo(108, 50); c.quadraticCurveTo(122, 88, 82, 90); c.lineTo(-82, 90); c.quadraticCurveTo(-122, 88, -108, 50); c.closePath(); c.fill();
    c.fillStyle = NORI; caja(c, -44, 34, 88, 57, [10, 10, 0, 0]); c.fill(); cara(c, 0, 0, 1);
  },
  ebi(c) { // nigiri de camarón
    c.fillStyle = '#ff7257'; for (const k of [-1, 1]) { c.save(); c.translate(116, -40); c.rotate(.7 * k + .1); c.beginPath(); c.ellipse(22, 0, 30, 14, 0, 0, TAU); c.fill(); c.restore(); }
    c.fillStyle = ARROZ; caja(c, -100, -20, 200, 105, 48); c.fill();
    c.fillStyle = '#ffb59c'; c.beginPath(); c.moveTo(-118, 10); c.bezierCurveTo(-120, -80, -30, -92, 20, -86); c.bezierCurveTo(90, -80, 124, -56, 116, 6); c.bezierCurveTo(70, -8, -70, -8, -118, 10); c.fill();
    c.strokeStyle = '#ff7257'; c.lineWidth = 11; c.lineCap = 'round'; for (const x of [-74, -26, 24, 72]) { c.beginPath(); c.moveTo(x, -16); c.quadraticCurveTo(x - 6, -46, x + 6, -74); c.stroke(); }
    cara(c, 0, 32, 1);
  },
  tamago(c) {
    c.fillStyle = ARROZ; caja(c, -98, -14, 196, 98, 44); c.fill(); c.fillStyle = '#ffd561'; caja(c, -110, -82, 220, 84, 26); c.fill();
    c.fillStyle = NORI; c.fillRect(-17, -82, 34, 84); cara(c, 0, 36, 1);
  }
};
const bicho = (c, n, x, y, s, r = 0) => { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = 'rgba(70,30,20,.13)'; c.beginPath(); c.ellipse(0, 92, 108, 15, 0, 0, TAU); c.fill(); c.rotate(r); bichos[n](c); c.restore(); };
const kawaii = {
  id: 'kawaii', nombre: 'Kawaii', foto: { x: 300, y: 235, w: 480, h: 480 },
  colores: [
    { n: 'Rosa', a: '#d64f6d', b: '#ffdfe2', r: '#ffd0d5', s: '#f59bab', t: '#7a2b3d' }, { n: 'Matcha', a: '#5f8a4c', b: '#e6f0d6', r: '#d9e8c3', s: '#a9c98b', t: '#36502b' },
    { n: 'Yuzu', a: '#dd7a24', b: '#fff0c4', r: '#ffe6a3', s: '#ffc65c', t: '#7a4312' }, { n: 'Cielo', a: '#3f7fb5', b: '#dceef8', r: '#cbe4f3', s: '#93c3e2', t: '#234a6b' }
  ],
  dibujar(c, d, p) {
    base(c, p.b); c.fillStyle = p.r; for (let k = 0; k < 16; k++) { const a = k * TAU / 16; c.beginPath(); c.moveTo(540, 475); c.arc(540, 475, 1700, a, a + TAU / 32); c.fill(); }
    // marco en forma de flor
    const fl = (R, r) => { c.beginPath(); for (let k = 0; k < 12; k++) { const a = k * TAU / 12; c.moveTo(540, 475); c.arc(540 + Math.cos(a) * R, 475 + Math.sin(a) * R, r, 0, TAU); } c.fill(); };
    c.fillStyle = p.s; fl(252, 76); c.fillStyle = '#fff'; fl(236, 70); c.beginPath(); c.arc(540, 475, 262, 0, TAU); c.fill();
    foto(c, d, this.foto, circulo(this.foto), { fondo: p.b, tinta: p.a });
    logo(c, p.a, 445, 42, 190);
    for (const [x, y, r] of [[120, 160, 46], [960, 200, 54], [90, 700, 34], [1000, 690, 38], [210, 60, 24]]) flor(c, x, y, r, p.s, '#fff');
    bicho(c, 'maki', 215, 690, .92, -.12); bicho(c, 'onigiri', 878, 690, .92, .1);
    pila(c, 540, 835, 1610, 'c', [
      para(d, { f: F.maru, p: 900, s: 38, w: 860, c: p.a, g: 8 }),
      T(d.intro + ' ' + d.evento, { f: F.maru, p: 900, s: 42, w: 940, n: 2, c: p.t, g: 0 }),
      T(d.nombre, { f: F.maru, p: 900, s: 168, s2: 124, w: 940, n: 2, lh: 1.08, c: p.a, g: 8 }),
      d.anios && (c => { const s = 46; c.font = `900 ${s}px ${F.maru}`; const w = c.measureText(d.anios).width + 80; return { h: 80, g: 26, d(c) { c.fillStyle = p.a; caja(c, -w / 2, 0, w, 80, 40); c.fill(); c.fillStyle = '#fff'; c.font = `900 ${s}px ${F.maru}`; linea(c, d.anios, 0, 56, 'c', 0); } }; }),
      fecha(d, { f: F.maru, f2: F.maru, p: 900, s: 128, c: p.a, c2: p.t, linea: p.s, g: 10 }),
      T(d.hora, { f: F.maru, p: 900, s: 46, w: 800, c: p.t, g: 10 }),
      T(lugarT(d), { f: F.maru, p: 500, s: 33, w: 900, n: 2, lh: 1.35, c: p.t, g: 6 }),
      ...extra(d, { f: F.maru, p: 500, s: 31, w: 900, c: p.t, lh: 1.4, g: 2 }),
      T(d.mensaje, { f: F.maru, p: 900, s: 32, w: 860, n: 2, lh: 1.35, c: p.a })
    ]);
    c.fillStyle = p.s; c.beginPath(); c.moveTo(0, 1790); c.quadraticCurveTo(540, 1720, 1080, 1790); c.lineTo(1080, 1920); c.lineTo(0, 1920); c.fill();
    bicho(c, 'salmon', 235, 1735, 1.12, -.03); bicho(c, 'tamago', 540, 1725, 1.02); bicho(c, 'ebi', 840, 1735, 1.1, .03);
  }
};

function farol(c, x, y, s, p) {
  c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = p.m; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -400); c.lineTo(0, -118); c.stroke();
  const g = c.createRadialGradient(0, 10, 10, 0, 0, 125); g.addColorStop(0, p.l1); g.addColorStop(1, p.l2); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 92, 112, 0, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(60,20,10,.22)'; c.lineWidth = 3; for (let k = -3; k <= 3; k++) { const yy = k * 28, rx = 92 * Math.sqrt(1 - (yy / 112) ** 2); c.beginPath(); c.ellipse(0, yy - 6, rx, 9, 0, 0, Math.PI); c.stroke(); }
  c.fillStyle = p.m; caja(c, -42, -122, 84, 22, 6); c.fill(); caja(c, -42, 100, 84, 22, 6); c.fill(); c.strokeStyle = p.a; c.lineWidth = 4; for (const k of [-10, 0, 10]) { c.beginPath(); c.moveTo(k, 122); c.lineTo(k * 1.2, 178); c.stroke(); }
  c.fillStyle = '#fff8ea'; c.font = `800 92px ${F.jp}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('祝', 0, 4); c.restore();
}
const noren = {
  id: 'noren', nombre: 'Noren', foto: { x: 305, y: 455, w: 470, h: 400 },
  colores: [
    { n: 'Rojo', a: '#9e1c1c', b: '#f5e7d0', m: '#4b2f22', l1: '#ff8a4c', l2: '#c92f1f' }, { n: 'Índigo', a: '#22395f', b: '#f1eadb', m: '#4b382a', l1: '#f58a55', l2: '#bf3a2b' },
    { n: 'Oliva IKI', a: '#6f644e', b: '#eee3d1', m: '#4a3a2c', l1: '#dba07c', l2: '#a96247' }, { n: 'Carbón', a: '#3d3d3d', b: '#e8dccb', m: '#2b2523', l1: '#e59a6a', l2: '#a8482f' }
  ],
  dibujar(c, d, p) {
    base(c, p.b); textura(c);
    c.save(); c.globalAlpha = .1; olas(c, 0, 1560, W, 400, 90, p.a, p.b, 4); c.restore();
    farol(c, 150, 560, 1, p); farol(c, 930, 560, 1, p);
    // cortina noren
    const paños = 4, w = 1000 / paños;
    for (let k = 0; k < paños; k++) {
      const x = 40 + k * w; c.save(); c.shadowColor = 'rgba(40,20,10,.28)'; c.shadowBlur = 18; c.shadowOffsetY = 8; c.fillStyle = p.a;
      c.beginPath(); c.moveTo(x + 2, 66); c.lineTo(x + w - 2, 66); c.lineTo(x + w - 7, 330); c.quadraticCurveTo(x + w / 2, 342, x + 7, 330); c.closePath(); c.fill(); c.restore();
      const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, 'rgba(0,0,0,.2)'); g.addColorStop(.3, 'rgba(255,255,255,.07)'); g.addColorStop(.65, 'rgba(0,0,0,.08)'); g.addColorStop(1, 'rgba(0,0,0,.2)'); c.fillStyle = g; c.fillRect(x + 7, 66, w - 14, 266);
    }
    const g = c.createLinearGradient(0, 40, 0, 78); g.addColorStop(0, '#a87a56'); g.addColorStop(1, p.m); c.fillStyle = g; caja(c, -20, 42, 1120, 34, 0); c.fill();
    logo(c, p.b, 405, 116, 270);
    // ema: tablilla de los deseos con la foto
    const e = k => c => { c.beginPath(); c.moveTo(540, 398 - k * 1.2); c.lineTo(790 + k, 500 - k * .5); c.lineTo(775 + k, 870 + k); c.lineTo(305 - k, 870 + k); c.lineTo(290 - k, 500 - k * .5); c.closePath(); };
    c.strokeStyle = p.l2; c.lineWidth = 9; c.beginPath(); c.moveTo(540, 385); c.lineTo(500, 325); c.moveTo(540, 385); c.lineTo(580, 325); c.stroke();
    c.save(); c.shadowColor = 'rgba(50,25,10,.4)'; c.shadowBlur = 34; c.shadowOffsetY = 16; const m = c.createLinearGradient(290, 0, 790, 0); m.addColorStop(0, '#d9a871'); m.addColorStop(.5, '#e9c190'); m.addColorStop(1, '#d3a068'); c.fillStyle = m; e(26)(c); c.fill(); c.restore();
    c.strokeStyle = 'rgba(120,70,30,.5)'; c.lineWidth = 3; e(26)(c); c.stroke();
    foto(c, d, { x: 290, y: 398, w: 500, h: 472 }, e(0), { fondo: p.b, tinta: p.a, cy: .57 });
    c.fillStyle = p.l2; c.beginPath(); c.arc(540, 385, 10, 0, TAU); c.fill();
    pila(c, 540, 945, 1815, 'c', [
      para(d, { f: F.shi, p: 600, s: 38, w: 860, c: p.a, g: 10 }),
      T(d.intro + ' ' + d.evento, { f: F.shi, p: 600, s: 42, w: 920, n: 2, c: p.m, g: 4 }),
      T(d.nombre, { f: F.dm, s: 176, s2: 138, w: 940, n: 2, lh: 1.04, c: p.a, g: 10 }),
      T(d.anios, { f: F.shi, p: 600, s: 48, w: 800, c: p.m, g: 26 }),
      fecha(d, { f: F.dm, s: 136, c: p.a, c2: p.m, linea: p.a, g: 18 }),
      T(d.hora, { f: F.pop, p: 600, s: 42, w: 800, c: p.m, g: 14 }),
      T(lugarT(d), { f: F.pop, s: 33, w: 900, n: 2, lh: 1.35, c: p.m, g: 8 }),
      ...extra(d, { f: F.pop, s: 31, w: 900, c: p.m, lh: 1.4, g: 4 }),
      T(d.mensaje, { f: F.shi, p: 600, s: 34, w: 860, n: 2, lh: 1.35, c: p.a })
    ]);
  }
};
noren.foto = { x: 290, y: 398, w: 500, h: 472 };

window.IKI = { W, H, cargar, encuadre, PLANTILLAS: [sakura, washi, luna, mar, kawaii, noren] };
})();
