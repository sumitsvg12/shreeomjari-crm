// services/whatsappFree.js
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

const adminNumber = process.env.ADMIN_WHATSAPP; // example: 919265080131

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

client.initialize();

// Send WhatsApp message function
exports.sendAdminWhatsApp = async (phone, message) => {
  try {
    // Ensure full number format with country code
    const chatId = `${phone.includes('@c.us') ? phone : `91${phone}@c.us`}`;
    return await client.sendMessage(chatId, message);
  } catch (err) {
    console.error("❌ WhatsApp send error:", err);
  }
};
