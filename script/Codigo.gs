/**
 * Estaría bien: une la hoja de cálculo privada con la aplicación (página en GitHub).
 * Script vinculado a la hoja: solo puede tocar esa hoja (permiso spreadsheets.currentonly).
 * POST con la clave personal: leer, guardar y consultar la página de un producto (nombre, foto y precio).
 * GET: no devuelve ningún dato.
 */
const PAGINA = 'https://salvagzpr.github.io/estaria-bien/';
const DESEOS = { id: 'ID', n: 'Nombre', niv: 'Nivel', ord: 'Orden', cat: 'Categoría', via: 'Cómo conseguirlo', quien: 'Quién', est: 'Estado', apr: 'Precio aproximado', obj: 'Precio objetivo', nota: 'Comentarios', url: 'Enlace', img: 'Foto', reg: 'En mi lista de regalos', alta: 'Fecha de alta', rev: 'Último repaso', fin: 'Fecha de cierre', pfin: 'Precio final' };
const PRECIOS = { id: 'ID', art: 'ID artículo', n: 'Artículo', p: 'Precio', tienda: 'Tienda', fecha: 'Fecha', url: 'Enlace', nota: 'Nota' };
const REGALOS = { id: 'ID', per: 'Para quién', n: 'Regalo', oca: 'Ocasión', fecha: 'Fecha', est: 'Estado', obj: 'Presupuesto', pfin: 'Precio final', nota: 'Comentarios', op: 'Qué tal le ha gustado', url: 'Enlace', img: 'Foto', alta: 'Fecha de alta' };
const HOJAS = { deseos: ['Deseos', DESEOS], precios: ['Precios', PRECIOS], regalos: ['Regalos', REGALOS] };

/** Se ejecuta a mano al instalar: crea las pestañas y la clave. No borra nada. */
function preparar() {
  const l = SpreadsheetApp.getActive(), p = PropertiesService.getScriptProperties();
  Object.keys(HOJAS).forEach((x, n) => {
    const nom = HOJAS[x][0], ti = Object.values(HOJAS[x][1]); if (l.getSheetByName(nom)) return;
    const h = l.insertSheet(nom, n); h.getRange(1, 1, 1, ti.length).setValues([ti]).setFontWeight('bold');
    h.getRange(1, 1, h.getMaxRows(), ti.length).setNumberFormat('@').setVerticalAlignment('top'); h.setFrozenRows(1);
  });
  if (!p.getProperty('CLAVE')) p.setProperty('CLAVE', (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''));
}
/** Si se pierde el enlace personal: ejecutar esta función y copiarlo del registro de ejecución. */
function verEnlace() {
  const p = PropertiesService.getScriptProperties(), u = p.getProperty('URL');
  console.log(u ? PAGINA + '#enlace=' + encodeURIComponent(u + '|' + p.getProperty('CLAVE')) : 'Falta guardar la dirección del script (propiedad URL).');
}

const hoja_ = n => SpreadsheetApp.getActive().getSheetByName(n), IDOK = /^[\w-]{1,60}$/;
/** Posición de cada campo según la cabecera: las columnas se pueden mover, no renombrar. */
function pos_(h, C) { const c = h.getRange(1, 1, 1, h.getLastColumn()).getDisplayValues()[0], r = {}; Object.keys(C).forEach(k => { const i = c.indexOf(C[k]); if (i < 0) throw new Error('Falta la columna ' + C[k]); r[k] = i; }); return r; }
function lee_(x) {
  const C = HOJAS[x][1], h = hoja_(HOJAS[x][0]), n = h.getLastRow() - 1; if (n < 1) return [];
  const p = pos_(h, C);
  return h.getRange(2, 1, n, h.getLastColumn()).getDisplayValues().filter(f => IDOK.test(f[p.id])).map(f => { const d = {}; Object.keys(C).forEach(k => { const v = f[p[k]].replace(/^'(?=[=+\-@'])/, ''); if (v !== '') d[k] = v; }); return d; });
}
const seguro_ = v => { v = String(v === undefined || v === null ? '' : v).slice(0, 20000); return /^[=+\-@']/.test(v) ? "'" + v : v; };
function lote_(x, cs) {
  const C = HOJAS[x][1], h = hoja_(HOJAS[x][0]), p = pos_(h, C), n = h.getLastRow() - 1, ids = n < 1 ? [] : h.getRange(2, p.id + 1, n, 1).getDisplayValues().map(f => f[0]);
  cs.filter(c => IDOK.test(c.id) && c.d).forEach(c => {
    let i = ids.indexOf(String(c.id)); if (i < 0) { i = ids.length; ids.push(String(c.id)); if (i + 2 > h.getMaxRows()) h.insertRowsAfter(h.getMaxRows(), 50); }
    const r = h.getRange(i + 2, 1, 1, h.getLastColumn()), f = r.getValues()[0];
    Object.keys(C).forEach(k => f[p[k]] = seguro_(k === 'id' ? c.id : c.d[k])); r.setNumberFormat('@').setValues([f]);
  });
  cs.filter(c => c.d === null).map(c => ids.indexOf(String(c.id))).filter(i => i >= 0).sort((a, b) => b - a).forEach(i => h.deleteRow(i + 2));
}

// ---------- Página de un producto ----------
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú', ntilde: 'ñ', uuml: 'ü', euro: '€' };
const texto_ = t => { let s = String(t === undefined || t === null ? '' : t).replace(/<[^>]+>/g, ' '); for (let i = 0; i < 2; i++) s = s.replace(/&#x([0-9a-f]+);/gi, (m, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (m, d) => String.fromCodePoint(+d)).replace(/&(\w+);/g, (m, k) => ENT[k] || m); return s.replace(/\s+/g, ' ').trim(); };
const lista_ = v => v === undefined || v === null ? [] : Array.isArray(v) ? v : [v];
/** 1.234,56 · 1,234.56 · 59,9 · 59.90 → 1234.56, 59.90. Devuelve '' si no es un precio. */
function precio_(v) {
  let s = String(v === undefined || v === null ? '' : v).replace(/[^\d.,]/g, ''); if (!/\d/.test(s)) return '';
  const c = s.lastIndexOf(','), p = s.lastIndexOf('.');
  if (c >= 0 && p >= 0) s = c > p ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  else if (c >= 0) s = /,\d{3}$/.test(s) ? s.replace(/,/g, '') : s.replace(',', '.');
  else if ((s.match(/\./g) || []).length > 1 || /^\d{1,3}\.\d{3}$/.test(s)) s = s.replace(/\./g, '');
  const n = parseFloat(s); return n > 0 && n < 1e6 ? n.toFixed(2) : '';
}
const tipo_ = (x, re) => x && typeof x === 'object' && lista_(x['@type']).some(t => re.test(String(t)));
function halla_(x, re, f) { if (!x || typeof x !== 'object') return null; if (tipo_(x, re)) return x; for (const k of Object.keys(x)) { const r = f > 6 ? null : halla_(x[k], re, (f || 0) + 1); if (r) return r; } return null; }
function foto1_(v) { v = lista_(v)[0]; v = v && typeof v === 'object' ? lista_(v.url || v.contentUrl)[0] : v; v = String(v || '').replace(/^\/\//, 'https://').replace(/^http:/, 'https:'); return /^https:\/\/[^\s"'<>]+$/.test(v) ? v : ''; }
/** Lee los datos estructurados (schema.org/Product) y, si faltan, las etiquetas og: y product:. No adivina precios a partir del texto. */
function deHtml_(h, url) {
  let r = null, m; const re = /<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi;
  while (!r && (m = re.exec(h))) { try { r = halla_(JSON.parse(m[1].replace(/^\s*<!--|-->\s*$/g, '').replace(/[\u0000-\u001f]+/g, ' ')), /^(https?:\/\/schema\.org\/)?Product(Group)?$/, 0); } catch (e) { } }
  const meta = p => { const a = new RegExp('<meta[^>]+(?:property|name|itemprop)=["\']' + p + '["\'][^>]*>', 'i').exec(h), b = a && /content=(["'])([\s\S]*?)\1/i.exec(a[0]); return b ? texto_(b[2]) : ''; };
  const o = { n: '', img: '', p: '', mon: '', tienda: '', url };
  const sitio = meta('og:site_name'); o.tienda = sitio && !/^https?:/.test(sitio) ? sitio : url.replace(/^https:\/\/(www\.)?([^\/?]+).*/, '$2');
  if (r) {
    o.n = texto_(r.name); o.img = foto1_(r.image);
    const of = halla_(r.offers || r.hasVariant, /Offer$/, 0); if (of) { const ps = halla_(of.priceSpecification, /PriceSpecification$/, 0) || {}; o.p = precio_(of.price || of.lowPrice || ps.price); o.mon = String(of.priceCurrency || ps.priceCurrency || ''); }
  }
  o.n = (o.n || meta('og:title') || texto_((/<title[^>]*>([\s\S]*?)<\/title>/i.exec(h) || [])[1])).slice(0, 200); o.img = o.img || foto1_(meta('og:image'));
  if (!o.p) { o.p = precio_(meta('product:price:amount') || meta('og:price:amount') || meta('price')); o.mon = meta('product:price:currency') || meta('og:price:currency') || meta('priceCurrency') || o.mon; }
  // La aplicación trabaja en euros: un precio en otra moneda no se guarda como si lo fuera.
  if (o.mon && o.mon.toUpperCase() !== 'EUR') { o.otra = o.p + ' ' + o.mon; o.p = ''; } delete o.mon; return o;
}
const PUBLICA = /^https:\/\/(?!localhost|\d+\.\d+\.\d+\.\d+|\[)[\w.-]+\.[a-z]{2,}(\/|\?|$)/i;
function leer_(url) {
  url = String(url || '').trim(); if (!PUBLICA.test(url)) throw new Error('El enlace debe empezar por https://');
  const r = UrlFetchApp.fetch(url, { muteHttpExceptions: true, headers: { 'Accept-Language': 'es-ES,es;q=0.9' } }); if (r.getResponseCode() !== 200) throw new Error('Esa tienda no deja leer la página (' + r.getResponseCode() + ').');
  const o = deHtml_(r.getContentText(), url); if (!o.n || /captcha|robot|challenge|access denied|just a moment|un momento|^amazon\.\w+$/i.test(o.n)) throw new Error('Esa tienda no deja leer la página.'); return o;
}

// ---------- Entradas ----------
function igual_(a, b) { a = String(a || ''); if (!b || a.length !== b.length) return false; let r = 0; for (let i = 0; i < b.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }
const dice_ = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
function doGet() { return dice_({ ok: true }); }
function doPost(e) {
  let q; try { q = JSON.parse(e.postData.contents); } catch (x) { return dice_({ ok: false, error: 'petición no válida' }); }
  if (!q || !igual_(q.k, PropertiesService.getScriptProperties().getProperty('CLAVE'))) return dice_({ ok: false, error: 'clave' });
  if (q.op === 'leer') try { return dice_({ ok: true, r: leer_(q.u) }); } catch (x) { return dice_({ ok: false, error: String(x.message || x) }); }
  const c = LockService.getScriptLock(); if (!c.tryLock(20000)) return dice_({ ok: false, error: 'ocupado' });
  try {
    if (q.op === 'todo') return dice_({ ok: true, r: { deseos: lee_('deseos'), precios: lee_('precios'), regalos: lee_('regalos') } });
    if (q.op === 'lote') { if (!HOJAS.hasOwnProperty(q.h)) throw new Error('hoja desconocida'); lote_(q.h, q.c.slice(0, 60)); SpreadsheetApp.flush(); return dice_({ ok: true }); }
    return dice_({ ok: false, error: 'operación desconocida' });
  } catch (x) { return dice_({ ok: false, error: String(x.message || x) }); } finally { c.releaseLock(); }
}
