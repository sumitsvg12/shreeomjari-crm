const express = require("express");
const router = express.Router();
const multer = require("multer");
const upload = multer({ dest: "uploads/" });

const customersCtrl = require("../../controlllers/customerController");
const { protect } = require("../../middleware/auth");
const { checkAccess } = require("../../middleware/accessCheck");

/* =======================
   CUSTOMER LISTING
   Supports:
   /customers
   /customers?type=trader
   /customers?type=end_user
======================= */
router.get(
  "/",
  protect,
  checkAccess("customers"),
  customersCtrl.list
);

/* =======================
   ADD / EDIT
======================= */
router.get(
  "/add",
  protect,
  checkAccess("customers"),
  customersCtrl.addForm
);

router.post(
  "/add",
  protect,
  checkAccess("customers"),
  customersCtrl.add
);

router.get(
  "/edit/:id",
  protect,
  checkAccess("customers"),
  customersCtrl.editForm
);

router.post(
  "/edit/:id",
  protect,
  checkAccess("customers"),
  customersCtrl.update
);

/* =======================
   DELETE
======================= */
router.post(
  "/delete/:id",
  protect,
  checkAccess("customers"),
  customersCtrl.delete
);

/* =======================
   PAYMENT
======================= */
router.post(
  "/:id/payment-received",
  protect,
  checkAccess("customers"),
  customersCtrl.markPaid
);

/* =======================
   SERVICE CONTROL
======================= */
router.post(
  "/:id/block-service",
  protect,
  checkAccess("customers"),
  customersCtrl.blockService
);

router.post(
  "/:id/unblock-service",
  protect,
  checkAccess("customers"),
  customersCtrl.unblockService
);

/* =======================
   INVOICE & LEGAL
======================= */
router.get(
  "/:id/invoice",
  protect,
  checkAccess("customers"),
  customersCtrl.generateInvoicePDF
);

router.get(
  "/:id/legal-notice",
  protect,
  checkAccess("customers"),
  customersCtrl.generateLegalNoticePDF
);

/* =======================
   REPORTS
   /customers/reports/overdue
   /customers/reports/overdue?type=trader
======================= */
router.get(
  "/reports/overdue",
  protect,
  checkAccess("customers"),
  customersCtrl.overdueReport
);

/* =======================
   AJAX (DATATABLES)
   Supports:
   /customers/data
   /customers/data?type=trader
   /customers/data?type=end_user
======================= */
router.get(
  "/data",
  protect,
  checkAccess("customers"),
  customersCtrl.listAjax
);

/* =======================
   EXCEL IMPORT
======================= */
router.post(
  "/import",
  protect,
  checkAccess("customers"),
  upload.single("file"),
  customersCtrl.importExcel
);

module.exports = router;
