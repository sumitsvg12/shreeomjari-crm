const cron = require("node-cron");
const Meeting = require("../models/Meeting");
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

// ⏰ Run every 15 minutes
cron.schedule("*/15 * * * *", async () => {
    console.log("⏰ Running meeting reminder cron");

    const now = new Date();

    const meetings = await Meeting.find({
        date: { $gte: now },
    });

    for (const m of meetings) {
        const meetingDateTime = new Date(`${m.date.toDateString()} ${m.startTime}`);
        const diffMs = meetingDateTime - now;
        const diffHrs = diffMs / 1000 / 60 / 60;

        // 1 day reminder
        if (diffHrs <= 24 && !m.reminderSent1Day) {
            if (m.participants.length) {
                for (const email of m.participants) {
                    await transporter.sendMail({
                        to: email,
                        subject: "⏰ Meeting Reminder (1 Day)",
                        html: `<p>Meeting <b>${m.title}</b> is scheduled for <b>${meetingDateTime.toLocaleString()}</b></p>`
                    });
                }
            }
            m.reminderSent1Day = true;
            await m.save();
            console.log(`✅ 1-day reminder sent for meeting ${m.title}`);
        }

        // 1 hour reminder
        if (diffHrs <= 1 && !m.reminderSent1Hour) {
            if (m.participants.length) {
                for (const email of m.participants) {
                    await transporter.sendMail({
                        to: email,
                        subject: "⏰ Meeting Reminder (1 Hour)",
                        html: `<p>Meeting <b>${m.title}</b> starts at <b>${meetingDateTime.toLocaleTimeString()}</b></p>`
                    });
                }
            }
            m.reminderSent1Hour = true;
            await m.save();
            console.log(`✅ 1-hour reminder sent for meeting ${m.title}`);
        }
    }
});
