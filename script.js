const cartModal = document.getElementById('cart-modal');
let cart = [];

function initTheme() {
  const savedTheme = localStorage.getItem('theme') || 'light';
  setTheme(savedTheme);

  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', toggleTheme);
  }
}

function setTheme(theme) {
  document.body.dataset.theme = theme;
  localStorage.setItem('theme', theme);

  const icon = document.querySelector('#theme-toggle i');
  if (icon) {
    icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
  }
}

function toggleTheme() {
  const nextTheme = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(nextTheme);
}

function initAddToCart() {
  document.querySelectorAll('.add-to-cart').forEach(button => {
    button.addEventListener('click', () => {
      const name = button.dataset.name;
      const price = parseInt(button.dataset.price, 10) || 0;
      addToCart(name, price);
    });
  });
}

function initCartModal() {
  if (!cartModal) {
    return;
  }

  cartModal.setAttribute('aria-hidden', 'true');
  cartModal.addEventListener('click', event => {
    if (event.target === cartModal) {
      hideCart();
    }
  });

  cartModal.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      hideCart();
    }
  });
}

function initSwiper() {
  if (typeof Swiper === 'undefined') {
    return;
  }

  new Swiper('.mySwiper', {
    loop: true,
    pagination: {
      el: '.swiper-pagination',
      clickable: true,
      renderBullet: (index, className) => `<span class="${className}">${index + 1}</span>`,
    },
    autoHeight: true,
  });
}

function addToCart(name, price) {
  const item = cart.find(product => product.name === name);

  if (item) {
    item.quantity += 1;
  } else {
    cart.push({ name, price, quantity: 1 });
  }

  saveCart();
  updateCartDisplay();
  showNotification(`${name} добавлен в корзину`);
}

function removeFromCart(index) {
  cart.splice(index, 1);
  saveCart();
  updateCartDisplay();
}

function changeQuantity(index, delta) {
  cart[index].quantity += delta;
  if (cart[index].quantity <= 0) {
    removeFromCart(index);
    return;
  }
  saveCart();
  updateCartDisplay();
}

function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
}

function loadCart() {
  const savedCart = localStorage.getItem('cart');
  if (savedCart) {
    cart = JSON.parse(savedCart);
  }
}

function updateCartDisplay() {
  const cartCount = document.getElementById('cart-count');
  const cartCountMain = document.getElementById('cart-count-main');
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  if (cartCount) {
    cartCount.textContent = totalItems;
  }

  if (cartCountMain) {
    cartCountMain.textContent = totalItems;
  }
}

function showCart() {
  if (!cartModal) {
    return;
  }

  const cartItems = document.getElementById('cart-items');
  const cartTotal = document.getElementById('cart-total');

  cartItems.innerHTML = '';

  if (cart.length === 0) {
    cartItems.innerHTML = '<p>Корзина пуста</p>';
    cartTotal.textContent = '0';
  } else {
    let total = 0;

    cart.forEach((item, index) => {
      const itemTotal = item.price * item.quantity;
      total += itemTotal;

      const itemDiv = document.createElement('div');
      itemDiv.className = 'cart-item';
      itemDiv.innerHTML = `
        <div class="cart-item-info">
          <span class="cart-item-name">${item.name}</span>
          <span class="cart-item-price">${item.price} сом × ${item.quantity}</span>
        </div>
        <div class="cart-item-controls">
          <button onclick="changeQuantity(${index}, -1)" aria-label="Уменьшить количество ${item.name}">-</button>
          <span aria-label="Количество ${item.name}">${item.quantity}</span>
          <button onclick="changeQuantity(${index}, 1)" aria-label="Увеличить количество ${item.name}">+</button>
          <button onclick="removeFromCart(${index})" class="remove-btn" aria-label="Удалить ${item.name} из корзины">Удалить</button>
        </div>
      `;

      cartItems.appendChild(itemDiv);
    });

    cartTotal.textContent = total;
  }

  cartModal.style.display = 'flex';
  cartModal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  cartModal.focus();
}

function hideCart() {
  if (!cartModal) {
    return;
  }

  cartModal.style.display = 'none';
  cartModal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = 'auto';
}

function placeOrder() {
  if (cart.length === 0) {
    alert('Корзина пуста!');
    return;
  }

  let message = 'Привет! Хочу заказать:\n\n';
  let total = 0;

  cart.forEach(item => {
    const itemTotal = item.price * item.quantity;
    total += itemTotal;
    message += `${item.name} - ${item.quantity} шт. (${itemTotal} сом)\n`;
  });

  message += `\nИтого: ${total} сом`;
  const whatsappUrl = `https://wa.me/771361427?text=${encodeURIComponent(message)}`;
  window.open(whatsappUrl, '_blank');

  cart = [];
  saveCart();
  updateCartDisplay();
  hideCart();
}

function showNotification(message) {
  const notification = document.createElement('div');
  notification.className = 'notification';
  notification.textContent = message;
  document.body.appendChild(notification);

  setTimeout(() => {
    notification.classList.add('show');
  }, 100);

  setTimeout(() => {
    notification.classList.remove('show');
    setTimeout(() => {
      if (document.body.contains(notification)) {
        document.body.removeChild(notification);
      }
    }, 300);
  }, 3000);
}

document.addEventListener('DOMContentLoaded', () => {
  loadCart();
  updateCartDisplay();
  initAddToCart();
  initCartModal();
  initTheme();
  initSwiper();
});
