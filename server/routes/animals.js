import { Router } from 'express';
import Animal from '../models/Animal.js';

const router = Router();

// GET /api/animals
router.get('/', async (_req, res) => {
  try {
    const animals = await Animal.find().sort({ id: 1 }).lean();
    res.json(animals);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/animals
router.post('/', async (req, res) => {
  try {
    const payload = { ...req.body };
    if (!payload.id) {
      const last = await Animal.findOne().sort({ id: -1 }).lean();
      payload.id = last ? last.id + 1 : 101;
    }
    const created = await Animal.create(payload);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH /api/animals/:id
router.patch('/:id', async (req, res) => {
  try {
    const updated = await Animal.findOneAndUpdate(
      { id: Number(req.params.id) },
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ error: 'Animal not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/animals/:id
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Animal.findOneAndDelete({ id: Number(req.params.id) });
    if (!deleted) return res.status(404).json({ error: 'Animal not found' });
    res.json({ deleted: true, id: deleted.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
