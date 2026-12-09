
const mongoose = require("mongoose");

const budgetSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    month: {
      type: String,
      required: true,
      trim: true,
      match: [
        /^\d{4}-(0[1-9]|1[0-2])$/,
        "Month must be in YYYY-MM format"
      ]
    },

    amount: {
      type: Number,
      required: true,
      min: [1, "Budget must be at least 1"]
    }
  },
  {
    timestamps: true
  }
);

// One budget per user per month
budgetSchema.index(
  { userId: 1, month: 1 },
  { unique: true }
);

module.exports = mongoose.model("Budget", budgetSchema);
