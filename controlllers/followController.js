const FollowUp = require("../models/FollowUp");
const Customer = require("../models/Customer");
const User = require("../models/User");

exports.list = async (req, res) => {
  const followups = await FollowUp.find()
    .populate("customer")
    .populate("assignedTo")
    .populate("createdBy")
    .sort({ followupDate: 1 });
  res.render("layout", { title: "Follow-ups", content: "followup/list", followups });
};

exports.addForm = async (req, res) => {
  const customers = await Customer.find().lean();
  const users = await User.find().lean();
  res.render("layout", { title: "Add Follow-up", content: "followup/add", customers, users });
};

exports.add = async (req, res) => {
  // replace req.user._id with real logged in user id
  const createdBy = req.body.createdBy || (req.user && req.user._id) || null;
  await FollowUp.create({
    customer: req.body.customer,
    assignedTo: req.body.assignedTo,
    reason: req.body.reason,
    followupDate: req.body.followupDate,
    notes: req.body.notes || "",
    createdBy
  });
  res.redirect("/followup");
};

exports.editForm = async (req, res) => {
  const followup = await FollowUp.findById(req.params.id).lean();
  const customers = await Customer.find().lean();
  const users = await User.find().lean();
  res.render("layout", { title: "Edit Follow-up", content: "followup/edit", followup, customers, users });
};

exports.update = async (req, res) => {
  await FollowUp.findByIdAndUpdate(req.params.id, req.body);
  res.redirect("/followup");
};

exports.delete = async (req, res) => {
  await FollowUp.findByIdAndDelete(req.params.id);
  res.redirect("/followup");
};
