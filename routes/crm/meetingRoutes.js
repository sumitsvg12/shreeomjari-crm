const express = require("express");
const router = express.Router();
const Meeting = require("../../models/Meeting");
const { protect } = require("../../middleware/auth");
const { checkAccess } = require("../../middleware/accessCheck");
const mongoose = require("mongoose");

// 👉 Meeting Add Page
router.get("/", protect, checkAccess("meetings"), (req, res) => {
    res.render("meetings/add", { 
        user: req.user,
        meeting: null // ya {} bhi chal jayega
    });
});


// 👉 Add Meeting (POST)
router.post("/add", protect, checkAccess("meetings"), async (req, res) => {
    try {
        const { title, description, date, startTime, endTime, participants } = req.body;

        const participantList = participants
            ? participants.split(",").map(p => p.trim())
            : [];

        const meeting = await Meeting.create({
            title,
            description,
            date,
            startTime,
            endTime,
            participants: participantList,
            createdBy: req.user._id
        });

        console.log("Created Meeting:", meeting);
        res.redirect("/meetings/calendar");

    } catch (err) {
        console.error("Error creating meeting:", err);
        res.status(500).send("Server Error");
    }
});

// 👉 Calendar Page
router.get("/calendar", protect, checkAccess("meetings"), async (req, res) => {
    try {
        const meetings = await Meeting.find({
            createdBy: req.user._id
        });

        const events = meetings.map(m => ({
            id: m._id,
            title: m.title,
            start: `${m.date.toISOString().split("T")[0]}T${m.startTime}`,
            end: `${m.date.toISOString().split("T")[0]}T${m.endTime}`,
            description: m.description
        }));

        res.render("meetings/calendar", { events, user: req.user });

    } catch (err) {
        console.error("Error loading calendar:", err);
        res.status(500).send("Server Error");
    }
});

// 👉 Edit Meeting Page
router.get("/edit/:id", protect, checkAccess("meetings"), async (req, res) => {
    try {
    
        const meeting = await Meeting.findById(req.params.id);
        if (!meeting) return res.status(404).send("Meeting not found");

        res.render("meetings/add", { meeting, user: req.user }); // reuse add form
    } catch (err) {
        console.error("Error loading edit page:", err);
        res.status(500).send("Server Error");
    }
});

// 👉 Update Meeting (POST)
router.post("/edit/:id", protect, checkAccess("meetings"), async (req, res) => {
    try {
        const { title, description, date, startTime, endTime, participants } = req.body;
        const participantList = participants
            ? participants.split(",").map(p => p.trim())
            : [];

        await Meeting.findByIdAndUpdate(req.params.id, {
            title,
            description,
            date,
            startTime,
            endTime,
            participants: participantList
        });

        res.redirect("/meetings/calendar");

    } catch (err) {
        console.error("Error updating meeting:", err);
        res.status(500).send("Server Error");
    }
});

// 👉 Delete Meeting
router.get("/delete/:id", protect, checkAccess("meetings"), async (req, res) => {
    try {
        await Meeting.findByIdAndDelete(req.params.id);
        res.redirect("/meetings/calendar");
    } catch (err) {
        console.error("Error deleting meeting:", err);
        res.status(500).send("Server Error");
    }
});

module.exports = router;
