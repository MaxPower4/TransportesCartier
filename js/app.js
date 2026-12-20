// Transportes Cartier · interacciones de la página (sin dependencias)
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  // Año actual y años de experiencia
  var anio = new Date().getFullYear();
  document.getElementById('anio').textContent = anio;
  document.getElementById('anios').textContent = anio - 2006;

  // Sombra en la cabecera al hacer scroll
  var cabecera = document.getElementById('cabecera');
  var flotante = document.querySelector('.flotante-llamar');
  function sombra() {
    cabecera.classList.toggle('con-sombra', window.scrollY > 10);
    // El botón flotante de llamada aparece al pasar la portada (que ya tiene sus botones)
    flotante.classList.toggle('visible', window.scrollY > window.innerHeight * 0.8);
  }
  window.addEventListener('scroll', sombra, { passive: true });
  sombra();

  // Menú móvil
  var boton = document.getElementById('menuBoton');
  var menu = document.getElementById('menu');
  function cerrarMenu() {
    menu.classList.remove('abierto');
    boton.setAttribute('aria-expanded', 'false');
    boton.setAttribute('aria-label', 'Abrir menú');
  }
  boton.addEventListener('click', function () {
    var abierto = menu.classList.toggle('abierto');
    boton.setAttribute('aria-expanded', String(abierto));
    boton.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
  });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) cerrarMenu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrarMenu(); });

  // Enlace activo del menú según la sección visible
  var enlaces = menu.querySelectorAll('a[href^="#"]');
  if ('IntersectionObserver' in window) {
    var obsSecciones = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (!en.isIntersecting) return;
        enlaces.forEach(function (a) { a.classList.toggle('activo', a.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { obsSecciones.observe(s); });

    // Aparición suave de bloques
    var obsRevelar = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('visible'); obsRevelar.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.revelar').forEach(function (el) { obsRevelar.observe(el); });
  } else {
    document.querySelectorAll('.revelar').forEach(function (el) { el.classList.add('visible'); });
  }

  // Visor de la galería
  var visor = document.getElementById('visor');
  var visorImg = document.getElementById('visorImg');
  var fotos = Array.prototype.slice.call(document.querySelectorAll('.galeria__item'));
  var actual = 0;
  function mostrar(i) {
    actual = (i + fotos.length) % fotos.length;
    var item = fotos[actual];
    visorImg.src = item.getAttribute('data-grande');
    visorImg.alt = item.querySelector('img').alt;
  }
  if (visor && typeof visor.showModal === 'function') {
    fotos.forEach(function (item, i) {
      item.addEventListener('click', function () { mostrar(i); visor.showModal(); });
    });
    document.getElementById('visorCerrar').addEventListener('click', function () { visor.close(); });
    document.getElementById('visorAnt').addEventListener('click', function () { mostrar(actual - 1); });
    document.getElementById('visorSig').addEventListener('click', function () { mostrar(actual + 1); });
    visor.addEventListener('click', function (e) { if (e.target === visor) visor.close(); });
    visor.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') mostrar(actual - 1);
      if (e.key === 'ArrowRight') mostrar(actual + 1);
    });
    var inicioX = null;
    visor.addEventListener('touchstart', function (e) { inicioX = e.touches[0].clientX; }, { passive: true });
    visor.addEventListener('touchend', function (e) {
      if (inicioX === null) return;
      var dx = e.changedTouches[0].clientX - inicioX;
      if (Math.abs(dx) > 50) mostrar(actual + (dx < 0 ? 1 : -1));
      inicioX = null;
    });
  } else {
    // Navegadores sin <dialog>: abrir la foto grande directamente
    fotos.forEach(function (item) {
      item.addEventListener('click', function () { window.open(item.getAttribute('data-grande'), '_blank'); });
    });
  }

  // Formulario de contacto
  var form = document.getElementById('formulario');
  var estado = document.getElementById('formEstado');
  var reEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function validar() {
    var ok = true;
    form.querySelectorAll('[required]').forEach(function (campo) {
      var valido = campo.type === 'checkbox'
        ? campo.checked
        : campo.value.trim() !== '' && (campo.type !== 'email' || reEmail.test(campo.value.trim()));
      campo.closest('.campo').classList.toggle('error', !valido);
      campo.setAttribute('aria-invalid', String(!valido));
      if (!valido && ok) { campo.focus(); ok = false; }
    });
    return ok;
  }
  form.addEventListener('input', function (e) {
    var c = e.target.closest('.campo');
    if (c) c.classList.remove('error');
  });
  form.addEventListener('change', function (e) {
    var c = e.target.closest('.campo');
    if (c) c.classList.remove('error');
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    estado.className = 'formulario__estado';
    if (!validar()) {
      estado.textContent = 'Revisa los campos marcados en rojo y acepta la política de privacidad.';
      estado.classList.add('mal');
      return;
    }
    var enviar = form.querySelector('button[type="submit"]');
    enviar.disabled = true;
    estado.textContent = 'Enviando…';

    fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { 'Accept': 'application/json' }
    })
      .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
      .then(function (res) {
        if (res.ok) {
          estado.textContent = '¡Gracias! Hemos recibido tu mensaje y te responderemos pronto.';
          estado.classList.add('ok');
          form.reset();
        } else {
          throw new Error(res.error || 'error');
        }
      })
      .catch(function () {
        estado.textContent = 'No se ha podido enviar. Llámanos al 973 50 16 39 o escribe a cartiertransport@hotmail.es.';
        estado.classList.add('mal');
      })
      .then(function () { enviar.disabled = false; });
  });
})();
