/* ═══════════════════════════════════════════════════════════════════
   MEDICIÓN · aviso de cookies + Meta Pixel + eventos
   Lo usan la web (index.html) y la página de enlaces (/enlaces/).
   - El píxel SOLO se carga si el visitante acepta (decisión guardada 12 meses).
   - «Cookies» en el pie vuelve a abrir el aviso para cambiar la decisión.
   - Eventos estándar de Meta (para optimizar anuncios) según el destino del clic:
       pre-save (bfan.link) ........ Lead
       canal de Instagram .......... Lead
       Spotify / YouTube / Bandcamp  ViewContent
       tienda (Art Gates) .......... InitiateCheckout
       correo de contratación ...... Contact
       alta en la lista de correo .. CompleteRegistration (form[data-mailing])
     Además, en todos los clics: evento personalizado «Enlace» {destino, origen, pagina}.
   - En /enlaces/ también: «VisitaEnlaces» {origen, dispositivo}.
   - origen = ?utm_source=… si viene en el enlace; si no, la app desde la que se abre
     (navegador interno de Instagram, Facebook, TikTok, Threads) o la web de procedencia.
   ═══════════════════════════════════════════════════════════════════ */
(() => {
  const PIXEL_ID = '363467251248997';
  const KEY = 'axp-cookies';            // 'si' | 'no' + fecha
  const DOCE_MESES = 365 * 864e5;
  const enEnlaces = /\/enlaces\/?/.test(location.pathname);

  /* ---------- origen y dispositivo ---------- */
  const params = new URLSearchParams(location.search);
  const ORIGEN = (() => {
    const q = params.get('utm_source'); if (q) return q.toLowerCase();
    const ua = navigator.userAgent;
    if (/Instagram/i.test(ua)) return 'instagram';
    if (/FBAN|FBAV|FB_IAB/i.test(ua)) return 'facebook';
    if (/musical_ly|TikTok|BytedanceWebview/i.test(ua)) return 'tiktok';
    if (/Threads|Barcelona/i.test(ua)) return 'threads';
    try { const h = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : ''; return h && h !== location.hostname.replace(/^www\./, '') ? h : 'directo'; } catch (e) { return 'directo'; }
  })();
  const MEDIO = (params.get('utm_medium') || '').toLowerCase();
  const CAMPANA = (params.get('utm_campaign') || '').toLowerCase();
  const DISPOSITIVO = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? 'movil' : 'ordenador';
  const PAGINA = enEnlaces ? 'enlaces' : 'web';
  const base = () => { const o = { origen: ORIGEN, pagina: PAGINA }; if (MEDIO) o.medio = MEDIO; if (CAMPANA) o.campana = CAMPANA; return o; };

  /* ---------- consentimiento ---------- */
  const leer = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); return v && Date.now() - v.t < DOCE_MESES ? v.d : null; } catch (e) { return null; } };
  const guardar = d => { try { localStorage.setItem(KEY, JSON.stringify({ d, t: Date.now() })); } catch (e) {} };

  let cargado = false;
  const cargarPixel = () => {
    if (cargado) return; cargado = true;
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', PIXEL_ID);
    fbq('track', 'PageView');
    if (enEnlaces) fbq('trackCustom', 'VisitaEnlaces', Object.assign(base(), { dispositivo: DISPOSITIVO }));
  };
  const ok = () => leer() === 'si';

  /* ---------- eventos ---------- */
  const tipo = a => {
    const h = (a.getAttribute('href') || '').toLowerCase(), t = (a.dataset.track || '').toLowerCase();
    if (h.includes('bfan.link') || t === 'presave') return ['Lead', 'presave'];
    if (h.includes('instagram.com/channel') || t === 'canal-instagram') return ['Lead', 'canal-instagram'];
    if (h.includes('spotify.com')) return ['ViewContent', 'spotify'];
    if (h.includes('youtube.com') || h.includes('youtu.be')) return ['ViewContent', 'youtube'];
    if (h.includes('bandcamp.com')) return ['ViewContent', 'bandcamp'];
    if (h.includes('artgatesrecords.com')) return ['InitiateCheckout', 'tienda'];
    if (h.startsWith('mailto:')) return ['Contact', 'contacto'];
    return [null, null];
  };
  document.addEventListener('click', e => {
    if (!ok() || !window.fbq) return;
    const a = e.target.closest('a[href]'); if (!a) return;
    const h = a.getAttribute('href'); if (!h || h.startsWith('#')) return;
    const [std, nombre] = tipo(a);
    const destino = a.dataset.track || nombre || (() => { try { return new URL(a.href).hostname.replace(/^www\./, ''); } catch (e) { return 'otro'; } })();
    if (std) fbq('track', std, Object.assign(base(), { content_name: nombre }));
    fbq('trackCustom', 'Enlace', Object.assign(base(), { destino }));
  }, true);
  document.addEventListener('submit', e => {
    if (e.target.matches('form[data-mailing]') && ok() && window.fbq) fbq('track', 'CompleteRegistration', Object.assign(base(), { content_name: 'lista-correo' }));
  }, true);

  /* ---------- aviso ---------- */
  const css = `
  .axp-ck{position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:560px;margin:0 auto;background:#070E13;color:#fff;
    border:1px solid rgba(124,173,190,.45);border-radius:8px;padding:16px 16px 14px;box-shadow:0 18px 50px rgba(0,0,0,.6);
    font:400 14px/1.45 Inter,system-ui,sans-serif}
  .axp-ck p{margin:0 0 12px;color:#c9d6db}
  .axp-ck b{color:#fff;font-weight:600}
  .axp-ck .r{display:flex;gap:8px;flex-wrap:wrap}
  .axp-ck button{flex:1 1 140px;min-height:44px;border-radius:6px;font:700 12px/1 Inter,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;cursor:pointer}
  .axp-ck .si{background:#7CADBE;color:#070E13;border:1px solid #7CADBE}
  .axp-ck .no{background:transparent;color:#fff;border:1px solid rgba(255,255,255,.35)}
  .axp-ck button:focus-visible{outline:2px solid #A3CDDD;outline-offset:2px}`;
  const aviso = () => {
    if (document.querySelector('.axp-ck')) return;
    if (!document.getElementById('axp-ck-css')) { const s = document.createElement('style'); s.id = 'axp-ck-css'; s.textContent = css; document.head.append(s); }
    const d = document.createElement('div');
    d.className = 'axp-ck'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Cookies');
    d.innerHTML = '<p><b>Cookies.</b> Usamos cookies de Meta (Facebook e Instagram) para medir las visitas y mostrar nuestra música a quien le pueda interesar. Solo se activan si aceptas, y puedes cambiar de opinión desde «Cookies» al final de la página.</p><div class="r"><button class="no" type="button">Rechazar</button><button class="si" type="button">Aceptar</button></div>';
    d.querySelector('.si').onclick = () => { guardar('si'); d.remove(); cargarPixel(); };
    d.querySelector('.no').onclick = () => { const antes = ok(); guardar('no'); d.remove(); if (antes) location.reload(); };
    document.body.append(d);
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-cookies]'); if (b) { e.preventDefault(); aviso(); } });

  const iniciar = () => { const v = leer(); if (v === 'si') cargarPixel(); else if (v === null) aviso(); };
  if (document.readyState === 'complete') iniciar(); else addEventListener('load', iniciar);
})();
