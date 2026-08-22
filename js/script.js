document.addEventListener('DOMContentLoaded', function () {

  /* ============ Año dinámico en el footer ============ */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ============ Navbar: fondo sólido al hacer scroll ============ */
  var nav = document.getElementById('mainNav');
  var backTop = document.getElementById('backTop');

  function onScroll() {
    if (window.scrollY > 60) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
    if (backTop) {
      if (window.scrollY > 500) {
        backTop.classList.add('show');
      } else {
        backTop.classList.remove('show');
      }
    }
  }
  window.addEventListener('scroll', onScroll);
  onScroll();

  /* ============ Cerrar el menú móvil al elegir un enlace ============ */
  var navLinks = document.querySelectorAll('#navMenu .nav-link');
  var navMenu = document.getElementById('navMenu');
  navLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      if (navMenu.classList.contains('show')) {
        var collapse = bootstrap.Collapse.getOrCreateInstance(navMenu);
        collapse.hide();
      }
    });
  });

  /* ============ Reveal on scroll (usa Animate.css) ============ */
  var revealEls = document.querySelectorAll('.reveal');
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        var animClass = entry.target.getAttribute('data-anim') || 'animate__fadeInUp';
        entry.target.classList.add('in-view', animClass);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach(function (el) { observer.observe(el); });

  /* ============ Favoritos (corazón) ============ */
  document.querySelectorAll('.product-fav').forEach(function (btn) {
    btn.addEventListener('click', function () {
      btn.classList.toggle('active');
      var icon = btn.querySelector('i');
      if (btn.classList.contains('active')) {
        icon.classList.remove('fa-regular');
        icon.classList.add('fa-solid');
        btn.classList.add('animate__animated', 'animate__heartBeat');
      } else {
        icon.classList.remove('fa-solid');
        icon.classList.add('fa-regular');
      }
    });
  });

  /* ============ Filtros del catálogo ============ */
  var pills = document.querySelectorAll('.filter-pill');
  var items = document.querySelectorAll('.product-item');
  pills.forEach(function (pill) {
    pill.addEventListener('click', function () {
      pills.forEach(function (p) { p.classList.remove('active'); });
      pill.classList.add('active');
      var filter = pill.getAttribute('data-filter');

      items.forEach(function (item) {
        var cats = item.getAttribute('data-cat') || '';
        if (filter === 'all' || cats.indexOf(filter) !== -1) {
          item.style.display = '';
          item.querySelector('.product-card, .product-item > div')
            .classList.add('animate__animated', 'animate__fadeIn');
        } else {
          item.style.display = 'none';
        }
      });
    });
  });

  /* ============ Formulario de contacto -> WhatsApp ============ */
  var form = document.getElementById('contactForm');
  var WHATSAPP_NUMBER = '51927135672'; // TODO: reemplazar por el número real de la tienda

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var inputs = form.querySelectorAll('input, textarea');
      var nombre = inputs[0].value.trim();
      var telefono = inputs[1].value.trim();
      var correo = inputs[2].value.trim();
      var mensaje = inputs[3].value.trim();

      var texto = 'Hola Maricé Store, soy ' + nombre +
        '. Mi teléfono: ' + telefono +
        (correo ? '. Correo: ' + correo : '') +
        '. Mensaje: ' + mensaje;

      var url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(texto);
      window.open(url, '_blank');
    });
  }

});
