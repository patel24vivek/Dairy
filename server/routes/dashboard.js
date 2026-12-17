import { Router } from 'express';
import Animal from '../models/Animal.js';
import MilkLog from '../models/MilkLog.js';
import MilkSale from '../models/MilkSale.js';
import Expense from '../models/Expense.js';

const router = Router();

// GET /api/dashboard/summary?month=2026-10
router.get('/summary', async (req, res) => {
  try {
    const month = req.query.month || '2026-10';

    const [animals, milkLogs, sales, expenses] = await Promise.all([
      Animal.find().lean(),
      MilkLog.find({ month, isPending: false }).sort({ dayNumber: 1 }).lean(),
      MilkSale.find({ month }).lean(),
      Expense.find({ date: { $regex: `^${month}` } }).lean(),
    ]);

    const buffaloLogs = milkLogs.filter((l) => l.animalType === 'buffalo');
    const cowLogs = milkLogs.filter((l) => l.animalType === 'cow');

    const sumLogs = (logs) =>
      logs.reduce((acc, l) => acc + (l.morningMilk || 0) + (l.eveningMilk || 0), 0);

    const buffaloL = parseFloat(sumLogs(buffaloLogs).toFixed(1));
    const cowL = parseFloat(sumLogs(cowLogs).toFixed(1));
    const totalMilkL = parseFloat((buffaloL + cowL).toFixed(1));

    const totalSalesRevenue = sales.reduce((acc, s) => acc + (s.totalAmount || 0), 0);
    const totalSalesPaid = sales.reduce((acc, s) => acc + (s.paidAmount || 0), 0);
    const totalSalesDue = sales.reduce((acc, s) => acc + (s.balanceDue || 0), 0);
    const totalExpenses = expenses.reduce((acc, e) => acc + (e.amount || 0), 0);

    // Build last 7 active days for the dashboard bar chart
    const dayMap = new Map();
    for (const log of milkLogs) {
      const existing = dayMap.get(log.date) || {
        date: log.date,
        dayNumber: log.dayNumber,
        buffaloL: 0,
        cowL: 0,
        amL: 0,
        pmL: 0,
        rev: 0,
      };
      const am = log.morningMilk || 0;
      const pm = log.eveningMilk || 0;
      const total = am + pm;
      if (log.animalType === 'buffalo') existing.buffaloL += total;
      if (log.animalType === 'cow') existing.cowL += total;
      existing.amL += am;
      existing.pmL += pm;
      existing.rev += Math.round(total * (log.ratePerLiter || 0));
      dayMap.set(log.date, existing);
    }

    const dayLetters = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    const weekData = Array.from(dayMap.values())
      .sort((a, b) => a.dayNumber - b.dayNumber)
      .slice(-7)
      .map((d) => {
        const dt = new Date(`${d.date}T00:00:00`);
        return {
          day: dayLetters[dt.getDay()],
          dateLabel: dt.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
          yieldL: parseFloat((d.buffaloL + d.cowL).toFixed(1)),
          buffaloL: parseFloat(d.buffaloL.toFixed(1)),
          cowL: parseFloat(d.cowL.toFixed(1)),
          amL: parseFloat(d.amL.toFixed(1)),
          pmL: parseFloat(d.pmL.toFixed(1)),
          rev: d.rev,
        };
      });

    res.json({
      month,
      herdCount: animals.length,
      milkingCount: animals.filter((a) => a.status === 'Milking').length,
      totalMilkL,
      buffaloL,
      cowL,
      totalSalesRevenue,
      totalSalesPaid,
      totalSalesDue,
      totalExpenses,
      weekData,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
