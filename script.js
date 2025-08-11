let cart = JSON.parse(localStorage.getItem('drip-cart')) || [];
let user = JSON.parse(localStorage.getItem('drip-user')) || {};
let reviews = JSON.parse(localStorage.getItem('drip-reviews')) || [];
let orders = JSON.parse(localStorage.getItem('drip-orders')) || [];
let products = JSON.parse(localStorage.getItem('drip-products')) || [
  { id: 1, name: "Худи 'Neon Glow'", price: 7990, img: "https://images.unsplash.com/photo-1521305998549-1ab08462614e?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80" },
  { id: 2, name: "Куртка 'Drill Night'", price: 13500, img: "https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80" },
  { id: 3, name: "Штаны 'Sk8 Rebel'", price: 5900, img: "https://images.unsplash.com/photo-1542272604-787c3835535d?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80" },
  { id: 4, name: "Кепка 'Drip King'", price: 2500, img: "https://images.unsplash.com/photo-1583510012550-39e4077b3103?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80" }
];

function saveData() {
  localStorage.setItem('drip-cart', JSON.stringify(cart));
  localStorage.setItem('drip-user', JSON.stringify(user));
  localStorage.setItem('drip-reviews', JSON.stringify(reviews));
  localStorage.setItem('drip-orders', JSON.stringify(orders));
  localStorage.setItem('drip-products', JSON.stringify(products));
}

function updateCartCount() {
  const el = document.getElementById('cart-count');
  if (el) el.textContent = `(${cart.length})`;
}

// === Рендер товаров ===
function renderProducts() {
  const container = document.getElementById('products');
  if (!container) return;
  container.innerHTML = '';
  products.forEach(p => {
    const div = document.createElement('div');
    div.className = 'product';
    div.innerHTML = `
      <img src="${p.img}" alt="${p.name}">
      <h3>${p.name}</h3>
      <p class="price">${p.price} ₽</p>
      <button class="btn" onclick="addToCart(${p.id})">Добавить</button>
    `;
    container.appendChild(div);
  });
}

function addToCart(id) {
  const product = products.find(p => p.id === id);
  if (!cart.find(item => item.id === id)) {
    cart.push(product);
    saveData();
    updateCartCount();
    alert(`${product.name} добавлен в корзину!`);
  } else {
    alert('Уже в корзине!');
  }
}

// === Отзывы ===
function addReview() {
  const name = document.getElementById('review-name').value || user.name || 'Аноним';
  const text = document.getElementById('review-text').value;
  if (!text) return alert('Напишите отзыв!');
  reviews.push({ id: Date.now(), name, text });
  saveData();
  renderReviews();
  document.getElementById('review-text').value = '';
}

function renderReviews() {
  const container = document.getElementById('reviews-list');
  if (!container) return;
  container.innerHTML = '';
  reviews.slice(-5).reverse().forEach(r => {
    const div = document.createElement('div');
    div.className = 'review';
    div.innerHTML = `<strong>${r.name}:</strong> ${r.text}`;
    container.appendChild(div);
  });
}

// === Корзина ===
function renderCart() {
  const container = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total');
  if (!container) return;

  container.innerHTML = '';
  if (cart.length === 0) {
    container.innerHTML = '<p>Корзина пуста. <a href="index.html">Вернуться в магазин</a></p>';
    if (document.querySelector('.payment-form')) {
      document.querySelector('.payment-form').style.display = 'none';
    }
    return;
  }

  let total = 0;
  cart.forEach(item => {
    total += item.price;
    const div = document.createElement('div');
    div.className = 'cart-item';
    div.innerHTML = `<img src="${item.img}" width="60"> <span>${item.name}</span> <span>${item.price} ₽</span>`;
    container.appendChild(div);
  });

  if (totalEl) totalEl.innerHTML = `Итого: <strong>${total} ₽</strong>`;
}

// === Оплата через Telegram ===
function processPayment() {
  const name = document.getElementById('user-name').value || 'Клиент';
  const email = document.getElementById('user-email').value || 'Не указан';
  const botUsername = 'your_bot_username'; // ← Замени на имя своего бота

  if (cart.length === 0) {
    alert('Корзина пуста!');
    return;
  }

  const total = cart.reduce((sum, item) => sum + item.price, 0);
  const orderId = 'ORDER-' + Date.now();

  const order = {
    id: orderId,
    items: [...cart],
    total,
    email,
    name,
    date: new Date().toLocaleString(),
    status: 'ожидает оплату'
  };

  orders.push(order);
  saveData();

  // Сохраняем имя
  if (document.getElementById('user-name').value) {
    user.name = document.getElementById('user-name').value;
    user.email = email;
    saveData();
  }

  // Ссылка на Telegram
  const message = encodeURIComponent(
    `Новый заказ!\nID: ${orderId}\nИмя: ${name}\nEmail: ${email}\nСумма: ${total} ₽`
  );
  const telegramLink = `https://t.me/${botUsername}?start=${orderId}`;

  window.open(telegramLink, '_blank');
  alert(`Заказ №${orderId} создан!\nПереходим в Telegram для оплаты...`);
  setTimeout(() => window.location.href = 'profile.html', 1500);
}

// === Личный кабинет ===
function renderProfile() {
  document.getElementById('user-name').textContent = user.name || 'Не указано';
  document.getElementById('user-email').textContent = user.email || 'Не указано';

  const ordersEl = document.getElementById('orders-list');
  if (!ordersEl) return;

  if (orders.length === 0) {
    ordersEl.innerHTML = '<p>Заказов пока нет.</p>';
    return;
  }

  ordersEl.innerHTML = '';
  orders.slice(-10).reverse().forEach(o => {
    const div = document.createElement('div');
    div.className = 'review';
    div.innerHTML = `
      <strong>Заказ №${o.id}</strong><br>
      ${o.date}<br>
      ${o.total} ₽<br>
      Статус: ${o.status}
    `;
    ordersEl.appendChild(div);
  });
}

// === Инициализация ===
document.addEventListener('DOMContentLoaded', () => {
  if (window.location.pathname.includes('index.html') || window.location.pathname === '/') {
    renderProducts();
    renderReviews();
  } else if (window.location.pathname.includes('cart.html')) {
    renderCart();
  } else if (window.location.pathname.includes('profile.html')) {
    renderProfile();
  }
  updateCartCount();
});