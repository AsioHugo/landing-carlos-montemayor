/* ==========================================================
   Lógica compartida: píxel, UTM, calculadora y formularios
   ========================================================== */
(function () {
  'use strict';
  var C = window.CONFIG || {};

  /* ---------- Píxel de Meta ---------- */
  function cargarPixel() {
    if (!C.metaPixelId) return;
    /* eslint-disable */
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,'script','https://connect.facebook.net/en_US/fbevents.js');
    /* eslint-enable */
    window.fbq('init', C.metaPixelId);
    window.fbq('track', 'PageView');
  }
  function evento(nombre, datos, eventId) {
    if (window.fbq) window.fbq('track', nombre, datos || {}, eventId ? { eventID: eventId } : undefined);
  }
  window.trackMeta = evento;

  /* ---------- Almacenamiento seguro ---------- */
  function guardar(clave, valor) { try { sessionStorage.setItem(clave, JSON.stringify(valor)); } catch (e) {} }
  function leer(clave) { try { return JSON.parse(sessionStorage.getItem(clave)); } catch (e) { return null; } }
  window.leerSesion = leer;

  /* ---------- UTM ---------- */
  var CAMPOS_UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid'];
  function capturarUtm() {
    var params = new URLSearchParams(location.search);
    var actuales = leer('utm') || {};
    CAMPOS_UTM.forEach(function (k) { if (params.get(k)) actuales[k] = params.get(k); });
    guardar('utm', actuales);
    return actuales;
  }

  /* ---------- Envío al webhook ---------- */
  function enviar(datos) {
    if (!C.webhookUrl) return Promise.resolve({ ok: true, simulado: true });
    return fetch(C.webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos)
    }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r; });
  }
  function idEvento() { return 'ev-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8); }

  /* ---------- Utilidades de formulario ---------- */
  function marcar(el, valido) { if (el) el.classList.toggle('invalido', !valido); return valido; }
  function valorRadio(form, nombre) { var r = form.querySelector('input[name="' + nombre + '"]:checked'); return r ? r.value : ''; }
  var reCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function soloDigitos(v) { return (v || '').replace(/\D/g, ''); }

  /* ---------- Calculadora ---------- */
  function iniciarCalculadora() {
    var rango = document.getElementById('edadHijo');
    if (!rango) return;
    var BASE = 1500000, TASA = 0.06;
    var fmt = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 0 });
    function pintar() {
      var edad = Number(rango.value), n = 18 - edad;
      var futuro = Math.round(BASE * Math.pow(1 + TASA, n) / 1000) * 1000;
      document.getElementById('calcEdad').textContent = edad === 1 ? '1 año' : edad + ' años';
      document.getElementById('calcFaltan').textContent = n === 1 ? '1 año' : n + ' años';
      document.getElementById('calcCosto').textContent = '$' + fmt.format(futuro);
      document.getElementById('calcDif').textContent = '+$' + fmt.format(futuro - BASE);
    }
    rango.addEventListener('input', pintar);
    pintar();
  }

  /* ---------- Formulario de asesoría ---------- */
  function iniciarFormAsesoria() {
    var form = document.getElementById('formAsesoria');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nombre = form.nombre.value.trim();
      var wa = soloDigitos(form.whatsapp.value);
      var correo = form.correo.value.trim();
      var ok = true;
      ok = marcar(form.nombre.closest('.campo'), nombre.length >= 3) && ok;
      ok = marcar(form.whatsapp.closest('.campo'), wa.length === 10) && ok;
      ok = marcar(form.correo.closest('.campo'), reCorreo.test(correo)) && ok;
      ['edad', 'meta', 'aportacion', 'cuando'].forEach(function (g) {
        ok = marcar(form.querySelector('[data-grupo="' + g + '"]'), !!valorRadio(form, g)) && ok;
      });
      ok = marcar(form.querySelector('.consentimiento-wrap'), form.acepto.checked) && ok;
      var aviso = form.querySelector('.aviso-envio');
      if (!ok) { aviso.textContent = 'Revisa los campos marcados para continuar.'; aviso.classList.add('visible'); return; }

      var aport = valorRadio(form, 'aportacion');
      var cuando = valorRadio(form, 'cuando');
      var etiquetas = ['NUEVO LEAD EDUCACIÓN'];
      if (aport === 'Menos de $3,000 MXN') etiquetas.push('PRESUPUESTO INSUFICIENTE');
      else {
        etiquetas.push('CALIFICADO');
        var alto = aport !== '$3,000 a $4,999 MXN';
        var pronto = cuando === 'Lo antes posible' || cuando === 'Durante los próximos 30 días';
        if (alto && pronto) etiquetas.push('ALTA PRIORIDAD');
      }
      var eventId = idEvento();
      var datos = {
        tipo: 'asesoria',
        nombre: nombre, whatsapp: '+52' + wa, correo: correo,
        edad_hijo_menor: valorRadio(form, 'edad'),
        meta_educativa: valorRadio(form, 'meta'),
        aportacion_mensual: aport,
        cuando_comenzar: cuando,
        etiquetas: etiquetas,
        fuente: 'Landing ahorro universitario',
        utm: leer('utm') || {},
        event_id: eventId,
        fecha: new Date().toISOString()
      };
      var boton = form.querySelector('button[type=submit]');
      boton.disabled = true; boton.textContent = 'ENVIANDO…'; aviso.classList.remove('visible');
      enviar(datos).then(function () {
        guardar('lead', { nombre: nombre, correo: correo, whatsapp: '+52' + wa, eventId: eventId });
        evento('Lead', { content_name: 'Asesoria educativa' }, eventId);
        location.href = 'gracias.html';
      }).catch(function () {
        boton.disabled = false; boton.textContent = 'CONTINUAR PARA ELEGIR FECHA Y HORA';
        aviso.textContent = 'No pudimos enviar tus datos. Revisa tu conexión e inténtalo de nuevo.';
        aviso.classList.add('visible');
      });
    });
  }

  /* ---------- Formulario del webinar ---------- */
  function iniciarFormWebinar() {
    var form = document.getElementById('formWebinar');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nombre = form.wNombre.value.trim();
      var wa = soloDigitos(form.wWhatsapp.value);
      var correo = form.wCorreo.value.trim();
      var ok = true;
      ok = marcar(form.wNombre.closest('.campo'), nombre.length >= 2) && ok;
      ok = marcar(form.wWhatsapp.closest('.campo'), wa.length === 10) && ok;
      ok = marcar(form.wCorreo.closest('.campo'), reCorreo.test(correo)) && ok;
      ok = marcar(form.querySelector('.consentimiento-wrap'), form.wAcepto.checked) && ok;
      if (!ok) return;
      var eventId = idEvento();
      var boton = form.querySelector('button[type=submit]');
      boton.disabled = true; boton.textContent = 'ENVIANDO…';
      enviar({
        tipo: 'webinar', nombre: nombre, whatsapp: '+52' + wa, correo: correo,
        fuente: 'Landing ahorro universitario', utm: leer('utm') || {}, event_id: eventId, fecha: new Date().toISOString()
      }).then(function () {
        evento('CompleteRegistration', { content_name: 'Webinar seguro de ahorro educativo' }, eventId);
        if (C.linkWebinar && C.linkWebinar !== '#') { location.href = C.linkWebinar; return; }
        form.innerHTML = '<h3 class="titulo-l" style="font-size:30px">¡Listo, ' + nombre.replace(/[<>&"]/g, '') +
          '!</h3><p>Tu lugar en el webinar está apartado. Te enviamos el link de acceso por WhatsApp y correo.</p>';
      }).catch(function () {
        boton.disabled = false; boton.textContent = 'REGÍSTRATE GRATIS';
        alertaSuave(form, 'No pudimos registrarte. Inténtalo de nuevo.');
      });
    });
  }
  function alertaSuave(form, texto) {
    var p = form.querySelector('.aviso-envio');
    if (p) { p.textContent = texto; p.classList.add('visible'); }
  }

  /* ---------- Links configurables ---------- */
  function aplicarLinks() {
    document.querySelectorAll('[data-link="guia"]').forEach(function (a) {
      a.href = C.linkGuia || '#';
      a.addEventListener('click', function () { evento('InitiateCheckout', { content_name: 'Guia de planeacion educativa' }); });
    });
    if (C.asesoriaGratuitaConfirmada) {
      document.querySelectorAll('[data-solo-si-gratuita]').forEach(function (el) { el.hidden = false; });
    }
  }

  /* ---------- Página de gracias: Calendly ---------- */
  function iniciarGracias() {
    var caja = document.getElementById('calendly');
    if (!caja) return;
    var lead = leer('lead') || {};
    var utm = leer('utm') || {};
    var nombre = lead.nombre || '';
    var primerNombre = nombre ? nombre.split(' ')[0] : '';
    document.querySelectorAll('[data-nombre-coma]').forEach(function (el) { el.textContent = primerNombre ? ', ' + primerNombre : ''; });

    var url = new URL(C.calendlyUrl);
    url.searchParams.set('hide_gdpr_banner', '1');
    url.searchParams.set('primary_color', 'c9a96e');
    if (lead.nombre) url.searchParams.set('name', lead.nombre);
    if (lead.correo) url.searchParams.set('email', lead.correo);
    CAMPOS_UTM.forEach(function (k) { if (utm[k] && k !== 'fbclid') url.searchParams.set(k, utm[k]); });
    caja.setAttribute('data-url', url.toString());
    document.querySelectorAll('[data-link="calendly"]').forEach(function (a) { a.href = url.toString(); });

    // Carga el widget de Calendly después de poner la URL
    var s = document.createElement('script');
    s.src = 'https://assets.calendly.com/assets/external/widget.js';
    s.async = true;
    document.body.appendChild(s);

    // Cuando Calendly confirma la cita
    window.addEventListener('message', function (e) {
      if (!e.data || typeof e.data.event !== 'string' || e.data.event.indexOf('calendly.') !== 0) return;
      if (e.data.event === 'calendly.event_scheduled') {
        evento('Schedule', { content_name: 'Asesoria con Carlos Montemayor' });
        enviar({ tipo: 'cita_agendada', correo: lead.correo || '', whatsapp: lead.whatsapp || '', etiquetas: ['CITA AGENDADA'],
                 calendly: e.data.payload || {}, fecha: new Date().toISOString() }).catch(function () {});
        document.getElementById('estadoPendiente').classList.remove('activo');
        document.getElementById('estadoConfirmada').classList.add('activo');
        window.scrollTo(0, 0);
      }
    });
  }

  /* ---------- Arranque ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    cargarPixel();
    capturarUtm();
    aplicarLinks();
    iniciarCalculadora();
    iniciarFormAsesoria();
    iniciarFormWebinar();
    iniciarGracias();
  });
})();
