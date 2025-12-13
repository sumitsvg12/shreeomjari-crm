const express = require("express");
const router = express.Router();
const FollowUp = require("../../models/FollowUp");
const { protect } = require("../../middleware/auth");
const { checkAccess } = require("../../middleware/accessCheck");
// List all follow-ups
router.get("/",protect ,checkAccess("followup"),async (req, res) => {
    const followups = await FollowUp.find().sort({ dueDate: 1 });
    res.render("followup/list", { followups ,user: req.user });
});

// Add follow-up form
router.get("/add",protect,checkAccess("followup"),async (req, res) => {
    const followups = await FollowUp.find().sort({ dueDate: 1 });
    res.render("followup/add", { followup: null,user: req.user  });
});

// Add follow-up POST
router.post("/add",protect ,checkAccess("followup"),async (req, res) => {
    const { assignedTo, task, dueDate, followUpTo } = req.body;
    await FollowUp.create({ assignedTo, task, dueDate, followUpTo });
    res.redirect("/followups");
});

// Edit follow-up form
router.get("/edit/:id", protect,checkAccess("followup"),async (req, res) => {
    const followup = await FollowUp.findById(req.params.id);
    res.render("followup/add", { followup,user: req.user  }); // reuse add form
});

// Update follow-up POST
router.post("/edit/:id",protect ,checkAccess("followup"),async (req, res) => {
    const { assignedTo, task, dueDate, followUpTo, status } = req.body;
    await FollowUp.findByIdAndUpdate(req.params.id, { assignedTo, task, dueDate, followUpTo, status });
    res.redirect("/followups");
});

// Delete follow-up
router.get("/delete/:id",protect ,checkAccess("followup"),async (req, res) => {
    await FollowUp.findByIdAndDelete(req.params.id);
    res.redirect("/followups");
});

module.exports = router;
