const Customer = require("../models/Customer");
const XLSX = require("xlsx");

/* ===============================
   LIST (SERVER RENDER)
   /customers
   /customers?type=trader
=============================== */
exports.list = async (req, res) => {
  try {
    let query = {};

    if (req.user.role !== "admin") {
      query.createdBy = req.user._id;
    }

    if (req.query.type) {
      query.customerType = req.query.type; // trader | end_user
    }

    const customers = await Customer.find(query).sort({ createdAt: -1 });

    res.render("customers/list", {
      customers,
      user: req.user,
      title: "Customers",
      type: req.query.type || "all"
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
};

/* ===============================
   AJAX LIST (DATATABLES)
   /customers/data?type=trader
=============================== */
exports.listAjax = async (req, res) => {
  try {
    let query = {};

    if (req.user.role !== "admin") {
      query.createdBy = req.user._id;
    }

    if (req.query.type) {
      query.customerType = req.query.type;
    }

    const customers = await Customer.find(query).sort({ createdAt: -1 });

    res.json({ data: customers });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server Error" });
  }
};

/* ================= ADD FORM ================= */
exports.addForm = (req, res) => {
  res.render("customers/add", {
    title: "Add Customer",
    user: req.user
  });
};

/* ================= ADD ================= */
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
      paymentDueDate,
      customerType
    } = req.body;

    await Customer.create({
      name,
      phone,
      email: email || "",
      address: address || "",
      requirement: requirement || "",
      response: response || "",
      followUpDate: followUpDate || null,
      paymentAmount,
      paymentDueDate,
      customerType: customerType || "end_user",
      paymentStatus: "pending",
      serviceBlocked: false,
      createdBy: req.user._id
    });

    res.redirect("/customers");
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
};

/* ================= EDIT FORM ================= */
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

/* ================= UPDATE ================= */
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
      paymentDueDate,
      customerType
    } = req.body;

    await Customer.findByIdAndUpdate(req.params.id, {
      name,
      phone,
      email: email || "",
      address: address || "",
      requirement: requirement || "",
      response: response || "",
      followUpDate: followUpDate || null,
      paymentAmount,
      paymentDueDate,
      customerType
    });

    res.redirect("/customers");
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
};

/* ================= DELETE ================= */
exports.delete = async (req, res) => {
  try {
    await Customer.findByIdAndDelete(req.params.id);
    res.redirect("/customers");
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
};

/* ================= PAYMENT RECEIVED ================= */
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

/* ================= BLOCK SERVICE ================= */
exports.blockService = async (req, res) => {
  await Customer.findByIdAndUpdate(req.params.id, {
    serviceBlocked: true
  });
  res.redirect("/customers");
};

/* ================= UNBLOCK SERVICE ================= */
exports.unblockService = async (req, res) => {
  await Customer.findByIdAndUpdate(req.params.id, {
    serviceBlocked: false
  });
  res.redirect("/customers");
};

/* ================= INVOICE PDF (DUMMY) ================= */
exports.generateInvoicePDF = async (req, res) => {
  res.send("Invoice PDF generation coming soon");
};

/* ================= LEGAL NOTICE PDF (DUMMY) ================= */
exports.generateLegalNoticePDF = async (req, res) => {
  res.send("Legal Notice PDF generation coming soon");
};

/* ================= OVERDUE REPORT ================= */
exports.overdueReport = async (req, res) => {
  let query = {
    paymentStatus: "pending",
    paymentDueDate: { $lt: new Date() }
  };

  if (req.user.role !== "admin") {
    query.createdBy = req.user._id;
  }

  if (req.query.type) {
    query.customerType = req.query.type;
  }

  const customers = await Customer.find(query);

  res.render("customers/overdue", {
    customers,
    title: "Overdue Payments",
    user: req.user
  });
};



///////////////////////////////////////////////////////
// ✅ helper to safely parse amount
function parseAmount(value) {
  if (!value) return 0;

  const cleaned = value
    .toString()
    .replace(/₹/g, "")
    .replace(/,/g, "")
    .trim();

  const num = Number(cleaned);
  return isNaN(num) ? 0 : num;
}

/* ================= EXCEL IMPORT ================= */
exports.importExcel = async (req, res) => {
  try {
    if (!req.file) return res.status(400).send("No file uploaded");

    const workbook = XLSX.readFile(req.file.path);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(sheet, {
      header: 1,
      defval: ""
    });

    // skip 2 rows (Customers row + headers row)
    const dataRows = rows.slice(2);

    for (const row of dataRows) {
      await Customer.create({
        name: row[0] || "No Name",
        customerType:
          (row[1] || "").toLowerCase() === "trader"
            ? "trader"
            : "end_user",
        phone: row[2] || "No Phone",
        paymentAmount: parseAmount(row[3]),
        paymentStatus:
          (row[4] || "").toLowerCase() === "paid"
            ? "paid"
            : "pending",
        serviceBlocked:
          (row[5] || "").toUpperCase() === "BLOCKED",
        createdBy: req.user._id
      });
    }
    console.log(rows[0]);
    res.redirect("/customers");
  } catch (err) {
    console.error("Excel Import Error:", err);
    res.status(500).send("Error importing Excel");
  }
};

