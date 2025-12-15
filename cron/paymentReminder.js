const cron = require("node-cron");
const Customer = require("../models/Customer");
const nodemailer = require("nodemailer");
const { sendAdminWhatsApp } = require("../services/whatsappFree");
const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");

console.log("🔥 paymentReminder cron file loaded");

// 🔁 2 DAYS CHECK FUNCTION
function canSendReminder(lastReminderSent) {
  if (!lastReminderSent) return true; // first time

  const TWO_DAYS = 2 * 24 * 60 * 60 * 1000; // 48 hours
  return new Date() - new Date(lastReminderSent) >= TWO_DAYS;
}

// EMAIL SETUP
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// 📄 PDF LEGAL NOTICE
function generateLegalNotice(customer) {
  const doc = new PDFDocument();
  const folder = path.join(__dirname, "../legal_notices");

  if (!fs.existsSync(folder)) fs.mkdirSync(folder);

  const filePath = path.join(folder, `${customer._id}_legal_notice.pdf`);
  doc.pipe(fs.createWriteStream(filePath));

  doc.fontSize(16).text("FINAL PAYMENT NOTICE", { align: "center" });
  doc.moveDown();
  doc.fontSize(12).text(`To: ${customer.name}`);
  doc.text(`Amount Due: ₹${customer.paymentAmount}`);
  doc.text(`Due Since: ${new Date(customer.paymentDueDate).toDateString()}`);
  doc.moveDown();
  doc.text("Immediate payment required to avoid legal action.");

  doc.end();
  return filePath;
}

// ⏰ CRON (EVERY 1 MIN FOR TESTING)
cron.schedule("*/1 * * * *", async () => {
  console.log("⏰ Payment Reminder Cron Running");

  const today = new Date();
  const customers = await Customer.find({ paymentStatus: "pending" });

  for (const c of customers) {

    // ⏳ SEND ONLY EVERY 2 DAYS
    if (!canSendReminder(c.lastReminderSent)) {
      console.log("⏭ Skipped (2 days not completed):", c.name);
      continue;
    }

    // ❌ NO DUE DATE
    if (!c.paymentDueDate) {
      console.log("⛔ No due date:", c.name);
      continue;
    }

    const dueDate = new Date(c.paymentDueDate);
    const diffDays = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
    const overdueDays = Math.ceil((today - dueDate) / (1000 * 60 * 60 * 24));

    let subject = "";
    let message = "";
    let whatsappMsg = "";

    // 🟢 BEFORE DUE DATE
    if (diffDays >= 0) {
      subject = "Payment Reminder";
      message = `Hello ${c.name},
Your payment of ₹${c.paymentAmount} is due on ${dueDate.toDateString()}.`;

      whatsappMsg = `🔔 Payment Reminder
${c.name}
₹${c.paymentAmount}
Due: ${dueDate.toDateString()}`;
    }

    // 🔴 OVERDUE (<90 DAYS)
    else if (overdueDays < 90) {
      subject = "⚠️ Payment Overdue Warning";
      message = `Hello ${c.name},
Your payment is overdue by ${overdueDays} days.
Amount: ₹${c.paymentAmount}`;

      whatsappMsg = `⚠️ PAYMENT OVERDUE
${c.name}
₹${c.paymentAmount}
Overdue ${overdueDays} days`;
    }

    // 🚨 90+ DAYS
    else {
      if (!c.serviceBlocked) {
        c.serviceBlocked = true;
        await c.save();

        await sendAdminWhatsApp(
          process.env.ADMIN_WHATSAPP,
          `Customer ${c.name} service blocked (90+ days overdue)`
        );
      }

      const pdfPath = generateLegalNotice(c);

      await transporter.sendMail({
        to: c.email,
        subject: "🚨 Final Payment Notice",
        text: "Please find attached legal notice.",
        attachments: [{ filename: "legal_notice.pdf", path: pdfPath }]
      });

      whatsappMsg = `🚨 FINAL NOTICE
${c.name}
Payment overdue 90+ days`;
    }

    // 📧 EMAIL
    if (c.email && subject) {
      await transporter.sendMail({ to: c.email, subject, text: message });
    }

    // 📱 WHATSAPP
    if (whatsappMsg) {
      await sendAdminWhatsApp(c.phone, whatsappMsg);
    }

    // 📝 UPDATE LAST SENT TIME
    c.lastReminderSent = new Date();
    await c.save();
  }

  console.log("✅ Reminder process completed");
});
