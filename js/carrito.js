/* =========================================================
   MARICÉ STORE — Carrito de compras (localStorage)
   ========================================================= */
(function () {

  var STORAGE_KEY = 'marice_cart';
  var WHATSAPP_NUMBER = '51927135672'; // TODO: reemplazar por el número real de la tienda

  /* ---------- Utilidades de datos ---------- */
  function getCart() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    updateCartBadge();
  }

  function addToCart(product) {
    var cart = getCart();
    var existing = cart.find(function (p) { return p.id === product.id; });
    if (existing) {
      existing.qty += 1;
    } else {
      product.qty = 1;
      cart.push(product);
    }
    saveCart(cart);
    showToast(product.name);
  }

  function updateQty(id, delta) {
    var cart = getCart();
    var item = cart.find(function (p) { return p.id === id; });
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      cart = cart.filter(function (p) { return p.id !== id; });
    }
    saveCart(cart);
    renderCartPage();
  }

  function removeFromCart(id) {
    var cart = getCart().filter(function (p) { return p.id !== id; });
    saveCart(cart);
    renderCartPage();
  }

  function clearCart() {
    saveCart([]);
    renderCartPage();
  }

  function cartCount() {
    return getCart().reduce(function (sum, p) { return sum + p.qty; }, 0);
  }

  function cartTotal() {
    return getCart().reduce(function (sum, p) { return sum + p.qty * p.price; }, 0);
  }

  function formatPrice(n) {
    return 'S/ ' + n.toFixed(2);
  }

  /* ---------- Badge del carrito (en todas las páginas) ---------- */
  function updateCartBadge() {
    var badges = document.querySelectorAll('.nav-cart-badge');
    var count = cartCount();
    badges.forEach(function (badge) {
      badge.textContent = count;
      if (count === 0) {
        badge.classList.add('hide');
      } else {
        badge.classList.remove('hide');
      }
    });
  }

  /* ---------- Toast "Añadido al carrito" ---------- */
  var toastTimeout;
  function showToast(name) {
    var toast = document.getElementById('miniToast');
    if (!toast) return;
    toast.innerHTML = '<i class="fa-solid fa-circle-check"></i><span><strong>' +
      name + '</strong> se añadió al carrito</span>';
    toast.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(function () {
      toast.classList.remove('show');
    }, 2200);
  }

  /* ---------- Botones "Añadir al carrito" en tarjetas de producto ---------- */
  function bindAddToCartButtons() {
    document.querySelectorAll('.btn-add-cart[data-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var product = {
          id: btn.getAttribute('data-id'),
          name: btn.getAttribute('data-name'),
          price: parseFloat(btn.getAttribute('data-price')),
          img: btn.getAttribute('data-img')
        };
        addToCart(product);

        var original = btn.innerHTML;
        btn.innerHTML = '<i class="fa-solid fa-check"></i>';
        btn.classList.add('animate__animated', 'animate__tada');
        setTimeout(function () {
          btn.innerHTML = original;
          btn.classList.remove('animate__animated', 'animate__tada');
        }, 900);
      });
    });
  }

  /* ---------- Render de la página del carrito ---------- */
  function renderCartPage() {
    var container = document.getElementById('cartContainer');
    if (!container) return; // no estamos en carrito.html

    var cart = getCart();
    var emptyEl = document.getElementById('cartEmpty');
    var contentEl = document.getElementById('cartContent');

    if (cart.length === 0) {
      if (emptyEl) emptyEl.style.display = 'block';
      if (contentEl) contentEl.style.display = 'none';
      return;
    }

    if (emptyEl) emptyEl.style.display = 'none';
    if (contentEl) contentEl.style.display = '';

    var listEl = document.getElementById('cartList');
    listEl.innerHTML = '';

    cart.forEach(function (item) {
      var subtotal = item.qty * item.price;
      var row = document.createElement('div');
      row.className = 'cart-item';
      row.innerHTML =
        '<div class="cart-item-img"><img src="' + item.img + '" alt="' + item.name + '"></div>' +
        '<div class="cart-item-info">' +
          '<div class="cart-item-name">' + item.name + '</div>' +
          '<div class="cart-item-price">' + formatPrice(item.price) + '</div>' +
        '</div>' +
        '<div class="cart-qty">' +
          '<button type="button" aria-label="Restar" data-action="dec">-</button>' +
          '<span>' + item.qty + '</span>' +
          '<button type="button" aria-label="Sumar" data-action="inc">+</button>' +
        '</div>' +
        '<div class="cart-item-subtotal">' + formatPrice(subtotal) + '</div>' +
        '<button type="button" class="cart-item-remove" aria-label="Eliminar"><i class="fa-solid fa-trash"></i></button>';

      row.querySelector('[data-action="inc"]').addEventListener('click', function () {
        updateQty(item.id, 1);
      });
      row.querySelector('[data-action="dec"]').addEventListener('click', function () {
        updateQty(item.id, -1);
      });
      row.querySelector('.cart-item-remove').addEventListener('click', function () {
        removeFromCart(item.id);
      });

      listEl.appendChild(row);
    });

    var subtotalGeneral = cartTotal();
    document.getElementById('cartSubtotal').textContent = formatPrice(subtotalGeneral);
    document.getElementById('cartTotal').textContent = formatPrice(subtotalGeneral);
    document.getElementById('cartCountLabel').textContent = cartCount();

    var checkoutBtn = document.getElementById('checkoutWhatsapp');
    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', function () {
        var lineas = cart.map(function (item) {
          return '- ' + item.qty + 'x ' + item.name + ' (' + formatPrice(item.price) + ' c/u)';
        }).join('%0A');
        var texto = 'Hola Maricé Store, quiero confirmar mi pedido:%0A' + lineas +
          '%0A%0ATotal: ' + formatPrice(subtotalGeneral);
        var url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + texto;
        window.open(url, '_blank');
      }, { once: true });
    }

    var clearBtn = document.getElementById('clearCart');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (confirm('¿Vaciar todo el carrito?')) clearCart();
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    updateCartBadge();
    bindAddToCartButtons();
    renderCartPage();
  });

})();
