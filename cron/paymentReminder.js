const cron = require("node-cron");
const Customer = require("../models/Customer");
const nodemailer = require("nodemailer");
const { sendAdminWhatsApp } = require("../services/whatsappFree");
const AdminSettings = require("../models/AdminSettings");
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
  let adminReport = [];

  for (const c of customers) {

    if (!canSendReminder(c.lastReminderSent)) {
      console.log(`⏸️ Skipping reminder (2-day rule): ${c.name}`);
      continue;
    }


    // ✅ Skip if payment received (cash or online)
    if (c.paymentStatus === "paid") {
      console.log(`✅ Payment received, skipping reminder for ${c.name}`);
      continue;
    }

    // 📅 Invoice Date (fallback createdAt)
    const invoiceDate = c.invoiceDate ? new Date(c.invoiceDate) : new Date(c.createdAt);

    // 📅 Due Date = NEXT MONTH 30
    const dueDate = new Date(invoiceDate.getFullYear(), invoiceDate.getMonth() + 1, 30);

    const isDueMonth = today.getMonth() === dueDate.getMonth() && today.getFullYear() === dueDate.getFullYear();
    const overdueDays = Math.ceil((today - dueDate) / (1000 * 60 * 60 * 24));

    let subject = "";
    let message = "";
    let whatsappMsg = "";
    let discountedAmount = c.paymentAmount;

    // 🟢 DUE MONTH LOGIC (DISCOUNT RULE)
    if (isDueMonth && today <= dueDate) {
      const day = today.getDate();

      if (day >= 1 && day <= 10) {
        discountedAmount = (c.paymentAmount * 97) / 100;
        subject = "Early Payment Discount – 3% Applicable";
        message = `Dear Sir/Madam,

This is to inform you that, as per the payment terms of
Shree Om Jari Ind. Pvt. Ltd., payments received between
1st to 10th of the due month are eligible for a 3%
early payment discount on the invoice amount.
Amount to pay: ₹${discountedAmount}.

Please arrange payment to avail this benefit.

Yours sincerely,
Shree Om Jari Ind. Pvt. Ltd.
Accounts Department`;

        whatsappMsg = `🔔 Early Payment Discount – 3%

Dear Sir/Madam,
Payment between 1–10 is eligible for 3% discount.
Amount to pay: ₹${discountedAmount}.

Shree Om Jari Ind. Pvt. Ltd.`;
      }
      else if (day >= 11 && day <= 15) {
        discountedAmount = (c.paymentAmount * 98) / 100;
        subject = "Payment Reminder – 2% Discount Applicable";
        message = `Dear Sir/Madam,

As per company payment terms, payments received
between 11th to 15th of the due month are eligible
for a 2% discount on the invoice amount.
Amount to pay: ₹${discountedAmount}.

Kindly arrange payment accordingly.

Yours sincerely,
Shree Om Jari Ind. Pvt. Ltd.
Accounts Department`;

        whatsappMsg = `🔔 Payment Discount – 2%

Dear Sir/Madam,
Payment between 11–15 is eligible for 2% discount.
Amount to pay: ₹${discountedAmount}.

Shree Om Jari Ind. Pvt. Ltd.`;
      }
      else {
        discountedAmount = c.paymentAmount;
        subject = "Payment Reminder – Full Amount Payable";
        message = `Dear Sir/Madam,

This is a gentle reminder regarding your outstanding
payment with Shree Om Jari Ind. Pvt. Ltd.

The discount period has ended, and the full invoice
amount is now payable: ₹${discountedAmount}.

Kindly ensure payment before 30th of this month.

Yours sincerely,
Shree Om Jari Ind. Pvt. Ltd.
Accounts Department`;

        whatsappMsg = `🔔 Payment Reminder

Discount period is over.
Amount to pay: ₹${discountedAmount}.
Please arrange full payment before 30th.

Shree Om Jari Ind. Pvt. Ltd.`;
      }
    }
    // 🔴 OVERDUE (AFTER 30)
    else if (today > dueDate) {
      discountedAmount = c.paymentAmount;
      subject = "Outstanding Payment – Overdue";
      message = `Dear Sir/Madam,

We hope you are doing well.

This is a gentle reminder regarding the outstanding
balance on your account with Shree Om Jari Ind. Pvt. Ltd.,
which has been pending beyond the due date.

Amount due: ₹${discountedAmount}.

Please arrange payment at the earliest to avoid
service interruption as per company policy.

Warm regards,
Shree Om Jari Ind. Pvt. Ltd.`;

      whatsappMsg = `⚠️ Payment Overdue

Dear Sir/Madam,
Your payment is overdue.
Amount due: ₹${discountedAmount}.
Please arrange immediate payment.

Shree Om Jari Ind. Pvt. Ltd.`;
    }

    // 📧 EMAIL
    if (c.email && subject) {
      await transporter.sendMail({ to: c.email, subject, text: message, from: process.env.EMAIL_USER });
    }

    // 📱 WHATSAPP
    if (whatsappMsg) {
      await sendAdminWhatsApp(c.phone, whatsappMsg);
    }

    // 📝 UPDATE LAST SENT TIME & discount info
    c.lastReminderSent = new Date();
    c.discountGiven = discountedAmount !== c.paymentAmount ? discountedAmount : 0;
    await c.save();

    // Admin report info
    adminReport.push({
      name: c.name,
      phone: c.phone,
      paymentAmount: c.paymentAmount,
      discountApplied: c.discountGiven,
      dueDate: dueDate.toDateString()
    });
  }

  console.log("✅ Reminder process completed");
  console.table(adminReport);

  let settings = await AdminSettings.findOne();
  if (!settings) settings = await AdminSettings.create({});

  const canSendAdminReport =
    !settings.lastReportSent ||
    new Date() - settings.lastReportSent >= 2 * 24 * 60 * 60 * 1000;

  if (adminReport.length > 0 && canSendAdminReport) {

    const reportMessage = adminReport.map(r =>
      `Name: ${r.name}, Phone: ${r.phone}, Amount: ₹${r.paymentAmount}, Discount Applied: ₹${r.discountApplied}, Due Date: ${r.dueDate}`
    ).join("\n");

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.ADMIN_EMAIL,
      subject: `Payment Reminder Report – ${today.toDateString()}`,
      text: reportMessage
    });

    settings.lastReportSent = new Date();
    await settings.save();

    console.log("📩 Admin report email sent");
  }
});
