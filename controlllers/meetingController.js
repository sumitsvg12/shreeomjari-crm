const Meeting = require("../models/Meeting");
const User = require("../models/User");

exports.list = async (req, res) => {
  const meetings = await Meeting.find().populate("participants").populate("createdBy").sort({ meetingDate: -1 });
  res.render("layout", { title: "Meetings", content: "meetings/list", meetings });
};

exports.addForm = async (req, res) => {
  const users = await User.find().lean();
  res.render("layout", { title: "Add Meeting", content: "meetings/add", users });
};

exports.add = async (req, res) => {
  const createdBy = req.body.createdBy || (req.user && req.user._id) || null;
  const participants = Array.isArray(req.body.participants) ? req.body.participants : [req.body.participants].filter(Boolean);
  await Meeting.create({
    title: req.body.title,
    description: req.body.description,
    participants,
    meetingDate: req.body.meetingDate,
    location: req.body.location,
    createdBy
  });
  res.redirect("/meetings");
};

exports.editForm = async (req, res) => {
  const meeting = await Meeting.findById(req.params.id).lean();
  const users = await User.find().lean();
  res.render("layout", { title: "Edit Meeting", content: "meetings/edit", meeting, users });
};

exports.update = async (req, res) => {
  const participants = Array.isArray(req.body.participants) ? req.body.participants : [req.body.participants].filter(Boolean);
  await Meeting.findByIdAndUpdate(req.params.id, {
    title: req.body.title,
    description: req.body.description,
    participants,
    meetingDate: req.body.meetingDate,
    location: req.body.location,
    status: req.body.status
  });
  res.redirect("/meetings");
};

exports.delete = async (req, res) => {
  await Meeting.findByIdAndDelete(req.params.id);
  res.redirect("/meetings");
};
