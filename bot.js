const TelegramBot = require('node-telegram-bot-api');
const fs = require('fs');

// === НАСТРОЙКИ ===
const TOKEN = '7500625991:AAGIlMQ6q7IiYAm2y56gn-V2tvXDxXAzSw0'; // 
const ADMIN_CHAT_ID = 1878704651; // 

const bot = new TelegramBot(TOKEN, { polling: true });

let orders = {};
try {
  orders = JSON.parse(fs.readFileSync('./orders.json', 'utf8'));
} catch (e) {
  orders = {};
}

function saveOrders() {
  fs.writeFileSync('./orders.json', JSON.stringify(orders, null, 2));
}

// === Обработка /start ORDER123 ===
bot.onText(/\/start (.+)/, (msg, match) => {
  const chatId = msg.from.id;
  const ref = match[1];

  if (ref.startsWith('ORDER-')) {
    const orderId = ref;

    if (orders[orderId]) {
      bot.sendMessage(chatId, `🛒 Заказ №${orderId} уже зарегистрирован!`);
      return;
    }

    orders[orderId] = {
      userId: chatId,
      userName: msg.from.first_name,
      status: 'новый',
      date: new Date().toISOString()
    };
    saveOrders();

    bot.sendMessage(chatId, `
🎉 Спасибо за заказ, ${msg.from.first_name}!

📦 Заказ №${orderId} принят!
💰 Ожидаем оплату.
📬 Админ свяжется с вами для подтверждения.

💬 Напишите, как удобно оплатить: СБП, перевод, USDT?
    `.trim(), { parse_mode: 'Markdown' });

    bot.sendMessage(1878704651, `
🚨 НОВЫЙ ЗАКАЗ
├ №: ${orderId}
├ Пользователь: @${msg.from.username || 'no_username'}
├ ID: ${chatId}
└ Дата: ${new Date().toLocaleString()}
    `.trim());
  } else {
    bot.sendMessage(chatId, 'Привет! Используй ссылку с сайта.');
  }
});

bot.onText(/\/start/, (msg) => {
  bot.sendMessage(msg.chat.id, `
👋 Добро пожаловать в *Drip City Bot*!

Чтобы оформить заказ:
1. Перейдите на сайт
2. Нажмите "Оплатить через Telegram"
3. Бот примет заказ

📬 Админ свяжется с вами.
    `.trim(), { parse_mode: 'Markdown' });
});

// === Админ-команды ===

bot.onText(/\/orders/, (msg) => {
  if (msg.chat.id !== ADMIN_CHAT_ID) return;

  if (Object.keys(orders).length === 0) {
    bot.sendMessage(msg.chat.id, 'Заказов нет.');
    return;
  }

  let list = '📋 Заказы:\n\n';
  Object.entries(orders).forEach(([id, o]) => {
    list += `🔹 ${id}\n   ${o.userName} | ${o.status}\n\n`;
  });
  bot.sendMessage(msg.chat.id, list);
});

bot.onText(/\/complete (.+)/, (msg, match) => {
  if (msg.chat.id !== ADMIN_CHAT_ID) return;

  const orderId = match[1];
  if (!orders[orderId]) {
    bot.sendMessage(msg.chat.id, '❌ Не найден.');
    return;
  }

  orders[orderId].status = 'оплачен';
  saveOrders();

  bot.sendMessage(orders[orderId].userId, `✅ Заказ №${orderId} оплачен! Спасибо!`);
  bot.sendMessage(msg.chat.id, `✅ Заказ №${orderId} отмечен.`);
});

bot.on('message', (msg) => {
  if (msg.chat.id !== ADMIN_CHAT_ID || !msg.reply_to_message) return;
  if (!msg.reply_to_message.forward_from) return;

  const clientChatId = msg.reply_to_message.forward_from.id;
  bot.copyMessage(clientChatId, msg.chat.id, msg.message_id)
    .then(() => bot.sendMessage(ADMIN_CHAT_ID, '📨 Отправлено'))
    .catch(() => bot.sendMessage(ADMIN_CHAT_ID, '❌ Ошибка'));
});

console.log('Telegram-бот запущен...');