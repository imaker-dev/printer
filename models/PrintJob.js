const mongoose = require("mongoose");

const schema = new mongoose.Schema({
  shopId: String,
  message: String,
  status: {
    type: String,
    default: "pending"
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("PrintJob", schema);
