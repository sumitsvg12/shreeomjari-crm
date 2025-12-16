// services/whatsappAdmin.js
require('dotenv').config();

const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

const adminNumber = process.env.ADMIN_WHATSAPP;

let isReady = false;

// ----- Initialize WhatsApp Client -----
const client = new Client({
  puppeteer: {
    headless: true, // headless mode for cloud servers
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-accelerated-2d-canvas',
      '--no-first-run',
      '--no-zygote',
      '--single-process',
      '--disable-gpu'
    ],
  },
  authStrategy: new LocalAuth({ clientId: "adminSession" }) // allows multiple sessions if needed
});

// QR Code generation (first-time login)
client.on('qr', qr => {
  console.log("📱 Scan this QR code with ADMIN WhatsApp:");
  qrcode.generate(qr, { small: true });
});

// Client ready
client.on('ready', () => {
  isReady = true;
  console.log(`✅ Admin WhatsApp (${adminNumber}) connected`);
});

// Handle disconnection
client.on('disconnected', reason => {
  isReady = false;
  console.log("⚠️ WhatsApp disconnected:", reason);
  console.log("🔄 Attempting to reconnect...");
  client.initialize(); // auto-reconnect
});

// Initialize client once
client.initialize();

// ----- Function to send WhatsApp messages -----
async function sendAdminWhatsApp(phone, message) {
  if (!isReady) {
    console.warn("⚠️ WhatsApp client not ready. Message not sent:", message);
    return;
  }

  try {
    let cleanPhone = phone.toString().replace(/\D/g, '');
    if (!cleanPhone.startsWith('91')) cleanPhone = '91' + cleanPhone;

    const chatId = `${cleanPhone}@c.us`;
    const msg = await client.sendMessage(chatId, message);
    console.log(`📩 WhatsApp message sent to ${cleanPhone}`);
    return msg;
  } catch (err) {
    console.error("❌ Error sending WhatsApp message:", err);
  }
}

// Export the function
module.exports = { sendAdminWhatsApp };
