const Task = require("../models/Task");

// ================= LIST =================
exports.list = async (req, res) => {
  const tasks = await Task.find().sort({ createdAt: -1 });
  res.render("tasks/list", { tasks, title: "Tasks", user: req.user });
};

// ================= ADD FORM =================
exports.addForm = (req, res) => {
  res.render("tasks/add", { title: "Add Task", user: req.user });
};

// ================= ADD =================
exports.add = async (req, res) => {
  const {
    taskTitle,
    taskDetails,
    assignedTo,
    assignedToEmail,
    followUpTo,
    dueDate,
    status,
    priority,
    reminderDate
  } = req.body;

  await Task.create({
    taskTitle,
    taskDetails,
    assignedTo,
    assignedToEmail: assignedToEmail || "",
    followUpTo,
    dueDate,
    status,
    priority: priority || "Low",
    reminderDate: reminderDate || null,
    createdBy: req.user.name,
  });

  res.redirect("/tasks");
};

// ================= EDIT FORM =================
exports.editForm = async (req, res) => {
  const task = await Task.findById(req.params.id);
  res.render("tasks/edit", { task, title: "Edit Task", user: req.user });
};

// ================= UPDATE =================
exports.update = async (req, res) => {
  const {
    taskTitle,
    taskDetails,
    assignedTo,
    assignedToEmail,
    followUpTo,
    dueDate,
    status,
    priority,
    reminderDate
  } = req.body;

  await Task.findByIdAndUpdate(req.params.id, {
    taskTitle,
    taskDetails,
    assignedTo,
    assignedToEmail: assignedToEmail || "",
    followUpTo,
    dueDate,
    status,
    priority: priority || "Low",
    reminderDate: reminderDate || null
  });

  res.redirect("/tasks");
};

// ================= DELETE =================
exports.delete = async (req, res) => {
  await Task.findByIdAndDelete(req.params.id);
  res.redirect("/tasks");
};
