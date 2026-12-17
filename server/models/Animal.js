import mongoose from 'mongoose';

const animalSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true },
    tag: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    breed: { type: String, required: true, trim: true },
    parity: { type: Number, default: 1 },
    dim: { type: Number, default: 0 },
    yieldDaily: { type: Number, default: 0 },
    yieldAm: { type: Number, default: 0 },
    yieldPm: { type: Number, default: 0 },
    fat: { type: Number, default: 0 },
    snf: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['Milking', 'Under Treatment', 'Pregnant & Dry', 'Dry'],
      default: 'Milking',
    },
    statusType: {
      type: String,
      enum: ['success', 'alert', 'info'],
      default: 'success',
    },
    stall: { type: String, default: 'Bay A-01' },
    dob: { type: String, default: '' },
    purchaseDate: { type: String, default: '' },
    purchaseCost: { type: Number, default: 0 },
    lifetimeYield: { type: Number, default: 0 },
    lifetimeRevenue: { type: Number, default: 0 },
    sire: { type: String, default: '' },
    dam: { type: String, default: '' },
    lastCalving: { type: String, default: '' },
    healthNotes: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('Animal', animalSchema);
