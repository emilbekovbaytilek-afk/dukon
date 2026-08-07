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

function initSearch() {
  const searchInput = document.getElementById('product-search');
  const cards = document.querySelectorAll('.product-grid .card, .product-grid .card2, .product-grid .card3, .product-grid .card4');

  if (!searchInput || cards.length === 0) {
    return;
  }

  const filterCards = () => {
    const query = searchInput.value.trim().toLowerCase();

    cards.forEach(card => {
      const title = card.querySelector('h3')?.textContent.toLowerCase() || '';
      const description = card.querySelector('p')?.textContent.toLowerCase() || '';
      const matches = title.includes(query) || description.includes(query);
      card.style.display = query === '' || matches ? 'flex' : 'none';
    });
  };

  searchInput.addEventListener('input', filterCards);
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
  initSearch();
  initModernFeatures();
});

function initModernFeatures() {
  initVoiceSearch();
  initRecommendations();
  initChat();
  initNotifications();
  updateQrCode();
}

function initVoiceSearch() {
  const voiceButton = document.getElementById('voice-search-btn');
  const searchInput = document.getElementById('product-search');

  if (!voiceButton || !searchInput || !window.SpeechRecognition && !window.webkitSpeechRecognition) {
    return;
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognition();
  recognition.lang = 'ru-RU';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  voiceButton.addEventListener('click', () => {
    recognition.start();
  });

  recognition.addEventListener('result', event => {
    const transcript = event.results[0][0].transcript;
    searchInput.value = transcript;
    searchInput.dispatchEvent(new Event('input'));
  });

  recognition.addEventListener('error', () => {
    showNotification('Голосовой поиск недоступен в этом браузере.');
  });
}

function initRecommendations() {
  const recommendBtn = document.getElementById('recommend-btn');
  const output = document.getElementById('recommendation-output');
  const products = [
    'Борсок — классика с мягким вкусом',
    'Напитки — освежающий выбор для жаркого дня',
    'Клубничный пирог — сладкая свежесть',
    'Шоколадный пироженный — для настоящих сладкоежек'
  ];

  if (!recommendBtn || !output) {
    return;
  }

  recommendBtn.addEventListener('click', () => {
    const random = products[Math.floor(Math.random() * products.length)];
    output.textContent = random;
    showNotification('AI-помощник выбрал для вас');
  });
}

function initChat() {
  const openBtn = document.getElementById('open-chat-btn');
  const closeBtn = document.getElementById('close-chat-btn');
  const chatWidget = document.getElementById('chat-widget');
  const chatForm = document.getElementById('chat-form');
  const chatInput = document.getElementById('chat-input');
  const chatMessages = document.getElementById('chat-messages');

  if (!openBtn || !closeBtn || !chatWidget || !chatForm || !chatInput || !chatMessages) {
    return;
  }

  const sendBotMessage = text => {
    const message = document.createElement('div');
    message.className = 'chat-message bot';
    message.textContent = text;
    chatMessages.appendChild(message);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  };

  const sendUserMessage = text => {
    const message = document.createElement('div');
    message.className = 'chat-message user';
    message.textContent = text;
    chatMessages.appendChild(message);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  };

  openBtn.addEventListener('click', () => {
    chatWidget.setAttribute('aria-hidden', 'false');
    chatInput.focus();
  });

  closeBtn.addEventListener('click', () => {
    chatWidget.setAttribute('aria-hidden', 'true');
  });

  chatForm.addEventListener('submit', event => {
    event.preventDefault();
    const text = chatInput.value.trim();
    if (!text) {
      return;
    }
    sendUserMessage(text);
    chatInput.value = '';
    const lower = text.toLowerCase();
    if (lower.includes('привет') || lower.includes('здравствуйте')) {
      sendBotMessage('Привет! Чем могу помочь?');
    } else if (lower.includes('торт') || lower.includes('выпечка')) {
      sendBotMessage('Я рекомендую попробовать борсок и клубничный пирог. Хотите оформить заказ?');
    } else if (lower.includes('цена')) {
      sendBotMessage('Цена указана на странице цен. Нажмите «цены» в навигации.');
    } else {
      sendBotMessage('Спасибо за сообщение! Наш менеджер ответит как можно быстрее.');
    }
  });
}

function initNotifications() {
  const notifyBtn = document.getElementById('notify-permission-btn');
  const readyBtn = document.getElementById('notify-ready-btn');

  if (!notifyBtn || !readyBtn || !('Notification' in window)) {
    return;
  }

  notifyBtn.addEventListener('click', () => {
    Notification.requestPermission().then(permission => {
      if (permission === 'granted') {
        showNotification('Уведомления включены');
      } else {
        showNotification('Уведомления не разрешены');
      }
    });
  });

  readyBtn.addEventListener('click', () => {
    if (Notification.permission === 'granted') {
      new Notification('Заказ готов', {
        body: 'Ваш заказ готовится. Мы скоро сообщим, когда его можно будет забрать.',
      });
    } else {
      showNotification('Сначала разрешите уведомления');
    }
  });
}

function updateQrCode() {
  const qrImage = document.getElementById('order-qr');
  if (!qrImage) {
    return;
  }

  const text = encodeURIComponent('Заказать Бал татым: https://wa.me/771361427');
  qrImage.src = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${text}`;
}
