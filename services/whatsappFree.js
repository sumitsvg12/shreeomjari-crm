require('dotenv').config(); // ✅ MUST

const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

const adminNumber = process.env.ADMIN_WHATSAPP;

if (!adminNumber) {
  console.error("❌ ADMIN_WHATSAPP not found in .env");
}

const client = new Client({
  authStrategy: new LocalAuth({ clientId: "admin-session" })
});

// QR code generation
client.on('qr', qr => {
  console.log("📱 Scan QR with ADMIN WhatsApp");
  qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
  console.log(`✅ Admin WhatsApp (${adminNumber}) connected`);
});

client.on('auth_failure', () => {
  console.error("❌ WhatsApp auth failed");
});

client.on('disconnected', (reason) => {
  console.log("⚠️ WhatsApp disconnected:", reason);
});

client.initialize();

// ✅ Send WhatsApp message function
exports.sendAdminWhatsApp = async (phone, message) => {
  try {
    let cleanPhone = phone.toString().replace(/\D/g, '');

    if (!cleanPhone.startsWith('91')) {
      cleanPhone = '91' + cleanPhone;
    }

    const chatId = `${cleanPhone}@c.us`;

    return await client.sendMessage(chatId, message);
  } catch (err) {
    console.error("❌ WhatsApp send error:", err);
  }
};
