const express = require("express");
const router = express.Router();
const Budget = require("../models/Budget");

router.get("/:month", async (req, res) => {
  try {
    const budget = await Budget.findOne({ month: req.params.month });
    res.json(budget || { month: req.params.month, amount: 0 });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const { month, amount } = req.body;

    if (!month || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      return res.status(400).json({ message: "Valid month and budget amount required" });
    }

    const budget = await Budget.findOneAndUpdate(
      { month },
      { amount: Number(amount) },
      { new: true, upsert: true, runValidators: true }
    );

    res.json(budget);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;