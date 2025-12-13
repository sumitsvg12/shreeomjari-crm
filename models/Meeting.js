const mongoose = require("mongoose");

const meetingSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, default: "" },
    date: { type: Date, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    createdBy: { type: String, default: "" },
    participants: [{ type: String }], // optional: emails or user IDs
    reminderSent1Day: { type: Boolean, default: false },
    reminderSent1Hour: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model("Meeting", meetingSchema);
