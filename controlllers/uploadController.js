const UploadLocation = require("../models/UploadLocation");
const axios = require("axios");
const path = require("path");
const cloudinary = require("../config/cloudinary");

exports.list = async (req, res) => {
    const photos = await UploadLocation.find().sort({ createdAt: -1 });
    res.render("uploadLocation/list", { photos, user: req.user });
};

exports.addForm = (req, res) => {
    res.render("uploadLocation/add", { user: req.user });
};

exports.add = async (req, res) => {
    try {
        const { latitude, longitude } = req.body;

        let address = "";

        // Reverse Geocoding (OpenStreetMap)
        try {
            const geo = await axios.get(
                `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`,
                { headers: { "User-Agent": "MyAppName/1.0 (your-email@example.com)" } }
            );

            console.log("Geo raw response:", geo.data);

            if (geo.data && geo.data.display_name) {
                address = geo.data.display_name;
            } else {
                console.error("display_name missing in OSM response");
                address = "Unknown Address";
            }
        } catch (err) {
            console.error("Axios / OSM error:", err.message);
            address = "Unknown Address";
        }


        // Upload photo to Cloudinary
        let photoUrl = "";
        if (req.file) {
            const result = await cloudinary.uploader.upload(req.file.path, {
                folder: "locations",
                use_filename: true,
            });
            photoUrl = result.secure_url;
        }

        await UploadLocation.create({
            photo: photoUrl,
            latitude: Number(latitude),
            longitude: Number(longitude),
            address: address || "Unknown Address",
        });
        console.log("Latitude:", latitude, "Longitude:", longitude);
        console.log(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`);

        res.redirect("/location");
    } catch (err) {
        res.send("Error: " + err.message);
    }
};

