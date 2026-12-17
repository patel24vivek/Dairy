import { Router } from 'express';
import Customer from '../models/Customer.js';
import MilkSale from '../models/MilkSale.js';

const router = Router();

// GET /api/sales/customers
router.get('/customers', async (_req, res) => {
  try {
    const customers = await Customer.find().sort({ id: 1 }).lean();
    res.json(customers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/sales/customers
router.post('/customers', async (req, res) => {
  try {
    const payload = { ...req.body };
    if (!payload.id) {
      const existing = await Customer.find().lean();
      const maxNum = existing
        .map((c) => parseInt(String(c.id).replace('CUST-', ''), 10))
        .filter((n) => !Number.isNaN(n))
        .reduce((max, n) => Math.max(max, n), 0);
      payload.id = `CUST-${String(maxNum + 1).padStart(3, '0')}`;
    }
    const created = await Customer.create(payload);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET /api/sales?month=2026-10
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.month && req.query.month !== 'ALL') {
      filter.month = req.query.month;
    }
    const sales = await MilkSale.find(filter).sort({ date: -1, createdAt: -1 }).lean();
    res.json(sales);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/sales
router.post('/', async (req, res) => {
  try {
    const payload = { ...req.body };
    if (!payload.id) {
      const existing = await MilkSale.find().lean();
      const maxNum = existing
        .map((s) => parseInt(String(s.id).replace('SALE-', ''), 10))
        .filter((n) => !Number.isNaN(n))
        .reduce((max, n) => Math.max(max, n), 0);
      payload.id = `SALE-${String(maxNum + 1).padStart(2, '0')}`;
    }
    if (!payload.month && payload.date) {
      payload.month = payload.date.slice(0, 7);
    }
    const litres = Number(payload.litres) || 0;
    const rate = Number(payload.rate) || 0;
    const totalAmount = Number(payload.totalAmount ?? Math.round(litres * rate));
    const paidAmount = Math.min(totalAmount, Number(payload.paidAmount) || 0);
    payload.totalAmount = totalAmount;
    payload.paidAmount = paidAmount;
    payload.balanceDue = Math.max(0, totalAmount - paidAmount);

    const created = await MilkSale.create(payload);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH /api/sales/:id/payment
router.patch('/:id/payment', async (req, res) => {
  try {
    const sale = await MilkSale.findOne({ id: req.params.id });
    if (!sale) return res.status(404).json({ error: 'Sale not found' });

    const addAmount = Number(req.body.amount) || 0;
    const newPaid = Math.min(sale.totalAmount, sale.paidAmount + addAmount);
    sale.paidAmount = newPaid;
    sale.balanceDue = Math.max(0, sale.totalAmount - newPaid);
    if (req.body.notes) {
      sale.notes = req.body.notes;
    }
    await sale.save();
    res.json(sale);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/sales/:id
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await MilkSale.findOneAndDelete({ id: req.params.id });
    if (!deleted) return res.status(404).json({ error: 'Sale not found' });
    res.json({ deleted: true, id: deleted.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
