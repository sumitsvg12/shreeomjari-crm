const User = require("../models/User");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const nodemailer = require("nodemailer");


// -------------------- EMAIL SENDER --------------------
async function sendLoginEmail(email, password) {
    const loginURL = `http://localhost:9000/auth/login`;

    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });

    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: "Your CRM Login Access",
        html: `
            <h3>Welcome to CRM</h3>
            <p>Your account has been created by Admin.</p>
            <p><strong>Login Email:</strong> ${email}</p>
            <p><strong>Password:</strong> ${password}</p>
            <p>Login here: <a href="${loginURL}">CRM Login</a></p>
        `
    });
}


// -------------------- GET ALL USERS --------------------
exports.getUsers = async (req, res) => {
    const users = await User.find({ role: "user" });
    res.render("users/list", { users,user: req.user  });
};


// -------------------- ADD USER FORM --------------------
exports.addUserForm = (req, res) => {
    res.render("users/add",{user: req.user });
};


// -------------------- CREATE USER --------------------
exports.createUser = async (req, res) => {
      
    try {
        const { name, email } = req.body;

        // auto-generate password
        const randomPass = crypto.randomBytes(4).toString("hex");

        const hashedPass = await bcrypt.hash(randomPass, 10);

        const user = await User.create({
            name,
            email,
            password: hashedPass,
            role: "user",access: {
                dashboard: true,
                customers: false,
                tasks: false,
                meetings: false,
                followups: false
              }
        });

       
        // send email
        await sendLoginEmail(email, randomPass);

        res.redirect("/users");
    } catch (err) {
        console.log(err);
        res.send("Failed to add user");
    }
};


// -------------------- EDIT USER FORM --------------------
exports.editUserForm = async (req, res) => {
    const user = await User.findById(req.params.id);
    res.render("users/edit", { user });
};


// -------------------- UPDATE USER ACCESS --------------------
exports.updateUser = async (req, res) => {
    const { dashboard, customers, tasks, meetings, followups } = req.body;

    await User.findByIdAndUpdate(req.params.id, {
        access: {
            dashboard: !!dashboard,
            customers: !!customers,
            tasks: !!tasks,
            meetings: !!meetings,
            followups: !!followups
        }
    });

    res.redirect("/users");
};


// -------------------- DELETE USER --------------------
exports.deleteUser = async (req, res) => {
    await User.findByIdAndDelete(req.params.id);
    res.redirect("/users");
};
