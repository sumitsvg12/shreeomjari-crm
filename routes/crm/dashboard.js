const express = require("express");
const router = express.Router();

const Customer = require("../../models/Customer");
const Meeting = require("../../models/Meeting");
const Task = require("../../models/Task");
const FollowUp = require("../../models/FollowUp");

const { protect } = require("../../middleware/auth");
const { checkAccess } = require("../../middleware/accessCheck");

router.get("/", protect, checkAccess("dashboard"), async (req, res) => {
  try {
    let customerQuery = {}, meetingQuery = {}, taskQuery = {}, followupQuery = {};

    if (req.user.role !== "admin") {
      customerQuery.createdBy = req.user._id;
      meetingQuery.createdBy = req.user._id;
      taskQuery.createdBy = req.user._id;
      followupQuery.createdBy = req.user._id;
    }

    const totalCustomers = await Customer.countDocuments(customerQuery);
    const paid = await Customer.countDocuments({ ...customerQuery, paymentStatus: "paid" });
    const pending = await Customer.countDocuments({ ...customerQuery, paymentStatus: "pending" });
    const overdue = await Customer.countDocuments({ ...customerQuery, paymentStatus: "pending", paymentDueDate: { $lt: new Date() } });

    const today = new Date(); today.setHours(0,0,0,0);
    const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);

    const todayMeetings = await Meeting.countDocuments({ ...meetingQuery, date: { $gte: today, $lt: tomorrow } });
    const pendingTasks = await Task.countDocuments({ ...taskQuery, status: "Pending" });
    const followups = await FollowUp.countDocuments({ ...followupQuery, status: "Pending" });

    const overdueCustomers = await Customer.find({ ...customerQuery, paymentStatus: "pending", paymentDueDate: { $lt: new Date() } })
      .select("name phone paymentAmount paymentDueDate").sort({ paymentDueDate: 1 }).limit(5);

    const overdueTasks = await Task.find({ ...taskQuery, status: { $ne: "Completed" }, dueDate: { $lt: new Date() } })
      .sort({ dueDate: 1 }).limit(5);

    const upcomingTasks = await Task.find({ ...taskQuery, reminderDate: { $gte: new Date(), $lt: new Date(Date.now()+24*60*60*1000) } })
      .sort({ reminderDate: 1 }).limit(5);

    const taskPriorityStats = await Task.aggregate([
      { $group: { _id: "$priority", count: { $sum: 1 } } }
    ]).then(arr => {
      let obj = { Low:0, Medium:0, High:0 };
      arr.forEach(a => { obj[a._id] = a.count });
      return obj;
    });

    const upcomingMeetings = await Meeting.find({
      date: { $gte: new Date(), $lt: new Date(Date.now() + 24*60*60*1000) } // next 24h
  }).sort({ date: 1 }).limit(5);


    res.render("dashboard", {
      title: "Dashboard",
      user: req.user,
      totalCustomers, todayMeetings, pendingTasks, followups,
      overdueCustomers, overdueTasks, upcomingTasks,
      stats: { total: totalCustomers, paid, pending, overdue },
      taskPriorityStats,
      upcomingMeetings
    });

  } catch (err) {
    console.error("❌ Dashboard Error:", err);
    res.status(500).send("Dashboard Error");
  }
});

module.exports = router;
