const express = require("express");
const router = express.Router();

const upload = require("../../middleware/upload");
const fs = require("fs");
const path = require("path");
const Location = require("../../models/UploadLocation");
const uploadController = require("../../controlllers/uploadController");
const { protect } = require("../../middleware/auth");
const { checkAccess } = require("../../middleware/accessCheck");

router.get("/",protect ,uploadController.list);
router.get("/add",protect ,checkAccess("meetings"),uploadController.addForm);
router.post("/add",protect ,checkAccess("meetings"),upload.single("photo"), uploadController.add);


// Delete location
router.get("/delete/:id", protect, checkAccess("location"), async (req, res) => {
    try {
        const location = await Location.findById(req.params.id);
        if (!location) {
            return res.status(404).send("Location not found");
        }

        // Delete uploaded file from server
        const filePath = path.join(__dirname, "../../public/uploads/", location.photo);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        // Delete from database
        await Location.findByIdAndDelete(req.params.id);

        res.redirect("/location");
    } catch (err) {
        console.error(err);
        res.status(500).send("Error deleting location");
    }
});

module.exports = router;




  