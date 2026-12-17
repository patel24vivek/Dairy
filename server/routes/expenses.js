import { Router } from 'express';
import Expense from '../models/Expense.js';
import ExpenseCategory from '../models/ExpenseCategory.js';

const router = Router();

// GET /api/expenses/categories
router.get('/categories', async (_req, res) => {
  try {
    const categories = await ExpenseCategory.find().sort({ createdAt: 1 }).lean();
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/expenses/categories
router.post('/categories', async (req, res) => {
  try {
    const { id, label, sublabel } = req.body;
    const catId = (id || label || '').trim();
    if (!catId) return res.status(400).json({ error: 'Category name is required' });

    const existing = await ExpenseCategory.findOne({ id: catId }).lean();
    if (existing) return res.status(409).json({ error: 'Category already exists' });

    const created = await ExpenseCategory.create({
      id: catId,
      label: (label || catId).trim(),
      sublabel: sublabel || 'કસ્ટમ કેટેગરી',
      isCustom: true,
    });
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET /api/expenses?month=2026-10 (or 2026-ALL / omitted)
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.month && req.query.month !== '2026-ALL') {
      filter.date = { $regex: `^${req.query.month}` };
    }
    const expenses = await Expense.find(filter).sort({ date: -1, id: -1 }).lean();
    res.json(expenses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/expenses
router.post('/', async (req, res) => {
  try {
    const payload = { ...req.body };
    if (!payload.id) {
      const last = await Expense.findOne().sort({ id: -1 }).lean();
      payload.id = last ? last.id + 1 : 1001;
    }
    const created = await Expense.create(payload);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/expenses/:id
router.put('/:id', async (req, res) => {
  try {
    const updated = await Expense.findOneAndUpdate(
      { id: Number(req.params.id) },
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ error: 'Expense not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/expenses/:id
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Expense.findOneAndDelete({ id: Number(req.params.id) });
    if (!deleted) return res.status(404).json({ error: 'Expense not found' });
    res.json({ deleted: true, id: deleted.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
