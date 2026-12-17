import { Router } from 'express';
import MilkLog from '../models/MilkLog.js';

const router = Router();

// GET /api/milk-logs?month=2026-10
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.month) {
      filter.month = req.query.month;
    }
    const logs = await MilkLog.find(filter).sort({ dayNumber: 1, date: 1 }).lean();
    const buffalo = logs.filter((l) => l.animalType === 'buffalo');
    const cow = logs.filter((l) => l.animalType === 'cow');
    res.json({ buffalo, cow });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/milk-logs/upsert
router.put('/upsert', async (req, res) => {
  try {
    const { animalType, date, morningMilk, morningFat, eveningMilk, eveningFat, ratePerLiter } = req.body;
    if (!animalType || !date) {
      return res.status(400).json({ error: 'animalType and date are required' });
    }

    const [year, monthNum, dayStr] = date.split('-');
    const month = `${year}-${monthNum}`;
    const dayNumber = parseInt(dayStr, 10);

    const parsedMorning = morningMilk !== '' && morningMilk !== null && morningMilk !== undefined ? parseFloat(morningMilk) : null;
    const parsedEvening = eveningMilk !== '' && eveningMilk !== null && eveningMilk !== undefined ? parseFloat(eveningMilk) : null;
    const isPending = parsedMorning === null && parsedEvening === null;

    const updated = await MilkLog.findOneAndUpdate(
      { animalType, date },
      {
        $set: {
          animalType,
          date,
          month,
          dayNumber,
          srNo: dayNumber,
          morningMilk: parsedMorning,
          morningFat: morningFat !== '' && morningFat !== null && morningFat !== undefined ? parseFloat(morningFat) : null,
          eveningMilk: parsedEvening,
          eveningFat: eveningFat !== '' && eveningFat !== null && eveningFat !== undefined ? parseFloat(eveningFat) : null,
          ratePerLiter: parseFloat(ratePerLiter) || (animalType === 'buffalo' ? 84.0 : 60.0),
          isPending,
        },
      },
      { new: true, upsert: true, runValidators: true }
    );

    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
