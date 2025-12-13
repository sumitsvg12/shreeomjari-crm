const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({
    taskTitle: {
        type: String,
        required: true
    },

    taskDetails: {
        type: String,
        default: ""
    },

    assignedTo: {
        type: String,   // future: userID if RBAC add karna ho
        required: true
    },

    assignedToEmail: {
        type: String,
        default: ""
    },

    followUpTo: {
        type: String,   // jis user ko followup dena hai
        default: ""
    },

    dueDate: {
        type: Date,
        required: true
    },

    reminderDate: {
        type: Date,    // reminder bhejne ke liye
        default: null
    },

    priority: {
        type: String,
        enum: ["Low", "Medium", "High"],
        default: "Low"
    },

    status: {
        type: String,
        enum: ["Pending", "In Progress", "Completed", "Cancelled"],
        default: "Pending"
    },

    createdAt: {
        type: Date,
        default: Date.now
    },

    createdBy: {
        type: String, // admin ya user jo task create kiya
        default: ""
    }
});

module.exports = mongoose.model("Task", taskSchema);
