const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema({

    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, default: "" },
    address: { type: String, default: "" },
    response: { type: String, default: "" },
    requirement: { type: String, default: "" },

    followUpDate: { type: Date, default: null },

    // 💰 PAYMENT
    paymentAmount: {
        type: Number,
    },

    paymentDueDate: {
        type: Date,
    },

    paymentStatus: {
        type: String,
        enum: ["pending", "paid"],
        default: "pending"
    },

    paymentReceivedDate: Date,

    lastReminderSent: {
        type: Date,
        default: null
    },

    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },

    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("Customer", customerSchema);
