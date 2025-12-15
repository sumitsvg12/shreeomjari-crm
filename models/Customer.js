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
    paymentAmount: { type: Number, default: 0 },
    paymentDueDate: { type: Date, default: null },
    paymentStatus: { type: String, enum: ["pending", "paid"], default: "pending" },
    paymentReceivedDate: { type: Date, default: null },

    lastReminderSent: { type: Date, default: null },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    createdAt: { type: Date, default: Date.now }
});

// ✅ Virtual field 'id' for DataTables / AJAX
customerSchema.virtual('id').get(function() {
    return this._id.toHexString();
});

// Include virtuals in JSON / Object outputs
customerSchema.set('toJSON', { virtuals: true });
customerSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model("Customer", customerSchema);
