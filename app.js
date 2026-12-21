(() => {
const $ = id => document.getElementById(id), { W, H, PLANTILLAS } = window.IKI;
const TIPOS = {
  cumple: { n: 'Cumpleaños', intro: 'Estás invitado al', evento: 'cumpleaños de', jp: 'お誕生日会', edad: 'Años que cumple' },
  aniversario: { n: 'Aniversario', intro: 'Estás invitado al', evento: 'aniversario de', jp: '記念日', edad: 'Años que celebran' },
  graduacion: { n: 'Graduación', intro: 'Estás invitado a la', evento: 'graduación de', jp: '卒業祝' },
  baby: { n: 'Baby shower', intro: 'Estás invitado al', evento: 'baby shower de', jp: '赤ちゃん' },
  otro: { n: 'Otra celebración', intro: 'Estás invitado a la', evento: 'celebración de', jp: '招待状' }
};
const CAMPOS = ['tipo', 'nombre', 'anios', 'fecha', 'hora', 'lugar', 'ubicacion', 'invitados', 'para', 'confirma', 'intro', 'evento', 'mensaje'];
const est = { pl: 0, col: PLANTILLAS.map(() => 0), foto: null, zoom: 1, px: .5, py: .5 };
const lienzo = $('lienzo'), ctx = lienzo.getContext('2d');
const v = id => $(id).value.trim();

for (const [k, t] of Object.entries(TIPOS)) $('tipo').add(new Option(t.n, k));

/* ---------- datos ---------- */
const cap = s => s[0].toUpperCase() + s.slice(1);
function datos() {
  const t = TIPOS[$('tipo').value];
  // Mientras falte un dato obligatorio la vista previa muestra un ejemplo; no se puede generar así.
  let f; if (v('fecha')) { const [a, m, d] = v('fecha').split('-').map(Number); f = new Date(a, m - 1, d); }
  else { f = new Date(); f.setDate(f.getDate() + 14 + (6 - f.getDay())); }
  const [h, m] = (v('hora') || '19:30').split(':').map(Number), n = +v('anios');
  const dia = cap(f.toLocaleDateString('es', { weekday: 'long' })), mes = cap(f.toLocaleDateString('es', { month: 'long' }));
  return {
    nombre: v('nombre') || 'Valentina', anios: t.edad && n > 0 ? `${n} ${n === 1 ? 'año' : 'años'}` : '',
    dia, mes, num: String(f.getDate()), larga: `${dia} ${f.getDate()} de ${mes.toLowerCase()}`,
    hora: `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`,
    lugar: v('lugar'), ubicacion: v('ubicacion'), invitados: v('invitados'), para: v('para'), confirma: v('confirma'),
    intro: v('intro'), evento: v('evento'), mensaje: v('mensaje'), jp: t.jp,
    foto: est.foto, zoom: est.zoom, px: est.px, py: est.py
  };
}

/* ---------- dibujo ---------- */
function pintar(c, i, d) { const p = PLANTILLAS[i]; c.save(); c.clearRect(0, 0, W, H); p.dibujar(c, d, p.colores[est.col[i]]); c.restore(); }
let cuadro = 0, espera = 0;
function vista() { cancelAnimationFrame(cuadro); cuadro = requestAnimationFrame(() => pintar(ctx, est.pl, datos())); }
function miniaturas() {
  clearTimeout(espera); espera = setTimeout(() => {
    const d = datos();
    document.querySelectorAll('#plantillas canvas').forEach((m, i) => { const x = m.getContext('2d'); x.setTransform(m.width / W, 0, 0, m.height / H, 0, 0); pintar(x, i, d); });
  }, 350);
}
const todo = () => { vista(); miniaturas(); };

/* ---------- plantillas y colores ---------- */
PLANTILLAS.forEach((p, i) => {
  const b = document.createElement('button'), m = document.createElement('canvas'); m.width = 270; m.height = 480;
  b.type = 'button'; b.setAttribute('role', 'radio'); b.append(m, p.nombre); b.onclick = () => { est.pl = i; marcar(); vista(); }; $('plantillas').append(b);
});
function marcar() {
  [...$('plantillas').children].forEach((b, i) => { b.setAttribute('aria-checked', i === est.pl); b.tabIndex = i === est.pl ? 0 : -1; });
  $('colores').replaceChildren(...PLANTILLAS[est.pl].colores.map((p, i) => {
    const b = document.createElement('button'), s = document.createElement('i'), on = i === est.col[est.pl];
    s.style.background = `linear-gradient(135deg,${p.a} 50%,${p.b} 50%)`; b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; b.append(s, p.n);
    b.onclick = () => { est.col[est.pl] = i; const foco = document.activeElement === b; marcar(); if (foco) $('colores').children[i].focus(); todo(); }; return b;
  }));
}
for (const id of ['plantillas', 'colores']) $(id).addEventListener('keydown', e => {
  const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!k) return; e.preventDefault();
  const h = [...$(id).children], i = (h.indexOf(document.activeElement) + k + h.length) % h.length; h[i].focus(); h[i].click();
});

/* ---------- formulario ---------- */
function ponerTipo() { const t = TIPOS[$('tipo').value]; $('intro').value = t.intro; $('evento').value = t.evento; $('l-anios').hidden = !t.edad; if (t.edad) $('r-anios').textContent = t.edad; }
$('form').addEventListener('submit', e => e.preventDefault());
$('form').addEventListener('input', e => {
  if (e.target.id === 'foto') return;
  if (e.target.id === 'tipo') ponerTipo();
  if (e.target.id === 'zoom') est.zoom = +e.target.value;
  if ($('e-' + e.target.id)) falta(e.target.id, '');
  todo();
});
function falta(id, msg) { $('e-' + id).textContent = msg; if (msg) { $(id).setAttribute('aria-invalid', 'true'); $(id).setAttribute('aria-describedby', 'e-' + id); } else $(id).removeAttribute('aria-invalid'); }

/* ---------- pasos (solo se ven en pantallas angostas) ---------- */
const PASOS = ['Diseño', 'Datos', 'Foto', 'Invitados'], OBLIGATORIOS = { nombre: 'Escribe el nombre', fecha: 'Elige la fecha', hora: 'Elige la hora' };
let paso = 0;
function irA(n) {
  paso = n; document.querySelector('.app').dataset.paso = n;
  document.querySelectorAll('[data-paso]').forEach(s => { if (s.tagName === 'SECTION') s.classList.toggle('activo', +s.dataset.paso === n); });
  [...$('pasos').children].forEach((b, i) => i === n ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'));
  $('atras').disabled = !n; $('siguiente').classList.toggle('fuera', n === 3); $('generar').classList.toggle('fuera', n < 3);
  if (n < 3) $('siguiente').textContent = 'Siguiente: ' + PASOS[n + 1].toLowerCase();
  scrollTo(0, 0);
}
// Marca lo que falta y lleva al primer campo pendiente
function completo() {
  let mal = null;
  for (const id in OBLIGATORIOS) { const f = !v(id); falta(id, f ? OBLIGATORIOS[id] : ''); if (f && !mal) mal = id; }
  if (mal) { if (paso !== 1) irA(1); $(mal).focus(); }
  return !mal;
}
[...$('pasos').children].forEach((b, i) => { b.onclick = () => irA(i); });
$('atras').onclick = () => irA(paso - 1);
$('siguiente').onclick = () => { if (paso !== 1 || completo()) irA(paso + 1); };

/* ---------- foto ---------- */
async function cargarFoto(f) {
  if (!f) return; $('e-foto').textContent = '';
  const url = URL.createObjectURL(f);
  try {
    const i = new Image(); i.src = url; await i.decode();
    // reduce fotos enormes para que el celular responda rápido
    const k = Math.min(1, 2400 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
    Object.assign(est, { foto: c, zoom: 1, px: .5, py: .4 }); $('zoom').value = 1; hayFoto(true); todo();
  } catch { $('e-foto').textContent = 'No se pudo abrir esa imagen. Prueba con una foto JPG o PNG.'; }
  finally { URL.revokeObjectURL(url); $('foto').value = ''; }
}
function hayFoto(si) { $('ajuste').hidden = $('pista').hidden = !si; lienzo.classList.toggle('movible', si); $('t-foto').textContent = si ? 'Cambiar foto' : 'Agregar foto'; $('a-foto').hidden = si; }
$('foto').onchange = e => cargarFoto(e.target.files[0]);
$('quitar').onclick = () => { est.foto = null; hayFoto(false); todo(); $('foto').focus(); };
for (const ev of ['dragover', 'dragleave', 'drop']) document.addEventListener(ev, e => { e.preventDefault(); $('soltar').classList.toggle('encima', ev === 'dragover'); if (ev === 'drop') cargarFoto(e.dataTransfer.files[0]); });

const dedos = new Map(); let pellizco = 0;
const sep = () => { const [a, b] = [...dedos.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
const acercar = z => { est.zoom = Math.min(3, Math.max(1, z)); $('zoom').value = est.zoom; };
lienzo.addEventListener('pointerdown', e => { if (!est.foto) return; lienzo.setPointerCapture(e.pointerId); dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (dedos.size === 2) pellizco = sep() / est.zoom; });
lienzo.addEventListener('pointermove', e => {
  const a = dedos.get(e.pointerId); if (!a) return; const n = { x: e.clientX, y: e.clientY }; dedos.set(e.pointerId, n);
  if (dedos.size === 2) acercar(sep() / pellizco);
  else {
    const r = lienzo.getBoundingClientRect(), k = W / Math.min(r.width, r.height * W / H), b = PLANTILLAS[est.pl].foto, q = IKI.encuadre(est, b), lim = x => Math.min(1, Math.max(0, x));
    if (q.w - b.w > 1) est.px = lim(est.px - (n.x - a.x) * k / (q.w - b.w));
    if (q.h - b.h > 1) est.py = lim(est.py - (n.y - a.y) * k / (q.h - b.h));
  }
  vista();
});
for (const ev of ['pointerup', 'pointercancel']) lienzo.addEventListener(ev, e => { if (dedos.delete(e.pointerId)) miniaturas(); });
lienzo.addEventListener('wheel', e => { if (!est.foto) return; e.preventDefault(); acercar(est.zoom * Math.exp(-e.deltaY / 600)); todo(); }, { passive: false });

/* ---------- generar y compartir ---------- */
const EN_CLAUDE = !!window.claude || self !== top, WEB = 'https://web.whatsapp.com/', PUBLICA = 'https://abnerguaranda.github.io/iki-invitaciones/';
const MOVIL = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
let archivo = null, enlace = '', puede = false, auto = '';
// Mensaje que acompaña la imagen; se puede editar antes de enviar
function mensajeWa(d) {
  const lugar = [d.lugar, d.ubicacion].filter(Boolean).join(', ');
  return [
    `¡Hola${d.para ? ', ' + d.para : ''}! 🎉`,
    `${d.intro} ${d.evento} ${d.nombre}`.replace(/\s+/g, ' ').trim() + '.',
    [`📅 ${d.larga}`, `🕒 ${d.hora}`, lugar && `📍 ${lugar}`].filter(Boolean).join('\n'),
    d.confirma && `Confirma tu asistencia al ${d.confirma}.`,
    d.mensaje || '¡Te esperamos para celebrar juntos!'
  ].filter(Boolean).join('\n\n');
}
function nota(t, texto, url) { $('nota').textContent = t; if (url) { const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = texto; $('nota').append(a, '.'); } }
$('generar').onclick = async () => {
  if (!completo()) return;
  const b = $('generar'); b.disabled = true;
  try {
    pintar(ctx, est.pl, datos());
    const blob = await new Promise(r => lienzo.toBlob(r, 'image/jpeg', .94)); if (!blob) throw 0;
    const slug = v('nombre').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'evento';
    archivo = new File([blob], `Invitacion-IKI-${slug}.jpg`, { type: 'image/jpeg' });
    if (enlace) URL.revokeObjectURL(enlace); enlace = URL.createObjectURL(blob);
    $('resultado').src = enlace; $('descargar').href = enlace; $('descargar').download = archivo.name;
    // En celular se abre el menú del sistema con la imagen adjunta. En computadora ese menú no incluye WhatsApp: se copia y se pega en WhatsApp Web.
    puede = !EN_CLAUDE && MOVIL && !!navigator.canShare?.({ files: [archivo] });
    const copia = !MOVIL && !!(navigator.clipboard?.write && window.ClipboardItem);
    $('compartir').hidden = !puede && !copia; $('compartir').textContent = puede ? 'Compartir por WhatsApp' : 'Copiar y abrir WhatsApp Web';
    $('descargar').classList.toggle('lleno', !puede && !copia);
    if (puede) nota('Elige WhatsApp y luego el contacto. Si el mensaje no aparece junto a la imagen, pégalo: también queda copiado.');
    else if (copia) nota('Se abre WhatsApp Web con el mensaje escrito. Elige el contacto y pega la imagen con Ctrl + V (⌘ + V en Mac).');
    else if (EN_CLAUDE) nota('Dentro de Claude no se puede enviar directo a WhatsApp. Descárgala, o crea la invitación en ', 'la página de IKI', PUBLICA);
    else nota('Este navegador no permite enviarla directo. Mantén presionada la imagen para compartirla, o abre esta página en Chrome o Safari.');
    // Conserva lo que se haya editado a mano mientras los datos no cambien
    const m = mensajeWa(datos()); if (m !== auto) $('texto').value = auto = m;
    $('listo').showModal(); $('listo').scrollTop = 0;
  } catch { $('pista').hidden = false; $('pista').className = 'aviso'; $('pista').textContent = 'No se pudo generar la imagen. Inténtalo otra vez.'; }
  b.disabled = false;
};
$('compartir').onclick = async () => {
  if (puede) {
    const text = $('texto').value.trim(), envio = { files: [archivo], text };
    if (text) navigator.clipboard?.writeText(text).catch(() => {}); // respaldo: algunas versiones de WhatsApp descartan el texto
    try { await navigator.share(text && navigator.canShare(envio) ? envio : { files: [archivo] }); }
    catch (e) { if (e.name !== 'AbortError') { $('descargar').classList.add('lleno'); nota('No se pudo abrir el menú para compartir. Descarga la imagen y adjúntala en el chat de WhatsApp.'); } }
    return;
  }
  const wa = WEB + 'send?text=' + encodeURIComponent($('texto').value.trim());
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': new Promise((r, x) => lienzo.toBlob(b => b ? r(b) : x(), 'image/png')) })]);
    nota('Imagen copiada. Elige el contacto y pégala con Ctrl + V (⌘ + V en Mac). Si no se abrió, entra a ', 'WhatsApp Web', wa);
    window.open(wa, '_blank', 'noopener');
  } catch { $('descargar').classList.add('lleno'); nota('No se pudo copiar. Descarga la imagen y adjúntala en ', 'WhatsApp Web', wa); }
};
$('copiar-texto').onclick = async () => {
  const b = $('copiar-texto');
  try { await navigator.clipboard.writeText($('texto').value); b.textContent = 'Mensaje copiado'; }
  catch { $('texto').select(); b.textContent = document.execCommand('copy') ? 'Mensaje copiado' : 'Mantén presionado el texto para copiarlo'; }
  setTimeout(() => { b.textContent = 'Copiar mensaje'; }, 2500);
};
// En el artefacto de Claude la descarga pasa por la página
window.claude?.use?.('downloads').then(d => { if (d) $('descargar').addEventListener('click', e => { e.preventDefault(); d.save({ filename: archivo.name, data: archivo }).catch(() => nota('No se descargó. Mantén presionada la imagen, o haz clic derecho, para guardarla.')); }); }).catch(() => {});
$('cerrar').onclick = () => $('listo').close();
$('nueva').onclick = () => { $('form').reset(); est.foto = null; est.zoom = 1; hayFoto(false); ponerTipo(); ['nombre', 'fecha', 'hora'].forEach(i => falta(i, '')); todo(); irA(1); $('nombre').focus(); };

/* ---------- borrador: conserva lo escrito si se recarga la página ---------- */
const CLAVE = 'iki-invitacion';
const guardar = () => { try { sessionStorage.setItem(CLAVE, JSON.stringify({ paso, pl: est.pl, col: est.col, c: Object.fromEntries(CAMPOS.map(i => [i, $(i).value])) })); } catch {} };
addEventListener('pagehide', guardar); document.addEventListener('visibilitychange', guardar);
ponerTipo();
try { const g = JSON.parse(sessionStorage.getItem(CLAVE)); if (g) { if (PASOS[g.paso]) paso = g.paso; if (PLANTILLAS[g.pl]) est.pl = g.pl; g.col.forEach((x, i) => { if (PLANTILLAS[i]?.colores[x]) est.col[i] = x; }); $('tipo').value = g.c.tipo; ponerTipo(); for (const i of CAMPOS) if (g.c[i] != null) $(i).value = g.c[i]; } } catch {}

$('marca').src = window.IKI_ASSETS.logo; marcar(); irA(paso);
IKI.cargar().then(() => { todo(); $('generar').disabled = false; }).catch(() => { $('pista').hidden = false; $('pista').className = 'aviso'; $('pista').textContent = 'No se pudo cargar el diseño. Recarga la página.'; });
})();
