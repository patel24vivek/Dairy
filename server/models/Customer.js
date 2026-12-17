import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true }, // CUST-001
    name: { type: String, required: true, trim: true },
    type: { type: String, default: 'Retail Customer', trim: true },
    phone: { type: String, default: '', trim: true },
    address: { type: String, default: '', trim: true },
    defaultMilk: { type: String, default: 'Buffalo (ભેંસનું દૂધ)' },
    defaultRate: { type: Number, default: 85.0 },
  },
  { timestamps: true }
);

export default mongoose.model('Customer', customerSchema);
