require('dotenv').config();

const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

const adminNumber = process.env.ADMIN_WHATSAPP;
let isReady = false;
let isInitialized = false;

const client = new Client({
  authStrategy: new LocalAuth({ clientId: "admin-session" }),
  puppeteer: {
    headless: false,   // 🔥 IMPORTANT for Windows testing
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox"
    ]
  }
});


client.on('qr', qr => {
  console.log("📱 Scan QR with ADMIN WhatsApp");
  qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
  isReady = true;
  console.log(`✅ Admin WhatsApp (${adminNumber}) connected`);
});

client.on('disconnected', reason => {
  isReady = false;
  console.log("⚠️ WhatsApp disconnected:", reason);
});

if (!isInitialized) {
  client.initialize();
  isInitialized = true;
}

exports.sendAdminWhatsApp = async (phone, message) => {
  if (!isReady) return;

  try {
    let cleanPhone = phone.toString().replace(/\D/g, '');
    if (!cleanPhone.startsWith('91')) cleanPhone = '91' + cleanPhone;

    return await client.sendMessage(`${cleanPhone}@c.us`, message);
  } catch (err) {
    console.error("❌ WhatsApp send error:", err);
  }
};
