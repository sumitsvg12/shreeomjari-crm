const cron = require("node-cron");
const Task = require("../models/Task"); // Task model
const { sendAdminWhatsApp } = require("../services/whatsappFree");
const nodemailer = require("nodemailer");

// EMAIL SETUP (optional)
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// ⏰ Run every hour at minute 0
cron.schedule("0 * * * *", async () => {
  console.log("⏰ Running task reminder cron");

  const now = new Date();

  // Fetch tasks which are not completed and due now or past due
  const tasksDue = await Task.find({
    status: { $ne: "Completed" },
    dueDate: { $lte: now },
    reminderSent: false
  });

  for (const task of tasksDue) {

    // 📨 Email reminder (optional)
    if (task.assignedToEmail) {
      await transporter.sendMail({
        to: task.assignedToEmail,
        subject: "⏰ Task Reminder",
        html: `
          <p>Hello,</p>
          <p>You have a task due now:</p>
          <p><b>${task.taskTitle}</b></p>
          <p>Details: ${task.taskDetails || "-"}</p>
          <p>Status: ${task.status}</p>
        `
      });
    }

    // 📱 WhatsApp reminder to admin
    await sendAdminWhatsApp(
      process.env.ADMIN_WHATSAPP, // ADMIN WHATSAPP number from .env
      `🔔 Task Reminder

Task: ${task.taskTitle}
Assigned To: ${task.assignedTo || "-"}
Follow-up To: ${task.followUpTo || "-"}
Due: ${task.dueDate.toLocaleString()}
Status: ${task.status}`
    );

    // Mark reminder sent to avoid duplicates
    task.reminderSent = true;
    await task.save();
  }

  console.log(`✅ Task reminders sent: ${tasksDue.length}`);
});
