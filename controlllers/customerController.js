// controllers/customersController.js
const Customer = require("../models/Customer");

// ================= LIST =================
exports.list = async (req, res) => {
  try {
    let query = {};

    // 🔐 future: agar admin nahi hai to sirf apne customers
    if (req.user.role !== "admin") {
      query.createdBy = req.user._id;
    }

    const customers = await Customer.find(query).sort({ createdAt: -1 });

    res.render("customers/list", {
      customers,
      user: req.user,
      title: "Customers"
    });

  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
};

// ================= ADD FORM =================
exports.addForm = (req, res) => {
  res.render("customers/add", {
    title: "Add Customer",
    user: req.user
  });
};

// ================= ADD =================
exports.add = async (req, res) => {
  try {
    const {
      name,
      phone,
      email,
      address,
      requirement,
      response,
      followUpDate,
      paymentAmount,
      paymentDueDate
    } = req.body;




    await Customer.create({
      name,
      phone,
      email: email || "",
      address: address || "",
      requirement: requirement || "",
      response: response || "",
      followUpDate: followUpDate || null,

      // 💰 PAYMENT
      paymentAmount,
      paymentDueDate,
      paymentStatus: "pending",

      // 👤 OWNER
      createdBy: req.user._id
    });

    res.redirect("/customers");

  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
};

// ================= EDIT FORM =================
exports.editForm = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);

    if (!customer) return res.status(404).send("Customer not found");

    res.render("customers/edit", {
      customer,
      user: req.user,
      title: "Edit Customer"
    });

  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
};

// ================= UPDATE =================
exports.update = async (req, res) => {
  try {
    const {
      name,
      phone,
      email,
      address,
      requirement,
      response,
      followUpDate,
      paymentAmount,
      paymentDueDate
    } = req.body;

    await Customer.findByIdAndUpdate(
      req.params.id,
      {
        name,
        phone,
        email: email || "",
        address: address || "",
        requirement: requirement || "",
        response: response || "",
        followUpDate: followUpDate || null,
        paymentAmount,
        paymentDueDate
      },
      { new: true }
    );

    res.redirect("/customers");

  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
};

// ================= DELETE =================
exports.delete = async (req, res) => {
  try {
    await Customer.findByIdAndDelete(req.params.id);
    res.redirect("/customers");
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
};

// ================= PAYMENT RECEIVED =================
exports.markPaid = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).send("Customer not found");

    customer.paymentStatus = "paid";
    customer.paymentReceivedDate = new Date();
    customer.lastReminderSent = null;
    await customer.save();
    res.redirect("/customers");

  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
};
