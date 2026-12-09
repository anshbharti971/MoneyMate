
const express = require("express");
const Budget = require("../models/Budget");
const Transaction = require("../models/Transaction");
const auth = require("../middleware/auth");

const router = express.Router();

router.use(auth);

// Validate YYYY-MM format
const isValidMonth = (month) => {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(month);
};

// GET: Monthly budget and spending progress
router.get("/:month", async (req, res) => {
  try {
    const { month } = req.params;

    if (!isValidMonth(month)) {
      return res.status(400).json({
        success: false,
        message: "Month must be in YYYY-MM format."
      });
    }

    const budget = await Budget.findOne({
      userId: req.userId,
      month
    });

    const [year, monthNumber] = month.split("-").map(Number);

    const startDate = new Date(year, monthNumber - 1, 1);
    const endDate = new Date(year, monthNumber, 1);

    const spending = await Transaction.aggregate([
      {
        $match: {
          userId: new (require("mongoose").Types.ObjectId)(req.userId),
          type: "expense",
          date: {
            $gte: startDate,
            $lt: endDate
          }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" }
        }
      }
    ]);

    const spent = spending.length > 0 ? spending[0].total : 0;
    const limit = budget ? budget.amount : 0;
    const remaining = Math.max(limit - spent, 0);
    const percentage = limit > 0
      ? Number(((spent / limit) * 100).toFixed(2))
      : 0;

    let alert = "No budget set";

    if (limit > 0) {
      if (spent > limit) {
        alert = "Budget exceeded";
      } else if (percentage >= 80) {
        alert = "80% budget warning";
      } else {
        alert = "Within budget";
      }
    }

    return res.status(200).json({
      success: true,
      budget,
      spent,
      limit,
      remaining,
      percentage,
      alert
    });
  } catch (error) {
    console.error("Get budget error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch budget."
    });
  }
});

// POST: Create or update monthly budget
router.post("/", async (req, res) => {
  try {
    const { month, amount } = req.body;

    if (!month || !isValidMonth(month)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid month in YYYY-MM format."
      });
    }

    if (
      typeof amount !== "number" ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid budget amount greater than zero."
      });
    }

    const budget = await Budget.findOneAndUpdate(
      {
        userId: req.userId,
        month
      },
      {
        $set: {
          amount
        },
        $setOnInsert: {
          userId: req.userId,
          month
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    return res.status(200).json({
      success: true,
      message: "Monthly budget saved successfully.",
      budget
    });
  } catch (error) {
    console.error("Save budget error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to save budget."
    });
  }
});

// GET: Budget history
router.get("/", async (req, res) => {
  try {
    const budgets = await Budget.find({
      userId: req.userId
    }).sort({ month: -1 });

    return res.status(200).json({
      success: true,
      count: budgets.length,
      budgets
    });
  } catch (error) {
    console.error("Budget history error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch budget history."
    });
  }
});

module.exports = router;
