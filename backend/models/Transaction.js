
const mongoose = require("mongoose");

const schema = new mongoose.Schema({
  title: { type: String, required: true },
  amount: { type: Number, required: true },
  type: { type: String, enum: ["income", "expense"] },
  category: { type: String, default: "Other" },
  date: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Transaction", schema);
