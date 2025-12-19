const express = require("express");
const cors = require("cors");
const cron = require("node-cron");
const cookieParser = require("cookie-parser");
const bodyParser = require("body-parser");
const nodemailer = require("nodemailer");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");
require("./cron/paymentReminder");
require("./cron/taskReminder");

dotenv.config();

const app = express();
app.use(cors({
  origin: "https://shree-om-jari-crm.onrender.com",
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({extended:true}));

app.use(cookieParser());


// View Engine
app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));

// Static Files
app.use(express.static(path.join(__dirname, "public")));
app.use(bodyParser.urlencoded({ extended: true }));

app.use(express.static("assets"));


//midalware
app.use((req, res, next) => {
  if (req.user) {
    res.locals.user = req.user;

    // 👑 ADMIN = FULL ACCESS
    if (req.user.role === "admin") {
      res.locals.access = {
        dashboard: true,
        customers: true,
        tasks: true,
        meetings: true,
        followups: true,
        location: true,
        users: true
      };
    } 
    // 👤 USER = DB ACCESS
    else {
      res.locals.access = req.user.access || {};
    }
  } else {
    res.locals.user = null;
    res.locals.access = {};
  }
  next();
});




// Routes
app.use("/customers", require("./routes/crm/customerRoutes"));
app.use("/tasks", require("./routes/crm/taskRoutes"));
app.use("/followups", require("./routes/crm/followRoutes"));
app.use("/meetings", require("./routes/crm/meetingRoutes"));
app.use("/location", require("./routes/crm/uploadRoutes"));
app.use("/", require("./routes/crm/dashboard"));
app.use("/auth", require("./routes/crm/authRoutes"));
app.use("/users", require("./routes/crm/userRoutes"));


mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected ✅"))
  .catch((err) => console.log("DB Error ❌", err));

  
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("Server running on port:", PORT);
});

app.listen(port,(err)=>{
  if(err){
      console.log("Error in running the server",err);
      return false;
  }
  console.log("Server is running on port:",port);
});
