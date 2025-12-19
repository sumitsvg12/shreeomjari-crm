// controllers/authController.js
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const nodemailer = require("nodemailer");

const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });
};

const createSendToken = (user, statusCode, res, redirectUrl = "/") => {
  const token = signToken(user._id);

  const cookieOptions = {
    httpOnly: true,
    expires: new Date(Date.now() + (process.env.JWT_COOKIE_EXPIRES_DAYS || 7) * 24 * 60 * 60 * 1000),
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax"
  };

  res.cookie("token", token, cookieOptions);

  // अगर API request है, JSON bheje
  if (res.req.headers["content-type"]?.includes("application/json")) {
    const userSafe = { ...user.toObject() };
    delete userSafe.password;
    return res.status(statusCode).json({ status: "success", token, user: userSafe });
  }

  // browser form submit → redirect
  res.redirect(redirectUrl);
};

exports.signup = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
   
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).send("Email already registered");

    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hash, role: role || "user" });
    createSendToken(user, 201, res);
  } catch (err) {
    console.error(err);
    res.status(500).send("Signup failed");
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).send("Please provide email and password");

    const user = await User.findOne({ email });
    if (!user) return res.status(401).send("Invalid credentials");

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).send("Invalid credentials");
  
    console.log(user.role);
    createSendToken(user, 200, res, "/"); // ← browser redirect
  } catch (err) {
    console.error(err);
    res.status(500).send("Login failed");
  }
};

exports.logout = (req, res) => {
  res.clearCookie("token");
  res.redirect("/auth/login");
};


// FORGOT PASSWORD
async function sendResetEmail(toEmail, resetURL) {
  // configure transporter with env variables
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || "smtp.gmail.com",
    port: process.env.EMAIL_PORT ? Number(process.env.EMAIL_PORT) : 465,
    secure: process.env.EMAIL_SECURE === "true" ? true : true,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
  console.log("Email transporter configured",transporter);

  const message = {
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    to: toEmail,
    subject: "Password Reset - Shree Om Jari",
    html: `<p>Hello,</p>
           <p>Click <a href="${resetURL}">here</a> to reset your password.</p>
           <p>This link will expire in 1 hour.</p>`
  };
// console.log("Sending email to:", message);
  await transporter.sendMail(message);
}

exports.forgotPassword = async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) return res.status(404).send("No user with that email");

    const resetToken = user.createPasswordResetToken();
    await user.save({ validateBeforeSave: false });


   // Use x-forwarded-proto for live server (https)
    const protocol = req.headers["x-forwarded-proto"] || req.protocol;
    const resetURL = `${protocol}://${req.get("host")}/auth/reset/${resetToken}`;
    try {
      await sendResetEmail(user.email, resetURL);
      res.status(200).send("Token sent to email");
    } catch (err) {
      // cleanup
      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      await user.save({ validateBeforeSave: false });
      console.error(err);
      res.status(500).send("Error sending email");
    }
  } catch (err) {
    console.error(err);
    res.status(500).send("Forgot password error");
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const hashedToken = crypto.createHash("sha256").update(req.params.token).digest("hex");
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) return res.status(400).send("Token is invalid or has expired");

    user.password = await bcrypt.hash(req.body.password, 10);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    createSendToken(user, 200, res);
  } catch (err) {
    console.error(err);
    res.status(500).send("Reset password error");
  }
};
