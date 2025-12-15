const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema({

  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, default: "" },
  address: { type: String, default: "" },
  response: { type: String, default: "" },
  requirement: { type: String, default: "" },

  customerType: {
    type: String,
    enum: ["trader", "end_user"],
    required: true
  },

  orderStartDate: Date,

  paymentAmount: { type: Number, default: 0 },
  paymentDueDate: Date,
  nextPaymentDueDate: Date,

  paymentStatus: {
    type: String,
    enum: ["pending", "paid"],
    default: "pending"
  },
  paymentReceivedDate: Date,

  discountPercent: { type: Number, default: 0 },
  discountAmount: { type: Number, default: 0 },
  discountExpiryDate: Date, // 🔥 optional

  serviceBlocked: { type: Boolean, default: false },
  serviceBlockedDate: Date,

  legalNoticeSent: { type: Boolean, default: false },
  finalWarningSentDate: Date,

  invoiceNumber: String,
  lastInvoiceDate: Date,

  overdueDays: { type: Number, default: 0 },
  lastReminderSent: Date,

  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }

}, { timestamps: true });

// 🔥 Performance indexes
customerSchema.index({ paymentStatus: 1, paymentDueDate: 1 });
customerSchema.index({ serviceBlocked: 1 });
customerSchema.index({ createdBy: 1 });

module.exports = mongoose.model("Customer", customerSchema);
