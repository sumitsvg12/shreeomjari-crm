// routes/authRoutes.js
const express = require("express");
const router = express.Router();
const authController = require("../../controlllers/authController");

// Views (optional)
router.get("/signup", (req, res) => res.render("auth/signup"));
router.get("/login", (req, res) => res.render("auth/login"));
router.get("/forgot", (req, res) => res.render("auth/forgot"));
router.get("/reset/:token", (req, res) => res.render("auth/reset", { token: req.params.token }));



// API endpoints
router.post("/signup", authController.signup);
router.post("/login", authController.login);
router.get("/logout", authController.logout);

router.post("/forgot-password", authController.forgotPassword);
router.post("/reset-password/:token", authController.resetPassword);

module.exports = router;
