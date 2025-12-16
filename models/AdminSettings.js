// models/AdminSettings.js
const mongoose = require("mongoose");

const adminSettingsSchema = new mongoose.Schema({
  lastReportSent: Date
});

module.exports = mongoose.model("AdminSettings", adminSettingsSchema);
