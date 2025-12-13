const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },

    role: { type: String, enum: ["admin", "user"], default: "user" },
    access: {
      dashboard: { type: Boolean ,default: true },

      customers: {type: Boolean,default:false},
      tasks: {type: Boolean,default:false},
      meetings: {type: Boolean,default:false},
      followups: {type: Boolean,default:false}
    }    
  
});

module.exports = mongoose.model("User", userSchema);

