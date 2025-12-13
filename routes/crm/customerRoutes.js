const express = require("express");
const router = express.Router();

const Customer = require("../../models/Customer");
const customersCtrl = require("../../controlllers/customerController");

const { protect } = require("../../middleware/auth");
const { checkAccess } = require("../../middleware/accessCheck");


// LIST
router.get("/", protect, checkAccess("customers"), customersCtrl.list);

// ADD
router.get("/add", protect, checkAccess("customers"), customersCtrl.addForm);
router.post("/add", protect, checkAccess("customers"), customersCtrl.add);

// EDIT
router.get("/edit/:id", protect, checkAccess("customers"), customersCtrl.editForm);
router.post("/edit/:id", protect, checkAccess("customers"), customersCtrl.update);

// DELETE
router.post("/delete/:id", protect, checkAccess("customers"), customersCtrl.delete);

// 💰 PAYMENT RECEIVED
router.post("/:id/payment-received", protect, checkAccess("customers"), async (req, res) => {
  const customer = await Customer.findById(req.params.id);

  if (!customer) return res.sendStatus(404);

  if (customer.paymentStatus === "paid") {
    return res.redirect("/customers");
  }

  customer.paymentStatus = "paid";
  customer.paymentReceivedDate = new Date();
  await customer.save();

  res.redirect("/customers");
});

module.exports = router;
