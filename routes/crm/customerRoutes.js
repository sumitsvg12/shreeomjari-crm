const express = require("express");
const router = express.Router();
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });
const customersCtrl = require("../../controlllers/customerController");
const { protect } = require("../../middleware/auth");
const { checkAccess } = require("../../middleware/accessCheck");

// CRUD
router.get("/", protect, checkAccess("customers"), customersCtrl.list);
router.get("/add", protect, checkAccess("customers"), customersCtrl.addForm);
router.post("/add", protect, checkAccess("customers"), customersCtrl.add);
router.get("/edit/:id", protect, checkAccess("customers"), customersCtrl.editForm);
router.post("/edit/:id", protect, checkAccess("customers"), customersCtrl.update);
router.post("/delete/:id", protect, checkAccess("customers"), customersCtrl.delete);
router.post("/:id/payment-received", protect, checkAccess("customers"), customersCtrl.markPaid);

// AJAX Data for DataTables
router.get("/data", protect, checkAccess("customers"), customersCtrl.listAjax);

// Excel import
router.post("/import", protect, checkAccess("customers"), upload.single('file'), customersCtrl.importExcel);

module.exports = router;
