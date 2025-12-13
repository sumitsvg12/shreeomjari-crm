const mongoose = require("mongoose");

const followUpSchema = new mongoose.Schema({
    assignedTo: { type: String, required: true }, // User / Employee Name
    task: { type: String, required: true },
    dueDate: { type: Date, required: true },
    followUpTo: { type: String, required: true }, // Kis ko follow up dena hai
    status: { type: String, enum: ["Pending", "Done"], default: "Pending" },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("FollowUp", followUpSchema);
