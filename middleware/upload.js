const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("../config/cloudinary");
const path = require("path");

const storage = new CloudinaryStorage({
    cloudinary,
    params: {
        folder: "locations",
        allowed_formats: ["jpg", "jpeg", "png"],
        public_id: (req, file) => Date.now(),
    },
});

const upload = multer({ storage });

module.exports = upload;


