const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const bodyParser = require("body-parser");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();

const app = express();

// ✅ SAFE CORS FOR HOSTINGER
app.use(cors({
  origin: true,
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// View Engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Static Files
app.use(express.static(path.join(__dirname, "public")));
app.use(express.static("assets"));
app.use(bodyParser.urlencoded({ extended: true }));

// Routes
app.use("/customers", require("./routes/crm/customerRoutes"));
app.use("/tasks", require("./routes/crm/taskRoutes"));
app.use("/followups", require("./routes/crm/followRoutes"));
app.use("/meetings", require("./routes/crm/meetingRoutes"));
app.use("/location", require("./routes/crm/uploadRoutes"));
app.use("/", require("./routes/crm/dashboard"));
app.use("/auth", require("./routes/crm/authRoutes"));
app.use("/users", require("./routes/crm/userRoutes"));

// ✅ IMPORTANT: PORT FROM HOSTINGER
const PORT = process.env.PORT || 3000;

// ✅ Start server ONLY after DB connect
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected ✅");
    app.listen(PORT, () => {
      console.log("Server running on port:", PORT);
    });
  })
  .catch(err => {
    console.error("MongoDB Error ❌", err);
  });
