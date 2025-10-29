const express = require("express");
const router = express.Router();
const Expense = require("../models/Expense");
const protect = require("../middleware/auth");
const User = require("../models/User");
const sendEmail = require("../utils/sendEmail");
const { extractCategoryFromReason } = require("./geminiHelper");



const getTodayTotal = async (userId) => {
  const start = new Date();
  start.setHours(0, 0, 0, 0); // today 00:00

  const end = new Date();
  end.setHours(23, 59, 59, 999); // today 23:59

  const expenses = await Expense.aggregate([
    {
      $match: {
        user: userId,
        date: { $gte: start, $lte: end },
        type: "paid",
      },
    },
    {
      $group: { _id: null, total: { $sum: "$amount" } },
    },
  ]);

  return expenses.length > 0 ? expenses[0].total : 0;
};




// Get all expenses for logged-in user
router.get("/", protect, async (req, res) => {
  try {
    const expenses = await Expense.find({ user: req.user._id });
    res.json(expenses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


router.post("/", protect, async (req, res) => {
  try {
    const { reason, money, type, category: providedCategory } = req.body;
    let category = providedCategory;
    if (!category) {
      const ai = await extractCategoryFromReason(reason);
      category = ai.category;
    }
    const newExpense = new Expense({
      user: req.user._id,
      title: reason,
      amount: money,
      category,
      type,
    });
    const savedExpense = await newExpense.save();

    // Check spend limit
    const todayTotal = await getTodayTotal(req.user._id);
    const user = await User.findById(req.user._id);

    if (todayTotal > user.spend_limit) {
      await sendEmail(
        user.email,
        "Daily Spend Limit Exceeded 🚨",
        `Hi ${user.fullName},\n\nYou have exceeded your daily spending limit of ₹${user.spend_limit}. 
        Your total spending today is ₹${todayTotal}. 
        Try to spend less tomorrow 🙂\n\n- Expense Tracker`
              );
            }

    res.status(201).json(savedExpense);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// -------- Update Expense --------
router.put("/:id", protect, async (req, res) => {
  try {
    const { reason, money, type, category: providedCategory } = req.body;
    const updateDoc = {};
    if (typeof reason !== "undefined") updateDoc.title = reason;
    if (typeof money !== "undefined") updateDoc.amount = money;
    if (typeof type !== "undefined") updateDoc.type = type;
    if (typeof providedCategory !== "undefined") {
      updateDoc.category = providedCategory;
    } else if (typeof reason !== "undefined") {
      const ai = await extractCategoryFromReason(reason);
      updateDoc.category = ai.category;
    }

    const updatedExpense = await Expense.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      updateDoc,
      { new: true }
    );

    if (!updatedExpense) return res.status(404).json({ message: "Expense not found" });

    // Check spend limit again
    const todayTotal = await getTodayTotal(req.user._id);
    const user = await User.findById(req.user._id);

    if (todayTotal > user.spend_limit) {
      await sendEmail(
        user.email,
        "Daily Spend Limit Exceeded 🚨",
        `Hi ${user.fullName},\n\nYou have exceeded your daily spending limit of ₹${user.spend_limit}. 
Your total spending today is ₹${todayTotal}. 
Try to spend less tomorrow 🙂\n\n- Expense Tracker`
      );
    }

    res.json(updatedExpense);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete expense
router.delete("/:id", protect, async (req, res) => {
  try {
    const deletedExpense = await Expense.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!deletedExpense) return res.status(404).json({ message: "Expense not found" });
    res.json({ message: "Expense deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Send overspending alert email
router.post("/overspend-alert", protect, async (req, res) => {
  try {
    const { items, count } = req.body || {};
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "No items provided for alert" });
    }

    const subject = "Daily Spending Alert 🚨";
    const itemText = items.length === 1 
      ? `You are spending more on ${items[0]} today`
      : `You are spending more on ${items.join(' and ')} today`;
    
    const text = `Hi ${user.fullName},\n\n${itemText}.\n\nConsider reviewing your spending habits.\n\n- Expense Tracker`;

    await sendEmail(user.email, subject, text);
    res.json({ message: "Daily spending alert email sent" });
  } catch (err) {
    console.error("Overspend email error:", err.message);
    res.status(500).json({ message: "Failed to send overspending email" });
  }
});

module.exports = router;
 
// ===================== Analytics =====================
// GET /api/expenses/analytics?start=YYYY-MM-DD&end=YYYY-MM-DD
router.get("/analytics", protect, async (req, res) => {
  try {
    const { start, end } = req.query || {};

    // Build date range
    const startDate = start ? new Date(start) : new Date(0);
    const endDate = end ? new Date(end) : new Date();
    // include entire end day
    endDate.setHours(23, 59, 59, 999);

    // Base match for user and date
    const matchStage = {
      $match: {
        user: req.user._id,
        date: { $gte: startDate, $lte: endDate },
      },
    };

    // Totals
    const totalsPromise = Expense.aggregate([
      matchStage,
      {
        $group: {
          _id: "$type",
          total: { $sum: "$amount" },
        },
      },
    ]);

    // By category (paid only)
    const byCategoryPromise = Expense.aggregate([
      matchStage,
      { $match: { type: "paid" } },
      {
        $group: {
          _id: "$category",
          total: { $sum: "$amount" },
        },
      },
      { $sort: { total: -1 } },
    ]);

    // By day (paid & received separate)
    const byDayPromise = Expense.aggregate([
      matchStage,
      {
        $group: {
          _id: {
            day: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
            type: "$type",
          },
          total: { $sum: "$amount" },
        },
      },
      { $sort: { "_id.day": 1 } },
    ]);

    // Top items (titles) paid only
    const topItemsPromise = Expense.aggregate([
      matchStage,
      { $match: { type: "paid" } },
      {
        $group: {
          _id: "$title",
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
      { $limit: 10 },
    ]);

    const [totals, byCategory, byDay, topItems] = await Promise.all([
      totalsPromise,
      byCategoryPromise,
      byDayPromise,
      topItemsPromise,
    ]);

    // Shape response
    const totalPaid = totals.find((t) => t._id === "paid")?.total || 0;
    const totalReceived = totals.find((t) => t._id === "received")?.total || 0;

    const byDayPaidMap = {};
    const byDayReceivedMap = {};
    byDay.forEach((row) => {
      if (row._id.type === "paid") byDayPaidMap[row._id.day] = row.total;
      if (row._id.type === "received") byDayReceivedMap[row._id.day] = row.total;
    });

    return res.json({
      range: { start: startDate, end: endDate },
      totals: { paid: totalPaid, received: totalReceived, balance: totalReceived - totalPaid },
      byCategory: byCategory.map((c) => ({ category: c._id || "Uncategorized", total: c.total })),
      byDay: { paid: byDayPaidMap, received: byDayReceivedMap },
      topItems: topItems.map((i) => ({ title: i._id || "Untitled", total: i.total, count: i.count })),
    });
  } catch (err) {
    console.error("Analytics error:", err);
    return res.status(500).json({ message: "Failed to compute analytics" });
  }
});

// ===================== Suggest Category =====================
router.post("/suggest-category", protect, async (req, res) => {
  try {
    const { reason } = req.body || {};
    if (!reason) return res.status(400).json({ message: "reason is required" });
    const ai = await extractCategoryFromReason(reason);
    return res.json(ai);
  } catch (err) {
    console.error("Suggest category error:", err);
    return res.status(500).json({ message: "Failed to suggest category" });
  }
});

// ===================== Insights (alerts, anomalies, predictions, tips) =====================
router.get("/insights", protect, async (req, res) => {
  try {
    const userId = req.user._id;

    // Last 60 days for trend analysis
    const end = new Date();
    const start = new Date(Date.now() - 59 * 86400000);
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);

    const expenses = await Expense.find({ user: userId, date: { $gte: start, $lte: end } });
    const user = await User.findById(userId);

    // Group by month and category
    const monthKey = (d) => new Date(d).toISOString().slice(0, 7); // YYYY-MM
    const byMonthCat = {};
    const byCat = {};
    const byTitle = {};
    for (const e of expenses) {
      if (e.type !== "paid") continue;
      const mk = monthKey(e.date);
      byMonthCat[mk] = byMonthCat[mk] || {};
      byMonthCat[mk][e.category] = (byMonthCat[mk][e.category] || 0) + e.amount;

      byCat[e.category] = (byCat[e.category] || 0) + e.amount;
      byTitle[e.title] = (byTitle[e.title] || 0) + e.amount;
    }

    // Determine current and previous month keys
    const thisMonth = new Date().toISOString().slice(0, 7);
    const prevMonthDate = new Date();
    prevMonthDate.setMonth(prevMonthDate.getMonth() - 1);
    const prevMonth = prevMonthDate.toISOString().slice(0, 7);

    // Alerts: category limit breaches
    const categoryLimits = (user.category_limits && Object.fromEntries(user.category_limits)) || {};
    const alerts = [];
    const currentMonthTotals = byMonthCat[thisMonth] || {};
    for (const [cat, total] of Object.entries(currentMonthTotals)) {
      const limit = categoryLimits[cat];
      if (typeof limit === "number" && total > limit) {
        alerts.push({ type: "category_limit", category: cat, total, limit });
      }
    }

    // Anomalies: sudden spikes vs previous month (>50% increase and > fixed threshold)
    const anomalies = [];
    const prevTotals = byMonthCat[prevMonth] || {};
    for (const cat of Object.keys({ ...currentMonthTotals, ...prevTotals })) {
      const curr = currentMonthTotals[cat] || 0;
      const prev = prevTotals[cat] || 0;
      if (prev > 0 && curr > prev * 1.5 && curr - prev > 1000) {
        anomalies.push({ category: cat, prev, curr, increase: curr - prev, pct: Math.round(((curr - prev) / prev) * 100) });
      }
    }

    // Predictions: recurring titles (>=2 months with spend) -> predict next month
    const predictions = [];
    // Simple heuristic: if a title shows in >1 month sums, predict similar amount next month
    const byMonthTitle = {};
    for (const e of expenses) {
      if (e.type !== "paid") continue;
      const mk = monthKey(e.date);
      byMonthTitle[mk] = byMonthTitle[mk] || {};
      byMonthTitle[mk][e.title] = (byMonthTitle[mk][e.title] || 0) + e.amount;
    }

    const titleMonths = {};
    Object.entries(byMonthTitle).forEach(([mk, titles]) => {
      for (const [t, amt] of Object.entries(titles)) {
        titleMonths[t] = titleMonths[t] || { months: 0, lastAmount: 0 };
        titleMonths[t].months += 1;
        titleMonths[t].lastAmount = amt;
      }
    });
    for (const [t, info] of Object.entries(titleMonths)) {
      if (info.months >= 2) {
        predictions.push({ title: t, predicted_amount: info.lastAmount });
      }
    }

    // Tips: compare month-over-month totals
    const tips = [];
    let currTotal = 0;
    let prevTotal = 0;
    for (const amt of Object.values(currentMonthTotals)) currTotal += amt;
    for (const amt of Object.values(prevTotals)) prevTotal += amt;
    if (prevTotal > 0 && currTotal > prevTotal) {
      const pct = Math.round(((currTotal - prevTotal) / prevTotal) * 100);
      tips.push({ message: `You spent ${pct}% more this month compared to last month. Consider a budget adjustment.` });
    }

    // Top categories change tip
    const topCat = Object.entries(currentMonthTotals).sort((a, b) => b[1] - a[1])[0];
    if (topCat) {
      tips.push({ message: `Highest spending category this month: ${topCat[0]} (₹ ${topCat[1]}). Consider setting a limit.` });
    }

    return res.json({ alerts, anomalies, predictions, tips });
  } catch (err) {
    console.error("Insights error:", err);
    return res.status(500).json({ message: "Failed to compute insights" });
  }
});