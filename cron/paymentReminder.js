const cron = require("node-cron");
const Customer = require("../models/Customer");
const nodemailer = require("nodemailer");
const { sendAdminWhatsApp } = require("../services/whatsappFree");

// EMAIL SETUP
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// ⏰ Every 2 days at 10 AM
cron.schedule("0 10 */2 * *", async () => {
  console.log("⏰ Running payment reminder cron");

  const twoDaysAgo = new Date();
  twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);

  const customers = await Customer.find({
    paymentStatus: "pending",
    paymentDueDate: { $lte: new Date() },
    $or: [
      { lastReminderSent: null },
      { lastReminderSent: { $lte: twoDaysAgo } }
    ]
  });

  for (const c of customers) {

    // 📨 EMAIL
    if (c.email) {
      await transporter.sendMail({
        to: c.email,
        subject: "⏰ Payment Reminder",
        html: `
          <p>Hello <b>${c.name}</b>,</p>
          <p>Your payment of <b>₹${c.paymentAmount}</b> is pending.</p>
          <p>Due Date: ${c.paymentDueDate.toDateString()}</p>
          <p>Please clear the payment.</p>
          <br/>
          <p>– Admin</p>
        `
      });
    }

    // 📱 WHATSAPP (ADMIN NUMBER)
    await sendAdminWhatsApp(
      c.phone,
      `🔔 Payment Reminder

Hello ${c.name} 👋

💰 Amount: ₹${c.paymentAmount}
📅 Due: ${c.paymentDueDate.toDateString()}

Please clear the payment 🙏
– Admin`
    );

    // ⏱ UPDATE LAST REMINDER
    c.lastReminderSent = new Date();
    await c.save();
  }

  console.log(`✅ Reminders sent: ${customers.length}`);
});
