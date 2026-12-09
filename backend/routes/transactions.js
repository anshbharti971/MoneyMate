
const express = require("express");
const mongoose = require("mongoose");
const Transaction = require("../models/Transaction");
const auth = require("../middleware/auth");

const router = express.Router();

// All transaction routes require login
router.use(auth);

// GET: All transactions with search and filters
router.get("/", async (req, res) => {
  try {
    const {
      search,
      type,
      category,
      startDate,
      endDate
    } = req.query;

    const filter = {
      userId: req.userId
    };

    if (type && ["income", "expense"].includes(type)) {
      filter.type = type;
    }

    if (category) {
      filter.category = category;
    }

    if (search) {
      filter.title = {
        $regex: search.trim(),
        $options: "i"
      };
    }

    if (startDate || endDate) {
      filter.date = {};

      if (startDate) {
        const start = new Date(startDate);

        if (Number.isNaN(start.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid start date."
          });
        }

        filter.date.$gte = start;
      }

      if (endDate) {
        const end = new Date(endDate);

        if (Number.isNaN(end.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid end date."
          });
        }

        end.setHours(23, 59, 59, 999);
        filter.date.$lte = end;
      }
    }

    const transactions = await Transaction.find(filter)
      .sort({ date: -1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: transactions.length,
      transactions
    });
  } catch (error) {
    console.error("Get transactions error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch transactions."
    });
  }
});

// POST: Add transaction
router.post("/", async (req, res) => {
  try {
    const {
      title,
      amount,
      type,
      category,
      date,
      notes
    } = req.body;

    if (!title || amount === undefined || !type) {
      return res.status(400).json({
        success: false,
        message: "Title, amount and type are required."
      });
    }

    if (
      typeof amount !== "number" ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid positive amount."
      });
    }

    if (!["income", "expense"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Transaction type must be income or expense."
      });
    }

    const transaction = await Transaction.create({
      userId: req.userId,
      title,
      amount,
      type,
      category: category || "Other",
      date: date || new Date(),
      notes: notes || ""
    });

    return res.status(201).json({
      success: true,
      message: "Transaction added successfully.",
      transaction
    });
  } catch (error) {
    console.error("Add transaction error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to add transaction."
    });
  }
});

// PUT: Update transaction
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid transaction ID."
      });
    }

    const allowedFields = [
      "title",
      "amount",
      "type",
      "category",
      "date",
      "notes"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update."
      });
    }

    if (
      updates.amount !== undefined &&
      (
        typeof updates.amount !== "number" ||
        !Number.isFinite(updates.amount) ||
        updates.amount <= 0
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid positive amount."
      });
    }

    if (
      updates.type !== undefined &&
      !["income", "expense"].includes(updates.type)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid transaction type."
      });
    }

    const transaction = await Transaction.findOneAndUpdate(
      {
        _id: id,
        userId: req.userId
      },
      { $set: updates },
      {
        new: true,
        runValidators: true
      }
    );

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Transaction updated successfully.",
      transaction
    });
  } catch (error) {
    console.error("Update transaction error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to update transaction."
    });
  }
});

// DELETE: Delete transaction
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid transaction ID."
      });
    }

    const transaction = await Transaction.findOneAndDelete({
      _id: id,
      userId: req.userId
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Transaction deleted successfully."
    });
  } catch (error) {
    console.error("Delete transaction error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete transaction."
    });
  }
});

module.exports = router;
