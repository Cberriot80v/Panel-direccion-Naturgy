/**
 * PANEL NATURGY EN APPS SCRIPT - VERSION EQUIPO 3
 * ============================
 *   Diseño  GitHub (apps-script/panel.html) --> este script lo recoge solo --> pagina web de Google
 *   Datos   Bot de Descargas (tu PC) --> doPost con clave --> se guardan comprimidos dentro de este script
 *
 * Al cambiar panel.html en GitHub, la web cambia sola en unos 10 minutos: no hay que volver a implementar.
 *
 * Lo instala la opcion W del Bot de Descargas, que copia este codigo con su clave ya puesta. Hay DOS
 * implementaciones del mismo script:
 *   Buzon  acceso "Cualquier usuario". Solo sirve para que el bot entregue datos, y exige la clave.
 *   Panel  acceso "Solo yo". Es el enlace que se abre en el navegador.
 * Aunque alguien de fuera consiga un enlace, no ve nada: el panel solo se entrega al dueño del script y a las
 * cuentas de su mismo dominio de empresa.
 *
 *   Equipo (opcional, opcion W > E)  acceso "Cualquier usuario de tu empresa". La direccion sola abre el panel
 *   completo, con importes, para ver. Con ?v=<clave de campaña> abre solo el corte por hora de esa campaña.
 *
 *   RIC  lo escriben en el panel el dueño y quien el diga (quien_escribe_ric.txt, en su PC) --> espera aqui, en ric|<campaña> --> el bot lo recoge por el buzon y lo borra.
 */
const VERSION = 'EQUIPO 3';           // la misma de la linea 2; el dueño la ve con ?version=1
const CLAVE_BOT = 'LA_PONE_EL_BOT';  // en GitHub se queda asi: la clave de verdad nunca se sube
const PAGINA_EQUIPO = '';            // la pone el bot: copia de equipo.html, por si aun no esta en GitHub
const REPO = 'cberriot80v/panel-direccion-naturgy';
const RAMA = 'main';
const ARCHIVO_PANEL = 'apps-script/panel.html';
const ARCHIVO_EQUIPO = 'apps-script/equipo.html';
const MIN_CACHE = 5;                 // cada cuantos minutos se mira si hay un panel nuevo en GitHub
const DOMINIOS_PUBLICOS = ['gmail.com', 'googlemail.com', 'hotmail.com', 'outlook.com', 'yahoo.com', 'icloud.com'];   // no son una empresa
const TROZO = 8000;                  // cada propiedad del script admite 9 KB, y todas juntas 500 KB

// Lo unico que se acepta: archivo --> [variable del panel, clave, solo para el dueño (lleva importes)]
const CAMPANAS = { IN_COR: 'Naturgy_In_Cor', EMISION_COR: 'Naturgy_Emision_Cor', YA_CLIENTE: 'Naturgy_Ya_Cliente', IN_VTR: 'Naturgy_In_VTR' };
const ARCHIVOS = (() => {
  const a = { estado: ['ESTADO', null], corte_estado: ['CORTE_ESTADO', null] };
  for (const c in CAMPANAS) {
    a[CAMPANAS[c]] = ['PANEL', CAMPANAS[c]];
    a['cuadre_' + c] = ['CUADRE', c];
    a['corte_' + c] = ['CORTES', c];
    a['objetivos_' + c] = ['OBJETIVOS', c];
    a['control_' + c] = ['CONTROL', c, true];
    a['consuntiva_' + c] = ['CONSUNTIVA', c, true];
  }
  return a;
})();

/* ======================================================= BUZON: el bot entrega datos */
function doPost(e) {
  try {
    const b = JSON.parse(e.postData.contents);
    if (CLAVE_BOT.length < 32 || typeof b.clave !== 'string' || !iguales_(b.clave, CLAVE_BOT)) return json_({ ok: false, error: 'clave' });
    if (b.accion === 'probar') {
      if (b.ric === true) PropertiesService.getScriptProperties().setProperty('RIC_BOT', '1');   // este bot sabe recogerlo: el panel ya puede guardarlo aqui
      if (Array.isArray(b.editores)) PropertiesService.getScriptProperties().setProperty('RIC_EDITORES', b.editores.slice(0, 20).join(' ').toLowerCase());
      return json_({ ok: true, app: 'panel-naturgy', archivos: sellos_(true), ric: conCerrojo_(ricEnEspera_), editores: editores_() });
    }
    if (b.accion === 'ric_recogido') return json_(conCerrojo_(() => ricQuitar_(b.dias || {})));
    if (b.accion === 'quitar_importes') return json_(conCerrojo_(() => {
      borrar_(Object.keys(ARCHIVOS).filter(n => ARCHIVOS[n][2]));
      return { ok: true };
    }));
    if (b.accion !== 'datos') return json_({ ok: false, error: 'accion desconocida' });
    return json_(guardar_(b.archivos || {}));
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  }
}

/** archivos = {nombre: {sello, datos}}. Solo cambia los que llegan; los demas se quedan como estaban. */
function guardar_(archivos) {
  const nombres = Object.keys(archivos), malos = nombres.filter(n => !Object.prototype.hasOwnProperty.call(ARCHIVOS, n));
  if (malos.length) throw new Error('archivo no admitido: ' + malos.join(', '));
  const nuevas = nombres.map(n => fila_(n, String(archivos[n].sello), JSON.stringify(archivos[n].datos)));
  return conCerrojo_(() => {
    escribir_(nuevas);
    return { ok: true, guardados: nombres.length };
  });
}

/* ======================================================= RIC: se escribe en el panel y el bot lo recoge */
function editores_() { return (PropertiesService.getScriptProperties().getProperty('RIC_EDITORES') || '').split(' ').filter(String); }

/** El dueño, y las cuentas de su empresa que el haya puesto en su bot. */
function escribeRic_() {
  const v = visita_();
  return v === 'dueño' || (v === 'equipo' && editores_().indexOf(Session.getActiveUser().getEmail().toLowerCase()) >= 0);
}

/** Desde el panel. cambios = {dia: importe, o null para quitarlo}; tras = momento del ultimo que ya conoce el panel. */
function guardarRic(campana, cambios, tras) {
  if (!escribeRic_()) throw new Error('sin acceso');
  if (!Object.prototype.hasOwnProperty.call(CAMPANAS, campana)) throw new Error('campaña desconocida');
  const dias = Object.keys(cambios || {});
  if (!dias.length || dias.length > 62) throw new Error('nada que guardar');
  dias.forEach(d => {
    const v = cambios[d];
    if (!/^20\d\d-\d\d-\d\d$/.test(d) || !(v === null || (typeof v === 'number' && v > 0 && v < 1e8))) throw new Error('importe o día no válido');
  });
  return conCerrojo_(() => {
    const g = ricEnEspera_()[campana] || {}, ahora = Date.now(), previo = Number(tras) < ahora + 864e5 ? Number(tras) : 0;
    const t = Math.max(ahora, previo + 1, ...Object.keys(g).map(d => g[d].t + 1));   // siempre posterior: manda lo ultimo que se escribe
    dias.forEach(d => { g[d] = { v: cambios[d], t: t }; });
    ricPoner_(campana, g);
    return g;
  });
}

function ricEnEspera_() {
  const s = PropertiesService.getScriptProperties(), out = {};
  Object.keys(CAMPANAS).forEach(c => { const x = s.getProperty('ric|' + c); if (x) out[c] = JSON.parse(x); });
  return out;
}

function ricPoner_(c, g) {
  const s = PropertiesService.getScriptProperties();
  if (Object.keys(g).length) s.setProperty('ric|' + c, JSON.stringify(g)); else s.deleteProperty('ric|' + c);
}

/** dias = {campaña: {dia: momento}} que ya estan en el Excel del bot. Lo que se cambio despues se queda esperando. */
function ricQuitar_(dias) {
  const r = ricEnEspera_();
  Object.keys(r).forEach(c => {
    Object.keys(r[c]).forEach(d => { if (dias[c] && dias[c][d] >= r[c][d].t) delete r[c][d]; });
    ricPoner_(c, r[c]);
  });
  return { ok: true };
}

/* ======================================================= PANEL: la pagina */
function doGet(e) {
  const v = e && e.parameter && e.parameter.v;
  if (v) return equipo_(String(v));
  const quien = visita_();
  if (!quien) return HtmlService.createHtmlOutput('<p style="font-family:sans-serif;padding:24px">Esta cuenta de Google no tiene acceso a este panel. Ábrelo en un navegador donde solo tengas tu cuenta de la empresa.</p>').setTitle('Panel Naturgy');
  if (quien === 'dueño' && e && e.parameter && e.parameter.version) return HtmlService.createHtmlOutput('<div style="font-family:sans-serif;padding:40px;font-size:28px"><b>VERSION ' + VERSION + '</b><p style="font-size:18px">Vuelve a la ventana negra del bot y contesta.</p></div>').setTitle('Version ' + VERSION);
  const d = datos_(quien !== 'invitado'), web = '<script>window.WEB=' + enHtml_(JSON.stringify({
    sello: d.sello, lector: !escribeRic_(), ir: String(e && e.parameter && e.parameter.ir || ''),
    ric: PropertiesService.getScriptProperties().getProperty('RIC_BOT') === '1'
  })) + ';Object.assign(window,' + enHtml_(d.json) + ');window.PANEL=window.PANEL||{};</script>';
  const html = panel_().replace(/<!--DATOS-->[\s\S]*?<!--\/DATOS-->/, () => web);
  return HtmlService.createHtmlOutput(html).setTitle('Panel Naturgy').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/** La llama el panel abierto cada 2 minutos. Devuelve null si no hay nada nuevo. */
function novedades(sello) {
  const quien = visita_(), dueno = quien !== 'invitado';
  if (!quien) throw new Error('sin acceso');
  const s = sellos_(dueno);
  if (dueno) s.ric = JSON.stringify(conCerrojo_(ricEnEspera_));
  if (selloTotal_(s) === sello) return null;
  const d = datos_(dueno);
  return { sello: d.sello, datos: d.json };
}

/* ======================================================= EQUIPO: el corte por hora de una campaña */
/** La campaña de ese enlace, o ''. La clave sale de CLAVE_BOT: el bot hace la misma cuenta. */
function campanaDe_(v) {
  if (CLAVE_BOT.length < 32) return '';
  return Object.keys(CAMPANAS).find(c => iguales_(v, hex_(CLAVE_BOT + '|equipo|' + c))) || '';
}

function equipo_(v) {
  const c = campanaDe_(v);
  if (!c) return HtmlService.createHtmlOutput('<p style="font-family:sans-serif;padding:24px">Este enlace ya no vale. Usa el del último corte de tu grupo.</p>').setTitle('Cortes Naturgy');
  const d = corteDe_(c), web = '<script>window.WEB=' + enHtml_(JSON.stringify({ v: v, sello: d.sello })) + ';window.CORTES=' + enHtml_(d.datos) + ';</script>';
  const html = paginaEquipo_().replace(/<!--DATOS-->[\s\S]*?<!--\/DATOS-->/, () => web);
  return HtmlService.createHtmlOutput(html).setTitle('Cortes Naturgy').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/** La llama la pagina abierta cada 2 minutos. Devuelve null si no hay nada nuevo. */
function novedadesEquipo(v, sello) {
  const c = campanaDe_(String(v));
  if (!c) throw new Error('sin acceso');
  const d = corteDe_(c);
  return d.sello === sello ? null : d;
}

/** Solo el corte de esa campaña: ninguna otra fila sale por aqui. */
function corteDe_(c) {
  const f = conCerrojo_(filas_).find(x => x[0] === 'corte_' + c);
  return f ? { sello: f[1], datos: '{' + JSON.stringify(c) + ':' + abrir_(f[2]) + '}' } : { sello: '', datos: '{}' };
}

function paginaEquipo_() {
  const k = CacheService.getScriptCache(), g = k.get('equipo');
  if (g) return abrir_(g);
  let t = '';
  try {
    const token = PropertiesService.getScriptProperties().getProperty('GITHUB_TOKEN');
    const r = UrlFetchApp.fetch('https://raw.githubusercontent.com/' + REPO + '/' + RAMA + '/' + ARCHIVO_EQUIPO,
      { muteHttpExceptions: true, headers: token ? { Authorization: 'Bearer ' + token } : {} });
    if (r.getResponseCode() === 200) t = r.getContentText('UTF-8');
  } catch (err) { /* sin GitHub vale la copia */ }
  if (!/<!--DATOS-->[\s\S]*<!--\/DATOS-->/.test(t)) t = PAGINA_EQUIPO ? abrir_(PAGINA_EQUIPO) : '';
  if (!t) throw new Error('falta la pagina del equipo: repite la opcion W > E del bot');
  k.put('equipo', cerrar_(t), MIN_CACHE * 60);
  return t;
}

/** 'dueño', 'equipo' (su mismo dominio de empresa: ve todo), 'invitado' (cuenta de AUTORIZADOS: sin importes) o ''. */
function visita_() {
  const quien = (Session.getActiveUser().getEmail() || '').toLowerCase();
  if (!quien) return '';
  const dueno = (Session.getEffectiveUser().getEmail() || '').toLowerCase(), dominio = dueno.split('@')[1];
  if (quien === dueno) return 'dueño';
  if (dominio && DOMINIOS_PUBLICOS.indexOf(dominio) < 0 && quien.split('@')[1] === dominio) return 'equipo';
  const lista = (PropertiesService.getScriptProperties().getProperty('AUTORIZADOS') || '').toLowerCase().split(/[\s,;]+/);
  return lista.indexOf(quien) >= 0 ? 'invitado' : '';
}

/** El diseño: memoria (5 min) --> GitHub --> ultima copia buena, si GitHub no responde. */
function panel_() {
  const c = CacheService.getScriptCache(), g = c.get('panel');
  if (g) return abrir_(g);
  try { return bajarPanel_(); } catch (e) {
    const copia = conCerrojo_(filas_).find(f => f[0] === '_panel');
    if (!copia) throw e;
    return abrir_(copia[2]);
  }
}

function bajarPanel_() {
  const token = PropertiesService.getScriptProperties().getProperty('GITHUB_TOKEN');   // solo si el repositorio pasa a privado
  const r = UrlFetchApp.fetch('https://raw.githubusercontent.com/' + REPO + '/' + RAMA + '/' + ARCHIVO_PANEL,
    { muteHttpExceptions: true, headers: token ? { Authorization: 'Bearer ' + token } : {} });
  const t = r.getContentText('UTF-8');
  if (r.getResponseCode() !== 200) throw new Error('GitHub respondio ' + r.getResponseCode() + ' al pedir ' + ARCHIVO_PANEL + ' (rama ' + RAMA + ')');
  if (!/<!--DATOS-->[\s\S]*<!--\/DATOS-->/.test(t)) throw new Error('el panel de GitHub no trae las marcas <!--DATOS-->');
  const g = cerrar_(t), sello = huella_(t);
  if (g.length < 95000) CacheService.getScriptCache().put('panel', g, MIN_CACHE * 60);
  conCerrojo_(() => {
    const f = filas_(), v = f.find(x => x[0] === '_panel');
    if (!v || v[1] !== sello) escribir_([['_panel', sello, g]]);
  });
  return t;
}

/* ======================================================= LO GUARDADO: filas [nombre, sello, contenido comprimido] */
// Cada fila va en propiedades  d|nombre|0, d|nombre|1...  La primera empieza por "sello|trozos|".
function filas_() {
  const p = PropertiesService.getScriptProperties().getProperties();
  return Object.keys(p).filter(k => /^d\|.+\|0$/.test(k)).map(k => {
    const nombre = k.slice(2, -2), m = /^([^|]*)\|(\d+)\|/.exec(p[k]);
    let t = p[k].slice(m[0].length);
    for (let i = 1; i < Number(m[2]); i++) t += p['d|' + nombre + '|' + i];
    return [nombre, m[1], t];
  });
}

function borrar_(nombres) {
  const s = PropertiesService.getScriptProperties();
  s.getKeys().filter(k => k.indexOf('d|') === 0 && nombres.indexOf(k.slice(2, k.lastIndexOf('|'))) >= 0).forEach(k => s.deleteProperty(k));
}

/** Escribe esas filas; las demas no se tocan. */
function escribir_(filas) {
  const s = PropertiesService.getScriptProperties(), nuevo = {};
  filas.forEach(f => {
    const partes = f[2].match(new RegExp('.{1,' + TROZO + '}', 'g')) || [''];
    partes.forEach((x, i) => { nuevo['d|' + f[0] + '|' + i] = (i ? '' : f[1] + '|' + partes.length + '|') + x; });
  });
  s.setProperties(nuevo);
  const nombres = filas.map(f => f[0]);          // trozos que sobran de una version mas larga
  s.getKeys().filter(k => k.indexOf('d|') === 0 && nombres.indexOf(k.slice(2, k.lastIndexOf('|'))) >= 0 && !(k in nuevo)).forEach(k => s.deleteProperty(k));
}

function fila_(nombre, sello, json) { return [nombre, sello, cerrar_(json)]; }

function sellos_(dueno) {
  const s = {};
  conCerrojo_(filas_).forEach(f => { if (ARCHIVOS[f[0]] && (dueno || !ARCHIVOS[f[0]][2])) s[f[0]] = f[1]; });
  return s;
}

function selloTotal_(s) { return huella_(JSON.stringify(Object.keys(s).sort().map(k => [k, s[k]]))); }

function datos_(dueno) {
  const s = {}, partes = {};
  conCerrojo_(filas_).forEach(f => {
    const a = ARCHIVOS[f[0]];
    if (!a || (a[2] && !dueno)) return;
    s[f[0]] = f[1];
    const j = abrir_(f[2]);
    if (a[1]) (partes[a[0]] = partes[a[0]] || []).push(JSON.stringify(a[1]) + ':' + j); else partes[a[0]] = j;
  });
  if (dueno) {
    s.ric = JSON.stringify(conCerrojo_(ricEnEspera_));
    if (partes.CONSUNTIVA) partes.RICWEB = s.ric;
  }
  const json = '{' + Object.keys(partes).map(v => JSON.stringify(v) + ':' + (Array.isArray(partes[v]) ? '{' + partes[v].join(',') + '}' : partes[v])).join(',') + '}';
  return { sello: selloTotal_(s), json: json };
}

/* ======================================================= utilidades */
function conCerrojo_(f) {
  const l = LockService.getScriptLock();
  l.waitLock(30000);
  try { return f(); } finally { l.releaseLock(); }
}
function cerrar_(t) { return Utilities.base64Encode(Utilities.gzip(Utilities.newBlob(t, 'text/plain')).getBytes()); }
function abrir_(g) { return Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(g), 'application/x-gzip')).getDataAsString('UTF-8'); }
function huella_(t) { return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, t, Utilities.Charset.UTF_8)).slice(0, 16); }
function iguales_(a, b) { return huella_(a) === huella_(b); }
function hex_(t) { return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, t, Utilities.Charset.UTF_8).map(b => ((b + 256) % 256).toString(16).padStart(2, '0')).join('').slice(0, 40); }
function enHtml_(j) { return j.replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029'); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
