
const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    title: {
      type: String,
      required: [true, "Transaction title is required"],
      trim: true,
      minlength: 2,
      maxlength: 100
    },

    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [0.01, "Amount must be greater than zero"]
    },

    type: {
      type: String,
      required: true,
      enum: ["income", "expense"]
    },

    category: {
      type: String,
      required: true,
      trim: true,
      enum: [
        "Food",
        "Travel",
        "Shopping",
        "Education",
        "Salary",
        "Health",
        "Bills",
        "Entertainment",
        "Rent",
        "Investment",
        "Business",
        "Other"
      ],
      default: "Other"
    },

    date: {
      type: Date,
      required: true,
      default: Date.now
    },

    notes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

// Faster user-wise transaction queries
transactionSchema.index({ userId: 1, date: -1 });

module.exports = mongoose.model("Transaction", transactionSchema);
