const UploadLocation = require("../models/UploadLocation");
const axios = require("axios");

exports.list = async (req, res) => {
    const photos = await UploadLocation.find().sort({ createdAt: -1 });
    res.render("uploadLocation/list", { photos,user: req.user });
};

exports.addForm = (req, res) => {
    res.render("uploadLocation/add",{user: req.user});
};

exports.add = async (req, res) => {
    try {
        const { latitude, longitude } = req.body;

        let address = "";

        // Reverse Geocoding (OpenStreetMap)
        try {
            const geo = await axios.get(
                `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
            );

            address = geo.data.display_name;
        } catch (err) {
            address = "Unknown Address";
        }

        await UploadLocation.create({
            photo: req.file.filename,
            latitude,
            longitude,
            address
        });

        res.redirect("/location");
    } catch (err) {
        res.send("Error: " + err.message);
    }
};
